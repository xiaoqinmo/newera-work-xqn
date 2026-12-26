#!/usr/bin/env bash
# 构建 NeverClose.exe —— Windows PE32 GUI 程序（无控制台）
# 用法：bash build.sh
# 依赖任一交叉编译器：x86_64-w64-mingw32-gcc（mingw-w64）或 zig（zig cc）
set -euo pipefail
cd "$(dirname "$0")"

SRC="neverclose.c"
OUT="NeverClose.exe"
LIBS=(-luser32 -lgdi32)

if command -v x86_64-w64-mingw32-gcc >/dev/null 2>&1; then
  echo "[build] x86_64-w64-mingw32-gcc"
  x86_64-w64-mingw32-gcc -O2 -Wall -Wextra -s -mwindows "$SRC" -o "$OUT" "${LIBS[@]}"
elif command -v zig >/dev/null 2>&1; then
  echo "[build] zig cc -> x86_64-windows-gnu"
  zig cc -target x86_64-windows-gnu -O2 -Wall -Wextra "$SRC" -o "$OUT" "${LIBS[@]}" -Wl,--subsystem,windows
elif [ -x "${ZIG:-$HOME/zig-linux-x86_64-0.13.0/zig}" ]; then
  ZIGBIN="${ZIG:-$HOME/zig-linux-x86_64-0.13.0/zig}"
  echo "[build] $ZIGBIN cc -> x86_64-windows-gnu"
  "$ZIGBIN" cc -target x86_64-windows-gnu -O2 -Wall -Wextra "$SRC" -o "$OUT" "${LIBS[@]}" -Wl,--subsystem,windows
else
  echo "[build] 找不到交叉编译器：请安装 mingw-w64（x86_64-w64-mingw32-gcc）或 zig" >&2
  exit 1
fi

echo "[build] 完成：$OUT"
ls -l "$OUT"
