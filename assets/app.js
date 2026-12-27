(function () {
  'use strict';

  var button = document.getElementById('run-check');
  var statusEl = document.getElementById('readout-status');
  var passedEl = document.getElementById('readout-passed');
  var costEl = document.getElementById('readout-cost');
  var clockEl = document.getElementById('readout-time');
  var cards = document.querySelectorAll('.cards .card');

  if (!button || !statusEl || !passedEl || !costEl || !clockEl) {
    return;
  }

  var active = false;

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function paintClock() {
    var now = new Date();
    clockEl.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
  }

  function runChecks() {
    var started = performance.now();
    var passed = 0;

    var heading = document.getElementById('page-title');
    if (heading && heading.textContent.indexOf('云电脑实测') !== -1 && heading.textContent.indexOf('Windows') !== -1) {
      passed += 1;
    }

    if (cards.length === 3) {
      passed += 1;
    }

    var styled = false;
    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i += 1) {
      var href = sheets[i].href || '';
      if (href.indexOf('assets/style.css') !== -1) {
        styled = true;
        break;
      }
    }
    if (!styled && window.getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)') {
      styled = true;
    }
    if (styled) {
      passed += 1;
    }

    var elapsed = performance.now() - started;
    return { passed: passed, cost: Math.max(0.1, elapsed) };
  }

  function enterDoneState() {
    var result = runChecks();
    active = true;

    button.textContent = '复位到待机';
    button.setAttribute('data-state', 'done');
    button.setAttribute('aria-pressed', 'true');

    statusEl.textContent = result.passed === 3 ? '自检完成' : '部分通过';
    statusEl.setAttribute('data-tone', 'live');
    passedEl.textContent = result.passed + ' / 3';
    passedEl.setAttribute('data-tone', 'live');
    costEl.textContent = result.cost.toFixed(1) + ' ms';
    costEl.setAttribute('data-tone', 'live');

    for (var i = 0; i < cards.length; i += 1) {
      if (i < result.passed) {
        cards[i].classList.add('is-checked');
      } else {
        cards[i].classList.remove('is-checked');
      }
    }
  }

  function enterIdleState() {
    active = false;

    button.textContent = '开始一次自检';
    button.setAttribute('data-state', 'idle');
    button.setAttribute('aria-pressed', 'false');

    statusEl.textContent = '待机';
    passedEl.textContent = '0 / 3';
    costEl.textContent = '—';

    [statusEl, passedEl, costEl].forEach(function (node) {
      node.removeAttribute('data-tone');
    });

    for (var i = 0; i < cards.length; i += 1) {
      cards[i].classList.remove('is-checked');
    }
  }

  button.addEventListener('click', function () {
    if (active) {
      enterIdleState();
    } else {
      enterDoneState();
    }
  });

  paintClock();
  window.setInterval(paintClock, 1000);
})();