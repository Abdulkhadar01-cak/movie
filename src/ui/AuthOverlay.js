import gsap from 'gsap';
import {
  authService,
  DEMO_USER_CREDENTIALS,
  evaluatePasswordStrength,
} from '@services/authService.js';

/**
 * Renders and manages the floating 3D Login, Registration, and Forgot Password panel.
 */
export function renderAuthPanel({ view = 'login', reason = '', rememberedEmail = '' }) {
  if (view === 'register') {
    return `
      <div class="glass-hud auth-card interactive" id="auth-card">
        <div class="auth-logo">
          <i class="fa-solid fa-crown"></i>
          <span>CINEVAULT</span>
        </div>
        <h2 class="auth-title">Create Account</h2>
        <p class="auth-subtitle">Join the CINEVAULT lounge for seamless seat locking and digital passes.</p>

        <div class="auth-error" id="auth-error" hidden></div>
        <div class="auth-success" id="auth-success" hidden></div>

        <form id="auth-register-form" novalidate>
          <div class="auth-field">
            <label for="reg-name">Full Name</label>
            <input id="reg-name" type="text" placeholder="e.g. Aarav Sharma" required />
          </div>

          <div class="auth-field">
            <label for="reg-email">Email Address</label>
            <input id="reg-email" type="email" placeholder="you@example.com" required />
          </div>

          <div class="auth-field">
            <label for="reg-mobile">Mobile Number</label>
            <input id="reg-mobile" type="tel" placeholder="10-digit mobile number" required />
          </div>

          <div class="auth-field">
            <label for="reg-password">Password</label>
            <div class="auth-pass-wrap">
              <input id="reg-password" type="password" placeholder="Minimum 6 characters" required />
              <button type="button" class="auth-eye-btn" data-toggle-pass="reg-password" aria-label="Show or hide password">
                <i class="fa-solid fa-eye"></i>
              </button>
            </div>
            <div class="strength-wrap none" id="reg-strength-wrap">
              <div class="strength-bars">
                <span class="strength-bar"></span>
                <span class="strength-bar"></span>
                <span class="strength-bar"></span>
                <span class="strength-bar"></span>
              </div>
              <span class="strength-text" id="reg-strength-text">Strength</span>
            </div>
          </div>

          <div class="auth-field">
            <label for="reg-confirm">Confirm Password</label>
            <div class="auth-pass-wrap">
              <input id="reg-confirm" type="password" placeholder="Re-enter password" required />
              <button type="button" class="auth-eye-btn" data-toggle-pass="reg-confirm" aria-label="Show or hide confirm password">
                <i class="fa-solid fa-eye"></i>
              </button>
            </div>
          </div>

          <div class="auth-options" style="margin-bottom: 1.15rem;">
            <label class="auth-remember">
              <input type="checkbox" id="reg-terms" />
              <span>I agree to the <strong style="color: var(--accent-gold-light);">Terms & Conditions</strong></span>
            </label>
          </div>

          <button type="submit" class="btn-luxury auth-submit" id="auth-submit-btn">
            Create Account <i class="fa-solid fa-arrow-right"></i>
          </button>
        </form>

        <div class="auth-footer-links">
          <span>Already have an account? <button type="button" class="auth-link" data-auth-view="login">Sign In</button></span>
          <button type="button" class="auth-link-muted" id="auth-return-lobby">
            <i class="fa-solid fa-arrow-left"></i> Return to Cinema Lobby
          </button>
        </div>
      </div>
    `;
  }

  if (view === 'forgot') {
    return `
      <div class="glass-hud auth-card interactive" id="auth-card">
        <div class="auth-logo">
          <i class="fa-solid fa-crown"></i>
          <span>CINEVAULT</span>
        </div>
        <h2 class="auth-title">Reset Password</h2>
        <p class="auth-subtitle">Enter your registered email and we will prepare a recovery link.</p>

        <div class="auth-error" id="auth-error" hidden></div>
        <div class="auth-success" id="auth-success" hidden></div>

        <form id="auth-forgot-form" novalidate>
          <div class="auth-field">
            <label for="forgot-email">Email Address</label>
            <input id="forgot-email" type="email" placeholder="member@cinevault.in" value="${rememberedEmail}" required />
          </div>

          <button type="submit" class="btn-luxury auth-submit" id="auth-submit-btn">
            Send Reset Link <i class="fa-solid fa-paper-plane"></i>
          </button>
        </form>

        <div class="auth-footer-links">
          <button type="button" class="auth-link" data-auth-view="login">
            <i class="fa-solid fa-arrow-left"></i> Back to Sign In
          </button>
          <button type="button" class="auth-link-muted" id="auth-return-lobby">
            Return to Cinema Lobby
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="glass-hud auth-card interactive" id="auth-card">
      <div class="auth-logo">
        <i class="fa-solid fa-crown"></i>
        <span>CINEVAULT</span>
      </div>
      <h2 class="auth-title">Welcome Back</h2>
      <p class="auth-subtitle">
        ${reason || 'Sign in to access your reserved seats, luxury lounge passes, and bookings.'}
      </p>

      <div class="auth-error" id="auth-error" hidden></div>
      <div class="auth-success" id="auth-success" hidden></div>

      <form id="auth-login-form" novalidate>
        <div class="auth-field">
          <label for="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            placeholder="member@cinevault.in"
            value="${rememberedEmail}"
            required
          />
        </div>

        <div class="auth-field">
          <label for="login-password">Password</label>
          <div class="auth-pass-wrap">
            <input id="login-password" type="password" placeholder="Enter your password" required />
            <button type="button" class="auth-eye-btn" data-toggle-pass="login-password" aria-label="Show or hide password">
              <i class="fa-solid fa-eye"></i>
            </button>
          </div>
        </div>

        <div class="auth-options">
          <label class="auth-remember">
            <input type="checkbox" id="login-remember" ${rememberedEmail ? 'checked' : ''} />
            <span>Remember Me</span>
          </label>
          <button type="button" class="auth-link" data-auth-view="forgot">Forgot Password?</button>
        </div>

        <button type="submit" class="btn-luxury auth-submit" id="auth-submit-btn">
          Sign In <i class="fa-solid fa-arrow-right"></i>
        </button>
      </form>

      <div class="auth-demo-box">
        <span>Demo: <strong>${DEMO_USER_CREDENTIALS.email}</strong> / <strong>${DEMO_USER_CREDENTIALS.password}</strong></span>
        <button type="button" class="auth-link" id="fill-demo-btn">Auto-fill</button>
      </div>

      <div class="auth-footer-links">
        <span>New to CINEVAULT? <button type="button" class="auth-link" data-auth-view="register">Create Account</button></span>
        <button type="button" class="auth-link-muted" id="auth-return-lobby">
          <i class="fa-solid fa-arrow-left"></i> Return to Cinema Lobby
        </button>
      </div>
    </div>
  `;
}

export function bindAuthEvents(root, { onSwitchView, onSuccess, onReturnLobby }) {
  const card = root.querySelector('#auth-card');
  if (!card) return;

  gsap.fromTo(card, { opacity: 0, y: 22, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' });

  const showError = (msg) => {
    const err = root.querySelector('#auth-error');
    const suc = root.querySelector('#auth-success');
    if (suc) suc.hidden = true;
    if (err) {
      err.textContent = msg;
      err.hidden = false;
      gsap.fromTo(err, { x: -6 }, { x: 0, duration: 0.25, ease: 'power2.out' });
    }
  };

  const showSuccess = (msg) => {
    const err = root.querySelector('#auth-error');
    const suc = root.querySelector('#auth-success');
    if (err) err.hidden = true;
    if (suc) {
      suc.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${msg}`;
      suc.hidden = false;
    }
  };

  root.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = root.querySelector(`#${btn.dataset.togglePass}`);
      if (!input) return;
      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      btn.innerHTML = isPass
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
    });
  });

  root.querySelectorAll('[data-auth-view]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchView(btn.dataset.authView));
  });

  root.querySelector('#auth-return-lobby')?.addEventListener('click', onReturnLobby);

  root.querySelector('#fill-demo-btn')?.addEventListener('click', () => {
    const emailEl = root.querySelector('#login-email');
    const passEl = root.querySelector('#login-password');
    if (emailEl) emailEl.value = DEMO_USER_CREDENTIALS.email;
    if (passEl) passEl.value = DEMO_USER_CREDENTIALS.password;
  });

  root.querySelector('#auth-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#auth-submit-btn');
    const email = root.querySelector('#login-email')?.value;
    const password = root.querySelector('#login-password')?.value;
    const rememberMe = root.querySelector('#login-remember')?.checked;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing In...';

    try {
      const user = await authService.login({ email, password, rememberMe });
      showSuccess(`Welcome back, ${user.name}! Entering CINEVAULT...`);
      gsap.to(card, {
        scale: 1.02,
        boxShadow: '0 0 45px rgba(212, 175, 55, 0.45)',
        duration: 0.35,
      });
      setTimeout(() => onSuccess(user), 700);
    } catch (err) {
      showError(err.message);
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Sign In <i class="fa-solid fa-arrow-right"></i>';
    }
  });

  root.querySelector('#reg-password')?.addEventListener('input', (e) => {
    const wrap = root.querySelector('#reg-strength-wrap');
    const text = root.querySelector('#reg-strength-text');
    if (!wrap || !text) return;
    const { label, level } = evaluatePasswordStrength(e.target.value);
    wrap.className = `strength-wrap ${level}`;
    text.textContent = label;
  });

  root.querySelector('#auth-register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#auth-submit-btn');
    const name = root.querySelector('#reg-name')?.value;
    const email = root.querySelector('#reg-email')?.value;
    const mobile = root.querySelector('#reg-mobile')?.value;
    const password = root.querySelector('#reg-password')?.value;
    const confirmPassword = root.querySelector('#reg-confirm')?.value;
    const acceptedTerms = root.querySelector('#reg-terms')?.checked;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';

    try {
      const user = await authService.register({
        name,
        email,
        mobile,
        password,
        confirmPassword,
        acceptedTerms,
      });
      showSuccess(`Account created! Welcome to CINEVAULT, ${user.name}.`);
      gsap.to(card, {
        scale: 1.02,
        boxShadow: '0 0 45px rgba(212, 175, 55, 0.45)',
        duration: 0.35,
      });
      setTimeout(() => onSuccess(user), 850);
    } catch (err) {
      showError(err.message);
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Create Account <i class="fa-solid fa-arrow-right"></i>';
    }
  });

  root.querySelector('#auth-forgot-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = root.querySelector('#auth-submit-btn');
    const email = root.querySelector('#forgot-email')?.value;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

    try {
      const res = await authService.requestPasswordReset(email);
      showSuccess(res.message);
    } catch (err) {
      showError(err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Send Reset Link <i class="fa-solid fa-paper-plane"></i>';
    }
  });
}
