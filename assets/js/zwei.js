/* ZWEI · GARAGE — shared behaviour for every page. No dependencies. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  doc.classList.add('js');

  /* ---------- mobile menu ---------- */
  var head = document.querySelector('header.site');
  var menuBtn = head && head.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = head.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
    head.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () { head.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- rev counter: scroll progress ---------- */
  var tacho = document.querySelector('.tacho');
  if (tacho) {
    var ticking = false;
    var setP = function () {
      var max = doc.scrollHeight - innerHeight;
      tacho.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      ticking = false;
    };
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(setP); } }, { passive: true });
    addEventListener('resize', setP);
    setP();
  }

  /* ---------- reveal on scroll ---------- */
  function revealAll(root) {
    var els = (root || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window) || reduced) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  window.zweiReveal = revealAll;
  revealAll();

  /* ---------- section strip scrollspy ---------- */
  var spyLinks = [].slice.call(document.querySelectorAll('.subnav a[href^="#"]'));
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    spyLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var current = null;
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (current) current.classList.remove('on');
          current = byId[e.target.id];
          if (current) {
            current.classList.add('on');
            var strip = current.parentNode;
            strip.scrollTo({ left: current.offsetLeft - strip.clientWidth / 2 + current.clientWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
          }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- gallery: missing photos become labelled empty slots ---------- */
  document.querySelectorAll('.gallery img').forEach(function (img) {
    var mark = function () { var f = img.closest('figure'); if (f) f.classList.add('empty'); };
    img.addEventListener('error', mark);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) mark();
  });

  /* ---------- video tiles: load a preview frame only when near the viewport ---------- */
  var lazyVids = document.querySelectorAll('video[data-src]');
  var loadVid = function (v) { v.src = v.getAttribute('data-src') + '#t=0.6'; v.removeAttribute('data-src'); };
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { loadVid(e.target); vio.unobserve(e.target); } });
    }, { rootMargin: '300px' });
    lazyVids.forEach(function (v) { vio.observe(v); });
  } else { lazyVids.forEach(loadVid); }

  /* ---------- lightbox ---------- */
  var items = [].slice.call(document.querySelectorAll('.gallery .ph'));
  if (items.length) {
    var ICON = {
      prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 4l-8 8 8 8"/></svg>',
      next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 4l8 8-8 8"/></svg>',
      close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4l16 16M20 4L4 20"/></svg>'
    };
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML =
      '<div class="lb-top"><span class="lb-count"></span><span class="acts"><a class="lb-orig" target="_blank" rel="noopener">Original ↗</a>' +
      '<button class="lb-close" aria-label="Close">' + ICON.close + '</button></span></div>' +
      '<div class="lb-stage"><span class="spin"></span>' +
      '<button class="lb-btn lb-prev" aria-label="Previous">' + ICON.prev + '</button>' +
      '<button class="lb-btn lb-next" aria-label="Next">' + ICON.next + '</button></div>' +
      '<div class="lb-cap" aria-live="polite"></div>';
    document.body.appendChild(lb);
    var stage = lb.querySelector('.lb-stage'), cap = lb.querySelector('.lb-cap'),
        count = lb.querySelector('.lb-count'), orig = lb.querySelector('.lb-orig');
    var idx = 0, lastFocus = null, media = null;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    var groupOf = function (el) { return el.closest('[data-group]') ? el.closest('[data-group]').getAttribute('data-group') : 'all'; };

    var show = function (i) {
      var group = groupOf(items[idx]);
      var list = items.filter(function (it) { return groupOf(it) === group; });
      var pos = list.indexOf(items[i]);
      idx = i;
      var it = items[i];
      var src = it.getAttribute('href') || it.getAttribute('data-full');
      var isVid = it.classList.contains('vid');
      if (media) { if (media.pause) media.pause(); media.remove(); }
      lb.classList.add('loading');
      if (isVid) {
        media = document.createElement('video');
        media.controls = true; media.autoplay = true; media.playsInline = true;
        media.addEventListener('loadeddata', function () { lb.classList.remove('loading'); });
      } else {
        media = document.createElement('img');
        media.alt = (it.querySelector('img') || {}).alt || '';
        media.addEventListener('load', function () { lb.classList.remove('loading'); });
        media.addEventListener('error', function () { lb.classList.remove('loading'); });
      }
      media.src = src;
      stage.insertBefore(media, stage.querySelector('.lb-prev'));
      var c = it.querySelector('figcaption');
      cap.textContent = c ? c.textContent : '';
      count.textContent = (isVid ? 'Clip ' : 'Bild ') + pad(pos + 1) + ' / ' + pad(list.length);
      orig.href = src;
      // warm the neighbours
      [1, -1].forEach(function (d) {
        var n = list[(pos + d + list.length) % list.length];
        if (n && !n.classList.contains('vid')) { var im = new Image(); im.src = n.getAttribute('href'); }
      });
    };
    var step = function (d) {
      var group = groupOf(items[idx]);
      var list = items.filter(function (it) { return groupOf(it) === group; });
      var pos = list.indexOf(items[idx]);
      show(items.indexOf(list[(pos + d + list.length) % list.length]));
    };
    var open = function (i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('open');
      document.body.classList.add('lb-lock');
      lb.querySelector('.lb-close').focus();
    };
    var close = function () {
      lb.classList.remove('open');
      document.body.classList.remove('lb-lock');
      if (media) { if (media.pause) media.pause(); media.remove(); media = null; }
      if (lastFocus) lastFocus.focus();
    };
    items.forEach(function (it, i) {
      it.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // let "open in new tab" work
        e.preventDefault(); open(i);
      });
    });
    lb.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { step(1); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    stage.addEventListener('click', function (e) { if (e.target === stage) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        var f = [].slice.call(lb.querySelectorAll('button,a,video'));
        var a = f.indexOf(document.activeElement);
        if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    var tx = null;
    stage.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
      tx = null;
    });
  }

  /* ---------- Check Control: bulb test, like turning the key to position II ---------- */
  var cc = document.querySelector('.cc');
  if (cc) {
    var lamps = [].slice.call(cc.querySelectorAll('li'));
    var finish = function () { lamps.forEach(function (l) { l.classList.remove('lit'); }); cc.classList.add('done'); };
    if (reduced) { finish(); }
    else {
      lamps.forEach(function (l, i) { setTimeout(function () { l.classList.add('lit'); }, 350 + i * 110); });
      setTimeout(finish, 350 + lamps.length * 110 + 1100);
    }
    cc.addEventListener('click', function () {
      if (reduced) return;
      cc.classList.remove('done');
      lamps.forEach(function (l, i) { setTimeout(function () { l.classList.add('lit'); }, i * 90); });
      setTimeout(finish, lamps.length * 90 + 900);
    });
  }
})();
