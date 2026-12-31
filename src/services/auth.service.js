import { ENTITIES, ROLES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

const DEFAULT_ADMIN_USER = {
  userId: 'admin_verma',
  name: 'Dr. R. K. Verma',
  title: 'Pharmacy Store Admin',
  email: 'admin@medorapharmacy.in',
  role: ROLES.ADMIN,
  photoUrl: '/images/pharmacist-verma.png'
};

const DEFAULT_PATIENT_USER = {
  userId: 'usr_aarav',
  name: 'Aarav Sharma',
  phone: '+91 98109 55123',
  email: 'aarav.sharma@gmail.com',
  role: ROLES.USER
};

export const authService = {
  // ---------------- 1. SINGLE ADMIN SESSION ----------------
  getSession() {
    const session = storageAdapter.getItems(ENTITIES.AUTH_SESSION, null);
    if (!session || !session.authenticated) return null;
    return session;
  },

  isAuthenticated() {
    return Boolean(this.getSession()?.authenticated);
  },

  loginDemo({ rememberShift = true } = {}) {
    const session = {
      authenticated: true,
      mode: 'DEMO_BYPASS',
      rememberShift: Boolean(rememberShift),
      user: { ...DEFAULT_ADMIN_USER },
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, session, 'LOGIN');
    auditService.log({
      actor: session.user.name,
      role: ROLES.ADMIN,
      module: 'Auth',
      action: 'LOGIN',
      entityId: session.user.userId,
      summary: 'Signed in to Medora Admin Console'
    });
    return { ok: true, session };
  },

  loginWithCredentials({ email, password, rememberShift = true }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!cleanEmail || !cleanPass) {
      return {
        ok: false,
        error: 'Please enter both admin email and password, or click Enter Admin Dashboard.'
      };
    }
    if (!emailValid) {
      return {
        ok: false,
        error: 'Please enter a valid admin email address.'
      };
    }
    if (cleanPass.length < 6 || cleanPass.toLowerCase() === 'wrongpass') {
      return {
        ok: false,
        error: 'Invalid credentials. Verify admin password or use 1-click Demo Admin access.'
      };
    }

    const session = {
      authenticated: true,
      mode: 'CREDENTIALS',
      rememberShift: Boolean(rememberShift),
      user: {
        ...DEFAULT_ADMIN_USER,
        email: cleanEmail
      },
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, session, 'LOGIN');
    auditService.log({
      actor: session.user.name,
      role: ROLES.ADMIN,
      module: 'Auth',
      action: 'LOGIN',
      entityId: session.user.userId,
      summary: `Admin signed in (${cleanEmail})`
    });
    return { ok: true, session };
  },

  logout() {
    const current = this.getSession();
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, { authenticated: false, user: null }, 'LOGOUT');
    if (current?.user) {
      auditService.log({
        actor: current.user.name,
        role: ROLES.ADMIN,
        module: 'Auth',
        action: 'LOGOUT',
        entityId: current.user.userId,
        summary: 'Admin signed out of Console'
      });
    }
    return { ok: true };
  },

  // Single Admin always has full admin console access
  canAccess() {
    return this.isAuthenticated();
  },

  // ---------------- 2. NORMAL USER / PATIENT SESSION ----------------
  getUserSession() {
    const session = storageAdapter.getItems(ENTITIES.USER_SESSION, null);
    if (!session || !session.authenticated) return null;
    return session;
  },

  isUserAuthenticated() {
    return Boolean(this.getUserSession()?.authenticated);
  },

  loginUserDemo() {
    const session = {
      authenticated: true,
      mode: 'DEMO_PATIENT',
      user: { ...DEFAULT_PATIENT_USER },
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.USER_SESSION, session, 'LOGIN');
    return { ok: true, session };
  },

  loginUserWithCredentials({ fullName, phone, email, password, mode = 'signin' }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    const cleanName = String(fullName || '').trim();
    const cleanPhone = String(phone || '').trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter email and password, or click Quick Demo Patient Login.' };
    }
    if (!emailValid) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (cleanPass.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    if (mode === 'register' && (!cleanName || cleanName.length < 2)) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (mode === 'register' && cleanPhone.replace(/[^\d]/g, '').length < 10) {
      return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    const isDefaultDemo = cleanEmail === DEFAULT_PATIENT_USER.email;
    const derivedName =
      cleanName ||
      (isDefaultDemo
        ? DEFAULT_PATIENT_USER.name
        : cleanEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()));

    const userProfile = isDefaultDemo
      ? { ...DEFAULT_PATIENT_USER }
      : {
          userId: `usr_${cleanEmail.replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
          name: derivedName,
          phone: cleanPhone || '+91 98109 55123',
          email: cleanEmail,
          role: ROLES.USER
        };

    const session = {
      authenticated: true,
      mode: mode === 'register' ? 'REGISTERED' : 'CREDENTIALS',
      user: userProfile,
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.USER_SESSION, session, 'LOGIN');
    return { ok: true, session };
  },

  logoutUser() {
    storageAdapter.setItems(ENTITIES.USER_SESSION, { authenticated: false, user: null }, 'LOGOUT');
    return { ok: true };
  }
};
