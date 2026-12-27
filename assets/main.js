(function () {
  'use strict';

  var header = document.querySelector('.topbar');
  var links = document.querySelectorAll('a[href^="#"]');

  /* ---- smooth in-page navigation with sticky header offset ---- */
  Array.prototype.forEach.call(links, function (link) {
    link.addEventListener('click', function (event) {
      var hash = link.getAttribute('href');
      if (!hash || hash.length < 2) { return; }

      var target = document.querySelector(hash);
      if (!target) { return; }

      event.preventDefault();
      var offset = (header ? header.offsetHeight : 0) + 16;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.scrollTo({ top: Math.max(top, 0), behavior: reduced ? 'auto' : 'smooth' });

      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', hash);
      }
    });
  });

  /* ---- pointer spotlight on product cards ---- */
  var cards = document.querySelectorAll('.card');

  Array.prototype.forEach.call(cards, function (card) {
    card.addEventListener('pointermove', function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (event.clientY - rect.top) + 'px');
    });
  });
})();
