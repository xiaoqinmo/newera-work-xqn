/*
 * NeverClose —— 一个永远关不掉的 Windows 小弹窗
 * ------------------------------------------------------------
 * 行为：
 *   - 启动后在屏幕中央弹出一个窗口；
 *   - 点标题栏的 ×、按 Alt+F4、用系统菜单关闭、或点窗口里的「关闭」按钮，
 *     当前窗口都不会消失，而是立刻再生成两个错位摆放的同类窗口；
 *   - 窗口总数达到 64 个后不再增长，但依然关不掉；
 *   - 按 Ctrl+Alt+Shift+Q 一次性关闭全部窗口并退出进程。
 *
 * 编译（任选其一）：
 *   x86_64-w64-mingw32-gcc -O2 -Wall -Wextra -mwindows neverclose.c -o NeverClose.exe -luser32 -lgdi32
 *   zig cc -target x86_64-windows-gnu -O2 -Wall -Wextra neverclose.c -o NeverClose.exe -luser32 -lgdi32 -Wl,--subsystem,windows
 *
 * 说明：纯娱乐小程序，不写注册表、不联网、不修改系统任何设置；
 *       任务管理器结束进程即可退出。
 */

#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0601
#endif

#ifndef UNICODE
#define UNICODE
#endif
#ifndef _UNICODE
#define _UNICODE
#endif
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif

#include <windows.h>

#define MAX_WINDOWS 64
#define HOTKEY_ID   1
#define TIMER_ID    1

#define CLIENT_W 440
#define CLIENT_H 252

#define IDC_TITLE  1001
#define IDC_BODY   1002
#define IDC_STATUS 1003
#define IDC_CLOSE  1004

static const wchar_t kClass[] = L"NeverCloseWndClass";
static const wchar_t kTitle[] = L"\u5173\u4e0d\u6389\u7684\u5c0f\u7a97";

static HWND g_windows[MAX_WINDOWS];
static int  g_count   = 0;
static int  g_cascade = 0;
static BOOL g_exiting = FALSE;

static HINSTANCE g_inst = NULL;
static int       g_winW = 440;
static int       g_winH = 280;

static HFONT    g_fTitle  = NULL;
static HFONT    g_fBody   = NULL;
static HFONT    g_fSmall  = NULL;
static HFONT    g_fButton = NULL;
static HBRUSH   g_bg      = NULL;
static COLORREF g_cBg, g_cInk, g_cMuted, g_cAccent, g_cAccentDown;

static LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam);

/* 从窗口表里摘掉一个窗口（按值交换删除） */
static void RemoveWindow(HWND hwnd)
{
    int i;
    for (i = 0; i < g_count; i++) {
        if (g_windows[i] == hwnd) {
            g_windows[i] = g_windows[g_count - 1];
            g_count--;
            return;
        }
    }
}

/* 把所有窗口左下角的计数刷新成当前窗口数量 */
static void RefreshStatus(void)
{
    wchar_t buf[64];
    int i;
    wsprintfW(buf, L"\u7a97\u53e3\u6570\u91cf %d / %d", g_count, MAX_WINDOWS);
    for (i = 0; i < g_count; i++) {
        SetDlgItemTextW(g_windows[i], IDC_STATUS, buf);
    }
}

/* 阶梯式错位坐标：每开一个新窗口就往下、往右挪一点，共 12 档循环 */
static void CascadePos(int *outX, int *outY)
{
    RECT wa;
    int idx, px, py, maxX, maxY;

    SystemParametersInfoW(SPI_GETWORKAREA, 0, &wa, 0);

    idx = g_cascade % 12;
    g_cascade++;

    px = wa.left + 48 + idx * 26;
    py = wa.top + 36 + idx * 22;

    maxX = wa.right - g_winW - 12;
    maxY = wa.bottom - g_winH - 12;
    if (px > maxX) px = maxX;
    if (py > maxY) py = maxY;
    if (px < wa.left) px = wa.left;
    if (py < wa.top) py = wa.top;

    *outX = px;
    *outY = py;
}

static HWND CreateOne(int x, int y)
{
    DWORD style = WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX;
    HWND hwnd;

    if (g_count >= MAX_WINDOWS) return NULL;

    hwnd = CreateWindowExW(0, kClass, kTitle, style,
                           x, y, g_winW, g_winH,
                           NULL, NULL, g_inst, NULL);
    if (!hwnd) return NULL;

    g_windows[g_count++] = hwnd;
    ShowWindow(hwnd, SW_SHOWNORMAL);
    UpdateWindow(hwnd);
    return hwnd;
}

/* 裂变：一次叫来两个新窗口（到上限就停） */
static void SpawnTwo(void)
{
    int i;
    if (g_exiting) return;
    if (g_count >= MAX_WINDOWS) return;

    for (i = 0; i < 2 && g_count < MAX_WINDOWS; i++) {
        int x, y;
        CascadePos(&x, &y);
        CreateOne(x, y);
    }
    RefreshStatus();
}

static BOOL HotkeyDown(void)
{
    return (GetAsyncKeyState(VK_CONTROL) & 0x8000) &&
           (GetAsyncKeyState(VK_MENU)    & 0x8000) &&
           (GetAsyncKeyState(VK_SHIFT)   & 0x8000) &&
           (GetAsyncKeyState('Q')        & 0x8000);
}

/* 退出：销毁全部窗口并结束消息循环 */
static void ExitAll(void)
{
    int guard = 0;

    if (g_exiting) return;
    g_exiting = TRUE;

    KillTimer(NULL, TIMER_ID);
    UnregisterHotKey(NULL, HOTKEY_ID);

    while (g_count > 0 && guard++ < MAX_WINDOWS * 2) {
        DestroyWindow(g_windows[g_count - 1]); /* WM_DESTROY 里会把它从表里摘掉 */
    }
    PostQuitMessage(0);
}

static LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam)
{
    switch (msg) {
    case WM_CREATE: {
        HWND hTitle, hBody, hStatus, hBtn;

        hTitle = CreateWindowExW(0, L"STATIC",
            L"\u8fd9\u4e2a\u7a97\u53e3\uff0c\u5173\u4e0d\u6389\u3002",
            WS_CHILD | WS_VISIBLE | SS_LEFT,
            30, 40, CLIENT_W - 60, 40, hwnd, (HMENU)(INT_PTR)IDC_TITLE, g_inst, NULL);
        SendMessageW(hTitle, WM_SETFONT, (WPARAM)g_fTitle, TRUE);

        hBody = CreateWindowExW(0, L"STATIC",
            L"\u70b9\u53f3\u4e0a\u89d2\u7684 \u00d7\u3001Alt+F4\uff0c\u6216\u8005\u4e0b\u9762\u7684\u300c\u5173\u95ed\u300d\u6309\u94ae\u2014\u2014\r\n"
            L"\u5b83\u4e0d\u4f1a\u6d88\u5931\uff0c\u8fd8\u4f1a\u7acb\u523b\u53eb\u6765\u4e24\u4e2a\u4e00\u6a21\u4e00\u6837\u7684\u540c\u4f34\u3002\r\n"
            L"\u60f3\u5168\u90e8\u9000\u51fa\uff1a\u6309 Ctrl + Alt + Shift + Q\u3002",
            WS_CHILD | WS_VISIBLE | SS_LEFT,
            30, 90, CLIENT_W - 60, 86, hwnd, (HMENU)(INT_PTR)IDC_BODY, g_inst, NULL);
        SendMessageW(hBody, WM_SETFONT, (WPARAM)g_fBody, TRUE);

        hStatus = CreateWindowExW(0, L"STATIC", L"",
            WS_CHILD | WS_VISIBLE | SS_LEFT,
            30, 196, 220, 24, hwnd, (HMENU)(INT_PTR)IDC_STATUS, g_inst, NULL);
        SendMessageW(hStatus, WM_SETFONT, (WPARAM)g_fSmall, TRUE);

        hBtn = CreateWindowExW(0, L"BUTTON",
            L"\u5173\u95ed",
            WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_OWNERDRAW,
            CLIENT_W - 30 - 108, 186, 108, 42, hwnd, (HMENU)(INT_PTR)IDC_CLOSE, g_inst, NULL);
        SendMessageW(hBtn, WM_SETFONT, (WPARAM)g_fButton, TRUE);
        return 0;
    }

    case WM_COMMAND:
        if (LOWORD(wParam) == IDC_CLOSE) {
            SpawnTwo();          /* 「关闭」按钮：不关，裂变 */
            return 0;
        }
        break;

    case WM_CLOSE:
        SpawnTwo();              /* 任务栏关闭 / 其他 WM_CLOSE：不关，裂变 */
        return 0;

    case WM_SYSCOMMAND:
        if ((wParam & 0xFFF0) == SC_CLOSE) {
            SpawnTwo();          /* 标题栏 × 、Alt+F4、系统菜单关闭：不关，裂变 */
            return 0;
        }
        break;

    case WM_PAINT: {
        PAINTSTRUCT ps;
        HDC dc = BeginPaint(hwnd, &ps);
        HRGN rgn = CreateRoundRectRgn(30, 22, 78, 29, 8, 8);
        HBRUSH bar = CreateSolidBrush(g_cAccent);
        FillRgn(dc, rgn, bar);
        DeleteObject(bar);
        DeleteObject(rgn);
        EndPaint(hwnd, &ps);
        return 0;
    }

    case WM_CTLCOLORSTATIC: {
        HDC dc = (HDC)wParam;
        HWND ctl = (HWND)lParam;
        int id = GetDlgCtrlID(ctl);

        SetBkMode(dc, TRANSPARENT);
        if (id == IDC_TITLE) {
            SetTextColor(dc, g_cInk);
        } else if (id == IDC_STATUS) {
            SetTextColor(dc, g_cAccent);
        } else {
            SetTextColor(dc, g_cMuted);
        }
        return (LRESULT)(INT_PTR)g_bg;
    }

    case WM_DRAWITEM: {
        const DRAWITEMSTRUCT *dis = (const DRAWITEMSTRUCT *)lParam;
        HDC dc;
        RECT rc;
        HBRUSH br;
        HRGN rgn;
        HFONT old;
        wchar_t txt[32];
        BOOL down;

        if (!dis || dis->CtlID != IDC_CLOSE) break;

        dc = dis->hDC;
        rc = dis->rcItem;
        FillRect(dc, &rc, g_bg);

        down = (dis->itemState & ODS_SELECTED) != 0;
        br = CreateSolidBrush(down ? g_cAccentDown : g_cAccent);
        rgn = CreateRoundRectRgn(rc.left, rc.top, rc.right + 1, rc.bottom + 1, 22, 22);
        FillRgn(dc, rgn, br);
        DeleteObject(rgn);
        DeleteObject(br);

        txt[0] = 0;
        GetWindowTextW(dis->hwndItem, txt, 32);
        SetBkMode(dc, TRANSPARENT);
        SetTextColor(dc, RGB(255, 255, 255));
        old = (HFONT)SelectObject(dc, g_fButton);
        DrawTextW(dc, txt, -1, &rc, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
        SelectObject(dc, old);
        return TRUE;
    }

    case WM_DESTROY:
        RemoveWindow(hwnd);
        return 0;

    default:
        break;
    }

    return DefWindowProcW(hwnd, msg, wParam, lParam);
}

int WINAPI WinMain(HINSTANCE inst, HINSTANCE prev, LPSTR cmd, int show)
{
    WNDCLASSEXW wc;
    RECT wa, rc;
    DWORD style;
    MSG msg;
    int x, y;

    (void)prev;
    (void)cmd;
    (void)show;

    g_inst = inst;

    g_cBg         = RGB(0xF7, 0xF1, 0xE6);
    g_cInk        = RGB(0x1E, 0x2A, 0x25);
    g_cMuted      = RGB(0x4C, 0x57, 0x50);
    g_cAccent     = RGB(0xC2, 0x53, 0x2E);
    g_cAccentDown = RGB(0x9A, 0x3E, 0x20);
    g_bg          = CreateSolidBrush(g_cBg);

    g_fTitle  = CreateFontW(-27, 0, 0, 0, FW_BOLD, FALSE, FALSE, FALSE,
                            DEFAULT_CHARSET, OUT_TT_PRECIS, CLIP_DEFAULT_PRECIS,
                            CLEARTYPE_QUALITY, DEFAULT_PITCH | FF_DONTCARE,
                            L"Microsoft YaHei UI");
    g_fBody   = CreateFontW(-16, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
                            DEFAULT_CHARSET, OUT_TT_PRECIS, CLIP_DEFAULT_PRECIS,
                            CLEARTYPE_QUALITY, DEFAULT_PITCH | FF_DONTCARE,
                            L"Microsoft YaHei UI");
    g_fSmall  = CreateFontW(-13, 0, 0, 0, FW_NORMAL, FALSE, FALSE, FALSE,
                            DEFAULT_CHARSET, OUT_TT_PRECIS, CLIP_DEFAULT_PRECIS,
                            CLEARTYPE_QUALITY, DEFAULT_PITCH | FF_DONTCARE,
                            L"Microsoft YaHei UI");
    g_fButton = CreateFontW(-15, 0, 0, 0, FW_SEMIBOLD, FALSE, FALSE, FALSE,
                            DEFAULT_CHARSET, OUT_TT_PRECIS, CLIP_DEFAULT_PRECIS,
                            CLEARTYPE_QUALITY, DEFAULT_PITCH | FF_DONTCARE,
                            L"Microsoft YaHei UI");

    style = WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX;
    SetRect(&rc, 0, 0, CLIENT_W, CLIENT_H);
    AdjustWindowRectEx(&rc, style, FALSE, 0);
    g_winW = rc.right - rc.left;
    g_winH = rc.bottom - rc.top;

    ZeroMemory(&wc, sizeof wc);
    wc.cbSize        = sizeof wc;
    wc.style         = CS_HREDRAW | CS_VREDRAW;
    wc.lpfnWndProc   = WndProc;
    wc.hInstance     = inst;
    wc.hIcon         = LoadIconW(NULL, IDI_WARNING);
    wc.hIconSm       = LoadIconW(NULL, IDI_WARNING);
    wc.hCursor       = LoadCursorW(NULL, IDC_ARROW);
    wc.hbrBackground = g_bg;
    wc.lpszClassName = kClass;
    if (!RegisterClassExW(&wc)) return 1;

    SystemParametersInfoW(SPI_GETWORKAREA, 0, &wa, 0);
    x = wa.left + ((wa.right - wa.left) - g_winW) / 2;
    y = wa.top + ((wa.bottom - wa.top) - g_winH) / 2;
    if (x < wa.left) x = wa.left;
    if (y < wa.top) y = wa.top;

    if (!CreateOne(x, y)) return 2;
    RefreshStatus();

    /* 退出热键：注册成功最好，注册失败也没关系，下面的定时器轮询会兜底 */
    RegisterHotKey(NULL, HOTKEY_ID, MOD_CONTROL | MOD_ALT | MOD_SHIFT | MOD_NOREPEAT, 'Q');
    SetTimer(NULL, TIMER_ID, 40, NULL);

    while (GetMessageW(&msg, NULL, 0, 0) > 0) {
        if (msg.message == WM_HOTKEY && msg.wParam == HOTKEY_ID) {
            ExitAll();
            continue;
        }
        if (msg.message == WM_TIMER && msg.wParam == TIMER_ID) {
            if (HotkeyDown()) ExitAll();
            continue;
        }
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }

    if (g_fTitle)  DeleteObject(g_fTitle);
    if (g_fBody)   DeleteObject(g_fBody);
    if (g_fSmall)  DeleteObject(g_fSmall);
    if (g_fButton) DeleteObject(g_fButton);
    if (g_bg)      DeleteObject(g_bg);

    return (int)msg.wParam;
}
