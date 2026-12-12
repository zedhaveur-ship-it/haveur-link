(() => {
'use strict';
const $ = s => document.querySelector(s);
const KEY = 'haveur-link-v1';
const THEMES = ['obsidian', 'graphite', 'silver', 'ivory'];

const SAMPLES = {
  creator: { name: 'Maya Ortiz', user: 'mayamakes', theme: 'obsidian', img: '', email: 'hello@example.com',
    bio: 'Photographer and filmmaker. Slow mornings, fast edits. Open for commissions.',
    links: [{ l: 'Portfolio', u: 'https://example.com' }, { l: 'Instagram', u: 'https://instagram.com/' }, { l: 'YouTube channel', u: 'https://youtube.com/' }] },
  gamer: { name: 'Kade "Nova" Reyes', user: 'novaplays', theme: 'graphite', img: '', email: '',
    bio: 'Competitive FPS player and weekend streamer. Ranked grind, Tuesday and Friday nights.',
    links: [{ l: 'Twitch', u: 'https://twitch.tv/' }, { l: 'Discord community', u: 'https://discord.com/' }, { l: 'Best clips', u: 'https://youtube.com/' }] },
  business: { name: 'Harbor Coffee Roasters', user: 'harborcoffee', theme: 'ivory', img: '', email: 'orders@example.com',
    bio: 'Small-batch roasters. Open daily, 7am to 5pm. Order beans online or visit the bar.',
    links: [{ l: 'Order beans', u: 'https://example.com/shop' }, { l: 'Find us on the map', u: 'https://maps.google.com/' }, { l: 'Instagram', u: 'https://instagram.com/' }] }
};

const imgStr = v => (typeof v === 'string' ? v.slice(0, v.startsWith('data:image/jpeg;base64,') ? 400000 : 500) : '');
const clone = o => JSON.parse(JSON.stringify(o));
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
function clean(o) {
  o = o && typeof o === 'object' ? o : {};
  return {
    name: str(o.name, 24), user: str(o.user, 24).toLowerCase(), bio: str(o.bio, 180),
    img: imgStr(o.img), banner: imgStr(o.banner), tagline: str(o.tagline, 60), email: str(o.email, 80),
    theme: THEMES.includes(o.theme) ? o.theme : 'obsidian',
    links: (Array.isArray(o.links) ? o.links : []).slice(0, 12).map(x => ({ l: str(x && x.l, 40), u: str(x && x.u, 500) }))
  };
}
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const imgUrl = u => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u) ? u : safeUrl(u));
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

let S = clean(SAMPLES.creator);

/* ---------- messages ---------- */
let timer;
function toast(msg, ms) {
  const t = $('#status'); t.textContent = msg; t.classList.add('show');
  clearTimeout(timer); timer = setTimeout(() => t.classList.remove('show'), ms || 3200);
}

/* ---------- validation ---------- */
function setErr(id, msg, input) {
  $('#' + id).textContent = msg;
  input.classList.toggle('invalid', !!msg);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}
function validate() {
  let bad = 0;
  const check = (id, input, msg) => { setErr(id, msg, input); if (msg) bad++; };
  check('e-name', $('#f-name'), S.name.trim() ? '' : 'Enter a display name.');
  check('e-user', $('#f-user'), /^[a-z0-9_.]{3,24}$/.test(S.user) ? '' : 'Use 3 to 24 lowercase letters, numbers, dots or underscores.');
  check('e-email', $('#f-email'), !S.email.trim() || validEmail(S.email.trim()) ? '' : 'Enter a valid email, like you@example.com');
  document.querySelectorAll('#linkList li[data-i]').forEach(li => {
    const x = S.links[+li.dataset.i], ins = li.querySelectorAll('input'), err = li.querySelector('.err');
    const filled = x.l.trim() || x.u.trim();
    const msg = filled && !(x.l.trim() && safeUrl(x.u)) ? 'Add a label and a full link starting with https://' : '';
    err.textContent = msg; ins.forEach(i => i.classList.toggle('invalid', !!msg));
    if (msg) bad++;
  });
  return bad;
}

/* ---------- preview ---------- */
function renderPreview() {
  $('#profile').dataset.theme = S.theme;
  const av = $('#pAvatar'), initial = (S.name.trim()[0] || '?').toUpperCase();
  const src = imgUrl(S.img) || '';
  if (!src || av.dataset.src !== src) {
    av.dataset.src = src; av.replaceChildren(); av.textContent = initial;
    if (src) { const im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = () => av.replaceChildren(im); im.src = src; }
  }
  $('#pName').textContent = S.name.trim() || 'Your name';
  $('#pUser').textContent = '@' + (S.user || 'username');
  $('#pBio').textContent = S.bio;
  const items = [];
  if (validEmail(S.email.trim())) items.push({ l: 'Email', u: 'mailto:' + S.email.trim() });
  S.links.forEach(x => { const u = safeUrl(x.u); if (x.l.trim() && u) items.push({ l: x.l.trim(), u }); });
  const ul = $('#pLinks'); ul.replaceChildren();
  items.forEach(x => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = x.u; const ic = document.createElement('span'); ic.className = 'ico'; ic.textContent = x.l[0].toUpperCase(); const tx = document.createElement('span'); tx.textContent = x.l; a.append(ic, tx);
    if (x.u.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    li.append(a); ul.append(li);
  });
  const bn = $('#pBanner'), bs = imgUrl(S.banner) || '';
  if (bn.dataset.src !== bs) {
    bn.dataset.src = bs; bn.replaceChildren(); bn.hidden = !bs && !bn.hasAttribute('data-edit');
    if (bs) { const bi = new Image(); bi.alt = ''; bi.referrerPolicy = 'no-referrer'; bi.src = bs; bn.append(bi); }
  }
  $('#pEmpty').hidden = items.length > 0;
  $('#pTag').textContent = S.tagline.trim(); $('#pTag').hidden = !S.tagline.trim();
  $('#bioCount').textContent = S.bio.length + ' of 180 characters';
}
function update() { validate(); renderPreview(); }

/* ---------- link editor ---------- */
function renderLinks(focusIdx) {
  const ul = $('#linkList'); ul.replaceChildren();
  if (!S.links.length) {
    const li = document.createElement('li'); li.className = 'empty';
    li.textContent = 'No links yet. Add your first one below.'; ul.append(li); return;
  }
  S.links.forEach((x, i) => {
    const li = document.createElement('li'); li.dataset.i = i;
    const mk = (key, label, ph, type) => {
      const l = document.createElement('label'); l.textContent = label;
      const inp = document.createElement('input'); inp.type = type; inp.value = x[key]; inp.placeholder = ph; inp.maxLength = 500;
      inp.addEventListener('input', () => { S.links[i][key] = inp.value; update(); });
      l.append(inp); return l;
    };
    const err = document.createElement('p'); err.className = 'err'; err.setAttribute('role', 'alert');
    const tools = document.createElement('div'); tools.className = 'tools';
    const btn = (txt, aria, fn, dis) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost';
      b.textContent = txt; b.setAttribute('aria-label', aria + ' link ' + (i + 1)); b.disabled = !!dis;
      b.addEventListener('click', fn); return b;
    };
    tools.append(
      btn('Move up', 'Move up', () => move(i, -1), i === 0),
      btn('Move down', 'Move down', () => move(i, 1), i === S.links.length - 1),
      btn('Remove', 'Remove', () => { S.links.splice(i, 1); renderLinks(); update(); toast('Link removed.'); })
    );
    li.append(mk('l', 'Label', 'Instagram', 'text'), mk('u', 'Web address', 'https://', 'url'), err, tools);
    ul.append(li);
  });
  if (focusIdx != null) ul.querySelector(`li[data-i="${focusIdx}"] input`).focus();
}
function move(i, d) {
  const j = i + d; if (j < 0 || j >= S.links.length) return;
  [S.links[i], S.links[j]] = [S.links[j], S.links[i]];
  renderLinks(); update();
}
$('#addLink').addEventListener('click', () => {
  if (S.links.length >= 12) return toast('You can add up to 12 links.');
  S.links.push({ l: '', u: '' }); renderLinks(S.links.length - 1); update();
});

/* ---------- form fields ---------- */
const fields = { name: '#f-name', user: '#f-user', bio: '#f-bio', tagline: '#f-tagline', email: '#f-email', theme: '#f-theme' };
function fillForm() {
  for (const k in fields) $(fields[k]).value = S[k];
  renderLinks(); update();
}
for (const k in fields) {
  $(fields[k]).addEventListener('input', e => {
    S[k] = k === 'user' ? e.target.value.toLowerCase().replace(/\s/g, '') : e.target.value;
    if (k === 'user') e.target.value = S[k];
    update();
  });
}
$('#editor').addEventListener('submit', e => e.preventDefault());
$('#f-sample').addEventListener('change', e => {
  const s = SAMPLES[e.target.value]; if (!s) return;
  S = clean(s); fillForm(); toast('Sample loaded. Edit it, then save to keep it.');
  e.target.value = '';
});

/* ---------- gallery photos ---------- */
function cropJpeg(file, w, h) {
  return new Promise((res, rej) => {
    if (!file.type.startsWith('image/')) return rej(new Error('That file is not an image.'));
    if (file.size > 15 * 1024 * 1024) return rej(new Error('That photo is too large (15 MB max).'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k, g = c.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.84));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not read that image. Try a JPG or PNG.')); };
    im.src = url;
  });
}
[['Avatar', 'img', 512, 512], ['Banner', 'banner', 1200, 400]].forEach(([n, key, w, h]) => {
  const inp = $('#file' + n);
  $('#pick' + n).addEventListener('click', () => inp.click());
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; inp.value = ''; if (!f) return;
    $('#e-media').textContent = '';
    try { S[key] = await cropJpeg(f, w, h); update(); toast('Photo added. It uploads when you Publish.'); }
    catch (e) { $('#e-media').textContent = e.message; }
  });
  $('#rm' + n).addEventListener('click', () => { S[key] = ''; update(); });
});

/* ---------- save and load ---------- */
$('#saveBtn').addEventListener('click', () => {
  if (validate()) return toast('Fix the highlighted fields first.');
  try { localStorage.setItem(KEY, JSON.stringify(S)); toast('Saved in this browser.'); }
  catch { toast('Saving is blocked in this browser. Check private mode or storage settings.'); }
});
function loadSaved(quiet) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) { if (!quiet) toast('Nothing saved yet. Press Save first.'); return false; }
    S = clean(JSON.parse(raw)); fillForm(); if (!quiet) toast('Saved page loaded.'); return true;
  } catch { if (!quiet) toast('Could not read the saved page.'); return false; }
}
$('#loadBtn').addEventListener('click', () => loadSaved(false));

/* ---------- share link ---------- */
const enc = o => encodeURIComponent(btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))));
const dec = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(decodeURIComponent(s)), c => c.charCodeAt(0))));
$('#copyBtn').addEventListener('click', async () => {
  if (validate()) return toast('Fix the highlighted fields first.');
  const share = { ...S }; let cut = false;
  ['img', 'banner'].forEach(k => { if (share[k].startsWith('data:')) { share[k] = ''; cut = true; } });
  const url = new URL('profile.html', location.href).href + '#p=' + enc(share);
  try { await navigator.clipboard.writeText(url); toast(cut ? 'Link copied. Gallery photos appear only after you Publish.' : 'Link copied. It opens your page.'); }
  catch {
    const t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    t.remove(); toast(ok ? 'Link copied.' : 'Copy failed. Your browser blocked clipboard access.');
  }
});

/* ---------- publish ---------- */
$('#pubBtn').addEventListener('click', async () => {
  const say = m => toast(m, 15000);
  try {
  say('Publishing...');
  const db = window.HDB;
  if (!db) return say('Publishing is not set up yet. Add your Supabase details to config.js.');
  if (validate()) return say('Fix the highlighted fields first.');
  const { data: { session } } = await db.auth.getSession();
  if (!session) return say('Log in first. Open Log in from the menu.');
  for (const [key, file] of [['img', 'avatar.jpg'], ['banner', 'banner.jpg']]) {
    if (!S[key].startsWith('data:')) continue;
    say('Uploading photo...');
    const blob = await (await fetch(S[key])).blob(), path = session.user.id + '/' + file;
    const up = await db.storage.from('media').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
    if (up.error) return say('Photo upload failed: ' + up.error.message + ' (Did you run the photo storage SQL in Supabase?)');
    S[key] = db.storage.from('media').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
  }
  const { error } = await db.from('profiles').upsert({ user_id: session.user.id, username: S.user, data: S, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) return say(error.code === '23505' ? 'That username is taken. Choose another.' : 'Could not publish: ' + error.message);
  const url = new URL('profile.html', location.href).href + '?u=' + S.user;
  const a = $('#pubLink'); a.href = url; a.textContent = url; a.hidden = false;
  try { await navigator.clipboard.writeText(url); say('Published. Your address is copied.'); } catch { say('Published. Your address is shown above the preview.'); }
  } catch (e) { say('Publish error: ' + (e && e.message ? e.message : e)); }
});

/* ---------- preview size ---------- */
function setView(mobile) {
  $('#frame').className = 'frame ' + (mobile ? 'mobile' : 'desktop');
  $('#vMobile').setAttribute('aria-pressed', mobile);
  $('#vDesktop').setAttribute('aria-pressed', !mobile);
}
$('#vMobile').addEventListener('click', () => setView(true));
$('#vDesktop').addEventListener('click', () => setView(false));

/* ---------- menu and footer ---------- */
const menu = $('#menu'), mb = $('#menuBtn');
mb.addEventListener('click', () => { const o = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
$('#year').textContent = new Date().getFullYear();

/* ---------- start up ---------- */
const m = location.hash.match(/^#p=(.+)$/);
let started = false;
if (m) {
  try { S = clean(dec(m[1])); started = true; fillForm(); toast('Shared page loaded.'); } catch { toast('That shared link is damaged, so a sample was loaded instead.'); }
}
if (!started && !loadSaved(true)) fillForm();
(async () => {
  const db = window.HDB; if (!db || m) return;
  try {
    const { data: { session } } = await db.auth.getSession(); if (!session) return;
    const { data } = await db.from('profiles').select('data').eq('user_id', session.user.id).maybeSingle();
    if (data && data.data) { S = clean(data.data); fillForm(); toast('Loaded your published page.'); }
  } catch {}
})();
})();
