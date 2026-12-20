"use strict";
// This module is provided for the consent-aware analytics integration. Do not add a
// tracker or deploy it until the site owner supplies a verified analytics property.
const names = new Set(["whatsapp_click","phone_click","email_click","pricing_view","package_select",
  "demo_request","quotation_request","portfolio_click","form_start","form_submit",
  "service_view","language_change","generate_lead"]);
const languages=new Set(["en","ur","ar"]);
const markets=new Set(["pakistan","saudi-arabia","uae"]);
const spots=new Set(["header","hero","body","pricing","footer","floating","contact"]);
const sources=new Set(["direct","organic","referral","campaign","unknown"]);
const slugs=value=>typeof value==="string"&&/^[a-z][a-z-]{1,49}$/.test(value);
function makeTracker({send,hasConsent,publicPaths,serviceSlugs=[],packageSlugs=[]}){
  if(typeof send!=="function"||typeof hasConsent!=="function")throw Error("Provide a consent check and verified analytics sink");
  const routes=new Set(publicPaths),services=new Set(serviceSlugs),packages=new Set(packageSlugs);
  return function track(name,input={}){
    if(hasConsent()!==true||!names.has(name))return false;
    if(name==="generate_lead"&&input.confirmedByServer!==true)return false;
    if(name==="form_submit"&&input.confirmedByServer!==true)return false;
    let url;
    try{url=new URL(input.pageUrl,"https://wafasmart.tech");}catch{return false;}
    if(url.origin!=="https://wafasmart.tech"||!routes.has(url.pathname)||/\/(?:admin|customer|driver|wifi|rehmat|demo\d+)(?:[./]|$)/i.test(url.pathname))return false;
    const safe={page_path:url.pathname};
    for(const [key,allow] of [["language",languages],["market",markets],["cta",spots],["traffic_source",sources]]){
      if(allow.has(input[key]))safe[key]=input[key];
    }
    if(slugs(input.service)&&services.has(input.service))safe.service=input.service;
    if(slugs(input.package)&&packages.has(input.package))safe.package=input.package;
    send(name,safe);
    return true;
  };
}
if(typeof module!=="undefined")module.exports={makeTracker};
