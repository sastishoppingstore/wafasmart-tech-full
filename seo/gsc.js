/* Google Search Console CLI — service-account OAuth, no dependencies.
   Commands:
     node seo/gsc.js sites                 list properties + permission levels
     node seo/gsc.js submit [sitemap-url]  submit the sitemap (default https://wafasmart.tech/sitemap.xml)
     node seo/gsc.js sitemaps              list submitted sitemaps
     node seo/gsc.js stats [days]          search analytics: top queries and pages
     node seo/gsc.js inspect <url>         URL inspection (index status)
   Credentials: seo/service-account.json (untracked) — the service account must be
   added as a DELEGATED OWNER of the property in Search Console → Settings. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const https = require("https");

const SA = process.env.SA_FILE || path.join(__dirname, "service-account.json");
let SITE = process.env.GSC_SITE || "sc-domain:wafasmart.tech";
const SCOPE = "https://www.googleapis.com/auth/webmasters";
const API = "https://searchconsole.googleapis.com/webmasters/v3";
const INSPECT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";

function post(url, body, headers) {
  return new Promise((res, rej) => {
    const data = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === "string" ? body : JSON.stringify(body || {}));
    const req = https.request(url, { method: "POST", headers: Object.assign({ "Content-Type": "application/json", "Content-Length": data.length }, headers || {}) }, r => {
      let out = ""; r.on("data", c => out += c); r.on("end", () => res({ code: r.statusCode, body: out }));
    });
    req.on("error", rej); req.write(data); req.end();
  });
}
function get(url, headers) {
  return new Promise((res, rej) => {
    https.get(url, { headers: headers || {} }, r => { let out = ""; r.on("data", c => out += c); r.on("end", () => res({ code: r.statusCode, body: out })); }).on("error", rej);
  });
}
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");

async function token(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "RS256", typ: "JWT" });
  const claims = b64({ iss: sa.client_email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", exp: now + 3600, iat: now });
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(head + "." + claims);
  const sig = signer.sign(sa.private_key).toString("base64url");
  const r = await post("https://oauth2.googleapis.com/token",
    new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + claims + "." + sig }).toString(),
    { "Content-Type": "application/x-www-form-urlencoded" });
  const j = JSON.parse(r.body);
  if (!j.access_token) throw new Error("token exchange failed: " + r.body.slice(0, 300));
  return j.access_token;
}

function api(method, urlPath, body, tok) {
  const url = API + urlPath;
  return method === "GET" ? get(url, { Authorization: "Bearer " + tok }) : post(url, body, { Authorization: "Bearer " + tok });
}

(async () => {
  const [cmd, arg] = process.argv.slice(2);
  if (!fs.existsSync(SA)) {
    console.log("No service account yet (an API key cannot access Search Console — Google returns 401).");
    console.log("Setup, one time:");
    console.log("  1. console.cloud.google.com → APIs & Services → ENABLE 'Search Console API' (same project as your key)");
    console.log("  2. IAM & Admin → Service Accounts → CREATE → Keys → Add JSON key → download");
    console.log("     and save it as seo/service-account.json");
    console.log("  3. Search Console → Settings → Users and permissions → ADD USER →");
    console.log("     paste the service-account email (…@…iam.gserviceaccount.com), role 'Owner'");
    console.log("Then run:  node seo/gsc.js sites   →   node seo/gsc.js submit   →   node seo/gsc.js stats");
    process.exit(0);
  }
  const sa = JSON.parse(fs.readFileSync(SA, "utf8"));
  const tok = await token(sa);
  const J = r => { const o = JSON.parse(r.body); if (r.code >= 300 || o.error) throw new Error(r.code + " " + r.body.slice(0, 300)); return o; };

  /* pick the wafasmart property the account can actually see (sc-domain wins) */
  if (!process.env.GSC_SITE) {
    const list = J(await api("GET", "/sites", null, tok)).siteEntry || [];
    const mine = list.filter(s => /wafasmart\.tech/.test(s.siteUrl));
    if (mine.length) SITE = (mine.find(s => s.siteUrl.startsWith("sc-domain:")) || mine[0]).siteUrl;
    else if (cmd !== "sites") console.log("(no wafasmart.tech property visible — add the service account as Owner, then retry)");
  }

  if (cmd === "sites") {
    const o = J(await api("GET", "/sites", null, tok));
    (o.siteEntry || []).forEach(s => console.log(s.permissionLevel.padEnd(10), s.siteUrl));
    if (!(o.siteEntry || []).length) console.log("(no properties visible to this service account — add it as a delegated owner)");
  } else if (cmd === "submit") {
    const sm = arg || "https://wafasmart.tech/sitemap.xml";
    const r = await api("PUT", "/sites/" + SITE + "/sitemaps/" + encodeURIComponent(sm), null, tok);
    console.log(r.code < 300 ? "sitemap submitted: " + sm : r.body);
  } else if (cmd === "sitemaps") {
    const o = J(await api("GET", "/sites/" + SITE + "/sitemaps", null, tok));
    (o.sitemap || []).forEach(s => console.log(s.type.padEnd(14), s.lastSubmitted ? new Date(s.lastSubmitted).toISOString().slice(0, 10) : "-", s.path));
  } else if (cmd === "stats") {
    const days = parseInt(arg || "28", 10);
    const end = new Date(), start = new Date(Date.now() - days * 864e5);
    const body = { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10), dimensions: ["query"], rowLimit: 20 };
    const o = J(await api("POST", "/sites/" + SITE + "/searchAnalytics/query", body, tok));
    let clicks = 0, imps = 0;
    (o.rows || []).forEach(r => { clicks += r.clicks; imps += r.impressions; console.log(String(r.clicks.toFixed(1)).padStart(8), String(r.impressions.toFixed(0)).padStart(8), (r.ctr * 100).toFixed(1) + "%", r.keys[0]); });
    console.log(`\n${days}d totals: ${clicks.toFixed(0)} clicks, ${imps} impressions — property ${SITE}`);
  } else if (cmd === "inspect") {
    const r = await post(INSPECT, { inspectionUrl: arg, siteUrl: SITE, languageCode: "en" }, { Authorization: "Bearer " + tok });
    console.log(JSON.stringify(JSON.parse(r.body), null, 1).slice(0, 1600));
  } else {
    console.log("commands: sites | submit [url] | sitemaps | stats [days] | inspect <url>");
  }
})().catch(e => { console.log("FAILED:", e.message); process.exit(1); });
