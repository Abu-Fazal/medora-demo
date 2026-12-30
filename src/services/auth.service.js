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
  photoUrl: '/images/pharmacist_verma.jpg'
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

  loginDemo(role = ROLES.SUPER_ADMIN) {
    const session = {
      authenticated: true,
      mode: 'DEMO_BYPASS',
      user: { ...DEFAULT_DEMO_USER, role },
      loggedInAt: new Date().toISOString()
    };
    storageAdapter.setItems(ENTITIES.AUTH_SESSION, session, 'LOGIN');
    auditService.log({
      actor: session.user.name,
      role,
      module: 'Auth',
      action: 'LOGIN',
      entityId: session.user.userId,
      summary: 'Signed in via 1-click Demo Admin access'
    });
    return { ok: true, session };
  },

  loginWithCredentials({ email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter both staff email and password, or use Enter Demo Dashboard.' };
    }
    const session = {
      authenticated: true,
      mode: 'CREDENTIALS',
      user: {
        ...DEFAULT_DEMO_USER,
        email: cleanEmail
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
