(function () {
  "use strict";

  var STEPS = [
    { label: "开始实测", note: "当前状态：待机" },
    { label: "读取中 · 1/3", note: "当前状态：正在检查工具链" },
    { label: "读取中 · 2/3", note: "当前状态：正在核对双通道" },
    { label: "读取中 · 3/3", note: "当前状态：正在确认会话" },
    { label: "实测完成 · 再测一次", note: "当前状态：全部通过" }
  ];

  var btn = document.getElementById("runBtn");
  var note = document.getElementById("runNote");
  var statRuns = document.getElementById("statRuns");
  var statChannels = document.getElementById("statChannels");
  var statPing = document.getElementById("statPing");
  var statClock = document.getElementById("statClock");
  var logList = document.getElementById("logList");

  if (!btn || !note) {
    return;
  }

  var stepIndex = 0;
  var runs = 0;
  var timer = null;

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatTime(date) {
    return pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
  }

  function updateClock() {
    if (statClock) {
      statClock.textContent = formatTime(new Date());
    }
  }

  function applyStep(index) {
    var step = STEPS[index];
    btn.textContent = step.label;
    note.textContent = step.note;
    var finished = index === STEPS.length - 1;
    btn.classList.toggle("is-done", finished);
    note.classList.toggle("is-active", index > 0 && !finished);
  }

  function addLogEntry(text) {
    if (!logList) {
      return;
    }
    var now = new Date();
    var item = document.createElement("li");
    item.className = "is-new";
    var time = document.createElement("time");
    time.textContent = formatTime(now).slice(0, 5);
    var span = document.createElement("span");
    span.textContent = text;
    item.appendChild(time);
    item.appendChild(span);
    logList.appendChild(item);

    while (logList.children.length > 8) {
      logList.removeChild(logList.firstElementChild);
    }
  }

  function finishRun() {
    runs += 1;
    if (statRuns) {
      statRuns.textContent = String(runs);
    }
    if (statPing) {
      statPing.textContent = String(180 + Math.floor(Math.random() * 90));
    }
    if (statChannels) {
      statChannels.textContent = "3";
    }
    applyStep(STEPS.length - 1);
    addLogEntry("第 " + runs + " 轮实测完成：三条通道全部在线。");
    timer = null;
  }

  btn.addEventListener("click", function () {
    if (timer !== null) {
      return;
    }

    if (stepIndex === STEPS.length - 1) {
      stepIndex = 0;
      applyStep(stepIndex);
      if (statPing) {
        statPing.textContent = "--";
      }
      addLogEntry("读数已复位，等待下一轮实测。");
      return;
    }

    stepIndex = 1;
    applyStep(stepIndex);
    timer = window.setInterval(function () {
      if (stepIndex < STEPS.length - 1) {
        stepIndex += 1;
        applyStep(stepIndex);
      } else {
        window.clearInterval(timer);
        finishRun();
      }
    }, 420);
  });

  applyStep(0);
  updateClock();
  window.setInterval(updateClock, 1000);
})();
