/**
 * Mock Authentication Service for CINEVAULT 3D.
 * Kept strictly separate from UI and 3D scene logic so it can be replaced
 * with Python Flask API calls (/api/auth/login, /api/auth/register) later.
 *
 * NOTE: Demo-only authentication. Never stores passwords in localStorage.
 */

const REMEMBERED_EMAIL_KEY = 'cinevault_demo_email';

export const DEMO_USER_CREDENTIALS = {
  email: 'member@cinevault.in',
  password: 'CineVault@2026',
  name: 'Aarav Sharma',
};

const demoUsers = [
  {
    id: 'usr-1',
    name: DEMO_USER_CREDENTIALS.name,
    email: DEMO_USER_CREDENTIALS.email,
    password: DEMO_USER_CREDENTIALS.password,
  },
];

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

    if (!cleanEmail) {
      throw new Error('Please enter your email address.');
    }
    if (!isValidEmail(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!cleanPassword) {
      throw new Error('Please enter your password.');
    }

    // Simulate network latency for realistic loading animation
    await new Promise((r) => setTimeout(r, 750));

    const match = demoUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === cleanPassword
    );

    if (!match) {
      throw new Error('Invalid email or password. Try the demo credentials below.');
    }

    currentUser = { id: match.id, name: match.name, email: match.email };

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, match.email);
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

    await new Promise((r) => setTimeout(r, 800));

    if (demoUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password: cleanPassword,
    };
    demoUsers.push(newUser);
    currentUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      mobile: newUser.mobile,
    };
    return currentUser;
  },

  async requestPasswordReset(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) throw new Error('Please enter your email address.');
    if (!isValidEmail(cleanEmail)) throw new Error('Please enter a valid email address.');

    await new Promise((r) => setTimeout(r, 650));
    return {
      success: true,
      message: `If an account exists for ${cleanEmail}, a demo reset link has been prepared.`,
    };
  },

  logout() {
    currentUser = null;
  },
};
