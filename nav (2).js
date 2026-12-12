(() => {
const here = location.pathname.split('/').pop() || 'index.html';
const ic = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const items = [
  ['explore.html', 'Home', ic('<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'), ''],
  ['post.html', 'Create post', ic('<path d="M12 5v14M5 12h14"/>'), 'plus'],
  ['index.html#builder', 'Profile', ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'), '']
];
[['icon', 'icon.svg'], ['apple-touch-icon', 'icon-192.png'], ['manifest', 'manifest.webmanifest']].forEach(([r, h]) => { const l = document.createElement('link'); l.rel = r; l.href = h; document.head.append(l); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const nav = document.createElement('nav');
nav.className = 'bnav'; nav.setAttribute('aria-label', 'Main');
nav.innerHTML = items.map(([href, label, svg, cls]) => {
  const cur = href.split('#')[0] === here || (href.startsWith('index') && here === 'auth.html');
  return '<a href="' + href + '" class="' + cls + '"' + (cur ? ' aria-current="page"' : '') + (cls ? ' aria-label="' + label + '"' : '') + '>' + svg + '<span>' + label + '</span></a>';
}).join('');
const lens = document.createElement('span'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true');
nav.prepend(lens);
document.body.append(nav); document.body.classList.add('hasnav');
const links = [...nav.querySelectorAll('a')], cur = links.find(a => a.hasAttribute('aria-current'));
const place = el => { lens.style.left = el.offsetLeft + 'px'; lens.style.width = el.offsetWidth + 'px'; };
requestAnimationFrame(() => { if (cur) { place(cur); lens.style.opacity = 1; } });
const nearest = () => { const c = lens.offsetLeft + lens.offsetWidth / 2; return links.reduce((b, a) => Math.abs(a.offsetLeft + a.offsetWidth / 2 - c) < Math.abs(b.offsetLeft + b.offsetWidth / 2 - c) ? a : b); };
let sx = 0, sl = 0, down = false, moved = false;
nav.addEventListener('pointerdown', e => { sx = e.clientX; down = true; moved = false; });
nav.addEventListener('pointermove', e => {
  if (!down) return;
  const dx = e.clientX - sx;
  if (!moved) {
    if (Math.abs(dx) < 8) return;
    moved = true; nav.setPointerCapture(e.pointerId); nav.classList.add('drag');
    if (!cur) { lens.style.width = links[0].offsetWidth + 'px'; lens.style.left = links[0].offsetLeft + 'px'; }
    lens.style.opacity = 1; sl = lens.offsetLeft;
  }
  lens.style.left = Math.max(0, Math.min(nav.clientWidth - lens.offsetWidth, sl + dx)) + 'px';
});
const end = () => {
  if (!down) return; down = false; nav.classList.remove('drag');
  if (!moved) return;
  const t = nearest(); place(t);
  nav.dataset.swiped = '1'; setTimeout(() => delete nav.dataset.swiped, 400);
  if (t !== cur) setTimeout(() => { location.href = t.getAttribute('href'); }, 240);
};
nav.addEventListener('pointerup', end); nav.addEventListener('pointercancel', end);
nav.addEventListener('click', e => { if (nav.dataset.swiped) { e.preventDefault(); e.stopPropagation(); } }, true);
})();
