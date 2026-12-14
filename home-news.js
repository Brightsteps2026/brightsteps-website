/* BrightSteps homepage: "News and Events" stays current on its own.
   Latest news: the first three posts on the blog page.
   Coming up: the next three dates from the school calendar (calendar.js).
   The HTML already holds a version of both lists, so the section still works if this script fails. */
(function () {
  var box = document.getElementById('homeNews');
  if (!box || !window.fetch || !window.DOMParser) return;
  var lang = box.getAttribute('data-lang') === 'fr' ? 'fr' : 'en';
  var blog = box.getAttribute('data-blog') || 'blog.html';
  var L = lang === 'fr'
    ? { news: 'Actualité', event: 'Événement', more: 'Lire la suite' }
    : { news: 'News', event: 'Event', more: 'Read more' };

  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }

  // ---------- Latest news ----------
  fetch(blog, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (html) {
    if (!html) return;
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var arts = Array.prototype.slice.call(doc.querySelectorAll('article.life-card')).slice(0, 3);
    if (!arts.length) return;
    var out = arts.map(function (a) {
      var img = a.querySelector('img');
      var date = a.querySelector('.life-card-date');
      var h = a.querySelector('h2');
      var ex = '';
      if (h) { var n = h.nextElementSibling; while (n && n.tagName !== 'P') n = n.nextElementSibling; if (n) ex = n.textContent.trim(); }
      var cat = a.getAttribute('data-category') === 'event' ? L.event : L.news;
      var href = blog + (a.id ? '#' + a.id : '');
      return '<li class="hn-card"><a href="' + esc(href) + '">' +
        '<span class="hn-photo">' + (img ? '<img src="' + esc(img.getAttribute('src')) + '" alt="" width="800" height="500" loading="lazy" decoding="async" />' : '') + '</span>' +
        '<span class="hn-meta"><span class="hn-tag">' + cat + '</span><span class="hn-date">' + esc(date ? date.textContent.trim() : '') + '</span></span>' +
        '<span class="hn-title">' + esc(h ? h.textContent.trim() : '') + '</span>' +
        '<span class="hn-excerpt">' + esc(ex) + '</span>' +
        '<span class="hn-more">' + L.more + '</span></a></li>';
    }).join('');
    var ul = box.querySelector('.hn-cards');
    if (ul) ul.innerHTML = out;
  }).catch(function () {});

  // ---------- Coming up ----------
  var MONTHS = lang === 'fr'
    ? ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var SHORT = lang === 'fr'
    ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAYS = lang === 'fr'
    ? ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function one(d) {
    return lang === 'fr'
      ? DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]
      : DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  }
  function range(a, b) {
    if (a.getTime() === b.getTime()) return one(a);
    if (lang === 'fr') {
      var sameMonth = a.getMonth() === b.getMonth();
      return 'du ' + DAYS[a.getDay()] + ' ' + a.getDate() + (sameMonth ? '' : ' ' + MONTHS[a.getMonth()]) + ' au ' + one(b);
    }
    return one(a) + ', to ' + one(b);
  }

  fetch('calendar.js', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (js) {
    if (!js) return;
    var m = js.match(/var EVENTS = (\[[\s\S]*?\]);/);
    if (!m) return;
    var EVENTS = JSON.parse(m[1]);
    var t = new Date(); var today = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
    var breaks = EVENTS.filter(function (e) { return e.t === 'break'; });
    var list = EVENTS.filter(function (e) {
      if (e.e < today) return false;
      // a holiday that falls inside a school break adds nothing for families
      if (e.t === 'holiday') return !breaks.some(function (b) { return e.s >= b.s && e.e <= b.e; });
      return true;
    }).slice(0, 3);
    if (!list.length) return;
    var html = list.map(function (e) {
      var s = parse(e.s), en = parse(e.e);
      var shown = s;
      return '<li class="hn-ev"><span class="hn-day"><span>' + SHORT[shown.getMonth()] + '</span><strong>' + shown.getDate() + '</strong></span>' +
        '<span class="hn-ev-text"><strong>' + esc(e[lang] || e.en) + '</strong><span>' + range(s, en) + '</span></span></li>';
    }).join('');
    var ul = box.querySelector('.hn-events');
    if (ul) ul.innerHTML = html;
  }).catch(function () {});
})();
