// app-shell.js - builds the sidebar and top bar for logged-in pages, based on the user's role
function buildShell(active) {
  const s = Auth.session();
  const isSuper = s.role === 'super_admin';
  const isAgent = s.role === 'agent';
  const isOwner = s.role === 'owner';
  const isBuyer = s.role === 'buyer';

  const links = [];
  if (isSuper) {
    links.push(['admin.html', 'Super Admin', 'admin']);
    links.push(['plans.html', 'Plans', 'plans']);
  } else {
    links.push(['dashboard.html', 'Dashboard', 'dashboard']);
    links.push(['properties.html', 'Properties', 'properties']);
    if (isAgent) links.push(['owners.html', 'Owners', 'owners']);
    links.push(['inquiries.html', 'Inquiries', 'inquiries']);
    links.push(['visits.html', 'Site Visits', 'visits']);
    links.push(['search.html', 'Search', 'search']);
    links.push(['billing.html', 'Billing', 'billing']);
  }
  links.push(['#', 'Logout', 'logout']);

  const side = document.getElementById('sidebar');
  side.innerHTML = `<a href="index.html" class="brand">PropDesk</a>` +
    links.map(([href, label, key]) =>
      key === 'logout'
        ? `<a href="#" id="logoutLink">${label}</a>`
        : `<a href="${href}" class="${key === active ? 'active' : ''}">${label}</a>`
    ).join('');

  document.getElementById('logoutLink').addEventListener('click', (e) => { e.preventDefault(); Auth.logout(); });

  const userPill = document.getElementById('userPill');
  if (userPill) userPill.textContent = `${s.username} (${s.role.replace('_', ' ')})`;
  UI.setupSidebar();
}