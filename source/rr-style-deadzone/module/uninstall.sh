#!/system/bin/sh
D=/data/adb/insaf0902_bootanim
rm -f "$D/pending" "$D/off" "$D/log"
rmdir "$D" 2>/dev/null
exit 0
