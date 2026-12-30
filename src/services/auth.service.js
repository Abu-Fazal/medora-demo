import { ENTITIES, ROLES } from '../core/config/constants';
import { storageAdapter } from '../core/storage/storage.adapter';
import { auditService } from './audit.service';
import '../data/seedData';

const DEFAULT_DEMO_USER = {
  userId: 'usr_verma',
  name: 'Dr. R. K. Verma',
  title: 'Chief Pharmacist',
  email: 'verma.rx@medorapharmacy.in',
  role: ROLES.SUPER_ADMIN,
  photoUrl: '/images/pharmacist-verma.png'
};

export const authService = {
  getSession() {
    const session = storageAdapter.getItems(ENTITIES.AUTH_SESSION, null);
    if (!session || !session.authenticated) return null;
    return session;
  },

  isAuthenticated() {
    return Boolean(this.getSession()?.authenticated);
  },

  loginDemo(role = ROLES.SUPER_ADMIN, { rememberShift = true } = {}) {
    const roleProfile =
      role === ROLES.PHARMACIST
        ? {
            ...DEFAULT_DEMO_USER,
            userId: 'usr_nair',
            name: 'Priya Nair, B.Pharm',
            title: 'Senior Dispensing Pharmacist',
            email: 'priya.rx@medorapharmacy.in',
            role: ROLES.PHARMACIST,
            photoUrl: '/images/pharmacist-nair.png'
          }
        : role === ROLES.STAFF_EDITOR
        ? {
            ...DEFAULT_DEMO_USER,
            userId: 'usr_mehta',
            name: 'Arvind Mehta',
            title: 'Catalog & Inventory Editor',
            email: 'arvind.ops@medorapharmacy.in',
            role: ROLES.STAFF_EDITOR,
            photoUrl: '/images/pharmacist-mehta.png'
          }
        : { ...DEFAULT_DEMO_USER, role };

    const session = {
      authenticated: true,
      mode: 'DEMO_BYPASS',
      rememberShift: Boolean(rememberShift),
      user: roleProfile,
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, session, 'LOGIN');
    auditService.log({
      actor: session.user.name,
      role,
      module: 'Auth',
      action: 'LOGIN',
      entityId: session.user.userId,
      summary: `Signed in via 1-click Demo Admin access (${role})`
    });
    return { ok: true, session };
  },

  loginWithCredentials({ email, password, rememberShift = true, role = ROLES.SUPER_ADMIN }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

    if (!cleanEmail || !cleanPass) {
      return {
        ok: false,
        error: 'Please enter both staff email and password, or click Enter Demo Dashboard.'
      };
    }
    if (!emailValid) {
      return {
        ok: false,
        error: 'Please enter a valid registered staff email address.'
      };
    }
    if (cleanPass.length < 6 || cleanPass.toLowerCase() === 'wrongpass') {
      return {
        ok: false,
        error: 'Invalid credentials. Verify staff password or use 1-click Demo Dashboard.'
      };
    }

    const session = {
      authenticated: true,
      mode: 'CREDENTIALS',
      rememberShift: Boolean(rememberShift),
      user: {
        ...DEFAULT_DEMO_USER,
        email: cleanEmail,
        role
      },
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, session, 'LOGIN');
    auditService.log({
      actor: session.user.name,
      role: session.user.role,
      module: 'Auth',
      action: 'LOGIN',
      entityId: session.user.userId,
      summary: `Signed in with staff email (${cleanEmail})`
    });
    return { ok: true, session };
  },

  logout() {
    const current = this.getSession();
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, { authenticated: false, user: null }, 'LOGOUT');
    if (current?.user) {
      auditService.log({
        actor: current.user.name,
        role: current.user.role,
        module: 'Auth',
        action: 'LOGOUT',
        entityId: current.user.userId,
        summary: 'Signed out of Admin Console'
      });
    }
    return { ok: true };
  },

  canAccess(moduleKey, requiredLevel = 'View') {
    const session = this.getSession();
    const role = session?.user?.role || ROLES.SUPER_ADMIN;
    if (role === ROLES.SUPER_ADMIN) return true;
    const settings = storageAdapter.getItems(ENTITIES.SETTINGS, {});
    const roleRow = (settings.roles || []).find((r) => r.role === role);
    if (!roleRow) return false;
    const level = roleRow.permissions?.[moduleKey] || 'None';
    const rank = { None: 0, View: 1, Edit: 2, Full: 3 };
    return (rank[level] || 0) >= (rank[requiredLevel] || 1);
  }
};
