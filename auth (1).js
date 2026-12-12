(() => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, msg = $('#msg');
let signUp = false;
function mode(up) {
  signUp = up;
  $('#tabIn').setAttribute('aria-selected', !up); $('#tabUp').setAttribute('aria-selected', up);
  $('#title').textContent = up ? 'Create your account' : 'Welcome back';
  $('#sub').textContent = up ? 'Sign up to publish your page at a short address.' : 'Log in to publish and edit your page.';
  $('#submit').textContent = up ? 'Create account' : 'Log in';
  $('#pw').autocomplete = up ? 'new-password' : 'current-password';
  msg.textContent = '';
}
$('#tabIn').addEventListener('click', () => mode(false));
$('#tabUp').addEventListener('click', () => mode(true));
$('#show').addEventListener('change', e => { $('#pw').type = e.target.checked ? 'text' : 'password'; });
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!db) { msg.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
  const email = $('#email').value.trim(), password = $('#pw').value;
  if (!email || password.length < 6) { msg.textContent = 'Enter your email and a password of at least 6 characters.'; return; }
  const { data, error } = signUp ? await db.auth.signUp({ email, password }) : await db.auth.signInWithPassword({ email, password });
  if (error) { msg.textContent = error.message; return; }
  msg.textContent = signUp && !data.session ? 'Check your email to confirm your account, then log in.' : 'Done.';
  show();
});
$('#logout').addEventListener('click', async () => { await db.auth.signOut(); msg.textContent = 'Logged out.'; show(); });
async function show() {
  if (!db) { msg.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
  const { data: { session } } = await db.auth.getSession();
  $('#in').hidden = !!session; $('#out').hidden = !session;
  $('#title').hidden = !!session; $('#sub').hidden = !!session;
  if (session) $('#who').textContent = session.user.email;
}
show();
})();
