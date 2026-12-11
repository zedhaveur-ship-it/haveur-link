(() => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, msg = $('#msg');
$('#in').addEventListener('submit', e => e.preventDefault());
if (!db) { msg.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
async function show() {
  const { data: { session } } = await db.auth.getSession();
  $('#in').hidden = !!session; $('#out').hidden = !session;
  if (session) $('#who').textContent = session.user.email;
}
async function go(signUp) {
  const email = $('#email').value.trim(), password = $('#pw').value;
  if (!email || password.length < 6) { msg.textContent = 'Enter your email and a password of at least 6 characters.'; return; }
  const { data, error } = signUp ? await db.auth.signUp({ email, password }) : await db.auth.signInWithPassword({ email, password });
  if (error) { msg.textContent = error.message; return; }
  msg.textContent = signUp && !data.session ? 'Check your email to confirm your account, then log in.' : 'Done.';
  show();
}
$('#login').addEventListener('click', () => go(false));
$('#signup').addEventListener('click', () => go(true));
$('#logout').addEventListener('click', async () => { await db.auth.signOut(); msg.textContent = 'Logged out.'; show(); });
show();
})();
