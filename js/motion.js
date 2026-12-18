// Motion: spotlight, section reveals, timeline progress, counters, active nav.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sections appear once as they enter the viewport
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Spotlight follows the pointer inside the hero
  var hero = document.querySelector('[data-spotlight]');
  if (hero && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = 0, tx = 74, ty = 40, cx = 74, cy = 40;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 100;
      ty = ((e.clientY - r.top) / r.height) * 100;
      if (!raf) raf = requestAnimationFrame(step);
    });
    hero.addEventListener('pointerleave', function () { tx = 74; ty = 40; if (!raf) raf = requestAnimationFrame(step); });
    function step() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      hero.style.setProperty('--sx', cx.toFixed(2) + '%');
      hero.style.setProperty('--sy', cy.toFixed(2) + '%');
      raf = (Math.abs(tx - cx) > 0.1 || Math.abs(ty - cy) > 0.1) ? requestAnimationFrame(step) : 0;
    }
  }

  // Timeline line follows reading position; dots light as you pass them
  var lines = document.querySelectorAll('[data-progress]');
  function onScroll() {
    var vh = window.innerHeight;
    lines.forEach(function (ol) {
      var r = ol.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      ol.style.setProperty('--p', p.toFixed(3));
      ol.querySelectorAll(':scope > li').forEach(function (li) {
        li.classList.toggle('lit', li.getBoundingClientRect().top < vh * 0.6);
      });
    });
    bar.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  var bar = document.querySelector('.bar');
  window.addEventListener('scroll', function () { requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();

  // Count up numbers once
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce || !('IntersectionObserver' in window)) return;
    el.textContent = '0';
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now();
      (function tick(t) {
        var k = Math.min(1, (t - t0) / 1200);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
    o.observe(el);
  });

  // Highlight the nav link for the section in view
  var links = {};
  document.querySelectorAll('.bar nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var nav = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('is-active'); });
          a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) nav.observe(s); });
  }
})();
