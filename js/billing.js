// billing.js - subscriptions and payments (PKR 6,000 per month)
const Billing = (function () {
  const PRICE = 6000;

  function tenantStatus(tenantId) {
    const db = Store.raw();
    const sub = db.subscriptions.filter(s => s.tenant_id === tenantId).sort((a, b) => b.id - a.id)[0];
    if (!sub) return { allowed: false, status: 'none', message: 'No subscription found.' };
    if (sub.status === 'active' && sub.ends_at && new Date(sub.ends_at) > new Date()) {
      return { allowed: true, status: 'active', ends_at: sub.ends_at, message: '' };
    }
    if (sub.status === 'pending') return { allowed: false, status: 'pending', message: 'Payment not received. Please pay PKR 6,000 to activate.' };
    return { allowed: false, status: 'expired', message: 'Your subscription has expired or is unpaid. Please renew.' };
  }

  // Tenant submits a payment (JazzCash, EasyPaisa, card or bank transfer)
  function submitPayment(tenantId, method, reference) {
    const db = Store.raw();
    const id = db.payments.length ? Math.max(...db.payments.map(p => p.id)) + 1 : 1;
    const status = method === 'bank_transfer' ? 'pending' : 'approved';
    db.payments.push({ id, tenant_id: tenantId, amount_pkr: PRICE, method, status, reference, created_at: new Date().toISOString() });
    if (status === 'approved') activate(db, tenantId);
    Store.write(db);
    return { id, status };
  }

  // Super admin approves a bank transfer payment
  function approvePayment(paymentId) {
    const db = Store.raw();
    const p = db.payments.find(x => x.id === Number(paymentId));
    if (!p) throw new Error('Payment not found');
    p.status = 'approved';
    activate(db, p.tenant_id);
    Store.write(db);
  }

  function activate(db, tenantId) {
    const now = new Date();
    const end = new Date(now);
    end.setMonth(end.getMonth() + 1);
    const sub = db.subscriptions.filter(s => s.tenant_id === tenantId).sort((a, b) => b.id - a.id)[0];
    if (sub) {
      sub.status = 'active';
      sub.starts_at = now.toISOString();
      sub.ends_at = end.toISOString();
    } else {
      const id = db.subscriptions.length ? Math.max(...db.subscriptions.map(s => s.id)) + 1 : 1;
      db.subscriptions.push({ id, tenant_id: tenantId, plan_id: 1, status: 'active', starts_at: now.toISOString(), ends_at: end.toISOString() });
    }
  }

  return { PRICE, tenantStatus, submitPayment, approvePayment };
})();