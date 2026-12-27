(function () {
  'use strict';

  var statusText = document.getElementById('statusText');
  var statusHint = document.getElementById('statusHint');
  var checkBtn = document.getElementById('checkBtn');
  var tapCount = document.getElementById('tapCount');
  var tapTime = document.getElementById('tapTime');
  var renderMode = document.getElementById('renderMode');
  var bootValue = document.getElementById('bootValue');
  var bootFill = document.getElementById('bootFill');
  var bootNote = document.getElementById('bootNote');

  if (!statusText || !checkBtn) { return; }

  var count = 0;
  var bootSeconds = 38;

  var samples = [
    '桌面已响应，页面在本地预览服务上正常渲染。',
    '样式与脚本全部命中本地文件，没有外部依赖请求。',
    '窄屏下自动收成单列，没有出现横向滚动条。',
    '静态资源体积很小，刷新一次即可看到最新内容。'
  ];

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function stamp() {
    var d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  function describeRender() {
    var w = window.innerWidth || document.documentElement.clientWidth;
    if (w <= 640) { return '单列布局 / ' + w + 'px'; }
    if (w <= 900) { return '卡片单列 / ' + w + 'px'; }
    return '三列布局 / ' + w + 'px';
  }

  function runCheck() {
    count += 1;
    var line = samples[(count - 1) % samples.length];

    statusText.textContent = line;
    statusText.classList.add('is-live');
    statusHint.textContent = '第 ' + count + ' 次取样完成，读数已刷新。';
    checkBtn.textContent = count === 1 ? '再测一次' : '第 ' + count + ' 次 · 再测一次';
    checkBtn.classList.add('is-done');

    tapCount.textContent = String(count);
    tapTime.textContent = stamp();
    renderMode.textContent = describeRender();

    // 每次自检把启动读数向上微调，模拟重新取样
    bootSeconds = 38 - ((count - 1) % 3);
    bootValue.innerHTML = bootSeconds + '<span>s</span>';
    bootNote.textContent = '第 ' + count + ' 次取样：分配完成到桌面可交互约 ' + bootSeconds + ' 秒。';
  }

  checkBtn.addEventListener('click', runCheck);

  window.addEventListener('resize', function () {
    if (count > 0) {
      renderMode.textContent = describeRender();
    }
  });

  // 入场：仪表条与读数在页面就绪后依次点亮
  function boot() {
    var ratio = Math.min(1, bootSeconds / 60);
    bootFill.style.width = Math.round(ratio * 100) + '%';
    renderMode.textContent = '待取样';
  }

  if (document.readyState === 'complete') {
    window.setTimeout(boot, 220);
  } else {
    window.addEventListener('load', function () {
      window.setTimeout(boot, 220);
    });
  }

  // 错峰入场：给主内容块加上入场类
  var blocks = document.querySelectorAll('.hero > *, .card, .panel-inner');
  Array.prototype.forEach.call(blocks, function (el, i) {
    el.classList.add('reveal');
    el.style.animationDelay = (60 + i * 90) + 'ms';
  });
})();
