/* Homepage campus collage: fade in, then gentle parallax drift on scroll. */
(function () {
  var box = document.querySelector('[data-collage]');
  if (!box) return;
  var items = Array.prototype.slice.call(box.querySelectorAll('.collage-item'));
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal() { box.classList.add('is-in'); setTimeout(function () { box.classList.add('is-live'); }, 1400); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { reveal(); io.disconnect(); } });
    }, { threshold: 0.2 });
    io.observe(box);
  } else { reveal(); }
  if (reduce) return;
  var ticking = false;
  function update() {
    ticking = false;
    var r = box.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    var progress = (r.top + r.height / 2) - vh / 2;
    items.forEach(function (it) {
      var s = parseFloat(it.getAttribute('data-speed')) || 0;
      it.style.setProperty('--y', (progress * s).toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* Homepage facts: count up from 0 when the numbers scroll into view. */
(function () {
  var nums = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!nums.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
  var DURATION = 1800;
  function label(el, n) { el.textContent = n + (el.getAttribute('data-suffix') || ''); }
  function run(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var start = null;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / DURATION, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      label(el, Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  nums.forEach(function (el) { label(el, 0); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  nums.forEach(function (el) { io.observe(el); });
})();
