(async () => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, st = $('#st');
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const THEMES = ['obsidian', 'graphite', 'silver', 'ivory'];
if (!db) { st.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
function avatar(d, name) {
  const av = document.createElement('div'); av.className = 'avatar'; av.textContent = (name[0] || '?').toUpperCase();
  const src = safeUrl(String(d.img || '').slice(0, 500));
  if (src) { const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = () => av.replaceChildren(im); im.src = src; }
  return av;
}
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const [pr, ps] = await Promise.all([
  db.from('profiles').select('username,data,updated_at').order('updated_at', { ascending: false }).limit(30),
  db.from('posts').select('id,caption,url,created_at,profiles(username,data)').order('created_at', { ascending: false }).limit(30)
]);

const note = $('#postsNote');
if (ps.error) { note.hidden = false; note.textContent = 'Posts are not set up yet. Run the posts SQL in Supabase. Details: ' + ps.error.message; }
else if (!ps.data.length) { note.hidden = false; note.textContent = 'No posts yet. Tap + to write the first one.'; }
else ps.data.forEach(r => {
  const p = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles; if (!p) return;
  const d = p.data || {}, name = String(d.name || p.username).slice(0, 40);
  const a = el('article', 'post');
  const head = el('a', 'posthead'); head.href = 'profile.html?u=' + encodeURIComponent(p.username);
  const who = el('div'); who.append(el('strong', '', name), el('span', '', '@' + p.username));
  head.append(avatar(d, name), who);
  a.append(head, el('p', '', r.caption));
  const u = r.url && safeUrl(r.url);
  if (u) { const l = el('a', 'btn ghost', 'Watch clip'); l.href = u; l.target = '_blank'; l.rel = 'noopener noreferrer'; a.append(l); }
  a.append(el('time', '', new Date(r.created_at).toLocaleDateString()));
  $('#posts').append(a);
});

if (pr.error) { st.textContent = 'Could not load pages: ' + pr.error.message; return; }
if (!pr.data.length) { st.textContent = 'No pages published yet. Build yours and press Publish.'; return; }
st.hidden = true;
pr.data.forEach(r => {
  const d = r.data || {}, name = String(d.name || r.username).slice(0, 40);
  const a = el('a', 'profile card'); a.href = 'profile.html?u=' + encodeURIComponent(r.username);
  a.dataset.theme = THEMES.includes(d.theme) ? d.theme : 'obsidian';
  a.append(avatar(d, name), el('h2', '', name), el('p', 'handle', '@' + r.username), el('p', 'bio', String(d.bio || '').slice(0, 180)));
  $('#feed').append(a);
});
})();
