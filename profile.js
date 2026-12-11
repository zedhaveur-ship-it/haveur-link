(async () => {
'use strict';
window.addEventListener('hashchange', () => location.reload());
const $ = s => document.querySelector(s);
const THEMES = ['obsidian', 'graphite', 'silver', 'ivory'];
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(decodeURIComponent(s)), c => c.charCodeAt(0))));

const m = location.hash.match(/^#p=(.+)$/);
let o = null;
const uname = new URLSearchParams(location.search).get('u');
try {
  if (uname && window.HDB) {
    const { data } = await window.HDB.from('profiles').select('data').eq('username', uname.toLowerCase()).maybeSingle();
    o = data && data.data;
  } else if (m) o = dec(m[1]);
} catch {}
if (!o || typeof o !== 'object') { $('#profile').hidden = true; $('#missing').hidden = false; return; }

const name = str(o.name, 40).trim(), user = str(o.user, 24).toLowerCase(), email = str(o.email, 80).trim();
$('#profile').dataset.theme = THEMES.includes(o.theme) ? o.theme : 'obsidian';
$('#pName').textContent = name || 'Unnamed page';
$('#pUser').textContent = '@' + (user || 'username');
$('#pBio').textContent = str(o.bio, 180);
document.title = (name || 'Profile') + ' | HAVEUR Link';

const av = $('#pAvatar');
av.textContent = (name[0] || '?').toUpperCase();
const src = safeUrl(str(o.img, 500));
if (src) {
  const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer';
  im.onload = () => av.replaceChildren(im); im.src = src;
}

const items = [];
if (validEmail(email)) items.push({ l: 'Email', u: 'mailto:' + email });
(Array.isArray(o.links) ? o.links : []).slice(0, 12).forEach(x => {
  const l = str(x && x.l, 40).trim(), u = safeUrl(str(x && x.u, 500));
  if (l && u) items.push({ l, u });
});
items.forEach(x => {
  const li = document.createElement('li'), a = document.createElement('a');
  a.href = x.u; a.textContent = x.l;
  if (x.u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  li.append(a); $('#pLinks').append(li);
});
$('#pEmpty').hidden = items.length > 0;
})();
