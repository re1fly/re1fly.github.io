/* Page behaviour that needs no 3D: navigation, project scenes, skills chart, copy buttons. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* Headline: one span per letter, so the scene can blow them about */
$$('h1>span').forEach(w=>{w.innerHTML=[...w.textContent].map(c=>`<i aria-hidden="true">${c}</i>`).join('')});
if(!calm)$$('h1 i').forEach((l,i)=>l.animate([{transform:'rotateX(-95deg) translateY(12%)'},{transform:'rotateX(16deg)',offset:.62},{transform:'none'}],{duration:900,delay:120+i*38,easing:'cubic-bezier(.25,.9,.35,1)',fill:'backwards'}));

/* Navigation: progress plane and current section */
const links=$$('.nav a'),spots=links.map(a=>$(a.getAttribute('href')));
const lp=$('#lp'),dart=$('#dart'),foot=$('#contact'),len=lp.getTotalLength();
let queued=false;
function onScroll(){queued=false;
  const y=scrollY,vh=innerHeight,max=document.documentElement.scrollHeight-vh;
  $('.nav nav').style.setProperty('--p',clamp(y/max,0,1).toFixed(4));
  let on=0;spots.forEach((s,i)=>{if(s.getBoundingClientRect().top<vh*.45)on=i});if(y>=max-4)on=links.length-1;
  links.forEach((a,i)=>a.classList.toggle('on',i===on));
  const r=foot.getBoundingClientRect(),t=calm?.52:clamp((vh-r.top)/Math.min(r.height,vh)*.86,0,.9);
  const a=lp.getPointAtLength(t*len),b=lp.getPointAtLength(Math.min(len,t*len+3));
  dart.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3}) scale(.95)`);
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);onScroll();

/* Skills: [name, kind, employers by column] */
const jobs=[['2019','UKSW'],['2020','Kotak Inovasi'],['2021','GlobalXtreme'],['2022','INDOESPORTS'],['2022–23','EDI Indonesia'],['2023–24','ACC'],['2025–','Indodana']];
const skills=[['Networking (taught)',0,[0]],['Laravel and PHP',0,[1,2]],['React',0,[2,3,4]],['Next.js',0,[2,4,5]],['Linux, Apache, Nginx',0,[2]],['C and Arduino',0,[2]],['SEO and WordPress',0,[3]],['Python',0,[5]],['Java Spring Boot',0,[5]],['ArgoCD, SonarQube, Jenkins',0,[5]],
 ['Requirements gathering',1,[4,5,6]],['Testing and bug tracking',1,[2,5,6]],['Specifications and PRDs',1,[5,6]],['Timelines and delivery',1,[5,6]],['R&amp;D',1,[5,6]],['AI chatbot, omnichannel',1,[5]],['Host-to-host integrations',1,[6]],['Funnel and transaction monitoring',1,[6]]];
const runs=a=>a.reduce((o,c)=>{const l=o[o.length-1];if(l&&l[1]===c-1)l[1]=c;else o.push([c,c]);return o},[]);
$('#grid').innerHTML=`<div class="row top"><b></b><div class="track">${jobs.map(([y,n])=>`<span><span class="nm">${n}</span><em>${y}</em></span>`).join('')}</div></div>`+
 skills.map(([n,k,c])=>`<div class="row"><div><b>${n}</b><small>${c.map(i=>jobs[i][1]).join(', ')}</small></div><div class="track">${runs(c).map(([a,b])=>`<i class="${k?'p':''}" style="grid-column:${a+1}/${b+2}"></i>`).join('')}</div></div>`).join('');

/* Entrances: everything is visible without them */
if(!calm&&'IntersectionObserver'in window){
  const enter=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;enter.unobserve(e.target);const el=e.target;
    if(el.matches('.track i'))el.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:800,delay:[...el.parentNode.children].indexOf(el)*140,easing:'cubic-bezier(.2,1.25,.4,1)',fill:'backwards'});
    else if(el.matches('.works article'))el.animate([{transform:'perspective(1200px) translateY(70px) rotateX(-22deg)'},{transform:'none'}],{duration:850,easing:'cubic-bezier(.2,1.2,.4,1)'});
    else el.animate([{transform:'translateY(46px)'},{transform:'none'}],{duration:750,easing:'cubic-bezier(.2,1.2,.4,1)'});
  }),{rootMargin:'0px 0px -4% 0px'});
  $$('.track i,.works article,.head,.more li,.sheet,.mail').forEach(e=>enter.observe(e));
}

/* Run each paper scene only while it is on screen */
const live=new Set();
const see=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('run',e.isIntersecting);e.isIntersecting?live.add(e.target):live.delete(e.target);if(live.size)wake()}),{threshold:.12});
$$('[data-live]').forEach(f=>see.observe(f));

/* Checkout: one envelope travels phone, Indodana, bank and back */
const wires=['w1','w2','w3','w4'].map(i=>$('#'+i)),wl=wires.map(w=>w.getTotalLength()),pk=$('#pk');
function packet(t){const s=(t%6)/6;const u=clamp((s-.09)/.7,0,.9999)*4,i=u|0,f=u-i,e=f*f*(3-2*f);const p=wires[i].getPointAtLength(e*wl[i]);
  pk.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.sin(f*6.28)*14}) scale(${s<.09||s>.79?0:1})`)}

/* Ship tracker on the real Java Sea coastline */
const shipFig=$('#ships'),ssvg=$('svg',shipFig),PX=66,LON=105.9,LAT=-3.8,sx=l=>(l-LON)*PX,sy=l=>(LAT-l)*PX;
const ringPath=a=>{let x=0,y=0,d='';for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];d+=(i?'L':'M')+sx(110+x/1000).toFixed(1)+' '+sy(-7+y/1000).toFixed(1)}return d+'z'};
const lay=l=>MAP.land[l].flat().map(ringPath).join('');
const lanes=[[[106.9,-5.95],[107.9,-5.35],[109.3,-5.7],[110.4,-6.75]],[[112.7,-6.6],[111.6,-5.6],[110,-5],[108,-4.6]],[[110.4,-6.75],[110.9,-5.5],[112.2,-5],[113.2,-4.6]]];
const boat='<path d="M-19-4h38L11 9h-22z" fill="#fff"/><path d="M-10-4 0-23 10-4z" fill="#ffd2c6"/><path d="M0-23 10-4H0z" fill="#ff8d78"/>';
ssvg.innerHTML=`<path d="${lay(0)}" transform="translate(6 9)" fill="#0e1f8a" opacity=".5"/><path d="${lay(0)}" fill="#fff"/><path d="${lay(2)}" fill="#ffd2c6"/><path d="${lay(4)}" fill="#ff8d78"/><path d="${lay(6)}" fill="#e02d14"/>`+
 lanes.map((l,i)=>`<path class="ln" d="M${l.map(([a,b],j)=>(j===1?'C':'')+sx(a).toFixed(1)+' '+sy(b).toFixed(1)).join(' ')}" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`).join('')+
 lanes.map((l,i)=>`<g class="sh"><circle r="20" fill="none" stroke="#fff" stroke-width="2"/><g>${boat}</g><g><rect x="-62" y="-15" width="124" height="28" rx="3" fill="#0e1547"/><text y="5" text-anchor="middle" class="tx" font-size="14" fill="#fff"></text></g></g>`).join('');
const lns=$$('.ln',ssvg),lls=lns.map(l=>l.getTotalLength()),shs=$$('.sh',ssvg);
function ships(t){lns.forEach((l,i)=>{const raw=((t/ (34+i*7))+[.32,.42,.66][i])%2,back=raw>1,k=back?2-raw:raw;const p=l.getPointAtLength(k*lls[i]),q=l.getPointAtLength(clamp(k*lls[i]+(back?-2:2),0,lls[i]));const g=shs[i];
  g.setAttribute('transform',`translate(${p.x} ${p.y})`);g.children[1].setAttribute('transform',`scale(${q.x<p.x?-1:1} 1) rotate(${Math.sin(t*2+i)*6})`);
  const r=(t*.7+i*.33)%1;g.children[0].setAttribute('r',8+r*34);g.children[0].setAttribute('opacity',1-r);
  const side=clamp((330-p.x)/40,-1,1);g.children[2].setAttribute('transform',`translate(${(side*88).toFixed(1)} ${(-30-(1-Math.abs(side))*14).toFixed(1)})`);
  const lat=LAT-p.y/PX,lon=LON+p.x/PX;$('text',g).textContent=`${Math.abs(lat).toFixed(2)}°S ${lon.toFixed(2)}°E`})}

/* Temperature sensor: simulated, warms while the pointer is on it */
const tf=$('#temp'),deg=$('#deg'),line=$('#line'),area=$('#area'),tip=$('#tip');let hot=false,temp=27,last=0,buf=Array.from({length:69},(_,i)=>27+Math.sin(i*.31)*.5+Math.sin(i*.9)*.25);
tf.addEventListener('pointerenter',()=>hot=true);tf.addEventListener('pointerdown',()=>hot=true);for(const e of['pointerleave','pointerup','pointercancel'])tf.addEventListener(e,()=>hot=false);
function draw(o){const y=v=>300-clamp((v-24)/14,0,1)*142,p=buf.map((v,i)=>`${(304+(i-o)*5).toFixed(1)} ${y(v).toFixed(1)}`).slice(1);line.setAttribute('d','M'+p.join('L'));area.setAttribute('d',`M${p[0].split(' ')[0]} 312L${p.join('L')}L${p[p.length-1].split(' ')[0]} 312z`);const [a,b]=p[p.length-1].split(' ');tip.setAttribute('cx',a);tip.setAttribute('cy',b)}
function sensor(t){if(t-last>.11){last=t;temp+=((hot?36.4:27)-temp)*(hot?.05:.035)+(Math.random()-.5)*.28;buf.push(temp);buf.shift();deg.textContent=temp.toFixed(1)+' °C'}draw(clamp((t-last)/.11,0,1))}
packet(1.4);ships(0);draw(0);
let ticking=false;const run=[[$('#pk').closest('figure'),packet],[shipFig,ships],[tf,sensor]];
function tick(ms){const t=ms/1000;let any=false;for(const [f,fn] of run)if(live.has(f)){fn(t);any=true}ticking=any;if(any)requestAnimationFrame(tick)}
function wake(){if(!calm&&!ticking){ticking=true;requestAnimationFrame(tick)}}

/* Copy and print */
async function copy(btn,text){const was=btn.dataset.t||(btn.dataset.t=btn.textContent);let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}
  btn.textContent=ok?'Copied':'Copy blocked, please select the text';setTimeout(()=>btn.textContent=was,2200)}
$('#copymail').addEventListener('click',e=>copy(e.currentTarget,'reflyfa@gmail.com'));
$('#copycv').addEventListener('click',e=>copy(e.currentTarget,$('#sheet').innerText.replace(/\n{3,}/g,'\n\n').trim()));
/* Printing is blocked inside embedded viewers, so the button shows only on a normal website */
if(self===top){const p=$('#printcv');p.hidden=false;p.addEventListener('click',()=>print())}
}
