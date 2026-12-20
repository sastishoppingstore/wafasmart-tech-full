"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const {makeTracker}=require("./lead-events");
test("explicit consent, public route allowlist and no raw query or customer data",()=>{
 let consent=false;const sent=[];
 const t=makeTracker({hasConsent:()=>consent,send:(...x)=>sent.push(x),
  publicPaths:["/contact.html","/admin.html"],serviceSlugs:["website"],packageSlugs:["starter"]});
 const info={pageUrl:"https://wafasmart.tech/contact.html?email=person%40example.com#phone",language:"ur",market:"pakistan",cta:"contact",traffic_source:"utm-user-secret",email:"person@example.com",phone:"03000000000",service:"website",package:"starter"};
 assert.equal(t("whatsapp_click",info),false);
 consent=true;
 assert.equal(t("whatsapp_click",info),true);
 assert.deepEqual(sent,[["whatsapp_click",{page_path:"/contact.html",language:"ur",market:"pakistan",cta:"contact",service:"website",package:"starter"}]]);
 assert.equal(t("generate_lead",info),false);
 assert.equal(t("generate_lead",{...info,confirmedByServer:true}),true);
 assert.equal(t("form_submit",info),false);
 assert.equal(t("whatsapp_click",{pageUrl:"/admin.html"}),false);
 assert.equal(t("whatsapp_click",{pageUrl:"https://example.com/contact.html"}),false);
});
