// Contact form via EmailJS (public key is meant to be public).
(function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (!form) return;

  if (window.emailjs) {
    emailjs.init({ publicKey: 'MnmMckvx8B2kZgjPA' });
  }

  function show(msg, kind) {
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.fullName.value.trim();
    var email = form.email.value.trim();
    var message = form.message.value.trim();

    if (!name || !email || !message) {
      show('Add your name, email and a message, then send again.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      show('That email address looks incomplete. Check it and send again.', 'error');
      return;
    }
    if (!window.emailjs) {
      show('The form could not load. Email zinmin.dev@gmail.com instead.', 'error');
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    show('Sending…');

    emailjs.send('service_23frybi', 'template_ztvio4u', {
      fullName: name,
      email: email,
      phoneNumber: '',
      subject: form.subject.value.trim() || 'Portfolio enquiry',
      message: message
    }).then(function () {
      form.reset();
      show('Message sent. I will reply to ' + email + ' soon.', 'ok');
    }, function () {
      show('The message did not send. Email zinmin.dev@gmail.com instead.', 'error');
    }).finally(function () {
      button.disabled = false;
    });
  });
})();
