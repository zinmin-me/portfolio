(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $('#year').textContent = new Date().getFullYear();

  // Header: background on scroll, back-to-top button
  var header = $('#header'), toTop = $('#toTop');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 20);
    toTop.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.innerHTML = open ? "<i class='bx bx-x'></i>" : "<i class='bx bx-menu'></i>";
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.innerHTML = "<i class='bx bx-menu'></i>";
    });
  });

  // Active nav link (scroll position, so nested #education works)
  var navLinks = $$('#nav a');
  var targets = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function spy() {
    var mid = window.innerHeight * 0.45, current = 0;
    targets.forEach(function (t, k) { if (t && t.getBoundingClientRect().top <= mid) current = k; });
    navLinks.forEach(function (a, k) { a.classList.toggle('active', k === current); });
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(spy); }, { passive: true });
  spy();

  // Typed roles
  var roles = ['Senior Full Stack Developer', 'React & NestJS Developer', '.NET Core Developer', 'Laravel Developer', 'Software Architect'];
  var typed = $('#typed');
  if (!reduce) {
    var r = 0, i = roles[0].length, deleting = true;
    (function tick() {
      var word = roles[r];
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; r = (r + 1) % roles.length; }
      } else {
        i++;
        if (i >= roles[r].length) { deleting = true; typed.textContent = roles[r]; return setTimeout(tick, 1800); }
      }
      typed.textContent = roles[r].slice(0, Math.max(i, 0));
      setTimeout(tick, deleting ? 45 : 85);
    })();
  }

  // Scroll reveal with stagger inside grids
  $$('.cards-4, .project-grid, .tech-grid, .timeline, .stats, .edu-grid').forEach(function (g) {
    $$('.reveal', g).forEach(function (el, k) { el.style.setProperty('--rd', (k % 6) * 0.08 + 's'); });
  });
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Counters
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count');
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = end; return; }
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / 1600);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.6 });
    o.observe(el);
  });

  // Project filters
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('.filter').forEach(function (b) { b.classList.toggle('active', b === btn); b.setAttribute('aria-selected', b === btn); });
      $$('.project').forEach(function (p) {
        var show = f === 'all' || p.getAttribute('data-cat') === f;
        p.classList.toggle('hide', !show);
        if (show) p.classList.add('in');
      });
    });
  });

  // Testimonials slider
  var slides = $('#slides'), dotsWrap = $('#dots');
  if (slides) {
    var items = $$('.quote', slides), idx = 0, timer;
    function perView() { return window.innerWidth <= 600 ? 1 : window.innerWidth <= 1080 ? 2 : 3; }
    function pages() { return Math.max(1, items.length - perView() + 1); }
    function renderDots() {
      dotsWrap.innerHTML = '';
      for (var k = 0; k < pages(); k++) {
        var d = document.createElement('button');
        d.setAttribute('aria-label', 'Show testimonial ' + (k + 1));
        (function (k) { d.addEventListener('click', function () { go(k); restart(); }); })(k);
        dotsWrap.appendChild(d);
      }
    }
    function go(n) {
      idx = (n + pages()) % pages();
      var w = items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(slides).gap || 0);
      slides.style.transform = 'translateX(' + (-idx * w) + 'px)';
      $$('button', dotsWrap).forEach(function (d, k) { d.classList.toggle('active', k === idx); });
    }
    function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(idx + 1); }, 5000); }
    $('#prev').addEventListener('click', function () { go(idx - 1); restart(); });
    $('#next').addEventListener('click', function () { go(idx + 1); restart(); });
    $('#slider').addEventListener('mouseenter', function () { clearInterval(timer); });
    $('#slider').addEventListener('mouseleave', restart);
    window.addEventListener('resize', function () { renderDots(); go(Math.min(idx, pages() - 1)); });
    renderDots(); go(0); restart();
  }

  // Hero parallax on pointer
  var visual = $('.hero-visual');
  if (visual && !reduce && window.matchMedia('(pointer: fine)').matches) {
    $('.hero').addEventListener('pointermove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 2, y = (e.clientY / window.innerHeight - 0.5) * 2;
      $$('.badge', visual).forEach(function (b, k) {
        var depth = 6 + k * 3;
        b.style.translate = (x * depth) + 'px ' + (y * depth) + 'px';
      });
      $('.hero-photo').style.translate = 'calc(-50% + ' + (x * -6) + 'px) ' + (y * -4) + 'px';
    });
  }

  // Contact form (EmailJS)
  var form = $('#form'), status = $('#formStatus'), sendBtn = $('#sendBtn');
  if (window.emailjs) emailjs.init({ publicKey: 'MnmMckvx8B2kZgjPA' });
  function say(msg, cls) { status.textContent = msg; status.className = 'form-status ' + (cls || ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fullName').value.trim(), email = $('#email').value.trim(), msg = $('#message').value.trim();
    if (!name || !email || !msg) return say('Please add your name, email and a message.', 'err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say('That email address looks incomplete — please check it.', 'err');
    if (!window.emailjs) return say('The form could not load. Please email zinmin.dev@gmail.com instead.', 'err');
    sendBtn.disabled = true; say('Sending…');
    emailjs.send('service_23frybi', 'template_ztvio4u', {
      fullName: name, email: email,
      phoneNumber: $('#phoneNumber').value.trim(),
      subject: $('#subject').value.trim() || 'Portfolio enquiry',
      message: msg
    }).then(function () {
      form.reset(); say('Message sent — thank you! I will reply to ' + email + ' soon.', 'ok');
    }, function () {
      say('The message did not send. Please email zinmin.dev@gmail.com instead.', 'err');
    }).finally(function () { sendBtn.disabled = false; });
  });
})();
