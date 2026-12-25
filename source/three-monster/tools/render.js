// Draws the boot animation: three original jelly monsters. node render.js OUTDIR [frame ...]
const {chromium}=require('playwright'),fs=require('fs');
const W=1220,H=900,INTRO=60,LOOP=120;
const page=`<canvas id=c width=${W} height=${H}></canvas><script>
const c=document.getElementById('c').getContext('2d',{alpha:false}),PI=Math.PI,INTRO=${INTRO},LOOP=${LOOP},G=675;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const bump=(a,b,c,d,x)=>ss(a,b,x)*(1-ss(c,d,x));            // up between a and b, down between c and d
const el=(x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(a,.1),Math.max(b,.1),r,0,2*PI)};
// a jump: squash, fly, land, settle. gives height and stretch
function hop(f,s,len,h){const t=(f-s)/len;if(t<-.35||t>1.7)return[0,1];
  if(t<0)return[0,1-.16*Math.sin((t+.35)/.35*PI)];
  if(t<1)return[h*4*t*(1-t),1+.14*Math.abs(1-2*t)];
  const u=(t-1)/.7;return[0,1-.22*Math.sin(u*PI*2.5)*(1-u)**2]}
function body(w,h,lean){c.beginPath();c.moveTo(-w*.5,0);
  c.bezierCurveTo(-w*.62,-h*.30,-w*.50+lean,-h,lean,-h);c.bezierCurveTo(w*.50+lean,-h,w*.62,-h*.30,w*.5,0);
  c.bezierCurveTo(w*.42,h*.07,-w*.42,h*.07,-w*.5,0);c.closePath()}
function eye(x,y,r,lx,ly,open,col){c.save();el(x,y,r,r);c.fillStyle='#fff';c.fill();c.clip();
  el(x+lx*r*.42,y+ly*r*.42,r*.56,r*.56);c.fillStyle='#17131f';c.fill();el(x+lx*r*.42-r*.2,y+ly*r*.42-r*.22,r*.17,r*.17);c.fillStyle='#fff';c.fill();
  c.fillStyle=col;c.fillRect(x-r-2,y-r-2,2*r+4,(1-open)*(2*r+4));c.restore();
  if(open<.1){c.beginPath();c.arc(x,y-r*.1,r*.7,.15*PI,.85*PI);c.strokeStyle='#17131f';c.lineWidth=6;c.lineCap='round';c.stroke()}}
function monster(m,o){const w=m.w/Math.sqrt(o.s),h=m.h*o.s,L=o.lean||0;
  const near=cl(1-o.y/260);el(m.x,G+10,w*.52*(.6+.4*near)*o.up,15*near*o.up);c.fillStyle='rgba('+m.rgb+',.20)';c.fill();
  c.save();c.beginPath();c.rect(0,0,${W},G+22);c.clip();c.translate(m.x+(o.dx||0),G-o.y+(1-o.up)*(m.h+130));
  // feet
  for(const s of[-1,1]){el(s*w*.24,4,w*.15,17);c.fillStyle=m.dark;c.fill()}
  // things on the head, behind the body
  c.save();c.translate(L,-h);const wob=(o.wob||0);
  if(m.top==='horns')for(const s of[-1,1]){c.save();c.translate(s*w*.27,24);c.rotate(s*.35+wob*.3);c.beginPath();c.moveTo(-20,10);c.quadraticCurveTo(-14,-40,s*14,-62);c.quadraticCurveTo(22,-26,20,10);c.closePath();c.fillStyle='#ffe9c4';c.fill();c.restore()}
  if(m.top==='sprout'){c.save();c.rotate(wob);c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(6,-28,0,-58);c.strokeStyle='#2f8f4e';c.lineWidth=11;c.lineCap='round';c.stroke();
    for(const s of[-1,1]){c.save();c.translate(0,-54);c.rotate(s*(1+wob*.6));c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(30,-34,0,-78);c.quadraticCurveTo(-30,-34,0,0);c.fillStyle=s<0?'#7fe08a':'#58c46d';c.fill();c.restore()}c.restore()}
  if(m.top==='ears')for(const s of[-1,1]){c.save();c.translate(s*w*.27,34);c.rotate(s*(.55+wob*1.2));el(0,-52,27,60);c.fillStyle=m.col;c.fill();el(0,-50,13,40);c.fillStyle='#ffc9ec';c.fill();c.restore()}
  c.restore();
  // arms
  for(const s of[-1,1]){c.save();c.translate(s*w*.50,-h*.36);c.rotate(s*(-.5-1.9*(o.arm||0)));el(s*20,16,17,36,-s*.5);c.fillStyle=m.dark;c.fill();c.restore()}
  body(w,h,L);const g=c.createRadialGradient(L-w*.18,-h*.78,10,0,-h*.45,h*.85);g.addColorStop(0,m.lite);g.addColorStop(.45,m.col);g.addColorStop(1,m.dark);c.fillStyle=g;c.fill();
  c.save();c.clip();
  if(m.top==='ears'){c.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<3;i++){el(0,-h*.02-i*h*.13,w*.7,h*.028);c.fill()}}
  if(m.top==='horns'){c.fillStyle='rgba(120,20,20,.22)';for(const[a,b,r]of[[-.36,.30,17],[-.28,.17,11],[.38,.24,15],[.30,.12,9]]){el(a*w,-b*h,r,r);c.fill()}}
  el(L-w*.2,-h*.86,w*.13,h*.045,-.5);c.fillStyle='rgba(255,255,255,.5)';c.fill();c.restore();
  // face
  const fx=L*.7+o.lx*9,fy=-h*.60+o.ly*6;
  if(m.eyes===3){eye(fx-56,fy+4,29,o.lx,o.ly,o.open,m.col);eye(fx+56,fy+4,29,o.lx,o.ly,o.open,m.col);eye(fx,fy-34,34,o.lx,o.ly,o.open,m.col)}
  else{const r=m.r;eye(fx-r*1.12,fy,r,o.lx,o.ly,o.open,m.col);eye(fx+r*1.12,fy,r*(m.top==='horns'?.78:1),o.lx,o.ly,o.open,m.col)}
  for(const s of[-1,1]){el(fx+s*w*.33,fy+h*.17,19,12);c.fillStyle='rgba(255,120,140,'+(.32+.4*(o.blush||0))+')';c.fill()}
  const my=fy+h*.20,O=o.mouth||0;
  if(O>.08){el(fx,my+6,18+16*O,5+28*O);c.fillStyle='#3a1020';c.fill();c.save();c.clip();el(fx,my+16+26*O,20,15);c.fillStyle='#ff7d92';c.fill();c.restore()}
  else{c.beginPath();c.arc(fx,my-12,25,.18*PI,.82*PI);c.strokeStyle='#3a1020';c.lineWidth=7;c.lineCap='round';c.stroke()}
  if(m.top==='horns'&&O<=.08){c.beginPath();c.moveTo(fx+4,my+10);c.lineTo(fx+11,my+25);c.lineTo(fx+18,my+7);c.closePath();c.fillStyle='#fff';c.fill()}
  c.restore()}
const A={x:285,w:240,h:270,r:43,top:'horns',col:'#ff6a4d',lite:'#ffa68c',dark:'#c23a2c',rgb:'255,106,77'},
      B={x:610,w:310,h:350,eyes:3,top:'sprout',col:'#38cdb4',lite:'#9af2de',dark:'#14857c',rgb:'56,205,180'},
      C={x:935,w:215,h:215,r:40,top:'ears',col:'#a77bff',lite:'#d6c1ff',dark:'#6a3fc4',rgb:'167,123,255'};
const blink=(f,a)=>1-bump(a,a+2,a+3,a+6,f);
function pop(f,s){const t=(f-s)/20;if(t<=0)return 0;if(t>=1.6)return 1;return 1-Math.exp(-4.2*t)*Math.cos(t*6.4)*(1-ss(1.2,1.6,t))}
function draw(i){c.fillStyle='#000';c.fillRect(0,0,${W},${H});
  const f=i-INTRO,q=f<0;const br=p=>1+.018*Math.sin(2*PI*(f/60+p));
  // one loop: A shows off, B sneezes, C gets a fright, everybody stares at B
  const hA=q?[0,1]:hop(f,8,16,120),hA2=q?[0,1]:hop(f,33,9,38),hC=q?[0,1]:hop(f,66,20,190);
  const inh=q?0:bump(42,60,61,64,f),ach=q?0:bump(61,63,67,80,f),st=q?0:bump(80,88,104,114,f),wA=q?0:bump(6,12,40,46,f);
  monster(A,{s:br(0)*hA[1]*hA2[1],y:hA[0]+hA2[0],up:pop(i,4),lx:.55*(wA?0:0)+.7*Math.max(inh,st)-.0,ly:-.1-.3*inh,open:blink(f,30)*blink(f,96),mouth:Math.max(.75*bump(8,12,24,30,f),.8*ach),arm:Math.max(bump(6,12,24,30,f),ach),lean:-46*ach+10*st,dx:-16*ach,wob:.2*Math.sin(f*.5)*wA});
  monster(C,{s:br(.6)*hC[1],y:hC[0],up:pop(i,24),lx:-.75*Math.max(wA,inh,st),ly:-.05-.3*inh,open:blink(f,22)*blink(f,92)*(1),mouth:Math.max(.25*inh,bump(64,67,80,88,f)),arm:bump(64,68,80,90,f),lean:26*ach-6*st,wob:.35*bump(66,70,78,94,f)*Math.cos(f*.6)});
  monster(B,{s:br(.3)*(1+.13*inh-.20*ach),y:0,up:pop(i,13),lx:-.75*wA*(1-inh)+.65*st*Math.sin((f-80)/32*2*PI),ly:-.65*inh+.1*st,open:Math.min(blink(f,18),1-.55*inh,1-ach),mouth:Math.max(.55*inh,ach),arm:.5*inh,blush:st,wob:-.22*inh+.5*ach*Math.sin(f*1.3)+.1*st*Math.sin(f*.5)});
  // the sneeze
  if(ach>0&&f>=62){const t=(f-62)/18;for(let k=0;k<11;k++){const a=(.12+.076*k)*PI,v=150+70*((k*7)%5)/4,d=v*(1-(1-cl(t))**2);el(610+Math.cos(a)*d*1.25,490+Math.sin(a)*d*.75+60*t*t,(15-(k%3)*4)*(1-t*.6),(15-(k%3)*4)*(1-t*.6));c.fillStyle='rgba(205,255,240,'+.75*cl(1-t)+')';c.fill()}}
  return c.canvas.toDataURL('image/jpeg',.92)}
</script>`;
(async()=>{const out=process.argv[2],ids=process.argv.length>3?process.argv.slice(3).map(Number):[...Array(INTRO+LOOP).keys()];
for(const p of['part0','part1'])fs.mkdirSync(out+'/'+p,{recursive:true});
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});await p.setContent(page);await p.evaluate(()=>document.fonts.ready);
for(const i of ids){const d=await p.evaluate(i=>draw(i),i),n=i<INTRO?i:i-INTRO;fs.writeFileSync(`${out}/${i<INTRO?'part0':'part1'}/${String(n).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await b.close()})();
