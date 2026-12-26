import { createClient } from '@aws-amplifygen3/backend-client-js';
import { url, key } from './auth-config.js';

// no backend connected: leave the app as it is
if (url && key) start(createClient(url, key));

function start(backend) {
  document.head.insertAdjacentHTML('beforeend', '<style>#authForm input,#authForm button{width:100%;margin-top:8px}#authBtn{margin-left:auto;font-size:14px}</style>');
  document.body.insertAdjacentHTML('beforeend', `
<dialog id="authBox">
  <h2>Your Hungrito account</h2>
  <form id="authForm">
    <input id="authEmail" type="email" placeholder="Email" autocomplete="email" aria-label="Email" required>
    <input id="authPass" type="password" placeholder="Password (8+ characters)" aria-label="Password" minlength="8" required>
    <button value="in">Sign in</button>
    <button value="up">Create account</button>
  </form>
  <p id="authMsg" aria-live="polite"></p>
  <button id="authClose" type="button">Close</button>
</dialog>`);

  const $ = id => document.getElementById(id);
  const btn = Object.assign(document.createElement('button'), { id: 'authBtn', type: 'button', textContent: 'Sign in' });
  document.querySelector('.brand').append(btn);

  let signedIn = false;
  const show = value => { signedIn = value; btn.textContent = value ? 'Sign out' : 'Sign in'; };
  backend.auth.getSession().then(({ data }) => show(!!data?.session));

  btn.onclick = async () => {
    if (!signedIn) return $('authBox').showModal();
    const { error } = await backend.auth.signOut();
    if (!error) show(false);
  };
  $('authClose').onclick = () => $('authBox').close();

  $('authForm').onsubmit = async e => {
    e.preventDefault();
    const up = e.submitter?.value === 'up';
    const details = { email: $('authEmail').value.trim(), password: $('authPass').value };
    $('authMsg').textContent = 'Please wait…';
    try {
      const { error } = await (up ? backend.auth.signUp.email(details) : backend.auth.signIn.email(details));
      if (error) throw error;
      show(true);
      $('authForm').reset();
      $('authMsg').textContent = '';
      $('authBox').close();
    } catch (err) {
      $('authMsg').textContent = err.message || 'Something went wrong. Please try again.';
    }
  };
}
