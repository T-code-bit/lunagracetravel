# Luna Grace Travel — accounts (Supabase Auth)

Real email + password accounts on `/login`: sign up, log in, forgot/reset
password, persistent session (Remember me), log out, and the site nav shows
the signed-in account. Implemented in `auth.js` (Supabase GoTrue REST, no
build step) + `api/auth-config.js` (serves public config from env vars).

## How it is wired

- Vercel project `lunagracetravel` env vars (Production + Preview):
  - `SUPABASE_URL` — Supabase project URL
  - `SUPABASE_ANON_KEY` — publishable/anon key only, never service-role
- Until both are set, `/api/auth-config` returns `configured:false` and
  `/login` shows the honest preview notice instead of pretending to sign in.
- Currently pointed at the existing shared Supabase project (the RizzNexus
  project that Tribal Tech Nexus already shares across sister sites with
  separate tables), because no Luna-only project exists and creating one
  needs dashboard access. Email auth + signups are enabled there; email
  confirmation is required (`mailer_autoconfirm: false`), so new users must
  open the confirmation email before first login. Google/Facebook OAuth are
  NOT enabled on that project, so those buttons were removed rather than
  faked.
- No Luna tables were created (auth only, `user_metadata.app =
  "luna-grace-travel"`), so there is nothing to put RLS on yet. If Luna
  profile/booking tables are added later, enable RLS with owner-only
  policies (`auth.uid() = user_id`) before exposing them.

## One dashboard step still needed (Tribal, ~2 minutes)

Confirmation and password-reset emails link back to
`https://lunagracetravel.vercel.app/login`. For Supabase to honour that
redirect (instead of falling back to the shared project's Site URL), add it
to the allow list:

1. supabase.com/dashboard → shared project (`upilvdaxjaevfdiggadv`) →
   Authentication → URL Configuration.
2. Under **Redirect URLs**, add:
   - `https://lunagracetravel.vercel.app/login`
   - `https://lunagracetravel.vercel.app/**` (optional, covers previews on
     the production domain only)
3. Save. Do NOT change the Site URL (sister sites depend on it).

Until then accounts still work: the user confirms via the email link, then
returns to Luna Grace and logs in — the login page says exactly that.

## Optional later: dedicated Luna project

If Luna Grace should have its own user pool/branded auth emails:
create a free Supabase project, enable Email auth, set Site URL to
`https://lunagracetravel.vercel.app`, add the redirect URLs above, then
swap `SUPABASE_URL` / `SUPABASE_ANON_KEY` in Vercel and redeploy. No code
change needed. Existing shared-project accounts would not carry over.
