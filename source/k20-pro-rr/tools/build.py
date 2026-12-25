"""build.py FRAMES SOUND.wav OUT.zip   packs the boot animation"""
import sys,zipfile
W,H,FPS,INTRO,LOOP=1080,2340,30,96,156   # real screen size: Android draws each picture at this size and never stretches it to the screen itself
F,S,O=sys.argv[1:];D=(2009,1,1,0,0,0)
with zipfile.ZipFile(O,'w',zipfile.ZIP_STORED) as z:       # Android only reads uncompressed ones
    def put(n,b):
        i=zipfile.ZipInfo(n,D);i.external_attr=0o644<<16
        pad=-(z.fp.tell()+30+len(n))%4                     # line the data up, so the sound can be read in place
        i.extra=b'\x35\xd9'+(pad+0).to_bytes(2,'little')+b'\0'*pad if pad else b''
        z.writestr(i,b)
    put('desc.txt',f'{W} {H} {FPS}\np 1 0 part0 #000000\np 0 0 part1 #000000\n'.encode())
    put('part0/audio.wav',open(S,'rb').read())
    for p,n in ('part0',INTRO),('part1',LOOP):
        for i in range(n):put(f'{p}/{i:05d}.jpg',open(f'{F}/{p}/{i:05d}.jpg','rb').read())
