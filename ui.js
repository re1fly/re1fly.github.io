/* Navigation, the draggable lines, the ship map, copy and print. No 3D in here. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* Navigation */
const links=$$('.nav a'),spots=links.map(a=>$(a.getAttribute('href')));let queued=false;
const mark=()=>{queued=false;let on=0;spots.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)on=i});if(scrollY>=document.documentElement.scrollHeight-innerHeight-4)on=links.length-1;links.forEach((a,i)=>a.classList.toggle('on',i===on))};
const later=()=>{if(!queued){queued=true;requestAnimationFrame(mark)}};addEventListener('scroll',later,{passive:true});addEventListener('resize',later);mark();

/* A line between two views. Drag anywhere in the picture, or use the arrow keys. */
const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function divide(el){const grip=$('.grip',el);let x=50,touched=false,run=0;
  const set=v=>{x=clamp(v,4,96);el.style.setProperty('--x',x.toFixed(2)+'%');grip.setAttribute('aria-valuenow',Math.round(x));grip.setAttribute('aria-valuetext',`${Math.round(x)}% business, ${100-Math.round(x)}% technical`);el.dispatchEvent(new CustomEvent('divide',{detail:x/100}))};
  const at=e=>{const r=el.getBoundingClientRect();return(e.clientX-r.left)/r.width*100};
  el.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button'))return;touched=true;run++;el.classList.add('drag');el.setPointerCapture(e.pointerId);if(e.target.closest('.grip')||e.pointerType!=='touch')set(at(e))});
  el.addEventListener('pointermove',e=>{if(el.classList.contains('drag'))set(at(e))});
  for(const n of['pointerup','pointercancel'])el.addEventListener(n,()=>el.classList.remove('drag'));
  grip.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5,Home:-100,End:100}[e.key];if(d){e.preventDefault();touched=true;run++;set(x+d)}});
  /* show once how it moves, then leave it alone */
  const tour=steps=>{if(calm||touched)return;const me=++run;let i=0,from=steps[0][0],t0=null;set(from);const go=now=>{if(me!==run)return;t0??=now;const [to,ms]=steps[i],k=Math.min(1,(now-t0)/ms);set(from+(to-from)*ease(k));if(k===1){from=to;t0=now;if(++i>=steps.length)return}requestAnimationFrame(go)};requestAnimationFrame(go)};
  set(50);return{tour,set}}
const hero=divide($('#top'));hero.tour([[96,1100],[50,1500],[50,2600],[74,1700],[26,2400],[50,1700]]);
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);e.target.tour()}}),{threshold:.5});
$$('.pic').forEach(p=>{const d=divide(p);p.tour=()=>d.tour([[92,300],[24,1500],[50,1000]]);if(!calm)seen.observe(p)});

/* The two sides of each job slide in and meet in the middle */
if(!calm){const meet=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;meet.unobserve(e.target);const o={duration:750,easing:'cubic-bezier(.2,.85,.25,1)'};$('.b',e.target).animate([{transform:'translateX(-70px)'},{transform:'none'}],o);$('.t',e.target).animate([{transform:'translateX(70px)'},{transform:'none'}],o)}),{rootMargin:'0px 0px -8% 0px'});$$('.jobsides article,#skills').forEach(r=>meet.observe(r))}

/* Ship tracker: one coastline, drawn twice */
{const S=57,px=l=>(l-105.1)*S,py=l=>(-3.72-l)*S,[bs,ts]=$$('#p-ship svg').filter(s=>!s.closest('.grip'));
 const land=l=>MAP.land[l].flat().map(r=>{let x=0,y=0,s='';for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];s+=(i?'L':'M')+px(110+x/1000).toFixed(1)+' '+py(-7+y/1000).toFixed(1)}return s+'Z'}).join('');
 const coast=land(0),lane='M107 132C190 60 330 70 434 184',port=[[107,132,'Jakarta'],[434,184,'Surabaya']];
 bs.innerHTML=`<path d="${coast}" fill="#fff"/><path d="${lane}" fill="none" stroke="#0b2a36" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>${port.map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="7" fill="#0b2a36"/><text x="${n==='Jakarta'?x+24:x}" y="${y+30}" text-anchor="middle" font-size="19" font-weight="800" fill="#0b2a36">${n}</text>`).join('')}<g class="ship"><path d="M-20-2h40l-7 13h-26zM-9-14H7v10H-9z" fill="#ff5a45"/></g><text x="80" y="40" font-size="19" font-weight="700" fill="#0b2a36">Arrives in<tspan class="eta" x="80" dy="28" font-size="27" font-weight="900"></tspan></text>`;
 let grid='';for(let l=106;l<115;l++)grid+=`M${px(l)} 0V340`;for(let l=-4;l>-10;l--)grid+=`M0 ${py(l)}H560`;
 ts.innerHTML=`<path d="${grid}" stroke="#2b6479" stroke-width="1"/><path d="${coast}" fill="#0b4358" stroke="#cfe6ee" stroke-width="1.6"/><path d="${lane}" fill="none" stroke="#ffd23e" stroke-width="2"/>${port.map(([x,y])=>`<path d="M${x-7} ${y-7}h14v14h-14z" fill="#0b4358" stroke="#cfe6ee" stroke-width="2"/>`).join('')}<g class="ship"><circle r="15" fill="none" stroke="#ffd23e" stroke-width="2"/><circle r="5" fill="#ffd23e"/></g><g font-family="var(--m)" font-size="17" text-anchor="end" fill="#fff"><text x="480" y="40">socket: position</text><text x="480" y="66" class="pos" fill="#ffd23e"></text></g>`;
 const line=$$('path',bs)[1],L=line.getTotalLength(),ships=$$('#p-ship .ship'),eta=$('.eta',bs),pos=$('.pos',ts);
 const sail=t=>{const k=t%1,p=line.getPointAtLength(L*k);ships.forEach(s=>s.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`));const min=Math.round((1-k)*1500);eta.textContent=min>=60?`${Math.floor(min/60)} h ${min%60} min`:`${min} min`;pos.textContent=`${(-3.72-p.y/S).toFixed(3)}, ${(105.1+p.x/S).toFixed(3)}`};
 sail(.42);let on=false;const go=n=>{if(!on)return;sail(.42+n/42000);requestAnimationFrame(go)};if(!calm)new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;requestAnimationFrame(go)}else on=v}).observe($('#p-ship'))}

/* Copy and print */
async function copy(btn,text){const was=btn.dataset.t||(btn.dataset.t=btn.textContent);let ok=false;
  try{await navigator.clipboard.writeText(text);ok=true}catch{const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}
  btn.textContent=ok?'Copied':'Copy blocked, please select the text';setTimeout(()=>btn.textContent=was,2200)}
$('#copymail').addEventListener('click',e=>copy(e.currentTarget,'reflyfa@gmail.com'));
$('#copycv').addEventListener('click',e=>copy(e.currentTarget,$('#sheet').innerText.replace(/\n{3,}/g,'\n\n').trim()));
if(self===top){const p=$('#printcv');p.hidden=false;p.addEventListener('click',()=>window.print())}
}
