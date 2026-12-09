// ============================================================
// WAFA SMART TECH — course page renderer
// Renders the 10 course landing pages from build/src/data/courses.js
// using the same 3D design system as the service landing pages.
// ============================================================
"use strict";

function renderCoursePages(ctx) {
  const {
    S, COURSES, head, write, PAGES,
    svg, pkr, esc, escA, wa, bgfx, nav, footer, scripts,
    ldBreadcrumb, ldBase, ldLocalBusiness
  } = ctx;

  const tracks = COURSES.filter(c => !c.hub);
  const hub = COURSES.find(c => c.hub) || COURSES[0];
  const bySlug = new Map(COURSES.map(c => [c.slug, c]));
  const place = {
    "@type": "Place",
    name: S.brand.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Lahore-Sharqpur Road, near 20 km",
      addressLocality: "Lahore",
      addressRegion: "Punjab",
      addressCountry: "PK"
    }
  };

  function ldCourse(c) {
    return {
      "@context": "https://schema.org",
      "@type": "Course",
      name: c.name,
      description: c.metaDesc,
      url: S.brand.url + "/" + c.slug + ".html",
      provider: { "@id": S.brand.url + "/#business" },
      educationalLevel: c.level,
      inLanguage: "en",
      teaches: c.outcomes.map(o => o.t),
      about: c.tools.slice(0, 6),
      hasCourseInstance: {
        "@type": "CourseInstance",
        name: c.name + " — " + c.duration,
        courseMode: c.modeSchema,
        courseWorkload: "PT6H",
        duration: c.iso,
        location: c.modeSchema === "Online"
          ? { "@type": "VirtualLocation", url: S.brand.url + "/" + c.slug + ".html" }
          : place,
        instructor: { "@type": "Person", name: "Engr. Jamshaid", jobTitle: "Software Engineer" }
      },
      offers: {
        "@type": "Offer",
        category: "Paid",
        priceCurrency: "PKR",
        price: c.fee,
        availability: "https://schema.org/InStock",
        url: S.brand.url + "/" + c.slug + ".html"
      }
    };
  }

  function ldFaqPage(c) {
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.faqs.map(f => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    };
  }

  function crumbs(c) {
    return `<div class="w3d-wrap"><nav class="crumbs3d" aria-label="Breadcrumb"><a href="/index.html">Home</a><span aria-hidden="true">›</span><a href="/${hub.slug}.html">Courses</a><span aria-hidden="true">›</span><span>${esc(c.name)}</span></nav></div>`;
  }

  function whatsappFor(c) {
    return wa(`Assalam o Alaikum! Mujhe ${c.name} ka syllabus, next batch aur fee chahiye. (Page: ${c.slug})`);
  }

  function heroCard(c) {
    return `<aside class="panel3d rv3d" data-tilt="4" style="padding:26px;align-self:start">
<span class="w3d-kicker">Course at a glance</span>
<div class="p3d-amount" style="margin:10px 0 4px">${pkr(c.fee)} <small>fixed fee</small></div>
<p class="w3d-muted" style="margin:0 0 16px;font-size:.9rem">${esc(c.feeNote)} · ${esc(c.batch)}</p>
<ul style="list-style:none;display:grid;gap:10px;margin:0 0 20px;padding:0;font-size:.94rem">
<li>${svg("cap", 16)} <b>Level:</b> ${esc(c.level)}</li>
<li>${svg("clock", 16)} <b>Duration:</b> ${esc(c.duration)}</li>
<li>${svg("desk", 16)} <b>Mode:</b> ${esc(c.mode)}</li>
<li>${svg("check", 16)} <b>Certificate:</b> on completion</li>
<li>${svg("brief", 16)} <b>Projects:</b> reviewed portfolio work</li>
</ul>
<a class="btn3d btn3d--green btn3d--sm" style="width:100%;justify-content:center" target="_blank" rel="noopener" href="${whatsappFor(c)}">${svg("wa", 16)} Get syllabus on WhatsApp</a>
<p class="w3d-muted" style="margin:12px 0 0;font-size:.8rem;text-align:center">0324 6627054 · reply in minutes</p>
</aside>`;
  }

  function courseCards(list) {
    return list.map((c, i) => `<article class="card3d rv3d ${i ? "rv3d-d" + Math.min(i, 4) : ""}" data-tilt="5">
<a href="/${c.slug}.html" style="display:block;color:inherit;text-decoration:none">
<span class="c3d-ic">${svg(i % 2 ? "layers" : "code", 20)}</span>
<h3>${esc(c.shortName)}</h3>
<p>${esc(c.duration)} · ${esc(c.level)}</p>
<p class="w3d-muted" style="font-size:.86rem;margin-top:6px">${esc(c.mode)}</p>
<div style="margin-top:12px;font-weight:800" class="grad-txt">${pkr(c.fee)}</div>
</a></article>`).join("");
  }

  function feeSection(c) {
    return `<section class="w3d-section" id="fee">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Fee &amp; schedule</span>
<h2>${esc(c.name)} — fee, batch and inclusions</h2>
<p>One published fee, written before the first class. Pay 50% to reserve a seat and 50% before the final project. No lab charges, no certificate charges.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;align-items:start">
<article class="price3d price3d--pop rv3d" data-tilt="4">
<span class="price3d-tag">Next batch</span>
<h3>${esc(c.shortName)}</h3>
<p class="p3d-sub">${esc(c.batch)}</p>
<div class="p3d-amount">${pkr(c.fee)} <small>PKR fixed</small></div>
<ul>${c.includes.map(x => `<li>${svg("check", 13)}${esc(x)}</li>`).join("")}</ul>
<a class="btn3d btn3d--gold btn3d--sm" target="_blank" rel="noopener" href="${whatsappFor(c)}">${svg("wa", 15)} Reserve a seat</a>
</article>
<article class="panel3d rv3d" data-tilt="3" style="padding:26px">
<h3 style="margin-top:0">Who this course is for</h3>
<ul style="list-style:none;display:grid;gap:14px;padding:0;margin:0 0 22px">
${c.audience.map(a => `<li style="display:flex;gap:10px"><span style="flex:0 0 auto;color:var(--gold,#f4c430)">${svg("check", 16)}</span><span>${esc(a)}</span></li>`).join("")}
</ul>
<h3 style="margin-bottom:10px">Tools you will use</h3>
<div class="chip3d-row">${c.tools.map(t => `<span class="chip3d">${esc(t)}</span>`).join("")}</div>
<p class="w3d-muted" style="margin:18px 0 0;font-size:.88rem">${esc(c.mode)}. ${esc(c.batch)}. Fee and dates are confirmed in writing on WhatsApp before payment.</p>
</article>
</div>
</div>
</section>`;
  }

  function linksSection(c) {
    const related = c.related.map(s => bySlug.get(s)).filter(Boolean);
    return `<section class="w3d-section w3d-section--tight" id="next">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Keep learning</span>
<h2>Related courses &amp; next steps</h2>
<p>Not sure which track fits? Send your goal on WhatsApp and we will recommend the shortest path — even if it is a cheaper course.</p>
</div>
<div class="chip3d-row" style="justify-content:center">
${related.map(r => `<a class="chip3d chip3d--gold" href="/${r.slug}.html">${svg("arrow", 12)} ${esc(r.shortName)}</a>`).join("")}
</div>
<h3 style="text-align:center;margin:30px 0 12px;font-size:1.05rem">Other locations &amp; services</h3>
<div class="chip3d-row" style="justify-content:center">
<a class="chip3d" href="/web-development-course-lahore.html">Web development course in Lahore</a>
<a class="chip3d" href="/online-web-development-course.html">Online web development course</a>
<a class="chip3d" href="/web-development-lahore.html">Web development in Lahore</a>
<a class="chip3d" href="/web-development-pakistan.html">Web development in Pakistan</a>
<a class="chip3d" href="/services.html">All build services</a>
<a class="chip3d" href="/pricing.html">Fixed price list</a>
<a class="chip3d" href="/contact.html">Contact &amp; office</a>
<a class="chip3d" href="/index.html">Home</a>
</div>
</div>
</section>`;
  }

  function cta(c) {
    return `<section class="w3d-section w3d-section--tight">
<div class="w3d-wrap">
<div class="cta3d rv3d">
<span class="w3d-kicker">Next batch</span>
<h2>Start ${esc(c.shortName)} this week</h2>
<p>Message us for the syllabus, the next batch date and a free demo class. If the course is not right for you, we will say so.</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${whatsappFor(c)}">${svg("wa", 18)} WhatsApp 0324 6627054</a>
<a class="btn3d btn3d--gold" href="/contact.html">${svg("mail", 18)} Ask a question</a>
</div>
</div>
</div>
</section>`;
  }

  function page(c) {
    const isHub = !!c.hub;
    const title = c.metaTitle;
    const desc = c.metaDesc;
    const jsonld = [...ldBase(), ldLocalBusiness()];
    if (isHub) {
      jsonld.push({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Web development courses at " + S.brand.name,
        itemListElement: tracks.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.name,
          url: S.brand.url + "/" + t.slug + ".html"
        }))
      });
    } else {
      jsonld.push(ldCourse(c));
    }
    jsonld.push(ldFaqPage(c));
    jsonld.push(ldBreadcrumb(isHub
      ? [["Home", "/index.html"], [c.name, "/" + c.slug + ".html"]]
      : [["Home", "/index.html"], ["Courses", "/" + hub.slug + ".html"], [c.name, "/" + c.slug + ".html"]]));

    const html = head({ file: c.slug + ".html", title, desc, jsonld }) +
      bgfx + nav("services") + `<main id="main" class="w3d-main">
${crumbs(c)}

<section class="w3d-hero">
<div class="w3d-floor" aria-hidden="true"></div>
<div class="w3d-wrap w3d-hero-grid">
<div class="w3d-hero-copy">
<span class="w3d-kicker">${esc(c.kicker)}</span>
<h1>${esc(c.h1)}</h1>
<p class="w3d-hero-sub">${esc(c.sub)}</p>
<div class="btn3d-row">
<a class="btn3d btn3d--green" target="_blank" rel="noopener" href="${whatsappFor(c)}">${svg("wa", 18)} Get syllabus &amp; next batch</a>
<a class="btn3d btn3d--red" href="#syllabus">${svg("layers", 18)} See course outline</a>
</div>
<div class="w3d-hero-trust">
<span>${svg("check", 14)} ${pkr(c.fee)} fixed</span>
<span>${svg("check", 14)} ${esc(c.duration)}</span>
<span>${svg("check", 14)} ${esc(c.level)}</span>
<span>${svg("check", 14)} Certificate included</span>
</div>
</div>
${heroCard(c)}
</div>
</section>

<section class="w3d-section w3d-section--tight" id="outcomes">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Outcomes</span>
<h2>What you will be able to do</h2>
<p>Every outcome is demonstrated in class and checked in your project review — not just listed on a certificate.</p>
</div>
<div class="card3d-grid">${c.outcomes.map((o, i) => `<article class="card3d rv3d ${i ? "rv3d-d" + Math.min(i, 4) : ""}" data-tilt="6">
<span class="c3d-ic">${svg(o.icon, 20)}</span>
<h3>${esc(o.t)}</h3>
<p>${esc(o.d)}</p>
</article>`).join("")}</div>
</div>
</section>

${isHub ? `<section class="w3d-section" id="tracks">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Choose a track</span>
<h2>${tracks.length} web development courses — one rate card</h2>
<p>Start with a single skill or take the full-stack programme. Every track has a fixed fee, a written outline and a reviewed project.</p>
</div>
<div class="card3d-grid">${courseCards(tracks)}</div>
</div>
</section>` : ""}

<section class="w3d-section" id="syllabus">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">Course outline</span>
<h2>${isHub ? "How the programme works" : esc(c.name) + " — week by week"}</h2>
<p>${isHub ? "A short call, a free demo class, then fundamentals, projects, launch and portfolio support." : "Each week ends with working files on your laptop and a short review. Nothing is left as a slide you never use."}</p>
</div>
<div class="steps3d">${c.modules.map((m, i) => `<article class="step3d rv3d ${i ? "rv3d-d" + Math.min(i, 4) : ""}" data-tilt="4">
<h3>${esc(m.t)}</h3><p>${esc(m.d)}</p>
</article>`).join("")}</div>
</div>
</section>

${feeSection(c)}

<section class="w3d-section" id="faq">
<div class="w3d-wrap">
<div class="w3d-head">
<span class="w3d-kicker">FAQs · 2026</span>
<h2>${esc(c.shortName)} — questions answered</h2>
</div>
<div class="faq3d">${c.faqs.map(f => `<details><summary>${esc(f.q)}</summary><div class="faq3d-a">${esc(f.a)}</div></details>`).join("")}</div>
</div>
</section>

${linksSection(c)}
${cta(c)}
</main>` + footer() + scripts + "</body></html>";

    PAGES.push({ file: c.slug + ".html", title, desc, kind: "course" });
    write(c.slug + ".html", html);
  }

  COURSES.forEach(page);
}

module.exports = { renderCoursePages };
