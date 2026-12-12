(async () => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, feed = $('#feed'), st = $('#st');
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const THEMES = ['obsidian', 'graphite', 'silver', 'ivory'];
if (!db) { st.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
const { data, error } = await db.from('profiles').select('username,data,updated_at').order('updated_at', { ascending: false }).limit(30);
if (error) { st.textContent = 'Could not load pages: ' + error.message; return; }
if (!data.length) { st.textContent = 'No pages published yet. Build yours and press Publish to be the first.'; return; }
st.hidden = true;
data.forEach(r => {
  const d = r.data || {}, name = String(d.name || r.username).slice(0, 40);
  const a = document.createElement('a');
  a.className = 'profile card'; a.href = 'profile.html?u=' + encodeURIComponent(r.username);
  a.dataset.theme = THEMES.includes(d.theme) ? d.theme : 'obsidian';
  const av = document.createElement('div'); av.className = 'avatar'; av.textContent = (name[0] || '?').toUpperCase();
  const src = safeUrl(String(d.img || '').slice(0, 500));
  if (src) { const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = () => av.replaceChildren(im); im.src = src; }
  const h = document.createElement('h2'); h.textContent = name;
  const u = document.createElement('p'); u.className = 'handle'; u.textContent = '@' + r.username;
  const b = document.createElement('p'); b.className = 'bio'; b.textContent = String(d.bio || '').slice(0, 180);
  a.append(av, h, u, b); feed.append(a);
});
})();
