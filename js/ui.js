// ui.js - small shared helpers: toast, modal, sidebar, table rendering, print
const UI = (function () {
  function toast(text, isError) {
    let t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = 'toast'; }, 2600);
  }

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  function money(n) { return 'PKR ' + Number(n || 0).toLocaleString('en-PK'); }
  function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-GB') : '-'; }
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function setupSidebar() {
    const btn = document.getElementById('menuBtn');
    const side = document.getElementById('sidebar');
    if (btn && side) btn.addEventListener('click', () => side.classList.toggle('open'));
  }

  function fillOptions(select, items, valueKey, labelFn, placeholder) {
    select.innerHTML = (placeholder ? `<option value="">${esc(placeholder)}</option>` : '') +
      items.map(i => `<option value="${i[valueKey]}">${esc(labelFn(i))}</option>`).join('');
  }

  return { toast, openModal, closeModal, money, fmtDate, esc, setupSidebar, fillOptions };
})();