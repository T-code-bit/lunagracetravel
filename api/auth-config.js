// Serves the public Supabase Auth config to the browser.
// Set in Vercel (Production + Preview):
//   SUPABASE_URL        e.g. https://<project-ref>.supabase.co
//   SUPABASE_ANON_KEY   the publishable/anon key ONLY (never service-role)
// VITE_-prefixed names are also accepted for consistency with sister sites.
// Until both are set, configured=false and /login shows its honest preview notice.
module.exports = function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    '';
  const configured = Boolean(supabaseUrl && supabaseAnonKey);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json({
    configured,
    supabaseUrl: configured ? supabaseUrl : '',
    supabaseAnonKey: configured ? supabaseAnonKey : '',
  });
};
