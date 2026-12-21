#!/usr/bin/env bash
# Installs the APK on the emulator, opens it and drives it over the WebView debug-free UI tree.
set -u
PKG=app.mochimundo.che; mkdir -p screens
adb install -r mochi-mundo.apk || exit 1
adb logcat -c
adb shell am start -W -n $PKG/.MainActivity || exit 1
dump() { adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml > screens/$1.xml; adb exec-out screencap -p > screens/$1.png; }
tap() { python3 - "$1" "$2" <<'P'
import re,sys,subprocess
x=open(f"screens/{sys.argv[1]}.xml",encoding="utf8").read()
for m in re.finditer(r"<node [^>]*>",x):
    n=m.group(0)
    if re.search(r'(text|content-desc)="[^"]*'+sys.argv[2],n):
        a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n).groups())
        if c>a and d>b:
            subprocess.run(["adb","shell","input","tap",str((a+c)//2),str((b+d)//2)]); print("tapped",sys.argv[2]); sys.exit(0)
print("not found:",sys.argv[2]); sys.exit(1)
P
}
ok=0
for i in $(seq 1 20); do sleep 5; dump open; grep -q "ברוכה הבאה" screens/open.xml && { ok=1; break; }; done
adb shell input swipe 540 1900 540 300 200; sleep 1; adb shell input swipe 540 1900 540 300 200; sleep 2
dump creator; tap creator "Listo" ; sleep 9; dump home
tap home "Allow" && { sleep 3; dump home2; }
adb shell input keyevent HOME; sleep 5
echo "--- scheduled alarms"; adb shell dumpsys alarm | grep -c "$PKG"
echo "--- backup files"; adb shell ls -l /sdcard/Documents/MochiMundo
adb shell am start -W -n $PKG/.MainActivity; sleep 4; dump again
echo "--- log"; adb logcat -d | grep -E "Capacitor|chromium.*CONSOLE|AndroidRuntime|FATAL" | tail -60
echo "--- texts"; grep -oE 'text="[^"]+"' screens/again.xml | head -40
if adb logcat -d | grep -q "FATAL EXCEPTION.*" && adb logcat -d | grep -A2 "FATAL EXCEPTION" | grep -q "$PKG"; then echo "app crashed"; exit 1; fi
[ $ok = 1 ] || { echo "game did not open"; exit 1; }
grep -q "habitaciones\|heladera" screens/again.xml || { echo "home screen or saved progress missing"; exit 1; }
