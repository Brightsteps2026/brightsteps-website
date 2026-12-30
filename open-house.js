/* BrightSteps Open House RSVP form (open-house.html, open-house-fr.html).
   Replies go to the same Formspree inbox as the contact form, with the
   subject line "Open House RSVP" so they are easy to find and filter. */
(function () {
  var form = document.getElementById('rsvpForm');
  if (!form) return;

  var ENDPOINT = 'https://formspree.io/f/mvkpzbdg';
  var MIN_SECONDS = 3;
  var fr = document.documentElement.lang === 'fr';
  var loadedAt = Date.now();

  var T = fr ? {
    required: 'Ce champ est obligatoire.',
    name: 'Veuillez indiquer votre nom complet.',
    phone: 'Veuillez indiquer un numéro valide, par exemple +225 07 10 11 01 33.',
    fix: 'Veuillez corriger les champs indiqués.',
    sending: 'Envoi en cours...',
    submit: 'Réserver ma place',
    error: "Une erreur s'est produite. Veuillez réessayer, ou écrivez-nous sur WhatsApp au +225 07 10 11 01 33."
  } : {
    required: 'This field is required.',
    name: 'Please enter your full name.',
    phone: 'Please enter a valid number, for example +225 07 10 11 01 33.',
    fix: 'Please check the highlighted fields.',
    sending: 'Sending...',
    submit: 'Reserve my place',
    error: 'Something went wrong. Please try again, or message us on WhatsApp at +225 07 10 11 01 33.'
  };

  var statusEl = document.getElementById('rsvpStatus');
  var btn = document.getElementById('rsvpSubmit');
  var done = document.getElementById('rsvpDone');
  var sending = false;

  function setError(input, msg) {
    var err = document.getElementById(input.id + '-error');
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = msg;
    } else {
      input.removeAttribute('aria-invalid');
      if (err) err.textContent = '';
    }
    return !msg;
  }

  function checkName() {
    var v = form.rsvpName.value.trim();
    return setError(form.rsvpName, v.length < 2 || v.length > 100 ? T.name : '');
  }
  function checkPhone() {
    var v = form.rsvpPhone.value.trim();
    var digits = v.replace(/\D/g, '');
    if (!v) return setError(form.rsvpPhone, T.required);
    return setError(form.rsvpPhone, /^[+0-9 ().-]+$/.test(v) && digits.length >= 8 && digits.length <= 15 ? '' : T.phone);
  }
  /* The ages are only asked when children are coming */
  var agesField = document.getElementById('rsvpAgesField');
  function toggleAges() {
    agesField.hidden = form.rsvpChildren.value === '0';
    if (agesField.hidden) form.rsvpAges.value = '';
  }
  form.rsvpChildren.addEventListener('change', toggleAges);
  toggleAges();

  form.rsvpName.addEventListener('blur', checkName);
  form.rsvpPhone.addEventListener('blur', checkPhone);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) return;

    var spam = (form.company && form.company.value.trim()) || (Date.now() - loadedAt) / 1000 < MIN_SECONDS;
    if (spam) { showDone(); return; }

    var ok = [checkName(), checkPhone()];
    if (ok.indexOf(false) !== -1) {
      statusEl.textContent = T.fix;
      statusEl.className = 'form-status error';
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }

    var name = form.rsvpName.value.trim();
    var adults = form.rsvpAdults.value;
    var children = form.rsvpChildren.value;
    var payload = {
      _subject: (fr ? 'Journée portes ouvertes, inscription : ' : 'Open House RSVP: ') + name +
        ' (' + adults + (fr ? ' adulte(s), ' : ' adult(s), ') + children + (fr ? ' enfant(s))' : ' child(ren))'),
      form: 'Open House RSVP, January 30, 2027',
      language: fr ? 'French' : 'English',
      name: name,
      phone: form.rsvpPhone.value.trim(),
      adults: adults,
      children: children,
      children_ages: form.rsvpAges.value.trim() || null
    };

    sending = true;
    btn.disabled = true;
    btn.textContent = T.sending;
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error('Submission failed');
      showDone();
    }).catch(function () {
      statusEl.textContent = T.error;
      statusEl.className = 'form-status error';
    }).then(function () {
      sending = false;
      btn.disabled = false;
      btn.textContent = T.submit;
    });
  });

  function showDone() {
    form.reset();
    toggleAges();
    form.hidden = true;
    done.hidden = false;
    done.focus();
  }
})();
