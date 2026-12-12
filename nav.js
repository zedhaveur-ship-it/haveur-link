(() => {
const here = location.pathname.split('/').pop() || 'index.html';
const ic = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const items = [
  ['explore.html', 'Home', ic('<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'), ''],
  ['post.html', 'Create post', ic('<path d="M12 5v14M5 12h14"/>'), 'plus'],
  ['index.html#builder', 'Profile', ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'), '']
];
const nav = document.createElement('nav');
nav.className = 'bnav'; nav.setAttribute('aria-label', 'Main');
nav.innerHTML = items.map(([href, label, svg, cls]) => {
  const cur = href.split('#')[0] === here || (href.startsWith('index') && here === 'auth.html');
  return '<a href="' + href + '" class="' + cls + '"' + (cur ? ' aria-current="page"' : '') + (cls ? ' aria-label="' + label + '"' : '') + '>' + svg + '<span>' + label + '</span></a>';
}).join('');
document.body.append(nav);
document.body.classList.add('hasnav');
})();
