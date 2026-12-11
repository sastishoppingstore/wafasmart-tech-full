"use strict";
const fs = require("node:fs");
const path = require("node:path");

// Google Maps > Wafa Technology > Share. The listing shows wafasmart.tech
// and Sharqpur Rd, Dhamke, Sheikhupura 39461, Pakistan.
const listing = "https://maps.app.goo.gl/bzu7WAZ8wmV4jBW9A";
const oldListing = "https://maps.app.goo.gl/3FeEcQ9P57eWiwHk9";
const embed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3400.3609508516565!2d74.1586956!3d31.5417073!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3918e3d173877c7f%3A0xb689a439903c7ea2!2sWafa%20Technology!5e0!3m2!1sen!2sus!4v1797011387999!5m2!1sen!2sus";
const address = {
  "@type":"PostalAddress", streetAddress:"Sharqpur Road, Dhamke",
  addressLocality:"Sheikhupura", addressRegion:"Punjab",
  postalCode:"39461", addressCountry:"PK"
};
const en = "Sharqpur Road, Dhamke, Sheikhupura 39461, Pakistan";
const ur = "شرقپور روڈ، دھمکے، شیخوپورہ 39461، پاکستان";
const oldQuery = "Lahore-Sharqpur%20Road%20near%2020%20km%20Lahore%20Pakistan";
const legacyAddress = "Lahore-Sharqpur Road, near 20 km, Lahore, Punjab, Pakistan";
const legacyUrdu = "لاہور شہر پور روڈ، تقریباً 20 کلومیٹر، لاہور، پنجاب، پاکستان";
const frame = (isUrdu) => `<iframe src="${embed}" title="${isUrdu?"وفا ٹیکنالوجی، دھمکے کا گوگل نقشہ":"Wafa Technology, Dhamke on Google Maps"}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;

function updateLocation(dist) {
  // The old visit block lives outside main in the shared templates. Use one
  // verified location everywhere that displayed a legacy WAFA directions link.
  for (const item of fs.readdirSync(dist,{recursive:true,withFileTypes:true})) {
    if (!item.isFile() || !item.name.endsWith(".html")) continue;
    const file = path.join(item.parentPath || item.path,item.name);
    const rel = path.relative(dist,file);
    const isUrdu = rel.startsWith("ur/");
    let html = fs.readFileSync(file,"utf8");
    if (!html.includes(oldQuery) && !html.includes(legacyAddress) && !html.includes(oldListing)) continue;
    const scoped = /^(?:ur\/)?index\.html$/.test(rel);
    if (scoped) {
      html = html.replace(/<section\b[^>]*\bid="visit-us"[^>]*>[\s\S]*?<\/section>/, "");
    }
    html = html
      .replaceAll(`https://maps.google.com/?q=${oldQuery}`,listing)
      .replaceAll(oldListing,listing)
      .replace(/<iframe\b[^>]*\bsrc="https:\/\/maps\.google\.com\/maps\?q=Lahore-Sharqpur%20Road%20near%2020%20km%20Lahore%20Pakistan[^"]*"[^>]*><\/iframe>/g,frame(isUrdu))
      .replace(/"address":\{"@type":"PostalAddress","streetAddress":"Lahore-Sharqpur Road, near 20 km, Lahore, Punjab, Pakistan","addressLocality":"Lahore","addressRegion":"Punjab","addressCountry":"PK"\}/g,`"address":${JSON.stringify(address)},"hasMap":"${listing}"`)
      .replaceAll(legacyAddress,en)
      .replaceAll(legacyUrdu,ur)
      .replaceAll("Find Wafa Smart Tech in Lahore.","Find Wafa Technology in Dhamke.")
      .replaceAll("لاہور میں وفا سمارٹ ٹیک کو تلاش کریں۔","دھمکے میں وفا ٹیکنالوجی کا مقام۔")
      .replace(/(<a\b[^>]*\bhref="https:\/\/maps\.app\.goo\.gl\/bzu7WAZ8wmV4jBW9A"[^>]*>(?:(?!<\/a>)[\s\S])*?)<span data-en="Lahore, Pakistan" data-ur="[^"]*">[^<]*<\/span>/g,
        (_m,prefix)=>`${prefix}<span data-en="Dhamke, Sheikhupura" data-ur="دھمکے، شیخوپورہ">${isUrdu?"دھمکے، شیخوپورہ":"Dhamke, Sheikhupura"}</span>`)
      .replaceAll("<b>Studio</b><span>Lahore, Pakistan</span>","<b>Studio</b><span>Dhamke, Sheikhupura</span>");
    fs.writeFileSync(file,html);
  }
}

module.exports = {addressEn:en,addressUr:ur,listing,frame,updateLocation};
