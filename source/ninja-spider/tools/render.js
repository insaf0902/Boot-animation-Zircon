// Draws the boot animation: an original ninja spider that webs up the screen. node render.js OUTDIR [frame ...]
const {chromium}=require('playwright'),fs=require('fs');
const W=720,H=1600,INTRO=66,LOOP=100;
const page=`<canvas id=c width=${W} height=${H}></canvas><script>
const c=document.getElementById('c').getContext('2d',{alpha:false}),PI=Math.PI,W=${W},H=${H},INTRO=${INTRO},LOOP=${LOOP},CX=360,CY=770;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const bump=(a,b,d,e,x)=>ss(a,b,x)*(1-ss(d,e,x)),rnd=s=>{s=Math.sin(s*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const el=(x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(a,.1),Math.max(b,.1),r,0,2*PI)};
const LIME='#c6ff3d',ORANGE='#ff8a2b';
function scene(){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#07060f');g.addColorStop(.6,'#1a1238');g.addColorStop(1,'#2c1748');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){el(rnd(i)*W,rnd(i+99)*980,1+rnd(i+7)*1.6,1+rnd(i+7)*1.6);c.fillStyle='rgba(220,215,255,'+(.2+.5*rnd(i+5))+')';c.fill()}
  g=c.createRadialGradient(CX,CY,260,CX,CY,560);g.addColorStop(0,'rgba(124,92,240,.45)');g.addColorStop(1,'rgba(124,92,240,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createRadialGradient(CX-90,CY-110,30,CX,CY,320);g.addColorStop(0,'#9a86f5');g.addColorStop(1,'#5a41bd');el(CX,CY,300,300);c.fillStyle=g;c.fill();
  for(const[x,y,r]of[[-150,-120,44],[120,-190,30],[190,60,52],[-60,215,36],[-210,70,24]]){el(CX+x,CY+y,r,r*.94);c.fillStyle='rgba(60,40,140,.22)';c.fill()}
  for(const[k,col,base,win]of[[0,'#1d1238',1240,0],[1,'#0c0819',1370,1]]){let x=-20,i=k*50;while(x<W+20){const w=70+rnd(i+1)*90,h=rnd(i+2)*190,y=base-h;c.fillStyle=col;c.fillRect(x,y,w+1,H-y);
      if(rnd(i+3)>.55){c.fillRect(x+w*.45,y-46,6,48);c.fillRect(x+w*.3,y-16,w*.36,16)}
      if(win)for(let a=0;a<3;a++)for(let b=0;b<6;b++)if(rnd(i*9+a*13+b*5)>.72){c.fillStyle=rnd(i+a+b)>.5?'#ffcf6b':'#7ee0d6';c.globalAlpha=.75;c.fillRect(x+14+a*(w-34)/3,y+24+b*38,10,15);c.globalAlpha=1}
      x+=w;i+=4}}}
// a web stuck to the glass. g: how far it has spread, d: how far it has come loose
function web(x,y,R,seed,g,d){if(g<=0||d>=1)return;c.save();c.translate(x,y+d*d*520);c.rotate(rnd(seed)*.6-.3+d*.25);c.scale(1-d*.25,1+d*.35);c.globalAlpha=1-ss(.35,1,d);
  const n=R>500?16:11,A=[],L=[];for(let i=0;i<n;i++){A.push((i+(rnd(seed+i)-.5)*.5)/n*2*PI);L.push(R*(.78+.36*rnd(seed+i*3+1)))}
  c.lineCap='round';c.shadowColor='rgba(190,175,255,.9)';c.shadowBlur=9;c.strokeStyle='#fff';
  for(let i=0;i<n;i++){const r=L[i]*g;c.lineWidth=R>500?5:4.2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(A[i]+.06)*r*.5,Math.sin(A[i]+.06)*r*.5,Math.cos(A[i])*r,Math.sin(A[i])*r);c.stroke();
    el(Math.cos(A[i])*r,Math.sin(A[i])*r,5.5,5.5);c.fillStyle='#fff';c.fill()}
  const m=R>500?9:6;for(let k=1;k<=m;k++){const q=k/(m+.7);if(g<q*.8)break;c.lineWidth=R>500?3.4:2.8;c.beginPath();
    for(let i=0;i<=n;i++){const a=A[i%n],r=L[i%n]*q*g*(.94+.12*rnd(seed+k*7+i%n)),px=Math.cos(a)*r,py=Math.sin(a)*r;
      if(!i){c.moveTo(px,py)}else{const b=A[i-1],r0=L[i-1]*q*g,ma=b+(((a-b)%(2*PI))+2*PI)%(2*PI)/2,mr=(r+r0)/2*.80;c.quadraticCurveTo(Math.cos(ma)*mr,Math.sin(ma)*mr,px,py)}}c.stroke()}
  c.shadowBlur=14;c.fillStyle='#fff';c.beginPath();const B=(R>500?34:26)*Math.min(1,g*1.4);for(let i=0;i<=20;i++){const a=i/20*2*PI,r=B*(.8+.45*rnd(seed+40+i%20));i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()}
// jointed leg: hip, knee, foot
function leg(x0,y0,x1,y1,x2,y2,w){c.lineCap=c.lineJoin='round';
  for(const[col,k]of[['#8f7bff',7],['#1b1630',0]]){c.strokeStyle=col;c.lineWidth=w+k;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.lineWidth=w*.72+k;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
  c.strokeStyle=LIME;c.lineWidth=w*.72;c.beginPath();c.moveTo(mix(x1,x2,.42),mix(y1,y2,.42));c.lineTo(mix(x1,x2,.54),mix(y1,y2,.54));c.stroke();el(x2,y2,w*.42,w*.42);c.fillStyle=LIME;c.fill()}
const REST=[[-150,-20,-185,95],[-172,-85,-235,20],[-165,-135,-232,-120],[-120,-170,-150,-235]];
// o: x y s r, tuck 0..1, look, aim [x,y,amount] for each front leg, open, t (time for the scarf)
function spider(o){c.save();c.translate(o.x,o.y);c.rotate(o.r);c.scale(o.s,o.s);const tip=[];
  // abdomen
  let g=c.createRadialGradient(-30,-150,10,0,-110,120);g.addColorStop(0,'#4a3d86');g.addColorStop(1,'#15102a');el(0,-108,88,98);c.fillStyle='#8f7bff';c.fill();el(0,-107,84,94);c.fillStyle=g;c.fill();
  c.strokeStyle=ORANGE;c.lineWidth=9;c.lineCap='round';for(const k of[0,1,2]){c.beginPath();c.moveTo(-26+k*5,-172+k*22);c.lineTo(0,-158+k*22);c.lineTo(26-k*5,-172+k*22);c.stroke()}
  for(let i=3;i>=0;i--)for(const s of[-1,1]){let[kx,ky,fx,fy]=REST[i];const w=Math.sin(o.t*2*PI/50+i+(s>0?2:0))*4;
    kx=mix(kx,-95-i*8,o.tuck);ky=mix(ky,-40-i*38,o.tuck);fx=mix(fx,-52-i*18,o.tuck);fy=mix(fy,60-i*62,o.tuck);
    const a=i===0&&o.aim[s<0?0:1];if(a){const d=Math.hypot(a[0],a[1])||1,ux=-s*a[0]/d,uy=a[1]/d;kx=mix(kx,-125+ux*35,a[2]);ky=mix(ky,-5+uy*45,a[2]);fx=mix(fx,-125+ux*150,a[2]);fy=mix(fy,-5+uy*170,a[2])}
    leg(s*52,-28-i*14,-s*kx,ky+w*.5,-s*fx,fy+w,27-i*2);if(i===0)tip[s<0?0:1]=[s*-fx,fy+w]}
  // scarf tails
  for(const k of[0,1]){c.beginPath();c.moveTo(62,-46);for(let i=1;i<=12;i++){const q=i/12;c.lineTo(62+q*(150+k*28)*(o.wind||1),-46-q*(38-k*62)+Math.sin(o.t*2*PI/25-q*5+k*1.3)*20*q)}c.strokeStyle=k?'#d9641a':ORANGE;c.lineWidth=22-k*4;c.lineJoin='round';c.stroke()}
  // head
  const head=e=>{c.beginPath();c.moveTo(-84-e,0);c.bezierCurveTo(-88-e,-70-e,-48,-88-e,0,-88-e);c.bezierCurveTo(48,-88-e,88+e,-70-e,84+e,0);c.bezierCurveTo(80+e,56+e,38,74+e,0,74+e);c.bezierCurveTo(-38,74+e,-80-e,56+e,-84-e,0);c.closePath()};
  head(4);c.fillStyle='#8f7bff';c.fill();head(0);g=c.createRadialGradient(-26,-50,8,0,0,112);g.addColorStop(0,'#40356f');g.addColorStop(1,'#141026');c.fillStyle=g;c.fill();
  c.save();c.clip();c.fillStyle=ORANGE;c.beginPath();c.moveTo(-100,-66);c.quadraticCurveTo(0,-86,100,-66);c.lineTo(100,-40);c.quadraticCurveTo(0,-58,-100,-40);c.closePath();c.fill();c.restore();
  // eyes: two big, two small
  for(const s of[-1,1]){const lx=o.look[0],ly=o.look[1];
    for(const[x,y,r]of[[s*33,2,31],[s*70,-14,12]]){c.save();el(x,y,r,r);c.shadowColor=LIME;c.shadowBlur=20*o.s;c.fillStyle=LIME;c.fill();c.shadowBlur=0;c.clip();
      el(x+lx*r*.34,y+ly*r*.34,r*.60,r*.60);c.fillStyle='#10200a';c.fill();el(x+lx*r*.34-r*.22,y+ly*r*.34-r*.24,r*.2,r*.2);c.fillStyle='#fff';c.fill();
      c.fillStyle='#221b40';c.beginPath();c.moveTo(x-r*1.4,y-r*1.4);c.lineTo(x+r*1.4,y-r*1.4);const e=mix(1.15,-1,o.open),t=.30*o.fierce*s;c.lineTo(x+r*1.4,y+r*(e-t));c.lineTo(x-r*1.4,y+r*(e+t));c.closePath();c.fill();c.restore()}}
  // little fangs and grin
  c.strokeStyle='#a897ff';c.lineWidth=5;c.beginPath();c.moveTo(-15,46);c.quadraticCurveTo(4,57,20,42);c.stroke();for(const s of[-1,1]){c.beginPath();c.moveTo(s*9-5,49);c.lineTo(s*9,63);c.lineTo(s*9+5,49);c.closePath();c.fillStyle='#fff';c.fill()}
  c.restore();const C=Math.cos(o.r),S=Math.sin(o.r);return tip.map(([x,y])=>[o.x+o.s*(x*C-y*S),o.y+o.s*(x*S+y*C)])}
function thread(x0,y0,x1,y1,w){c.strokeStyle='#fff';c.shadowColor='rgba(190,175,255,.9)';c.shadowBlur=8;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.shadowBlur=0}
//          frame  x    y    size seed
const SHOT=[[ 6, 150, 350,250, 3],[18, 585,1130,270,21],[30, 130,1240,255,35],[41, 590, 390,240,52],[56, 360, 770,980,77]];
function draw(i){const f=i-INTRO,q=f<0;let sx=0,sy=0;
  if(!q)for(const[a,,,R]of SHOT){const k=f-a-4;if(k>=0&&k<8){const m=(R>500?17:7)*(1-k/8);sx+=Math.sin(k*2.6)*m;sy+=Math.cos(k*3.1)*m}}
  c.setTransform(1.05,0,0,1.05,-18+sx,-40+sy);scene();
  const o={x:CX,y:CY,s:1,r:0,tuck:0,look:[0,.1],aim:[null,null],open:1,fierce:.55,t:q?i+LOOP-INTRO:f};
  if(q){ // swings across twice as big each time, then drops onto the glass
    if(i<40){const u=cl((i-6)/34),a=mix(1.05,-.62,.5-.5*Math.cos(u*PI));const L=930,px=360,py=-260;o.x=px-Math.sin(a)*L*.5;o.y=py+Math.cos(a)*L*mix(.72,1,u);o.r=a*.75;o.s=mix(.38,.6,u);o.tuck=1;o.look=[.7,.2];o.wind=-1.1;
      if(i>=6)thread(px,py,o.x+Math.sin(o.r)*o.s*195,o.y-Math.cos(o.r)*o.s*195,3.5)}
    else{const u=cl((i-40)/14),a=-.62,x0=360-Math.sin(a)*930*.5,y0=-260+Math.cos(a)*930,e=u*u;o.x=mix(x0,CX,ss(0,1,u));o.y=mix(y0,CY,e)-250*4*u*(1-u)*.8;o.r=mix(a*.75,-2*PI,ss(0,1,u));o.s=mix(.6,1,e);o.tuck=1-ss(.7,1,u);
      if(i>=54){const k=i-54;o.s=1+.16*Math.exp(-k*.35)*Math.cos(k*1.1)*(1-ss(6,12,k));o.r=0}}}
  else{o.s=1+.012*Math.sin(f*2*PI/50)*ss(0,6,f)*(1-ss(94,100,f));o.open=1-bump(83,85,86,89,f);
    for(const[k,s]of SHOT.entries()){const[a,x,y,R]=s,p=bump(a-5,a-1,a+6,a+11,f),dx=(x-CX)/300,dy=(y-CY)/420;
      if(R<500){o.aim[x<CX?0:1]=p>0?[x-CX,y-CY,p]:o.aim[x<CX?0:1];o.look=[mix(o.look[0],cl(dx,-1,1),p),mix(o.look[1],cl(dy,-1,1),p)];o.fierce=Math.max(o.fierce,.55+.45*p);o.open=Math.min(o.open,1-.18*p);o.x-=dx*13*bump(a-1,a+1,a+2,a+9,f);o.y-=dy*13*bump(a-1,a+1,a+2,a+9,f)}
      else{const w=bump(a-8,a-3,a-2,a,f),z=bump(a-1,a+3,a+5,a+15,f);o.s*=1-.16*w+.24*z;o.fierce=Math.max(o.fierce,p);o.open=Math.min(o.open,1-.25*Math.max(w,z));for(const j of[0,1])if(p>0)o.aim[j]=[j?120:-120,150,p]}}}
  // hangs from its own thread once it has landed
  if(!q||i>=54)thread(CX,-60,o.x,o.y-195*o.s,3.5);
  const tip=i<6?null:spider(o);
  // webs, over everything
  if(!q)for(const[a,x,y,R,seed]of SHOT){const k=f-a;if(k<0)continue;const u=cl(k/4),big=R>500,al=1-ss(5,13,k);
    if(al>0)for(const[tx,ty]of big?tip:[tip[x<CX?0:1]]){const hx=mix(tx,x,u),hy=mix(ty,y,u);c.save();c.globalAlpha=al;c.fillStyle='#fff';c.shadowColor='rgba(190,175,255,1)';c.shadowBlur=16;
      const an=Math.atan2(hy-ty,hx-tx)+PI/2,w0=3,w1=big?9:4+u*12*(1-ss(4,9,k));c.beginPath();c.moveTo(tx+Math.cos(an)*w0,ty+Math.sin(an)*w0);c.lineTo(hx+Math.cos(an)*w1,hy+Math.sin(an)*w1);c.lineTo(hx-Math.cos(an)*w1,hy-Math.sin(an)*w1);c.lineTo(tx-Math.cos(an)*w0,ty-Math.sin(an)*w0);c.fill();
      if(u<1){el(hx,hy,10+u*24,10+u*24);c.fill()}c.restore()}
    if(k>=4){const v=(k-4)/5,g=v>=1.6?1:1-Math.exp(-4.5*v)*Math.cos(v*5)*(1-ss(1.1,1.6,v)),d=cl((f-78-rnd(seed)*4)/(big?16:15));web(x,y,R,seed,g,d);
      if(k<12)for(let j=0;j<9;j++){const an=rnd(seed+j*2)*2*PI,r=(k-3)*(16+rnd(seed+j)*20);el(x+Math.cos(an)*r,y+Math.sin(an)*r,7*(1-(k-4)/8),7*(1-(k-4)/8));c.fillStyle='#fff';c.fill()}}}
  c.setTransform(1,0,0,1,0,0);if(i<14){c.fillStyle='rgba(0,0,0,'+(1-ss(0,14,i))+')';c.fillRect(0,0,W,H)}
  return c.canvas.toDataURL('image/jpeg',.92)}
</script>`;
(async()=>{const out=process.argv[2],ids=process.argv.length>3?process.argv.slice(3).map(Number):[...Array(INTRO+LOOP).keys()];
for(const p of['part0','part1'])fs.mkdirSync(out+'/'+p,{recursive:true});
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});await p.setContent(page);
for(const i of ids){const d=await p.evaluate(i=>draw(i),i),n=i<INTRO?i:i-INTRO;fs.writeFileSync(`${out}/${i<INTRO?'part0':'part1'}/${String(n).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close()})();
