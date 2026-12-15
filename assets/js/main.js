/* GLASSHAVEN — motion and interaction */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var docEl = document.documentElement;
  var body = document.body;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.Lenis !== 'undefined';

  /* ---------- wordmark fit ---------- */
  var wordmarkText = document.getElementById('wordmark-text');
  function fitWordmark() {
    if (!wordmarkText) return;
    var target = window.innerWidth * 0.95;
    wordmarkText.style.fontSize = '100px';
    var measured = wordmarkText.getBoundingClientRect().width;
    if (!measured) return;
    wordmarkText.style.fontSize = (100 * target / measured).toFixed(2) + 'px';
  }
  fitWordmark();
  window.addEventListener('resize', fitWordmark, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitWordmark(); });
  }

  /* ---------- nav ---------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function closeMenu() {
    if (!navLinks.classList.contains('is-open')) return;
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    body.classList.remove('menu-open');
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      body.classList.toggle('menu-open', open);
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- dialogs ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var credits = document.getElementById('credits');

  document.querySelectorAll('[data-lightbox]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      lightboxImg.src = btn.getAttribute('data-lightbox');
      lightboxImg.alt = btn.querySelector('img') ? btn.querySelector('img').alt : '';
      lightboxCaption.textContent = btn.getAttribute('data-caption') || '';
      if (typeof lightbox.showModal === 'function') lightbox.showModal();
    });
  });
  var contactCredit = document.getElementById('contact-credit');
  if (contactCredit) {
    contactCredit.addEventListener('click', function () {
      if (typeof credits.showModal === 'function') credits.showModal();
    });
  }
  var creditBtn = document.getElementById('credit-info');
  if (creditBtn) {
    creditBtn.addEventListener('click', function () {
      if (typeof credits.showModal === 'function') credits.showModal();
    });
  }
  document.querySelectorAll('dialog').forEach(function (dlg) {
    dlg.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', function () { dlg.close(); });
    });
    dlg.addEventListener('click', function (e) {
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  });

  /* ---------- reveal fallback (never leave content hidden) ---------- */
  function revealAll() {
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('[data-clip]').forEach(function (el) {
      el.style.clipPath = 'none';
    });
    document.querySelectorAll('.wi').forEach(function (el) {
      el.style.transform = 'none';
    });
  }

  /* ---------- intro ---------- */
  var intro = document.getElementById('intro');
  var introWord = intro ? intro.querySelector('.intro-word') : null;
  var introFill = document.getElementById('intro-bar-fill');

  function finishIntro() {
    body.classList.remove('is-loading');
    docEl.classList.add('is-ready');
    if (intro) intro.setAttribute('aria-hidden', 'true');
  }

  /* ---------- no-GSAP or reduced-motion path ---------- */
  if (reduce || !hasGsap) {
    finishIntro();
    revealAll();
    var heroImg = document.querySelector('.hero-media img');
    if (heroImg) heroImg.style.transform = 'none';
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var bar = document.getElementById('progress-bar');
      if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
      header.classList.toggle('is-scrolled', window.scrollY > 60);
    }, { passive: true });
    return;
  }

  /* ---------- GSAP + Lenis ---------- */
  gsap.registerPlugin(ScrollTrigger);

  var lenis = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 1,
    smoothWheel: true,
    syncTouch: false
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* anchor navigation */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0, duration: 1.25 });
      history.replaceState(null, '', id);
    });
  });

  /* header state + progress */
  var progressBar = document.getElementById('progress-bar');
  lenis.on('scroll', function (e) {
    var y = e.scroll;
    header.classList.toggle('is-scrolled', y > 60);
    var max = e.limit;
    if (progressBar) progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  });

  /* ---------- split headings ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var lines = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = lines.map(function (line) {
      return line.trim().split(/\s+/).filter(Boolean).map(function (w) {
        return '<span class="w"><span class="wi">' + w + '</span></span>';
      }).join(' ');
    }).join('<br>');
  });

  gsap.set('[data-reveal]', { y: 26, opacity: 0 });

  /* ---------- hero ---------- */
  var heroTl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
  heroTl
    .fromTo('.hero-media img', { scale: 1.14 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)
    .fromTo('.wordmark-inner', { yPercent: 112 }, { yPercent: 0, duration: 1.35 }, 0.05)
    .fromTo('.nav-links a', { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.055 }, 0.35)
    .fromTo('.hero-tag', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, 0.6)
    .fromTo('.hero-place', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.75)
    .fromTo('.hero-cue', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.1);

  var introTl = gsap.timeline({
    onComplete: function () {
      finishIntro();
      heroTl.play();
      ScrollTrigger.refresh();
    }
  });
  if (introWord) {
    introTl
      .to(introWord, { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0)
      .to(introFill, { width: '100%', duration: 0.85, ease: 'power2.inOut' }, 0.05)
      .to(intro, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 0.95);
  } else {
    introTl.to({}, { duration: 0.01 });
  }

  /* hero scroll parallax */
  gsap.fromTo('.hero-media img',
    { yPercent: 0, scale: 1 },
    {
      yPercent: 12, scale: 1.06, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });
  gsap.fromTo('.wordmark',
    { yPercent: 0, opacity: 1 },
    {
      yPercent: -22, opacity: 0.12, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '75% top', scrub: true }
    });
  gsap.fromTo('.hero-foot',
    { yPercent: 0, opacity: 1 },
    {
      yPercent: -40, opacity: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true }
    });

  /* ---------- headings ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    gsap.fromTo(el.querySelectorAll('.wi'),
      { yPercent: 108 },
      {
        yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.055,
        scrollTrigger: { trigger: el, start: 'top 82%', once: true }
      });
  });

  /* ---------- generic reveals ---------- */
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: function (batch) {
      gsap.to(batch, { y: 0, opacity: 1, duration: 0.95, ease: 'power3.out', stagger: 0.08, overwrite: true });
    },
    once: true
  });

  /* ---------- clipped figures ---------- */
  document.querySelectorAll('[data-clip]').forEach(function (fig) {
    var img = fig.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 85%', once: true } });
    tl.fromTo(fig, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.25, ease: 'expo.out' }, 0);
    if (img) tl.fromTo(img, { scale: 1.16 }, { scale: 1, duration: 1.7, ease: 'expo.out' }, 0);
  });

  /* ---------- services ---------- */
  document.querySelectorAll('[data-service]').forEach(function (card) {
    var media = card.querySelector('.service-media');
    var img = card.querySelector('img');
    var parts = card.querySelectorAll('.service-num, .service-name, .service-desc');
    var tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 84%', once: true } });
    if (media) tl.fromTo(media, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out' }, 0);
    if (img) tl.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
    tl.fromTo(parts, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, ease: 'power3.out' }, 0.28);
  });

  /* ---------- house plan ---------- */
  var planRows = gsap.utils.toArray('.plan-row');
  planRows.forEach(function (row, i) {
    var line = row.querySelector('.plan-line');
    var label = row.querySelector('.plan-label');
    var value = row.querySelector('.plan-value');
    var trigger = { trigger: row, start: 'top 90%', once: true };
    if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'expo.out', delay: i * 0.05, scrollTrigger: trigger });
    gsap.fromTo([label, value], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: i * 0.05, ease: 'power3.out', scrollTrigger: trigger });
    if (value && value.dataset.value) {
      var target = parseFloat(value.dataset.value);
      var decimals = (String(target).split('.')[1] || '').length;
      var obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 1.5, ease: 'power2.out', delay: i * 0.05,
        scrollTrigger: trigger,
        onUpdate: function () {
          value.innerHTML = obj.v.toFixed(decimals) + ' m<sup>2</sup>';
        },
        onComplete: function () {
          value.innerHTML = target.toFixed(decimals) + ' m<sup>2</sup>';
        }
      });
    }
  });

  /* ---------- gallery ---------- */
  document.querySelectorAll('.gal-item').forEach(function (item) {
    var img = item.querySelector('img');
    var tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 88%', once: true } });
    tl.fromTo(item, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.out' }, 0);
    if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.7, ease: 'expo.out' }, 0);
  });

  /* subtle parallax on gallery media */
  document.querySelectorAll('.gal-item img, .property-media img').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -3 }, {
      yPercent: 3, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- active nav ---------- */
  var sections = ['home', 'about', 'properties', 'services', 'gallery', 'contacts'];
  sections.forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: function (self) {
        var link = document.querySelector('.nav-links a[href="#' + id + '"]');
        if (link) link.classList.toggle('is-active', self.isActive);
      }
    });
  });

  /* ---------- refresh ---------- */
  window.addEventListener('load', function () {
    fitWordmark();
    ScrollTrigger.refresh();
  });
})();
