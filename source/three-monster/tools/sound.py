"""Makes the startup sound from scratch, timed to render.js.  sound.py OUT.mp3"""
import sys,math,subprocess
import numpy as np
SR=48000;DUR=7.2;N=int(SR*DUR);mix=np.zeros((N,2));rng=np.random.default_rng(3)
def T(d):return np.arange(int(SR*d))/SR
def env(n,a,r):
    e=np.ones(n);a=max(int(a*SR),1);r=max(int(r*SR),1);e[:a]=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r)**1.5;return e
def put(at,x,g,pan=0):
    x=x/max(np.abs(x).max(),1e-9)*g;i=int(at*SR);x=x[:N-i];a=(pan+1)*math.pi/4
    mix[i:i+len(x),0]+=x*math.cos(a)*1.414;mix[i:i+len(x),1]+=x*math.sin(a)*1.414
def curve(d,pts):return np.interp(T(d)/d,*zip(*pts))
def reson(x,f,bw):
    f=np.broadcast_to(f,x.shape);r=math.exp(-math.pi*bw/SR);c=2*r*np.cos(2*math.pi*f/SR);y=np.empty_like(x);a=b=0.;g=(1-r)
    for i in range(len(x)):v=g*x[i]+c[i]*a-r*r*b;y[i]=v;b=a;a=v
    return y
VOW={'a':(800,1250,2700),'o':(480,850,2500),'u':(330,750,2300),'e':(480,1900,2600),'i':(300,2300,3000)}
def voice(d,pitch,vow,size=1.,breath=.04,vib=0,vr=7,a=.02,r=.06):
    """a buzzy throat through moving mouth shapes. size>1 = smaller creature"""
    t=T(d);f=curve(d,pitch)*(1+vib*np.sin(2*math.pi*vr*t));ph=np.cumsum(f)/SR
    src=2*(ph%1)-1;src=np.append(0,np.diff(src))*.0+src*.8+breath*rng.normal(size=len(t))*3
    out=0
    for k,(bw,g) in enumerate(((90,1),(120,.7),(180,.35))):
        out=out+reson(src,curve(d,[(p,VOW[v][k]*size) for p,v in vow]),bw)*g*3
    return out*env(len(t),a,r)
def tone(d,pitch,a=.004,r=.05,h=.25):
    ph=2*math.pi*np.cumsum(curve(d,pitch))/SR;return (np.sin(ph)+h*np.sin(2*ph)+h*.4*np.sin(3*ph))*env(len(ph),a,r)
def thud(d=.16,f=110):t=T(d);return np.sin(2*math.pi*(f*t*.6+f*.02*(1-np.exp(-t*40))))*np.exp(-t*28)*env(len(t),.002,.03)
def boing(d,f,wob=16):
    t=T(d);ph=np.cumsum(f*(1+.32*np.sin(2*math.pi*wob*t)*np.exp(-t*5))*(1+.25*np.exp(-t*9)))/SR
    return (np.sin(2*math.pi*ph)+.45*np.sin(4*math.pi*ph)+.2*np.sin(6*math.pi*ph))*np.exp(-t*5.5)*env(len(t),.003,.05)
F=1/30;L=2.0            # frame length, start of the loop part
# popping up
for at,f,p in((4,330,-.6),(13,190,0),(24,560,.6)):
    put(at*F+.02,tone(.17,[(0,f*.6),(.7,f*1.9),(1,f*2.3)]),.42,p);put(at*F+.10,boing(.45,f*.9),.16,p)
put(24*F+.30,voice(.20,[(0,620),(.5,820),(1,700)],[(0,'i'),(1,'a')],1.45),.22,.6)
# red shows off: "wa-hoooo", lands, small bounce
put(L+7*F,voice(.62,[(0,250),(.2,300),(.55,560),(1,360)],[(0,'u'),(.2,'a'),(.4,'o'),(1,'u')],1.12,vib=.03),.50,-.6)
put(L+24*F,thud(.18,120),.5,-.6);put(L+24*F,boing(.5,210),.28,-.6)
put(L+33*F,boing(.32,330,20),.22,-.6);put(L+42*F,thud(.12,150),.3,-.6)
# green: ah... aah... AAH
for at,d,p,g in((43,.17,150,.20),(50,.19,185,.28),(56.5,.17,235,.38)):
    put(L+at*F,voice(d,[(0,p),(1,p*1.35)],[(0,'a'),(1,'a')],.82,breath=.35,r=.03),g)
# CHOO
d=.42;t=T(d);n=rng.normal(size=len(t))
sh=(reson(n,2600,900)+reson(n,4300,1500)*.8+reson(n,1200,500)*.6)*np.exp(-t*9)*env(len(t),.004,.1)
put(L+61.5*F,sh,.62);put(L+62.5*F,voice(.36,[(0,330),(.25,250),(1,120)],[(0,'i'),(.2,'u'),(1,'u')],.8,breath=.3,r=.2),.62);put(L+61.5*F,thud(.25,80),.6)
# purple gets a fright, sails up, lands
put(L+65*F,voice(.60,[(0,700),(.18,1250),(.6,1150),(1,780)],[(0,'i'),(.6,'i'),(1,'a')],1.55,vib=.05,vr=15),.40,.6)
put(L+86*F,thud(.12,190),.35,.6);put(L+86*F,boing(.4,430,18),.20,.6)
# silence... two blinks
for at,f,p in((92,1500,.6),(96,1100,-.6)):put(L+at*F,tone(.09,[(0,f),(1,f*1.02)],r=.08,h=.1),.16,p)
# shy "heh heh heh"
for k in range(3):put(L+(101+k*5)*F,voice(.11,[(0,170-k*10),(1,140-k*10)],[(0,'e'),(1,'e')],.85,breath=.22),.27-.04*k)
# and a tiny raspberry to finish
d=.42;t=T(d);fr=curve(d,[(0,95),(.6,130),(1,70)]);ph=np.cumsum(fr*(1+.1*np.sin(2*math.pi*23*t)))/SR
put(L+122*F,reson((np.maximum(0,np.sin(2*math.pi*ph))**6-.2+.12*rng.normal(size=len(t)))*env(len(t),.01,.12),420,260),.22,0)
# a little room, then a moderate level: this plays aloud when the phone starts
for ms,g in((37,.13),(61,.09),(97,.06)):
    k=int(SR*ms/1000);mix[k:]+=g*mix[:-k,::-1].copy()
mix=np.tanh(mix*1.25);mix*=10**(-9/20)/np.abs(mix).max();mix[-2400:]*=np.linspace(1,0,2400)[:,None]
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar','48000','-ac','2','-i','-','-c:a','libmp3lame','-b:a','192k','-map_metadata','-1',sys.argv[1]],stdin=subprocess.PIPE)
p.communicate((mix*32767).astype('<i2').tobytes());sys.exit(p.returncode)
