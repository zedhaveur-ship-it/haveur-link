(async () => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, reel = $('#reel'), note = $('#note');
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const THEMES = ['obsidian', 'graphite', 'silver', 'ivory'];
const say = m => { note.hidden = false; note.textContent = m; };
if (!db) { say('Setup needed: add your Supabase URL and key to config.js.'); return; }
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
function avatar(d, name) {
  const av = el('div', 'avatar', (name[0] || '?').toUpperCase());
  const src = safeUrl(String(d.img || '').slice(0, 500));
  if (src) { const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = () => av.replaceChildren(im); im.src = src; }
  return av;
}
const slide = child => { const s = el('section', 'slide'); s.append(child); reel.append(s); };
const [pr, ps] = await Promise.all([
  db.from('profiles').select('username,data,updated_at').order('updated_at', { ascending: false }).limit(30),
  db.from('posts').select('id,caption,url,created_at,profiles(username,data)').order('created_at', { ascending: false }).limit(30)
]);
let count = 0;
if (ps.error) say('Posts are not set up yet. Run the posts SQL in Supabase. Details: ' + ps.error.message);
else ps.data.forEach(r => {
  const p = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles; if (!p) return;
  const d = p.data || {}, name = String(d.name || p.username).slice(0, 24);
  const a = el('article', 'post');
  const head = el('a', 'posthead'); head.href = 'profile.html?u=' + encodeURIComponent(p.username);
  const who = el('div'); who.append(el('strong', '', name), el('span', '', '@' + p.username));
  head.append(avatar(d, name), who); a.append(head, el('p', '', r.caption));
  const u = r.url && safeUrl(r.url);
  if (u) { const l = el('a', 'btn ghost', 'Watch clip'); l.href = u; l.target = '_blank'; l.rel = 'noopener noreferrer'; a.append(l); }
  a.append(el('time', '', new Date(r.created_at).toLocaleDateString()));
  slide(a); count++;
});
if (pr.error) { say('Could not load pages: ' + pr.error.message); return; }
pr.data.forEach(r => {
  const d = r.data || {}, name = String(d.name || r.username).slice(0, 24);
  const a = el('a', 'profile card'); a.href = 'profile.html?u=' + encodeURIComponent(r.username);
  a.dataset.theme = THEMES.includes(d.theme) ? d.theme : 'obsidian';
  a.append(avatar(d, name), el('h2', '', name), el('p', 'handle', '@' + r.username), el('p', 'bio', String(d.bio || '').slice(0, 180)));
  slide(a); count++;
});
if (!count && note.hidden) say('Nothing here yet. Publish your page and tap + to post.');
})();
