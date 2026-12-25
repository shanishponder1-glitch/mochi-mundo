#!/usr/bin/env bash
# Real-Android checks: first the debuggable test build (plugins), then the signed build opens, keeps progress and updates.
set -u
PKG=app.mochimundo.che; mkdir -p screens
fail() { # says what was on the screen, so the log alone is enough to understand a failure
  echo "FAILED: $1"; adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp"; adb exec-out screencap -p > screens/failed.png
  for f in $(ls -t screens/*.xml 2>/dev/null | head -1); do echo "on screen ($f):"; grep -oE '(text|content-desc)="[^"]+"' "$f" | head -60; done
  adb logcat -d | grep -E "Capacitor|CONSOLE|chromium|ANR in|FATAL EXCEPTION" | tail -80; exit 1; }
grant() { adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS; adb shell pm grant $PKG android.permission.RECORD_AUDIO; }
opens() { # waits until the page shows the given text
  for i in $(seq 1 20); do sleep 4; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml > screens/$1.xml
    if grep -q "$2" screens/$1.xml; then sleep 1; adb exec-out screencap -p > screens/$1.png; echo "$1: shows $2"; return 0; fi; done; return 1; }
adb install -r test.apk && grant && adb logcat -c || fail install
adb shell am start -W -n $PKG/.MainActivity; opens first "ברוכה הבאה" || fail "game did not open"
node test/device.mjs || fail "device checks"
adb shell input keyevent HOME; sleep 4; adb shell ls -l /sdcard/Documents/MochiMundo || fail "no automatic backup"
adb shell am force-stop $PKG; adb shell am start -W -n $PKG/.MainActivity; opens welcome "היום באי" || fail "did not reopen"
node test/device.mjs again || fail "progress lost"
opens again "la heladera" || fail "room did not show"
# TEMPORARY: how often does the second opening fail, and what is on the screen then
for n in 1 2 3 4 5 6 7 8; do adb shell am force-stop $PKG; adb shell pm clear $PKG; grant; adb logcat -c; adb shell am start -W -n $PKG/.MainActivity >/dev/null; opens first "ברוכה הבאה" || { echo "ROUND $n first"; (fail round); continue; }
  node test/device.mjs >/dev/null; adb shell input keyevent HOME; sleep 4; adb shell am force-stop $PKG; adb shell am start -W -n $PKG/.MainActivity >/dev/null; opens welcome "היום באי" && echo "ROUND $n ok" || { echo "ROUND $n reopen"; (fail round); }; done
if [ -f mochi-mundo.apk ]; then
  adb uninstall $PKG; adb install mochi-mundo.apk || fail "signed install"; grant
  adb shell am start -W -n $PKG/.MainActivity; opens signed "ברוכה הבאה" || fail "signed build did not open"
  adb install -r mochi-mundo.apk || fail "update over itself"
fi
adb logcat -d | grep -A3 "FATAL EXCEPTION" | grep "$PKG" && fail "crash"
echo "all emulator checks passed"
