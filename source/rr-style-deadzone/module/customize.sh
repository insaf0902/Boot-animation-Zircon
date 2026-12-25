# shellcheck shell=sh disable=SC2154
[ "$KSU" = true ] || abort "! This module is for KernelSU / KernelSU Next"
[ -f /product/media/bootanimation.zip ] || abort "! This ROM keeps its boot animation somewhere else. Nothing was installed."
for f in bootanimation.zip bootaudio.mp3; do
    [ -s "$MODPATH/$f" ] || abort "! The zip is damaged. Download it again."
done
set_perm_recursive "$MODPATH" 0 0 0755 0644
mkdir -p /data/adb/insaf0902_bootanim
rm -f /data/adb/insaf0902_bootanim/pending /data/adb/insaf0902_bootanim/off
[ -f /data/system/theme/boots/bootanimation.zip ] &&
    ui_print "! Your current theme has its own boot animation, and Android plays that one first."
ui_print "- On silent or Do Not Disturb, HyperOS skips the startup sound."
ui_print "- Reboot to see it. No system files were changed."
