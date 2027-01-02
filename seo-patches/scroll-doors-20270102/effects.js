(()=>{"use strict";
const main=document.querySelector('.st-home'),hero=main?.querySelector('#studio-home'),stage=hero?.querySelector('.st-stage'),header=document.querySelector('header.wa-sh');
if(!hero||!stage||!header||hero.querySelector('.wf-scroll-doors'))return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:760px)');
const clamp=v=>Math.max(0,Math.min(1,v));const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const doors=document.createElement('div');doors.className='wf-scroll-doors';doors.setAttribute('aria-hidden','true');doors.inert=true;
for(const side of ['left','right']){const e=document.createElement('div');e.className='wf-scroll-door wf-'+side;doors.append(e)}hero.append(doors);
const modes=['rotate-x','burn-left','rotate-y','rotate-z','burn-right','rotate-x','burn-left','rotate-y','rotate-z','burn-right','rotate-x'];
const sections=[...main.querySelectorAll(':scope>section:not(#studio-home):not(#services)')].map((s,i)=>{
const title=s.querySelector('.wc-title')||s.querySelector('.w-wrap>h2')||s.querySelector('h2');if(!title)return null;
s.dataset.wfScrollSection=modes[i%modes.length];title.classList.add('wf-scroll-title');const a=document.createElement('div');a.className='wf-scroll-accent';a.setAttribute('aria-hidden','true');a.inert=true;s.append(a);return {s,mode:s.dataset.wfScrollSection}}).filter(Boolean);
let frame=0;const set=(el,k,v)=>{const q=String(v);if(el.style.getPropertyValue(k)!==q)el.style.setProperty(k,q)};
function paint(){frame=0;const bar=header.getBoundingClientRect().bottom,h=hero.getBoundingClientRect(),vh=innerHeight,mobile=small.matches;
const disabled=reduced.matches||document.body.classList.contains('motion-paused');const heroDisabled=disabled||hero.matches(':focus-within');
// A physical scroll distance, never a wheel/touch intercept. Door swing and page lift are reversible.
const p=heroDisabled||h.bottom<=bar||h.top>vh?0:clamp((bar-h.top)/Math.max(1,Math.min(h.height*(mobile?.83:.88),vh*(mobile?.67:.78))));
const open=smooth((p-.025)/.38),alpha=heroDisabled?0:smooth((p-.012)/.07)*(1-smooth((p-.31)/.17))*(mobile?.58:.72);
const tilt=smooth((p-.16)/.77);const lift=-(mobile?54:Math.min(135,vh*.19))*tilt;
hero.classList.toggle('wf-door-active',alpha>.008);set(hero,'--wf-door-opacity',alpha.toFixed(3));set(hero,'--wf-door-angle',((mobile?66:86)*open).toFixed(2)+'deg');set(hero,'--wf-door-drift',((mobile?10:22)*open).toFixed(2)+'px');set(hero,'--wf-hero-lift',lift.toFixed(2)+'px');set(hero,'--wf-hero-tilt',(-(mobile?24:47)*tilt).toFixed(2)+'deg');set(hero,'--wf-hero-scale',(1-(mobile?.06:.11)*tilt).toFixed(3));
// Compute all rectangles before applying transforms; content is not sticky and never overlaps the next section.
const values=sections.map(({s,mode})=>{const r=s.getBoundingClientRect(),focused=s.matches(':focus-within');const inView=!disabled&&!focused&&r.top<vh&&r.bottom>bar;const e=inView?smooth((vh-r.top)/Math.max(1,vh*.58)):1;return {s,mode,e,inView}});
for(const {s,mode,e,inView} of values){const q=inView?1-e:0,sign=mode.endsWith('y')?-1:1,max=mobile?6:14,glow=inView?Math.sin(Math.PI*e)*.85:0;
set(s,'--wf-sec-lift',((mobile?8:20)*q).toFixed(2)+'px');set(s,'--wf-sec-rx',(mode==='rotate-x'?max*q:0).toFixed(2)+'deg');set(s,'--wf-sec-ry',(mode==='rotate-y'?sign*max*q:0).toFixed(2)+'deg');set(s,'--wf-sec-rz',(mode==='rotate-z'?(mobile?2:4)*q:0).toFixed(2)+'deg');set(s,'--wf-glint',(100*e).toFixed(2)+'%');set(s,'--wf-glow',glow.toFixed(3));}
}
const request=()=>{if(!frame)frame=requestAnimationFrame(paint)};
addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});reduced.addEventListener?.('change',request);small.addEventListener?.('change',request);main.addEventListener('focusin',request);main.addEventListener('focusout',request);new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});request();
})();
