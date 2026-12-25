#!/system/bin/sh
until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 3; done
rm -f /data/adb/insaf0902_bootanim/pending
