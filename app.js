/* ================== Windows 95 模拟核心 ================== */
(function () {
  'use strict';

  // ---------- 全局状态 ----------
  const state = {
    zTop: 10,
    windows: {},
    winSeq: 0,
    activeWinId: null,
    files: {
      'My Documents': {
        type: 'folder',
        children: {
          'readme.txt': {
            type: 'file',
            content: '欢迎来到 Windows 95 模拟器！\n\n这是一个完全用 HTML / CSS / JavaScript 写成的仿 Windows 95 系统。\n\n你可以：\n  · 双击桌面上的图标打开程序\n  · 使用「我的电脑」浏览虚拟文件\n  · 用「记事本」创建和编辑文本\n  · 用「画图」在画布上涂鸦\n  · 在「命令提示符」里执行部分命令\n  · 通过开始菜单关机、重启、注销\n\n祝你使用愉快！\n'
          },
          'todo.txt': {
            type: 'file',
            content: 'TODO 清单：\n[ ] 修复打印机驱动\n[ ] 备份 C:\\ 分区\n[ ] 清理回收站\n'
          }
        }
      },
      'Program Files': {
        type: 'folder',
        children: {
          'Notepad.exe': { type: 'exe', desc: '记事本' },
          'Paint.exe':   { type: 'exe', desc: '画图' },
          'Calc.exe':    { type: 'exe', desc: '计算器' }
        }
      },
      'Windows': {
        type: 'folder',
        children: {
          'System':     { type: 'folder', children: { 'win.ini': { type: 'file', content: '[windows]\nload=\nrun=\n' } } },
          'System.ini': { type: 'file',   content: '[boot]\nshell=Explorer.exe\n' }
        }
      }
    },
    notepadBuffer: '',
    notepadFileName: 'untitled.txt',
    startMenuOpen: false,
    clockTimer: null
  };

  const $ = sel => document.querySelector(sel);
  const desktop   = document.getElementById('desktop');
  const taskbar   = document.getElementById('taskbar');
  const startMenu = document.getElementById('start-menu');
  const startBtn  = document.getElementById('start-btn');
  const clockEl   = document.getElementById('clock');

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  // 内联 SVG 图标：所有图形统一 16x16 / 32x32 像素风，保证任何环境都能渲染
  const ICON = {
    // ---- 16 像素（用于任务栏、标题栏、工具条）----
    mycomputer16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="12" height="9" fill="#c0c0c0" stroke="#000"/><rect x="4" y="4" width="8" height="5" fill="#008080"/><rect x="4" y="4" width="8" height="5" fill="none" stroke="#fff" stroke-opacity=".3"/><rect x="5" y="11" width="6" height="1" fill="#000"/><rect x="4" y="12" width="8" height="1" fill="#808080"/></svg>',
    recycle16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4h8l-1 9H5L4 4z" fill="#e8e8e8" stroke="#404040"/><path d="M6 6h4M6 8h4M6 10h4" stroke="#808080"/></svg>',
    notepad16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="2" width="10" height="12" fill="#fff" stroke="#404040"/><path d="M5 5h6M5 7h6M5 9h4" stroke="#000080"/></svg>',
    paint16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="3" width="12" height="10" fill="#fff" stroke="#404040"/><circle cx="6" cy="6" r="1.5" fill="#ff0000"/><circle cx="10" cy="6" r="1.5" fill="#0000ff"/><circle cx="8" cy="9" r="1.5" fill="#00c000"/><path d="M4 12l4-3 4 3" stroke="#808080" fill="none"/></svg>',
    cmd16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="1" y="2" width="14" height="12" fill="#000" stroke="#808080"/><path d="M3 5l3 3-3 3" stroke="#00ff00"/><path d="M7 11h6" stroke="#00ff00"/></svg>',
    props16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="3" width="12" height="10" fill="#c0c0c0" stroke="#404040"/><circle cx="5" cy="6" r="1.2" fill="#000080"/><circle cx="8" cy="6" r="1.2" fill="#800000"/><circle cx="11" cy="6" r="1.2" fill="#008000"/><path d="M3 10h10" stroke="#808080"/></svg>',
    folder16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 4h5l2 2h5v8H2V4z" fill="#ffd966" stroke="#806000"/><path d="M2 6h12v7H2z" fill="#ffe999" stroke="#c09000"/></svg>',
    file16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2h6l3 3v9H4V2z" fill="#fff" stroke="#404040"/><path d="M10 2v3h3" fill="#c0c0c0" stroke="#404040"/><path d="M6 7h4M6 9h4" stroke="#808080"/></svg>',
    exe16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="3" width="12" height="10" fill="#e0e0e0" stroke="#404040"/><path d="M5 7h6M5 9h6M5 11h4" stroke="#000080"/></svg>',
    driveA16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="1" y="4" width="14" height="8" fill="#e8e8e8" stroke="#404040"/><rect x="8" y="5" width="5" height="6" fill="#808080"/><rect x="9" y="6" width="3" height="2" fill="#c0c0c0"/></svg>',
    driveC16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="5" width="12" height="8" fill="#e8e8e8" stroke="#404040"/><rect x="4" y="7" width="8" height="4" fill="#c0c0c0"/><circle cx="12" cy="11" r=".8" fill="#008000"/></svg>',
    driveD16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="#e8e8e8" stroke="#404040"/><circle cx="8" cy="8" r="2" fill="#fff" stroke="#808080"/></svg>',
    info16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#000080"/><text x="8" y="12" text-anchor="middle" font-size="9" fill="#fff" font-family="serif">i</text></svg>',
    warn16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 1 15 14H1L8 1z" fill="#ffff00" stroke="#808000"/><text x="8" y="13" text-anchor="middle" font-size="9" fill="#000" font-weight="bold">!</text></svg>',
    error16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#ff0000"/><path d="M5 5l6 6M11 5l-6 6" stroke="#fff" stroke-width="1.5"/></svg>',
    ok16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#00a000"/><path d="M4 8l3 3 5-6" stroke="#fff" fill="none" stroke-width="1.5"/></svg>',
    lock16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" fill="#c0c0c0" stroke="#404040"/><path d="M5 7V5a3 3 0 016 0v2" fill="none" stroke="#404040" stroke-width="1.5"/></svg>',
    off16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="#000080" stroke-width="1.5"/><path d="M8 2v5" stroke="#000" stroke-width="1.5"/></svg>',
    help16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#c0c0c0" stroke="#404040"/><text x="8" y="12" text-anchor="middle" font-size="10" font-weight="bold" fill="#000080">?</text></svg>',
    calc16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="1" width="12" height="14" fill="#c0c0c0" stroke="#404040"/><rect x="4" y="3" width="8" height="2" fill="#000040"/><circle cx="5" cy="8" r=".8" fill="#000"/><circle cx="8" cy="8" r=".8" fill="#000"/><circle cx="11" cy="8" r=".8" fill="#000"/><circle cx="5" cy="11" r=".8" fill="#000"/><circle cx="8" cy="11" r=".8" fill="#000"/><circle cx="11" cy="11" r=".8" fill="#000"/></svg>',
    music16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="#000080"/><circle cx="12" cy="10" r="2" fill="#000080"/><path d="M7 12V4l7-2v8" stroke="#000080" fill="none"/></svg>',
    web16: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="#0080ff" stroke="#003080"/><ellipse cx="8" cy="8" rx="6" ry="2.5" fill="none" stroke="#fff" stroke-width=".5" opacity=".6"/><path d="M8 2v12M2 8h12" stroke="#fff" stroke-width=".5" opacity=".6"/></svg>',

    // ---- 32 像素（用于桌面图标）----
    mycomputer: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<rect x="4" y="3" width="24" height="18" fill="#e8e8e8" stroke="#404040"/>' +
      '<rect x="7" y="6" width="18" height="12" fill="#008080"/>' +
      '<rect x="7" y="6" width="18" height="12" fill="none" stroke="#fff" stroke-opacity=".25"/>' +
      '<rect x="9" y="8" width="14" height="8" fill="#00a0a0"/>' +
      '<rect x="12" y="22" width="8" height="3" fill="#c0c0c0" stroke="#404040"/>' +
      '<rect x="6" y="25" width="20" height="4" fill="#c0c0c0" stroke="#404040"/>' +
      '<circle cx="23" cy="27" r="1" fill="#008000"/></svg>',
    recycle: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<path d="M6 8h20l-2 18H8L6 8z" fill="#e8e8e8" stroke="#404040"/>' +
      '<rect x="4" y="6" width="24" height="3" fill="#c0c0c0" stroke="#404040"/>' +
      '<path d="M12 12l3 8M16 12l3 8M20 12l3 8" stroke="#808080"/></svg>',
    notepad: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<rect x="6" y="3" width="20" height="26" fill="#fff" stroke="#404040"/>' +
      '<rect x="6" y="3" width="20" height="3" fill="#c0c0c0"/>' +
      '<path d="M10 10h12M10 14h12M10 18h8" stroke="#000080"/>' +
      '<path d="M10 22h10" stroke="#808080"/></svg>',
    paint: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<rect x="3" y="5" width="26" height="22" fill="#fff" stroke="#404040"/>' +
      '<circle cx="10" cy="12" r="3" fill="#ff0000"/>' +
      '<circle cx="18" cy="10" r="3" fill="#0000ff"/>' +
      '<circle cx="24" cy="13" r="2.5" fill="#00c000"/>' +
      '<path d="M6 22l8-5 6 6 6-8" stroke="#808080" fill="none" stroke-width="1.5"/>' +
      '<rect x="22" y="20" width="5" height="5" fill="#ffff00" stroke="#808000"/></svg>',
    cmd: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<rect x="2" y="3" width="28" height="26" fill="#000" stroke="#808080"/>' +
      '<rect x="2" y="3" width="28" height="5" fill="#000080"/>' +
      '<path d="M6 13l6 5-6 5" stroke="#00ff00" fill="none" stroke-width="1.5"/>' +
      '<path d="M14 23h12" stroke="#00ff00"/></svg>',
    props: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<rect x="4" y="6" width="24" height="20" fill="#e8e8e8" stroke="#404040"/>' +
      '<rect x="4" y="6" width="24" height="4" fill="#000080"/>' +
      '<circle cx="10" cy="14" r="2" fill="#000080"/>' +
      '<circle cx="16" cy="14" r="2" fill="#800000"/>' +
      '<circle cx="22" cy="14" r="2" fill="#008000"/>' +
      '<path d="M8 19h16M8 22h16" stroke="#808080"/></svg>',
    folder: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<path d="M3 8h11l3 3h12v17H3V8z" fill="#ffd966" stroke="#806000"/>' +
      '<path d="M3 11h26v17H3V11z" fill="#ffe999" stroke="#c09000"/>' +
      '<path d="M6 14h8" stroke="#c09000" stroke-width="1"/></svg>',
    doc: '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">' +
      '<path d="M8 3h14l6 6v20H8V3z" fill="#fff" stroke="#404040"/>' +
      '<path d="M22 3v6h6" fill="#c0c0c0" stroke="#404040"/>' +
      '<path d="M11 13h10M11 16h10M11 19h7" stroke="#808080"/></svg>',
    close: '×', info: 'i', warn: '!', error: '×', ok: '√', lock: '●', off: '○', question: '?'
  };

  // ================== 启动流程 ==================
  const bootLines = [
    'Press F1 for help...',
    '',
    'Windows 95 setup',
    'Detecting hardware ...',
    '  CPU: Intel Pentium @ 90 MHz',
    '  RAM: 8192 KB',
    '  VGA: SVGA 640x480',
    '  Sound: Sound Blaster 16',
    '',
    'Installing MS-DOS 7.0 files ...',
    '  [############################]',
    '',
    'Updating system files ...',
    '  kernel.sys      ok',
    '  io.sys          ok',
    '  command.com     ok',
    '  autoexec.bat    ok',
    '  config.sys      ok',
    '',
    'Starting Windows ...'
  ];

  function runBootSequence() {
    const screen = document.getElementById('boot-screen');
    const log    = document.getElementById('boot-log');
    const logo   = document.getElementById('boot-logo');
    screen.style.display = 'block';
    logo.style.display = 'block';
    log.textContent = '';

    let i = 0;
    function nextLine() {
      if (i >= bootLines.length) {
        setTimeout(() => {
          screen.style.display = 'none';
          enterDesktop();
        }, 600);
        return;
      }
      log.textContent += bootLines[i] + '\n';
      i++;
      const isBar = bootLines[i-1].indexOf('#') !== -1;
      setTimeout(nextLine, isBar ? 350 : 130);
    }
    nextLine();
  }

  function enterDesktop() {
    desktop.classList.add('visible');
    taskbar.classList.add('visible');
    buildDesktopIcons();
    buildStartMenu();
    startClock();
  }

  // ================== 时钟 ==================
  function startClock() {
    function tick() {
      const now = new Date();
      const h = now.getHours().toString().padStart(2, '0');
      const m = now.getMinutes().toString().padStart(2, '0');
      clockEl.textContent = h + ':' + m;
    }
    tick();
    clearInterval(state.clockTimer);
    state.clockTimer = setInterval(tick, 15000);
  }

  // ================== 桌面图标 ==================
  const desktopApps = [
    { id: 'mycomputer', label: '我的电脑',   icon: ICON.mycomputer, open: openMyComputer },
    { id: 'recycle',    label: '回收站',     icon: ICON.recycle,    open: openRecycleBin },
    { id: 'notepad',    label: '记事本',     icon: ICON.notepad,    open: function(){ openNotepad(); } },
    { id: 'paint',      label: '画图',       icon: ICON.paint,      open: openPaint },
    { id: 'cmd',        label: '命令提示符', icon: ICON.cmd,        open: openCmd },
    { id: 'props',      label: '系统属性',   icon: ICON.props,      open: openSysProps }
  ];

  function buildDesktopIcons() {
    const wrap = document.getElementById('desktop-icons');
    wrap.innerHTML = '';
    desktopApps.forEach(app => {
      const el = document.createElement('div');
      el.className = 'desk-icon';
      el.dataset.appId = app.id;
      const ic = document.createElement('div');
      ic.className = 'icon-img';
      ic.innerHTML = app.icon;
      const lb = document.createElement('div');
      lb.className = 'icon-label';
      lb.textContent = app.label;
      el.appendChild(ic); el.appendChild(lb);
      el.addEventListener('click', function(){
        document.querySelectorAll('.desk-icon').forEach(function(d){ d.classList.remove('selected'); });
        el.classList.add('selected');
      });
      el.addEventListener('dblclick', function(){ app.open(); });
      wrap.appendChild(el);
    });
  }

  desktop.addEventListener('click', function(e){
    if (e.target === desktop || e.target.id === 'desktop-icons') {
      document.querySelectorAll('.desk-icon').forEach(function(d){ d.classList.remove('selected'); });
      closeStartMenu();
    }
  });

  // ================== 窗口系统 ==================
  function createWindow(opts) {
    const id = 'win_' + (++state.winSeq);
    const w  = opts.width  || 480;
    const h  = opts.height || 320;
    const top  = Math.max(8, 50 + (state.winSeq % 5) * 24);
    const left = Math.max(8, Math.min(window.innerWidth  - w - 8, 90 + (state.winSeq % 5) * 30));

    const win = document.createElement('div');
    win.className = 'window raised';
    win.id = id;
    win.style.width  = w + 'px';
    win.style.height = h + 'px';
    win.style.top    = top + 'px';
    win.style.left   = left + 'px';
    win.style.zIndex = ++state.zTop;

    const titlebar = document.createElement('div');
    titlebar.className = 'titlebar';
    titlebar.innerHTML =
      '<div class="titlebar-icon"></div>' +
      '<div class="titlebar-text">' + esc(opts.title) + '</div>' +
      '<div class="titlebar-btns">' +
        '<button class="tbtn glyph minimize" title="最小化"></button>' +
        '<button class="tbtn glyph maximize" title="最大化"></button>' +
        '<button class="tbtn glyph close" title="关闭"></button>' +
      '</div>';
    win.appendChild(titlebar);
    var iconDiv = titlebar.querySelector('.titlebar-icon');
    if (opts.icon) iconDiv.innerHTML = opts.icon;

    if (opts.menubar) {
      const mb = document.createElement('div');
      mb.className = 'menubar';
      mb.innerHTML = opts.menubar.map(function(m){ return '<div class="menu-item">' + esc(m) + '</div>'; }).join('');
      win.appendChild(mb);
    }

    const body = document.createElement('div');
    body.className = 'window-body' + (opts.bodyClass ? ' ' + opts.bodyClass : '');
    if (opts.body) body.appendChild(opts.body);
    win.appendChild(body);

    if (opts.statusbar) {
      const sb = document.createElement('div');
      sb.className = 'statusbar';
      sb.innerHTML = '<div class="status-cell filled" data-role="status-text"></div>';
      win.appendChild(sb);
    }

    desktop.appendChild(win);

    const data = {
      id: id, el: win, title: opts.title,
      minimized: false, maximized: false,
      prevTop: top, prevLeft: left, prevWidth: w, prevHeight: h,
      opts: opts
    };
    state.windows[id] = data;

    titlebar.querySelector('.close').addEventListener('click', function(){ closeWindow(id); });
    titlebar.querySelector('.maximize').addEventListener('click', function(){ toggleMaximize(id); });
    titlebar.querySelector('.minimize').addEventListener('click', function(){ minimizeWindow(id); });
    makeDraggable(win, titlebar, data);
    makeResizable(win, data);
    win.addEventListener('mousedown', function(){ focusWindow(id); });
    focusWindow(id);
    addTaskbarItem(id, opts.title, opts.icon || ICON.file16);

    if (opts.onResize) opts.onResize(win, data);
    return data;
  }

  function focusWindow(id) {
    const data = state.windows[id];
    if (!data) return;
    data.el.style.zIndex = ++state.zTop;
    state.activeWinId = id;
    Object.keys(state.windows).forEach(function(k){
      const w = state.windows[k];
      w.el.classList.toggle('inactive', k !== id);
      const tbi = document.querySelector('.taskbar-item[data-win="' + k + '"]');
      if (tbi) tbi.classList.toggle('active', k === id && !w.minimized);
    });
  }

  function closeWindow(id) {
    const data = state.windows[id];
    if (!data) return;
    if (data.opts.onClose) data.opts.onClose(id, data);
    removeTaskbarItem(id);
    data.el.remove();
    delete state.windows[id];
    if (state.activeWinId === id) state.activeWinId = null;
  }

  function minimizeWindow(id) {
    const data = state.windows[id];
    if (!data) return;
    data.minimized = true;
    data.el.style.display = 'none';
    const tbi = document.querySelector('.taskbar-item[data-win="' + id + '"]');
    if (tbi) tbi.classList.remove('active');
    state.activeWinId = null;
  }

  function restoreWindow(id) {
    const data = state.windows[id];
    if (!data || !data.minimized) return;
    data.minimized = false;
    data.el.style.display = 'flex';
    focusWindow(id);
  }

  function toggleMaximize(id) {
    const data = state.windows[id];
    if (!data) return;
    var taskbarH = 30;
    if (!data.maximized) {
      data.prevTop    = data.el.offsetTop;
      data.prevLeft   = data.el.offsetLeft;
      data.prevWidth  = data.el.offsetWidth;
      data.prevHeight = data.el.offsetHeight;
      data.el.style.top    = '0px';
      data.el.style.left   = '0px';
      data.el.style.width  = '100%';
      data.el.style.height = 'calc(100% - ' + taskbarH + 'px)';
      data.maximized = true;
    } else {
      data.el.style.top    = data.prevTop + 'px';
      data.el.style.left   = data.prevLeft + 'px';
      data.el.style.width  = data.prevWidth + 'px';
      data.el.style.height = data.prevHeight + 'px';
      data.maximized = false;
    }
    focusWindow(id);
  }

  function makeDraggable(win, handle, data) {
    var dragging = false, ox = 0, oy = 0;
    handle.addEventListener('mousedown', function(e){
      if (e.target.tagName === 'BUTTON') return;
      if (data.maximized) return;
      dragging = true;
      var r = win.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      e.preventDefault();
    });
    document.addEventListener('mousemove', function(e){
      if (!dragging) return;
      var x = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - ox));
      var y = Math.max(0, Math.min(window.innerHeight - 40, e.clientY - oy));
      win.style.left = x + 'px';
      win.style.top  = y + 'px';
    });
    document.addEventListener('mouseup', function(){ dragging = false; });
  }

  function makeResizable(win, data) {
    var grip = document.createElement('div');
    grip.style.cssText = 'position:absolute;right:2px;bottom:2px;width:14px;height:14px;cursor:nwse-resize;z-index:2;';
    win.appendChild(grip);
    var resizing = false, sx = 0, sy = 0, sw = 0, sh = 0;
    grip.addEventListener('mousedown', function(e){
      if (data.maximized) return;
      resizing = true;
      sx = e.clientX; sy = e.clientY;
      sw = win.offsetWidth; sh = win.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });
    document.addEventListener('mousemove', function(e){
      if (!resizing) return;
      var nw = Math.max(220, sw + e.clientX - sx);
      var nh = Math.max(120, sh + e.clientY - sy);
      win.style.width  = nw + 'px';
      win.style.height = nh + 'px';
      if (data.opts.onResize) data.opts.onResize(win, data);
    });
    document.addEventListener('mouseup', function(){ resizing = false; });
  }

  // ================== 任务栏 ==================
  function addTaskbarItem(winId, title, icon) {
    var wrap = document.getElementById('taskbar-items');
    var item = document.createElement('div');
    item.className = 'taskbar-item raised';
    item.dataset.win = winId;
    var ic = document.createElement('div');
    ic.className = 'item-icon';
    if (typeof icon === 'string' && icon.indexOf('<svg') === 0) ic.innerHTML = icon;
    else ic.textContent = icon || '';
    var tx = document.createElement('div');
    tx.className = 'item-text';
    tx.textContent = title;
    item.appendChild(ic); item.appendChild(tx);
    item.addEventListener('click', function(){
      var data = state.windows[winId];
      if (!data) return;
      if (data.minimized) restoreWindow(winId);
      else if (state.activeWinId === winId) minimizeWindow(winId);
      else focusWindow(winId);
    });
    wrap.appendChild(item);
  }

  function removeTaskbarItem(winId) {
    var item = document.querySelector('.taskbar-item[data-win="' + winId + '"]');
    if (item) item.remove();
  }

  // ================== 开始菜单 ==================
  function buildStartMenu() {
    var list = document.getElementById('start-menu-list');
    list.innerHTML = '';
    var items = [
      { icon: ICON.folder16, label: '程序',   action: function(){ openNotepad(); closeStartMenu(); } },
      { icon: ICON.doc16 || ICON.file16, label: '文档', action: function(){ openNotepad('My Documents/readme.txt'); closeStartMenu(); } },
      { icon: ICON.props16,  label: '设置',   action: function(){ openSysProps(); closeStartMenu(); } },
      { icon: ICON.help16,   label: '帮助',   action: function(){ showAbout(); closeStartMenu(); } },
      { sep: true },
      { icon: ICON.lock16,   label: '注销…',  action: function(){ logoutFlow(); } },
      { icon: ICON.off16,    label: '关机…',  action: function(){ shutdownFlow(); } }
    ];
    items.forEach(function(it){
      if (it.sep) {
        var s = document.createElement('li');
        s.className = 'sm-sep';
        list.appendChild(s);
        return;
      }
      var li = document.createElement('li');
      var ic = document.createElement('div');
      ic.className = 'sm-icon';
      ic.innerHTML = it.icon;
      var lb = document.createElement('div');
      lb.className = 'sm-label';
      lb.textContent = it.label;
      li.appendChild(ic); li.appendChild(lb);
      li.addEventListener('click', it.action);
      list.appendChild(li);
    });
  }

  startBtn.addEventListener('click', function(e){
    e.stopPropagation();
    toggleStartMenu();
  });

  document.addEventListener('click', function(e){
    if (!startMenu.contains(e.target) && e.target !== startBtn && !startBtn.contains(e.target)) {
      closeStartMenu();
    }
  });

  function toggleStartMenu() {
    if (state.startMenuOpen) closeStartMenu();
    else openStartMenu();
  }

  function openStartMenu() {
    startMenu.classList.add('visible');
    startBtn.classList.add('pressed');
    state.startMenuOpen = true;
  }

  function closeStartMenu() {
    startMenu.classList.remove('visible');
    startBtn.classList.remove('pressed');
    state.startMenuOpen = false;
  }

  // ================== 对话框 ==================
  function showDialog(opts) {
    var overlay = document.getElementById('dialog-overlay');
    // 移除已有 dialog
    var old = document.querySelector('.dialog');
    if (old) old.remove();
    overlay.style.display = 'block';

    var dlg = document.createElement('div');
    dlg.className = 'dialog';
    dlg.style.left      = '50%';
    dlg.style.top       = '42%';
    dlg.style.transform  = 'translate(-50%, -50%)';
    dlg.style.minWidth   = '340px';
    dlg.innerHTML =
      '<div class="dialog-title">' + esc(opts.title || '提示') + '</div>' +
      '<div class="dialog-body">' +
        '<div class="dialog-icon"></div>' +
        '<div class="dialog-text">' + opts.text + '</div>' +
      '</div>' +
      '<div class="dialog-btns"></div>';
    var btnWrap = dlg.querySelector('.dialog-btns');
    var buttons = opts.buttons || [{ label: '确定' }];
    buttons.forEach(function(b, i){
      var btn = document.createElement('button');
      btn.className = 'btn95';
      btn.textContent = b.label;
      btn.addEventListener('click', function(){
        dlg.remove();
        overlay.style.display = 'none';
        if (b.action) b.action();
      });
      btnWrap.appendChild(btn);
      if (i === 0) setTimeout(function(){ btn.focus(); }, 50);
    });
    var diagIcon = dlg.querySelector('.dialog-icon');
    if (opts.icon) diagIcon.innerHTML = opts.icon;
    document.body.appendChild(dlg);
    makeDialogDraggable(dlg, dlg.querySelector('.dialog-title'));
    if (opts.onOpen) opts.onOpen(dlg);
  }

  function makeDialogDraggable(dlg, handle) {
    var dragging = false, ox = 0, oy = 0;
    handle.addEventListener('mousedown', function(e){
      dragging = true;
      var r = dlg.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      dlg.style.transform = 'none';
      dlg.style.left = r.left + 'px';
      dlg.style.top  = r.top  + 'px';
      e.preventDefault();
    });
    document.addEventListener('mousemove', function(e){
      if (!dragging) return;
      dlg.style.left = (e.clientX - ox) + 'px';
      dlg.style.top  = (e.clientY - oy) + 'px';
    });
    document.addEventListener('mouseup', function(){ dragging = false; });
  }

  // ================== 记事本 ==================
  function openNotepad(path) {
    var body = document.createElement('div');
    body.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;';
    body.innerHTML = '<textarea class="notepad-textarea sunken-white" spellcheck="false"></textarea>';
    var ta = body.querySelector('textarea');

    var initial   = state.notepadBuffer;
    var filename  = state.notepadFileName || 'untitled.txt';
    if (path) {
      var found = resolveFile(path);
      if (found) {
        initial  = found.content || '';
        filename = path.split('/').pop();
      }
    }
    ta.value = initial;
    ta.addEventListener('input', function(){ state.notepadBuffer = ta.value; });

    var win = createWindow({
      title: filename + ' - 记事本',
      icon:  ICON.notepad16,
      width: 460,
      height: 340,
      body:  body,
      menubar: ['文件(F)', '编辑(E)', '查看(V)', '帮助(H)'],
      onClose: function(){ state.notepadBuffer = ta.value; state.notepadFileName = filename; }
    });

    // 让窗口 id 固定为 notepad，方便切换
    var created = win;
    created.el.id = 'notepad';
    created.id = 'notepad';
    delete state.windows[win.id];
    state.windows['notepad'] = created;
    var tbi = document.querySelector('.taskbar-item:last-child');
    if (tbi) tbi.dataset.win = 'notepad';
    focusWindow('notepad');
    ta.focus();
  }

  function resolveFile(path) {
    if (path.indexOf('/') !== -1) {
      var parts = path.split('/');
      var dir   = parts[0];
      var fname = parts[1];
      if (state.files[dir] && state.files[dir].children[fname]) return state.files[dir].children[fname];
    }
    for (var k in state.files) {
      if (state.files[k].children[path]) return state.files[k].children[path];
    }
    return null;
  }

  // ================== 我的电脑 ==================
  function openMyComputer() {
    var body = document.createElement('div');
    body.className = 'filemgr';
    body.style.height = '100%';
    body.innerHTML =
      '<div class="filemgr-toolbar">' +
        '<div class="tool-btn"><div class="tool-icon"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3 4 8l6 5" stroke="#000080" stroke-width="2" fill="none"/></svg></div>后退</div>' +
        '<div class="tool-btn"><div class="tool-icon"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M6 3l6 5-6 5" stroke="#000080" stroke-width="2" fill="none"/></svg></div>前进</div>' +
        '<div class="tool-btn"><div class="tool-icon">' + ICON.mycomputer16 + '</div>我的电脑</div>' +
        '<div class="tool-btn"><div class="tool-icon">' + ICON.doc + '</div>我的文档</div>' +
      '</div>' +
      '<div class="filemgr-address"><label>地址:</label><input type="text" class="sunken-white" value="我的电脑" readonly></div>' +
      '<div class="filemgr-content"></div>' +
      '<div class="statusbar"><div class="status-cell filled">4 个项目</div></div>';

    var win = createWindow({
      title: '我的电脑',
      icon:  ICON.mycomputer16,
      width: 520,
      height: 400,
      body:  body,
      menubar: ['文件(F)', '编辑(E)', '查看(V)', '帮助(H)'],
      statusbar: true
    });

    renderMyComputer(body, win);
  }

  function renderMyComputer(body, win) {
    var content = body.querySelector('.filemgr-content');
    var status  = win.el.querySelector('[data-role="status-text"]');
    var entries = [
      { icon: ICON.driveA16, label: '3.5 软盘 (A:)',  type: 'drive', target: null },
      { icon: ICON.driveC16, label: '本地硬盘 (C:)',   type: 'drive', target: 'Program Files' },
      { icon: ICON.driveD16, label: 'CD 光盘 (D:)',    type: 'drive', target: null },
      { icon: ICON.folder,   label: '我的文档',         type: 'folder', target: 'My Documents' }
    ];
    content.innerHTML = entries.map(function(e){
      return '<div class="fmgr-item" data-label="' + esc(e.label) + '" data-target="' + (e.target || '') + '">'
           +   '<div class="ficon">' + e.icon + '</div>'
           +   '<div class="fname">' + esc(e.label) + '</div>'
           + '</div>';
    }).join('');
    if (status) status.textContent = entries.length + ' 个项目';

    content.querySelectorAll('.fmgr-item').forEach(function(item){
      item.addEventListener('click', function(e){
        e.stopPropagation();
        content.querySelectorAll('.fmgr-item').forEach(function(x){ x.classList.remove('selected'); });
        item.classList.add('selected');
      });
      item.addEventListener('dblclick', function(){
        var target = item.dataset.target;
        if (target) openFolderView(target, win, body);
        else showDialog({
          title: '无法访问驱动器',
          icon:  ICON.warn,
          text:  '<h3>驱动器不可用</h3>该驱动器当前没有可用介质。',
          buttons: [{ label: '确定' }]
        });
      });
    });
  }

  function openRecycleBin() {
    var body = document.createElement('div');
    body.className = 'filemgr';
    body.style.height = '100%';
    body.innerHTML =
      '<div class="filemgr-toolbar">' +
        '<div class="tool-btn"><div class="tool-icon">' + ICON.recycle16 + '</div>清空回收站</div>' +
        '<div class="tool-btn"><div class="tool-icon"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 3a5 5 0 11-5 5M3 8V4M3 4h4" stroke="#000080" stroke-width="1.5" fill="none"/></svg></div>恢复</div>' +
      '</div>' +
      '<div class="filemgr-content">' +
        '<div class="fmgr-item" style="grid-column:1/-1;text-align:center;padding:30px;">' +
          '<div class="empty-trash">' + ICON.recycle + '</div>' +
          '<div style="margin-top:8px;font-size:12px;">回收站是空的</div>' +
        '</div>' +
      '</div>' +
      '<div class="statusbar"><div class="status-cell filled">回收站 — 0 个项目</div></div>';
    createWindow({
      title: '回收站',
      icon:  ICON.recycle16,
      width: 420,
      height: 320,
      body:  body,
      menubar: ['文件(F)', '编辑(E)', '查看(V)', '帮助(H)'],
      statusbar: true
    });
  }

  function openFolderView(folderName, parentWin, parentBody) {
    var folder = state.files[folderName];
    if (!folder) {
      showDialog({
        title: '文件夹不存在',
        icon:  ICON.error,
        text:  '<h3>找不到该文件夹</h3>路径 ' + esc(folderName) + ' 不存在。',
        buttons: [{ label: '确定' }]
      });
      return;
    }

    var body = parentBody;
    var content = body.querySelector('.filemgr-content');
    if (!content) {
      content = document.createElement('div');
      content.className = 'filemgr-content';
      body.appendChild(content);
    }
    var addrInput = body.querySelector('.filemgr-address input');
    if (addrInput) addrInput.value = folderName;
    var status = parentWin ? parentWin.el.querySelector('[data-role="status-text"]') : null;

    var items = Object.keys(folder.children).map(function(name){
      return [name, folder.children[name]];
    });
    content.innerHTML = items.map(function(pair){
      var name = pair[0], f = pair[1];
      var isDir = f.type === 'folder';
      var icon  = isDir ? ICON.folder : (f.type === 'exe' ? ICON.exe16 : ICON.doc);
      var size  = isDir ? '(文件夹)' : (f.content ? f.content.length + ' 字节' : (f.desc || ''));
      return '<div class="fmgr-item" data-name="' + esc(name) + '" data-dir="' + (isDir?1:0) + '">'
           +   '<div class="ficon">' + icon + '</div>'
           +   '<div class="fname">' + esc(name) + '</div>'
           +   '<div class="fsize" style="font-size:10px;color:#888;">' + esc(size) + '</div>'
           + '</div>';
    }).join('') || '<div style="grid-column:1/-1;text-align:center;padding:30px;color:#888;font-size:12px;">(空)</div>';

    if (status) status.textContent = items.length + ' 个项目';

    content.querySelectorAll('.fmgr-item').forEach(function(item){
      item.addEventListener('click', function(e){
        e.stopPropagation();
        content.querySelectorAll('.fmgr-item').forEach(function(x){ x.classList.remove('selected'); });
        item.classList.add('selected');
      });
      item.addEventListener('dblclick', function(){
        var name = item.dataset.name;
        var f = folder.children[name];
        if (f.type === 'folder') {
          openFolderView(name, parentWin, parentBody);
          if (parentWin) parentWin.el.querySelector('.titlebar-text').textContent = name;
        } else if (f.type === 'file' && f.content !== undefined) {
          openNotepad(folderName + '/' + name);
        } else if (f.type === 'exe') {
          showDialog({
            title: '无法运行程序',
            icon:  ICON.warn,
            text:  '<h3>' + esc(f.desc || name) + '</h3>这是模拟的可执行程序，没有实际功能。',
            buttons: [{ label: '确定' }]
          });
        }
      });
    });
  }

  // ================== 画图 ==================
  function openPaint() {
    var body = document.createElement('div');
    body.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;';
    body.innerHTML =
      '<div class="paint-toolbar"></div>' +
      '<div class="paint-colors"></div>' +
      '<div class="paint-canvas-wrap" style="flex:1;">' +
        '<canvas class="paint-canvas" width="600" height="400"></canvas>' +
      '</div>';

    var win = createWindow({
      title: '未命名 - 画图',
      icon:  ICON.paint16,
      width: 640,
      height: 480,
      body:  body,
      menubar: ['文件(F)', '编辑(E)', '图像(I)', '帮助(H)'],
      statusbar: true
    });

    var canvas = body.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    var tools = [
      { id: 'pencil', icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 13l1-3L12 2l2 2L6 12l-3 1z" fill="#ffd966" stroke="#806000"/></svg>', name: '铅笔' },
      { id: 'brush',  icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 12l7-7 2 2-7 7-4 1 2-3z" fill="#808080"/><path d="M11 5l2 2" stroke="#fff" stroke-width=".6"/></svg>', name: '画笔' },
      { id: 'eraser', icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="4" y="6" width="8" height="6" rx="1" fill="#fff" stroke="#404040" transform="rotate(-20 8 9)"/></svg>', name: '橡皮' },
      { id: 'line',   icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><line x1="3" y1="13" x2="13" y2="3" stroke="#000" stroke-width="1.5"/></svg>', name: '直线' },
      { id: 'rect',   icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="4" width="10" height="8" fill="none" stroke="#000" stroke-width="1.5"/></svg>', name: '矩形' },
      { id: 'clear',  icon: '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#808080"/><path d="M4 4l8 8M12 4l-8 8" stroke="#c00"/></svg>', name: '清空' }
    ];
    var toolbar = body.querySelector('.paint-toolbar');
    var currentTool = 'pencil';
    tools.forEach(function(t){
      var b = document.createElement('div');
      b.className = 'ptool' + (t.id === 'pencil' ? ' selected' : '');
      b.textContent = t.icon;
      b.title = t.name;
      b.addEventListener('click', function(){
        if (t.id === 'clear') {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          return;
        }
        toolbar.querySelectorAll('.ptool').forEach(function(x){ x.classList.remove('selected'); });
        b.classList.add('selected');
        currentTool = t.id;
      });
      toolbar.appendChild(b);
    });

    var colors = ['#000000','#808080','#800000','#ff0000','#808000','#ffff00',
                  '#008000','#00ff00','#008080','#00ffff','#000080','#0000ff',
                  '#800080','#ff00ff','#ffffff'];
    var colorBar = body.querySelector('.paint-colors');
    colorBar.innerHTML = '<label>颜色</label>';
    var currentColor = '#000000';
    colors.forEach(function(c){
      var sw = document.createElement('div');
      sw.className = 'pcolor' + (c === currentColor ? ' selected' : '');
      sw.style.background = c;
      sw.style.borderColor = c === '#ffffff' ? '#888' : c;
      sw.addEventListener('click', function(){
        colorBar.querySelectorAll('.pcolor').forEach(function(x){ x.classList.remove('selected'); });
        sw.classList.add('selected');
        currentColor = c;
      });
      colorBar.appendChild(sw);
    });

    var drawing = false, sx = 0, sy = 0, shapeSnapshot = null;
    function pos(e){
      var r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    canvas.addEventListener('mousedown', function(e){
      drawing = true;
      var p = pos(e);
      sx = p[0]; sy = p[1];
      if (currentTool === 'line' || currentTool === 'rect') {
        shapeSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
      ctx.beginPath();
      ctx.lineWidth = currentTool === 'brush' ? 4 : 2;
      ctx.lineCap = 'round';
      ctx.strokeStyle = currentTool === 'eraser' ? '#fff' : currentColor;
      ctx.fillStyle = currentColor;
      if (currentTool === 'pencil' || currentTool === 'brush' || currentTool === 'eraser') {
        ctx.lineTo(sx, sy);
      }
    });
    canvas.addEventListener('mousemove', function(e){
      if (!drawing) return;
      var p = pos(e);
      if (currentTool === 'line') {
        ctx.putImageData(shapeSnapshot, 0, 0);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
      } else if (currentTool === 'rect') {
        ctx.putImageData(shapeSnapshot, 0, 0);
        ctx.strokeRect(sx, sy, p[0] - sx, p[1] - sy);
      } else {
        ctx.lineTo(p[0], p[1]);
        ctx.stroke();
      }
    });
    document.addEventListener('mouseup', function(){ drawing = false; });
  }

  // ================== 命令提示符 ==================
  function openCmd() {
    var body = document.createElement('div');
    body.className = 'cmd-body';
    body.innerHTML = '<div class="cmd-line"><span class="cmd-prompt">C:\\&gt;</span></div>';

    var win = createWindow({
      title: '命令提示符',
      icon:  ICON.cmd16,
      width: 520,
      height: 320,
      body:  body,
      statusbar: true
    });

    var inputLine = null;

    function prompt() {
      var ln = document.createElement('div');
      ln.className = 'cmd-line';
      ln.innerHTML = '<span class="cmd-prompt">C:\\&gt;</span><input class="cmd-input" autocomplete="off" spellcheck="false">';
      var inp = ln.querySelector('input');
      inputLine = inp;
      body.appendChild(ln);
      inp.focus();
      body.scrollTop = body.scrollHeight;
      inp.addEventListener('keydown', function(e){
        if (e.key === 'Enter') {
          var cmd = inp.value.trim();
          inp.value = '';
          var echo = document.createElement('div');
          echo.className = 'cmd-line';
          echo.textContent = 'C:\\> ' + cmd;
          body.insertBefore(echo, ln);
          ln.remove();
          runCmd(cmd);
          prompt();
        }
      });
    }

    function runCmd(cmdStr) {
      var out = [];
      var parts = cmdStr.trim().split(/\s+/);
      var cmd = (parts[0] || '').toLowerCase();
      switch (cmd) {
        case '':
          break;
        case 'cls':
          body.innerHTML = '';
          return;
        case 'help':
        case '?':
          out.push('可用命令:');
          out.push('  HELP      显示此列表');
          out.push('  DIR       显示当前目录文件');
          out.push('  CD        切换目录');
          out.push('  VER       显示版本号');
          out.push('  DATE      显示日期');
          out.push('  TIME      显示时间');
          out.push('  ECHO      回显文本');
          out.push('  PING      模拟网络延迟');
          out.push('  CLS       清屏');
          out.push('  EXIT      退出命令提示符');
          break;
        case 'ver':
          out.push('Windows 95 [Version 4.00.950]');
          break;
        case 'date':
          out.push('今天的日期是 ' + new Date().toLocaleDateString('zh-CN'));
          break;
        case 'time':
          out.push('现在的时间是 ' + new Date().toLocaleTimeString('zh-CN'));
          break;
        case 'echo':
          out.push(parts.slice(1).join(' ') || '(回显关闭)');
          break;
        case 'ping': {
          var host = parts[1] || 'newera.cn';
          out.push('正在 Ping ' + host + ' ...');
          setTimeout(function(){
            ['Reply from ' + host + ': bytes=32 time=12ms TTL=64',
             'Reply from ' + host + ': bytes=32 time=11ms TTL=64',
             '',
             'Ping 统计信息:',
             '  数据包: 已发送 = 4, 已接收 = 4, 丢失 = 0'
            ].forEach(function(l){
              var d = document.createElement('div');
              d.className = 'cmd-line';
              d.textContent = l;
              body.appendChild(d);
            });
          }, 600);
          out.length = 0;
          break;
        }
        case 'dir':
          out.push(' 驱动器 C 中的卷没有标签');
          out.push(' 目录: C:\\WINDOWS');
          out.push('');
          var winFiles = state.files['Windows'];
          if (winFiles) {
            Object.keys(winFiles.children).forEach(function(n){
              var dt = new Date().toLocaleDateString('zh-CN');
              out.push('  ' + n.padEnd(18) + ' <DIR>  ' + dt);
            });
          }
          out.push('        2 个目录        1 个文件');
          break;
        case 'cd':
          out.push('当前目录: C:\\WINDOWS');
          break;
        case 'exit':
          closeWindow(win.id);
          return;
        default:
          out.push(cmd + ' 不是内部或外部命令,也不是可运行的程序');
          out.push('键入 HELP 可获得帮助。');
      }
      out.forEach(function(l){
        var d = document.createElement('div');
        d.className = 'cmd-line';
        d.textContent = l;
        body.appendChild(d);
      });
      body.scrollTop = body.scrollHeight;
    }

    prompt();
  }

  // ================== 系统属性 ==================
  function openSysProps() {
    var body = document.createElement('div');
    body.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;padding:4px;';
    body.innerHTML =
      '<div class="sysprops-tabs">' +
        '<div class="tab active" data-tab="general">常规</div>' +
        '<div class="tab" data-tab="performance">性能</div>' +
        '<div class="tab" data-tab="appearance">外观</div>' +
      '</div>' +
      '<div class="sysprops-content"></div>' +
      '<div class="dialog-btns" style="padding:6px;">' +
        '<button class="btn95" id="sp-ok">确定</button>' +
        '<button class="btn95" id="sp-apply">应用</button>' +
        '<button class="btn95" id="sp-cancel">取消</button>' +
      '</div>';

    var win = createWindow({
      title: '系统属性',
      icon:  ICON.props16,
      width: 460,
      height: 380,
      body:  body,
      statusbar: true
    });

    var content = body.querySelector('.sysprops-content');
    var tabs = body.querySelectorAll('.tab');
    var views = {
      general:
        '<h4>计算机名</h4>' +
        '<div class="prop-row"><span class="prop-label">计算机名:</span><input type="text" value="PC-WIN95" readonly></div>' +
        '<h4>计算机类型</h4>' +
        '<div class="prop-row"><span class="prop-label">制造商:</span><span>Microsoft Corporation</span></div>' +
        '<div class="prop-row"><span class="prop-label">型号:</span><span>Windows 95</span></div>' +
        '<h4>注册信息</h4>' +
        '<div class="prop-row"><span class="prop-label">注册给:</span><span>NewEra</span></div>',
      performance:
        '<h4>处理器速度</h4>' +
        '<div class="prop-row"><span class="prop-label">速度:</span><input type="range" min="50" max="100" value="100"><span style="width:40px;">100%</span></div>' +
        '<h4>图形</h4>' +
        '<div class="check-row"><input type="checkbox" checked><span>硬件加速</span></div>' +
        '<div class="check-row"><input type="checkbox" checked><span>平滑滚动</span></div>' +
        '<div class="check-row"><input type="checkbox"><span>视觉特效（动画）</span></div>',
      appearance:
        '<h4>配色方案</h4>' +
        '<div class="color-grid">' +
          ['#000080|#c0c0c0','#2a5298|#c0c0c0','#38761c|#c0c0c0','#7b4c3e|#c0c0c0',
           '#545454|#c0c0c0','#8f4491|#c0c0c0','#147b8f|#c0c0c0','#2c2c2c|#c0c0c0']
          .map(function(c, i){
            var p = c.split('|');
            return '<div class="color-swatch' + (i===0?' selected':'') + '" style="background:linear-gradient(135deg,' + p[0] + ' 50%,' + p[1] + ' 50%)"></div>';
          }).join('') +
        '</div>' +
        '<h4>字体</h4>' +
        '<div class="prop-row"><span class="prop-label">字体:</span><span>MS Sans Serif, 12 磅</span></div>'
    };

    function showTab(name) {
      content.innerHTML = views[name];
      tabs.forEach(function(t){ t.classList.toggle('active', t.dataset.tab === name); });
      if (name === 'appearance') {
        content.querySelectorAll('.color-swatch').forEach(function(s){
          s.addEventListener('click', function(){
            content.querySelectorAll('.color-swatch').forEach(function(x){ x.classList.remove('selected'); });
            s.classList.add('selected');
          });
        });
      }
    }
    tabs.forEach(function(t){
      t.addEventListener('click', function(){ showTab(t.dataset.tab); });
    });
    showTab('general');

    body.querySelector('#sp-ok').addEventListener('click', function(){ closeWindow(win.id); });
    body.querySelector('#sp-apply').addEventListener('click', function(){
      showDialog({
        title: '系统属性',
        icon:  ICON.ok,
        text:  '<h3>已应用更改</h3>部分设置将在下次注销时生效。',
        buttons: [{ label: '确定' }]
      });
    });
    body.querySelector('#sp-cancel').addEventListener('click', function(){ closeWindow(win.id); });
  }

  // ================== 关于对话框 ==================
  function showAbout() {
    showDialog({
      title: '关于 Windows',
      icon:  ICON.info16,
      text:
        '<div class="about-body">' +
          '<div class="about-logo">' + ICON.mycomputer + '</div>' +
          '<h3>Microsoft Windows 95</h3>' +
          '<p>版本 4.00.950</p>' +
          '<p>版权所有 © 1981-1995 Microsoft Corp.</p>' +
          '<p style="margin-top:10px;color:#555;">这是 NewEra 模拟器版本，仅供学习演示。</p>' +
        '</div>',
      buttons: [{ label: '确定' }]
    });
  }

  // ================== 注销流程 ==================
  function logoutFlow() {
    closeStartMenu();
    showDialog({
      title: 'Windows 95',
      icon:  ICON.lock16,
      text:
        '<h3>注销用户</h3>' +
        '<p style="margin:8px 0;">您确定要注销吗？未保存的工作将丢失。</p>' +
        '<label>用户名: <input type="text" class="sunken-white" style="width:140px;" value="NewEra"></label>',
      buttons: [
        { label: '是(Y)', action: doLogout },
        { label: '取消' }
      ]
    });

    function doLogout() {
      var lock = document.getElementById('lock-screen');
      lock.style.display = 'flex';
      document.getElementById('lock-msg').textContent = '正在注销用户…';
      Object.keys(state.windows).forEach(function(id){ closeWindow(id); });
      setTimeout(function(){
        lock.style.display = 'none';
        desktop.classList.remove('visible');
        taskbar.classList.remove('visible');
        runBootSequence();
      }, 1800);
    }
  }

  // ================== 关机流程 ==================
  function shutdownFlow() {
    closeStartMenu();
    showDialog({
      title: '关闭计算机',
      icon:  ICON.off16,
      text:
        '<h3>关闭计算机</h3>' +
        '<p style="margin:8px 0;">您确定要关闭计算机吗？</p>' +
        '<div style="display:flex;flex-direction:column;gap:4px;">' +
          '<label class="check-row"><input type="radio" name="shopt" value="off" checked> 关闭</label>' +
          '<label class="check-row"><input type="radio" name="shopt" value="reboot"> 重新启动</label>' +
          '<label class="check-row"><input type="radio" name="shopt" value="dos"> 重新启动到 MS-DOS</label>' +
        '</div>',
      buttons: [
        { label: '是(Y)', action: doShutdown },
        { label: '取消' }
      ]
    });

    function doShutdown() {
      var opt = document.querySelector('input[name="shopt"]:checked');
      opt = opt ? opt.value : 'off';
      var screen = document.getElementById('shutdown-screen');
      var msg = document.getElementById('shutdown-msg');
      screen.style.display = 'flex';
      Object.keys(state.windows).forEach(function(id){ closeWindow(id); });

      if (opt === 'off') {
        msg.textContent = '（按 Enter 重新开机）';
        var onEnter = function(e){
          if (e.key === 'Enter') {
            screen.style.display = 'none';
            document.removeEventListener('keydown', onEnter);
            desktop.classList.remove('visible');
            taskbar.classList.remove('visible');
            runBootSequence();
          }
        };
        document.addEventListener('keydown', onEnter);
      } else {
        msg.textContent = '正在' + (opt === 'reboot' ? '重启' : '切换到 MS-DOS') + '…';
        setTimeout(function(){
          screen.style.display = 'none';
          desktop.classList.remove('visible');
          taskbar.classList.remove('visible');
          runBootSequence();
        }, 1500);
      }
    }
  }

  // ================== 启动 ==================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runBootSequence);
  } else {
    runBootSequence();
  }

})();
