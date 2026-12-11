// store.js - a tiny "database" in localStorage.
// In the browser preview we use this instead of a real server.
// The Django backend (backend/) uses PostgreSQL with the same table names.
const Store = (function () {
  const KEY = 'propdesk_db_v1';

  function load() {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
    const db = seed();
    localStorage.setItem(KEY, JSON.stringify(db));
    return db;
  }
  function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }
  function nextId(table, db) {
    const ids = db[table].map(r => r.id);
    return ids.length ? Math.max(...ids) + 1 : 1;
  }
  function seed() {
    const now = new Date().toISOString();
    return {
      users: [
        { id: 1, username: 'super', email: 'super@propdesk.pk', role: 'super_admin', tenant_id: null, password: 'admin123', created_at: now },
      ],
      tenants: [
        { id: 1, name: 'Lahore Homes Agency', owner_email: 'agent@lhomes.pk', created_at: now },
      ],
      plans: [
        { id: 1, name: 'Standard', price_pkr: 6000, interval: 'month', active: true },
      ],
      subscriptions: [
        { id: 1, tenant_id: 1, plan_id: 1, status: 'active', starts_at: now, ends_at: '2099-12-31T00:00:00.000Z' },
      ],
      payments: [
        { id: 1, tenant_id: 1, amount_pkr: 6000, method: 'bank_transfer', status: 'approved', reference: 'TRX-1001', created_at: now },
      ],
      users_tenant_seed: [],
      owners: [
        { id: 1, tenant_id: 1, name: 'Ahmed Raza', phone: '0300-1112233', email: 'ahmed@example.pk', address: 'DHA Phase 5, Lahore' },
      ],
      properties: [
        { id: 1, tenant_id: 1, owner_id: 1, title: 'Modern 5 Marla House', city: 'Lahore', area: 'DHA Phase 5', type: 'House', purpose: 'sale', price: 25000000, size_sqft: 1800, bedrooms: 3, description: 'Well kept house near the market.', photos: [], status: 'available', created_at: now },
        { id: 2, tenant_id: 1, owner_id: 1, title: 'Luxury Flat in Gulberg', city: 'Lahore', area: 'Gulberg III', type: 'Flat', purpose: 'rent', price: 150000, size_sqft: 1100, bedrooms: 2, description: 'Furnished flat with lift.', photos: [], status: 'available', created_at: now },
      ],
      inquiries: [
        { id: 1, tenant_id: 1, property_id: 1, buyer_name: 'Sara Khan', phone: '0321-5556677', message: 'Is price negotiable?', status: 'open', created_at: now },
      ],
      visits: [
        { id: 1, tenant_id: 1, property_id: 1, buyer_name: 'Sara Khan', visit_date: '2099-01-15', visit_time: '11:00', status: 'scheduled', notes: '', created_at: now },
      ],
      contacts: [],
    };
  }

  return {
    // generic CRUD helpers used by the app pages (AJAX-style, returns Promises)
    async list(table, tenantId, filter = () => true) {
      await delay();
      const db = load();
      return db[table].filter(r => (tenantId === null || r.tenant_id === tenantId) && filter(r));
    },
    async get(table, id, tenantId) {
      await delay();
      const db = load();
      const row = db[table].find(r => r.id === Number(id) && (tenantId === null || r.tenant_id === tenantId));
      if (!row) throw new Error('Record not found');
      return row;
    },
    async create(table, data, tenantId) {
      await delay();
      const db = load();
      const row = { ...data, id: nextId(table, db), tenant_id: tenantId, created_at: new Date().toISOString() };
      db[table].push(row);
      save(db);
      return row;
    },
    async update(table, id, data, tenantId) {
      await delay();
      const db = load();
      const row = db[table].find(r => r.id === Number(id) && (tenantId === null || r.tenant_id === tenantId));
      if (!row) throw new Error('Record not found');
      Object.assign(row, data);
      save(db);
      return row;
    },
    async remove(table, id, tenantId) {
      await delay();
      const db = load();
      const before = db[table].length;
      db[table] = db[table].filter(r => !(r.id === Number(id) && (tenantId === null || r.tenant_id === tenantId)));
      save(db);
      if (db[table].length === before) throw new Error('Record not found');
      return { deleted: true };
    },
    // raw DB access (used by auth, billing and super admin)
    raw() { return load(); },
    write(db) { save(db); },
    reset() { localStorage.removeItem(KEY); },
  };

  function delay() { return new Promise(r => setTimeout(r, 120)); }
})();