"""Makes the startup sound from scratch, timed to render.js (30 frames a second).  sound.py OUT.wav"""
import sys,math
import numpy as np
SR=48000;DUR=7.2;N=int(SR*DUR);mix=np.zeros((N,2));rng=np.random.default_rng(5)
def T(d):return np.arange(int(SR*d))/SR
def env(n,a,r):
    e=np.ones(n);a=max(int(a*SR),1);r=max(int(r*SR),1);e[:a]=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r)**1.5;return e
def put(at,x,g,pan=0):
    x=x/max(np.abs(x).max(),1e-9)*g;i=int(at*SR);x=x[:N-i];a=(pan+1)*math.pi/4
    mix[i:i+len(x),0]+=x*math.cos(a)*1.414;mix[i:i+len(x),1]+=x*math.sin(a)*1.414
def sweep(d,f0,f1,p=1):return 2*math.pi*np.cumsum(f0*(f1/f0)**((T(d)/d)**p))/SR
def band(x,lo,hi):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);return np.fft.irfft(X,len(x))
def noise(d):return rng.normal(size=int(SR*d))
def thump(f,d=.26):  # driven, so a small phone speaker can play it
    t=T(d);x=np.sin(2*math.pi*(f*t+f*.035*(1-np.exp(-t*45))))*np.exp(-t*15);return np.tanh(x*3.2)*env(len(t),.003,.08)
def heart(at,g):put(at,thump(92),g);put(at,band(noise(.03),300,1500)*env(int(.03*SR),.001,.025),g*.16);put(at+.17,thump(118,.2),g*.68)
def beep(at,g,f=988,d=.11):t=T(d);put(at,(np.sin(2*math.pi*f*t)+.18*np.sin(4*math.pi*f*t))*env(len(t),.004,.04),g)
def click(at,g,f,pan=0):t=T(.07);put(at,(np.sin(2*math.pi*f*t)+.6*np.sin(2*math.pi*f*1.51*t))*np.exp(-t*75)+.5*band(noise(.07),1500,7000)*np.exp(-t*160),g,pan)
def whoosh(at,d,g,lo,hi,peak=.6,pan=0):
    t=T(d)/d;e=np.where(t<peak,(t/peak)**2,((1-t)/(1-peak))**1.6);w=t if hi>lo else 1-t
    put(at,(band(noise(d),lo if lo<hi else hi,900)*(1-w)+band(noise(d),900,max(lo,hi))*w)*e,g,pan)
F=lambda f:f/30
L=lambda f:(96+f)/30          # frame of the repeating part, first time round
t=T(F(41)-.12);put(.12,np.sin(2*math.pi*880*t)*env(len(t),.05,.03),.10)      # flatline
beep(F(28),.13)
heart(F(41),.95);beep(F(41),.34)
whoosh(F(50),.55,.20,500,3500,.7)                                                 # line folds
whoosh(F(66),.60,.34,400,5000,.25);[click(F(67+k*3),.20,520+k*110,(-1)**k*.4) for k in range(5)]  # opens up
d=L(56)-L(3);t=T(d);ph=sweep(d,70,560,1.5)                                          # power-up
saw=sum(np.sin(k*ph)/k for k in range(1,9));q=t/d
put(L(3),(saw*(.35+.65*q)+.5*np.sin(2.005*ph)+.35*np.sin(3*ph)*q)*(1+.18*np.sin(2*math.pi*(5+12*q)*t)*q)*(q**1.1)*env(len(t),.1,.04),.36)
for k,f in enumerate((6,12,17,25,38)):click(L(f),.26,620*2**(k*2/12),(-1)**k*.35);t=T(.35);put(L(f),np.sin(2*math.pi*440*2**([0,3,7,10,12][k]/12)*t)*np.exp(-t*9)*env(len(t),.004,.1),.17)
whoosh(L(46),L(58)-L(46),.30,300,6000,.96)
put(L(57),thump(78,.6),1.0);t=T(.5);put(L(57),band(noise(.5),200,4500)*np.exp(-t*13),.42)            # slam
for f,h in((220,1),(330,.7),(440,.6),(660,.35)):t=T(1.5);put(L(57),np.sin(2*math.pi*f*t)*np.exp(-t*2.6)*env(len(t),.005,.4),.13*h,(h-.6)*.6)
for f in(68.5,87.5):heart(L(f),.72);beep(L(f),.24)
whoosh(L(60),.24,.16,900,4200,.7);click(L(67),.16,1500,-.2)                        # camera pops up
whoosh(L(92),.55,.22,400,3500,.5)                                                   # turns round
t=T(.5)
if L(106)<DUR:put(L(106),np.sin(2*math.pi*1320*t)*np.exp(-t*9),.10)
mix*=np.minimum(1,(N-np.arange(N))/(SR*.35))[:,None]
mix=np.tanh(mix*1.1);mix*=10**(-8/20)/np.abs(mix).max()
import wave
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
