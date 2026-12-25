/* The moving pictures. Each scene is a small canvas that the browser scales up with hard pixels. */
{
const $=s=>document.querySelector(s),A=Art,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},mod=(a,n)=>((a%n)+n)%n,hash=n=>mod(Math.sin(n*127.1)*43758.5,1);

/* sky: six bands from top to horizon, for day, sunset and night, blended with a dither pattern */
const SKY=[['#55c3e6','#7ad4ea','#9fe1ec','#c2edea','#e2f6e2','#fdf6d8'],['#5a5da8','#8f63a5','#d56f92','#fa8d78','#ffb56b','#ffdf8e'],['#161b48','#1c2458','#25326b','#30437c','#40568c','#566c9c']],AMB=['#ffffff','#ffcdb4','#6d79c8'],BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>{const p=rgb(a),q=rgb(b);return p.map((v,i)=>Math.round(mix(v,q[i],t)))},when=(L,t)=>{const i=Math.min(L.length-2,Math.floor(t));return[L[i],L[i+1],t-i]};

/* a stage: canvas, pixel size, a layer for things that daylight touches (w) and one for things that glow (l) */
function stage(canvas,draw,opt={}){const g=canvas.getContext('2d'),st={canvas,W:1,H:1,S:3,t:0};let wc,lc,tc,sky,key='';
  const lay=c=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;return x};
  st.size=()=>{const r=canvas.parentElement.getBoundingClientRect(),cw=canvas.parentElement.clientWidth,ch=canvas.parentElement.clientHeight;st.phone=cw<760;st.S=opt.scale?opt.scale(cw,ch):Math.max(2,Math.floor(Math.min(cw/370,ch/205)+.15));st.W=Math.ceil(cw/st.S);st.H=Math.ceil(ch/st.S);canvas.width=st.W;canvas.height=st.H;canvas.style.width=st.W*st.S+'px';canvas.style.height=st.H*st.S+'px';wc=A.cv(st.W,st.H);lc=A.cv(st.W,st.H);tc=A.cv(st.W,st.H);sky=A.cv(st.W,st.H);key='';st.w=lay(wc);st.l=lay(lc);opt.size&&opt.size(st)};
  const rect=(c,k,x,y,a=1,b=1)=>{c.fillStyle=P[k]||k;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};
  st.r=(k,x,y,a,b)=>{rect(st.w,k,x,y,a,b);if(st.dark)st.l.clearRect(Math.round(x),Math.round(y),Math.round(a??1),Math.round(b??1))};st.g=(k,x,y,a,b)=>rect(st.l,k,x,y,a,b);
  st.d=(s,x,y)=>{if(x<st.W&&x+s.width>0&&y<st.H&&y+s.height>0){x=Math.round(x);y=Math.round(y);st.w.drawImage(s,x,y);if(st.dark){st.l.globalCompositeOperation='destination-out';st.l.drawImage(s,x,y);st.l.globalCompositeOperation='source-over'}}};st.dl=(s,x,y,a=1)=>{if(a<=0)return;st.l.globalAlpha=a;st.l.drawImage(s,Math.round(x),Math.round(y));st.l.globalAlpha=1};
  st.sky=(t,hz)=>{const k=[Math.round(t*24),hz,st.W,st.H].join();if(k===key)return;key=k;t=Math.round(t*24)/24;const [a,b,f]=when(SKY,t),C=a.map((c,i)=>blend(c,b[i],f)),x=sky.getContext('2d'),im=x.createImageData(st.W,st.H),D=im.data;for(let y=0;y<st.H;y++){const v=clamp(y/hz)*4.999,i=Math.floor(v),e=clamp((v-i-.55)/.45)*16;for(let q=0;q<st.W;q++){const c=C[e>BAY[(y&3)*4+(q&3)]+.5?i+1:i],o=(y*st.W+q)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}x.putImageData(im,0,0)};
  st.stars=(t,hz)=>{if(t<1.3)return;for(let i=0;i<70;i++){const x=hash(i)*st.W,y=hash(i+99)*hz*.75;if(hash(i+7)+Math.sin(st.t*1.5+i)*.25<(t-1.2))st.g(i%6?'#aebcf0':'white',x,y,1,1)}};
  st.render=now=>{st.t=now/1000;st.w.clearRect(0,0,st.W,st.H);st.l.clearRect(0,0,st.W,st.H);const t=draw(st)||0;g.drawImage(sky,0,0);if(t>.02){const [a,b,f]=when(AMB,t),c=blend(a,b,f),x=tc.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,st.W,st.H);x.fillStyle=`rgb(${c})`;x.fillRect(0,0,st.W,st.H);x.globalCompositeOperation='destination-in';x.drawImage(wc,0,0);st.w.globalCompositeOperation='multiply';st.w.drawImage(tc,0,0);st.w.globalCompositeOperation='source-over'}g.drawImage(wc,0,0);g.drawImage(lc,0,0)};
  let on=false,seen=false;const loop=n=>{if(!on)return;st.render(n);requestAnimationFrame(loop)},go=()=>{const v=seen&&!document.hidden&&!calm;if(v&&!on){on=true;requestAnimationFrame(loop)}else if(!v)on=false};
  new ResizeObserver(()=>{st.size();st.render(calm?opt.still??30000:performance.now())}).observe(canvas.parentElement);new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()},{rootMargin:'80px'}).observe(canvas);document.addEventListener('visibilitychange',go);
  st.once=()=>{if(!on)st.render(calm?opt.still??30000:performance.now())};st.pt=e=>{const r=canvas.getBoundingClientRect();return[(e.clientX-r.left)/st.S,(e.clientY-r.top)/st.S]};return st}

/* water seen from the side */
const water=(s,x0,x1,y,cam)=>{x0=Math.max(0,Math.round(x0));x1=Math.min(s.W,Math.round(x1));if(x1<=x0||y>s.H)return;const n=x1-x0;s.r('sea',x0,y,n,s.H-y);const d1=y+22,d2=y+58;for(const [d,k] of[[d1,'dsea'],[d2,'ddsea']]){if(d>s.H)continue;for(let j=0;j<6;j++)for(let x=x0;x<x1;x++)if(j*2.7>BAY[(j&3)*4+(Math.round(x+cam)&3)])s.r(k,x,d-6+j);s.r(k,x0,d,n,s.H-d)}
  for(let x=x0;x<x1;x++){const h=Math.sin((x+cam)/6+s.t*2)+Math.sin((x+cam)/11-s.t*1.3);s.r(h>.7?'foam':h>-.4?'lsea':'sea',x,y-(h>1?1:0),1,h>1?2:1)}
  for(let j=1;j<9;j++){const yy=y+j*j*.9+j*2;for(let k=0;k<n/26+1;k++){const x=mod(hash(k*9+j)*400+Math.sin(s.t*.7+j+k)*5-cam*(1),n+20)-10+x0,w=3+hash(k+j*3)*8;if(x>=x0&&x+w<=x1)s.r(j<4?'lsea':'sea',x,yy,w,1)}}};
const HALO=(()=>{const c=A.cv(33,33),g=c.getContext('2d');for(let y=0;y<33;y++)for(let x=0;x<33;x++){const d=Math.hypot(x-16,y-16)/16;if(d<1){g.fillStyle=`rgba(255,200,61,${d<.45?.34:d<.72?.2:(x+y)%2?.16:.05})`;g.fillRect(x,y,1,1)}}return c})();
const smoke=(s,x,y,n=5)=>{for(let i=0;i<n;i++){const k=mod(s.t*.35+i/n,1);const z=2+k*6;s.r(k>.6?'#e8eef4':'white',x-k*22-z/2,y-k*20-z/2+Math.sin(i*3+s.t)*1.5,z*(1-k*.3),z*(1-k*.3))}};
const puff=(s,x,y,k)=>{if(k>0&&k<1)for(let i=0;i<8;i++)s.r('white',x+Math.cos(i*.8)*k*22,y-Math.abs(Math.sin(i*.8))*k*7,3*(1-k)+1,3*(1-k)+1)};
const clouds=[A.cloud(74,5),A.cloud(48,12),A.cloud(96,23),A.cloud(36,8)];
const drift=(s,n,top,h,cam,sp=3)=>{for(let i=0;i<n;i++){const c=clouds[i%4],w=s.W+130;s.d(c,mod(hash(i+3)*w+s.t*sp*(.6+hash(i))-cam*.12*(1+i%3*.4),w)-110,top+hash(i+20)*h)}};
const tall=(s,x,y,h,w,k,sh)=>{s.r('ink',x-1,y,w+2,h);s.r(k,x,y,w,h);s.r(sh,x+w-1,y,1,h);for(let j=6;j<h-6;j+=14)for(let i=0;i<7;i++)s.r(sh,x+Math.round(i*(w-2)/7),y+j+i,1,1)};
/* a harbour crane: legs, beam, and a trolley with its cable */
const crane=(s,x0,x1,top,foot,tx,drop,legs)=>{for(const x of legs||[x0+22,x1-30])tall(s,x,top+5,foot-top-5,5,'sun','dsun');s.r('ink',x0-1,top-1,x1-x0+2,8);s.r('sun',x0,top,x1-x0,6);s.r('dsun',x0,top+4,x1-x0,2);for(let x=x0+3;x<x1-3;x+=6)s.r('dsun',x,top+1,2,2);const mx=Math.round((x0+x1)/2);for(let i=0;i<=22;i++){s.r('dsun',mx-3-i*(mx-x0-30)/22,top-22+i,2,1);s.r('dsun',mx+3+i*(x1-mx-36)/22,top-22+i,2,1)}s.r('sun',mx-4,top-24,8,4);s.g('coral',mx-1,top-26,2,2);if(tx==null)return;s.r('ink',tx-7,top+5,14,6);s.r('coral',tx-6,top+6,12,4);s.r('ink',tx-5,top+11,1,drop-top-13);s.r('ink',tx+4,top+11,1,drop-top-13);s.r('ink',tx-13,drop-3,26,3);s.r('steel',tx-12,drop-3,24,1)};
const stack=(s,x,y,q)=>q.forEach((c,i)=>s.d(YARD[c],x,y-11*(i+1)+i));const YARD=['coral','sun','leaf','blue','white','teal'].map(k=>A.box(26,11,k));

/* ---------- 1. the port ---------- */
{const INTRO=$('.hero .intro'),HUES=['sun','leaf','blue','white'],LET=[...'LEIA'].map((l,i)=>A.big(l,HUES[i]));let town=null,hop=-9,toot=-9,t0=null;
const s=stage($('#port'),s=>{const {W,H}=s;t0??=s.t;const age=calm?99:s.t-t0,wl=Math.round(H*(s.phone?.63:.745)),cx=Math.round(W*(s.phone?.5:.655)),qy=wl-13;
  s.sky(0,wl);const sx=s.phone?W*.82:W*.5,sy=s.phone?H*.31:24;for(let j=-11;j<=11;j++){const w=Math.floor(Math.sqrt(121-j*j));s.r(j<-3?'white':'lsun',sx-w,sy+j,w*2,1)}
  drift(s,s.phone?4:6,s.phone?H*.24:4,s.phone?50:44,0);
  const pl=mod(s.t*26+W*.3,W+420)-150;if(!s.phone){s.w.globalAlpha=clamp((pl-W*.34)/(W*.1));s.d(PLN,pl,20+Math.sin(s.t)*2);s.w.globalAlpha=1}
  s.d(town.day,0,qy-town.day.height);
  /* quay */s.r('sh2',0,qy,W,wl-qy);s.r('sh',0,qy,W,3);s.r('steel',0,wl-3,W,3);for(let x=5;x<W;x+=22)s.r('ink',x,wl-6,5,6);
  const ct=Math.max(wl-(s.phone?108:122),s.phone?Math.ceil((INTRO.offsetTop+INTRO.offsetHeight)/s.S)+4:0),hi=Math.max(wl-92,ct+14);const lift=[];let tx=cx+88,drop=hi-4;const base=age-1,slot=i=>cx-41+i*28+.5;
  const bob=Math.round(Math.sin(s.t*1.1)*1.2);let dip=0;const land=[0,0,0,0];
  for(let i=0;i<4;i++){const a=base-i*1.25;land[i]=a>=.72;if(a>=.72&&a<1.05)dip=Math.round(Math.sin((a-.72)/.33*Math.PI)*2);if(a>=0&&a<1.25){const k=smooth(0,.4,a);tx=mix(cx+88,slot(i),a<.85?k:1-smooth(.85,1.25,a));const top=hi,low=wl-52-21-11+35;drop=a<.4?top:a<.72?mix(top,low,smooth(.4,.72,a)):mix(low,top,smooth(.76,1,a));if(a<.72)lift.push([i,tx,drop])}}
  for(const [x,q] of s.phone?[]:[[cx-168,[0,3,1]],[cx-196,[2,1]],[cx-225,[4,0,5,2]],[cx-253,[3,2]],[8,[1,5,0]],[36,[2,3]]])stack(s,x,qy+1,q);
  const tk=mod(s.t*22,W+260)-100;s.d(A.truck,tk,qy-29);s.d(YARD[2],tk+18,qy-17);for(const o of[8,74])s.d(A.wheel[Math.floor(tk/3)&1],tk+o,qy-7);
  if(wl-ct>70)crane(s,cx-104,cx+104,ct,qy,tx,drop);
  const y=wl-52+bob+dip,x=cx-91;smoke(s,x+15,y-2);s.d(A.ship,x,y);for(let i=0;i<4;i++)s.d(YARD[[3,0,1,2][i]],slot(i)-13,y+25);
  for(let i=0;i<4;i++)if(land[i]){const q=(s.t-hop-i*.12)/.5,j=q>0&&q<1?Math.sin(q*Math.PI)*16:0;s.d(LET[i],slot(i)-13.5,y+4-j)}
  for(const [i,tx2,dr] of lift)s.d(LET[i],tx2-13.5,dr);for(let i=0;i<4;i++)puff(s,slot(i),y+24,(base-i*1.25-.72)/.4);
  const say=(s.t-toot)/1.6;if(say<1){smoke(s,x+15,y-4,9);A.word((k,a,b,c,d)=>s.r(k,a,b,c,d),'TOOT!',x-6-say*8,y-20-say*10,'ink',2)}
  /* Leia on the quay */if(!s.phone){const lx=cx-122,wv=Math.floor(s.t*4)%8<4&&s.t%6<3;s.d(wv?A.wave[0]:A.leia[0],lx,qy-23-(wv&&Math.floor(s.t*4)%2?1:0));s.d(A.clip,lx-3,qy-12)}
  for(let i=0;i<5;i++){const a=s.t*.4+i*2;s.d(A.gull[Math.floor(s.t*4+i)&1],cx+30+Math.cos(a)*(40+i*14),wl-128+Math.sin(a*1.3)*9+i*5)}
  water(s,0,W,wl,0);const bx=W+40-mod(s.t*13,W+260);s.d(BOAT,bx,wl+(s.phone?22:14)+Math.round(Math.sin(s.t*2)));s.r('foam',bx+56,wl+(s.phone?38:30),16,1);if(s.phone){const wv=Math.floor(s.t*4)%8<4;s.r('ink',0,wl+30,42,6);s.r('wood',0,wl+31,41,3);for(const x of[6,32]){s.r('ink',x,wl+36,4,60);s.r('dwood',x+1,wl+36,2,60)}s.d(wv?A.wave[0]:A.leia[0],12,wl+5-(wv&&Math.floor(s.t*4)%2?1:0));s.d(A.clip,9,wl+16)}
  for(let i=0;i<4;i++)s.d(FISH[Math.floor(s.t*5+i)&1],W-mod(s.t*(9+i*3)+i*90,W+40),wl+36+i*9+(s.phone?20:0));return 0},
 {size:s=>{town=A.city(s.W+10,Math.min(74,Math.round(s.H*.33)),23,A.FAR,s.phone?[['wat',34],['maha',132]]:[['wat',Math.round(s.W*.41)],['maha',Math.round(s.W*.93)]])}});
const PLN=(()=>{const c=A.cv(71,29),g=c.getContext('2d'),f=A.cv(142,58),h=f.getContext('2d');h.drawImage(A.plane,0,0);h.fillStyle=P.white;h.fillRect(56,21,28,9);h.fillStyle=P.coral;h.fillRect(56,30,28,2);h.fillStyle=P.sh;h.fillRect(56,32,28,8);h.clearRect(56,40,28,5);h.drawImage(A.wing,42,30);g.imageSmoothingEnabled=false;g.drawImage(f,0,0,71,29);return c})(),BOAT=A.flip(A.boat),FISH=A.fish.map(A.flip);
s.canvas.addEventListener('click',e=>{const [x,y]=s.pt(e),wl=s.H*(s.phone?.63:.745);if(y<wl+6&&y>wl-70){hop=s.t;toot=s.t}})}

/* ---------- 2. one crate, all the way to Bangkok ---------- */
{const X={dock:760,plane:985,take:1130,up:1500,down:1940,land:2260,park:2430,belt:2492,scan:2612,end:2760,truck:2822,stop:4262,shop:4330},STOP=[300,1720,2612,3520,4366];
const trip=$('#trip'),lis=[...trip.querySelectorAll('.cards>li')],route=$('#route'),dots=[...route.querySelectorAll('li')];let marks=[],p=0,isl,town,street,last=0;
const measure=()=>{const top=trip.getBoundingClientRect().top+scrollY;marks=lis.map(li=>{const r=li.firstElementChild.getBoundingClientRect();return r.top+scrollY-top+r.height/2-innerHeight*(innerWidth<760?.72:.52)})};
const want=()=>{const y=scrollY-trip.offsetTop;let i=0;while(i<marks.length-2&&y>=marks[i+1])i++;return i+clamp((y-marks[i])/(marks[i+1]-marks[i]))};
const TANK=()=>0;
const s=stage($('#world'),s=>{const {W,H}=s,dt=clamp(s.t-last,.001,.05);last=s.t;p=calm?Math.round(want()):mix(p,want(),1-Math.exp(-dt*6));const i=Math.min(3,Math.floor(p)),f=p-i,h=.13,e=clamp((f-h)/(1-2*h)),cx=mix(STOP[i],STOP[i+1],e);
  const gy=Math.round(H*(s.phone?.47:.77)),ox=Math.round(W*(s.phone?.5:.66)),sx=x=>x-cx+ox;
  const a=smooth(X.take,X.up,cx)*(1-smooth(X.down,X.land,cx)),cam=a*200,G=gy+Math.round(cam),t=cx<2300?0:cx<3520?smooth(2300,3520,cx):1+smooth(3650,4330,cx),night=clamp(t-.75);
  s.sky(t,gy);s.dark=false;s.stars(t,gy);s.dark=t>.3;
  /* sun, then moon */{const sy=t<1?mix(26,gy-26,t):mix(gy-26,gy+20,clamp((t-1)*3)),X0=W*(s.phone?.8:.9);if(t<1.4)for(let j=-13;j<=13;j++){const w=Math.floor(Math.sqrt(169-j*j));s.g(t>.5?(j<0?'#fff0b8':'#ffd58a'):(j<-3?'white':'lsun'),X0-w,sy+j,w*2,1)}if(t>1.3){const my=mix(70,24,clamp((t-1.3)/.7));for(let j=-9;j<=9;j++){const w=Math.floor(Math.sqrt(81-j*j));s.g('lsun',X0-w,my+j,w*2,1)}s.g('#e5cf8f',X0-4,my-3,3,3);s.g('#e5cf8f',X0+2,my+2,4,3)}}
  drift(s,6,2,gy*.45,cx*.5);
  /* far away */if(cx<1720){s.d(isl,-cx*.16-10,G-10-isl.height+cam*-.35);s.r('#6cc6d6',0,G-11,Math.max(0,W),11);for(let k=0;k<W/14;k++)s.r('#a8e2e4',mod(k*37-cx*.3,W),G-9+(k%4)*2,5,1)}else{const x=(1900-cx)*.24;s.d(town.day,x,G-4-town.day.height);s.dl(town.lit,x,G-4-town.day.height,night)}
  /* sea, then harbour ground */
  const land=(x0,x1,top,sub)=>{x0=Math.max(0,sx(x0));x1=Math.min(W,sx(x1));if(x1<=x0||G>H)return;const n=x1-x0;s.r('#b9785c',x0,G,n,H-G);s.r('#99604f',x0,G+18,n,H);s.r('#7c4d4c',x0,G+44,n,H);for(let k=0;k<n/9;k++){const wx=Math.floor((x0+cx-ox)/9)+k,h=hash(wx),q=G+10+h*70,xx=sx(wx*9);if(xx>x0&&xx<x1-4){s.r(h>.5?'#d59c78':'#86544c',xx,q,2+h*4,2);if(hash(wx+5)>.965&&q<H-10){s.r('sh',xx,q,7,3);s.r('sh',xx+1,q-2,2,7);s.r('sh',xx+5,q-2,2,7)}}}s.r('ink',x0,G,n,1);s.r(top,x0,G+1,n,4);s.r(sub,x0,G+5,n,3)};
  land(864,1580,'sh2','steel');land(2100,X.end+20,'sh2','steel');land(X.end+20,5200,'road','droad');
  if(cx<1720){for(let k=0;k<4;k++)s.d(YARD[(k*2)%6],sx(720+k*13)-3,-99);for(const [x,q] of[[886,[3,0]],[1062,[1,2,5]],[1088,[4,3]],[1116,[0,2,1]]])stack(s,sx(x),G+1,q);for(const x of[1160,1230,1310,1400])s.d(A.palm,sx(x),G-45);A.word((k,x,y,w,h)=>s.r(k,x,y,w,h),'',0,0,'ink')}
  /* airport tower and runway lights */for(const x0 of[1190,2196]){const x=sx(x0);if(x>-40&&x<W&&G<H+90){s.r('ink',x+6,G-62,12,62);s.r('white',x+7,G-62,10,62);s.r('coral',x+7,G-40,10,5);s.r('coral',x+7,G-22,10,5);s.r('ink',x,G-78,24,17);s.r('glass',x+1,G-76,22,9);s.r('sh2',x+1,G-67,22,5);s.r('ink',x+11,G-90,2,12);s.g(Math.floor(s.t*2)%2?'coral':'lcoral',x+11,G-91,2,2)}}
  for(let x0=960;x0<2470;x0+=36)if(x0<1570||x0>2110){s.r('white',sx(x0),G+2,14,1);s.g('lsun',sx(x0+20),G-2,2,2)}
  /* customs hall, front wall cut away */
  {const x=sx(2476),w=276;if(x<W&&x+w>0){const y=G-86;s.r('ink',x,y,w,86);s.r('#ffe7bd',x+3,y+16,w-6,70);s.r('#f3cf9a',x+3,y+16,w-6,4);for(let k=0;k<5;k++){s.r('ink',x+14+k*54,y+26,26,16);s.r('glass',x+15+k*54,y+27,24,14);s.r('white',x+17+k*54,y+28,3,12)}s.r('blue',x-5,y,w+10,14);s.r('dblue',x-5,y+11,w+10,3);s.r('ink',x-6,y-1,w+12,1);s.r('ink',x-6,y+14,w+12,1);A.word((k,a,b,c,d)=>s.r(k,a,b,c,d),'BANGKOK CUSTOMS',x+Math.round((w-A.wide('BANGKOK CUSTOMS')*2)/2),y+2,'white',2);
    /* the belt */s.r('ink',sx(X.belt),G-14,X.end-X.belt+16,8);s.r('dsteel',sx(X.belt)+1,G-13,X.end-X.belt+14,3);for(let k=0;k<36;k++)s.r('steel',sx(X.belt)+1+mod(k*8+Math.round(cx),X.end-X.belt+12),G-13,3,2);for(let k=0;k<8;k++)s.r('ink',sx(X.belt)+6+k*38,G-6,3,6)}}
  /* street */if(cx>2300){const S=sx(2900);s.d(street.day,S,G-street.day.height);s.dl(street.lit,S,G-street.day.height,clamp(night*1.3));
    s.r('sh2',sx(2790),G-3,1500,4);s.r('steel',sx(2790),G,1500,1);for(let x0=2900;x0<4240;x0+=126){s.d(A.pole,sx(x0),G-62);if(x0<4110)for(const [o,q] of[[1,-58],[14,-58],[3,-50]])for(let k=0;k<126;k+=2)s.r('ink',sx(x0+o+k),G+q+Math.sin(k/126*Math.PI)*9,2,1);const lx=sx(x0+60);s.r('dsteel',lx,G-40,2,38);s.r('dsteel',lx,G-41,10,2);s.g(t>.8?'lsun':'sh',lx+7,G-39,4,2);if(night>.1){s.l.globalAlpha=.16*night;for(let q=0;q<9;q++)s.g('lsun',lx+7-q,G-37+q*4,4+q*2,4);s.l.globalAlpha=1}}
    for(const x0 of[2944,3330,3716,4070])s.d(A.tree,sx(x0),G-34);for(const x0 of[3120,3660,3900])s.d(A.cart,sx(x0),G-38);for(const [x0,o] of[[3108,1],[3604,2],[3888,0],[3460,3]])s.d((o%2?A.guy:A.officer)[0],sx(x0),G-26);
    for(let x0=2820;x0<5000;x0+=24)s.r('sun',sx(x0),G+3,11,1);
    const tk=sx(4500-mod(s.t*42,1900));s.d(TUK,tk,G-24);s.d(A.wheel[Math.floor(s.t*9)&1],tk+4,G-5);s.d(A.wheel[Math.floor(s.t*9)&1],tk+29,G-5)}
  /* the client's shop */{const x=sx(X.shop);s.d(A.shopfront,x,G-72);if(night>.1){s.l.globalAlpha=night*.75;s.g('#fff0b8',x+9,G-39,36,28);s.g('#fff0b8',x+61,G-39,16,37);s.g('#fff0b8',x+79,G-39,16,37);s.l.globalAlpha=1;A.word((k,a,b,c,d)=>s.g(k,a,b,c,d),'FRESH MART',Math.round(x)+Math.round((108-A.wide('FRESH MART'))/2),G-66,'lsun');for(let k=0;k<13;k++)s.g((k+Math.floor(s.t*3))%2?'coral':'lsun',x+3+k*8.4,G-75,2,2)}}
  /* cloud floor for the flight */if(a>.01){const y=gy-196+cam,th=a*(H-gy+12)+14;if(y>-40){s.r('#def0f4',0,y+12,W,th);s.r('white',0,y+10,W,6);for(let k=0;k<9;k++)s.d(clouds[k%4],mod(k*71-cx*.9,W+140)-110,y-22+(k%3)*6);for(let k=0;k<7;k++)s.d(clouds[(k+1)%4],mod(k*97-cx*1.5,W+140)-110,y+18+(k%4)*(H-gy)*.22)}s.d(A.balloon,sx(1530),G-262+Math.sin(s.t)*3);for(let k=0;k<4;k++)s.d(A.gull[Math.floor(s.t*4+k)&1],sx(1820+k*12),G-268+(k%2)*6)}
  /* the ship and its crane */
  const shipX=Math.min(cx,X.dock),bob=Math.round(Math.sin(s.t*1.2)*1.3),sy=G-51+bob;if(cx<1200){const x=sx(shipX)-91;smoke(s,x+15,sy-2);s.d(A.ship,x,sy);[[0,3],[1,2],[4,1],[5,0]].forEach((q,k)=>{const c=x+[43,70,113,0][k];if(k<3){s.d(YARD[q[0]],c,sy+25);if(k!==2)s.d(YARD[q[1]],c,sy+15)}});s.d(YARD[3],x+139-26,sy+15);
    if(cx<X.dock+240)crane(s,sx(X.dock)-70,sx(X.dock)+290,G-128,G,cx>X.dock+20&&cx<X.plane+60?sx(clamp(cx,X.dock,X.plane)):sx(X.dock+60),G-104,[sx(874),sx(1030)])}
  /* crate path */let bx=cx,by;const deck=sy+35-21,door=()=>py+21;const px=clamp(cx,X.plane,X.park),py=G-58-a*28-cam*1+Math.round(Math.sin(s.t*1.6)*1.5*a);
  if(cx<X.dock+20)by=deck;else if(cx<X.plane){const u=(cx-X.dock-20)/(X.plane-X.dock-20);by=u<.3?mix(deck,G-104,smooth(0,.3,u)):u<.72?G-104:mix(G-104,door(),smooth(.72,1,u))}else if(cx<X.park)by=door();else if(cx<X.belt+10)by=mix(door(),G-35,smooth(X.park,X.belt+10,cx));else if(cx<X.end)by=G-35;else if(cx<X.truck){const u=(cx-X.end)/(X.truck-X.end);by=mix(G-35,G-36-0,u)-Math.sin(u*Math.PI)*26}else by=G-36;
  if(cx>=X.truck)bx=Math.min(cx,X.stop);if(cx>X.stop){const u=clamp((cx-X.stop)/60);bx=mix(X.stop,X.shop+2,u);by=mix(G-36,G-21,u)-Math.sin(u*Math.PI)*24}
  /* cable to the crate */if(cx>X.dock+20&&cx<X.plane){s.r('ink',ox-5,G-117,1,by-G+116);s.r('ink',ox+4,G-117,1,by-G+116);s.r('ink',ox-12,by-3,24,3)}
  /* plane */if(cx>X.dock-260&&cx<X.end+200){const x=sx(px)-70;if(a<.12)for(const o of[30,104]){s.r('ink',x+o+4,py+38,2,14);s.d(A.wheel[0],x+o,py+48)}s.d(A.plane,x,py);if(a>.02&&a<.98)for(let k=0;k<4;k++)s.r('white',x-10-k*14-mod(s.t*40,14),py+30+k,8,1)}
  /* truck */if(cx>2380){const x=sx(clamp(cx,X.truck,X.stop))-37,roll=Math.floor(clamp(cx,X.truck,X.stop)/3)&1,j=cx>X.truck&&cx<X.stop?Math.floor(s.t*8)%2:0;s.d(A.truck,x,G-31-j);for(const o of[8,74])s.d(A.wheel[roll],x+o,G-9);if(night>0||t>.7){s.l.globalAlpha=.3;for(let q=0;q<34;q+=2)s.g('lsun',x+90+q,G-12-q*.12,2,5+q*.22);s.l.globalAlpha=1;s.g('white',x+87,G-11,2,3)}}
  s.d(A.crate,sx(bx)-12,by);
  if(cx>=X.plane&&cx<X.park){s.r('ink',ox-14,py+42,28,2);s.d(A.wing,ox-30,py+31)}
  /* scanner in front of the crate */{const x=sx(X.scan)-22,ok=cx>X.scan-4;if(x<W&&x>-60){s.r('ink',x,G-64,44,15);s.r('steel',x+1,G-63,42,13);s.r('ink',x+4,G-61,36,9);const m=ok?'CLEARED':'SCANNING';A.word((k,a,b,c,d)=>s.g(k,a,b,c,d),m,x+Math.round((44-A.wide(m))/2),G-59,ok?'lleaf':'sun');s.r('ink',x,G-49,6,49);s.r('steel',x+1,G-49,4,48);s.r('ink',x+38,G-49,6,49);s.r('steel',x+39,G-49,4,48);const on=Math.abs(cx-X.scan)<60;if(on){s.l.globalAlpha=.45;s.g(ok?'lleaf':'coral',x+6,G-48+mod(s.t*22,34),32,2);s.l.globalAlpha=1}s.g(ok?'lleaf':'coral',x+20,G-67,4,3)}}
  /* people along the way */const step=Math.floor(s.t*3)%4===0;s.d(A.leia[0],sx(2550),G-26-(step?1:0));s.d(A.clip,sx(2560),G-15);s.d(A.officer[0],sx(2668),G-26);s.d(A.guy[0],sx(930),G-26);s.d(A.guy[0],sx(2716),G-26);
  const done=cx>X.shop+18;if(night>.2){s.l.globalAlpha=.14*night;s.g('lsun',sx(X.shop)-4,G-40,116,40);s.l.globalAlpha=1}s.d((done&&Math.floor(s.t*4)%2?A.wave:A.leia)[0],sx(4360),G-26-(done&&Math.floor(s.t*4)%2?2:0));s.d(A.guy[0],sx(4380),G-26-(done&&Math.floor(s.t*4)%2?0:done?2:0));if(night>.2){s.dl((done&&Math.floor(s.t*4)%2?A.wave:A.leia)[0],sx(4360),G-26-(done&&Math.floor(s.t*4)%2?2:0),night*.6);s.dl(A.guy[0],sx(4380),G-26-(done&&Math.floor(s.t*4)%2?0:done?2:0),night*.6);s.dl(A.crate,sx(bx)-12,by,night*.6)}
  /* sea in front */if(cx<1720){water(s,sx(-900),sx(864),G,cx);if(G<H){s.r('ink',sx(864),G,3,H);for(let k=0;k<4;k++)s.r('ink',sx(860),G+4+k*12,5,8);s.d(A.whale,sx(560-mod(s.t*6,60)),G+28+Math.sin(s.t)*2);for(let k=0;k<7;k++)s.d(FISH[Math.floor(s.t*5+k)&1],sx(620-mod(s.t*(7+k)+k*100,900)),G+16+k*9)}}
  /* follow this crate */{const y=by-13+Math.round(Math.sin(s.t*4)*2),x=sx(bx);for(let k=0;k<5;k++){s.g('ink',x-5+k,y+k-1,10-k*2,3)}for(let k=0;k<4;k++)s.g('coral',x-4+k,y+k,8-k*2,1)}
  if(done)for(let k=0;k<46;k++){const v=mod(s.t*.35+hash(k),1);s.g(['coral','sun','lleaf','lblue','pink'][k%5],sx(4366)+(hash(k+50)-.5)*150+Math.sin(s.t*3+k)*4,G-110+v*108,2,2)}
  if(cx>2300)for(let k=0;k<W/40+2;k++){}
  dots.forEach((d,k)=>d.classList.toggle('on',k===Math.round(p)));route.style.setProperty('--p',(p/4).toFixed(4));return t},
 {size:s=>{measure();isl=A.karst(s.W+330,Math.round(s.H*(s.phone?.13:.24)),4);town=A.city(s.W+700,Math.min(84,Math.round(s.H*.36)),31,A.FAR,[['wat',190],['maha',300],['bridge',420],['wat',620],['maha',s.W+560]]);street=A.shops(1360,7)}});
route.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const k=dots.indexOf(a.parentElement);measure();scrollTo({top:trip.getBoundingClientRect().top+scrollY-(k?0:56)+Math.max(0,marks[k]),behavior:calm?'auto':'smooth'})});
const FISH=A.fish.map(A.flip),TUK=A.flip(A.tuk);addEventListener('load',()=>{measure();s.once()});if(calm)addEventListener('scroll',()=>requestAnimationFrame(s.once),{passive:true})}

/* ---------- 3. packing game ---------- */
{const M=28,CW=165,CH=67,Y0=62,KIND={pallet:['Row of pallets',1.2,1.1],crate:['Row of crates',1,.8],carton:['Row of cartons',.6,.6],machine:['Machine',1.9,1.4]},ORDER=['pallet','crate','carton','machine','crate','carton','pallet','carton','crate','pallet','machine','carton'];
let X0=4,load=[],n=0,fall=null,miss=0,over=false,hook=0,shake=-9,dir=1;const cbm=k=>KIND[k][1]*2.3*KIND[k][2],sum=()=>load.reduce((a,b)=>a+cbm(b.k),0),el={sum:$('#sum'),bar:$('#bar'),next:$('#next'),tip:$('#tip'),drop:$('#drop')};
const show=m=>{const v=sum();el.sum.textContent=v.toFixed(1);el.bar.style.setProperty('--v',clamp(v/33.1));const [name,l,h]=KIND[ORDER[n%12]];el.next.textContent=`${name}: ${l.toFixed(1)} × 2.3 × ${h.toFixed(1)} m = ${cbm(ORDER[n%12]).toFixed(2)} CBM`;el.tip.textContent=m||(v<15?'Under about 15 CBM, sharing a container (LCL) is usually cheaper.':'Above about 15 CBM, booking the whole container (FCL) usually makes sense.');el.drop.disabled=over};
const s=stage($('#pack'),s=>{const W=s.W,k=ORDER[n%12],sp=A.cargo[k],gy=Y0+CH+19;X0=Math.floor((W-CW)/2);s.sky(0,s.H*1.05);s.d(clouds[1],W-60,24);s.d(clouds[3],8,34);s.r('#b7d7c8',0,gy-14,W,14);for(let x=0;x<W;x+=22)s.r('#9fc6b9',x,gy-14-hash(x)*12,20,26);s.r('road',0,gy,W,40);s.r('sun',0,gy+5,W,1);s.r('ink',X0-6,Y0+CH+6,CW+12,5);s.r('steel',X0-5,Y0+CH+7,CW+10,2);for(const x of[10,24,CW-34,CW-20])s.d(A.wheel[0],X0+x,gy-10);const jig=(s.t-shake)<.35?Math.round(Math.sin(s.t*60)*2):0;
  s.r('ink',0,6,W,7);s.r('sun',0,7,W,5);for(let x=2;x<W;x+=8)s.r('dsun',x,8,4,2);
  if(!over)hook=(Math.sin((calm?0:s.t)*1.15)*.5+.5)*(CW-sp.width)+X0;
  s.r('ink',X0-4,Y0-2,CW+8,CH+9);s.r('#3a4a86',X0,Y0,CW,CH);for(let x=X0+4;x<X0+CW;x+=7)s.r('#445696',x,Y0,2,CH);s.r('dwood',X0,Y0+CH,CW,3);s.r('coral',X0-3,Y0-1,3,CH+7);s.r('coral',X0+CW,Y0-1,3,CH+7);s.r('dcoral',X0-3,Y0+CH+3,CW+6,3);
  for(const b of load)s.d(A.cargo[b.k],b.x+X0+jig,b.y+Y0-0);
  if(fall){fall.v+=.5;fall.y=Math.min(fall.to,fall.y+fall.v);s.d(A.cargo[fall.k],fall.x+X0,fall.y+Y0);if(fall.y>=fall.to){load.push({k:fall.k,x:fall.x,y:fall.to});fall=null;shake=s.t;n++;show()}}
  else if(!over){const x=Math.round(hook),c=x+sp.width/2;s.r('ink',c-7,11,14,5);s.r('coral',c-6,12,12,3);s.r('ink',c-1,16,2,3);s.d(sp,x,19);const y=top(x-X0,sp.width)-sp.height;s.w.globalAlpha=.35;s.r(y<0?'coral':'white',x,Y0+Math.max(0,y),sp.width,Math.max(1,sp.height+Math.min(0,y)));s.w.globalAlpha=1}
  if(over){for(let x=X0;x<X0+CW;x++)if((x&3)<2)s.r('ink',x,Y0,1,0);const t='DOORS CLOSED';s.r('ink',W/2-58,Y0+22,116,21);s.r('coral',W/2-57,Y0+23,114,19);A.word((k,a,b,c,d)=>s.r(k,a,b,c,d),t,Math.round(W/2-A.wide(t)),Y0+28,'white',2)}return 0},
 {scale:cw=>{const k=Math.max(1,Math.floor(cw/170));$('#pack').parentElement.style.height=k*158+12+'px';return k},still:0});
const top=(x,w)=>{let y=CH;for(const b of load){const c=A.cargo[b.k];if(x<b.x+c.width&&x+w>b.x)y=Math.min(y,b.y)}return y};
const drop=()=>{if(fall||over)return;const k=ORDER[n%12],sp=A.cargo[k],x=Math.round(hook)-X0,to=top(x,sp.width)-sp.height;if(to<0){shake=s.t;miss++;if(miss>=3){over=true;const v=sum();show(`You loaded ${v.toFixed(1)} CBM and filled ${Math.round(v/33.1*100)}% of the container. ${v<15?'Send it as LCL, or pack again.':'At that size, booking the whole container (FCL) makes sense.'}`)}else show(`It does not fit there. ${3-miss} ${3-miss===1?'try':'tries'} left before the doors close.`);s.once();return}
  if(calm){load.push({k,x,y:to});n++;hook=X0+mod(n*47,CW-60);show();s.once();return}fall={k,x,y:-24,to,v:.5}};
el.drop.addEventListener('click',drop);s.canvas.addEventListener('click',drop);$('#again').addEventListener('click',()=>{load=[];n=0;miss=0;over=false;fall=null;show();s.once()});
/* a few pieces are already inside, so the picture explains itself */
for(const [k,x] of[['pallet',2],['crate',38],['carton',44]]){load.push({k,x,y:top(x,A.cargo[k].width)-A.cargo[k].height});n++}n=3;show()}

/* ---------- 4. keeping the shelves full ---------- */
{const COL=[];let N=0,job=null,lx=20,cu=[{x:80,to:null,w:0},{x:160,to:null,w:60}];
const s=stage($('#store'),s=>{const {W,H}=s,f=H-14;s.r('#fff0cf',0,0,W,H);for(let x=0;x<W;x+=16)s.r('#f8e2b6',x,0,1,f);s.r('leaf',0,0,W,13);s.r('dleaf',0,11,W,3);A.word((k,a,b,c,d)=>s.r(k,a,b,c,d),'ALWAYS IN STOCK',Math.round(W/2-A.wide('ALWAYS IN STOCK')),2,'white',2);for(let x=0;x<W;x+=12){s.r((x/12)%2?'#e8d5c4':'#f7ebdc',x,f,12,7);s.r((x/12)%2?'#f7ebdc':'#e8d5c4',x,f+7,12,7)}
  const n=Math.floor((W-16)/10);if(n!==N){N=n;COL.length=0;for(let i=0;i<n*4;i++)COL.push(hash(i)>.22?1:0)}
  for(let r=0;r<4;r++){const y=22+r*17;s.r('ink',4,y+11,W-8,4);s.r('steel',5,y+12,W-10,2);for(let i=0;i<N;i++){const v=COL[r*N+i];if(v)s.d(A.goods[(Math.floor(i/4)+r*2)%6],8+i*10,y+Math.round((1-v)*-6))}}s.r('ink',2,18,3,f-18);s.r('ink',W-5,18,3,f-18);
  for(let i=0;i<COL.length;i++)if(COL[i]>0&&COL[i]<1)COL[i]=Math.min(1,COL[i]+.12);
  if(!calm){if(!job){const e=COL.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length)job=e[Math.floor(hash(Math.floor(s.t*10))*e.length)]}if(job!=null){const tx=8+(job%N)*10-4,d=tx-lx;if(Math.abs(d)<2){COL[job]=.05;job=null}else lx+=Math.sign(d)*.9}
   cu.forEach((c,i)=>{if(c.w>0){c.w--;if(c.w===30){const near=Math.floor((c.x-4)/10),r=Math.floor(hash(s.t)*4),q=r*N+clamp(near,0,N-1);if(COL[q]===1)COL[q]=0}return}if(c.to==null)c.to=10+hash(s.t+i)*(W-36);const d=c.to-c.x;if(Math.abs(d)<1){c.to=null;c.w=80}else c.x+=Math.sign(d)*.5})}
  cu.forEach((c,i)=>{const fr=c.w?0:[0,1,0,2][Math.floor(s.t*7)%4],p=[SHOPPER,GUEST][i][fr];s.d(c.to!=null&&c.to<c.x?A.flip(p):p,c.x,f-22)});const fr=job==null?0:[0,1,0,2][Math.floor(s.t*8)%4];s.d(A.leia[fr],lx,f-20);s.d(CART,lx+15,f-13);return 0},{scale:(w)=>Math.max(2,Math.round(w/230))});
const SHOPPER=A.guy.map(g=>A.spr(16,26,(r,x)=>{x.drawImage(g,0,0);x.clearRect(2,0,12,5);r('hair',4,1,8,4)})),GUEST=A.officer.map(g=>A.spr(16,26,(r,x)=>{x.drawImage(g,0,0);x.clearRect(2,0,12,5);r('dwood',4,1,8,4)})),CART=A.spr(20,18,r=>{r('ink',0,0,2,14);r('ink',0,13,20,2);r('ink',3,3,15,10);r('wood',4,4,13,8);r('lwood',4,4,13,2);r('dwood',10,4,2,8);r('ink',3,15,3,3);r('ink',15,15,3,3)})}

/* ---------- 5. lanterns over the river ---------- */
{let town,up=[];const s=stage($('#night'),s=>{const {W,H}=s,wl=H-(s.phone?34:30);s.sky(2,wl);s.dark=false;s.stars(2.2,wl);s.dark=true;const mx=W*.84,my=s.phone?30:34;for(let j=-13;j<=13;j++){const w=Math.floor(Math.sqrt(169-j*j));s.g('lsun',mx-w,my+j,w*2,1)}s.g('#e5cf8f',mx-6,my-4,4,4);s.g('#e5cf8f',mx+3,my+3,5,4);
  s.d(town.day,0,wl-town.day.height);s.dl(town.lit,0,wl-town.day.height);water(s,0,W,wl,0);s.w.globalAlpha=1;for(let i=0;i<W/5;i++){const k=hash(i+3);s.l.globalAlpha=.5;s.g(k>.6?'lsun':'lcoral',i*5+Math.sin(s.t*2+i)*1.5,wl+4+k*20,2+k*3,1)}s.l.globalAlpha=1;
  /* pier */const px=W-(s.phone?78:112);s.r('ink',px,wl-7,W,5);s.r('wood',px,wl-6,W,3);for(let x=px+6;x<W;x+=18)s.r('ink',x,wl-2,3,H);s.d(A.crate,px+48,wl-28);s.d(YARD[0],W-30,wl-17);const me=Math.floor(s.t*2)%6<2?A.wave[0]:A.leia[0];s.d(me,px+18,wl-33);s.dl(me,px+18,wl-33,.62);s.dl(A.crate,px+48,wl-28,.45);
  const L=(x,y,z)=>{s.dl(HALO,x-(z?12:14),y-(z?11:14));if(z)s.dl(A.lantern,x,y);else{s.g('sun',x,y,4,5);s.g('lcoral',x,y+4,4,1)}};
  for(let i=0;i<22;i++){const v=mod(s.t*(.012+hash(i)*.014)+hash(i+40),1);const x=hash(i+9)*W+Math.sin(s.t*.6+i)*5,y=wl-14-v*(wl+20);if(x<W*(s.phone?.9:.6)&&y<H*(s.phone?.47:.6)){s.g('sun',x,y,2,2)}else L(x,y,i%3===0)}
  up=up.filter(u=>s.t-u.t<14);for(const u of up)L(u.x+Math.sin((s.t-u.t)*1.3)*6,wl-34-(s.t-u.t)*15,1);return 2},{size:s=>{town=A.city(s.W+10,Math.min(78,Math.round(s.H*.36)),53,A.FAR,s.phone?[['wat',50],['maha',140]]:[['wat',Math.round(s.W*.16)],['maha',Math.round(s.W*.34)],['bridge',Math.round(s.W*.5)],['wat',Math.round(s.W*.62)]])}});
$('#lift').addEventListener('click',()=>{for(let k=0;k<3;k++)up.push({x:s.W-(s.phone?66:98)+k*13-8,t:s.t+k*.35});s.once()})}

/* small still pictures in the page */
document.querySelectorAll('[data-art]').forEach(e=>{const [k,a,b]=e.dataset.art.split(' '),p=k==='icon'?A.I[a]:k==='doc'?A.doc(a,b):A[k],c=A.cv(p.width,p.height);c.getContext('2d').drawImage(p,0,0);c.setAttribute('aria-hidden','true');c.style.setProperty('--w',p.width);e.prepend(c)});
}
