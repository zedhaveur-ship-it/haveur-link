// Paste your own values from Supabase: Project Settings > API.
// The "anon public" key is designed to be public. NEVER paste the service_role key here.
window.HAVEUR_CONFIG = { url: 'https://xfkwceotcyqyscmxyjro.supabase.co/rest/v1/', key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhma3djZW90Y3lxeXNjbXh5anJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5Njc1NTMsImV4cCI6MjExMjU0MzU1M30.FK94_pzJJ61D4wQLXJLkH2jotiiMZcNlY-MLhI8aCjI' };
window.HDB = (() => {
  const c = window.HAVEUR_CONFIG;
  if (!window.supabase || !c.url.startsWith('https://') || c.key.startsWith('PASTE')) return null;
  return window.supabase.createClient(c.url, c.key);
})();
