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
