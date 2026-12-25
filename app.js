/* ==========================================================================
   砚光 · 摄影作品集 交互脚本
   - 分类筛选（带过渡）
   - 灯箱详情（上一张 / 下一张 / 键盘 / 焦点管理）
   - 图片加载失败兜底
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 作品数据 ---------- */
  var WORKS = [
    {
      id: '01',
      title: '雾中',
      category: 'landscape',
      categoryLabel: '风光',
      year: '2019',
      place: '浙江 · 莫干山',
      gear: '富士 X-T3 · 35mm f/1.4',
      src: 'assets/works/01-mist.svg',
      alt: '晨雾漫过山脊，一棵孤树立在坡上',
      desc: [
        '四点半上山，雾还没醒。山路两侧的竹林把声音都吸走了，只剩鞋底踩在湿石阶上的响动。',
        '等到天光从东边的垭口渗进来，雾开始分层：近处的浓，远处的淡，山脊像被水洗过的宣纸边缘。',
        '我在同一块石头上站了一个多小时，只等那棵枯树从雾里露出来一瞬。快门按下的时候，风刚好停。'
      ]
    },
    {
      id: '02',
      title: '潮线',
      category: 'landscape',
      categoryLabel: '风光',
      year: '2021',
      place: '福建 · 霞浦',
      gear: '索尼 A7R III · 70-200mm f/2.8',
      src: 'assets/works/02-tide.svg',
      alt: '退潮后的滩涂上，一条弯曲的潮线伸向落日',
      desc: [
        '霞浦的滩涂在退潮之后是一张没写完的纸，潮水每天在上面重画一次。',
        '我把三脚架架在礁石上，等落日把水面压成一条金线。当地人挑着竹筐从滩涂上走过，剪影比任何构图都准确。',
        '这张用了六分钟的长曝光，浪被抹平，只剩下那条弯弯的潮线，和天边最后一小块亮。'
      ]
    },
    {
      id: '03',
      title: '窗下的午后',
      category: 'still',
      categoryLabel: '静物',
      year: '2020',
      place: '江苏 · 苏州 平江路',
      gear: '富士 X-Pro3 · 23mm f/2',
      src: 'assets/works/03-window.svg',
      alt: '西窗的斜光落在木桌上，一只粗陶杯立在光里',
      desc: [
        '平江路的老屋，下午三点，光会从西窗斜切进来，落在桌面上大约四十分钟。',
        '我借住在朋友家的阁楼，把一只粗陶杯放进光里，等浮尘落定，再慢慢把快门放慢。',
        '照片里看不见的，是窗外那棵枇杷树，和巷子里卖糖粥的吆喝声。'
      ]
    },
    {
      id: '04',
      title: '巷子深处',
      category: 'street',
      categoryLabel: '街巷',
      year: '2018',
      place: '重庆 · 十八梯',
      gear: '理光 GR III · 28mm f/2.8',
      src: 'assets/works/04-alley.svg',
      alt: '老巷两侧的灰墙收向尽头的一小块亮光',
      desc: [
        '十八梯拆迁前最后一次去，台阶两侧的墙已经被雨水泡成了深灰色。',
        '巷子有尽头，尽头有光。我在那儿等了二十分钟，等一个人走进画面，又走出去。',
        '理光的 28mm 刚好装下整条巷子的呼吸，也刚好装下我没说出口的那点舍不得。'
      ]
    },
    {
      id: '05',
      title: '沙丘之脊',
      category: 'landscape',
      categoryLabel: '风光',
      year: '2022',
      place: '内蒙古 · 巴丹吉林',
      gear: '尼康 Z7 II · 24-70mm f/2.8',
      src: 'assets/works/05-dune.svg',
      alt: '落日下的沙丘脊线，亮面与暗面各占一半',
      desc: [
        '巴丹吉林的沙丘有影子，也有脊线。风把脊线削得极薄，像刀刃。',
        '日落前十分钟，亮面和暗面各占一半，沙子的颜色从赭石一路褪到灰紫。',
        '我们跟着向导翻了三道沙梁，鞋里灌满了沙，才找到这条干净的脊。'
      ]
    },
    {
      id: '06',
      title: '松风',
      category: 'landscape',
      categoryLabel: '风光',
      year: '2017',
      place: '安徽 · 黄山',
      gear: '宾得 67II · 105mm f/2.4',
      src: 'assets/works/06-pines.svg',
      alt: '云海之上，几枝松针从岩石边横伸出来',
      desc: [
        '黄山的松不往高处长，往横里长，好像一直在躲风。',
        '云海从西海大峡谷涌上来的时候，整座山只剩下几处石头和几枝松针，别的都被淹了。',
        '中画幅的 6×7 底片，扫描之后能数清每一根松针。这是我自己最喜欢的一张。'
      ]
    },
    {
      id: '07',
      title: '阿澈',
      category: 'portrait',
      categoryLabel: '人像',
      year: '2023',
      place: '浙江 · 杭州 转塘',
      gear: '佳能 EOS R5 · 85mm f/1.2',
      src: 'assets/works/07-portrait.svg',
      alt: '北窗光线下的一张侧脸剪影',
      desc: [
        '阿澈是转塘一家画室的模特，也是学生。她说她更喜欢别人拍她的侧脸，因为正脸太用力。',
        '下午的光从工作室北窗进来，落在她的鼻梁和下颌线上，很轻，几乎没有影子。',
        '85mm 全开，背景化成一整片暖灰。她没有笑，我也没有让她笑。'
      ]
    },
    {
      id: '08',
      title: '天台上的黄昏',
      category: 'street',
      categoryLabel: '街巷',
      year: '2020',
      place: '上海 · 虹口',
      gear: '徕卡 M6 · 35mm f/2',
      src: 'assets/works/08-rooftop.svg',
      alt: '老楼天台上的水塔与天线，剪影落在黄昏天空里',
      desc: [
        '虹口的老楼，天台上永远晾着别人家的衣服，风一来就一起摆。',
        '黄昏只有十二分钟，颜色从橙黄掉到灰蓝。水塔和天线的剪影正好把天空切成几块。',
        '胶片是过期的彩色负片，颜色偏暖，我故意没有把它调回来。'
      ]
    },
    {
      id: '09',
      title: '初雪',
      category: 'landscape',
      categoryLabel: '风光',
      year: '2016',
      place: '日本 · 北海道 美瑛',
      gear: '尼康 F3 · 50mm f/1.4',
      src: 'assets/works/09-snow.svg',
      alt: '雪原上两棵白桦，细雪正落下来',
      desc: [
        '美瑛的雪是干的，落在肩上不化，一抖就掉。',
        '白桦的树干是雪地里唯一的黑，像五线谱上落下来的几个音符。',
        '零下十四度，快门会变涩。我把相机揣在大衣里暖着，等它缓过来再拍下一张。'
      ]
    },
    {
      id: '10',
      title: '一盏茶',
      category: 'still',
      categoryLabel: '静物',
      year: '2021',
      place: '福建 · 武夷山',
      gear: '富士 GFX 50R · 63mm f/2.8',
      src: 'assets/works/10-tea.svg',
      alt: '暗处的一把茶壶与一只小杯，热气向上走',
      desc: [
        '武夷山的茶农说，一泡茶从注水到出汤，只有八秒。',
        '我把屋里的灯全关掉，只留一扇门缝的光，照在壶身上，剩下都交给黑。',
        '热气往上走的时候，画面就有了动的地方。'
      ]
    },
    {
      id: '11',
      title: '桥与雾',
      category: 'street',
      categoryLabel: '街巷',
      year: '2019',
      place: '湖南 · 凤凰',
      gear: '索尼 A7 II · 55mm f/1.8',
      src: 'assets/works/11-bridge.svg',
      alt: '雾里的石拱桥与水面上的倒影',
      desc: [
        '凤凰的清晨，江面上浮着一层水汽，桥拱在水里是圆的，在雾里是断的。',
        '一只小船从桥下出来，船夫撑着篙，没有回头。',
        '我按下快门的时候，快门声在雾里显得很响。'
      ]
    },
    {
      id: '12',
      title: '夜灯',
      category: 'still',
      categoryLabel: '静物',
      year: '2024',
      place: '台湾 · 台北 大稻埕',
      gear: '理光 GR IIIx · 40mm f/2.8',
      src: 'assets/works/12-lamp.svg',
      alt: '骑楼下的一盏夜灯，暖光落在墙面上',
      desc: [
        '大稻埕的骑楼下，一盏灯亮到很晚，卖面线的老板收摊前总会把它留着。',
        '夜里只有一盏灯照明的时候，光和影的边界特别干净，墙面像一张被点亮的纸。',
        '三十分之一秒手持，灯丝有一点晃。我觉得这样更好。'
      ]
    }
  ];

  /* ---------- 元素引用 ---------- */
  var header = document.getElementById('siteHeader');
  var grid = document.getElementById('workGrid');
  var gridEmpty = document.getElementById('gridEmpty');
  var lightbox = document.getElementById('lightbox');
  var backdrop = document.getElementById('lbBackdrop');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var lbImg = document.getElementById('lbImg');
  var lbFallback = document.getElementById('lbFallback');
  var lbCounter = document.getElementById('lbCounter');
  var lbCat = document.getElementById('lbCat');
  var lbTitle = document.getElementById('lbTitle');
  var lbYear = document.getElementById('lbYear');
  var lbPlace = document.getElementById('lbPlace');
  var lbGear = document.getElementById('lbGear');
  var lbDesc = document.getElementById('lbDesc');

  if (!grid || !lightbox || !lbImg) {
    return;
  }

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.work'));
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter'));

  var currentFilter = 'all';
  var filterToken = 0;
  var lastFocused = null;
  var lbOpen = false;
  var lbList = [];
  var lbIndex = 0;
  var closeTimer = null;

  /* ---------- 工具函数 ---------- */
  function workById(id) {
    for (var i = 0; i < WORKS.length; i++) {
      if (WORKS[i].id === id) {
        return WORKS[i];
      }
    }
    return null;
  }

  function pad(num) {
    return num < 10 ? '0' + num : String(num);
  }

  /* ---------- 分类计数 ---------- */
  function initCounts() {
    var counts = { all: cards.length };
    cards.forEach(function (card) {
      var cat = card.dataset.category;
      counts[cat] = (counts[cat] || 0) + 1;
    });
    filterButtons.forEach(function (btn) {
      var span = btn.querySelector('.count');
      if (span && typeof counts[btn.dataset.filter] === 'number') {
        span.textContent = String(counts[btn.dataset.filter]);
      }
    });
  }

  /* ---------- 分类筛选 ---------- */
  function currentIds() {
    var ids = cards
      .filter(function (card) {
        return currentFilter === 'all' || card.dataset.category === currentFilter;
      })
      .map(function (card) {
        return card.dataset.id;
      });
    if (!ids.length) {
      ids = cards.map(function (card) {
        return card.dataset.id;
      });
    }
    return ids;
  }

  function applyFilter(value) {
    if (value === currentFilter) {
      return;
    }
    currentFilter = value;
    var token = ++filterToken;
    var order = 0;

    filterButtons.forEach(function (btn) {
      var active = btn.dataset.filter === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    cards.forEach(function (card) {
      var match = value === 'all' || card.dataset.category === value;

      if (match) {
        var delay = Math.min(order * 55, 420);
        order += 1;
        card.style.transitionDelay = delay + 'ms';
        card.hidden = false;
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            if (token !== filterToken) {
              return;
            }
            card.classList.remove('is-out');
            card.classList.add('is-in');
            card.style.transitionDelay = '0ms';
          });
        });
      } else {
        card.style.transitionDelay = '0ms';
        card.classList.add('is-out');
        window.setTimeout(function () {
          if (token === filterToken && card.classList.contains('is-out')) {
            card.hidden = true;
          }
        }, 600);
      }
    });

    if (gridEmpty) {
      gridEmpty.hidden = order > 0;
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter);
    });
  });

  /* ---------- 卡片入场 ---------- */
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      cards.forEach(function (card) {
        card.classList.add('is-in');
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    cards.forEach(function (card) {
      observer.observe(card);
    });
  }

  /* ---------- 网格图片兜底 ---------- */
  function initImageFallback() {
    var images = grid.querySelectorAll('.work-img');
    Array.prototype.forEach.call(images, function (img) {
      function fail() {
        img.classList.add('is-failed');
        var frame = img.closest('.work-frame');
        if (frame) {
          frame.classList.add('is-missing');
        }
      }
      img.addEventListener('error', fail);
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) {
        fail();
      }
    });
  }

  /* ---------- 灯箱 ---------- */
  function renderLightbox() {
    var id = lbList[lbIndex];
    var work = workById(id);
    if (!work) {
      return;
    }

    lbFallback.hidden = true;
    lbImg.hidden = false;
    lbImg.classList.remove('is-ready');
    lbImg.alt = work.alt;
    lbImg.src = work.src;

    if (lbImg.complete && lbImg.naturalWidth > 0) {
      lbImg.classList.add('is-ready');
    }

    lbCat.textContent = work.categoryLabel;
    lbTitle.textContent = work.title;
    lbYear.textContent = work.year;
    lbPlace.textContent = work.place;
    lbGear.textContent = work.gear;

    lbDesc.textContent = '';
    work.desc.forEach(function (text) {
      var p = document.createElement('p');
      p.textContent = text;
      lbDesc.appendChild(p);
    });

    lbCounter.textContent = pad(lbIndex + 1) + ' / ' + pad(lbList.length);

    preloadNeighbors();
  }

  function preloadNeighbors() {
    if (lbList.length < 2) {
      return;
    }
    [-1, 1].forEach(function (offset) {
      var i = (lbIndex + offset + lbList.length) % lbList.length;
      var work = workById(lbList[i]);
      if (work) {
        var pre = new Image();
        pre.src = work.src;
      }
    });
  }

  function stepLightbox(direction) {
    if (!lbList.length) {
      return;
    }
    lbIndex = (lbIndex + direction + lbList.length) % lbList.length;
    renderLightbox();
  }

  function openLightbox(id) {
    var list = currentIds();
    var index = list.indexOf(id);

    lbList = list;
    lbIndex = index < 0 ? 0 : index;
    lastFocused = document.activeElement;

    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('is-locked');

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
      });
    });

    lbOpen = true;
    document.addEventListener('keydown', onKeydown);
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lbOpen) {
      return;
    }
    lbOpen = false;
    lightbox.classList.remove('is-open');
    document.removeEventListener('keydown', onKeydown);
    document.body.classList.remove('is-locked');

    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      closeTimer = null;
    }, 400);

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function focusableInLightbox() {
    var nodes = lightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    return Array.prototype.filter.call(nodes, function (node) {
      return !node.hidden && node.offsetParent !== null;
    });
  }

  function trapFocus(event) {
    var items = focusableInLightbox();
    if (!items.length) {
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onKeydown(event) {
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === 'Tab') {
      trapFocus(event);
    }
  }

  lbImg.addEventListener('load', function () {
    lbFallback.hidden = true;
    lbImg.hidden = false;
    lbImg.classList.add('is-ready');
  });

  lbImg.addEventListener('error', function () {
    lbImg.classList.remove('is-ready');
    lbImg.hidden = true;
    lbFallback.hidden = false;
  });

  lbClose.addEventListener('click', closeLightbox);
  backdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () {
    stepLightbox(-1);
  });
  lbNext.addEventListener('click', function () {
    stepLightbox(1);
  });

  /* ---------- 卡片事件 ---------- */
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      openLightbox(card.dataset.id);
    });
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        openLightbox(card.dataset.id);
      }
    });
  });

  /* ---------- 页头滚动状态 ---------- */
  function initHeader() {
    var ticking = false;

    function update() {
      var stuck = window.scrollY > 48;
      header.classList.toggle('is-stuck', stuck);
      ticking = false;
    }

    update();
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  /* ---------- 启动 ---------- */
  initCounts();
  initReveal();
  initImageFallback();
  initHeader();
})();
