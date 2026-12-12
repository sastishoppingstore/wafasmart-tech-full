"use strict";

const fs=require("node:fs");
const path=require("node:path");
const cfg=require("./website-offer-config");
const coverArt=require("./wafa-cover-art");
const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const t=(en,ur,rtl)=>`<span data-en="${e(en)}" data-ur="${e(ur)}">${e(rtl?ur:en)}</span>`;
const media="/assets/img/wafa-cards-202612/";
const productArt="/assets/img/wafa-studio-v3/";
const arrow=(down=false)=>`<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${down?"M12 5v14m-5-5 5 5 5-5":"M7 17 17 7M7 7h10v10"}"/></svg>`;
const stages=[
  ["01","website","Web experiences","ویب تجربات","A better first impression.","پہلی نظر میں بہتر تاثر۔","Responsive websites • Search-ready foundations","ریسپانسیو ویب سائٹس • سرچ کے لیے بنیادی تیاری"],
  ["02","erp","Business systems","بزنس سسٹمز","Bring operations together.","کاروباری کام ایک جگہ۔","Dashboards • Workflows • Reporting","ڈیش بورڈ، روزمرہ کام اور رپورٹنگ"],
  ["03","ai-chat","AI & automation","اے آئی اور آٹومیشن","Less repetitive work.","دہرائے جانے والے کام کم کریں۔","Chat and voice agents • Connected tools","چیٹ اور وائس ایجنٹس • منسلک ٹولز"]
];
const points=[
  ["01","Stand out online","آن لائن نمایاں ہوں","Make it easy to understand your offer and send an enquiry.","اپنی آفر سمجھنا اور رابطہ کرنا آسان بنائیں۔","/services/web-development-pakistan"],
  ["02","Run work in one place","کاروباری کام ایک جگہ کریں","Connect day-to-day tasks in a system built for the way you work.","اپنے طریقۂ کار کے مطابق روزمرہ کام جوڑیں۔",cfg.plans.find(p=>p.id==="management").path],
  ["03","Put AI to work","اے آئی سے کام لیں","Automate repeat questions and route important enquiries to your team.","بار بار کے سوال خودکار کریں اور اہم پیغامات اپنی ٹیم تک پہنچائیں۔","/services/ai-voice-chat-agents-pakistan"]
];
const heroMarker='<section class="wa-studio-hero"';

/* Six CSS faces; the separate preview buttons remain the semantic controls. */
function heroCube() {
  const faces = [
    ["front", "WAFA", "SMART TECH", '<path d="M3 6l3 12 6-9 6 9 3-12"/>'],
    ["right", "BUILD", "WEBSITES", '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-11 5-2 2 2 2m4-4 2 2-2 2"/>'],
    ["back", "SYSTEMS", "ERP / CRM", '<path d="M4 5h16v14H4zm0 5h16m-11 0v9m5-6h3m-3 3h3"/>'],
    ["left", "AUTOMATE", "AI WORKFLOWS", '<path d="m12 2 2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2Z"/>'],
    ["top", "WAFA", "DESIGN / BUILD", '<path d="M3 6l3 12 6-9 6 9 3-12"/>'],
    ["bottom", "WAFA", "SMART TECH", '<path d="M3 6l3 12 6-9 6 9 3-12"/>'],
  ];
  return `<div class="ws-cube-field" aria-hidden="true"><div class="ws-cube">
    ${faces.map(([side,title,label,icon])=>`<span class="ws-cube-face ws-cube-${side}"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><b>${title}</b><small>${label}</small></span>`).join("")}
  </div></div>`;
}

function hero(ur) {
  const s=(a,b)=>t(a,b,ur);
  const starter=cfg.plans.find(p=>p.id==="starter");
  const amount="PKR "+starter.price.toLocaleString("en-PK");
  const slide=(entry,i)=>{
    const [num,key,title,titleUr,head,headUr,support,supportUr]=entry;
    const authored=typeof coverArt.visual==="function" ? coverArt.visual(key,ur) : null;
    const art=authored&&/\.(?:jpe?g|webp|avif)(?:\?.*)?$/i.test(authored.src) ? authored : {
      src:productArt+key+"-640.webp",
      srcset:productArt+key+"-320.webp 320w, "+productArt+key+"-640.webp 640w",
      width:640,height:360,alt:""
    };
    return `<div class="ws-slide" data-ws-slide="${i}"${i?" hidden":""}>
      <div class="ws-photo"><img src="${e(art.src)}"${art.srcset?` srcset="${e(art.srcset)}" sizes="(max-width:600px) 90vw, (max-width:900px) 560px, 43vw"`:""} width="${art.width}" height="${art.height}" alt="${e(art.alt||"")}"${art.title?` title="${e(art.title)}"`:""} ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async"></div>
      <div class="ws-slide-copy"><small>${num} / ${s(title,titleUr)}</small><strong>${s(head,headUr)}</strong><p>${s(support,supportUr)}</p></div>
    </div>`;
  };
  return `${heroMarker} id="studio-home" aria-labelledby="ws-title">
    <div class="w-wrap ws-grid">
      <div class="ws-copy">
        <p class="ws-eyebrow"><i aria-hidden="true"></i>${s("WAFA SMART TECH · DIGITAL PRODUCT STUDIO","وفا سمارٹ ٹیک · ڈیجیٹل پروڈکٹ اسٹوڈیو")}</p>
        <h1 id="ws-title"><span class="ws-h-title">${s("Build better.","بہتر ڈیجیٹل حل۔")}</span><span class="ws-h-accent">${s("Run smarter.","آسان کاروبار۔")}</span></h1>
        <p class="ws-lead">${s("We design websites that turn interest into enquiries, build software that runs your operations, and automate the work you do on repeat.","ہم ایسی ویب سائٹس بناتے ہیں جو دلچسپی کو رابطے میں بدلیں، کاروبار چلانے کا سافٹ ویئر بناتے ہیں اور بار بار ہونے والے کام خودکار کرتے ہیں۔")}</p>
        <div class="ws-actions">
          <a class="ws-btn ws-btn-main" href="/contact.html">${s("Start a project","اپنا پروجیکٹ شروع کریں")}${arrow()}</a>
          <a class="ws-btn ws-btn-alt" href="/demos.html">${s("See our demos","ڈیمو دیکھیں")}${arrow()}</a>
        </div>
        <div class="ws-links">
          <a href="#website-packages" class="ws-price">${s("Pakistan website packages from "+amount,"پاکستان میں ویب سائٹ پیکیجز "+amount+" سے")} ${arrow(true)}</a>
          <a class="ws-hero-chat" href="https://wa.me/${cfg.phone}?text=${encodeURIComponent("Assalam o Alaikum Wafa Smart Tech! I need help with a website or software.")}">${s("Chat on WhatsApp","واٹس ایپ پر بات کریں")} ${arrow()}</a>
        </div>
      </div>
      <div class="ws-showcase">
        <div class="ws-scene ws-cube-scene">
          <div class="ws-rings" aria-hidden="true"><i></i><i></i><i></i></div>
          ${heroCube()}
          <div class="ws-depth">
            <div class="ws-surface">
              <div class="ws-browser" aria-hidden="true"><span class="ws-dots"><i></i><i></i><i></i></span><span>WAFA / STUDIO CONCEPT</span><b>✳</b></div>
              <div class="ws-frame" data-ws-frame>${stages.map(slide).join("")}</div>
            </div>
            <div class="ws-chip ws-chip-a" aria-hidden="true">✦ <span>DESIGN / BUILD</span></div>
            <div class="ws-chip ws-chip-b" aria-hidden="true"><i></i> <span>WAFA SMART TECH</span></div>
          </div>
        </div>
        <div class="ws-switch" data-ws-switch hidden role="group" aria-label="${ur?"سروس کا پیش منظر":"Choose a service preview"}">
          ${stages.map(([n,_key,en,tr],i)=>`<button type="button" aria-pressed="${!i}" data-ws-mode="${i}"><b aria-hidden="true">${n}</b>${s(en,tr)}</button>`).join("")}
        </div>
        <button type="button" class="ws-motion-toggle" hidden data-ws-motion aria-pressed="false">${s("Pause animation","اینیمیشن روکیں")}</button>
      </div>
    </div>
    <div class="w-wrap ws-paths" aria-label="${ur?"ہماری سروسز":"Our capabilities"}">
      ${points.map(([n,en,tr,desc,descUr,url])=>`<a href="${url}" class="ws-path"><span class="ws-path-num" aria-hidden="true">${n}</span><div><strong>${s(en,tr)}</strong><p>${s(desc,descUr)}</p></div><span class="ws-path-arrow" aria-hidden="true">${arrow()}</span></a>`).join("")}
    </div>
  </section>`;
}

const motion=`<script id="wa-studio-motion">(()=>{
  const root=document.getElementById("studio-home");
  if(!root)return;
  const group=root.querySelector("[data-ws-switch]"), modes=[...group.querySelectorAll("button")], slides=[...root.querySelectorAll("[data-ws-slide]")];
  group.hidden=false;
  if("IntersectionObserver" in window){
    new IntersectionObserver(([entry])=>{
      document.body.classList.toggle("wa-studio-in-view",entry.isIntersecting);
    },{threshold:0}).observe(root);
  }else{
    document.body.classList.add("wa-studio-in-view");
  }
  const set=i=>{
    if(!slides[i])return;
    slides.forEach((el,n)=>{el.hidden=n!==i;});
    modes.forEach((el,n)=>el.setAttribute("aria-pressed",String(n===i)));
  };
  modes.forEach((btn,i)=>btn.addEventListener("click",()=>set(i)));
  const scene=root.querySelector(".ws-scene"), depth=scene.querySelector(".ws-depth");
  const fine=matchMedia("(min-width:761px) and (pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference)");
  let frame=0;
  const reset=()=>{cancelAnimationFrame(frame);depth.style.setProperty("--ws-x","0deg");depth.style.setProperty("--ws-y","0deg");};
  const motionToggle=root.querySelector("[data-ws-motion]");
  if(motionToggle){
    motionToggle.hidden=false;
    motionToggle.addEventListener("click",()=>{
      const paused=root.classList.toggle("ws-motion-paused");
      motionToggle.setAttribute("aria-pressed",String(paused));
      if(paused)reset();
    });
  }
  scene.addEventListener("pointermove",ev=>{
    if(!fine.matches||ev.pointerType!=="mouse"||root.classList.contains("ws-motion-paused"))return;
    const b=scene.getBoundingClientRect(), x=(ev.clientX-b.left)/b.width-.5,y=(ev.clientY-b.top)/b.height-.5;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{depth.style.setProperty("--ws-x",(-y*9).toFixed(2)+"deg");depth.style.setProperty("--ws-y",(x*13).toFixed(2)+"deg");});
  },{passive:true});
  scene.addEventListener("pointerleave",reset);
  if(fine.addEventListener)fine.addEventListener("change",reset);
})();</script>`;

function finishHome(html,ur,css){
  if(html.includes('id="studio-home"'))return html;
  const old=/<section class="w-hero">[^]*?<\/section>/;
  if(!old.test(html)||!html.includes('id="website-packages"'))throw Error("Studio homepage source changed");
  if(!html.includes('id="services"')||!html.includes('id="main"'))throw Error("Homepage anchors changed");
  html=html.replace(old,()=>hero(ur))
    .replace(/<body class="w-body"/,'<body class="w-body wa-studio-home"')
    .replace("</head>",`<style id="wa-studio-style">${css}</style>\n</head>`)
    .replace("</body>",motion+"\n</body>");
  const section=/<div class="w-about-visual w-reveal"[^]*?<\/div>\s*<\/div>\s*<\/div>(?=\s*<\/div>\s*<\/div>\s*<\/section>)/;
  const caption=ur?"سروس ڈیزائن کی مثال":"Illustration of our service areas";
  const visual=`<figure class="ws-about-visual"><img src="${media}software-640.webp" srcset="${media}software-320.webp 320w, ${media}software-640.webp 640w" sizes="(max-width:768px) 90vw, 42vw" alt="" width="640" height="360" loading="lazy" decoding="async"><figcaption>${e(caption)}</figcaption></figure>`;
  if(section.test(html))html=html.replace(section,()=>visual);
  return html;
}
module.exports=function(dist){
  const style=fs.readFileSync(path.join(__dirname,"studio-home.css"),"utf8");
  for(const [,key] of stages)for(const width of [320,640]){
    const asset=path.join(dist,productArt,`${key}-${width}.webp`);
    if(!fs.existsSync(asset))throw Error("Missing studio concept art: "+key);
  }
  for(const [file,ur] of [["index.html",false],["ur/index.html",true]]){
    const filePath=path.join(dist,file),before=fs.readFileSync(filePath,"utf8");
    const after=finishHome(before,ur,style);
    if(after!==before)fs.writeFileSync(filePath,after);
  }
};
