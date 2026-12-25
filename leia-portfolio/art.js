/* Every picture on this page is drawn here, pixel by pixel. Nothing is an image file. */
const P={ink:'#23234b',navy:'#2f3a78',lnavy:'#4557a6',white:'#fff9ec',sh:'#dfd6df',sh2:'#a9a5c4',steel:'#7a83ad',dsteel:'#4b5285',coral:'#f2545b',dcoral:'#b93a58',lcoral:'#ff8f7a',sun:'#ffc83d',dsun:'#e8912d',lsun:'#ffe79a',leaf:'#3fb06b',dleaf:'#25785f',lleaf:'#9bdc73',sea:'#1f92b8',dsea:'#1a6f9f',ddsea:'#1b5286',foam:'#d9f8f5',lsea:'#57c3d3',blue:'#3f74e0',dblue:'#2b4eae',lblue:'#86b4ff',skin:'#f8d0ae',dskin:'#e0a088',hair:'#33233f',lhair:'#5f3f63',wood:'#d99a5b',dwood:'#a5653f',lwood:'#f3c583',pink:'#ff9fb0',road:'#5a5d86',droad:'#44466f',glass:'#8fe3ee'};
const Art=(()=>{
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* spr: a picture made of rectangles. r(colour,x,y,w,h) */
const spr=(w,h,f)=>{const c=cv(w,h),g=c.getContext('2d');f((k,x,y,a=1,b=1)=>{g.fillStyle=P[k]||k;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))},g);return c};
/* text map: one letter is one pixel */
const map=(rows,key)=>spr(Math.max(...rows.map(r=>r.length)),rows.length,r=>rows.forEach((s,y)=>[...s].forEach((c,x)=>{if(key[c])r(key[c],x,y)})));
const flip=s=>spr(s.width,s.height,(r,g)=>{g.scale(-1,1);g.drawImage(s,-s.width,0)});
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* 3 by 5 letters for signs */
const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'25552',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34752',7:'71222',8:'25252',9:'25716','-':'00700','.':'00002','!':'22202','%':'51245'};
/* M, N and W need more room than three pixels */
const WIDE={M:[5,17,27,21,17,17],W:[5,17,17,21,27,17],N:[4,9,13,11,9,9]};
const word=(r,t,x,y,k,s=1)=>{for(const c of t){const f=WIDE[c]||(F[c]&&[3,...F[c]]);if(f)for(let j=0;j<5;j++)for(let i=0;i<f[0];i++)if(+f[j+1]&(1<<(f[0]-1-i)))r(k,x+i*s,y+j*s,s,s);x+=((f?f[0]:3)+1)*s}return x};
const wide=t=>[...t].reduce((n,c)=>n+(WIDE[c]?WIDE[c][0]:3)+1,-1);

/* containers, and the four letters */
const HUE={coral:['coral','dcoral','lcoral'],sun:['sun','dsun','lsun'],leaf:['leaf','dleaf','lleaf'],blue:['blue','dblue','lblue'],white:['sh','sh2','white'],teal:['sea','dsea','lsea']};
const box=(w,h,hue,t)=>spr(w,h,r=>{const [a,b,c]=HUE[hue];r('ink',0,0,w,h);r(a,1,1,w-2,h-2);for(let x=3;x<w-2;x+=3)r(b,x,2,1,h-4);r(c,1,1,w-2,1);r(b,1,h-2,w-2,1);if(t)word(r,t,Math.floor((w-wide(t))/2),Math.floor((h-5)/2),'white')});
const GL={L:[[0,0,3,13],[0,10,9,3]],E:[[0,0,3,13],[0,0,9,3],[0,5,8,3],[0,10,9,3]],I:[[0,0,9,3],[3,0,3,13],[0,10,9,3]],A:[[0,2,3,11],[6,2,3,11],[2,0,5,3],[1,1,7,2],[0,6,9,3]]};
const big=(l,hue)=>spr(27,21,(r,g)=>{const b=box(27,21,hue);g.drawImage(b,0,0);r(HUE[hue][0],6,2,15,17);for(const q of GL[l])r(HUE[hue][1],10+q[0],5+q[1],q[2],q[3]);for(const q of GL[l])r('white',9+q[0],4+q[1],q[2],q[3])});

const crate=spr(24,21,r=>{r('ink',0,0,24,21);r('wood',1,1,22,19);for(let y=5;y<20;y+=5)r('dwood',1,y,22,1);r('lwood',1,1,22,3);r('dwood',1,4,22,1);r('lwood',1,1,3,19);r('lwood',20,1,3,19);r('dwood',4,1,1,19);r('dwood',19,1,1,19);r('lwood',1,17,22,3);r('dwood',1,16,22,1);r('white',7,7,10,7);r('coral',11,8,2,5);r('coral',9,9,6,3);r('coral',10,8,1,1);r('coral',13,8,1,1);r('white',11,8,2,1);r('white',9,11,1,1);r('white',14,11,1,1);r('white',9,12,2,1);r('white',13,12,2,1);r('ink',1,1);r('ink',22,1);r('ink',1,19);r('ink',22,19)});

/* ship, bow to the right */
const ship=spr(182,66,r=>{for(let j=0;j<26;j++){const y=36+j,right=180-Math.floor(j*j*.02+j*.62),left=j<3?0:Math.min(6,Math.floor((j-2)*.4));r('ink',left,y,right-left,1);const k=j<2?'lcoral':j<13?'coral':j<14?'white':j<25?'dcoral':'ink';r(k,left+1,y,right-left-2,1)}
  r('ink',0,35,180,1);for(let x=46;x<160;x+=14)r('dcoral',x,42,8,1);r('white',157,39,3,2);r('white',162,39,3,2);r('white',156,40,10,2);r('white',157,42,8,1);r('white',158,43,6,1);r('white',159,44,4,1);r('white',160,45,2,1);
  /* bridge */r('ink',6,8,34,28);r('white',7,9,32,27);for(let y=12;y<34;y+=6){r('sh',7,y+4,32,1);for(let x=10;x<37;x+=5)r(y===12?'navy':'sea',x,y,3,3)}r('ink',4,6,38,3);r('sh',5,7,36,1);r('ink',10,0,10,7);r('coral',11,1,8,6);r('white',11,3,8,2);r('ink',29,-1,1,7);r('sun',30,0,5,3);
  /* bow mast */r('ink',160,22,2,14);r('steel',157,26,8,1);r('coral',162,22,6,4);r('ink',152,33,24,2)});

const plane=spr(142,58,r=>{const row=(y,a,b,k)=>{r('ink',a-1,y,b-a+2,1);r(k,a,y,b-a,1)};
  /* tail */for(let j=0;j<20;j++){const a=4+Math.floor(j*.35),b=14+Math.floor(j*1.25);r('ink',a-1,j,b-a+2,1);r(j<5?'lcoral':'coral',a,j,b-a,1)}r('ink',4,0,11,1);r('white',8,8,9,3);
  const L=[8,5,4,4,5,6,8,10,12,14,17,20,24,28,33,38,44,51],Rr=[118,124,128,131,133,135,136,137,138,138,138,137,136,134,131,127,121,112];
  L.forEach((a,j)=>row(20+j,a,Rr[j],j<3?'white':j<10?'white':j<12?'coral':j<15?'sh':'sh2'));r('ink',52,38,60,1);r('ink',12,19,107,1);
  for(let x=24;x<112;x+=6)if(x<52||x>86)r('navy',x,25,3,3);r('navy',122,23,8,5);r('glass',123,24,6,2);r('ink',121,22,10,1);
  /* cargo door */r('ink',56,20,28,24);r('droad',57,21,26,22);r('steel',57,41,26,2);
  /* tailplane */r('ink',0,22,22,4);r('dcoral',1,23,20,2)});
const wing=spr(62,18,r=>{for(let j=0;j<9;j++){r('ink',j*2,j,44+j-0,1);r(j<2?'white':j<6?'sh':'sh2',1+j*2,j,42+j,1)}r('ink',18,9,38,1);r('ink',28,8,22,10);r('white',29,9,20,8);r('sh',29,14,20,3);r('coral',45,9,4,8);r('ink',49,10,1,6)});

const truck=spr(92,36,r=>{r('ink',0,22,66,7);r('steel',1,23,64,3);r('dsteel',1,26,64,2);r('ink',2,14,2,9);r('ink',62,8,2,15);
  r('ink',66,4,24,25);r('coral',67,5,20,23);r('lcoral',67,5,20,2);r('dcoral',67,24,22,4);r('coral',87,14,2,10);r('ink',87,4,3,9);r('ink',74,8,13,9);r('glass',75,9,12,7);r('white',76,9,3,4);r('white',67,19,22,2);r('sun',87,20,2,3);r('sh2',85,26,6,3);r('ink',67,17,1,9);r('ink',71,20,3,1)});
const wheel=[0,1].map(f=>spr(11,11,r=>{r('ink',3,0,5,11);r('ink',0,3,11,5);r('ink',1,1,9,9);r('steel',4,3,3,5);r('steel',3,4,5,3);r('white',f?4:5,f?4:3,1,1);r('white',f?6:5,f?6:7,1,1);r('white',f?6:3,f?4:5,1,1);r('white',f?4:7,f?6:5,1,1)}));
const tuk=spr(44,32,r=>{r('ink',4,2,32,4);r('sun',5,3,30,2);r('ink',6,6,1,12);r('ink',33,6,1,8);r('ink',19,6,1,10);r('ink',2,16,36,10);r('blue',3,17,34,8);r('lblue',3,17,34,1);r('sun',3,21,34,2);r('coral',7,12,11,5);r('dcoral',7,16,11,1);r('ink',34,13,7,13);r('blue',35,14,5,11);r('sun',39,18,3,3);r('glass',30,7,3,7);r('skin',23,8,5,5);r('hair',23,7,5,2);r('leaf',22,13,7,4)});
const train=spr(120,24,r=>{for(let i=0;i<3;i++){const x=i*40;r('ink',x,0,40,20);r('white',x+1,1,38,18);r('blue',x+1,12,38,4);r('coral',x+1,16,38,2);for(let k=0;k<4;k++)r(k%3?'navy':'dsteel',x+4+k*9,4,6,6);r('glass',x+13,4,6,2)}r('ink',118,2,2,16);r('steel',0,20,120,3)});

/* people. Body maps are 16 wide; legs are added per step */
const KEY={h:'hair',H:'lhair',s:'skin',S:'dskin',e:'ink',k:'pink',r:'coral',w:'white',W:'sh',b:'navy',B:'ink',L:'lnavy',p:'dsteel',o:'wood',y:'sun',c:'coral',t:'leaf',T:'dleaf'};
const TOP=['....hhhhhhhh....','...hhhhhhhhhh...','..hhhHHhhhhhhh..','..hhHhhhhhhhhh..','..hhhhssshhhhh..','..hhssssssshhh..','..hhssssssssh h.'.replace(' ','h'),'..hhsesssseshh..','..hhsesssseshh..','..hhkssssssk hh.'.replace(' ',''),'..hhhssrrssshh..','..hhhhsssss hhh.'.replace(' ',''),'..hhhwsssswhhh..','..hbbwwsswwbbh..','..bbbbwwwwbbbb..','..bLbbbwwbbbLb..','..bLbbbwwbbbLb..','..bLbbbbbbbbLb..','..bLbbbbbbbbLb..','..sLbbbbbbbbLs..','..s.bbbbbbbb.s..'];
const LEG=[['....pppppppp....','....ppp..ppp....','....ppp..ppp....','....ppp..ppp....','....BBB..BBBB...'],['....pppppppp....','...pppp..ppp....','...ppp....ppp...','..ppp.....ppp...','..BBB......BBB..'],['....pppppppp....','....pppppp......','....pppppp......','.....pppp.......','.....BBBB.......']];
const skinned=(m)=>[0,1,2].map(i=>map([...TOP,...LEG[i]],{...KEY,...m}));
const leia=skinned({});
const wave=leia.map(s=>spr(20,26,(r,g)=>{g.drawImage(s,0,0);g.clearRect(12,15,3,6);r('navy',13,14,3,3);r('navy',15,11,2,4);r('skin',15,8,3,3)}));
const clip=spr(9,11,r=>{r('ink',0,1,9,10);r('wood',1,2,7,8);r('white',2,3,5,6);r('steel',3,0,3,2);r('steel',3,5,3,1);r('steel',3,7,2,1)});
const guy=skinned({h:'hair',H:'hair',b:'leaf',L:'dleaf',w:'white'}).map(s=>spr(16,26,(r,g)=>{g.drawImage(s,0,0);for(const y of[8,9,10,11,12]){r('#0000',0,y);g.clearRect(2,y,2,1);g.clearRect(12,y,2,1)}r('sun',3,0,10,4);r('dsun',2,4,12,1)}));
const officer=skinned({b:'steel',L:'dsteel'}).map(s=>spr(16,26,(r,g)=>{g.drawImage(s,0,0);for(let y=8;y<14;y++){g.clearRect(2,y,2,1);g.clearRect(12,y,2,1)}r('navy',3,0,10,3);r('ink',2,3,12,2);r('sun',7,1,2,1)}));

/* big portrait for the talking box */
const FACE=['..........................','.........hhhhhhhh.........','.......hhhhhhhhhhhh.......','......hhhhHHHhhhhhhh......','.....hhhHHHhhhhhhhhhh.....','....hhhHHhhhhhhhhhhhhh....','....hhhHhhhsssshhhhhhh....','....hhhhhsssssssshhhhh....','...hhhhhssssssssssshhhh...','...hhhhsssssssssssssShhh..','...hhhssHHHssssssHHHsShh..','...hhhsssssssssssssssShh..','...hhhssewessssssewessShh.','...hhhsseeessssss eeessShh'.replace(' ',''),'...hhhssseessssssseesSShh.','...hhhskkksssSSsssskkkShh.','...hhhssssssssssssssssShh.','...hhhhsssssrrrrrsssssShh.','...hhhhhsssssrrrsssssShhh.','...hhhhhhssssssssssSShhhh.','...hhhhhhhhSssssssSShhhhh.','...hhhhhhh..SSSSSS.hhhhhh.','...hhhhhhbwwSssssSwwbhhhh.','..hhhhbbbbwwwSssSwwwbbbbh.','.bbbbbbbbbLwwwwwwwwLbbbbbb','bbbbbbbbbbbLwwwwwwLbbbbbbb','bbbbbbbbbbbbLwwwwLbbbbbbbb'];
const face=map(FACE,KEY),blink=spr(face.width,face.height,(r,g)=>{g.drawImage(face,0,0);r('skin',7,12,5,3);r('skin',16,12,6,3);r('hair',8,14,3,1);r('hair',17,14,3,1)});

/* scenery */
const cloud=(w,seed)=>{const q=rnd(seed),h=Math.round(w*.42),C=[];for(let i=0;i<5+w/9;i++){const t=q(),R=h*(.24+.34*Math.sin(Math.PI*(.12+t*.76))*(.6+q()*.4));C.push([w*(.12+.76*t),h-R*(.7+q()*.5),R])}return spr(w,h,r=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let d=9;for(const [a,b,R] of C)d=Math.min(d,Math.hypot(x-a,(y-b))/R);if(d<1||(y>h-3&&x>w*.1&&x<w*.9)){const l=y/h;r(l>.86||(l>.74&&(x+y)%2)?'#b9d4ea':l>.6||(l>.5&&(x+y)%2)?'#def0f4':'white',x,y)}}})};
const palm=spr(34,46,r=>{for(let j=0;j<32;j++)r(j%4?'dwood':'wood',16+Math.round(Math.sin(j/14)*3),45-j,3,1);const L=(dx,dy,n,k)=>{for(let i=0;i<n;i++)r(k,18+dx*i,13+Math.round(dy*i+i*i*.055),2,3)};L(-1,-.75,15,'dleaf');L(1,-.75,15,'dleaf');L(-1,-.25,16,'leaf');L(1,-.25,16,'leaf');L(-1,-1.15,10,'lleaf');L(1,-1.15,10,'lleaf');r('dwood',16,14,3,3);r('dwood',20,15,3,3)});
const tree=spr(30,34,r=>{r('dwood',13,20,4,14);r('wood',13,20,1,14);const q=rnd(9);for(const [x,y,R] of[[15,11,11],[7,14,7],[23,14,7]])for(let j=-R;j<=R;j++){const w=Math.floor(Math.sqrt(R*R-j*j));r(j>R*.35?'dleaf':'leaf',x-w,y+j,w*2,1)}for(let i=0;i<34;i++)r('lleaf',6+q()*18,2+q()*11,2,1)});
const pole=spr(16,60,r=>{r('dsteel',7,0,3,60);r('steel',7,0,1,60);r('dsteel',0,5,16,2);r('dsteel',2,12,12,2);r('sh2',1,3,2,2);r('sh2',13,3,2,2);r('ink',9,16,6,9);r('steel',10,17,4,7)});
const cart=spr(40,38,r=>{r('ink',2,2,36,3);for(let i=0;i<9;i++)r(i%2?'white':'coral',2+i*4,3,4,6);r('ink',8,9,1,14);r('ink',32,9,1,14);r('ink',4,22,33,11);r('sun',5,23,31,9);r('dsun',5,29,31,3);r('ink',7,16,12,6);r('steel',8,17,10,5);r('coral',22,18,3,4);r('leaf',26,18,3,4);r('white',30,17,3,5);r('ink',8,32,7,6);r('steel',10,34,3,2);r('ink',26,32,7,6);r('steel',28,34,3,2)});

/* city: buildings and landmarks. day is the picture, lit is only the windows that glow */
const city=(w,h,seed,tone,marks=[])=>{const day=cv(w,h),lit=cv(w,h),a=day.getContext('2d'),b=lit.getContext('2d'),q=rnd(seed),put=(g,k,x,y,ww,hh)=>{g.fillStyle=P[k]||k;g.fillRect(Math.round(x),Math.round(y),Math.round(ww),Math.round(hh))};
  const blk=(x,bw,bh,k,s,win)=>{put(a,k,x,h-bh,bw,bh);put(a,s,x+bw-Math.ceil(bw*.3),h-bh,Math.ceil(bw*.3),bh);for(let yy=h-bh+4;yy<h-3;yy+=5)for(let xx=x+2;xx<x+bw-2;xx+=4){put(a,win,xx,yy,2,2);if(q()<.45)put(b,q()<.75?'lsun':'lcoral',xx,yy,2,2)}};
  for(let x=0;x<w;){const bw=Math.round(11+q()*15),bh=Math.round(h*(.2+q()*q()*.55));blk(x,bw,bh,tone[Math.floor(q()*2)],tone[2],tone[3]);if(q()<.4){put(a,tone[2],x+bw/2,h-bh-7,1,7);put(b,'coral',x+bw/2,h-bh-7,1,1)}x+=bw+(q()<.25?3:0)}
  for(const [t,x] of marks){if(t==='maha'){const bh=h*.96;blk(x,20,bh,tone[4],tone[2],tone[3]);for(let i=0;i<46;i++){const yy=h-bh+6+i*1.5,s=Math.round((Math.sin(i*.19)+1)*8);a.clearRect(Math.round(x+s),Math.round(yy),i%3?4:6,2);b.clearRect(Math.round(x+s),Math.round(yy),6,2)}}
   if(t==='wat'){const S=(cx,H,W)=>{for(let j=0;j<H;j++){const u=j/H,ww=Math.max(1,Math.round((u<.45?1.2+u*W*.45:u<.75?W*.25+(Math.floor((u-.45)*20)%2)*2+(u-.45)*W*.8:W*.55+Math.floor((u-.75)*16)*W*.11)));put(a,j%4<1?'#c9a98c':'#f5e6c8',cx-ww/2,h-H+j,ww,1);put(a,'#d9bfa0',cx+ww/4,h-H+j,Math.max(1,ww/4),1)}put(b,'lsun',cx-1,h-H*.4,2,3)};S(x-17,h*.36,16);S(x+17,h*.36,16);S(x,h*.74,34)}
   if(t==='bridge'){for(let i=0;i<9;i++)for(let k=0;k<58;k++)if(k%2)put(a,'#e9d9a0',x+k*(i+2)/10,h*.12+k*(h*.68)/58+i*.5,1,1);for(let j=0;j<h*.88;j++){const s=j>h*.45?(j-h*.45)*.2:0;put(a,'dsun',x-1-s,h*.12+j,2,1);put(a,'sun',x+1+s,h*.12+j,2,1)}put(a,'#9b9ab8',x-40,h*.8,110,4);for(let i=0;i<9;i++)put(b,'lsun',x-36+i*12,h*.78,1,2)}}
  return{day,lit}};
const FAR=['#9fc6d6','#8db8cd','#7ba8c3','#6b97b7','#83aec8'];
/* shophouses close to the road */
const shops=(w,seed)=>{const h=62,day=cv(w,h),lit=cv(w,h),a=day.getContext('2d'),b=lit.getContext('2d'),q=rnd(seed),put=(g,k,x,y,ww,hh)=>{g.fillStyle=P[k]||k;g.fillRect(Math.round(x),Math.round(y),Math.round(ww),Math.round(hh))};const W=[['#ffd9a0','#e5b27a'],['#ffb3a7','#dd8684'],['#a9e0cf','#7cbcb3'],['#fff0cf','#dccbb0'],['#a9c6f2','#809fd4'],['#f7a8b8','#d27f9b']],S=['NOODLE','COFFEE','THAI TEA','RICE','MART','FLOWERS','LAUNDRY','BOOKS'];
  let last=-1;for(let x=0;x<w;){const bw=36,bh=Math.round(42+q()*20);let c=Math.floor(q()*6);if(c===last)c=(c+1)%6;last=c;const [k,s]=W[c],t=h-bh;put(a,'ink',x,t,bw,bh);put(a,k,x+1,t+1,bw-2,bh-1);put(a,s,x+1,t+1,bw-2,2);for(let yy=t+6;yy<h-28;yy+=12)for(let i=0;i<3;i++){put(a,'dsteel',x+4+i*10,yy,7,8);put(a,'glass',x+5+i*10,yy+1,5,3);put(a,s,x+3+i*10,yy+8,9,1);if(q()<.6)put(b,'lsun',x+5+i*10,yy+1,5,6);if(q()<.3){put(a,'white',x+4+i*10,yy+5,7,5);put(a,'sh2',x+5+i*10,yy+7,5,1)}else if(q()<.4)put(a,'leaf',x+4+i*10,yy+6,7,3)}
   const n=S[Math.floor(q()*S.length)],sc=['coral','leaf','blue','dsun'][Math.floor(q()*4)];put(a,sc,x+1,h-25,bw-2,8);const r=(k,x,y,w,h)=>put(a,k,x,y,w,h);word(r,n,x+Math.round((bw-wide(n))/2),h-23,'white');put(b,'lsun',x+3,h-15,bw-6,1);put(a,'dsteel',x+3,h-16,bw-6,16);if(q()<.6){put(a,'glass',x+5,h-14,11,10);put(b,'lsun',x+5,h-14,11,10);put(a,'ink',x+20,h-14,10,14);put(a,'wood',x+21,h-13,8,13)}else for(let j=0;j<7;j++)put(a,'steel',x+4,h-15+j*2,bw-8,1);x+=bw-1}
  return{day,lit}};
const karst=(w,h,seed)=>spr(w,h,r=>{const q=rnd(seed),K=[];for(let i=0;i<w/38;i++)K.push([q()*w,14+q()*18,h*(.4+q()*.6)]);for(let x=0;x<w;x++){let t=0;for(const [c,R,H] of K)t=Math.max(t,H*Math.sqrt(Math.max(0,1-((x-c)/R)**2)));t=Math.floor(t+((x*7)%5)*.6);if(t>4){r('#7fc2b4',x,h-t,1,t);r('#69ab9f',x,h-Math.floor(t*.6),1,t*.6);if(x%3)r('#a3d8b4',x,h-t,1,2)}}});

const fish=[0,1].map(f=>spr(12,7,r=>{r('sun',3,1,7,5);r('sun',2,2,9,3);r('dsun',4,5,5,1);r('ink',9,2);r('sun',0,f?1:0,2,2);r('sun',0,f?4:5,2,2)}));
const whale=spr(58,24,r=>{for(let j=0;j<16;j++){const w=Math.round(42*Math.sqrt(1-((j-7)/9)**2));r(j>10?'sh':'dblue',54-w,6+j,w,1)}r('dblue',4,10,16,6);r('dblue',0,4,6,5);r('dblue',2,8,8,4);r('blue',22,7,24,1);r('white',46,12,2,2);r('ink',47,12);r('ink',44,18,9,1);r('blue',30,19,8,4)});
const gull=[0,1].map(f=>map(f?['w.....w','.ww.ww.','...w...']:['.......','www.www','...w...'],{w:'white'}));
const lantern=spr(9,12,r=>{r('lsun',1,0,7,10);r('sun',0,2,9,6);r('lcoral',1,8,7,2);r('dsun',2,10,5,1);r('white',3,7,3,2)});
const balloon=spr(26,36,r=>{for(let j=0;j<22;j++){const w=Math.round(12*Math.sqrt(1-((j-11)/12)**2));for(let i=-w;i<w;i++)r(Math.floor((i+14)/5)%2?'white':'coral',13+i,j)}r('ink',8,22,1,6);r('ink',17,22,1,6);r('wood',7,28,12,7);r('dwood',7,31,12,1)});
const boat=spr(60,20,r=>{for(let j=0;j<6;j++){const a=2+j*2,b=58-j*3-(j?6:0);r('ink',a-1,12+j,b-a+2,1);r(j<1?'lwood':j<4?'wood':'dwood',a,12+j,b-a,1)}for(let i=0;i<9;i++)r('ink',48+i,12-i,3,2);for(let i=0;i<8;i++)r('wood',48+i,11-i,2,1);r('coral',53,4,3,3);r('sun',54,7,2,2);r('leaf',53,9,2,2);r('ink',14,2,26,2);r('blue',14,1,26,1);r('ink',15,4,1,8);r('ink',38,4,1,8);r('skin',8,3,4,4);r('hair',8,2,4,2);r('coral',7,7,6,6);r('skin',22,6,4,3);r('hair',22,5,4,1);r('leaf',21,9,6,3);r('skin',30,6,4,3);r('hair',30,5,4,1);r('sun',29,9,6,3)});
/* cargo for the packing game, 28 pixels to the metre */
const cargo={pallet:spr(34,31,r=>{r('ink',0,0,34,28);for(let j=0;j<3;j++)for(let i=0;i<3;i++){r(['lwood','wood','lwood'][(i+j)%3],1+i*11,1+j*9,10,8);r('dwood',5+i*11,1+j*9,2,8)}r('ink',0,28,34,3);r('dwood',1,28,32,1);r('dwood',2,29,5,2);r('dwood',14,29,6,2);r('dwood',27,29,5,2)}),
 crate:spr(28,22,(r,g)=>{r('ink',0,0,28,22);r('wood',1,1,26,20);for(let y=5;y<21;y+=5)r('dwood',1,y,26,1);r('lwood',1,1,3,20);r('lwood',24,1,3,20);r('lwood',1,1,26,3);r('lwood',1,18,26,3);for(let i=0;i<14;i++)r('lwood',5+i*1.3,4+i,2,1)}),
 carton:spr(17,17,r=>{r('ink',0,0,17,17);r('sun',1,1,15,15);r('lsun',1,1,15,3);r('dsun',7,1,3,15);r('white',3,9,3,4)}),
 machine:spr(53,39,r=>{r('ink',0,4,53,35);r('blue',1,5,51,30);r('lblue',1,5,51,2);r('dblue',1,28,51,7);r('ink',30,0,14,5);r('steel',31,1,12,4);r('ink',6,11,18,14);r('glass',7,12,16,12);r('white',8,13,3,6);r('sun',30,12,5,5);r('coral',38,12,5,5);r('leaf',45,12,4,5);r('steel',30,21,19,2);r('steel',30,25,19,2);r('dsteel',1,35,51,3)})};
const goods=['coral','sun','leaf','blue','pink','teal'].map((k,i)=>spr(8,11,r=>{const c={pink:'pink',teal:'sea'}[k]||k;if(i%2){r('ink',2,0,4,3);r('white',3,1,2,2);r('ink',0,3,8,8);r(c,1,4,6,6);r('white',2,6,4,2)}else{r('ink',0,1,8,10);r(c,1,2,6,8);r('white',2,4,4,3)}}));
const shopfront=spr(108,72,r=>{r('ink',0,8,108,64);r('white',1,9,106,63);r('sh',1,66,106,6);r('ink',0,0,108,17);r('leaf',1,1,106,15);r('lleaf',1,1,106,2);word(r,'FRESH MART',Math.round((108-wide('FRESH MART'))/2),6,'white');for(let i=0;i<12;i++){r(i%2?'white':'coral',i*9,17,9,9);r(i%2?'sh':'dcoral',i*9+1,26,7,2)}r('ink',8,32,38,30);r('glass',9,33,36,28);r('white',12,35,3,10);r('white',17,35,1,14);for(let i=0;i<3;i++)for(let k=0;k<7;k++)r(['coral','sun','leaf','blue'][(i+k)%4],11+k*5,43+i*7,3,4);for(let i=0;i<3;i++)r('dsteel',9,47+i*7,36,1);r('ink',58,30,40,42);r('navy',59,31,38,41);r('glass',61,33,16,37);r('glass',79,33,16,37);r('white',63,35,2,18);r('white',81,35,2,18);r('sun',76,50,1,6);r('sun',79,50,1,6)});

/* 16 by 16 icons */
const icon=f=>spr(16,16,f),I={
 trade:icon(r=>{for(let j=0;j<12;j++){const w=Math.round(6*Math.sqrt(1-((j-5.5)/6.2)**2));r('ink',8-w-1,2+j,w*2+2,1);r('sea',8-w,2+j,w*2,1)}r('leaf',4,4,4,3);r('leaf',6,7,3,4);r('leaf',10,5,3,4);r('lleaf',4,4,2,1);r('coral',0,13,6,2);r('coral',4,12,1,4);r('sun',10,0,6,2);r('sun',11,-1,1,4)}),
 chain:icon(r=>{for(const [x,y] of[[0,5],[5,5],[10,5]]){r('ink',x,y,6,6);r('steel',x+1,y+1,4,4);r('#0000',0,0);r('ink',x+2,y+2,2,2)}r('white',1,6,3,1);r('white',6,6,3,1);r('white',11,6,3,1);r('sun',7,1,2,3);r('sun',7,12,2,3)}),
 plan:icon(r=>{r('ink',3,0,2,16);r('wood',3,1,1,14);r('coral',5,1,9,7);r('lcoral',5,1,9,1);r('dcoral',5,7,9,1);r('white',7,3,2,2);r('white',9,5,2,2);r('white',11,3,2,2);r('dwood',1,14,6,2)}),
 law:icon(r=>{r('ink',7,1,2,13);r('dsun',7,1,1,13);r('sun',1,3,14,1);r('sun',7,0,2,2);r('ink',4,14,8,2);r('steel',1,4,1,4);r('steel',5,4,1,4);r('steel',10,4,1,4);r('steel',14,4,1,4);r('sun',0,8,7,2);r('dsun',1,10,5,1);r('sun',9,8,7,2);r('dsun',10,10,5,1)}),
 gear:icon(r=>{r('ink',6,0,4,16);r('ink',0,6,16,4);r('ink',2,2,12,12);r('steel',7,1,2,14);r('steel',1,7,14,2);r('steel',3,3,10,10);r('sh2',3,3,10,2);r('ink',5,5,6,6);r('sun',6,6,4,4)}),
 stock:icon(r=>{r('ink',0,0,2,16);r('ink',14,0,2,16);r('steel',0,7,16,1);r('steel',0,14,16,1);r('coral',3,2,5,5);r('dcoral',5,2,1,5);r('sun',9,4,4,3);r('leaf',3,10,4,4);r('blue',8,9,5,5);r('dblue',10,9,1,5)}),
 buy:icon(r=>{r('ink',0,1,3,1);r('ink',2,1,1,9);r('ink',3,3,12,7);r('sun',4,4,10,5);r('dsun',7,4,1,5);r('dsun',10,4,1,5);r('ink',3,10,11,1);r('ink',4,12,3,3);r('ink',11,12,3,3);r('steel',5,13);r('steel',12,13);r('coral',6,0,4,3);r('leaf',10,1,3,2)}),
 road:icon(r=>{r('ink',0,3,10,9);r('white',1,4,8,7);r('coral',3,6,4,3);r('ink',10,5,6,7);r('coral',10,6,5,5);r('glass',12,6,3,3);r('ink',2,11,4,4);r('steel',3,12,2,2);r('ink',10,11,4,4);r('steel',11,12,2,2)})};
const tray=spr(26,11,r=>{r('ink',0,0,26,11);r('sun',1,3,24,7);r('lsun',1,3,24,1);r('dsun',1,9,24,1);r('ink',8,3,10,3);r('dsteel',9,3,8,2)});
const doc=(t,k)=>spr(20,24,r=>{r('ink',0,0,20,24);r('white',1,1,18,22);r(k,1,1,18,8);word(r,t,Math.floor((20-wide(t))/2),3,'white');for(let i=0;i<4;i++)r('sh2',3,11+i*3,i%2?9:14,1);r('coral',13,18,4,4)});
return{cv,spr,map,flip,rnd,word,wide,box,big,crate,ship,plane,wing,truck,wheel,tuk,train,leia,wave,clip,guy,officer,face,blink,cloud,palm,tree,pole,cart,city,FAR,shops,karst,fish,whale,gull,lantern,balloon,shopfront,boat,cargo,goods,I,tray,doc}})();
