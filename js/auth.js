// auth.js - sign up, login, logout and session handling (passwords are hashed in the Django backend)
const Auth = (function () {
  const SESSION_KEY = 'propdesk_session';

  function hash(text) {
    // Demo hash only (SHA-256 via Web Crypto). The Django backend uses PBKDF2 via Django's password hasher.
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
      .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));
  }

  function session() {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  // Redirects visitors who are not logged in. Also blocks tenants with unpaid/expired subscriptions.
  function requireRole(roles) {
    const s = session();
    if (!s) { window.location.href = 'login.html'; return null; }
    if (roles && !roles.includes(s.role)) { window.location.href = 'login.html'; return null; }
    if (s.role !== 'super_admin') {
      const status = Billing.tenantStatus(s.tenant_id);
      if (!status.allowed) {
        window.location.href = 'billing.html?blocked=1';
        return null;
      }
    }
    return s;
  }

  async function signup({ business, name, email, password, role }) {
    const db = Store.raw();
    if (db.users.find(u => u.email === email)) throw new Error('This email is already registered.');
    const pwHash = await hash(password);
    const tenantId = db.tenants.length ? Math.max(...db.tenants.map(t => t.id)) + 1 : 1;
    db.tenants.push({ id: tenantId, name: business, owner_email: email, created_at: new Date().toISOString() });
    const userId = db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
    db.users.push({ id: userId, username: name, email, role: role || 'agent', tenant_id: tenantId, password: pwHash, created_at: new Date().toISOString() });
    // New tenants start with a pending subscription until payment is made or approved.
    const subId = db.subscriptions.length ? Math.max(...db.subscriptions.map(s => s.id)) + 1 : 1;
    db.subscriptions.push({ id: subId, tenant_id: tenantId, plan_id: 1, status: 'pending', starts_at: null, ends_at: null });
    Store.write(db);
    return { ok: true };
  }

  async function login(email, password) {
    const db = Store.raw();
    const pwHash = await hash(password);
    const user = db.users.find(u => u.email === email && (u.password === pwHash || u.password === password));
    if (!user) throw new Error('Wrong email or password.');
    const safe = { id: user.id, username: user.username, email: user.email, role: user.role, tenant_id: user.tenant_id };
    setSession(safe);
    return safe;
  }

  return { session, login, signup, logout, requireRole, hash };
})();