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
let o = null, uid = null;
const uname = new URLSearchParams(location.search).get('u');
try {
  if (uname && window.HDB) {
    const { data } = await window.HDB.from('profiles').select('user_id,data').eq('username', uname.toLowerCase()).maybeSingle();
    o = data && data.data; uid = data && data.user_id;
  } else if (m) o = dec(m[1]);
} catch {}
if (!o || typeof o !== 'object') { $('#profile').hidden = true; $('#missing').hidden = false; return; }

const name = str(o.name, 24).trim(), user = str(o.user, 24).toLowerCase(), email = str(o.email, 80).trim();
$('#profile').dataset.theme = THEMES.includes(o.theme) ? o.theme : 'obsidian';
$('#pName').textContent = name || 'Unnamed page';
$('#pUser').textContent = '@' + (user || 'username');
$('#pBio').textContent = str(o.bio, 180);
const tg = str(o.tagline, 60).trim(); $('#pTag').textContent = tg; $('#pTag').hidden = !tg;
document.title = (name || 'Profile') + ' | HAVEUR Link';
const bsrc = safeUrl(str(o.banner, 500));
if (bsrc) { const bi = new Image(); bi.alt = ''; bi.referrerPolicy = 'no-referrer'; bi.src = bsrc; $('#pBanner').append(bi); $('#pBanner').hidden = false; }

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
  a.href = x.u; const ic = document.createElement('span'); ic.className = 'ico'; ic.textContent = x.l[0].toUpperCase(); const tx = document.createElement('span'); tx.textContent = x.l; a.append(ic, tx);
  if (x.u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  li.append(a); $('#pLinks').append(li);
});
$('#pEmpty').hidden = items.length > 0;
if (uid && window.HDB) {
  const db = window.HDB;
  const { data: posts } = await db.from('posts').select('id,caption,url,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(20);
  if (posts && posts.length) {
    let me = null;
    try { const { data: { session } } = await db.auth.getSession(); me = session && session.user.id; } catch {}
    posts.forEach(r => {
      const a = document.createElement('article'); a.className = 'post';
      const p = document.createElement('p'); p.textContent = r.caption; a.append(p);
      const u = r.url && safeUrl(r.url);
      if (u) { const l = document.createElement('a'); l.className = 'btn ghost'; l.href = u; l.target = '_blank'; l.rel = 'noopener noreferrer'; l.textContent = 'Watch clip'; a.append(l); }
      const t = document.createElement('time'); t.textContent = new Date(r.created_at).toLocaleDateString(); a.append(t);
      if (me === uid) {
        const d = document.createElement('button'); d.type = 'button'; d.className = 'btn ghost'; d.textContent = 'Delete post';
        d.addEventListener('click', async () => {
          const { error } = await db.from('posts').delete().eq('id', r.id);
          if (error) d.textContent = 'Could not delete'; else a.remove();
        });
        a.append(d);
      }
      $('#pPostList').append(a);
    });
    $('#pPosts').hidden = false;
  }
}
})();
