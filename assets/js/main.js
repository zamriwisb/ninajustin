/* ninajustin.com — prototype behaviour (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var crossDocVT = 'CSSViewTransitionRule' in window;
  if (!crossDocVT) doc.classList.add('no-vt');

  /* ---------- Active nav ---------- */
  var section = document.body.getAttribute('data-nav');
  if (section) {
    document.querySelectorAll('[data-nav-link="' + section + '"]').forEach(function (a) {
      a.setAttribute('aria-current', 'page');
    });
  }

  /* ---------- Header state + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.menu-toggle__text').textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) toggle.click();
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal, .reveal-img');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Page transitions ---------- */
  function isInternal(a) {
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return false;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/.test(href)) return false;
    return a.origin === location.origin;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a');
    if (!isInternal(a)) return;
    if (crossDocVT) {
      // Morph the clicked tile image into the next page's hero image.
      var img = a.querySelector('.frame img');
      if (img && !reduced) img.style.viewTransitionName = 'hero-img';
      return;
    }
    if (reduced) return;
    e.preventDefault();
    doc.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 240);
  });
  window.addEventListener('pageshow', function () {
    doc.classList.remove('is-leaving');
    document.querySelectorAll('.frame img[style]').forEach(function (img) { img.style.viewTransitionName = ''; });
  });

  /* ---------- Cookie consent ---------- */
  var KEY = 'naj-consent';
  var banner = document.querySelector('.cookie');
  function readConsent() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (err) { return null; } }
  function saveConsent(c) {
    c.date = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (err) { /* storage blocked */ }
    closeBanner();
    document.dispatchEvent(new CustomEvent('naj:consent', { detail: c }));
  }
  function openBanner(withPrefs) {
    if (!banner) return;
    var c = readConsent() || {};
    banner.querySelector('[name="analytics"]').checked = !!c.analytics;
    banner.querySelector('[name="media"]').checked = !!c.media;
    banner.classList.toggle('show-prefs', !!withPrefs);
    banner.classList.add('is-open');
  }
  function closeBanner() { if (banner) banner.classList.remove('is-open', 'show-prefs'); }
  if (banner) {
    if (!readConsent()) setTimeout(function () { openBanner(false); }, 600);
    banner.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-cookie');
      if (!act) return;
      if (act === 'accept') saveConsent({ necessary: true, analytics: true, media: true });
      if (act === 'reject') saveConsent({ necessary: true, analytics: false, media: false });
      if (act === 'prefs') banner.classList.toggle('show-prefs');
      if (act === 'save') saveConsent({
        necessary: true,
        analytics: banner.querySelector('[name="analytics"]').checked,
        media: banner.querySelector('[name="media"]').checked
      });
    });
  }
  document.querySelectorAll('[data-cookie-open]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openBanner(true); });
  });

  /* ---------- Click-to-load embeds (YouTube, map) ---------- */
  function loadEmbed(box, clicked) {
    var src = box.getAttribute('data-embed-src');
    if (!src) {
      var note = box.querySelector('.embed__note') || document.createElement('div');
      note.className = 'embed__note';
      note.textContent = box.getAttribute('data-embed-missing') || 'Embed link to be supplied by the client.';
      box.appendChild(note);
      return;
    }
    var f = document.createElement('iframe');
    // Autoplay only when the visitor clicked play, never on page load
    f.src = clicked ? src + (src.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1' : src;
    f.title = box.getAttribute('data-embed-title') || 'Embedded media';
    f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.loading = 'lazy';
    box.innerHTML = '';
    box.appendChild(f);
  }
  document.querySelectorAll('[data-embed-src]').forEach(function (box) {
    var btn = box.querySelector('.embed__btn');
    if (btn) btn.addEventListener('click', function () { loadEmbed(box, true); });
    var c = readConsent();
    if (c && c.media && box.getAttribute('data-embed-src')) loadEmbed(box);
  });
  document.addEventListener('naj:consent', function (e) {
    if (!e.detail.media) return;
    document.querySelectorAll('[data-embed-src]').forEach(function (box) {
      if (box.getAttribute('data-embed-src') && !box.querySelector('iframe')) loadEmbed(box);
    });
  });

  /* ---------- Ideas filters ---------- */
  var filterBar = document.querySelector('.filters');
  if (filterBar) {
    var items = document.querySelectorAll('[data-type]');
    var apply = function (type) {
      filterBar.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === type));
      });
      items.forEach(function (it) {
        it.hidden = !(type === 'all' || it.getAttribute('data-type') === type);
      });
    };
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      apply(b.getAttribute('data-filter'));
      history.replaceState(null, '', b.getAttribute('data-filter') === 'all' ? location.pathname : '#' + b.getAttribute('data-filter'));
    });
    var initial = location.hash.slice(1);
    if (initial && filterBar.querySelector('[data-filter="' + initial + '"]')) apply(initial);
  }

  /* ---------- Forms (prototype: validate, then show success) ---------- */
  document.querySelectorAll('form.form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.classList.add('is-sent');
      var ok = form.querySelector('.form-success');
      if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); }
    });
  });
  // Prefill enquiry type from ?type=advisory|speaking|media|other
  var typeSelect = document.querySelector('select[name="enquiry_type"]');
  var qType = new URLSearchParams(location.search).get('type');
  if (typeSelect && qType && typeSelect.querySelector('option[value="' + qType + '"]')) typeSelect.value = qType;

  // Contact: adjust the message prompt to the enquiry type
  var prompts = {
    advisory: ['Where is the business, and where is it heading?', 'A new market, the next stage of growth, a decision you keep coming back to…'],
    speaking: ['Tell me about your event.', 'Who’s in the room, and what do you hope they’ll walk away with?'],
    media: ['What’s the story?', 'Your publication, the angle and your deadline…'],
    book: ['What would you like to know?', 'A signed copy, a book club, a question about the story…'],
    other: ['What’s on your mind?', 'A little about you and what you have in mind…']
  };
  var msgField = document.getElementById('c-msg');
  var msgLabel = document.querySelector('label[for="c-msg"]');
  var syncPrompt = function () {
    var p = typeSelect && prompts[typeSelect.value];
    if (!p || !msgField || !msgLabel) return;
    msgLabel.textContent = p[0];
    msgField.placeholder = p[1];
  };
  if (typeSelect && msgField) { typeSelect.addEventListener('change', syncPrompt); syncPrompt(); }

  document.querySelectorAll('.newsletter').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input');
      if (!input.checkValidity() || !input.value) { input.reportValidity(); return; }
      var note = f.parentNode.querySelector('.newsletter-note');
      if (note) note.textContent = 'Thank you, you are on the list. (Prototype: nothing was sent.)';
      input.value = '';
    });
  });

  /* ---------- Podcast player (prototype, no audio yet) ---------- */
  document.querySelectorAll('.player').forEach(function (p) {
    var btn = p.querySelector('.player__btn');
    var bar = p.querySelector('.player__bar i');
    var time = p.querySelector('.player__time');
    var total = parseInt(p.getAttribute('data-duration') || '2400', 10);
    var t = 0, timer = null;
    var fmt = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
    var render = function () { bar.style.width = (t / total * 100) + '%'; time.textContent = fmt(t) + ' / ' + fmt(total); };
    render();
    btn.addEventListener('click', function () {
      var playing = p.classList.toggle('is-playing');
      btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      if (playing) {
        timer = setInterval(function () { t = Math.min(total, t + 1); render(); if (t >= total) btn.click(); }, 1000);
      } else { clearInterval(timer); }
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
