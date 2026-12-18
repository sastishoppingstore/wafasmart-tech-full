(()=>{
 const main=document.querySelector('.st-home');
 if(!main)return;
 const panels=[...main.children].filter(e=>e.tagName==='SECTION');
 const pause=document.querySelector('#st-pause'), footer=document.querySelector('footer [data-motion-toggle]'), body=document.body;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),rtl=document.documentElement.dir==='rtl';
 const header=document.querySelector('header.wa-sh');
 let enabled=false,frame=0,sizes=[],bar=0;
 function paint(){
  frame=0;body.classList.toggle("has-scrolled",scrollY>innerHeight*.72);if(!enabled)return;
  let y=main.getBoundingClientRect().top;
  const h=innerHeight;
  panels.forEach((panel,i)=>{
   const t=Math.min(1,Math.max(0,(y-bar-18)/(h-bar-18)));
   const f=t*t*(3-2*t),d=rtl?-1:1;
   let effect='';
   if(i&&f>0&&y<h+120){
    effect=[
     '', 'translateY('+32*f+'px) scale('+(1-.055*f)+')',
     'perspective(1150px) rotateX('+(f*8)+'deg) rotateZ('+(-3*f*d)+'deg) scale('+(1-.11*f)+')',
     'translate('+(-12*f*d)+'vw,'+55*f+'px) scale('+(1-.045*f)+')',
     'translateX('+13*f*d+'vw)',
     'perspective(1200px) rotateY('+10*f*d+'deg) scale('+(1-.08*f)+')',
     'translateY('+70*f+'px) scale('+(1-.115*f)+')',
     'translateX('+(-6*f*d)+'vw) skewY('+2*f*d+'deg)',
     'translate('+20*f*d+'vw,'+25*f+'px)',
     'perspective(1400px) rotateX('+(-7*f)+'deg) scale('+(1-.04*f)+')',
     'translate('+(-8*f*d)+'vw,'+28*f+'px)',
     'scale('+(1-.14*f)+')',
     'translateY('+82*f+'px)'
    ][i]||'translateY('+35*f+'px)';
   }
   if(i===0&&panel.style.position==="sticky"&&y+sizes[i]<bar)effect="translateY("+Math.max(-sizes[i]-bar,y+sizes[i]-bar)+"px)";
   if(panel.style.transform!==effect)panel.style.transform=effect;
   y+=sizes[i];
  })
 }
 function measure(){
  bar=header.offsetHeight;
  enabled=!reduced.matches&&!body.classList.contains('motion-paused');
  pause.hidden=reduced.matches;
  const label=enabled?(rtl?'حرکت روکیں':'Pause motion'):(rtl?'حرکت چلائیں':'Resume motion');
  pause.textContent=enabled?'Ⅱ':'▶';pause.setAttribute('aria-label',label);pause.title=label;
  if(footer){footer.textContent=label;footer.hidden=reduced.matches}
  sizes=panels.map(e=>e.getBoundingClientRect().height && e.offsetHeight);
  panels.forEach((e,i)=>{
   const stick=enabled&&i<panels.length-1&&(i>0||sizes[i]<=innerHeight-bar);
   e.style.position=stick?'sticky':'relative';
   e.style.top=stick?Math.min(bar,innerHeight-sizes[i])+'px':'auto';
   if(!enabled)e.style.transform='';
  });
  paint()
 }
 pause.onclick=()=>{body.classList.toggle('motion-paused');measure()};
 if(footer)footer.addEventListener('click',()=>requestAnimationFrame(measure));
 const observer=new ResizeObserver(measure);
 [header,...panels].forEach(e=>observer.observe(e));
 reduced.addEventListener('change',measure);
 addEventListener('resize',measure);
 addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paint)},{passive:true});
 function align(e){
  const i=panels.indexOf(e);
  if(i>=0)window.scrollTo({top:scrollY+main.getBoundingClientRect().top+sizes.slice(0,i).reduce((a,b)=>a+b,0)-bar,behavior:'instant'});
 }
 function hash(){if(location.hash)align(document.getElementById(location.hash.slice(1)))}
 addEventListener('hashchange',hash);
 main.addEventListener('focusin',ev=>{
  const e=ev.target;if(!enabled||!e.matches(':focus-visible'))return;
  const box=e.getBoundingClientRect(), panel=e.closest('main>section');
  if(box.top<bar||!panel?.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2))){
    align(panel);e.scrollIntoView({block:'center',behavior:'instant'})
  }
 });
 measure();requestAnimationFrame(hash)
})();
