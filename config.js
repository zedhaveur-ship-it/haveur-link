// Paste your own values from Supabase: Project Settings > API.
// The "anon public" key is designed to be public. NEVER paste the service_role key here.
window.HAVEUR_CONFIG = { url: 'PASTE_PROJECT_URL', key: 'PASTE_ANON_PUBLIC_KEY' };
window.HDB = (() => {
  const c = window.HAVEUR_CONFIG;
  if (!window.supabase || !c.url.startsWith('https://') || c.key.startsWith('PASTE')) return null;
  return window.supabase.createClient(c.url, c.key);
})();
