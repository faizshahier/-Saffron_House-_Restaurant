/* =========================================================
   Saffron House — behaviour
   Plain JavaScript, no libraries.
   ========================================================= */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------
     1. Sticky header
     ------------------------------------------------------ */
  var header = $('#header');
  var toTop  = $('#toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-stuck', y > 40);
    toTop.hidden = y < 600;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------
     2. Mobile navigation
     ------------------------------------------------------ */
  var nav    = $('#nav');
  var toggle = $('#navToggle');

  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  $$('#nav a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeNav(); }
  });

  /* ------------------------------------------------------
     3. Menu tabs
     ------------------------------------------------------ */
  var tabs   = $$('.tab');
  var panels = $$('.panel');

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });
    panels.forEach(function (p) {
      var on = p.id === tab.dataset.panel;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });

    // Left / right arrow keys move between tabs.
    tab.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) { return; }
      e.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ------------------------------------------------------
     4. Scroll reveal
     ------------------------------------------------------ */
  var reveals = $$('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------
     5. Guest-note rotator
     ------------------------------------------------------ */
  var notes = [
    { text: 'A place that feels both deeply familiar and entirely new — every course is generous, precise, and memorable.', by: 'Mariam A. · Kabul' },
    { text: 'The kabuli pulao arrived at the table and the whole room turned to look. Worth every minute of the wait.', by: 'Yusuf R. · Herat' },
    { text: 'We came for dinner and stayed three hours. Nobody rushed us, and the tea kept coming.', by: 'Sahar N. · Mazar-i-Sharif' }
  ];

  var band     = $('.quote-band');
  var quoteEl  = $('#quoteText');
  var byEl     = $('#quoteBy');
  var dotsWrap = $('#quoteDots');
  var current  = 0;
  var timer    = null;

  function showNote(i) {
    current = (i + notes.length) % notes.length;
    band.classList.add('is-fading');

    window.setTimeout(function () {
      quoteEl.textContent = '“' + notes[current].text + '”';
      byEl.textContent = notes[current].by;
      band.classList.remove('is-fading');
      $$('button', dotsWrap).forEach(function (d, di) {
        d.classList.toggle('is-active', di === current);
        d.setAttribute('aria-selected', String(di === current));
      });
    }, 320);
  }

  function startRotation() {
    window.clearInterval(timer);
    timer = window.setInterval(function () { showNote(current + 1); }, 7000);
  }

  notes.forEach(function (note, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', 'Guest note ' + (i + 1));
    dot.setAttribute('aria-selected', String(i === 0));
    if (i === 0) { dot.classList.add('is-active'); }
    dot.addEventListener('click', function () { showNote(i); startRotation(); });
    dotsWrap.appendChild(dot);
  });

  startRotation();
  band.addEventListener('mouseenter', function () { window.clearInterval(timer); });
  band.addEventListener('mouseleave', startRotation);

  /* ------------------------------------------------------
     6. Gallery lightbox
     ------------------------------------------------------ */
  var shots      = $$('.shot');
  var lightbox   = $('#lightbox');
  var lbImg      = $('#lbImg');
  var lbCaption  = $('#lbCaption');
  var lbIndex    = 0;
  var lastFocus  = null;

  function openLightbox(i) {
    lbIndex = (i + shots.length) % shots.length;
    var shot = shots[lbIndex];
    lbImg.src = shot.dataset.src;
    lbImg.alt = $('img', shot).alt;
    lbCaption.textContent = shot.dataset.caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) { lastFocus.focus(); }
  }

  shots.forEach(function (shot, i) {
    shot.addEventListener('click', function () {
      lastFocus = shot;
      openLightbox(i);
    });
  });

  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', function () { openLightbox(lbIndex - 1); });
  $('#lbNext').addEventListener('click', function () { openLightbox(lbIndex + 1); });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) { closeLightbox(); }
  });

  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) { return; }
    if (e.key === 'Escape')     { closeLightbox(); }
    if (e.key === 'ArrowLeft')  { openLightbox(lbIndex - 1); }
    if (e.key === 'ArrowRight') { openLightbox(lbIndex + 1); }
  });

  /* ------------------------------------------------------
     7. Guest stepper
     ------------------------------------------------------ */
  var peopleInput = $('#people');
  var peopleOut   = $('#peopleOut');

  function setPeople(n) {
    var v = Math.min(20, Math.max(1, n));
    peopleInput.value = v;
    peopleOut.textContent = v;
  }

  $('#minus').addEventListener('click', function () { setPeople(Number(peopleInput.value) - 1); });
  $('#plus').addEventListener('click',  function () { setPeople(Number(peopleInput.value) + 1); });

  /* ------------------------------------------------------
     8. Order form validation
     ------------------------------------------------------ */
  var form   = $('#orderForm');
  var status = $('#formStatus');

  function setError(id, message) {
    var input = document.getElementById(id);
    var field = input.closest('.field');
    var slot  = $('[data-error-for="' + id + '"]', field);
    field.classList.toggle('has-error', Boolean(message));
    slot.textContent = message || '';
    return !message;
  }

  function validate() {
    var name  = $('#name').value.trim();
    var phone = $('#phone').value.trim();
    var dish  = $('#dish').value;

    var okName  = setError('name',  name.length >= 2 ? '' : 'Please tell us your name.');
    var okPhone = setError('phone', /^[+\d][\d\s()\-]{7,}$/.test(phone) ? '' : 'Enter a phone number we can reach you on.');
    var okDish  = setError('dish',  dish ? '' : 'Please choose a dish.');

    return okName && okPhone && okDish;
  }

  // Clear an error as soon as the guest starts fixing it.
  ['name', 'phone', 'dish'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input',  function () { setError(id, ''); });
    el.addEventListener('change', function () { setError(id, ''); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form-status';

    if (!validate()) {
      status.textContent = 'Please check the highlighted fields.';
      status.classList.add('bad');
      return;
    }

    // No back end here — the request is confirmed on the page.
    var name = $('#name').value.trim().split(' ')[0];
    status.textContent = 'Thank you, ' + name + '. We have your request and will call to confirm your time.';
    status.classList.add('ok');
    form.reset();
    setPeople(2);
  });

  /* ------------------------------------------------------
     9. Footer year
     ------------------------------------------------------ */
  $('#year').textContent = String(new Date().getFullYear());
})();
