import { createClient } from '@aws-amplifygen3/backend-client-js';
import { url, key } from './auth-config.js';

// no backend connected: leave the app as it is
if (url && key) start(createClient(url, key));

function start(backend) {
  const auth = backend.auth;
  document.head.insertAdjacentHTML('beforeend', `<style>
#authForm input,#authForm button,#authBox>button{width:100%;margin-top:8px}
#authBox [hidden]{display:none!important}
#authSubmit{background:var(--lime)}
#authBox .link{border:0;background:none;text-decoration:underline;padding:6px}
#authBtn{margin-left:auto;font-size:14px}</style>`);
  document.body.insertAdjacentHTML('beforeend', `
<dialog id="authBox">
  <h2 id="authTitle"></h2>
  <form id="authForm">
    <input id="authName" placeholder="Full name" autocomplete="name" aria-label="Full name">
    <input id="authEmail" type="email" placeholder="Email" autocomplete="email" aria-label="Email">
    <input id="authPass" type="password" placeholder="Password (8+ characters)" aria-label="Password" minlength="8">
    <input id="authPass2" type="password" placeholder="Confirm password" aria-label="Confirm password" autocomplete="new-password">
    <button id="authSubmit"></button>
  </form>
  <p id="authMsg" aria-live="polite"></p>
  <button type="button" class="link" id="authForgot">Forgot password?</button>
  <button type="button" class="link" id="authSwitch"></button>
  <button type="button" id="authClose">Close</button>
</dialog>`);

  const $ = id => document.getElementById(id);
  const value = id => $(id).value.trim();
  const VIEWS = {
    signin: ['Sign in', 'Sign in', ['authEmail', 'authPass', 'authForgot', 'authSwitch']],
    signup: ['Create account', 'Sign up', ['authName', 'authEmail', 'authPass', 'authPass2', 'authSwitch']],
    check: ['Check your email', 'Resend link', ['authSwitch']],
    forgot: ['Forgot password', 'Send link', ['authEmail', 'authSwitch']],
    reset: ['Set a new password', 'Save password', ['authPass', 'authPass2', 'authSwitch']],
  };
  const FIELDS = ['authName', 'authEmail', 'authPass', 'authPass2', 'authForgot', 'authSwitch'];
  // where email links bring the user back (not possible from localhost)
  const site = location.hostname === 'localhost' ? undefined : location.origin + location.pathname;
  const token = new URLSearchParams(location.search).get('token');
  let view = 'signin', email = '';

  const say = text => { $('authMsg').textContent = text; };
  function open(next, message = '') {
    view = next;
    const [title, action, visible] = VIEWS[next];
    $('authTitle').textContent = title;
    $('authSubmit').textContent = action;
    $('authSwitch').textContent = next === 'signin' ? 'New here? Create an account' : 'Back to sign in';
    FIELDS.forEach(id => {
      const show = visible.includes(id);
      $(id).hidden = !show;
      if ($(id).tagName === 'INPUT') $(id).required = show;
    });
    $('authPass').autocomplete = next === 'signin' ? 'current-password' : 'new-password';
    $('authPass').value = $('authPass2').value = '';
    say(message);
  }

  // plain-English messages; anything not listed gets the general one
  const OOPS = 'Something went wrong. Please try again.';
  const FRIENDLY = {
    INVALID_EMAIL_OR_PASSWORD: 'Wrong email or password.',
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'This email already has an account. Please sign in.',
    PASSWORD_TOO_SHORT: 'Your password needs at least 8 characters.',
    INVALID_EMAIL: 'Please check your email address.',
    INVALID_TOKEN: 'This link has expired. Go back to sign in and use “Forgot password?” again.',
    over_request_rate_limit: 'Too many tries. Please wait a minute.',
  };
  const friendly = error => error.status === 429 ? FRIENDLY.over_request_rate_limit
    : error.status === 0 ? 'Can’t connect. Check your internet and try again.'
    : FRIENDLY[error.code] || OOPS;

  // every auth call returns { data, error }
  async function call(promise) {
    const { data, error } = await promise;
    if (error) {
      console.error(error); // full details for debugging
      const err = new Error(friendly(error));
      err.code = error.code;
      throw err;
    }
    return data;
  }
  const sendLink = () => call(auth.resendVerificationEmail({ email, callbackURL: site }));
  const checkInbox = () => open('check', `Open the link we sent to ${email}, then sign in.`);

  const btn = Object.assign(document.createElement('button'), { id: 'authBtn', type: 'button', textContent: 'Sign in' });
  document.querySelector('.brand').append(btn);
  let user = null;
  const setUser = next => { user = next; btn.textContent = user ? 'Sign out' : 'Sign in'; };
  auth.getSession().then(({ data }) => {
    const found = data?.user || data?.session?.user;
    setUser(found?.emailVerified ? found : null);
  });

  const actions = {
    async signin() {
      email = value('authEmail');
      let data;
      try {
        data = await call(auth.signIn.email({ email, password: $('authPass').value }));
      } catch (err) {
        // the backend has already emailed a new link
        if (err.code === 'EMAIL_NOT_VERIFIED') return checkInbox();
        throw err;
      }
      if (!data.user.emailVerified) {
        await auth.signOut();
        await sendLink();
        return checkInbox();
      }
      setUser(data.user);
      $('authForm').reset();
      $('authBox').close();
    },
    async signup() {
      email = value('authEmail');
      const password = $('authPass').value;
      if (password !== $('authPass2').value) throw new Error('Passwords do not match.');
      const data = await call(auth.signUp.email({ email, password, name: value('authName'), callbackURL: site }));
      // signed in straight away means no email went out yet
      if (data?.session) {
        await auth.signOut();
        await sendLink();
      }
      checkInbox();
    },
    async check() {
      await sendLink();
      say('Link sent. Check your inbox and spam folder.');
    },
    async forgot() {
      email = value('authEmail');
      await call(auth.requestPasswordReset({ email, redirectTo: site }));
      say(`If ${email} has an account, a reset link is on its way.`);
    },
    async reset() {
      const newPassword = $('authPass').value;
      if (newPassword !== $('authPass2').value) throw new Error('Passwords do not match.');
      await call(auth.resetPassword({ token, newPassword }));
      history.replaceState(null, '', location.pathname);
      open('signin', 'Password changed. Please sign in.');
    },
  };

  // one request at a time
  async function run(task) {
    $('authSubmit').disabled = true;
    say('Please wait…');
    try {
      await task();
      if ($('authMsg').textContent === 'Please wait…') say('');
    } catch (err) {
      console.error(err);
      // our own messages are plain Errors; anything else is a crash or a network failure
      say(err.constructor === Error ? err.message : OOPS);
    }
    $('authSubmit').disabled = false;
  }

  $('authForm').onsubmit = e => { e.preventDefault(); run(actions[view]); };
  $('authForgot').onclick = () => open('forgot');
  $('authSwitch').onclick = () => open(view === 'signin' ? 'signup' : 'signin');
  $('authClose').onclick = () => $('authBox').close();
  btn.onclick = async () => {
    if (!user) { open('signin'); return $('authBox').showModal(); }
    const { error } = await auth.signOut();
    if (!error) setUser(null);
  };

  // arrived from a password reset link
  if (token) { open('reset'); $('authBox').showModal(); }
}
