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
    email: 'Veuillez indiquer une adresse e-mail valide.',
    fix: 'Veuillez corriger les champs indiqués.',
    sending: 'Envoi en cours...',
    submit: 'Réserver ma place',
    error: "Une erreur s'est produite. Veuillez réessayer, ou écrivez-nous sur WhatsApp au +225 07 10 11 01 33."
  } : {
    required: 'This field is required.',
    name: 'Please enter your full name.',
    phone: 'Please enter a valid number, for example +225 07 10 11 01 33.',
    email: 'Please enter a valid email address.',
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
  function checkEmail() {
    var v = form.rsvpEmail.value.trim();
    if (!v) return setError(form.rsvpEmail, '');
    return setError(form.rsvpEmail, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254 ? '' : T.email);
  }

  /* One block per child: name, age and class. Block 1 is in the HTML; the rest are copies. */
  var kidsBox = document.getElementById('rsvpKids');
  var kidTemplate = kidsBox.querySelector('.oh-kid').cloneNode(true);

  function renderKids() {
    var n = parseInt(form.rsvpChildren.value, 10) || 0;
    var blocks = kidsBox.querySelectorAll('.oh-kid');
    for (var i = blocks.length; i < n; i++) {
      var b = kidTemplate.cloneNode(true);
      var k = i + 1;
      b.setAttribute('data-kid', k);
      b.querySelector('.oh-kid-n').textContent = k;
      Array.prototype.forEach.call(b.querySelectorAll('[id]'), function (el) {
        var id = el.id.replace(/\d+$/, k);
        var lab = b.querySelector('label[for="' + el.id + '"]');
        if (lab) lab.setAttribute('for', id);
        el.id = id; el.name = id; el.value = '';
      });
      kidsBox.appendChild(b);
    }
    for (var j = blocks.length - 1; j >= n; j--) blocks[j].remove();
    kidsBox.hidden = n === 0;
  }
  form.rsvpChildren.addEventListener('change', renderKids);
  renderKids();

  function kidsSummary() {
    return Array.prototype.map.call(kidsBox.querySelectorAll('.oh-kid'), function (b, i) {
      var get = function (r) { return b.querySelector('[data-role="' + r + '"]').value.trim(); };
      var parts = [get('name') || '-', get('age') ? get('age') + (fr ? ' ans' : ' years') : '-', get('grade') || '-'];
      return (i + 1) + '. ' + parts.join(', ');
    }).join('\n') || null;
  }

  /* Show the referring family's name only for a BrightSteps family referral */
  var refField = document.getElementById('rsvpRefField');
  function toggleRef() {
    var show = form.rsvpHeard.value === 'referral';
    refField.hidden = !show;
    if (!show) form.rsvpReferrer.value = '';
  }
  form.rsvpHeard.addEventListener('change', toggleRef);

  form.rsvpName.addEventListener('blur', checkName);
  form.rsvpPhone.addEventListener('blur', checkPhone);
  form.rsvpEmail.addEventListener('blur', checkEmail);

  function selectedText(sel) {
    return sel.value ? sel.options[sel.selectedIndex].text : null;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) return;

    var spam = (form.company && form.company.value.trim()) || (Date.now() - loadedAt) / 1000 < MIN_SECONDS;
    if (spam) { showDone(); return; }

    var ok = [checkName(), checkPhone(), checkEmail()];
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
    var email = form.rsvpEmail.value.trim();
    var payload = {
      _subject: (fr ? 'Journée portes ouvertes, inscription : ' : 'Open House RSVP: ') + name +
        ' (' + adults + (fr ? ' adulte(s), ' : ' adult(s), ') + children + (fr ? ' enfant(s))' : ' child(ren))'),
      form: 'Open House RSVP, January 30, 2027',
      language: fr ? 'French' : 'English',
      name: name,
      phone: form.rsvpPhone.value.trim(),
      email: email || null,
      adults: adults,
      children: children,
      children_details: kidsSummary(),
      family: selectedText(form.rsvpFamily),
      heard_about_us: selectedText(form.rsvpHeard),
      referred_by_family: form.rsvpReferrer.value.trim() || null,
      questions: form.rsvpQuestions.value.trim() || null
    };
    if (email) payload._replyto = email;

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
    renderKids();
    toggleRef();
    form.hidden = true;
    done.hidden = false;
    done.focus();
  }
})();
