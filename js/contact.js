// Contact form: saves the message into the "contacts" table (AJAX)
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const msg = document.getElementById('contactMsg');
  const data = Object.fromEntries(new FormData(form).entries());
  if (!data.name || !data.email || !data.message) {
    msg.className = 'form-msg error';
    msg.textContent = 'Please fill name, email and message.';
    return;
  }
  try {
    await Store.create('contacts', data, null);
    form.reset();
    msg.className = 'form-msg ok';
    msg.textContent = 'Thank you! Your message has been saved.';
  } catch (err) {
    msg.className = 'form-msg error';
    msg.textContent = err.message;
  }
});