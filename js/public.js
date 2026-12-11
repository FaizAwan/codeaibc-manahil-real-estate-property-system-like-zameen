// Shared behaviour for public pages (mobile menu toggle)
(function () {
  const toggle = document.getElementById('navToggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    document.getElementById('mainNav').classList.toggle('open');
    document.querySelector('.nav-actions').classList.toggle('open');
  });
})();