# NeverClose —— 一个永远关不掉的 Windows 小弹窗

纯娱乐向的 Windows 桌面小程序：窗口点叉叉、点「关闭」、按 Alt+F4、走系统菜单关闭，统统关不掉，反而会一次裂变出两个新的同类窗口。

> 不写注册表、不联网、不修改系统任何设置、不自启动、不隐藏进程。玩完用任务管理器结束进程即可。

## 文件清单

| 文件 | 说明 |
| --- | --- |
| `NeverClose.exe` | 已编译好的 Windows 64 位 GUI 程序（PE32+，GUI 子系统，无控制台窗口） |
| `neverclose.c` | 全部源码，单文件，只依赖 `user32` / `gdi32` |
| `build.sh` | 一键交叉编译脚本（mingw-w64 或 zig cc） |
| `README.md` | 本说明 |

## 运行方式

1. 把 `NeverClose.exe` 拷到 Windows 机器上（Windows 7 SP1 及以上，64 位）。
2. 双击运行即可，无需安装、无需管理员权限。
3. 首次运行若被 SmartScreen 提示「Windows 已保护你的电脑」，点「更多信息」→「仍要运行」（未做代码签名的自编译程序都会这样提示）。

## 行为说明

- **启动**：屏幕中央出现一个弹窗，标题为「关不掉的小窗」，标题栏带标准叉叉按钮；窗口内有三行说明文字、左下角的窗口计数，以及右下角的「关闭」按钮。
- **点标题栏叉叉**：窗口不会消失，立刻新增两个错位摆放的同类窗口。
- **点「关闭」按钮**：同上，当前窗口不消失，新增两个窗口。
- **按 Alt+F4 / 系统菜单「关闭」/ 任务栏关闭**：同样只是触发裂变，窗口关不掉。
- **错位摆放**：新窗口按 12 档阶梯坐标依次向右下错开，铺满一屏后循环，视觉上像雪花一样散开。
- **数量上限 64**：窗口总数达到 64 个后不再增长，但依旧一个都关不掉，保持满屏。
- **计数显示**：每个窗口左下角实时显示「窗口数量 n / 64」。

## 退出方式

### 方法一：快捷键（推荐）

按 **Ctrl + Alt + Shift + Q**，程序会一次性销毁全部窗口并退出进程。

- 该热键既通过 `RegisterHotKey` 注册，也有 40ms 定时器轮询 `GetAsyncKeyState` 兜底，所以即使热键被别的程序占用也能生效。
- 需要四个键同时按住，稍微按齐一点。

### 方法二：任务管理器结束进程

1. 按 `Ctrl + Shift + Esc` 打开任务管理器（或在任务栏空白处右键 → 任务管理器）。
2. 在「进程」页找到 **NeverClose.exe**（若窗口太多挡住视线，可以先在任务管理器里把它拖到前面，或者用 `Ctrl + F` 搜索）。
3. 选中后点右下角「结束任务」；也可以右键该进程 → 「结束任务」。
4. 如果窗口仍然残留在屏幕上，在任务管理器「详细信息」页确认没有 `NeverClose.exe` 残留，必要时再结束一次。

命令行等价做法：

```bat
taskkill /f /im NeverClose.exe
```

## 从源码重新编译

`build.sh` 会优先用 `x86_64-w64-mingw32-gcc`，找不到就用 `zig cc`：

```bash
# Debian/Ubuntu 安装交叉编译器
sudo apt-get install -y mingw-w64

cd neverclose
bash build.sh
# 输出：NeverClose.exe
```

等价的手工命令：

```bash
x86_64-w64-mingw32-gcc -O2 -Wall -Wextra -s -mwindows neverclose.c -o NeverClose.exe -luser32 -lgdi32

# 或者用 zig
zig cc -target x86_64-windows-gnu -O2 -Wall -Wextra neverclose.c -o NeverClose.exe -luser32 -lgdi32 -Wl,--subsystem,windows
```

编译产物为 PE32+ GUI 子系统程序，`objdump -p NeverClose.exe | grep Subsystem` 应显示 `Windows GUI`，运行时不会弹出黑色控制台窗口。

## 实现要点

- 注册窗口类 `NeverCloseWndClass`，所有窗口共用同一个 `WndProc`。
- 全局数组 `g_windows[64]` 保存窗口句柄，`g_count` 记录当前数量。
- `WM_CLOSE`、`WM_SYSCOMMAND`（`SC_CLOSE`）与「关闭」按钮的 `WM_COMMAND` 全部被拦截：不调用 `DestroyWindow`，改为执行 `SpawnTwo()` 生成两个新窗口。
- 达到 `MAX_WINDOWS`（64）后 `SpawnTwo()` 直接返回，所以数量稳定在 64，同时仍然无法关闭任何窗口。
- 界面用 `CreateFontW` 加载「Microsoft YaHei UI」字体，`WM_DRAWITEM` 自绘圆角按钮，`WM_PAINT` 画一条陶土色小装饰条，配色为米白底 + 墨绿字 + 陶土橙点缀。
- 退出时 `ExitAll()` 先 `KillTimer` / `UnregisterHotKey`，再逐个 `DestroyWindow`，最后 `PostQuitMessage(0)`。

## 注意

- 请只在自己的电脑上或朋友知情的前提下运行，别拿它去整不熟悉的人。
- 窗口很多时界面会明显卡顿，这是正常的（64 个顶层窗口 + 自绘控件）；按退出热键或结束进程即可恢复。
- 程序不会修改系统，不会持久化，重启电脑后不会有任何残留。
