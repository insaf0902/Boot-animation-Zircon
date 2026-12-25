"""build.py FRAMES   packs the frames, then the module"""
import os,re,sys,zipfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SW,SH,W,H,FPS,INTRO,LOOP=1220,2712,1220,900,30,60,120   # same as render.js
TOP=(SH-H)//2
F=sys.argv[1];D=(2009,1,1,0,0,0);A=R+'/module/bootanimation.zip'
with zipfile.ZipFile(A,'w',zipfile.ZIP_STORED) as z:       # Android only reads uncompressed ones
    def put(n,b):z.writestr(zipfile.ZipInfo(n,D),b)
    put('desc.txt',f'{SW} {SH} {FPS}\np 1 0 part0 #000000\np 0 0 part1 #000000\n')
    for p,n in ('part0',INTRO),('part1',LOOP):
        put(p+'/trim.txt',f'{W}x{H}+0+{TOP}\n'*n)
        for i in range(n):put(f'{p}/{i:05d}.jpg',open(f'{F}/{p}/{i:05d}.jpg','rb').read())
v=re.search(r'version=(\S+)',open(R+'/module/module.prop').read())[1];o=f'{R}/insaf0902-bootanimation-{v}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir(R+'/module')):z.write(f'{R}/module/{f}',f)
print(o,os.path.getsize(o),os.path.getsize(A))
