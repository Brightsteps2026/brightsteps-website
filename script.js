// =========================================================
// BrightSteps International School — Site scripts
// =========================================================

const isFrench = document.documentElement.lang === 'fr';

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const navToggleText = {
  open: isFrench ? 'Ouvrir le menu' : 'Open menu',
  close: isFrench ? 'Fermer le menu' : 'Close menu',
};

navToggle?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? navToggleText.close : navToggleText.open);
});

navLinks?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', navToggleText.open);
  });
});

/* ---------- School Life dropdown (click and tap support) ---------- */
document.querySelectorAll('.nav-dropdown > button').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    const menu = btn.nextElementSibling;
    const isOpen = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
    document.querySelectorAll('.nav-dropdown-menu.open').forEach((otherMenu) => {
      if (otherMenu !== menu) {
        otherMenu.classList.remove('open');
        otherMenu.previousElementSibling?.setAttribute('aria-expanded', 'false');
      }
    });
  });
});

function closeAllDropdowns() {
  document.querySelectorAll('.nav-dropdown-menu.open').forEach((menu) => {
    menu.classList.remove('open');
    menu.previousElementSibling?.setAttribute('aria-expanded', 'false');
  });
}

document.addEventListener('click', closeAllDropdowns);

// Escape closes whichever nav UI is open, and returns focus somewhere sensible
// rather than leaving it lost on a now-hidden element.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  const openDropdownBtn = document.querySelector('.nav-dropdown > button[aria-expanded="true"]');
  if (openDropdownBtn) {
    closeAllDropdowns();
    openDropdownBtn.focus();
    return;
  }

  if (navLinks?.classList.contains('open')) {
    navLinks.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.focus();
  }
});

/* ---------- Scroll reveal ---------- */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  revealItems.forEach((item) => item.classList.add('js-hidden'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealItems.forEach((item) => observer.observe(item));
}
/* If IntersectionObserver is unavailable, elements simply stay visible
   since js-hidden is never added. Content is never dependent on JS
   to be seen. */

/* ---------- Add another child ---------- */
const childrenContainer = document.getElementById('childrenContainer');
const addChildBtn = document.getElementById('addChildBtn');
let childCount = 1;
const childLabel = isFrench ? 'Enfant' : 'Child';
const removeLabel = isFrench ? 'Supprimer' : 'Remove';

addChildBtn?.addEventListener('click', () => {
  childCount += 1;
  const firstBlock = childrenContainer.querySelector('.child-block');
  const newBlock = firstBlock.cloneNode(true);

  // Every id/name/for in the cloned block still says "_1" at this point,
  // which would create duplicate ids and mis-linked labels/errors once
  // appended. Renumber everything to the new child index before it
  // touches the document.
  const legend = newBlock.querySelector('.child-block-label');
  legend.id = `childLabel_${childCount}`;
  legend.textContent = `${childLabel} ${childCount}`;

  // Drop any error text/state cloned from the template block.
  newBlock.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });

  newBlock.querySelectorAll('input, select').forEach((el) => {
    el.value = '';
    el.removeAttribute('aria-invalid');
    const baseName = el.name.replace(/_\d+$/, '');
    const newId = `${baseName}_${childCount}`;
    el.name = newId;
    el.id = newId;
    if (el.hasAttribute('aria-describedby')) {
      el.setAttribute('aria-describedby', `${newId}-error`);
    }
  });

  newBlock.querySelectorAll('label').forEach((label) => {
    const forAttr = label.getAttribute('for');
    if (forAttr) {
      const baseFor = forAttr.replace(/_\d+$/, '');
      label.setAttribute('for', `${baseFor}_${childCount}`);
    }
  });

  newBlock.querySelectorAll('.field-error').forEach((el) => {
    const baseId = el.id.replace(/_\d+-error$/, '');
    el.id = `${baseId}_${childCount}-error`;
  });

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'child-block-remove';
  removeBtn.textContent = removeLabel;
  removeBtn.setAttribute('aria-label', `${removeLabel} — ${childLabel} ${childCount}`);
  removeBtn.addEventListener('click', () => newBlock.remove());
  newBlock.appendChild(removeBtn);

  childrenContainer.appendChild(newBlock);
  newBlock.querySelector('input, select')?.focus();
});

/* ---------- Accessible form validation ---------- */
const validationText = {
  required: isFrench ? 'Ce champ est requis.' : 'This field is required.',
  minLength: (n) => (isFrench ? `Veuillez saisir au moins ${n} caractères.` : `Please enter at least ${n} characters.`),
  maxLength: (n) => (isFrench ? `Veuillez saisir au maximum ${n} caractères.` : `Please enter no more than ${n} characters.`),
  email: isFrench ? 'Veuillez saisir une adresse e-mail valide.' : 'Please enter a valid email address.',
  phone: isFrench
    ? 'Veuillez saisir un numéro de téléphone valide (ex. +225 01 23 45 67 89).'
    : 'Please enter a valid phone number (e.g. +225 01 23 45 67 89).',
  select: isFrench ? 'Veuillez sélectionner une option.' : 'Please select an option.',
  dob: isFrench ? 'Veuillez saisir une date de naissance valide.' : 'Please enter a valid date of birth.',
  dobFuture: isFrench ? 'La date de naissance ne peut pas être dans le futur.' : 'Date of birth cannot be in the future.',
  dobRange: isFrench ? 'Veuillez vérifier la date de naissance saisie.' : 'Please double check the date of birth entered.',
  summary: (n) => {
    if (isFrench) return n === 1 ? 'Veuillez corriger 1 champ avant de continuer.' : `Veuillez corriger ${n} champs avant de continuer.`;
    return n === 1 ? 'Please fix 1 field before continuing.' : `Please fix ${n} fields before continuing.`;
  },
};

// Permissive but real: requires a leading + or digit, allows spaces/parens/
// dashes, and checks the underlying digit count lands in a plausible range
// (7-15 digits, per ITU E.164) rather than relying on a country-specific format.
const PHONE_RE = /^\+?[0-9][0-9\s().-]{6,18}[0-9]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = message || '';
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function validateRequiredText(input, { min = 2, max = 100 } = {}) {
  const value = input.value.trim();
  input.value = value;
  let message = '';
  if (!value) message = validationText.required;
  else if (value.length < min) message = validationText.minLength(min);
  else if (value.length > max) message = validationText.maxLength(max);
  setFieldError(input, message);
  return !message;
}

function validateEmailField(input) {
  const value = input.value.trim();
  input.value = value;
  let message = '';
  if (!value) message = validationText.required;
  else if (value.length > 254 || !EMAIL_RE.test(value)) message = validationText.email;
  setFieldError(input, message);
  return !message;
}

function validatePhoneField(input, required = true) {
  const value = input.value.trim();
  input.value = value;
  let message = '';
  if (!value) {
    message = required ? validationText.required : '';
  } else {
    const digitCount = value.replace(/[^0-9]/g, '').length;
    if (!PHONE_RE.test(value) || digitCount < 7 || digitCount > 15) message = validationText.phone;
  }
  setFieldError(input, message);
  return !message;
}

function validateSelectField(input) {
  const message = input.value ? '' : validationText.select;
  setFieldError(input, message);
  return !message;
}

function validateDobField(input) {
  const value = input.value;
  let message = '';
  if (value) {
    const dob = new Date(`${value}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(dob.getTime())) message = validationText.dob;
    else if (dob > now) message = validationText.dobFuture;
    else if ((now - dob) / (365.25 * 24 * 3600 * 1000) > 25) message = validationText.dobRange;
  }
  setFieldError(input, message);
  return !message;
}

function validateTextareaField(input, { max = 2000, min = 0, required = false } = {}) {
  const value = input.value.trim();
  input.value = value;
  let message = '';
  if (!value) message = required ? validationText.required : '';
  else if (min && value.length < min) message = validationText.minLength(min);
  else if (value.length > max) message = validationText.maxLength(max);
  setFieldError(input, message);
  return !message;
}

/**
 * Runs every validator in `checks` (each returning true/false), focuses the
 * first invalid field, and shows a summary count in `statusElement`.
 * Returns true only if every check passed.
 */
function runFormValidation(checks, statusElement) {
  const results = checks.map((check) => ({ valid: check.run(), input: check.input }));
  const firstInvalid = results.find((r) => !r.valid);

  if (firstInvalid) {
    if (statusElement) {
      const invalidCount = results.filter((r) => !r.valid).length;
      statusElement.textContent = validationText.summary(invalidCount);
      statusElement.className = 'form-status error';
    }
    firstInvalid.input.focus();
    return false;
  }

  if (statusElement) {
    statusElement.textContent = '';
    statusElement.className = 'form-status';
  }
  return true;
}

/* ---------- Form spam protection: stamp load time for the timing trap ---------- */
const formLoadedAt = Date.now();
document.querySelectorAll('input[name="loaded_at"]').forEach((el) => {
  el.value = String(formLoadedAt);
});

/* ---------- Enrollment form submission ---------- */
const ENROLLMENT_FORM_ENDPOINT = 'https://formspree.io/f/xbgrdaqo';
const MIN_SUBMIT_SECONDS = 3; // submissions faster than this are treated as automated

const form = document.getElementById('enrollForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');
let enrollSubmitting = false;

const enrollText = {
  sending: isFrench ? 'Envoi en cours...' : 'Sending...',
  submit: isFrench ? "Envoyer ma demande d'inscription" : 'Send my enrollment inquiry',
  success: isFrench
    ? 'Merci. Nous avons bien reçu votre demande et vous recontacterons prochainement.'
    : 'Thank you. We have received your inquiry and will follow up soon.',
  error: isFrench
    ? "Une erreur s'est produite. Veuillez réessayer, ou contactez-nous directement sur WhatsApp."
    : 'Something went wrong. Please try again, or reach us directly on WhatsApp.',
};

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (enrollSubmitting) return; // blocks rapid duplicate submissions
  enrollSubmitting = true;

  // Honeypot: a real visitor never fills this field in.
  const honeypot = form.company ? form.company.value.trim() : '';
  // Timing trap: a submission faster than a human could plausibly fill the form.
  const elapsedSeconds = (Date.now() - formLoadedAt) / 1000;

  if (honeypot || elapsedSeconds < MIN_SUBMIT_SECONDS) {
    // Treat as spam: show the normal success state without sending anything,
    // so automated senders get no signal about what was detected.
    form.reset();
    statusEl.textContent = enrollText.success;
    statusEl.classList.add('success');
    enrollSubmitting = false;
    return;
  }

  // Build the validation check list fresh each submit, since children
  // can be added or removed between attempts.
  const checks = [
    { input: form.parentName, run: () => validateRequiredText(form.parentName, { min: 2, max: 100 }) },
    { input: form.parentEmail, run: () => validateEmailField(form.parentEmail) },
    { input: form.parentPhone, run: () => validatePhoneField(form.parentPhone, true) },
  ];

  document.querySelectorAll('#childrenContainer .child-block').forEach((block) => {
    const nameInput = block.querySelector('input[name^="childName"]');
    const dobInput = block.querySelector('input[name^="childDob"]');
    const gradeSelect = block.querySelector('select[name^="gradeLevel"]');
    if (nameInput) checks.push({ input: nameInput, run: () => validateRequiredText(nameInput, { min: 2, max: 100 }) });
    if (dobInput) checks.push({ input: dobInput, run: () => validateDobField(dobInput) });
    if (gradeSelect) checks.push({ input: gradeSelect, run: () => validateSelectField(gradeSelect) });
  });

  if (form.message) {
    checks.push({ input: form.message, run: () => validateTextareaField(form.message, { max: 2000, required: false }) });
  }

  if (!runFormValidation(checks, statusEl)) {
    enrollSubmitting = false;
    return;
  }

  const payload = {
    parent_name: form.parentName.value.trim(),
    parent_email: form.parentEmail.value.trim(),
    parent_phone: form.parentPhone.value.trim(),
    message: form.message.value.trim() || null,
  };

  document.querySelectorAll('#childrenContainer .child-block').forEach((block, idx) => {
    const n = idx + 1;
    const nameInput = block.querySelector('input[name^="childName"]');
    const dobInput = block.querySelector('input[name^="childDob"]');
    const gradeSelect = block.querySelector('select[name^="gradeLevel"]');
    payload[`child_${n}_name`] = nameInput ? nameInput.value.trim() : '';
    payload[`child_${n}_dob`] = dobInput && dobInput.value ? dobInput.value : null;
    payload[`child_${n}_grade`] = gradeSelect ? gradeSelect.value : '';
  });

  submitBtn.disabled = true;
  submitBtn.textContent = enrollText.sending;
  statusEl.textContent = '';
  statusEl.className = 'form-status';

  try {
    const response = await fetch(ENROLLMENT_FORM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Submission failed.');
    }

    form.reset();
    document.querySelectorAll('#childrenContainer .child-block').forEach((block, idx) => {
      if (idx > 0) block.remove();
    });
    childCount = 1;
    statusEl.textContent = enrollText.success;
    statusEl.classList.add('success');
  } catch (err) {
    statusEl.textContent = enrollText.error;
    statusEl.classList.add('error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = enrollText.submit;
    enrollSubmitting = false;
  }
});

/* ---------- Contact form submission ---------- */
const CONTACT_FORM_ENDPOINT = 'https://formspree.io/f/mvkpzbdg';

const contactForm = document.getElementById('contactForm');
const contactStatusEl = document.getElementById('contactFormStatus');
const contactSubmitBtn = document.getElementById('contactSubmitBtn');
let contactSubmitting = false;

const contactText = {
  sending: isFrench ? 'Envoi en cours...' : 'Sending...',
  submit: isFrench ? 'Envoyer le message' : 'Send message',
  success: isFrench
    ? 'Merci. Nous avons bien reçu votre message et vous répondrons prochainement.'
    : 'Thank you. We have received your message and will reply soon.',
  error: isFrench
    ? "Une erreur s'est produite. Veuillez réessayer, ou contactez-nous directement sur WhatsApp."
    : 'Something went wrong. Please try again, or reach us directly on WhatsApp.',
};

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (contactSubmitting) return;
  contactSubmitting = true;

  const honeypot = contactForm.company ? contactForm.company.value.trim() : '';
  const elapsedSeconds = (Date.now() - formLoadedAt) / 1000;

  if (honeypot || elapsedSeconds < MIN_SUBMIT_SECONDS) {
    contactForm.reset();
    contactStatusEl.textContent = contactText.success;
    contactStatusEl.classList.add('success');
    contactSubmitting = false;
    return;
  }

  const contactChecks = [
    { input: contactForm.contactName, run: () => validateRequiredText(contactForm.contactName, { min: 2, max: 100 }) },
    { input: contactForm.contactEmail, run: () => validateEmailField(contactForm.contactEmail) },
    { input: contactForm.contactPhone, run: () => validatePhoneField(contactForm.contactPhone, false) },
    { input: contactForm.contactMessage, run: () => validateTextareaField(contactForm.contactMessage, { min: 5, max: 3000, required: true }) },
  ];

  if (!runFormValidation(contactChecks, contactStatusEl)) {
    contactSubmitting = false;
    return;
  }

  const payload = {
    name: contactForm.contactName.value.trim(),
    email: contactForm.contactEmail.value.trim(),
    phone: contactForm.contactPhone.value.trim() || null,
    message: contactForm.contactMessage.value.trim(),
  };

  contactSubmitBtn.disabled = true;
  contactSubmitBtn.textContent = contactText.sending;
  contactStatusEl.textContent = '';
  contactStatusEl.className = 'form-status';

  try {
    const response = await fetch(CONTACT_FORM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('Submission failed.');
    }

    contactForm.reset();
    contactStatusEl.textContent = contactText.success;
    contactStatusEl.classList.add('success');
  } catch (err) {
    contactStatusEl.textContent = contactText.error;
    contactStatusEl.classList.add('error');
  } finally {
    contactSubmitBtn.disabled = false;
    contactSubmitBtn.textContent = contactText.submit;
    contactSubmitting = false;
  }
});

/* ---------- Hero photo slideshow ---------- */
const heroSlides = document.querySelectorAll('.hero-slide');
const heroDots = document.querySelectorAll('.hero-dot');
const heroPrev = document.getElementById('heroPrev');
const heroNext = document.getElementById('heroNext');
const heroPlayPause = document.getElementById('heroPlayPause');
const heroBanner = document.getElementById('heroBanner');
let heroIndex = 0;
let heroTimer;
let heroPaused = false;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsImageSet = window.CSS && CSS.supports && CSS.supports('background-image', 'image-set(url(a.jpg) type("image/jpeg"))');

const heroText = {
  pause: isFrench ? 'Mettre le diaporama en pause' : 'Pause slideshow',
  play: isFrench ? 'Reprendre le diaporama' : 'Resume slideshow',
};

// Stage in the AVIF/WebP/JPEG background for every slide beyond the first
// (which is already painted via its plain, dependency-free inline style)
// once the page is idle, rather than downloading all five full-size images
// up front.
// Phones get the lighter -sm versions of the slideshow photos.
const heroSize = window.innerWidth < 900 ? '-sm.' : '-lg.';
function heroUrl(u) { return u ? u.replace('-lg.', heroSize) : u; }

function loadHeroBackground(slide) {
  if (!slide) return;
  const jpg = heroUrl(slide.dataset.bgJpg);
  if (!jpg) return; // already loaded (or is the eager first slide)
  // Plain JPEG on purpose: some browsers report image-set() support but then
  // fail to show the AVIF/WebP choice, leaving blank slides.
  slide.style.backgroundImage = `url('${jpg}')`;
  delete slide.dataset.bgJpg;
  delete slide.dataset.bgWebp;
  delete slide.dataset.bgAvif;
}

// Only the next photo is fetched ahead of time, not the whole slideshow.
function loadRemainingHeroBackgrounds() {
  loadHeroBackground(heroSlides[1]);
}

if (heroSlides.length) {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(loadRemainingHeroBackgrounds, { timeout: 2000 });
  } else {
    setTimeout(loadRemainingHeroBackgrounds, 500);
  }
}

function showHeroSlide(i) {
  if (!heroSlides.length) return;
  heroIndex = (i + heroSlides.length) % heroSlides.length;
  loadHeroBackground(heroSlides[heroIndex]); // ensure the incoming slide is ready even if idle callback hasn't run yet
  loadHeroBackground(heroSlides[(heroIndex + 1) % heroSlides.length]); // and fetch the one after it
  heroSlides.forEach((slide, idx) => slide.classList.toggle('active', idx === heroIndex));
  heroDots.forEach((dot, idx) => dot.classList.toggle('active', idx === heroIndex));
}

function startHeroTimer() {
  clearInterval(heroTimer);
  if (prefersReducedMotion || heroPaused) return;
  if (document.hidden) return; // don't run a timer while the tab isn't visible
  heroTimer = setInterval(() => showHeroSlide(heroIndex + 1), 5000);
}

function stopHeroTimer() {
  clearInterval(heroTimer);
}

heroDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    showHeroSlide(parseInt(dot.dataset.slide, 10));
    startHeroTimer();
  });
});

heroPrev?.addEventListener('click', () => {
  showHeroSlide(heroIndex - 1);
  startHeroTimer();
});

heroNext?.addEventListener('click', () => {
  showHeroSlide(heroIndex + 1);
  startHeroTimer();
});

heroPlayPause?.addEventListener('click', () => {
  heroPaused = !heroPaused;
  heroPlayPause.setAttribute('aria-pressed', String(heroPaused));
  heroPlayPause.setAttribute('aria-label', heroPaused ? heroText.play : heroText.pause);
  heroPlayPause.innerHTML = heroPaused ? '&#9654;' : '&#10074;&#10074;';
  if (heroPaused) {
    stopHeroTimer();
  } else {
    startHeroTimer();
  }
});

// Pause the timer while the tab is hidden, resume (respecting the user's own
// pause choice and reduced-motion preference) when it becomes visible again.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopHeroTimer();
  } else {
    startHeroTimer();
  }
});

if (heroSlides.length) {
  if (prefersReducedMotion) {
    // Respect the user's OS-level preference: no automatic motion at all.
    // Manual controls (arrows, dots, play/pause) still work normally.
    heroPaused = true;
    if (heroPlayPause) {
      heroPlayPause.setAttribute('aria-pressed', 'true');
      heroPlayPause.setAttribute('aria-label', heroText.play);
      heroPlayPause.innerHTML = '&#9654;';
    }
  } else {
    startHeroTimer();
  }
}

/* ---------- News & Events filter ---------- */
const lifeFilterBtns = document.querySelectorAll('.life-filter-btn');
const lifeCards = document.querySelectorAll('.life-card[data-category]');

lifeFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    lifeFilterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    lifeCards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.style.display = show ? '' : 'none';
    });
  });
});

/* ---------- "Important Dates" — August/September highlights ---------- */
const calDatesBlockEl = document.getElementById('calDatesBlock');

if (calDatesBlockEl) {
  const calLang = calDatesBlockEl.dataset.lang === 'fr' ? 'fr' : 'en';

  // Source: BrightSteps Academic Calendar 2026-2027 (school-provided PDF).
  // type drives the card's color accent: pd (staff/no students), holiday, break.
  const CAL_EVENTS = [
    { start: '2026-08-17', end: '2026-08-25', type: 'pd', en: 'Faculty Orientation', fr: 'Orientation du personnel' },
    { start: '2026-08-26', end: '2026-08-26', type: 'holiday', en: "Prophet's Birthday", fr: 'Anniversaire du Prophète' },
    { start: '2026-09-07', end: '2026-09-07', type: 'school', en: 'First Day of School', fr: 'Rentrée scolaire' },
    { start: '2026-10-19', end: '2026-10-23', type: 'break', en: 'October Break', fr: "Vacances d'octobre" },
    { start: '2026-11-01', end: '2026-11-01', type: 'holiday', en: "All Saints' Day", fr: 'Toussaint' },
    { start: '2026-11-15', end: '2026-11-15', type: 'holiday', en: 'Peace Day', fr: 'Journée de la paix' },
    { start: '2026-11-16', end: '2026-11-16', type: 'holiday', en: 'School Holiday', fr: 'Jour férié scolaire' },
    { start: '2026-11-26', end: '2026-11-27', type: 'break', en: 'Thanksgiving Break', fr: 'Vacances de Thanksgiving' },
    { start: '2026-12-16', end: '2027-01-08', type: 'break', en: 'December Break', fr: 'Vacances de décembre' },
    { start: '2026-12-25', end: '2026-12-25', type: 'holiday', en: 'Christmas Day', fr: 'Noël' },
    { start: '2027-01-01', end: '2027-01-01', type: 'holiday', en: "New Year's Day", fr: 'Jour de l\u2019An' },
    { start: '2027-01-11', end: '2027-01-11', type: 'school', en: 'Resume School', fr: 'Reprise des cours' },
    { start: '2027-02-18', end: '2027-02-19', type: 'break', en: 'February Break', fr: 'Vacances de février' },
    { start: '2027-03-06', end: '2027-03-06', type: 'holiday', en: 'Laylat al-Qadr (TBD)', fr: 'Nuit du Destin (à confirmer)' },
    { start: '2027-03-09', end: '2027-03-09', type: 'holiday', en: 'Eid al-Fitr (TBD)', fr: 'Aïd el-Fitr (à confirmer)' },
    { start: '2027-03-22', end: '2027-03-26', type: 'break', en: 'Spring Break', fr: 'Vacances de printemps' },
    { start: '2027-03-28', end: '2027-03-28', type: 'holiday', en: 'Easter', fr: 'Pâques' },
    { start: '2027-03-29', end: '2027-03-29', type: 'holiday', en: 'Easter Monday', fr: 'Lundi de Pâques' },
    { start: '2027-04-05', end: '2027-04-05', type: 'school', en: 'School Resumes', fr: 'Reprise des cours' },
    { start: '2027-05-01', end: '2027-05-01', type: 'holiday', en: 'Labor Day', fr: 'Fête du Travail' },
    { start: '2027-05-06', end: '2027-05-06', type: 'holiday', en: 'Ascension', fr: 'Ascension' },
    { start: '2027-05-17', end: '2027-05-17', type: 'holiday', en: 'Pentecost Monday', fr: 'Lundi de Pentecôte' },
    { start: '2027-06-08', end: '2027-06-08', type: 'school', en: 'Last Day of School', fr: "Dernier jour d'école" },
  ];

  // Show the next few upcoming dates, based on today's date.
  const todayDate = new Date();
  const TODAY_ISO = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
  const UPCOMING_COUNT = 6;
  const visibleEvents = CAL_EVENTS.filter((ev) => ev.end >= TODAY_ISO).slice(0, UPCOMING_COUNT);

  const TYPE_LABEL = {
    pd: { en: 'No Students', fr: 'Pas de cours' },
    school: { en: 'School Day', fr: 'Jour de classe' },
    holiday: { en: 'Holiday', fr: 'Jour férié' },
    break: { en: 'School Break', fr: 'Congé scolaire' },
  };

  const MONTH_ABBR = {
    en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
    fr: ['JANV', 'FÉVR', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'],
  };

  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function badgeParts(ev) {
    const start = parseISO(ev.start);
    const end = parseISO(ev.end);
    const month = MONTH_ABBR[calLang][start.getMonth()];
    if (ev.start === ev.end) {
      return { day: String(start.getDate()), month };
    }
    if (start.getMonth() === end.getMonth()) {
      return { day: `${start.getDate()}\u2013${end.getDate()}`, month };
    }
    return { day: String(start.getDate()), month };
  }

  const calDatesList = document.getElementById('calDatesList');
  if (calDatesList) {
    if (!visibleEvents.length) {
      calDatesList.innerHTML = '';
    }
    visibleEvents.forEach((ev) => {
      const { day, month } = badgeParts(ev);
      const li = document.createElement('li');
      li.className = `date-card date-card-${ev.type}`;

      const badge = document.createElement('div');
      badge.className = 'date-badge';
      const dayEl = document.createElement('span');
      dayEl.className = 'date-day';
      dayEl.textContent = day;
      const monthEl = document.createElement('span');
      monthEl.className = 'date-month';
      monthEl.textContent = month;
      badge.appendChild(dayEl);
      badge.appendChild(monthEl);

      const info = document.createElement('div');
      info.className = 'date-info';
      const tag = document.createElement('span');
      tag.className = `date-tag date-tag-${ev.type}`;
      tag.textContent = TYPE_LABEL[ev.type][calLang];
      const title = document.createElement('h3');
      title.textContent = calLang === 'fr' ? ev.fr : ev.en;
      info.appendChild(tag);
      info.appendChild(title);

      li.appendChild(badge);
      li.appendChild(info);
      calDatesList.appendChild(li);
    });
  }
}

/* ---------- Privacy-enhanced YouTube embed (click to load) ---------- */
const videoPosterBtn = document.getElementById('videoPosterBtn');
videoPosterBtn?.addEventListener('click', () => {
  const wrap = videoPosterBtn.closest('.video-wrap');
  if (!wrap) return;
  const videoId = videoPosterBtn.dataset.videoId;
  const videoTitle = videoPosterBtn.dataset.videoTitle || 'Video';
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
  iframe.title = videoTitle;
  iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.allowFullscreen = true;
  wrap.innerHTML = '';
  wrap.appendChild(iframe);
});

/* ---------- Uniform order form ---------- */
// Orders go to the same Formspree inbox as the contact form, with a clear subject line.
const UNIFORM_ORDER_ENDPOINT = CONTACT_FORM_ENDPOINT;

const orderForm = document.getElementById('uniformOrderForm');
const orderItemsEl = document.getElementById('orderItems');
const addOrderItemBtn = document.getElementById('addOrderItem');
const orderTotalEl = document.getElementById('orderTotal');
const orderStatusEl = document.getElementById('orderFormStatus');
const orderSubmitBtn = document.getElementById('orderSubmitBtn');
let orderSubmitting = false;
let orderItemCount = 0;

const UNIFORM_CATALOG = {
  polo: {
    price: 10000,
    label: isFrench ? 'Polo scolaire' : 'School Polo Shirt',
    colors: isFrench ? ['Blanc', 'Bordeaux', 'Bleu marine', 'Jaune moutarde'] : ['White', 'Maroon', 'Navy blue', 'Mustard yellow'],
  },
  jersey: {
    price: 12000,
    label: isFrench ? 'Maillot de sport (EPS)' : 'PE Sports Jersey',
    colors: isFrench ? ['Liseré orange', 'Liseré turquoise'] : ['Orange trim', 'Teal trim'],
  },
};
const UNIFORM_SIZES = isFrench
  ? ['2 à 3 ans', '4 à 5 ans', '6 à 7 ans', '8 à 9 ans', '10 à 11 ans', '12 à 13 ans', '14 à 15 ans']
  : ['2 to 3 years', '4 to 5 years', '6 to 7 years', '8 to 9 years', '10 to 11 years', '12 to 13 years', '14 to 15 years'];

const orderText = {
  item: isFrench ? 'Article' : 'Item',
  child: isFrench ? "Prénom et nom de l'enfant" : "Child's full name",
  childClass: isFrench ? 'Classe' : 'Class',
  product: isFrench ? 'Article' : 'Item',
  color: isFrench ? 'Couleur' : 'Color',
  size: isFrench ? 'Taille' : 'Size',
  qty: isFrench ? 'Quantité' : 'Quantity',
  choose: isFrench ? 'Choisir' : 'Choose',
  chooseItemFirst: isFrench ? "Choisissez d'abord l'article" : 'Choose the item first',
  remove: isFrench ? 'Supprimer' : 'Remove',
  sending: isFrench ? 'Envoi en cours...' : 'Sending...',
  submit: isFrench ? 'Envoyer la commande' : 'Send order',
  success: isFrench
    ? "Merci. Nous avons bien reçu votre commande. Le bureau d'administration vous contactera pour la confirmer."
    : 'Thank you. We have received your order. The Administration Office will contact you to confirm it.',
  error: isFrench
    ? "Une erreur s'est produite. Veuillez réessayer, ou contactez-nous directement sur WhatsApp."
    : 'Something went wrong. Please try again, or reach us directly on WhatsApp.',
};

function formatFcfa(amount) {
  const digits = String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, isFrench ? ' ' : ',');
  return `${digits} FCFA`;
}

function optionList(values, placeholder) {
  return `<option value="">${placeholder}</option>` + values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

function updateOrderTotal() {
  if (!orderItemsEl || !orderTotalEl) return;
  let total = 0;
  orderItemsEl.querySelectorAll('.order-item').forEach((row) => {
    const product = UNIFORM_CATALOG[row.querySelector('[data-role="product"]').value];
    const qty = parseInt(row.querySelector('[data-role="qty"]').value, 10) || 0;
    if (product) total += product.price * qty;
  });
  orderTotalEl.textContent = formatFcfa(total);
}

function renumberOrderItems() {
  orderItemsEl.querySelectorAll('.order-item').forEach((row, i) => {
    row.querySelector('.child-block-label').textContent = `${orderText.item} ${i + 1}`;
    const removeBtn = row.querySelector('.child-block-remove');
    if (removeBtn) removeBtn.setAttribute('aria-label', `${orderText.remove}, ${orderText.item} ${i + 1}`);
  });
}

function addOrderItem() {
  orderItemCount += 1;
  const n = orderItemCount;
  const prev = orderItemsEl.querySelector('.order-item:last-child');
  const prevChild = prev ? prev.querySelector('[data-role="child"]').value : '';
  const prevClass = prev ? prev.querySelector('[data-role="class"]').value : '';
  const productOptions = Object.entries(UNIFORM_CATALOG)
    .map(([key, p]) => `<option value="${key}">${p.label}, ${formatFcfa(p.price)}</option>`)
    .join('');

  const row = document.createElement('div');
  row.className = 'child-block order-item';
  row.innerHTML = `
    <fieldset>
      <legend class="child-block-label"></legend>
      <div class="form-grid order-grid">
        <div class="field">
          <label for="oChild_${n}">${orderText.child}</label>
          <input type="text" id="oChild_${n}" data-role="child" maxlength="100" autocomplete="off" aria-describedby="oChild_${n}-error" />
          <span class="field-error" id="oChild_${n}-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="oClass_${n}">${orderText.childClass}</label>
          <input type="text" id="oClass_${n}" data-role="class" maxlength="40" autocomplete="off" aria-describedby="oClass_${n}-error" />
          <span class="field-error" id="oClass_${n}-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="oProduct_${n}">${orderText.product}</label>
          <select id="oProduct_${n}" data-role="product" aria-describedby="oProduct_${n}-error"><option value="">${orderText.choose}</option>${productOptions}</select>
          <span class="field-error" id="oProduct_${n}-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="oColor_${n}">${orderText.color}</label>
          <select id="oColor_${n}" data-role="color" aria-describedby="oColor_${n}-error" disabled><option value="">${orderText.chooseItemFirst}</option></select>
          <span class="field-error" id="oColor_${n}-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="oSize_${n}">${orderText.size}</label>
          <select id="oSize_${n}" data-role="size" aria-describedby="oSize_${n}-error">${optionList(UNIFORM_SIZES, orderText.choose)}</select>
          <span class="field-error" id="oSize_${n}-error" role="alert"></span>
        </div>
        <div class="field">
          <label for="oQty_${n}">${orderText.qty}</label>
          <select id="oQty_${n}" data-role="qty">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((q) => `<option value="${q}">${q}</option>`).join('')}</select>
        </div>
      </div>
    </fieldset>`;

  // Carry the child's name and class over to save typing when ordering several items.
  row.querySelector('[data-role="child"]').value = prevChild;
  row.querySelector('[data-role="class"]').value = prevClass;

  const productSel = row.querySelector('[data-role="product"]');
  const colorSel = row.querySelector('[data-role="color"]');
  productSel.addEventListener('change', () => {
    const product = UNIFORM_CATALOG[productSel.value];
    colorSel.innerHTML = product ? optionList(product.colors, orderText.choose) : `<option value="">${orderText.chooseItemFirst}</option>`;
    colorSel.disabled = !product;
    updateOrderTotal();
  });
  row.querySelector('[data-role="qty"]').addEventListener('change', updateOrderTotal);

  if (orderItemsEl.children.length > 0) {
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'child-block-remove';
    removeBtn.textContent = orderText.remove;
    removeBtn.addEventListener('click', () => {
      row.remove();
      renumberOrderItems();
      updateOrderTotal();
      addOrderItemBtn?.focus();
    });
    row.appendChild(removeBtn);
  }

  orderItemsEl.appendChild(row);
  renumberOrderItems();
  updateOrderTotal();
  return row;
}

if (orderForm && orderItemsEl) {
  addOrderItem();
  addOrderItemBtn?.addEventListener('click', () => {
    const row = addOrderItem();
    row.querySelector('[data-role="product"]').focus();
  });

  orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (orderSubmitting) return;
    orderSubmitting = true;

    const honeypot = orderForm.company ? orderForm.company.value.trim() : '';
    const elapsedSeconds = (Date.now() - formLoadedAt) / 1000;
    if (honeypot || elapsedSeconds < MIN_SUBMIT_SECONDS) {
      orderStatusEl.textContent = orderText.success;
      orderStatusEl.className = 'form-status success';
      orderSubmitting = false;
      return;
    }

    const checks = [
      { input: orderForm.orderParentName, run: () => validateRequiredText(orderForm.orderParentName, { min: 2, max: 100 }) },
      { input: orderForm.orderPhone, run: () => validatePhoneField(orderForm.orderPhone, true) },
    ];
    if (orderForm.orderEmail.value.trim()) {
      checks.push({ input: orderForm.orderEmail, run: () => validateEmailField(orderForm.orderEmail) });
    } else {
      setFieldError(orderForm.orderEmail, '');
    }
    const rows = [...orderItemsEl.querySelectorAll('.order-item')];
    rows.forEach((row) => {
      const child = row.querySelector('[data-role="child"]');
      const cls = row.querySelector('[data-role="class"]');
      checks.push({ input: child, run: () => validateRequiredText(child, { min: 2, max: 100 }) });
      checks.push({ input: cls, run: () => validateRequiredText(cls, { min: 1, max: 40 }) });
      ['product', 'color', 'size'].forEach((role) => {
        const sel = row.querySelector(`[data-role="${role}"]`);
        checks.push({ input: sel, run: () => validateSelectField(sel) });
      });
    });
    checks.push({ input: orderForm.orderNotes, run: () => validateTextareaField(orderForm.orderNotes, { max: 1000 }) });

    if (!runFormValidation(checks, orderStatusEl)) {
      orderSubmitting = false;
      return;
    }

    let total = 0;
    const lines = rows.map((row, i) => {
      const get = (role) => row.querySelector(`[data-role="${role}"]`).value;
      const product = UNIFORM_CATALOG[get('product')];
      const qty = parseInt(get('qty'), 10);
      total += product.price * qty;
      return `${i + 1}. ${qty} x ${product.label}, ${get('color')}, ${orderText.size.toLowerCase()} ${get('size')} (${get('child')}, ${get('class')}) = ${formatFcfa(product.price * qty)}`;
    });

    const parentName = orderForm.orderParentName.value.trim();
    const payload = {
      _subject: isFrench ? `Commande d'uniforme : ${parentName}` : `Uniform order: ${parentName}`,
      form: 'Uniform order',
      language: isFrench ? 'French' : 'English',
      name: parentName,
      phone: orderForm.orderPhone.value.trim(),
      email: orderForm.orderEmail.value.trim() || null,
      order: lines.join('\n'),
      total: formatFcfa(total),
      notes: orderForm.orderNotes.value.trim() || null,
    };
    if (payload.email) payload._replyto = payload.email;

    orderSubmitBtn.disabled = true;
    orderSubmitBtn.textContent = orderText.sending;
    orderStatusEl.textContent = '';
    orderStatusEl.className = 'form-status';

    try {
      const response = await fetch(UNIFORM_ORDER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Submission failed.');
      orderForm.reset();
      orderItemsEl.innerHTML = '';
      addOrderItem();
      orderStatusEl.textContent = orderText.success;
      orderStatusEl.classList.add('success');
    } catch (err) {
      orderStatusEl.textContent = orderText.error;
      orderStatusEl.classList.add('error');
    } finally {
      orderSubmitBtn.disabled = false;
      orderSubmitBtn.textContent = orderText.submit;
      orderSubmitting = false;
    }
  });
}

/* ---------- After School clubs registration ---------- */
// Registrations go to the same Formspree inbox as the contact form, with a clear subject line.
const CLUB_FORM_ENDPOINT = CONTACT_FORM_ENDPOINT;
// Google Apps Script web app that adds each child to the clubs spreadsheet.
// Code and setup: clubs-sheet-setup.md. Leave empty to send by email only.
const CLUB_SHEET_ENDPOINT = '';
// [value sent to the school, French label]
const CLUBS = [
  ['Theatre', 'Théâtre'], ['Public Speaking', 'Prise de parole'], ['Swimming', 'Natation'],
  ["Kids' Entrepreneurs", 'Jeunes entrepreneurs'], ['African Music', 'Musique africaine'],
  ['Debate', 'Débat'], ['Reading Club', 'Club de lecture'], ['Henna Design', 'Henné'],
  ['Beading', 'Perlage'], ['Baking', 'Pâtisserie'], ['Chess', 'Échecs'],
  ['Contemporary Dance', 'Danse contemporaine'], ['Robotics', 'Robotique'],
  ['Crochet', 'Crochet'], ['Pottery', 'Poterie'],
];
const clubForm = document.getElementById('clubForm');
const clubChildrenEl = document.getElementById('clubChildren');
const tr = (en, fr) => (isFrench ? fr : en);
let clubChildCount = 0;
let clubSubmitting = false;

function clubChoices(block) {
  return [1, 2, 3].map((i) => block.querySelector(`[data-role="choice${i}"]`).value).filter(Boolean);
}

function validateTicked(input) {
  setFieldError(input, input.checked ? '' : tr('Please tick this box to continue.', 'Veuillez cocher cette case pour continuer.'));
  return input.checked;
}

function addClubChild() {
  clubChildCount += 1;
  const n = clubChildCount;
  const choose = tr('Choose', 'Choisir');
  const clubOptions = CLUBS.map(([en, fr]) => `<option value="${en}">${tr(en, fr)}</option>`).join('');
  const wrap = (role, label, control, full) => `
        <div class="field${full ? ' full' : ''}" data-field="${role}">
          <label for="c_${role}_${n}">${label}</label>
          ${control(`id="c_${role}_${n}" data-role="${role}" aria-describedby="c_${role}_${n}-error"`)}
          <span class="field-error" id="c_${role}_${n}-error" role="alert"></span>
        </div>`;
  const text = (max) => (a) => `<input type="text" ${a} maxlength="${max}" autocomplete="off" />`;
  const pick = (first, opts) => (a) => `<select ${a}><option value="">${first}</option>${opts}</select>`;
  const none = tr('No other choice', 'Pas d\'autre choix');
  const block = document.createElement('div');
  block.className = 'child-block';
  block.innerHTML = `
    <fieldset>
      <legend class="child-block-label"></legend>
      <div class="form-grid">
        ${wrap('name', tr("Child's full name", "Nom et prénom de l'enfant"), text(100))}
        ${wrap('age', tr('Age', 'Âge'), (a) => `<input type="number" ${a} min="2" max="18" inputmode="numeric" />`)}
        ${wrap('student', tr('BrightSteps student?', 'Élève à BrightSteps ?'), pick(choose, `<option value="Yes">${tr('Yes', 'Oui')}</option><option value="No">${tr('No, another school', 'Non, une autre école')}</option>`))}
        ${wrap('grade', tr('Grade or class', 'Classe'), text(40))}
        ${wrap('school', tr('Current school', 'École actuelle'), text(100), true)}
        ${wrap('choice1', tr('First choice', 'Premier choix'), pick(choose, clubOptions))}
        ${wrap('choice2', tr('Second choice, optional', 'Deuxième choix, facultatif'), pick(none, clubOptions))}
        ${wrap('choice3', tr('Third choice, optional', 'Troisième choix, facultatif'), pick(none, clubOptions))}
        ${wrap('count', tr('How many clubs would you like?', 'Combien de clubs souhaitez-vous ?'), (a) => `<select ${a}><option value="1">1</option><option value="2">2</option><option value="3">3</option></select>`)}
        ${wrap('swim', tr('Swimming only: can your child swim?', 'Natation uniquement : votre enfant sait-il nager ?'), pick(choose, `<option value="Not at all">${tr('Not at all', 'Pas du tout')}</option><option value="A little">${tr('A little', 'Un peu')}</option><option value="Yes, well">${tr('Yes, well', 'Oui, bien')}</option>`), true)}
        ${wrap('swimOk', tr('I allow my child to take part in supervised swimming sessions.', "J'autorise mon enfant à participer aux séances de natation encadrées."), (a) => `<input type="checkbox" ${a} />`, true)}
        ${wrap('hennaOk', tr('I allow henna to be applied to my child\'s skin during the club.', "J'autorise l'application de henné sur la peau de mon enfant pendant le club."), (a) => `<input type="checkbox" ${a} />`, true)}
        ${wrap('medical', tr('Allergies or medical needs. Write "None" if none', 'Allergies ou besoins médicaux. Écrivez « Aucun » si rien'), text(500), true)}
      </div>
    </fieldset>`;
  const schoolField = block.querySelector('[data-field="school"]');
  schoolField.hidden = true;
  block.querySelector('[data-role="student"]').addEventListener('change', (e) => {
    schoolField.hidden = e.target.value !== 'No';
  });
  const showClubQuestions = () => {
    const chosen = clubChoices(block);
    block.querySelector('[data-field="swim"]').hidden = !chosen.includes('Swimming');
    block.querySelector('[data-field="swimOk"]').hidden = !chosen.includes('Swimming');
    block.querySelector('[data-field="hennaOk"]').hidden = !chosen.includes('Henna Design');
  };
  block.querySelectorAll('[data-role^="choice"]').forEach((el) => el.addEventListener('change', showClubQuestions));
  showClubQuestions();
  if (clubChildrenEl.children.length) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'child-block-remove';
    remove.textContent = tr('Remove', 'Supprimer');
    remove.addEventListener('click', () => {
      block.remove();
      renumberClubChildren();
      document.getElementById('addClubChild').focus();
    });
    block.appendChild(remove);
  }
  clubChildrenEl.appendChild(block);
  renumberClubChildren();
  return block;
}

function renumberClubChildren() {
  clubChildrenEl.querySelectorAll('.child-block').forEach((block, i) => {
    block.querySelector('.child-block-label').textContent = `${tr('Child', 'Enfant')} ${i + 1}`;
  });
}

function validateClubChoices(block) {
  const picks = [1, 2, 3].map((i) => block.querySelector(`[data-role="choice${i}"]`));
  const count = block.querySelector('[data-role="count"]');
  const seen = new Set();
  const checks = picks.map((input, i) => ({
    input,
    run: () => {
      let message = '';
      if (i === 0) seen.clear();
      if (i === 0 && !input.value) message = validationText.select;
      else if (input.value && seen.has(input.value)) message = tr('Please choose a different club.', 'Veuillez choisir un autre club.');
      if (input.value) seen.add(input.value);
      setFieldError(input, message);
      return !message;
    },
  }));
  checks.push({
    input: count,
    run: () => {
      const chosen = new Set(picks.map((p) => p.value).filter(Boolean)).size;
      const message = chosen && Number(count.value) > chosen
        ? tr('Please choose at least this many clubs above.', 'Veuillez choisir au moins ce nombre de clubs ci-dessus.') : '';
      setFieldError(count, message);
      return !message;
    },
  });
  return checks;
}

if (clubForm && clubChildrenEl) {
  const statusBox = document.getElementById('clubFormStatus');
  const submit = document.getElementById('clubSubmitBtn');
  const submitLabel = submit.textContent;
  // After sending, the form is replaced by a clear thank you message.
  const thanks = document.createElement('div');
  thanks.className = 'enroll-wrap club-thanks';
  thanks.tabIndex = -1;
  thanks.setAttribute('role', 'status');
  thanks.hidden = true;
  clubForm.after(thanks);
  const intro = [...clubForm.parentElement.children].filter((el) => el !== clubForm && el !== thanks);
  const showThanks = (parentName, childNames) => {
    thanks.innerHTML = `
      <span class="club-thanks-mark" aria-hidden="true">✓</span>
      <h2></h2>
      <p class="club-thanks-lead"></p>
      <h3>${tr('What happens next', 'Et maintenant ?')}</h3>
      <ol>
        <li>${tr('We will contact you by phone, WhatsApp or email to confirm the club, the day and the fee.', 'Nous vous contacterons par téléphone, WhatsApp ou e-mail pour confirmer le club, le jour et le montant.')}</li>
        <li>${tr('Please wait for our confirmation before you pay.', 'Merci d\'attendre notre confirmation avant de payer.')}</li>
        <li>${tr('Clubs resume Monday, January 11.', 'Les clubs reprennent le lundi 11 janvier.')}</li>
      </ol>
      <p>${tr('Questions?', 'Des questions ?')} <a href="mailto:clubs@bischoolci.org">clubs@bischoolci.org</a>, WhatsApp <a href="https://wa.me/2250710110133">07 10 11 01 33</a></p>
      <div class="club-thanks-actions">
        <a class="btn btn-primary" href="${isFrench ? 'index-fr.html' : 'index.html'}">${tr('Discover our school', 'Découvrir notre école')}</a>
        <button type="button" class="btn btn-ghost">${tr('Send another registration', 'Envoyer une autre inscription')}</button>
      </div>`;
    // Names are typed by the visitor, so they are added as plain text only.
    thanks.querySelector('h2').textContent = parentName
      ? tr(`Thank you, ${parentName}!`, `Merci, ${parentName} !`) : tr('Thank you!', 'Merci !');
    const names = childNames.join(', ');
    thanks.querySelector('.club-thanks-lead').textContent = names
      ? tr(`We have received the registration for ${names}. Thank you for choosing BrightSteps Clubs.`, `Nous avons bien reçu l'inscription de ${names}. Merci d'avoir choisi les clubs BrightSteps.`)
      : tr('We have received your registration.', 'Nous avons bien reçu votre inscription.');
    thanks.querySelector('button').addEventListener('click', () => {
      thanks.hidden = true;
      clubForm.hidden = false;
      intro.forEach((el) => { el.hidden = false; });
      statusBox.textContent = '';
      statusBox.className = 'form-status';
      clubForm.elements.clubParentName.focus();
    });
    clubForm.hidden = true;
    intro.forEach((el) => { el.hidden = true; });
    thanks.hidden = false;
    thanks.focus({ preventScroll: true });
    thanks.scrollIntoView({ block: 'start' });
  };
  addClubChild();
  document.getElementById('addClubChild').addEventListener('click', () => {
    addClubChild().querySelector('[data-role="name"]').focus();
  });

  clubForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (clubSubmitting) return;
    const f = clubForm.elements;
    if (f.company.value.trim() || (Date.now() - formLoadedAt) / 1000 < MIN_SUBMIT_SECONDS) {
      showThanks('', []);
      return;
    }

    const blocks = [...clubChildrenEl.querySelectorAll('.child-block')];
    const checks = [
      { input: f.clubParentName, run: () => validateRequiredText(f.clubParentName) },
      { input: f.clubPhone, run: () => validatePhoneField(f.clubPhone, true) },
      { input: f.clubEmail, run: () => validateEmailField(f.clubEmail) },
    ];
    blocks.forEach((block) => {
      const get = (role) => block.querySelector(`[data-role="${role}"]`);
      checks.push(
        { input: get('name'), run: () => validateRequiredText(get('name')) },
        {
          input: get('age'),
          run: () => {
            const age = Number(get('age').value);
            const ok = Number.isInteger(age) && age >= 2 && age <= 18;
            setFieldError(get('age'), ok ? '' : tr('Please enter an age from 2 to 18.', 'Veuillez saisir un âge de 2 à 18 ans.'));
            return ok;
          },
        },
        { input: get('student'), run: () => validateSelectField(get('student')) },
        { input: get('grade'), run: () => validateRequiredText(get('grade'), { min: 1, max: 40 }) },
      );
      if (get('student').value === 'No') checks.push({ input: get('school'), run: () => validateRequiredText(get('school')) });
      checks.push(...validateClubChoices(block));
      const chosen = clubChoices(block);
      if (chosen.includes('Swimming')) {
        checks.push(
          { input: get('swim'), run: () => validateSelectField(get('swim')) },
          { input: get('swimOk'), run: () => validateTicked(get('swimOk')) },
        );
      }
      if (chosen.includes('Henna Design')) checks.push({ input: get('hennaOk'), run: () => validateTicked(get('hennaOk')) });
      checks.push({ input: get('medical'), run: () => validateRequiredText(get('medical'), { max: 500 }) });
    });
    checks.push(
      { input: f.clubEmergencyName, run: () => validateRequiredText(f.clubEmergencyName) },
      { input: f.clubEmergencyPhone, run: () => validatePhoneField(f.clubEmergencyPhone, true) },
      { input: f.clubPickup, run: () => validateTextareaField(f.clubPickup, { max: 500, required: true }) },
      { input: f.clubPhotos, run: () => validateSelectField(f.clubPhotos) },
      { input: f.clubPayment, run: () => validateSelectField(f.clubPayment) },
      { input: f.clubAgree, run: () => validateTicked(f.clubAgree) },
    );
    if (!runFormValidation(checks, statusBox)) return;

    const parent = f.clubParentName.value;
    const payload = {
      _subject: `Club registration: ${parent}`,
      _replyto: f.clubEmail.value,
      form: 'After School clubs',
      language: isFrench ? 'French' : 'English',
      parent_name: parent,
      phone: f.clubPhone.value,
      email: f.clubEmail.value,
      neighborhood: f.clubArea.value.trim() || null,
    };
    const children = [];
    blocks.forEach((block, i) => {
      const val = (role) => block.querySelector(`[data-role="${role}"]`).value.trim();
      const chosen = clubChoices(block);
      const swims = chosen.includes('Swimming');
      const henna = chosen.includes('Henna Design');
      children.push({
        name: val('name'),
        age: val('age'),
        grade: val('grade'),
        student: val('student'),
        school: val('student') === 'No' ? val('school') : 'BrightSteps',
        count: val('count'),
        choice1: val('choice1'),
        choice2: val('choice2'),
        choice3: val('choice3'),
        medical: val('medical'),
        swim: swims ? val('swim') : '',
        swimConsent: swims ? 'Yes' : '',
        hennaConsent: henna ? 'Yes' : '',
      });
      const key = `child_${i + 1}`;
      payload[`${key}_name`] = val('name');
      payload[`${key}_age`] = val('age');
      payload[`${key}_brightsteps_student`] = val('student');
      payload[`${key}_grade`] = val('grade');
      if (val('student') === 'No') payload[`${key}_current_school`] = val('school');
      payload[`${key}_clubs_wanted`] = val('count');
      payload[`${key}_choices`] = chosen.map((c, j) => `${j + 1}. ${c}`).join('\n');
      if (swims) payload[`${key}_swimming`] = `Can swim: ${val('swim')}. Parent consent: yes`;
      if (henna) payload[`${key}_henna`] = 'Parent consent: yes';
      payload[`${key}_allergies_medical`] = val('medical');
    });
    Object.assign(payload, {
      emergency_contact: `${f.clubEmergencyName.value}, ${f.clubEmergencyPhone.value}`,
      authorized_pickup: f.clubPickup.value,
      photo_permission: f.clubPhotos.value,
      payment_method: f.clubPayment.value,
      heard_about_us: f.clubHeard.value || null,
      notes: f.clubNotes.value.trim() || null,
    });

    clubSubmitting = true;
    submit.disabled = true;
    submit.textContent = tr('Sending...', 'Envoi en cours...');
    try {
      // Spreadsheet first, so the email can say whether the row was saved.
      let inSheet = false;
      if (CLUB_SHEET_ENDPOINT) {
        try {
          const saved = await fetch(CLUB_SHEET_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              language: payload.language,
              parent,
              phone: payload.phone,
              email: payload.email,
              neighborhood: payload.neighborhood,
              emergency: payload.emergency_contact,
              pickup: payload.authorized_pickup,
              photos: payload.photo_permission,
              payment: payload.payment_method,
              heard: payload.heard_about_us,
              notes: payload.notes,
              children,
            }),
          });
          inSheet = (await saved.json()).ok === true;
        } catch (err) {
          inSheet = false;
        }
        payload.spreadsheet = inSheet ? 'Saved' : 'NOT SAVED: please add this registration by hand';
      }
      let emailed = false;
      try {
        const response = await fetch(CLUB_FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        emailed = response.ok;
      } catch (err) {
        emailed = false;
      }
      if (!inSheet && !emailed) throw new Error('Submission failed.');
      clubForm.reset();
      clubChildrenEl.innerHTML = '';
      addClubChild();
      showThanks(parent.trim(), children.map((child) => child.name));
    } catch (err) {
      statusBox.textContent = tr(
        'Something went wrong. Please try again, or reach us directly on WhatsApp.',
        "Une erreur s'est produite. Veuillez réessayer, ou contactez-nous directement sur WhatsApp.",
      );
      statusBox.className = 'form-status error';
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
      clubSubmitting = false;
    }
  });
}
