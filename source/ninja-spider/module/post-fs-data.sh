#!/system/bin/sh
# Uses our animation and sound in place of the ROM's for this startup only. Nothing on the system is changed.
M=${0%/*}
D=/data/adb/insaf0902_bootanim
mkdir -p "$D"
# service.sh removes "pending" once Android is up. Still here: the last startup didn't
# finish, so step aside until the module is installed again.
[ -f "$D/pending" ] && { rm -f "$D/pending"; echo "last startup did not finish, using the original animation" > "$D/off"; }
[ -f "$D/off" ] && exit 0
: > "$D/pending"; : > "$D/log"; sync
for f in bootanimation.zip bootaudio.mp3; do
    T=/product/media/$f
    if [ ! -s "$M/$f" ] || [ ! -f "$T" ]; then echo "$f: missing" >> "$D/log"; continue; fi
    chmod 0644 "$M/$f"
    if chcon --reference="$T" "$M/$f" && mount -o bind "$M/$f" "$T"; then
        echo "$f: mounted" >> "$D/log"
    else
        echo "$f: could not mount, using the original" >> "$D/log"
    fi
done
exit 0
