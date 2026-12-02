// Small, dependency-free enhancements. The site works without this file.
(function () {
  var root = document.documentElement;

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private window */ } }

  // Display preferences
  [['large-text', 'eef-large-text'], ['calm', 'eef-calm']].forEach(function (pair) {
    var cls = pair[0], key = pair[1];
    var button = document.querySelector('[data-toggle="' + cls + '"]');
    if (!button) return;
    button.setAttribute('aria-pressed', String(root.classList.contains(cls)));
    button.addEventListener('click', function () {
      var on = root.classList.toggle(cls);
      button.setAttribute('aria-pressed', String(on));
      write(key, on ? '1' : '0');
    });
  });

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
    nav.addEventListener('click', function (event) { if (event.target.closest('a')) setOpen(false); });
  }

  // Copy an email address
  document.querySelectorAll('[data-copy]').forEach(function (button) {
    if (!navigator.clipboard) return;
    button.hidden = false;
    var status = document.getElementById(button.getAttribute('aria-describedby'));
    button.addEventListener('click', function () {
      navigator.clipboard.writeText(button.getAttribute('data-copy')).then(function () {
        if (status) status.textContent = 'Email address copied.';
      }, function () {
        if (status) status.textContent = 'Copy did not work. Please select the address above.';
      });
    });
  });

  // Photo slideshow. Advances slowly, never for Calm view or reduced motion,
  // and stops while a visitor hovers, focuses or presses Pause.
  document.querySelectorAll('[data-slides]').forEach(function (box) {
    var slides = box.querySelectorAll('.slide');
    var controls = box.querySelector('.slide-controls');
    if (slides.length < 2 || !controls) return;
    var track = box.querySelector('.slide-track');
    var pauseButton = controls.querySelector('[data-slide="pause"]');
    var counter = controls.querySelector('.slide-count');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    var index = 0, timer = null, paused = false, held = false;
    controls.hidden = false;

    function still() { return root.classList.contains('calm') || (reduce && reduce.matches); }
    function show(next) {
      box.classList.add('moved');
      slides[index].classList.remove('is-active');
      index = (next + slides.length) % slides.length;
      slides[index].classList.add('is-active');
      counter.textContent = (index + 1) + ' / ' + slides.length;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function update() {
      stop();
      var moving = !paused && !held && !still();
      track.setAttribute('aria-live', moving ? 'off' : 'polite');
      if (moving) timer = setInterval(function () { show(index + 1); }, 7000);
      pauseButton.hidden = still();
    }
    pauseButton.addEventListener('click', function () {
      paused = !paused;
      pauseButton.setAttribute('aria-pressed', String(paused));
      pauseButton.textContent = paused ? 'Play' : 'Pause';
      update();
    });
    controls.querySelector('[data-slide="prev"]').addEventListener('click', function () { show(index - 1); });
    controls.querySelector('[data-slide="next"]').addEventListener('click', function () { show(index + 1); });
    box.addEventListener('mouseenter', function () { held = true; update(); });
    box.addEventListener('mouseleave', function () { held = false; update(); });
    box.addEventListener('focusin', function () { held = true; update(); });
    box.addEventListener('focusout', function (event) { if (!box.contains(event.relatedTarget)) { held = false; update(); } });
    var calmButton = document.querySelector('[data-toggle="calm"]');
    if (calmButton) calmButton.addEventListener('click', update);
    if (reduce && reduce.addEventListener) reduce.addEventListener('change', update);
    update();
  });

  // Share buttons point at the page being viewed.
  document.querySelectorAll('[data-share]').forEach(function (box) {
    var url = location.href.split('#')[0];
    if (!/^https?:/.test(url)) return;
    var fb = box.querySelector('[data-share-to="facebook"]');
    var em = box.querySelector('[data-share-to="email"]');
    var copy = box.querySelector('[data-share-to="copy"]');
    var status = box.querySelector('.share-status');
    if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
    if (em) em.href = 'mailto:?subject=' + encodeURIComponent("Elle's Enchanted Forest: a playground for everyone") +
      '&body=' + encodeURIComponent('I wanted to share this with you: ' + url);
    if (copy && navigator.clipboard) {
      copy.hidden = false;
      copy.addEventListener('click', function () {
        navigator.clipboard.writeText(url).then(function () { status.textContent = 'Link copied.'; },
          function () { status.textContent = 'Copy did not work.'; });
      });
    }
  });
})();
