/* The papercraft map: real coastlines, real volcano positions, one paper plane. */
{
const $=s=>document.querySelector(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const flight=$('.flight'),stage=$('.stage'),canvas=$('#map'),tagBox=$('#tags'),log=$('#log');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const S=4,LON0=110.6,LAT0=-7.5,X=l=>(l-LON0)*S,Z=l=>(LAT0-l)*S;
const ring=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([X(110+x/1000),Z(-7+y/1000)])}return o};

/* Stops. city, year, camera: look-at lon/lat, width of view, compass angle, elevation, screen shift */
const C={jkt:[106.83,-6.2],stg:[110.42,-6.985],sal:[110.51,-7.33],yog:[110.37,-7.8],bal:[115.21,-8.65]};
const stops=[
 {at:null,view:{t:[110.55,-7.35],w:47,az:0,el:40,sx:0,sy:.2},tall:{t:[110.3,-7.2],w:25,az:-34,el:44,sx:0,sy:.29}},
 {id:'salatiga',city:'sal',name:'Salatiga',year:'2017',view:{t:C.sal,w:14,az:66,el:40}},
 {id:'kotak',city:'jkt',name:'Jakarta',year:'2020',view:{t:C.jkt,w:17,az:14,el:35}},
 {id:'globalxtreme',city:'bal',name:'Bali',year:'2021',view:{t:[115.21,-8.5],w:15,az:-22,el:34}},
 {id:'indoesports',city:'jkt',name:'Jakarta',year:'2022',view:{t:C.jkt,w:15,az:-26,el:33}},
 {id:'edi',city:'jkt',name:'Jakarta',year:'2022',view:{t:[107,-6.25],w:19,az:30,el:40}},
 {id:'acc',city:'yog',name:'Yogyakarta',year:'2023',view:{t:[110.38,-7.72],w:14,az:12,el:30}},
 {id:'indodana',city:'jkt',name:'Jakarta',year:'2025',view:{t:C.jkt,w:13,az:-10,el:31}},
 {id:'route',view:{t:[110.9,-7.3],w:56,az:-8,el:52,sx:.13,sy:.02},tall:{t:[110.7,-7.4],w:30,az:-42,el:50,sx:0,sy:-.16}}];
log.innerHTML=stops.slice(1,8).map(s=>`<li><a href="#${s.id}">${s.name}, ${s.year}</a></li>`).join('');
const logLi=[...log.children],lis=stops.slice(1).map(s=>document.getElementById(s.id));

/* No WebGL: draw the same layers as a flat SVG */
function flat(){canvas.hidden=true;tagBox.hidden=true;$('.hint').textContent='Scroll to follow the journey';const f=$('#flat');f.hidden=false;const cols=['#fff','#fff0ea','#ffdccf','#ffc2b1','#ffa38e','#ff7a60','#f04a30','#d42a12'];
  const path=l=>l.map(p=>p.map(r=>'M'+ring(r).map(q=>q.map(v=>v.toFixed(2))).join('L')+'z').join('')).join('');
  f.innerHTML=`<svg viewBox="-25 -8 50 18" preserveAspectRatio="xMidYMid slice">${MAP.sea.map((l,i)=>`<path d="${path(l)}" fill="#fff" opacity=".1"/>`).join('')}${MAP.land.map((l,i)=>`<g transform="translate(0 ${-i*.13})"><path d="${path(l)}" transform="translate(.12 .16)" fill="#0e1f8a" opacity=".3"/><path d="${path(l)}" fill="${cols[i]}"/></g>`).join('')}</svg>`}

function build(){
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,260);
const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
gl.setClearColor(0,0);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const small=Math.min(innerWidth,innerHeight)<600;
const hemi=new T.HemisphereLight('#fff','#b9c8ff',2.1),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
const sunDir=new T.Vector3(-.72,.86,.1).normalize();scene.add(hemi,sun,sun.target);

/* paper grain */
const g=document.createElement('canvas');g.width=g.height=256;{const c=g.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,256,256);for(let i=0;i<5200;i++){c.fillStyle=`rgba(20,30,90,${Math.random()*.045})`;c.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1)}c.lineWidth=.6;for(let i=0;i<120;i++){c.strokeStyle=`rgba(20,30,90,${Math.random()*.07})`;c.beginPath();const x=Math.random()*256,y=Math.random()*256;c.moveTo(x,y);c.quadraticCurveTo(x+9,y+Math.random()*14-7,x+22,y+Math.random()*16-8);c.stroke()}}
const grain=new T.CanvasTexture(g);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.42,.42);grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=8;
const paper=(c,o={})=>new T.MeshLambertMaterial({color:c,map:grain,...o});
const day={sea:['#2c51ea','#456dfa','#7196ff'],land:['#ffffff','#fff1ec','#ffdfd4','#ffc6b6','#ffa794','#ff7d63','#f04c31','#d92a12'],white:'#ffffff',pink:'#ffb9a8',red:'#e02d14',shade:'#0a1a80',sa:.42,h:2.05,s:2.1,hc:'#ffffff',hg:'#b4c5ff'};
const night={sea:['#101f74','#182b8f','#263fb4'],land:['#4c65dc','#5971e6','#6a82ef','#7f95f6','#9babfb','#ff9079','#ff5c40','#ff3d20'],white:'#e9edff',pink:'#ff9a84',red:'#ff4a2e',shade:'#02051f',sa:.5,h:1.75,s:1.9,hc:'#cfd8ff',hg:'#5a6fd0'};
const mats={white:paper('#fff',{side:T.DoubleSide}),pink:paper('#fff',{side:T.DoubleSide}),red:paper('#fff',{side:T.DoubleSide})};

/* layers */
const layers=[],up=-Math.PI/2;
const toShape=p=>{const s=new T.Shape(p[0].map(([x,z])=>new T.Vector2(x,-z)));for(const h of p.slice(1))s.holes.push(new T.Path(h.map(([x,z])=>new T.Vector2(x,-z))));return s};
const landRings=MAP.land.map(l=>l.map(p=>p.map(ring)));
const add=(polys,h,kind,i)=>{const m=new T.Mesh(new T.ExtrudeGeometry(polys.map(toShape),{depth:1,bevelEnabled:false}),paper('#fff'));m.rotation.x=up;m.receiveShadow=true;m.castShadow=kind==='land';scene.add(m);layers.push({m,h,kind,i})};
MAP.sea.forEach((l,i)=>add(l.map(p=>p.map(ring)),.13,'sea',i));
const LH=[.17,.17,.19,.2,.21,.22,.23,.24];landRings.forEach((l,i)=>add(l,LH[i],'land',i));
const seaY=-.39,floor=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.4}));floor.rotation.x=up;floor.position.y=seaY;floor.receiveShadow=true;scene.add(floor);
const inside=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c};
const ground=(x,z)=>{let y=0;for(let i=0;i<landRings.length;i++){if(!landRings[i].some(p=>inside(p[0],x,z)))break;y+=LH[i]}return y};

/* cut-out landmarks */
const cut=(pts,mat,d=.09,z=0)=>{const m=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:d,bevelEnabled:false}),mats[mat]);m.position.z=z;m.castShadow=m.receiveShadow=true;return m};
const mir=p=>[...p,...p.slice().reverse().filter(q=>q[0]!==0).map(q=>[-q[0],q[1]])];
const arcs=(cx,cy,rx,ry,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]});
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
/* landmarks turn to face the camera */
const marks={
 jkt:()=>[cut(mir([[.42,0],[.42,.07],[.15,.07],[.12,.2],[.36,.31],[.36,.36],[.085,.36],[.045,1.3],[.13,1.37],[.13,1.42]]),'white'),cut([[-.07,1.42],[.07,1.42],[.1,1.55],[.02,1.63],[.03,1.8],[-.09,1.62],[-.1,1.52]],'red',.09),cut(box(-.62,0,1.24,.035),'pink',.5,-.2)],
 bal:()=>{const h=[[.1,0],[.7,0],[.7,.16],[.58,.16],[.58,.34],[.5,.34],[.5,.52],[.42,.52],[.42,.7],[.34,.7],[.34,.88],[.26,.88],[.26,1.06],[.18,1.06],[.1,1.34]],t=[[.18,.1],[.5,.1],[.5,.15],[.18,.15]];return[cut(h,'red',.12),cut(h.map(([x,y])=>[-x,y]).reverse(),'red',.12),cut(t,'white',.03,.12),cut(t.map(([x,y])=>[-x,y]).reverse(),'white',.03,.12),cut(t.map(([x,y])=>[x*.8+.04,y+.32]),'white',.03,.12),cut(t.map(([x,y])=>[-x*.8-.04,y+.32]).reverse(),'white',.03,.12)]},
 yog:()=>{const s=k=>mir([[.44,0],[.44,.1],[.35,.1],[.35,.2],[.27,.2],[.27,.44],[.33,.48],[.24,.53],[.26,.64],[.18,.68],[.2,.79],[.12,.83],[.13,.94],[.06,.98],[0,1.3]]).map(([x,y])=>[x*k,y*k]);const a=cut(s(1),'white',.12),b=cut(s(.66),'pink',.1,-.06),c=cut(s(.66),'pink',.1,-.06);b.position.x=-.56;c.position.x=.56;return[a,b,c,cut(box(-.07,.2,.14,.2),'red',.02,.12)]},
 stg:()=>[cut(box(-.4,0,.8,.5),'white',.12),cut([...arcs(0,.5,.33,.38,0,Math.PI)],'red',.1),cut(box(-.07,.86,.14,.14),'white'),cut([[-.1,1],[.1,1],[0,1.16]],'red'),...[-.47,.47].flatMap(x=>[cut(box(x-.1,0,.2,.68),'white',.14),cut([[x-.13,.68],[x+.13,.68],[x,.9]],'red',.14)]),cut([...box(-.08,0,.16,.2).slice(0,2),...arcs(0,.2,.08,.08,0,Math.PI,8)],'red',.02,.12)],
 sal:()=>[cut(box(-.6,0,1.2,.07),'pink',.2,-.05),cut(box(-.5,.07,1,.42),'pink',.06),...[-.42,-.21,0,.21,.42].map(x=>cut(box(x-.05,.07,.1,.42),'white',.12)),cut([[-.6,.49],[.6,.49],[0,.82]],'white',.14),cut(box(-.015,.8,.03,.5),'white',.03),cut([[.015,1.3],[.34,1.22],[.015,1.1]],'red',.03)]};
const spots={};const cityName={jkt:'Jakarta',bal:'Bali',yog:'Yogyakarta',stg:'Semarang',sal:'Salatiga'};
for(const k in marks){const o=new T.Group();marks[k]().forEach(m=>o.add(m));const x=X(C[k][0]),z=Z(C[k][1]);o.position.set(x,ground(x,z),z);scene.add(o);const el=document.createElement('span');el.textContent=cityName[k];tagBox.append(el);spots[k]={o,el,s:0,v:0,h:k==='jkt'?1.95:1.45}}

/* paper plane, nose along +z */
const plane=new T.Group();{const tri=(pts,mat)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));b.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p[0],p[2]]),2));b.computeVertexNormals();const m=new T.Mesh(b,mats[mat]);m.castShadow=true;plane.add(m)};
 const n=[0,0,1.35],a=[-.82,.16,-.95],b=[.82,.16,-.95],p=[-.13,.1,-.8],q=[.13,.1,-.8],k=[0,-.34,-.72];tri([n,a,p],'white');tri([n,q,b],'white');tri([n,p,k],'pink');tri([n,k,q],'red')}
plane.rotation.order='YXZ';scene.add(plane);

/* route legs and dashes */
const V=(k,h)=>{const o=spots[k].o.position;return new T.Vector3(o.x,h,o.z)};
const seq=['stg','sal','jkt','bal','jkt','jkt','yog','jkt','stg'],ALT=3;
const legs=seq.slice(0,-1).map((k,i)=>{const a=V(k,ALT),b=V(seq[i+1],ALT);if(k===seq[i+1]){return t=>new T.Vector3(a.x+Math.sin(t*6.283)*3.1,ALT+Math.sin(t*3.1416)*1.2,a.z-(1-Math.cos(t*6.283))*2.1)}
 const d=b.clone().sub(a),L=d.length(),n=new T.Vector3(-d.z,0,d.x).normalize().multiplyScalar(L*[.1,.2,.17,.17,0,.2,-.16,.12][i]*(i===3?-1.35:1));const m1=a.clone().addScaledVector(d,.28).add(n),m2=a.clone().addScaledVector(d,.72).add(n);m1.y=m2.y=ALT+L*.085;const c=new T.CubicBezierCurve3(a,m1,m2,b);return t=>c.getPoint(t)});
const dashM=[],legEnd=[0];{const m=new T.Object3D(),prev=new T.Vector3();legs.forEach((f,i)=>{if(i===0||i===7){legEnd.push(dashM.length);return}let acc=0;prev.copy(f(0));for(let j=1;j<=400;j++){const p=f(j/400);acc+=p.distanceTo(prev);if(acc>.62){acc=0;m.position.copy(p);m.position.y-=.25;m.lookAt(m.position.clone().add(p.clone().sub(prev)));m.updateMatrix();dashM.push(m.matrix.clone())}prev.copy(p)}legEnd.push(dashM.length)})}
const dashes=new T.InstancedMesh(new T.BoxGeometry(.11,.035,.34),mats.red,dashM.length);dashM.forEach((m,i)=>dashes.setMatrixAt(i,m));dashes.castShadow=true;dashes.frustumCulled=false;scene.add(dashes);

/* clouds hung over the sea */
const puff=bumps=>{const xs=[],n=60,w=bumps.reduce((m,b)=>Math.max(m,Math.abs(b[0])+b[1]),0);for(let i=0;i<=n;i++){const x=-w+2*w*i/n;let y=0;for(const [c,r] of bumps)if(Math.abs(x-c)<r)y=Math.max(y,Math.sqrt(r*r-(x-c)**2));xs.push([x,y])}return[[-w,-.12],[w,-.12],...xs.reverse()]};
const clouds=[[-19,3.6,-9.5,1.05,.35],[17,4,-11,1.25,.28],[3,3.2,-13.5,.9,.22],[26,3,7,1.1,.3],[-24,2.8,8.5,1,.24]].map(([x,y,z,s,v],i)=>{const o=new T.Group();o.add(cut(puff([[-1.2,.75],[0,1.15],[1.25,.85],[2,.45]]),'white',.12),(()=>{const f=cut(puff([[-.9,.45],[.1,.7],[1,.5]]),'pink',.1,.3);f.position.x=-.5;f.position.y=-.1;return f})());o.position.set(x,y,z);o.scale.setScalar(s);scene.add(o);return{o,v,x,y,s,k:1}});

/* paper boats and ripples */
const boats=[[-9,2,-7.6,.5],[4,14,-9,.38],[-14,-4,-10.5,.45],[-6,10,6.4,.4]].map(([a,b,z,v],i)=>{const o=new T.Group();o.add(cut([[-.42,.24],[-.26,0],[.26,0],[.42,.24]],'white',.16),cut([[-.2,.24],[.2,.24],[0,.66]],i%2?'pink':'red',.1,.03));o.scale.setScalar(1.25);scene.add(o);return{o,a,b,z,v,i}});
const rip=[];{const seed=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(77);while(rip.length<170){const x=(seed()-.5)*84,z=-24+seed()*42;if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>MAP_SEA(x+a,z+b)))continue;rip.push([x,z,seed()*6.28,.6+seed()*.8])}}
function MAP_SEA(x,z){return seaRings.some(p=>inside(p[0],x,z))}
const ripMat=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false});
const arcGeo=new T.RingGeometry(.46,.53,14,1,Math.PI*.22,Math.PI*.56);arcGeo.translate(0,-.45,0);arcGeo.rotateX(up);
const ripples=new T.InstancedMesh(arcGeo,ripMat,rip.length);ripples.frustumCulled=false;scene.add(ripples);

/* smoke over Merapi and Semeru */
const smoke=[[110.446,-7.541],[112.92,-8.11]].flatMap(([a,b],k)=>[0,1,2,3].map(i=>{const m=new T.Mesh(new T.CylinderGeometry(.17,.17,.05,20),mats.white);m.rotation.x=Math.PI/2;m.castShadow=true;scene.add(m);return{m,x:X(a),z:Z(b),y:ground(X(a),Z(b)),f:i/4+k*.13}}));

function dress(){const dark=getComputedStyle(document.documentElement).colorScheme==='dark'||(getComputedStyle(document.documentElement).colorScheme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const p=dark?night:day;
  layers.forEach(l=>l.m.material.color.set(p[l.kind][l.i]));for(const k in mats){mats[k].color.set(p[k]);mats[k].emissive.set(p[k]);mats[k].emissiveIntensity=k==='white'?.3:.2}floor.material.color.set(p.shade);floor.material.opacity=p.sa;hemi.color.set(p.hc);hemi.groundColor.set(p.hg);hemi.intensity=p.h;sun.intensity=p.s;ripMat.opacity=dark?.22:.42;dirty=true}
let dirty=true;dress();new MutationObserver(dress).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',dress);

/* layout */
let calmBox=null,W=1,H=1,anchors=[],letters=[],dpr=1,tall=false;
function measure(){W=stage.clientWidth;H=stage.clientHeight;tall=W<=860;dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(W*H)))*quality;gl.setPixelRatio(dpr);gl.setSize(W,H,false);cam.aspect=W/H;
  const top0=flight.getBoundingClientRect().top+scrollY;anchors=[0,...lis.map(li=>{const r=li.firstElementChild.getBoundingClientRect();return Math.max(1,r.top+scrollY-top0+r.height/2-H*(tall?.7:.5))})];
  {const r=$('.intro').getBoundingClientRect();calmBox={l:r.left-110,r:r.right+110,t:r.top+scrollY-top0-20,b:r.bottom+scrollY-top0+70}}
  letters=[...document.querySelectorAll('h1 i')].map(el=>{const t=el.style.transform;el.style.transform='none';const r=el.getBoundingClientRect();el.style.transform=t;return{el,x:r.left+r.width/2,y:r.top+scrollY-top0+r.height/2,a:0,v:0}});dirty=true}
let quality=1;new ResizeObserver(measure).observe(stage);document.fonts?.ready.then(measure);

const progress=()=>{const y=scrollY-(flight.offsetTop||0);let i=0;while(i<anchors.length-2&&y>=anchors[i+1])i++;return i+clamp((y-anchors[i])/(anchors[i+1]-anchors[i]))};
const shot=i=>{const s=stops[i],v=tall?(s.tall||{...s.view,w:s.view.w*.62}):s.view;return{x:X(v.t[0]),z:Z(v.t[1]),w:v.w,az:v.az,el:v.el,sx:v.sx??(tall?0:.17),sy:v.sy??(tall?-.2:.04)}};

const pointer={x:0,y:0,on:-9,px:0,py:0};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;pointer.x=e.clientX/innerWidth*2-1;pointer.y=e.clientY/innerHeight*2-1;pointer.on=performance.now()/1000},{passive:true});

const pos=new T.Vector3(-26,6,4),aim=new T.Vector3(),vel=new T.Vector3(),old=pos.clone(),look=new T.Vector3(),tmp=new T.Vector3(),ray=new T.Raycaster(),sky=new T.Plane(new T.Vector3(0,1,0),-4),hit=new T.Vector3(),M=new T.Object3D(),q0=new T.Quaternion();
let p=0,yaw=1.4,pitch=0,roll=0,t0=null,lastT=0,slow=0,frames=0,steer=0,born=0;
const back=t=>{const c=1.9,u=t-1;return 1+(c+1)*u*u*u+c*u*u};

function frame(now){
  const t=now/1000;if(t0===null){t0=t;lastT=t;p=calm?Math.round(progress()):progress()}
  const dt=clamp(t-lastT,.001,.05);if(frames>12&&t-lastT>.034)slow++;frames++;lastT=t;
  if(frames===90){if(slow>45&&quality>.6){quality*=.72;sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;measure()}frames=13;slow=0}
  const age=calm?99:t-t0,want=progress();p=calm?Math.round(want):mix(p,want,1-Math.exp(-dt*7));
  const i=Math.min(stops.length-2,Math.floor(p)),f=p-i,e=smooth(.14,.86,f),move=1-Math.abs(e*2-1);

  /* paper layers pop up on load */
  let y=seaY;layers.forEach((l,k)=>{const g=age>4?1:back(clamp((age-.15-k*.13)/.75));l.m.visible=g>.02;l.m.scale.z=Math.max(.001,l.h*g);l.m.position.y=y;y+=l.h*g});

  /* camera */
  const a=shot(i),b=shot(i+1),bump=Math.hypot(a.x-b.x,a.z-b.z)*.34*Math.sin(Math.PI*e)*(i===0||i===7?0:1);
  const w=mix(a.w,b.w,e)+bump,tan=Math.tan(cam.fov*Math.PI/360),dist=Math.max(w/(2*tan*cam.aspect),w*.36/(2*tan))*(1+(1-smooth(0,2.6,age))*.22);
  pointer.px=mix(pointer.px,calm?0:pointer.x,1-Math.exp(-dt*3));pointer.py=mix(pointer.py,calm?0:pointer.y,1-Math.exp(-dt*3));
  const az=(mix(a.az,b.az,e)+pointer.px*3.2)*Math.PI/180,el=(mix(a.el,b.el,e)-pointer.py*2)*Math.PI/180;
  look.set(mix(a.x,b.x,e),.4,mix(a.z,b.z,e));cam.position.set(look.x+dist*Math.sin(az)*Math.cos(el),look.y+dist*Math.sin(el),look.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(look);
  cam.setViewOffset(W,H,-mix(a.sx,b.sx,e)*W,-mix(a.sy,b.sy,e)*H,W,H);cam.updateMatrixWorld();

  /* where the plane wants to be */
  const hero=1-smooth(.05,.6,p),time=calm?2.1:t-t0;
  const o=time*.42+3.5,orbit=tmp.set(Math.cos(o)*(tall?9:17),4.6+Math.sin(o*2)*.9,-6+Math.sin(o)*(tall?9:7.5));
  if(hero>0&&!calm){const fresh=t-pointer.on<2.6&&pointer.on>0&&i===0?1:0;steer=mix(steer,fresh,1-Math.exp(-dt*2.5));if(steer>.01){ray.setFromCamera({x:pointer.x,y:-pointer.y},cam);if(ray.ray.intersectPlane(sky,hit)){hit.x=clamp(hit.x,-26,26);hit.z=clamp(hit.z,-20,9);hit.x+=Math.cos(t*2.1)*1.5;hit.z+=Math.sin(t*2.1)*1.2;orbit.lerp(hit,steer)}}}
  aim.copy(i===0?legs[0](e):legs[i](e));const circ=(1-move)*(calm?0:1)*(i===0&&e<.5?0:1);aim.x+=Math.cos(time*1.25)*1.25*circ;aim.z+=Math.sin(time*1.25)*1.05*circ;aim.y+=Math.sin(time*1.7)*.14;
  aim.lerp(orbit,hero);if(p>7){const k=smooth(7.2,8,p);aim.lerp(tmp.set(Math.cos(time*.35)*15,6,-3+Math.sin(time*.35)*7),k)}
  if(calm)pos.copy(aim);else pos.lerp(aim,1-Math.exp(-dt*mix(6.5,2.3,hero)));
  vel.lerp(tmp.copy(pos).sub(old).divideScalar(dt),1-Math.exp(-dt*9));old.copy(pos);
  const sp=Math.hypot(vel.x,vel.z);if(sp>.25){let d=Math.atan2(vel.x,vel.z)-yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const s=d*(1-Math.exp(-dt*6));yaw+=s;roll=mix(roll,clamp(-s/dt*.42,-.95,.95),1-Math.exp(-dt*5));pitch=mix(pitch,clamp(-Math.atan2(vel.y,sp),-.6,.6),1-Math.exp(-dt*5))}
  plane.position.copy(pos);plane.rotation.set(pitch-.06,yaw,roll+Math.sin(time*2.3)*.05);plane.scale.setScalar(clamp(dist*.024,.5,tall?1.4:1.9)*(tall?1.05:1));

  dashes.count=i===0?0:Math.round(mix(legEnd[i],legEnd[Math.min(i+1,legEnd.length-1)],e));

  /* landmarks and tags */
  const act=p<.5?'stg':stops[Math.min(8,Math.round(p))].city,wide=smooth(20,40,w);
  for(const k in spots){const s=spots[k],popped=age>1.5||calm?1:0,goal=popped*(mix(k===act?1.3:.72,k===act?1.7:1.35,wide));if(calm)s.s=goal;else{s.v+=((goal-s.s)*90-s.v*9)*dt;s.s+=s.v*dt}
    s.o.scale.setScalar(Math.max(.001,s.s));s.o.rotation.y=az;s.o.rotation.x=calm?0:clamp((1-s.s/Math.max(goal,.01))*1.4,-.3,1.4);
    tmp.copy(s.o.position);tmp.y+=s.h*s.s;tmp.project(cam);const x=(tmp.x*.5+.5)*W,yy=(-tmp.y*.5+.5)*H,dim=w>21&&(k==='sal'||k==='yog')&&tall?0:1;
    const low=wide>.35&&k==='yog';let ty=yy,shift='-50%,-115%';if(low){tmp.copy(s.o.position).project(cam);ty=(-tmp.y*.5+.5)*H+6;shift='-50%,0'}else if(wide>.35&&k==='sal'){shift='18%,-40%';tmp.copy(s.o.position);tmp.y+=.7*s.s;tmp.project(cam);ty=(-tmp.y*.5+.5)*H}
    s.el.style.transform=`translate(${x.toFixed(1)}px,${ty.toFixed(1)}px) translate(${shift})`;s.el.style.opacity=popped*dim*(x>34&&x<W-34&&ty>70?1:0);s.el.classList.toggle('on',k===act)}

  clouds.forEach((c,k)=>{const x=((c.x+time*c.v+40)%80+80)%80-40;c.o.position.x=x;c.o.position.y=c.y+Math.sin(time*.6+k)*.16;c.o.visible=c.o.position.distanceTo(cam.position)>13&&!(tall&&hero>.05);
    /* clouds fold away behind the intro text */
    tmp.copy(c.o.position).project(cam);const sx=(tmp.x*.5+.5)*W,sy=(-tmp.y*.5+.5)*H+scrollY,hid=hero>.05&&sx>calmBox.l&&sx<calmBox.r&&sy>calmBox.t&&sy<calmBox.b;c.k=mix(c.k,hid?0:1,1-Math.exp(-dt*4));c.o.scale.setScalar(Math.max(.001,c.s*c.k))});
  boats.forEach(b=>{b.o.visible=!(tall&&hero>.05&&b.z<0);const u=(time*b.v/(b.b-b.a)*1.6+b.i*.37)%2,k=u>1?2-u:u;b.o.position.set(mix(b.a,b.b,k),seaY+.02+Math.sin(time*1.8+b.i)*.05,b.z);b.o.rotation.set(0,(u>1?Math.PI:0)+az*.75,Math.sin(time*1.6+b.i*2)*.09)});
  rip.forEach(([x,z,ph,s],k)=>{const u=(time*.16+ph)%1;M.position.set(x+u*1.2,seaY+.02,z);M.scale.setScalar(s*Math.sin(u*Math.PI)+.001);M.updateMatrix();ripples.setMatrixAt(k,M.matrix)});ripples.instanceMatrix.needsUpdate=true;
  smoke.forEach(s=>{const u=(time*.13+s.f)%1;s.m.position.set(s.x+u*u*1.5,s.y+.1+u*2,s.z);s.m.scale.setScalar(age>2.4?Math.sin(Math.min(1,u*1.15)*Math.PI)*(.55+u*.7)+.001:.001)});

  /* sunlight follows the view so shadows stay crisp */
  const R=clamp(dist*.62,8,46),sc=sun.shadow.camera;sun.target.position.copy(look);sun.position.copy(look).addScaledVector(sunDir,60);sc.left=sc.bottom=-R;sc.right=sc.top=R;sc.near=10;sc.far=120;sc.updateProjectionMatrix();

  /* wind from the plane moves the letters of the name */
  if(!calm&&scrollY<H&&age>2){tmp.copy(pos).project(cam);const px=(tmp.x*.5+.5)*W,py=(-tmp.y*.5+.5)*H+scrollY-0,dir=clamp((vel.x)*.12,-1,1),reach=Math.min(230,W*.24);
    for(const l of letters){const dx=l.x-px,dy=l.y-py,d=Math.hypot(dx,dy),force=d<reach?(1-d/reach)**2:0;l.v+=(force*dir*620-l.a*120-l.v*8)*dt;l.a+=l.v*dt;if(Math.abs(l.a)>.02||Math.abs(l.v)>.02)l.el.style.transform=`rotate(${(l.a*2.6).toFixed(2)}deg) translateY(${(-Math.abs(l.a)*1.4).toFixed(2)}%)`;else if(l.el.style.transform)l.el.style.transform=''}}

  log.classList.toggle('show',p>.55&&p<7.6);logLi.forEach((el,k)=>el.classList.toggle('on',Math.round(p)===k+1));
  if(!calm)lis.forEach((li,k)=>{const d=p-(k+1),c=li.firstElementChild;c.style.transform=d<0?`rotate(${clamp(-d*9,0,7)}deg)`:`rotate(${clamp(-d*6,-5,0)}deg)`});
  gl.render(scene,cam);
}
let on=false,seen=true;const loop=n=>{if(!on)return;frame(n);requestAnimationFrame(loop)};
const go=()=>{const v=seen&&!document.hidden;if(v&&!on){on=true;lastT=performance.now()/1000;requestAnimationFrame(loop)}else if(!v)on=false};
new IntersectionObserver(es=>{seen=es[0].isIntersecting;go()}).observe(flight);document.addEventListener('visibilitychange',go);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();on=false;flat()});
measure();go();setTimeout(measure,2400);
}
const seaRings=MAP.sea[1].map(p=>p.map(ring));
try{if(!window.THREE)throw 0;build()}catch(err){console.warn('3D map unavailable, using the flat map.',err);flat()}
}
