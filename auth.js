/* Luna Grace Travel — real email/password accounts via Supabase Auth (GoTrue REST).
   Config comes from /api/auth-config (Vercel env SUPABASE_URL + SUPABASE_ANON_KEY,
   the publishable/anon key only — never a service-role key). If env vars are not
   set, configured=false and the login page keeps its honest preview notice. */
(function () {
  'use strict';
  var SESSION_KEY = 'luna-grace-auth-session';
  var configPromise = null;

  function getConfig() {
    if (!configPromise) {
      configPromise = fetch('/api/auth-config', { headers: { accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json() : { configured: false }; })
        .catch(function () { return { configured: false }; });
    }
    return configPromise;
  }

  function storage(remember) {
    try { return remember ? window.localStorage : window.sessionStorage; } catch (e) { return null; }
  }
  function readSession() {
    var raw = null;
    try { raw = window.localStorage.getItem(SESSION_KEY) || window.sessionStorage.getItem(SESSION_KEY); } catch (e) {}
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }
  function saveSession(session, remember) {
    clearSession();
    var s = storage(remember !== false);
    if (s) { try { s.setItem(SESSION_KEY, JSON.stringify(session)); } catch (e) {} }
  }
  function clearSession() {
    try { window.localStorage.removeItem(SESSION_KEY); } catch (e) {}
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function authFetch(path, options) {
    return getConfig().then(function (cfg) {
      if (!cfg.configured) {
        var err = new Error('not_configured'); err.code = 'not_configured'; throw err;
      }
      options = options || {};
      var headers = { apikey: cfg.supabaseAnonKey, 'content-type': 'application/json' };
      if (options.accessToken) headers.authorization = 'Bearer ' + options.accessToken;
      return fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/auth/v1' + path, {
        method: options.method || 'POST',
        headers: headers,
        body: options.body ? JSON.stringify(options.body) : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          if (!r.ok) {
            var e = new Error(data.msg || data.message || data.error_description || data.error || ('Request failed (' + r.status + ')'));
            e.status = r.status; e.code = data.error_code || data.code || '';
            throw e;
          }
          return data;
        });
      });
    });
  }

  function toSession(data) {
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
      user: data.user || null
    };
  }

  function signIn(email, password, remember) {
    return authFetch('/token?grant_type=password', { body: { email: email, password: password } })
      .then(function (data) { var s = toSession(data); saveSession(s, remember); return s; });
  }

  function signUp(email, password, fullName) {
    var redirect = window.location.origin + '/login';
    return authFetch('/signup?redirect_to=' + encodeURIComponent(redirect), {
      body: { email: email, password: password, data: { full_name: fullName || '', app: 'luna-grace-travel' } }
    }).then(function (data) {
      /* With email confirmation on, Supabase returns a user but no session. */
      if (data.access_token) { var s = toSession(data); saveSession(s, true); return { session: s, needsConfirmation: false }; }
      return { session: null, needsConfirmation: true, user: data };
    });
  }

  function recover(email) {
    var redirect = window.location.origin + '/login';
    return authFetch('/recover?redirect_to=' + encodeURIComponent(redirect), { body: { email: email } });
  }

  function updatePassword(accessToken, password) {
    return authFetch('/user', { method: 'PUT', accessToken: accessToken, body: { password: password } });
  }

  function refresh(session) {
    return authFetch('/token?grant_type=refresh_token', { body: { refresh_token: session.refresh_token } })
      .then(function (data) {
        var s = toSession(data);
        var remember = true;
        try { remember = !!window.localStorage.getItem(SESSION_KEY); } catch (e) {}
        saveSession(s, remember);
        return s;
      });
  }

  /* Returns a valid session (refreshing if expired) or null. */
  function getSession() {
    var s = readSession();
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 30000) return Promise.resolve(s);
    if (!s.refresh_token) { clearSession(); return Promise.resolve(null); }
    return refresh(s).catch(function () { clearSession(); return null; });
  }

  function signOut() {
    var s = readSession();
    clearSession();
    if (!s || !s.access_token) return Promise.resolve();
    return authFetch('/logout', { accessToken: s.access_token }).catch(function () {});
  }

  /* Parse Supabase email-link hash (#access_token=...&type=recovery|signup|magiclink).
     Returns {type, session} or {error} or null. Clears the hash from the URL. */
  function consumeAuthHash() {
    if (!window.location.hash || window.location.hash.indexOf('access_token') === -1 &&
        window.location.hash.indexOf('error') === -1) return null;
    var params = new URLSearchParams(window.location.hash.slice(1));
    var result = null;
    if (params.get('error') || params.get('error_description')) {
      result = { error: params.get('error_description') || params.get('error') };
    } else if (params.get('access_token')) {
      var session = {
        access_token: params.get('access_token'),
        refresh_token: params.get('refresh_token'),
        expires_at: Math.floor(Date.now() / 1000) + (parseInt(params.get('expires_in'), 10) || 3600),
        user: null
      };
      result = { type: params.get('type') || '', session: session };
      if (result.type !== 'recovery') saveSession(session, true);
    }
    if (result && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    return result;
  }

  function fetchUser(session) {
    return authFetch('/user', { method: 'GET', accessToken: session.access_token })
      .then(function (user) {
        session.user = user;
        var remember = true;
        try { remember = !!window.localStorage.getItem(SESSION_KEY); } catch (e) {}
        saveSession(session, remember);
        return user;
      });
  }

  /* Nav: when signed in, the Log In link becomes the account + a Log out button. */
  function paintNav(session) {
    var links = document.querySelectorAll('a[href="/login"]');
    links.forEach(function (link) {
      if (link.closest && link.closest('footer')) return;
      if (!session) return;
      var email = (session.user && session.user.email) || '';
      var name = (session.user && session.user.user_metadata && session.user.user_metadata.full_name) || '';
      link.textContent = name ? name.split(' ')[0] : (email ? email.split('@')[0] : 'My Account');
      link.title = email ? 'Signed in as ' + email : 'My account';
      if (!link.parentNode.querySelector('[data-luna-logout]')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-luna-logout', '');
        btn.textContent = 'Log out';
        btn.style.cssText = 'background:none;border:0;font:inherit;font-weight:600;color:inherit;cursor:pointer;min-height:44px;padding:0 10px;opacity:.85';
        btn.addEventListener('click', function () {
          signOut().then(function () { window.location.href = '/'; });
        });
        link.parentNode.insertBefore(btn, link.nextSibling);
      }
    });
  }

  function initNav() {
    getSession().then(function (session) {
      if (!session) return;
      if (session.user && session.user.email) { paintNav(session); return; }
      fetchUser(session).then(function () { paintNav(readSession()); }).catch(function () { paintNav(session); });
    }).catch(function () {});
  }

  window.LunaAuth = {
    getConfig: getConfig, signIn: signIn, signUp: signUp, recover: recover,
    updatePassword: updatePassword, getSession: getSession, signOut: signOut,
    consumeAuthHash: consumeAuthHash, fetchUser: fetchUser, readSession: readSession,
    saveSession: saveSession, paintNav: paintNav
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNav);
  else initNav();
})();
