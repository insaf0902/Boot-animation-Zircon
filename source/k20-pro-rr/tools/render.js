// Draws the boot animation: a flatline gets a heartbeat and turns into the phone. node render.js OUTDIR [frame ...]
const {chromium}=require('playwright'),fs=require('fs');
const W=720,H=1560,OW=636,OH=1378,INTRO=96,LOOP=156;
const B64=f=>fs.readFileSync(__dirname+'/'+f,'base64');
const S=2;   // drawn at twice the size, then shrunk, so edges stay smooth
const page=`<style>@font-face{font-family:Orbitron;font-weight:400 900;src:url(data:font/ttf;base64,${B64('Orbitron.ttf')})}@font-face{font-family:ChakraPetch;font-weight:700;src:url(data:font/ttf;base64,${B64('ChakraPetch-Bold.ttf')})}</style><canvas id=c width=${W*S} height=${H*S}></canvas><script>
const c=document.getElementById('c').getContext('2d',{alpha:false}),PI=Math.PI,W=${W},H=${H},INTRO=${INTRO},LOOP=${LOOP},CX=360,CY=687;let BY=CY;c.scale(${S},${S});
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const bump=(a,b,d,e,x)=>ss(a,b,x)*(1-ss(d,e,x)),kick=(a,k,x)=>x<a?0:Math.exp(-(x-a)*k),rnd=s=>{s=Math.sin(s*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const G='255,20,62',R='150,156,170',rgb=(k,a=1)=>'rgba('+k+','+a+')';
const mixc=(a,b,t)=>{a=a.split(',');b=b.split(',');return a.map((v,i)=>Math.round(mix(+v,+b[i],t))).join(',')};
// one heartbeat, u 0..1, height -1..1
const beat=u=>{const g=(m,s,h)=>h*Math.exp(-Math.pow((u-m)/s,2));return g(.24,.045,.13)+g(.405,.014,-.16)+g(.45,.018,1)+g(.495,.017,-.38)+g(.68,.06,.22)};
// 3D: turn, then perspective
let P={yaw:0,pitch:0,s:1,x:CX,y:CY};
const pr=(x,y,z)=>{const a=Math.cos(P.yaw),b=Math.sin(P.yaw),d=Math.cos(P.pitch),e=Math.sin(P.pitch);const X=x*a+z*b,Z=z*a-x*b,Y=y*d-Z*e,Q=Z*d+y*e,k=1500/(1500-Q)*P.s;return[P.x+X*k,P.y+Y*k]};
const PW=150,PH=322;
function rr(w,h,r,cx=0,cy=0){const o=[];for(const[sx,sy,a]of[[1,-1,-PI/2],[1,1,0],[-1,1,PI/2],[-1,-1,PI]])for(let i=0;i<=9;i++){const t=a+i/9*PI/2;o.push([cx+sx*(w-r)+Math.cos(t)*r,cy+sy*(h-r)+Math.sin(t)*r])}return o}
function poly(p,z,first=true){if(first)c.beginPath();p.forEach(([x,y],i)=>{const q=pr(x,y,z);i?c.lineTo(...q):c.moveTo(...q)});c.closePath()}
function line(p,z){c.beginPath();p.forEach(([x,y],i)=>{const q=pr(x,y,z);i?c.lineTo(...q):c.moveTo(...q)})}
const flip=()=>Math.cos(P.yaw)*Math.cos(P.pitch)<0;
function plate(p,z,th,side,top,edge,hole){const F=flip();for(let j=th;j>=0;j-=2){const k=F?th-j:j;poly(p,z-k);if(hole)poly(hole,z-k,false);c.fillStyle=j?side:top;c.fill('evenodd')}c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
const ring=(x,y,r)=>[...Array(33).keys()].map(i=>[x+Math.cos(i/16*PI)*r,y+Math.sin(i/16*PI)*r]);
// colours of the back, x counted from the front of the phone
const BL=[[[-24,-PH],[PW,-PH],[PW,-106],[-24,-106]],[[-PW,-PH],[-24,-PH],[-24,-214],[-PW,-214]],[[-PW,-214],[-24,-214],[-24,-106],[-PW,-106]],[[-PW,-106],[PW,-106],[PW,PH],[-PW,PH]]],BC=[];
// flame red back: dark down the middle, burning along both sides
function blocks(K,z,dim){c.save();poly(K,z);c.clip();poly(K,z);c.fillStyle=lg([-PW,0],[PW,0],z,'#e01234','#8d0a22','#2a060e','#14050a','#2a060e','#8d0a22','#e01234');c.fill();
  for(const s of[-1,1])for(let k=0;k<7;k++){const pt=[];for(let i=0;i<=40;i++){const v=i/40;pt.push([s*(PW-6-k*13-(26+k*3)*Math.sin(v*PI*1.5+k*.33)**2),mix(-PH,PH,v)])}line(pt,z);c.strokeStyle='rgba(255,'+(60+k*8)+',70,'+(.55-k*.065)+')';c.lineWidth=2.6-k*.2;c.stroke()}
  poly(K,z);c.fillStyle=lg([PW,-PH],[-PW,PH],z,'rgba(10,2,6,'+dim+')','rgba(10,2,6,'+dim+')','rgba(10,2,6,'+(.3+dim*.8)+')');c.fill();c.restore()}
function type(t,x,y,z,size,col){const o=pr(x,y,z),u=pr(x-10,y,z),v=pr(x,y+10,z);c.save();c.transform((u[0]-o[0])/10,(u[1]-o[1])/10,(v[0]-o[0])/10,(v[1]-o[1])/10,...o);c.font='600 '+size+'px Inter';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,0,0);c.restore()}
function outside(K,z){plate(K,z+8,8,'#4a0a18','#8d0a22','#ff5a70');blocks(K,z,0);poly(K,z);c.strokeStyle='#ff6a7e';c.lineWidth=1.6;c.stroke();
  // three cameras in a row down the middle, flash under them
  for(let k=0;k<=5;k+=1){poly(rr(31,92,31,0,-196),z-k);c.fillStyle=k<5?'#2a0a12':'#0b0609';c.fill()}c.strokeStyle='rgba(255,120,135,.6)';c.lineWidth=1.3;c.stroke();
  for(const[y,q]of[[-257,21],[-196,24],[-135,21]]){poly(ring(0,y,q),z-6);c.fillStyle='#050406';c.fill();c.strokeStyle=y==-196?'#ff2a4a':'#6d5a62';c.lineWidth=1.8;c.stroke();poly(ring(0,y,q*.55),z-6);c.fillStyle='#1b1420';c.fill();poly(ring(0,y,q*.27),z-6);c.fillStyle='#4a2f55';c.fill();poly(ring(q*.3,y-q*.32,q*.13),z-6);c.fillStyle='rgba(255,255,255,.85)';c.fill()}
  poly(ring(0,-88,6),z);c.fillStyle='#fff3d6';c.fill();type('Redmi',0,250,z,25,'#ffd5da')}
const glow=(k,b,a=1)=>{c.shadowColor=rgb(k,a);c.shadowBlur=b*${S}},noglow=()=>{c.shadowBlur=0};
const lg=(a,b,z,...s)=>{const p=pr(...a,z),q=pr(...b,z),g=c.createLinearGradient(...p,...q);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const TR=[[[-20,-150],[-20,-90],[-70,-50],[-70,30]],[[0,-150],[0,20]],[[20,-150],[20,-80],[62,-46],[62,24]],[[-52,-205],[-100,-205],[-118,-185],[-118,-60]],[[52,-190],[96,-190],[116,-170],[116,-90]],[[-52,-180],[-84,-180],[-96,-166],[-96,-110]],[[10,-258],[10,-286],[70,-286]]];
// front camera, slides up out of the top edge. o.pop 0..1
function popup(o,z){if(!(o.pop>.01))return;const u=54*o.pop,zz=(z(1)+z(2))/2,K=[[-92,-PH+6],[-92,-PH-u+7],[-85,-PH-u],[-33,-PH-u],[-26,-PH-u+7],[-26,-PH+6]];plate(K,zz+7,14,'#5a1a28',lg([-92,0],[-26,0],zz,'#c04a5c','#f0a8b2','#8c2c3c'),'#ffb3bd');
  if(u>24&&!flip()){poly(rr(27,Math.min(20,u/2-4),7,-59,-PH-u/2+1),zz+7.5);c.fillStyle='#0b0609';c.fill();if(u>40){for(const[q,k]of[[13,'#2b1d28'],[8,'#0a070b'],[3.5,rgb(G)]]){poly(ring(-59,-PH-u/2+1,q),zz+8);c.fillStyle=k;if(q<4)glow(G,14);c.fill();noglow()}}}}
// Resurrected Remix logo, the vector shape from the ROM
const MARK=new Path2D('M430.4 0L703.1 0A12.2 12.2 0 0 1 714.6 16.2C697.7 65.5 668.3 118 632.3 118L437.3 118C372 118 321.8 173.6 321.5 174L137.5 398C132.6 404 84.6 442 3.7 390.8A8 8 0 0 1 1.8 379L217 117C276 45.2 356.2 0 430.4 0ZM483.5 187L697.6 187A11.1 11.1 0 0 1 708 201.8C681.8 274.3 654.4 283 641.2 283L482.9 283C454.1 283 414.3 301.8 387.7 334.2L245.5 507.3C245.2 507.7 208.2 545 139.2 502A8.2 8.2 0 0 1 137.2 489.8L307 283.1C361.8 216.4 426.6 187 483.5 187Z');
function mark(x,y,z,w,v){if(v<=0)return;const o=pr(x,y,z),u=pr(x+10,y,z),q=pr(x,y+10,z),k=w/715;c.save();c.transform((u[0]-o[0])/10,(u[1]-o[1])/10,(q[0]-o[0])/10,(q[1]-o[1])/10,...o);c.scale(k,k);c.translate(-357.6,-261.3);c.lineJoin='round';glow(G,26*v);c.fillStyle=rgb('150,4,24',.92*v);c.fill(MARK);c.strokeStyle=rgb('255,30,70',v);c.lineWidth=3.4/k;c.stroke(MARK);noglow();c.restore()}
// ex: how far apart the parts are. en: power reaching each part 0..1. lit: screen on
function phone(o){const gap=132*o.ex,z=i=>(i-2)*gap+(i-2)*5*(1-o.ex),K=rr(PW,PH,34),a=o.a,F=flip();c.globalAlpha=a;
  const frame=()=>plate(K,z(1)+13*(1-o.ex),Math.round(mix(12,7,o.ex))*2,'#4a1722',lg([-PW,-PH],[PW,PH],z(1),'#e8909c','#7a2433','#f0a8b2','#8c2c3c'),rgb(mixc('240,170,180',G,F?0:o.en[1]),.95),rr(PW-13,PH-13,24));
  if(F){popup(o,z);plate(K,z(4),6,'#1a1014','#1a1014','#8c3a48');frame();outside(K,z(0)-8);c.globalAlpha=1;return}
  // power beam through the middle
  if(o.ex>.05){const p=pr(0,-190,z(0)),q=pr(0,-190,z(4));c.strokeStyle=rgb(G,.55*o.ex*a*o.beam);glow(G,22);c.lineWidth=7;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();noglow();
    for(const[x,y]of[[-PW+20,-PH+20],[PW-20,-PH+20],[-PW+20,PH-20],[PW-20,PH-20]]){c.setLineDash([5,9]);c.strokeStyle='rgba(150,190,200,'+.35*o.ex+')';c.lineWidth=1.6;c.beginPath();c.moveTo(...pr(x,y,z(0)));c.lineTo(...pr(x,y,z(4)));c.stroke();c.setLineDash([])}}
  // back cover from the inside, then the frame
  popup(o,z);
  plate(K,z(0),8,'#4a0a18','#8d0a22','#ff5a70');blocks(K,z(0),.30);
  for(const[x,y,q]of[[0,-257,21],[0,-196,24],[0,-135,21]]){poly(ring(x,y,q),z(0));c.fillStyle='#15101f';c.fill();c.strokeStyle='#ff9aa8';c.lineWidth=1.8;c.stroke()}
  poly(K,z(0));c.strokeStyle=rgb(mixc('240,150,162',G,o.en[0]),.95);c.lineWidth=2;glow(G,14*o.en[0]);c.stroke();noglow();
  frame();
  // battery, filling up
  if(o.ex>.02){const B=rr(112,142,12,0,130);plate(B,z(2),12,'#120e1a','#231c30',rgb(mixc('120,105,150',G,o.en[2]),1));const top=mix(262,-2,o.en[2]);if(o.en[2]>.02){poly([[-102,top],[102,top],[102,262],[-102,262]],z(2));c.fillStyle=lg([0,262],[0,0],z(2),rgb(G,.75),rgb(G,.28));glow(G,18*o.en[2]);c.fill();noglow()}
    poly([[14,66],[-40,146],[-6,146],[-16,204],[40,118],[6,118]],z(2)+1);c.fillStyle=o.en[2]>.5?'#1a0508':rgb('150,175,185',.7);c.fill();poly(rr(30,6,3,0,-20),z(2));c.fillStyle='#c9a45a';c.fill()
  // board with the chip
    plate([[-134,-304],[134,-304],[134,-70],[40,-70],[40,34],[-90,34],[-90,-40],[-134,-40]],z(3),7,'#120a18','#1d1228',rgb(mixc('110,85,130',G,o.en[3]),1));
    for(const[i,t]of TR.entries()){line(t,z(3));c.strokeStyle=rgb(G,.22);c.lineWidth=2.4;c.stroke();const u=cl(o.en[3]*1.5-i*.06);if(u>0){const pts=[],n=30;const L=[0];for(let j=1;j<t.length;j++)L.push(L[j-1]+Math.hypot(t[j][0]-t[j-1][0],t[j][1]-t[j-1][1]));for(let k=0;k<=n;k++){const d=k/n*u*L.at(-1);let j=1;while(j<L.length-1&&L[j]<d)j++;const q=cl((d-L[j-1])/(L[j]-L[j-1]));pts.push([mix(t[j-1][0],t[j][0],q),mix(t[j-1][1],t[j][1],q)])}line(pts,z(3));c.strokeStyle=rgb(G,.95);c.lineWidth=2;glow(G,10);c.stroke();noglow();const e=pr(...pts.at(-1),z(3));c.beginPath();c.arc(...e,3,0,2*PI);c.fillStyle='#fff0f1';c.fill()}}
    for(const[x,y,w,h]of[[-96,-268,24,20],[92,-262,28,24],[92,-116,24,26],[-20,12,40,10]]){poly(rr(w,h,3,x,y),z(3)+4);c.fillStyle='#33233f';c.fill();c.strokeStyle='#77589a';c.lineWidth=1.5;c.stroke()}
    plate(rr(50,50,7,0,-200),z(3)+13,12,'#0a0f12',mixc('24,32,36','110,16,34',o.en[3]).replace(/^/,'rgb(')+')',rgb(mixc('130,150,158',G,o.en[3]),1));poly(rr(33,33,4,0,-200),z(3)+13);c.strokeStyle=rgb(G,.3+.7*o.en[3]);c.lineWidth=2.5;glow(G,26*o.en[3]);c.stroke();
    line([...Array(41).keys()].map(i=>[-26+i*1.3,-200-20*beat(i/40)]),z(3)+13);c.strokeStyle=rgb(mixc('120,140,150','255,240,242',o.en[3]),1);c.lineWidth=3;c.lineJoin='round';c.stroke();noglow()}
  // screen
  const zz=z(4),q=mix(.965,.34,o.ex);c.globalAlpha=a*q;plate(K,zz,6,'#0a1014',lg([-PW,-PH],[PW,PH],zz,'#2a1018','#0a0507','#180a0f'),'rgba(0,0,0,0)');c.globalAlpha=a;
  poly(K,zz);c.strokeStyle=rgb(mixc('232,160,170',G,o.en[4]),.95);c.lineWidth=2.6;glow(G,20*o.en[4]);c.stroke();noglow();
  c.save();poly(rr(PW-6,PH-6,29),zz);c.clip();
  if(o.lit>0){for(let y=-300;y<=300;y+=30){line([[-PW,y],[PW,y]],zz);c.strokeStyle=rgb(G,.07*o.lit);c.lineWidth=1.3;c.stroke()}for(let x=-120;x<=120;x+=30){line([[x,-PH],[x,PH]],zz);c.stroke()}
    const pt=[],hd=o.sweep;for(let i=0;i<=150;i++){const u=i/150;pt.push([mix(-PW,PW,u),-20-118*beat(u)])}
    for(let i=0;i<150;i++){const u=i/150,age=hd-u;if(age<0)continue;line([pt[i],pt[i+1]],zz);c.strokeStyle=rgb(G,cl(1-age*.62)*o.lit);c.lineWidth=3.8;c.lineCap='round';glow(G,12);c.stroke()}noglow();
    if(hd<=1){const e=pr(...pt[Math.floor(cl(hd)*150)],zz);c.beginPath();c.arc(...e,5.5,0,2*PI);c.fillStyle=rgb('255,240,242',o.lit);glow(G,28);c.fill();noglow()}}
  mark(0,150,zz,150+16*o.hit,o.logo||0);
  // glass reflection
  poly([[-PW,-PH],[-PW+120,-PH],[-PW-40,PH],[-PW-160,PH]].map(([x,y])=>[x+o.shine*560,y]),zz);c.fillStyle='rgba(255,255,255,.055)';c.fill();c.restore();
  c.globalAlpha=1}
// the names, wiped in from the left
function put(t,y,font,sp,lean,col,rev){if(rev<=0)return;c.save();c.font=font;c.letterSpacing=sp+'px';c.textAlign='left';c.textBaseline='alphabetic';const m=c.measureText(t),w=m.width-sp,h=m.actualBoundingBoxAscent;
  c.transform(1,0,-lean,1,CX-w/2-lean*h/2,y);if(rev<1){c.beginPath();c.rect(-30,-h-30,30+(w+30)*rev,h+60);c.clip()}c.fillStyle=col;c.fillText(t,0,0);c.restore()}
function title(o){if(o.rev<=0)return;const n=o.gl>.05?9:1;
  for(let k=0;k<n;k++){c.save();if(n>1){c.beginPath();c.rect(0,830+k*17,W,17);c.clip();c.translate((rnd(k+o.seed*3.7)-.5)*40*o.gl,0)}
    glow(G,9+16*o.hit);put('RESURRECTED',908,'900 38px Orbitron',1.5,0,rgb(mixc('255,240,242',G,.35*o.hit)),o.rev);put('REMIX',949,'800 27px Orbitron',9,0,rgb(G),o.rev2);noglow();
    if(o.rev2>.6){const q=ss(.6,1,o.rev2);c.strokeStyle=rgb(G,.75*q);c.lineWidth=1.6;for(const s of[-1,1]){c.beginPath();c.moveTo(CX+s*88,939.5);c.lineTo(CX+s*(88+62*q),939.5);c.stroke()}}c.restore()}
  glow(G,8+8*o.hit);put('Redmi K20 Pro',1000,'700 32px ChakraPetch',1.4,0,'#fff',o.rev3);noglow()}
async function ready(){for(const f of['800 100px Orbitron','700 100px ChakraPetch']){await document.fonts.load(f);if(!document.fonts.check(f))throw 1}
}
function back(o){c.fillStyle='#020405';c.fillRect(0,0,W,H);let g=c.createRadialGradient(CX,BY,20,CX,BY,620);g.addColorStop(0,rgb(mixc('34,36,44','104,8,32',o.life),.85*o.amb));g.addColorStop(1,'rgba(2,4,5,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  const up=o.life*o.amb*(.42+.4*(o.pulse||0));if(up>0){g=c.createRadialGradient(CX,H+120,40,CX,H+120,680);g.addColorStop(0,rgb('190,6,48',up));g.addColorStop(.55,rgb('110,4,30',up*.38));g.addColorStop(1,'rgba(2,4,5,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  // heartbeat across the whole screen, spiking left and right of the phone
  if(o.trace){const[hd,al]=o.trace,X=u=>u*W,Y=x=>BY-88*(beat(cl((x-71)/200))+beat(cl((x-431)/200)));c.lineWidth=3.5;c.lineJoin='round';c.lineCap='butt';glow(G,16);
    // drawn whole, then faded: a dim pass for the tail and a bright one near the head
    const run=(a,b,v)=>{if(b<=a||v<=0)return;c.globalAlpha=v;c.strokeStyle=rgb(G);c.beginPath();for(let x=a;x<=b;x+=2)x===a?c.moveTo(x,Y(x)):c.lineTo(x,Y(x));c.stroke()};
    const e=Math.min(W,hd*W);run(0,e,al*.34);const near=al*(1-ss(1,1.25,hd));for(let k=1;k<=5;k++)run(Math.max(0,hd*W-k*50),e,near*.26);
    c.globalAlpha=1;if(hd<1){c.beginPath();c.arc(X(hd),Y(X(hd)),6,0,2*PI);c.fillStyle=rgb('255,235,239',al);c.fill()}noglow()}
  for(let y=20;y<H;y+=40)for(let x=20;x<W;x+=40){const d=Math.hypot(x-CX,y-BY);let v=.10*o.amb,m=0;for(const w of o.waves)m=Math.max(m,Math.exp(-Math.pow((d-w[0])/46,2))*w[1]);const a=d?Math.atan2(y-BY,x-CX):0;c.beginPath();c.arc(x+Math.cos(a)*m*13,y+Math.sin(a)*m*13,1.5+2.6*m,0,2*PI);c.fillStyle=rgb(mixc(R,G,o.life),cl(v+.8*m));c.fill()}}
const EXY=-.86,EXP=.36;
function draw(i){const f=i-INTRO,q=f<0;
  const o={ex:1,en:[0,0,0,0,0],lit:0,sweep:-1,shine:-.6,a:1,beam:.6},t={rev:1,rev2:1,rev3:1,gl:0,hit:0,life:1,seed:i},b={life:1,amb:1,waves:[]};
  P={yaw:EXY,pitch:EXP,s:.38,x:CX,y:CY};BY=CY;let sx=0,sy=0;
  if(q){
    const life=ss(41,45,i);t.life=b.life=life;b.amb=ss(4,24,i)*mix(.55,1,life);b.pulse=kick(41,.12,i);b.waves=[[(i-42)*24,i<42?0:cl(1-(i-42)/30)]];
    t.rev=ss(66,86,i);t.rev2=ss(76,92,i);t.rev3=ss(76,95,i);t.life=1;
    // flatline, beat, then the line folds into the outline of the phone
    const m=ss(50,66,i);BY=mix(H/2,CY,m);const N=240,K=rr(PW,PH,34),pts=[];let Ls=[0];for(let k=1;k<=K.length;k++){const a=K[k-1],d=K[k%K.length];Ls.push(Ls[k-1]+Math.hypot(d[0]-a[0],d[1]-a[1]))}
    const at=u=>{const d=((u+.436)%1)*Ls.at(-1);let k=1;while(Ls[k]<d&&k<K.length)k++;const s=cl((d-Ls[k-1])/(Ls[k]-Ls[k-1]||1)),A=K[k-1],B=K[k%K.length];return[mix(A[0],B[0],s),mix(A[1],B[1],s)]};
    P.yaw=EXY*ss(64,84,i);P.pitch=EXP*ss(64,84,i);P.s=mix(.44,.38,ss(64,84,i));o.ex=i<66?0:1-Math.exp(-(i-66)/5.2)*Math.cos((i-66)/6.4)*(1-ss(84,94,i));if(i>=94)o.ex=1;
    const amp=i<26?0:i<41?.18*bump(26,29,30,34,i):1.0*kick(41,.07,i),A=mix(230,0,m)*amp,hd=ss(4,24,i);
    for(let k=0;k<=N;k++){const u=k/N,l=[(u-.5)*(W+20),-A*beat(cl(u))*1.15],p=at(u);pts.push([CX+mix(l[0],p[0]*P.s,m),BY+mix(l[1],p[1]*P.s,m)])}
    const la=1-ss(66,74,i),col=mixc(R,G,life);if(la>0){c.save();back(b);c.globalAlpha=la;c.strokeStyle=rgb(col);glow(col,24);c.lineWidth=5;c.lineJoin='round';c.beginPath();const n=Math.floor(N*hd);for(let k=0;k<=n;k++)k?c.lineTo(...pts[k]):c.moveTo(...pts[k]);c.stroke();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.8;c.stroke();
      if(hd<1&&i>3){c.beginPath();c.arc(...pts[n],9,0,2*PI);c.fillStyle='#fff';c.fill()}noglow();c.restore()}else back(b);
    o.a=ss(64,72,i);if(o.a>0)phone(o);
    if(i>=41&&i<47){c.fillStyle=rgb('255,205,212',.3*(1-(i-41)/6));c.fillRect(0,0,W,H)}
  }else{
    // apart (0-52), slam (58), alive (58-100), apart again (120)
    const j=f>=145?1-Math.exp(-(f-145)/3)*Math.cos((f-145)/4)*(1-ss(150,155,f)):1-Math.pow(ss(47,58,f),2.2);o.ex=f>=155?1:f>=58&&f<145?0:j;
    const pose=f<58?ss(44,58,f):1-ss(134,154,f),sw=Math.sin(f/LOOP*2*PI);
    P.yaw=f<58?mix(EXY+.10*sw,0,pose):.2*Math.sin(cl((f-58)/34)*PI)+(PI+.45)*ss(92,108,f)+.14*ss(106,136,f)+(PI+EXY-.59)*ss(133,154,f);
    P.pitch=mix(EXP,.03,pose);P.s=mix(.38,.44,pose)+.03*kick(58,.22,f)+.016*(kick(68.5,.25,f)+kick(87.5,.25,f));P.y=CY+5*Math.sin(f/LOOP*4*PI);
    const off=1-ss(136,152,f);o.en=[ss(6,14,f),ss(12,20,f),ss(17,34,f),ss(25,42,f),ss(38,46,f)].map(v=>v*off);o.beam=.6+.4*bump(4,10,44,52,f);
    o.lit=ss(58,62,f)*(1-ss(93,99,f));o.sweep=f<79?(f-60)/19:(f-79)/19;o.shine=mix(-.6,1.6,ss(60,84,f));o.pop=ss(60,67,f)*(1-ss(93,101,f));o.logo=ss(68,71,f)*(1-ss(93,99,f));o.hit=Math.max(kick(68.5,.2,f),kick(87.5,.2,f));
    // the trace crosses its spike here, twice
    const h1=kick(68.5,.16,f),h2=kick(87.5,.16,f),h0=kick(58,.12,f);t.hit=Math.max(h0,h1*.8,h2*.8);t.gl=f>=58&&f<66?1-(f-58)/8:0;b.pulse=t.hit;if(f>=60&&f<130)b.trace=[(f-60)/38,1-ss(104,128,f)];b.waves=[[(f-58)*26,f<58?0:cl(1-(f-58)/30)],[(f-68)*26,f<68?0:.55*cl(1-(f-68)/24)],[(f-87)*26,f<87?0:.55*cl(1-(f-87)/24)]];
    if(f>=58&&f<68){const k=f-58,m=15*(1-k/10);sx=Math.sin(k*2.6)*m;sy=Math.cos(k*3.1)*m}
    c.save();back(b);c.translate(sx,sy);phone(o);
    if(f>=58&&f<80){const u=(f-58)/22;for(let k=0;k<34;k++){const an=rnd(k)*2*PI,v=230+300*rnd(k+50),d=v*(1-(1-u)**2.5),x=CX+Math.cos(an)*(d*.55+50),y=CY+Math.sin(an)*(d*.62+90)+90*u*u,l=26*(1-u);c.strokeStyle=rgb(k%5?G:'255,255,255',1-u);c.lineWidth=3.4*(1-u*.6);c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(an)*l,y-Math.sin(an)*l);c.stroke()}}
    c.restore();if(f>=58&&f<62){c.fillStyle=rgb('255,205,212',.25*(1-(f-58)/4));c.fillRect(0,0,W,H)}}
  title(t);
  SMALL.imageSmoothingQuality='high';SMALL.drawImage(c.canvas,0,0,${OW},${OH});return SMALL.canvas.toDataURL('image/jpeg',.94)}
const SMALL=Object.assign(document.createElement('canvas'),{width:${OW},height:${OH}}).getContext('2d',{alpha:false});
</script>`;
(async()=>{const out=process.argv[2],ids=process.argv.length>3?process.argv.slice(3).map(Number):[...Array(INTRO+LOOP).keys()];
for(const p of['part0','part1'])fs.mkdirSync(out+'/'+p,{recursive:true});
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});await p.setContent(page);await p.evaluate(()=>ready());
for(const i of ids){const d=await p.evaluate(i=>draw(i),i),n=i<INTRO?i:i-INTRO;fs.writeFileSync(`${out}/${i<INTRO?'part0':'part1'}/${String(n).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close()})();
