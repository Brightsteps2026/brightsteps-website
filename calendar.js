/* BrightSteps calendar page: "Coming up" cards, styled to match the calendar. */
(function () {
  var el = document.getElementById('calUpcoming');
  if (!el) return;
  var lang = el.getAttribute('data-lang') === 'fr' ? 'fr' : 'en';
  var EVENTS = [{"s": "2026-08-17", "e": "2026-08-25", "t": "pd", "en": "Faculty Orientation", "fr": "Orientation du personnel"}, {"s": "2026-08-26", "e": "2026-08-26", "t": "holiday", "en": "Prophet's Birthday", "fr": "Anniversaire du Prophète"}, {"s": "2026-09-07", "e": "2026-09-07", "t": "key", "en": "First Day of School", "fr": "Rentrée scolaire"}, {"s": "2026-10-19", "e": "2026-10-23", "t": "break", "en": "October Break", "fr": "Vacances d'octobre"}, {"s": "2026-11-01", "e": "2026-11-01", "t": "holiday", "en": "All Saints' Day", "fr": "Toussaint"}, {"s": "2026-11-15", "e": "2026-11-15", "t": "holiday", "en": "Peace Day", "fr": "Journée de la paix"}, {"s": "2026-11-16", "e": "2026-11-16", "t": "holiday", "en": "School Holiday", "fr": "Jour férié scolaire"}, {"s": "2026-11-25", "e": "2026-11-25", "t": "pd", "en": "Parent Teacher Conferences", "fr": "Rencontres parents et enseignants"}, {"s": "2026-11-26", "e": "2026-11-27", "t": "break", "en": "Thanksgiving Break", "fr": "Vacances de Thanksgiving"}, {"s": "2026-12-11", "e": "2026-12-11", "t": "key", "en": "Cultural Day", "fr": "Journée culturelle"}, {"s": "2026-12-16", "e": "2027-01-08", "t": "break", "en": "December Break", "fr": "Vacances de décembre"}, {"s": "2026-12-25", "e": "2026-12-25", "t": "holiday", "en": "Christmas Day", "fr": "Noël"}, {"s": "2027-01-01", "e": "2027-01-01", "t": "holiday", "en": "New Year's Day", "fr": "Jour de l’An"}, {"s": "2027-01-11", "e": "2027-01-11", "t": "key", "en": "School Resumes", "fr": "Reprise des cours"}, {"s": "2027-01-30", "e": "2027-01-30", "t": "key", "en": "Open House", "fr": "Journée portes ouvertes"}, {"s": "2027-02-18", "e": "2027-02-19", "t": "break", "en": "February Break", "fr": "Vacances de février"}, {"s": "2027-03-06", "e": "2027-03-06", "t": "holiday", "en": "Laylat al Qadr (TBC)", "fr": "Nuit du Destin (à confirmer)"}, {"s": "2027-03-09", "e": "2027-03-09", "t": "holiday", "en": "Eid al Fitr (TBC)", "fr": "Aïd el Fitr (à confirmer)"}, {"s": "2027-03-22", "e": "2027-03-26", "t": "break", "en": "Spring Break", "fr": "Vacances de printemps"}, {"s": "2027-03-28", "e": "2027-03-28", "t": "holiday", "en": "Easter", "fr": "Pâques"}, {"s": "2027-03-29", "e": "2027-03-29", "t": "holiday", "en": "Easter Monday", "fr": "Lundi de Pâques"}, {"s": "2027-04-05", "e": "2027-04-05", "t": "key", "en": "School Resumes", "fr": "Reprise des cours"}, {"s": "2027-05-01", "e": "2027-05-01", "t": "holiday", "en": "Labor Day", "fr": "Fête du Travail"}, {"s": "2027-05-06", "e": "2027-05-06", "t": "holiday", "en": "Ascension Day", "fr": "Ascension"}, {"s": "2027-05-17", "e": "2027-05-17", "t": "holiday", "en": "Whit Monday", "fr": "Lundi de Pentecôte"}, {"s": "2027-06-08", "e": "2027-06-08", "t": "key", "en": "Last Day of School", "fr": "Dernier jour d'école"}];
  var TYPE = {
    key: { en: 'Key date', fr: 'Date clé' },
    school: { en: 'School day', fr: 'Jour de classe' },
    break: { en: 'School break', fr: 'Vacances scolaires' },
    holiday: { en: 'Holiday', fr: 'Jour férié' },
    pd: { en: 'No classes', fr: 'Pas de cours' }
  };
  var MON = {
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
  };
  var WD = {
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
  };
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var t = new Date();
  var today = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  var list = EVENTS.filter(function (e) { return e.e >= today; }).slice(0, 4);
  var ul = el.querySelector('.up-list');
  if (!list.length) { el.hidden = true; return; }
  list.forEach(function (ev, i) {
    var a = parse(ev.s), b = parse(ev.e);
    var big = String(a.getDate()), sub;
    if (ev.s === ev.e) {
      sub = WD[lang][a.getDay()];
    } else if (a.getMonth() === b.getMonth()) {
      big = a.getDate() + '\u2013' + b.getDate();
      sub = lang === 'fr' ? WD.fr[a.getDay()] + ' au ' + WD.fr[b.getDay()] : WD.en[a.getDay()] + ' to ' + WD.en[b.getDay()];
    } else {
      sub = (lang === 'fr' ? 'au ' + b.getDate() + ' ' + MON.fr[b.getMonth()] : 'to ' + MON.en[b.getMonth()] + ' ' + b.getDate());
    }
    var li = document.createElement('li');
    li.className = 'up-card up-' + ev.t + (i === 0 ? ' up-next' : '');
    li.innerHTML =
      '<div class="up-date"><span class="up-mon"></span><span class="up-day"></span><span class="up-sub"></span></div>' +
      '<div class="up-body"><span class="up-tag"><span class="up-dot"></span><span class="up-tag-text"></span></span><h3></h3></div>';
    li.querySelector('.up-mon').textContent = MON[lang][a.getMonth()];
    li.querySelector('.up-day').textContent = big;
    li.querySelector('.up-sub').textContent = sub;
    li.querySelector('.up-tag-text').textContent = (i === 0 ? (lang === 'fr' ? 'Prochainement · ' : 'Next up · ') : '') + TYPE[ev.t][lang];
    li.querySelector('h3').textContent = ev[lang];
    ul.appendChild(li);
  });
})();
