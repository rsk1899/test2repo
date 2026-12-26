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
    <input id="authCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code" aria-label="Verification code">
    <input id="authPass" type="password" placeholder="Password (8+ characters)" aria-label="Password" minlength="8">
    <input id="authPass2" type="password" placeholder="Confirm password" aria-label="Confirm password" autocomplete="new-password">
    <button id="authSubmit"></button>
  </form>
  <p id="authMsg" aria-live="polite"></p>
  <button type="button" class="link" id="authResend">Resend code</button>
  <button type="button" class="link" id="authForgot">Forgot password?</button>
  <button type="button" class="link" id="authSwitch"></button>
  <button type="button" id="authClose">Close</button>
</dialog>`);

  const $ = id => document.getElementById(id);
  const value = id => $(id).value.trim();
  const VIEWS = {
    signin: ['Sign in', 'Sign in', ['authEmail', 'authPass', 'authForgot', 'authSwitch']],
    signup: ['Create account', 'Sign up', ['authName', 'authEmail', 'authPass', 'authPass2', 'authSwitch']],
    verify: ['Verify your email', 'Verify', ['authCode', 'authResend', 'authSwitch']],
    forgot: ['Forgot password', 'Send code', ['authEmail', 'authSwitch']],
    reset: ['Set a new password', 'Save password', ['authCode', 'authPass', 'authPass2', 'authResend', 'authSwitch']],
  };
  const FIELDS = ['authName', 'authEmail', 'authCode', 'authPass', 'authPass2', 'authForgot', 'authResend', 'authSwitch'];
  let view = 'signin', email = '', password = '';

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
    $('authCode').value = $('authPass').value = $('authPass2').value = '';
    say(message);
  }

  // every auth call returns { data, error }
  async function call(promise) {
    const { data, error } = await promise;
    if (error) throw new Error(error.status === 429 || error.code === 'over_request_rate_limit'
      ? 'Too many tries. Please wait a minute.' : error.message || 'Something went wrong. Please try again.');
    return data;
  }
  const sendCode = type => call(auth.emailOtp.sendVerificationOtp({ email, type }));

  const btn = Object.assign(document.createElement('button'), { id: 'authBtn', type: 'button', textContent: 'Sign in' });
  document.querySelector('.brand').append(btn);
  let user = null;
  const setUser = next => { user = next; btn.textContent = user ? 'Sign out' : 'Sign in'; };
  auth.getSession().then(({ data }) => setUser(data?.user?.emailVerified ? data.user : null));

  async function signIn() {
    const data = await call(auth.signIn.email({ email, password }));
    if (!data.user.emailVerified) {
      await auth.signOut();
      await sendCode('email-verification');
      return open('verify', `Enter the code we sent to ${email}.`);
    }
    setUser(data.user);
    password = '';
    $('authForm').reset();
    $('authBox').close();
  }

  const actions = {
    async signin() {
      email = value('authEmail');
      password = $('authPass').value;
      await signIn();
    },
    async signup() {
      email = value('authEmail');
      password = $('authPass').value;
      if (password !== $('authPass2').value) throw new Error('Passwords do not match.');
      await call(auth.signUp.email({ email, password, name: value('authName') }));
      await sendCode('email-verification');
      open('verify', `Enter the code we sent to ${email}.`);
    },
    async verify() {
      await call(auth.emailOtp.verifyEmail({ email, otp: value('authCode') }));
      await signIn();
    },
    async forgot() {
      email = value('authEmail');
      await sendCode('forget-password');
      open('reset', `If ${email} has an account, a code is on its way.`);
    },
    async reset() {
      const next = $('authPass').value;
      if (next !== $('authPass2').value) throw new Error('Passwords do not match.');
      await call(auth.emailOtp.resetPassword({ email, otp: value('authCode'), password: next }));
      open('signin', 'Password changed. Please sign in.');
    },
  };

  // one request at a time
  async function run(task) {
    $('authSubmit').disabled = $('authResend').disabled = true;
    say('Please wait…');
    try {
      await task();
      if ($('authMsg').textContent === 'Please wait…') say('');
    } catch (err) {
      say(err.message);
    }
    $('authSubmit').disabled = $('authResend').disabled = false;
  }

  $('authForm').onsubmit = e => { e.preventDefault(); run(actions[view]); };
  $('authResend').onclick = () => run(async () => {
    await sendCode(view === 'reset' ? 'forget-password' : 'email-verification');
    say('New code sent.');
  });
  $('authForgot').onclick = () => open('forgot');
  $('authSwitch').onclick = () => open(view === 'signin' ? 'signup' : 'signin');
  $('authClose').onclick = () => $('authBox').close();
  btn.onclick = async () => {
    if (!user) { open('signin'); return $('authBox').showModal(); }
    const { error } = await auth.signOut();
    if (!error) setUser(null);
  };
}
