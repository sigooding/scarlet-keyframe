#!/bin/bash
# Build the game's shaders the way Chrome on Windows does: Chromium's own libGLESv2.dll and Microsoft's d3dcompiler, under Wine.
# run.sh <work folder> [shader names]. Needs: apt-get install wine64 gcc-mingw-w64-x86-64-win32 xvfb libgl1-mesa-dri
set -e; H=$(cd "$(dirname "$0")" && pwd); D=$(mkdir -p "$1" && cd "$1" && pwd); shift || true; V=146.0.10   # the last versions that ship the library as its own file
if [ ! -f "$D/libGLESv2.dll" ]; then
  curl -sS -o "$D/cef.zip" "https://api.nuget.org/v3-flatcontainer/chromiumembeddedframework.runtime.win-x64/$V/chromiumembeddedframework.runtime.win-x64.$V.nupkg"
  python3 -I -c "
import sys, zipfile
z = zipfile.ZipFile(sys.argv[1] + '/cef.zip')
for n in z.namelist():
    b = n.split('/')[-1]
    if b in ('libEGL.dll', 'libGLESv2.dll', 'd3dcompiler_47.dll'): open(sys.argv[1] + '/' + b, 'wb').write(z.read(n))" "$D"; rm "$D/cef.zip"
fi
x86_64-w64-mingw32-gcc -O1 -w -o "$D/fxc.exe" "$H/fxc.c"; NAMES=$(node "$H/dump.mjs" "$D"); cd "$D"
env -i PATH=/usr/bin:/bin:/usr/lib/wine HOME="$D/home" WINEPREFIX="$D/prefix" WINEDEBUG=-all WINEDLLOVERRIDES="d3dcompiler_47=n;mscoree=;mshtml=" LANG=C.UTF-8 LIBGL_ALWAYS_SOFTWARE=1 \
  xvfb-run -a -s "-screen 0 640x480x24" /usr/lib/wine/wine64 fxc.exe ${@:-$NAMES} 2>&1 | grep -v "^\s*$\|SwapChain"   # a warning (X4000 and the like) is on the same line as its result: never filter on it
