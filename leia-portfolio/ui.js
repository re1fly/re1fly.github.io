/* Navigation, Leia's talking box, copy and print. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

const links=$$('.nav a'),spots=links.map(a=>$(a.getAttribute('href')));let queued=false;
const mark=()=>{queued=false;let on=0;spots.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)on=i});if(scrollY>=document.documentElement.scrollHeight-innerHeight-4)on=links.length-1;links.forEach((a,i)=>a.classList.toggle('on',i===on))};
const later=()=>{if(!queued){queued=true;requestAnimationFrame(mark)}};addEventListener('scroll',later,{passive:true});addEventListener('resize',later);mark();

/* Leia speaks one line at a time. Click the box to finish a line early. */
{const me=$('#me').getContext('2d'),say=$$('.lines p'),more=$('#more'),key={};let at=0,busy=false,skip=false;const face=(b,open)=>{me.clearRect(0,0,26,27);me.drawImage(b?Art.blink:Art.face,0,0);if(open){me.fillStyle=P.dcoral;me.fillRect(11,18,5,2)}};face();
 const type=async p=>{busy=true;skip=false;say.forEach(q=>q.style.display=q===p?'block':'none');if(!calm){const nodes=[];const w=document.createTreeWalker(p,4);while(w.nextNode())nodes.push([w.currentNode,w.currentNode.data]);nodes.forEach(n=>n[0].data='');p.setAttribute('aria-label',nodes.map(n=>n[1]).join(''));let k=0;for(const [n,t] of nodes)for(let i=1;i<=t.length;i++){n.data=t.slice(0,i);if(!skip){face(false,k++%6<3);await new Promise(r=>setTimeout(r,26))}}}face();busy=false;more.textContent=at===say.length-1?'Start':'Next'};
 more.hidden=false;const next=()=>{if(busy){skip=true;return}if(at===say.length-1){$('#experience').scrollIntoView();at=-1}at++;type(say[at])};more.addEventListener('click',e=>{e.stopPropagation();next()});$('#talk').addEventListener('click',()=>{skip=true});
 setTimeout(()=>type(say[0]),calm?0:900);if(!calm)setInterval(()=>{if(!busy){face(true);setTimeout(()=>busy||face(),130)}},3400)}

async function copy(btn,text){const was=btn.dataset.t||(btn.dataset.t=btn.textContent);let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch{const a=document.createElement('textarea');a.value=text;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}btn.textContent=ok?'Copied':'Please select the text';setTimeout(()=>btn.textContent=was,2200)}
$('#copymail').addEventListener('click',e=>copy(e.currentTarget,'leiapatapornb@gmail.com'));$('#copycv').addEventListener('click',e=>copy(e.currentTarget,$('#sheet').innerText.replace(/\n{3,}/g,'\n\n').trim()));
if(self===top){const p=$('#printcv');p.hidden=false;p.addEventListener('click',()=>window.print())}
}
