(function () {
  'use strict';

  var btn = document.getElementById('probeBtn');
  var out = document.getElementById('probeOut');
  if (!btn || !out) { return; }

  var running = false;
  var count = 0;
  var timer = null;

  var steps = [
    '分配云电脑：工作目录就绪',
    '写入站点：index.html / style.css / main.js',
    '浏览器预览：标题与按钮渲染正常',
    '实测通过：页面可直接访问'
  ];

  function finish() {
    running = false;
    btn.disabled = false;
    btn.textContent = '再测一次';
    btn.classList.add('is-done');
    out.textContent = '实测通过（第 ' + count + ' 次）：页面可访问，交互正常';
    out.classList.add('is-live');
  }

  btn.addEventListener('click', function () {
    if (running) { return; }
    running = true;
    count += 1;
    btn.disabled = true;
    btn.textContent = '实测中…';
    btn.classList.remove('is-done');
    out.classList.remove('is-live');
    out.textContent = '开始第 ' + count + ' 次实测…';

    var i = 0;
    function tick() {
      if (i < steps.length) {
        out.textContent = '[' + (i + 1) + '/' + steps.length + '] ' + steps[i];
        i += 1;
        timer = window.setTimeout(tick, 420);
      } else {
        finish();
      }
    }
    timer = window.setTimeout(tick, 260);
  });

  window.addEventListener('pagehide', function () {
    if (timer) { window.clearTimeout(timer); }
  });
})();
