#!/usr/bin/env bash
# Real-Android checks: first the debuggable test build (plugins), then the signed build opens, keeps progress and updates.
set -u
PKG=app.mochimundo.che; mkdir -p screens
fail() { # says what was on the screen, so the log alone is enough to understand a failure
  echo "FAILED: $1"; adb shell dumpsys window | grep -E "mCurrentFocus|mFocusedApp"; adb exec-out screencap -p > screens/failed.png
  for f in $(ls -t screens/*.xml 2>/dev/null | head -1); do echo "on screen ($f):"; grep -oE '(text|content-desc)="[^"]+"' "$f" | head -60; done
  adb logcat -d > screens/logcat.txt; grep -aE "$PKG|F DEBUG|F libc|chromium|[Kk]ill|died|ANR in|FATAL|Force stopping|webview" screens/logcat.txt | grep -avE "nativeloader|Capacitor: Handling" | cut -c1-260 | tail -140; exit 1; }
grant() { adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS; adb shell pm grant $PKG android.permission.RECORD_AUDIO; }
# On a freshly started emulator Google Play Services restarts itself, and Android then closes every app that uses its fonts,
# this one too ("depends on provider com.google.android.gms/.fonts…"). Only that exact event is answered by opening the app again.
gmskills() { adb logcat -d | grep -acE "Killing [0-9]+:$PKG/.*depends on provider com.google.android.gms"; }
# The slow emulator's own apps (the launcher) sometimes stop responding, and that message covers the game. It is closed only when it is about another app.
closeanr() { # $1: the screen dump
  local who; who=$(adb shell dumpsys window | grep -oE "Application Not Responding: [A-Za-z0-9_.]+" | head -1 | sed 's/.*: //'); [ -n "$who" ] && [ "$who" != "$PKG" ] || return 0
  local at; at=$(grep -oE 'text="Close app"[^>]*bounds="[^"]+"' "$1" | head -1 | sed -E 's/.*bounds="\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]"/\1 \2 \3 \4/'); [ -n "$at" ] || return 0
  set -- $at; echo "closing the message: $who is not responding"; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); }
opens() { # waits until the page shows the given text ($3: the text after such a reopening; the daily greeting shows only once)
  local seen want="$2"; seen=$(gmskills)
  for i in $(seq 1 20); do sleep 4; if [ "$(gmskills)" -gt "$seen" ]; then seen=$(gmskills); echo "$1: closed by a Play Services restart, opening again"; adb shell am start -W -n $PKG/.MainActivity >/dev/null; want="${3:-$2}"; sleep 4; fi; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml > screens/$1.xml
    if grep -q "$want" screens/$1.xml; then sleep 1; adb exec-out screencap -p > screens/$1.png; echo "$1: shows $want"; return 0; fi; closeanr screens/$1.xml; done; return 1; }
adb install -r test.apk && grant && adb logcat -c || fail install
adb shell am start -W -n $PKG/.MainActivity; opens first "ברוכה הבאה" || fail "game did not open"
node test/device.mjs || fail "device checks"
adb shell input keyevent HOME; sleep 4; adb shell ls -l /sdcard/Documents/MochiMundo || fail "no automatic backup"
adb shell am force-stop $PKG; adb shell am start -W -n $PKG/.MainActivity; opens welcome "היום באי" "la heladera" || fail "did not reopen"
node test/device.mjs again || fail "progress lost"
opens again "la heladera" || fail "room did not show"
if [ -f mochi-mundo.apk ]; then
  adb uninstall $PKG; adb install mochi-mundo.apk || fail "signed install"; grant
  adb shell am start -W -n $PKG/.MainActivity; opens signed "ברוכה הבאה" || fail "signed build did not open"
  adb install -r mochi-mundo.apk || fail "update over itself"
fi
adb logcat -d | grep -A3 "FATAL EXCEPTION" | grep "$PKG" && fail "crash"
echo "all emulator checks passed"
