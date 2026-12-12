(() => {
'use strict';
const $ = s => document.querySelector(s), db = window.HDB, msg = $('#msg');
const safeUrl = u => { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
$('#cap').addEventListener('input', e => { $('#count').textContent = e.target.value.length + ' of 300'; });
$('#form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!db) { msg.textContent = 'Setup needed: add your Supabase URL and key to config.js.'; return; }
  const caption = $('#cap').value.trim(), raw = $('#url').value.trim(), url = raw ? safeUrl(raw) : null;
  if (!caption) { msg.textContent = 'Write something first.'; return; }
  if (raw && !url) { msg.textContent = 'The clip link must be a full address starting with https://'; return; }
  try {
    const { data: { session } } = await db.auth.getSession();
    if (!session) { msg.innerHTML = ''; const a = document.createElement('a'); a.href = 'auth.html'; a.textContent = 'Log in'; msg.append(a, ' first, then post.'); return; }
    const { error } = await db.from('posts').insert({ user_id: session.user.id, caption, url });
    if (error) {
      msg.textContent = error.code === '23503' ? 'Publish your page first: open Profile, fill it in, and press Publish.' :
        error.code === '42P01' || /posts/.test(error.message) ? 'Posts are not set up yet. Run the posts SQL in Supabase. Details: ' + error.message : 'Could not post: ' + error.message;
      return;
    }
    $('#cap').value = ''; $('#url').value = ''; $('#count').textContent = '0 of 300';
    msg.innerHTML = ''; const a = document.createElement('a'); a.href = 'explore.html'; a.textContent = 'See it on Home';
    msg.append('Posted. ', a);
  } catch (err) { msg.textContent = 'Error: ' + (err && err.message || err); }
});
})();
