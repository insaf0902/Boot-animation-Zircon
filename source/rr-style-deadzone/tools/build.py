"""build.py FRAMES   packs the frames, then the module"""
import os,re,sys,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W,H,FPS,INTRO,LOOP=720,1600,30,96,156   # same as render.js
SW,SH=1220,2712                          # real screen size. Android draws each picture at this size and never stretches it to the screen itself
F=sys.argv[1];D=(2009,1,1,0,0,0);A=R+'/module/bootanimation.zip'
with zipfile.ZipFile(A,'w',zipfile.ZIP_STORED) as z:       # Android only reads uncompressed ones
    def put(n,b):z.writestr(zipfile.ZipInfo(n,D),b)
    put('desc.txt',f'{SW} {SH} {FPS}\np 1 0 part0 #000000\np 0 0 part1 #000000\n')
    for p,n in ('part0',INTRO),('part1',LOOP):
        for i in range(n):put(f'{p}/{i:05d}.jpg',open(f'{F}/{p}/{i:05d}.jpg','rb').read())
v=re.search(r'version=(\S+)',open(R+'/module/module.prop').read())[1];o=f'{R}/insaf0902-bootanimation-{v}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir(R+'/module')):z.write(f'{R}/module/{f}',f)
print(o,os.path.getsize(o),os.path.getsize(A))
