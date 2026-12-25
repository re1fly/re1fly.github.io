/* One small town, drawn twice: solid colour for the business view, line drawing for the technical view. */
{
const $=s=>document.querySelector(s),hero=$('#top'),canvas=$('#world');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const flat=()=>document.documentElement.classList.add('flat');

function build(){
const T=THREE,BIZ=new T.Color('#ffd23e'),TEC=new T.Color('#0b4358'),EL=Math.PI/6;
const gl=new T.WebGLRenderer({canvas,antialias:true});gl.autoClear=false;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,200),view=new T.Vector3(Math.cos(EL)*Math.SQRT1_2,Math.sin(EL),Math.cos(EL)*Math.SQRT1_2);cam.position.copy(view).multiplyScalar(90);cam.lookAt(0,0,0);
scene.add(new T.HemisphereLight('#ffffff','#ffe9a8',2.1));const sun=new T.DirectionalLight('#fff',1.75);sun.position.set(-16,34,22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;Object.assign(sun.shadow.camera,{left:-42,right:42,top:34,bottom:-34,near:1,far:110});scene.add(sun);

/* lines with a real width */
const pen=c=>new T.ShaderMaterial({uniforms:{res:{value:new T.Vector2(1,1)},w:{value:1.5},c:{value:new T.Color().setStyle(c,T.LinearSRGBColorSpace)}},side:T.DoubleSide,vertexShader:'attribute vec3 a,b;uniform vec2 res;uniform float w;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(a,1.),q=projectionMatrix*modelViewMatrix*vec4(b,1.);vec2 d=(q.xy-p.xy)*res;d/=max(length(d),1e-4);vec4 r=mix(p,q,position.x);r.xy+=(vec2(-d.y,d.x)*position.y+d*(position.x*2.-1.)*.5)*w/res;r.z-=.0004;gl_Position=r;}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}),wire=pen('#cfe6ee'),faint=pen('#175369');
const lines=(seg,mat=wire)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);const n=seg.length/6,a=new Float32Array(n*3),b=new Float32Array(n*3);for(let i=0;i<n;i++){a.set(seg.slice(i*6,i*6+3),i*3);b.set(seg.slice(i*6+3,i*6+6),i*3)}g.setAttribute('a',new T.InstancedBufferAttribute(a,3));g.setAttribute('b',new T.InstancedBufferAttribute(b,3));g.instanceCount=n;const m=new T.Mesh(g,mat);m.frustumCulled=false;m.layers.set(1);return m};

const solid=new T.MeshLambertMaterial({vertexColors:true}),blank=new T.MeshBasicMaterial({color:TEC,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:3});
/* a kit collects simple shapes, then makes one solid mesh and one line drawing out of them */
const m4=new T.Matrix4(),eu=new T.Euler(),qu=new T.Quaternion(),one=new T.Vector3(1,1,1);
function kit(){const P=[],N=[],C=[],E=[];const add=(geo,color,x=0,y=0,z=0,{rx=0,ry=0,rz=0,crease=30,ink=true}={})=>{const g=geo.index?geo.toNonIndexed():geo.clone();m4.compose(new T.Vector3(x,y,z),qu.setFromEuler(eu.set(rx,ry,rz)),one);g.applyMatrix4(m4);const p=g.attributes.position.array,n=g.attributes.normal.array,c=new T.Color(color);for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b)}
    if(!ink)return api;const M=new Map(),k=i=>`${Math.round(p[i]*500)},${Math.round(p[i+1]*500)},${Math.round(p[i+2]*500)}`,A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3();
    for(let i=0;i<p.length;i+=9){A.fromArray(p,i);B.fromArray(p,i+3).sub(A);D.fromArray(p,i+6).sub(A);const f=new T.Vector3().crossVectors(B,D);if(f.lengthSq()<1e-12)continue;f.normalize();for(const [u,v] of[[0,3],[3,6],[6,0]]){const s=k(i+u),e=k(i+v);if(s===e)continue;const id=s<e?s+'|'+e:e+'|'+s;const h=M.get(id)||{q:[p[i+u],p[i+u+1],p[i+u+2],p[i+v],p[i+v+1],p[i+v+2]],f:[]};h.f.push(f);M.set(id,h)}}
    const lim=Math.cos(crease*Math.PI/180);for(const {q,f} of M.values()){const s=f.length<2||f[0].dot(f[1])<lim||(f[0].dot(view)>0)!==(f[1].dot(view)>0);if(s)E.push(...q)}return api};
  const api={add,box:(w,h,d,c,x,y,z,o)=>add(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,o),cyl:(r1,r2,h,c,x,y,z,o)=>add(new T.CylinderGeometry(r1,r2,h,24),c,x,y+h/2,z,o),
   roof(w,h,d,c,x,y,z,ry=0){const s=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return add(g,c,x,y,z,{ry})},
   line:(...q)=>{E.push(...q);return api},
   done(parent=scene,shadow=true){const G=new T.Group();if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const a=new T.Mesh(g,solid),b=new T.Mesh(g,blank);a.castShadow=shadow;a.receiveShadow=true;b.layers.set(1);G.add(a,b);G.solid=a}if(E.length)G.add(lines(E));parent.add(G);return G}};return api}
const C={white:'#ffffff',hot:'#ff5a45',teal:'#0e8f8a',petrol:'#0b4358',ink:'#0b2a36',pink:'#ffa9a0',leaf:'#1f9a6e',wood:'#8a5a34',road:'#fff8df',glass:'#8fd3e0',skin:'#c98a5e',skin2:'#8d5a3b',gold:'#f4b400'};

/* flat pictures on walls and on the phone, one for each view */
const poster=(w,h,ppu,draw)=>{const G=new T.Group(),mk=(tech)=>{const c=document.createElement('canvas');c.width=w*ppu;c.height=h*ppu;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));m.layers.set(tech?1:0);G.add(m);return{x,t,c}};const a=mk(0),b=mk(1);G.redraw=s=>{for(const [q,tech] of[[a,0],[b,1]]){q.x.clearRect(0,0,q.c.width,q.c.height);draw(q.x,tech,s,q.c.width,q.c.height);q.t.needsUpdate=true}};G.redraw(0);return G};
const sign=(t,w,h,fg,bg)=>poster(w,h,64,(x,tech,s,W,H)=>{x.fillStyle=tech?'#0b4358':bg;x.fillRect(0,0,W,H);if(tech){x.strokeStyle='#cfe6ee';x.lineWidth=5;x.strokeRect(2,2,W-4,H-4)}x.fillStyle=tech?'#cfe6ee':fg;x.font=`900 ${H*.7}px "Schibsted Grotesk",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,W/2,H*.54,W*.9)});

/* the phone in the middle: the same rows in both languages */
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const states=[['Pay now','POST /orders'],['Approved','200 OK'],['On its way','order.paid']];
const PW=7,PH=13.2;
const screen=poster(PW-.7,PH-.7,84,(x,tech,s,W,H)=>{const put=(t,a,b)=>{x.save();x.translate(a,b);x.scale(.86,1);x.fillText(t,0,0);x.restore()},f=(z,w=700)=>x.font=tech?`500 ${z*.86}px "Spline Sans Mono",monospace`:`${w} ${z}px "Schibsted Grotesk",sans-serif`,ink=tech?'#ffffff':'#0b2a36',p=W*.075;x.fillStyle=tech?'#0b4358':'#fff';rr(x,0,0,W,H,46);x.fill();x.lineWidth=4;x.strokeStyle='#cfe6ee';if(tech){rr(x,2,2,W-4,H-4,46);x.stroke()}
  x.textBaseline='middle';x.fillStyle=ink;f(60,900);x.textAlign=tech?'right':'left';put(tech?'<Checkout/>':'Checkout',tech?W-p:p,H*.085);
  const iy=H*.145,ih=H*.3;rr(x,p,iy,W-2*p,ih,24);if(tech){x.stroke();x.beginPath();x.moveTo(p,iy);x.lineTo(W-p,iy+ih);x.moveTo(W-p,iy);x.lineTo(p,iy+ih);x.stroke()}else{x.fillStyle='#ffd23e';x.fill()}
  /* a backpack */
  const cx=W/2,cy=iy+ih*.56,u=ih*.36,part=(a,b,w,h,r,c)=>{rr(x,cx+a*u,cy+b*u,w*u,h*u,r*u);if(tech){x.fillStyle='#0b4358';x.fill();x.stroke()}else{x.fillStyle=c;x.fill()}};x.lineWidth=tech?4:u*.14;x.strokeStyle=tech?'#cfe6ee':'#0b2a36';x.beginPath();x.arc(cx,cy-u*1.0,u*.3,Math.PI,0);x.stroke();x.lineWidth=4;part(-.95,-1.02,1.9,2.05,.5,'#ff5a45');part(-.68,.05,1.36,.76,.16,'#0b4358');part(-.5,-.62,1,.16,.08,'#fff');
  const rows=tech?[['amount','1250000'],['tenor','3'],['monthly','416667'],['channel','"h2h"']]:[['Backpack','Rp 1.250.000'],['Instalments','3 months'],['Per month','Rp 416.667'],['Paid by','Bank']];
  rows.forEach(([a,b],i)=>{const y=H*(.5+i*.082);f(42,600);x.textAlign='left';x.fillStyle=tech?'#a9cfdb':'#4a6570';put(a,p,y);f(42,800);x.textAlign='right';x.fillStyle=tech?'#ffd23e':ink;put(b,W-p,y);x.strokeStyle=tech?'#2f6a80':'#dfe8eb';x.lineWidth=3;x.beginPath();x.moveTo(p,y+H*.041);x.lineTo(W-p,y+H*.041);x.stroke()});
  const by=H*.835,bh=H*.105;rr(x,p,by,W-2*p,bh,22);if(tech){x.strokeStyle='#cfe6ee';x.lineWidth=4;x.stroke()}else{x.fillStyle=s?'#0e8f8a':'#ff5a45';x.fill()}f(50,800);x.fillStyle='#fff';x.textAlign=tech?'right':'left';put(states[s][+tech],tech?W-p*2:p*2,by+bh*.53)});

let world=null,W=1,H=1,U=20,tall=false,h=8,cy=0,pops=[],spots=[],tok={},walkers=[],step=-1;
const tags=[...document.querySelectorAll('.tag')].map(p=>({p,el:p.firstElementChild,say:p.dataset.steps.split('|')}));
const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({color:'#8a5a00',opacity:.26}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

function town(){if(world){scene.remove(world);world.traverse(o=>o.geometry?.dispose())}world=new T.Group();scene.add(world);pops=[];walkers=[];h=tall?3.9:8.2;const s=tall?.64:1,off=4.4,shop=tall?[-h-3,h-.6]:[-h-off,h+off],bank=tall?[h-.6,-h-3.1]:[h+off,-h-off];
  const pop=(g,x,z,sc,d)=>{g.position.set(x,0,z);g.userData={s:sc,d};pops.push(g);return g};
  /* road, square and grid */
  const ringG=(o,r)=>{const q=new T.Shape(),k=o;q.moveTo(-k+r,-k);q.lineTo(k-r,-k);q.quadraticCurveTo(k,-k,k,-k+r);q.lineTo(k,k-r);q.quadraticCurveTo(k,k,k-r,k);q.lineTo(-k+r,k);q.quadraticCurveTo(-k,k,-k,k-r);q.lineTo(-k,-k+r);q.quadraticCurveTo(-k,-k,-k+r,-k);return q};
  {const w=tall?.7:1.25,o=ringG(h+w,2.6),i=ringG(h-w,1.2);o.holes.push(i);const g=new T.ExtrudeGeometry(o,{depth:.05,bevelEnabled:false,curveSegments:10});const k=kit().add(g,C.road,0,.05,0,{rx:Math.PI/2,crease:50});for(let a=-h+2.4;a<h-2;a+=1.7)for(const e of[-h,h])k.box(.85,.02,.14,C.gold,a+.4,.05,e,{ink:false}).box(.14,.02,.85,C.gold,e,.05,a+.4,{ink:false});k.cyl(tall?2.6:4.4,tall?2.6:4.4,.06,C.pink,0,0,0);
   const R=60,st=tall?2.35:3,grid=[];for(let a=-R;a<=R;a+=st)grid.push(a,-.05,-R,a,-.05,R,-R,-.05,a,R,-.05,a);k.done(world,false);world.add(lines(grid,faint))}
  /* phone */
  {const q=new T.Shape(),a=PW/2,b=PH/2,r=.95;q.moveTo(-a+r,-b);q.lineTo(a-r,-b);q.quadraticCurveTo(a,-b,a,-b+r);q.lineTo(a,b-r);q.quadraticCurveTo(a,b,a-r,b);q.lineTo(-a+r,b);q.quadraticCurveTo(-a,b,-a,b-r);q.lineTo(-a,-b+r);q.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(q,{depth:.9,bevelEnabled:false,curveSegments:8});const G=new T.Group();const body=kit().add(g,C.ink,0,PH/2+.25,-.9,{crease:40}).box(PW*.62,.3,2,C.white,0,0,-.45).done(G);screen.position.set(0,PH/2+.25,.03);G.add(screen);G.rotation.y=Math.PI/4;pop(G,-1,-1,tall?.86:1,.1);world.add(G);void body}
  /* shop, with an awning */
  {const k=kit();k.box(7,4.6,6,C.white,0,0,0).box(7.5,.5,6.5,C.teal,0,4.6,0).box(1.9,3,.12,C.teal,1.9,0,3.02).box(3.4,1.9,.12,C.glass,-1.4,.9,3.02).box(.12,1.9,3.6,C.glass,3.52,.9,-.2);
   for(let i=0;i<7;i++)k.box(1,.16,1.9,i%2?C.white:C.hot,-3+i,3.4,3.85,{rx:.42});for(let i=0;i<6;i++)k.box(1.9,.16,1,i%2?C.white:C.hot,4.35,3.4,2.5-i,{rz:-.42});
   k.box(1,1,1,C.wood,2.8,0,5.4).box(.8,.8,.8,C.wood,1.7,0,5.6).box(.8,.8,.8,C.wood,2.7,1,5.4);const g=k.done(world),t=sign('SHOP',4.4,1.5,'#fff','#ff5a45');t.position.set(0,6,3.1);g.add(t);const bk=kit().box(4.5,1.6,.2,C.hot,0,5.2,2.95).done(g);void bk;pop(g,...shop,s,.25)}
  /* bank, with columns */
  {const k=kit();k.box(8.4,.45,7.4,C.white,0,0,0).box(7.8,.45,6.8,C.white,0,.45,0).box(6.6,4.3,5,C.white,-.2,.9,-.6).box(7.6,.6,6.6,C.teal,0,5.2,0).roof(7.6,1.9,6.6,C.petrol,0,5.8,0);for(let i=0;i<4;i++)k.cyl(.34,.4,4.3,C.white,-2.9+i*1.93,.9,2.75);for(let i=0;i<3;i++)k.cyl(.34,.4,4.3,C.white,3.3,.9,-2.4+i*1.7);k.box(1.5,2.9,.1,C.petrol,0,.9,1.95);const g=k.done(world),t=sign('BANK',3,1.02,'#0b2a36','#fff');t.position.set(0,6.42,3.34);g.add(t);pop(g,...bank,s,.4)}
  /* machines that only the technical view shows */
  {const add=(x,z,fn,d)=>{const k=kit();fn(k);const g=k.done(world);g.solid.visible=false;pop(g,x,z,s,d);return g};
   add(...(tall?[h+2.4,1.2]:[h+off+2,-h+5]),k=>{for(let i=0;i<4;i++){k.box(2.6,1.05,2.4,C.white,0,i*1.2,0);for(let j=0;j<3;j++)k.line(1.31,i*1.2+.3+j*.22,-.9,1.31,i*1.2+.3+j*.22,.3)}},.6);
   add(...(tall?[1.2,h+2.4]:[-h+3.4,h+off+2.6]),k=>{for(let i=0;i<3;i++)k.cyl(1.4,1.4,.95,C.white,0,i*1.1,0)},.7)}
  /* neighbourhood */
  const tree=(k,x,z,a=1)=>k.cyl(.16*a,.2*a,1.1*a,C.wood,x,0,z).add(new T.IcosahedronGeometry(1.15*a,1),C.leaf,x,2*a,z,{crease:24});
  const home=(k,x,z,c,r,a=1,ry=0)=>k.box(3.4*a,2.5*a,3*a,C.white,x,0,z).roof(3.9*a,1.7*a,3.5*a,r,x,2.5*a,z,ry).box(.8*a,1.5*a,.1,c,x+.5*a,0,z+1.52*a).box(.1,.9*a,1*a,C.glass,x+1.72*a,.9*a,z);
  const ks=[kit(),kit(),kit()],near=tall?[[-2.4,6.1,.65],[6.1,-2.2,.65],[-7.6,-1.6,.7],[-1.6,-7.6,.7],[4.8,4.8,.6],[-9.5,8.2,.7],[8.2,-9.5,.7]]:[[-4.6,4.6,.95],[4.9,-4.6,.95],[-12.4,-1,1.1],[-12,4.4,.9],[-1,-12.4,1.1],[4.2,-12.2,.9],[12.4,12,1],[-5,18.6,1.1],[2,17.6,.9],[18.8,-4,1.1],[17.4,2.6,.9],[-24,17,1],[17,-24.5,1]];
  near.forEach(([x,z,a],i)=>tree(ks[i%3],x,z,a));
  if(!tall)[[-24,22.4,C.teal,C.teal,1.1],[23,-24.4,C.teal,C.hot,1.1],[-9.4,24.6,C.teal,C.pink,1],[24.6,-9.6,C.hot,C.pink,1]].forEach(([x,z,c,r,a],i)=>home(ks[i%3],x,z,c,r,a,i%2?Math.PI/2:0));
  ks.forEach((k,i)=>pop(k.done(world),0,0,1,.5+i*.14));
  /* people */
  const person=(c,sk)=>kit().cyl(.2,.42,1.25,c,0,0,0).add(new T.SphereGeometry(.32,16,12),sk,0,1.6,0).done(world);
  const p=tall?.85:1.1;[[C.petrol,C.skin,[h*.55,h*.62],0],[C.hot,C.skin2,tall?[-h+1.4,h-1.6]:[-h-off+3,h-1.6],1.4],[C.teal,C.skin,[-h+1.7,h*.35],2.1],[C.white,C.skin2,[h-1.7,-h*.4],.7],[C.ink,C.skin,tall?[1,-h+1.5]:[h+off-2,-h+1.9],2.8]].forEach(([c,sk,[x,z],o],i)=>{const g=person(c,sk);g.scale.setScalar(p);g.position.set(x,0,z);walkers.push({g,x,z,o,r:i?(tall?.5:1.1):0})});
  /* what travels on the road */
  const lw=tall?.72:1;tok={order:kit().box(1.5,2,.14,C.hot,0,.35,0).box(1,.14,.05,C.white,0,1.8,.08).box(1,.14,.05,C.white,0,1.4,.08).box(.6,.14,.05,C.white,-.2,1,.08).done(world),
   money:kit().box(1.7,.42,1,C.teal,0,.15,0).box(1.7,.42,1,C.teal,.1,.6,.05).box(1.7,.42,1,C.teal,-.05,1.05,0).box(.42,1.36,1.06,C.white,0,.15,.02).done(world),
   truck:kit().box(2.7,1.9,1.7,C.hot,-.55,.5,0).box(1.15,1.35,1.6,C.white,1.5,.5,0).box(.06,.55,1.3,C.glass,2.09,1.15,0).box(.6,.5,.04,C.glass,1.55,1.15,.82).cyl(.4,.4,.2,C.ink,-1.2,.2,.8,{rx:Math.PI/2}).cyl(.4,.4,.2,C.ink,1.3,.2,.8,{rx:Math.PI/2}).done(world)};
  Object.values(tok).forEach(g=>g.userData.s=lw);tok.order.rotation.y=Math.PI/4;
  const px=tall?.86:1,e=Math.SQRT1_2*PW/2*px;spots=tall?[[-1,PH*px+.3,-1],[-1,PH*px+.3,-1]]:[[-1-e,PH*.72,-1+e],[-1+e,PH*.72,-1-e]];step=-1}

function size(){W=hero.clientWidth;H=hero.clientHeight;const was=tall;tall=W<=760||W/H<.95;const dpr=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(dpr);gl.setSize(W,H,false);for(const p of[wire,faint]){p.uniforms.res.value.set(W*dpr,H*dpr);p.uniforms.w.value=(tall?1.1:1.35)*dpr}if(!world||was!==tall)town();
  const say=$('.b .say'),title=$('h1'),base=title.offsetTop+title.offsetHeight,top=tall?Math.max(say.offsetTop+say.offsetHeight+64,base+20):base-title.offsetHeight*.1,low=H-(tall?84:34);U=tall?Math.min(W/20,(low-top)/14.2):Math.min(W/46,(low-top)/19.4);cy=tall?low-4.2*U-Math.max(0,(low-top-14.2*U)*.4):low-6.7*U;
  cam.left=-W/2/U;cam.right=W/2/U;cam.top=cy/U;cam.bottom=-(H-cy)/U;cam.updateProjectionMatrix();cam.updateMatrixWorld();place()}
const v3=new T.Vector3(),at=p=>{v3.set(...p).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]};
function place(){const say=$('.b .say'),under=say.offsetTop+say.offsetHeight+(tall?8:18);hero.style.setProperty('--ky',(at([-1,0,-1])[1]+(tall?30:44)).toFixed(0)+'px');tags.forEach(({p,el},i)=>{const [x,y]=at(spots[i]),w=el.offsetWidth,k=el.offsetHeight,l=tall?W/2+(i?12:-12-w):x+(i?14:-14-w);p.style.transform=`translate(${clamp(l,8,W-w-8).toFixed(1)}px,${Math.max(tall?y-k-20:y,under).toFixed(1)}px)`})}
let cut=.5;hero.addEventListener('divide',e=>{cut=e.detail;if(!on)once()});

const back=t=>{t=clamp(t);const c=1.7;return 1+(c+1)*(t-1)**3+c*(t-1)**2},inout=t=>t*t*(3-2*t);
let t0=null,frames=0,slow=0,last=0;
function frame(now){const t=now/1000;t0??=t;const age=calm?99:t-t0;if(frames>10&&t-last>.034)slow++;frames++;last=t;if(frames===90&&slow>50){gl.setPixelRatio(1);gl.shadowMap.type=T.BasicShadowMap;for(const p of[wire,faint]){p.uniforms.res.value.set(W,H);p.uniforms.w.value=1.2}}
  pops.forEach(g=>{const k=Math.max(.001,back((age-g.userData.d)/.7));g.scale.set(g.userData.s,g.userData.s*k,g.userData.s)});
  /* the story: order to the bank, money to the shop, parcel to the customer */
  const T0=11,q=calm?1.45:((Math.max(0,age-1.2)%T0)/T0)*4,s=q<1?0:q<3?1:2;if(s!==step){step=s;screen.redraw(s);tags.forEach(l=>{l.el.textContent=l.say[s];if(!calm)l.el.animate([{transform:'scale(.75)'},{transform:'scale(1.07)'},{transform:'none'}],{duration:380})});place()}
  const show=(g,k,x,z)=>{const e=clamp(Math.min(k,1-k)*9);g.visible=e>.01;g.scale.setScalar(Math.max(.001,g.userData.s*back(e)));g.position.set(x,.05+Math.abs(Math.sin(t*7))*(g===tok.truck?.03:.16),z)};
  Object.values(tok).forEach(g=>g.visible=false);const a=h-.6;
  if(q<1)show(tok.order,q,h,mix(a,-a,inout(q)));else if(q<3){const k=(q-1)/2,e=inout(k)*2;show(tok.money,k,e<1?mix(a,-h,e):-h,e<1?-h:mix(-h,a,e-1));tok.money.rotation.y=e<1?0:Math.PI/2}else show(tok.truck,q-3,mix(-a,a,inout(q-3)),h);
  walkers.forEach(w=>{const k=calm?0:t*.5+w.o;w.g.position.set(w.x+Math.sin(k)*w.r,Math.abs(Math.sin(t*6+w.o))*(w.r?.09:.05),w.z-Math.sin(k)*w.r*.6)});
  /* left of the line in colour, right of it as a drawing */
  const c=Math.round(cut*W);gl.setScissorTest(true);gl.setClearColor(BIZ);gl.setScissor(0,0,c,H);gl.clear();cam.layers.set(0);gl.shadowMap.needsUpdate=true;gl.render(scene,cam);gl.setClearColor(TEC);gl.setScissor(c,0,W-c,H);gl.clear();cam.layers.set(1);gl.render(scene,cam);
}
let on=false,seen=true;const loop=n=>{if(!on)return;frame(n);requestAnimationFrame(loop)},once=()=>requestAnimationFrame(frame);
const go=()=>{const v=seen&&!document.hidden&&!calm;if(v&&!on){on=true;last=performance.now()/1000;requestAnimationFrame(loop)}else if(!v)on=false};
new ResizeObserver(()=>{size();frames=0;slow=0;frame(performance.now())}).observe(hero);new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(hero);document.addEventListener('visibilitychange',go);
canvas.addEventListener('webglcontextlost',()=>{on=false;flat()});size();go();if(calm)once()}

const need=['900 40px "Schibsted Grotesk"','700 40px "Schibsted Grotesk"','500 40px "Spline Sans Mono"'];
Promise.race([Promise.all(need.map(f=>document.fonts.load(f,'Refly'))).catch(()=>0),new Promise(r=>setTimeout(r,2500))]).then(()=>{try{if(!window.THREE)throw Error('three.js missing');build()}catch(e){console.warn('3D view unavailable, showing the flat page.',e);flat()}});
}
