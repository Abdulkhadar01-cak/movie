/**
 * Authentication Service for CINEVAULT 3D.
 * Connects to Python Flask + MySQL backend (/api/login, /api/register, /api/logout)
 * using cookie-based Flask sessions.
 */

const REMEMBERED_EMAIL_KEY = 'cinevault_demo_email';
const API_BASE = '/api';

export const DEMO_USER_CREDENTIALS = {
  email: 'aarav@example.com',
  password: 'hashed_pw_1',
  name: 'Aarav Sharma',
};

let currentUser = null;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function isValidMobile(mobile) {
  const digits = String(mobile || '').replace(/[\s\-+()]/g, '');
  return /^(91)?[6-9]\d{9}$/.test(digits) || /^\d{10,12}$/.test(digits);
}

export function evaluatePasswordStrength(password) {
  const val = String(password || '');
  if (!val) return { score: 0, label: 'Enter password', level: 'none' };

  let score = 0;
  if (val.length >= 6) score += 1;
  if (val.length >= 8) score += 1;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score += 1;
  if (/\d/.test(val)) score += 1;
  if (/[^A-Za-z0-9]/.test(val)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', level: 'weak' };
  if (score === 2) return { score: 2, label: 'Fair', level: 'fair' };
  if (score === 3 || score === 4) return { score: 3, label: 'Good', level: 'good' };
  return { score: 4, label: 'Strong', level: 'strong' };
}

function normalizeUser(apiUser) {
  if (!apiUser) return null;
  return {
    id: apiUser.user_id,
    user_id: apiUser.user_id,
    name: apiUser.name,
    email: apiUser.email,
    mobile: apiUser.phone || null,
  };
}

export const authService = {
  getCurrentUser() {
    return currentUser;
  },

  isAuthenticated() {
    return Boolean(currentUser);
  },

  getRememberedEmail() {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  },

  async login({ email, password, rememberMe = false }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail) throw new Error('Please enter your email address.');
    if (!isValidEmail(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (!cleanPassword) throw new Error('Please enter your password.');

    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Invalid email or password.');
    }

    currentUser = normalizeUser(data.user);

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, currentUser.email);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    return currentUser;
  },

  async register({ name, email, mobile, password, confirmPassword, acceptedTerms }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMobile = String(mobile || '').trim();
    const cleanPassword = String(password || '');

    if (!cleanName) throw new Error('Please enter your full name.');
    if (!cleanEmail) throw new Error('Please enter your email address.');
    if (!isValidEmail(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (!cleanMobile) throw new Error('Please enter your mobile number.');
    if (!isValidMobile(cleanMobile)) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }
    if (!cleanPassword) throw new Error('Please enter a password.');
    if (cleanPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const strength = evaluatePasswordStrength(cleanPassword);
    if (strength.score < 2) {
      throw new Error('Password is too weak. Add uppercase letters, numbers, or symbols.');
    }
    if (cleanPassword !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }
    if (!acceptedTerms) {
      throw new Error('Please accept the Terms and Conditions to create an account.');
    }

    const res = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        phone: cleanMobile,
        password: cleanPassword,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Registration failed.');
    }

    // Automatically log in to establish the Flask session cookie
    return this.login({ email: cleanEmail, password: cleanPassword });
  },

  async requestPasswordReset(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) throw new Error('Please enter your email address.');
    if (!isValidEmail(cleanEmail)) throw new Error('Please enter a valid email address.');

    return {
      success: true,
      message: `If an account exists for ${cleanEmail}, a demo reset link has been prepared.`,
    };
  },

  logout() {
    currentUser = null;
    fetch(`${API_BASE}/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
  },
};
