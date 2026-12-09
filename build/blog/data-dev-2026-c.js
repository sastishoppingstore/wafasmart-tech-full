"use strict";
/* Dev cluster C — turning a downloaded or purchased HTML template into a real,
   live website: paths, images, fonts, responsive checks, working contact
   routes, upload, DNS, SSL and the SEO basics. Prices and current plan limits
   are marked [VERIFY]; nothing else is invented. Body is trusted static HTML. */
module.exports = [
  {
    slug: "html-template-to-live-website",
    title: "HTML Template to Live Website: Launch Checklist 2026",
    h1: "HTML Template to Live Website: Fix Paths, Forms and Hosting Before You Launch (2026)",
    desc: "Turn an HTML template into a live website: fix broken paths, compress images, wire up a working form or WhatsApp button, then host, point the domain, SSL.",
    kw: "html template to website, html template to live website, make html template a website, html template hosting pakistan, broken css js image paths, relative vs absolute paths, index.html not loading css, static site upload cpanel, contact form that works, whatsapp click to chat link, dns propagation nameserver change, force https htaccess, favicon og image social preview, sitemap robots txt",
    category: "Business Software",
    cluster: "trending",
    theme: "code",
    themeLabel: "Build and launch · HTML to live site",
    themeHint: "Paths, forms, hosting, domain, SSL, contact button",
    date: "2026-11-15",
    read: 21,
    image: "service-cms",
    imageAlt: "Freelancer turning a downloaded HTML template into a live website on a laptop in Lahore",
    intro: "An HTML template becomes a website in four steps: keep the whole folder intact so every CSS, JavaScript and image path still resolves, optimise the images and fonts so the page loads fast on mobile data, replace the dummy contact form with something that actually delivers enquiries (a hosted form endpoint, a PHP mail script or a WhatsApp click-to-chat link), then upload it to a host, point your domain at it and switch HTTPS on. Most broken launches are path problems, not hosting problems, and they show up in the browser console before you spend anything.",
    body: `
<h2 id="start">What you have when you download a template</h2>
<p>An HTML template is a folder of files, not a single file. Inside it there is normally one or more HTML pages, an <code>assets</code> folder holding CSS, JavaScript and images, sometimes a <code>fonts</code> folder, and usually documentation. Drag only <code>index.html</code> onto the desktop and double-click it and the design collapses into plain black text: nothing is wrong with the file, you simply separated it from everything it points at.</p>
<p>The second discovery is that a template is static. It renders the same content for every visitor, has no database, no admin panel and no inbox. Anything that collects information, sends email or takes a payment needs a third-party service or server-side code. A brochure site can stay static forever; a booking page cannot.</p>
<p>Before touching anything, copy the original folder, work on a duplicate, and keep the licence file, which proves the design may be used commercially.</p>
<p>Two details about the entry file cause outsized trouble. It must be named exactly <code>index.html</code> and sit where the server looks: on cPanel hosting that is <code>public_html</code>. Some hosts also accept <code>default.html</code> or <code>index.php</code>, and if both exist, server configuration decides which wins, so delete leftovers from any previous site. Opening the file straight from the address bar works for a flat template but hides problems: if it uses fetch calls for JSON content, or posts to a PHP file, run it through a local server instead. Restructure folders before optimising, because moving <code>pages/contact.html</code> to the root changes every relative path inside it and every menu link pointing at it.</p>

<h2 id="preview">Local preview versus the live web</h2>
<table>
<thead><tr><th>Behaviour</th><th>Local preview on your machine</th><th>Live on a hosting account</th></tr></thead>
<tbody>
<tr><td>Case sensitivity</td><td>Windows and macOS usually ignore case, so <b>About.HTML</b> matches <b>about.html</b></td><td>Linux treats them as two files, so one gives a 404</td></tr>
<tr><td>PHP and other server code</td><td>Does not run without a local server such as XAMPP</td><td>Runs if the host supports that language</td></tr>
<tr><td>Mail sending</td><td>A form with a mail script silently does nothing</td><td>Works only if SMTP and SPF are configured</td></tr>
<tr><td>CORS and security headers</td><td>Browser restrictions differ from a real origin</td><td>Applies fully; blocked requests appear in the console</td></tr>
<tr><td>Search engines</td><td>Invisible</td><td>Indexable once DNS and robots rules allow it</td></tr>
<tr><td>Speed reality</td><td>SSD and a fast connection, no real round trip</td><td>Visitor's mobile data, distance and server time all count</td></tr>
</tbody>
</table>
<p>Open the developer tools before you judge anything. Press F12, go to Console and reload: every failed stylesheet, script and image appears in red with the URL it tried to load. Then check Network for any line returning 404. That ten-second check names the exact path that is wrong.</p>
<div class="bt-callout bt-callout--warn"><p><b>Do not upload one file at a time.</b> A half-uploaded folder always looks broken, and people then blame the host or buy a new template. Upload the complete folder, then refresh with the cache cleared.</p></div>

<h2 id="paths">Broken paths: why a template looks ruined</h2>
<p>Every reference inside the HTML is a path, and there are three styles. Relative paths describe where a file sits compared with the current page, such as <code>assets/css/style.css</code>. Root-relative paths start with a slash and mean "from the top of the website", such as <code>/assets/js/main.js</code>. Absolute paths include the full domain.</p>
<ul>
<li><b>A relative path breaks when a page moves deeper.</b> Markup copied from the root into <code>pages/about.html</code> now looks for <code>pages/assets/css/style.css</code> and finds nothing.</li>
<li><b>A root-relative path breaks when the site is not at the domain root.</b> Upload into <code>public_html/mysite/</code> for testing and the browser asks for <code>/assets/...</code>, outside your folder, so styling disappears.</li>
<li><b>An absolute path breaks when the domain changes,</b> or when a demo's external files are removed by their author and your fonts vanish overnight.</li>
<li><b>Letter case breaks only in production.</b> Local Windows never complains; Linux does.</li>
</ul>
<p>The fix is a consistent structure: keep pages at one depth, keep one <code>assets</code> folder beside <code>index.html</code>, prefer root-relative paths once the site lives at the domain root, rename files whose case differs from the reference, and replace spaces in filenames with hyphens. One extra trap: templates often ship a <code>demo</code> image folder used only in marketing screenshots, so check each folder against the Network tab before deleting anything.</p>

<h2 id="images">Images: the slowest part of most launches</h2>
<p>Template authors sell screenshots, so hero images are often 3,000 to 5,000 pixels wide and several megabytes each. On office fibre you never notice. On a visitor's 4G in Lahore, Karachi or Multan, a five-megabyte banner is a multi-second wait, and a page with fifteen of them exceeds 30 MB before a word is read.</p>
<ol>
<li><b>List the weight of every file</b> and deal with the ten largest first; they are usually most of the total.</li>
<li><b>Resize to the size actually displayed.</b> A background shown across a 1,920-pixel screen does not need 4,000 pixels, and a thumbnail slot needs far less than the photo pasted into it.</li>
<li><b>Convert photographs to WebP,</b> with a JPEG fallback in a picture element if you support older browsers; logos and flat illustrations belong in SVG rather than PNG.</li>
<li><b>Compress after resizing,</b> not before.</li>
<li><b>Add width and height attributes</b> so the layout does not jump as images arrive, and <b>lazy-load below-the-fold images</b> so the footer gallery does not compete with the first screen.</li>
<li><b>Write alt text</b> for meaningful images and leave it empty on decorative ones.</li>
</ol>
<p>Keep file names stable, since renaming means editing every reference, and test the finished page on a phone over mobile data rather than Wi-Fi.</p>
<div class="bt-callout bt-callout--ok"><p><b>Rule of thumb:</b> a prepared business page should load its visible content from a few hundred kilobytes of HTML, CSS and JavaScript plus screen-sized images. If the total runs to tens of megabytes, the preparation is the problem, not the template.</p></div>

<h2 id="fonts">Fonts, responsiveness and loading</h2>
<p>Licensing comes first. A font file inside the assets folder is licensed by whoever made it, and a template licence does not automatically transfer a desktop font licence for web use. Read the template documentation and the font's own licence; open licences such as SIL Open Font License cover web embedding, and a brand font licensed separately should be paid for rather than copied from another site.</p>
<p>Self-hosting versus a CDN is a real trade-off. Self-hosting means placing the files in your assets folder, declaring them with a font-face rule and setting a long cache lifetime: you gain control and remove a third-party request, and take on updating the files yourself. A Google Fonts link tag is simpler and widely cached, but adds a dependency that can occasionally be slow or blocked.</p>
<p>Loading technique decides whether text flickers or disappears. Use <code>font-display: swap</code> so readable text appears immediately in a fallback face. Preload only the one file needed for the headline, subset if the site is Latin-only, and limit yourself to the weights you actually use. For Urdu or Arabic text, confirm the font really contains those glyphs and declare a fallback family for that script range, because missing characters render as empty boxes.</p>
<h3>Checking responsiveness for real</h3>
<p>A modern template is usually responsive already, but "usually" is not a test. Start with the viewport meta tag in the head: without it, mobile browsers render at a virtual desktop width and scale down, producing tiny text and sideways scrolling.</p>
<ul>
<li><b>Horizontal overflow</b> forces sideways scroll on a phone. Usual culprits: a table, a slider with fixed pixel widths, an embedded map, or a background wider than the viewport.</li>
<li><b>Touch targets</b> must work with a thumb; tight icon rows look tidy on a monitor and fail on a handset.</li>
<li><b>Font sizes:</b> body text under roughly 16 pixels is hard to read outdoors, which is how much of Pakistan browses.</li>
<li><b>Sticky headers</b> hide the heading an anchor link scrolled to, which needs scroll-margin handling.</li>
<li><b>Forms:</b> use the telephone input type for phone fields so the right keypad appears.</li>
<li><b>Video and embeds:</b> autoplay costs a visitor's data bundle.</li>
</ul>
<p>Test at three widths in the device toolbar, then on a real Android phone, which reveals emulator problems around small screens, low memory and slow connections.</p>

<h2 id="forms">The contact form that does not send anything</h2>
<p>This is the biggest surprise for anyone new to templates. The demo contact section looks functional: fields validate, the button animates, maybe a success message appears. But a plain HTML form with no server behind it goes nowhere. You have four honest options.</p>
<h3>Option 1: a hosted form endpoint</h3>
<p>Services such as Formspree, Web3Forms and Basin let you point the form's action at their URL, register your email address, and receive submissions forwarded to your inbox. No server code is needed, so it works on free static hosting. There is usually a free tier with a monthly submission cap and paid tiers above it, so confirm the current allowance on the provider's pricing page rather than trusting a blog figure [VERIFY: current free-tier submission limit and paid pricing of the form service you choose]. Enable the honeypot or captcha option on day one; a public form gets crawled by spam tools quickly.</p>
<h3>Option 2: a PHP mail script on your hosting</h3>
<p>If your host gives you PHP, a short script receives the posted fields and sends mail. This is the standard approach on Pakistani shared hosting and needs nothing extra to buy. Two conditions matter more than the code: the page must be served over HTTPS, because browsers expect a secure context before submitting, and the sending domain needs SPF authorising the server and DKIM signing the message, because mail generated by a web script looks suspicious otherwise. Send through authenticated SMTP rather than bare defaults, and check your spam folder while testing.</p>
<h3>Option 3: WhatsApp click-to-chat</h3>
<p>For most Pakistani small businesses this is the option that converts. Customers would rather message than fill a form, and the reply lands where they already are. Build the link like this:</p>
<p><code>https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Mujhe%20aapki%20service%20ke%20bare%20me%20maloomat%20chahiye.</code></p>
<p>The number is international format with no plus sign, spaces or dashes. The prefilled text is URL-encoded, so spaces become percent-20. Write the message in the language customers actually use, keep it short enough to read naturally when the chat opens, and place the button in the header, after the hero and in the footer, because one button at the bottom of a long page gets missed. A number printed on a public page is harvested by bulk-sending tools, so expect some junk messages.</p>
<h3>Option 4: mailto, and why it is weak</h3>
<p>A mailto link opens the visitor's own email program. Many phone users have no configured client, so the tap appears to do nothing. Use it as a secondary line under a WhatsApp button, never as the only route.</p>
<p>Whichever option you pick, test the enquiry path before telling anyone the site is live: submit from a phone on mobile data, check spam folders, and confirm the WhatsApp link opens a chat on both Android and iPhone. A launch announcement on a form that silently fails costs real enquiries.</p>

<h2 id="hosting">Choosing a host and uploading the files</h2>
<p>A static template runs almost anywhere, so the choice is about how you work, where your visitors are, and whether you need email on the same domain. Shared cPanel hosting costs a recurring fee charged in PKR or USD by local and regional providers, while static platforms offer a free tier that is plenty for a brochure site; confirm current prices and limits with the provider, because plan names and allowances move constantly [VERIFY: current PKR price of the shared hosting plan you choose, and the current limits of the free static tier].</p>
<table>
<thead><tr><th>Hosting style</th><th>What you get</th><th>Best for</th><th>Trade-offs</th></tr></thead>
<tbody>
<tr><td>cPanel shared hosting, local or regional provider</td><td>File Manager, FTP and SFTP, MySQL, PHP, mailboxes on your domain, one-click SSL</td><td>Pakistani business sites needing email, PHP forms and an owner who can edit files</td><td>Performance depends on how loaded the node is; support quality varies between providers</td></tr>
<tr><td>Free static hosting platform</td><td>Global CDN, automatic HTTPS, custom domain, Git or drag-and-drop deploys</td><td>Portfolios, student projects, landing pages, low-traffic sites</td><td>No PHP, so a form needs a hosted endpoint; usually no mailboxes; free-tier limits apply</td></tr>
<tr><td>VPS or cloud server</td><td>Root access, any stack, isolation from other customers</td><td>Higher traffic, applications, developers wanting control</td><td>You administer security, updates and backups yourself</td></tr>
<tr><td>Website builder subscription</td><td>Editor, templates and hosting bundled</td><td>Owners who insist on editing visually</td><td>Hard to migrate away; you cannot upload your own template</td></tr>
</tbody>
</table>
<p>Two notes for the Pakistani context. If you want yourname@yourdomain.pk on the same account, a cPanel-style host is the straightforward choice, so ask whether mailbox quota and spam filtering are included. And if your audience is mostly inside Pakistan, ask where the data centre sits before paying, because distance shows up in first-byte time on mobile networks.</p>
<h3>File Manager versus SFTP</h3>
<p>The cPanel File Manager is convenient for a few files or one stylesheet line, and unreliable for a whole folder: uploads interrupt, permissions come out wrong, and unzipping often leaves an extra directory level, so the site ends up at <code>public_html/template-folder/index.html</code> while the domain serves a default page. That single mistake causes a large share of "the host is broken" complaints. SFTP through FileZilla or WinSCP transfers the tree reliably, shows what landed, lets you set permissions deliberately and encrypts the session, unlike plain FTP.</p>

<h2 id="domain">Connecting the domain: records and propagation</h2>
<p>There are two ways to point a domain at a host, and beginners mix them up constantly. Changing the <b>nameservers</b> hands the whole DNS zone to the host: one change controls the site, mail and subdomains, which is convenient, but a careless edit there takes mail down with the site. Editing <b>individual records</b> at the current DNS provider touches only the A record or CNAME and leaves mail alone, which is safer when email already runs elsewhere.</p>
<table>
<thead><tr><th>Record</th><th>Points</th><th>Typical use</th></tr></thead>
<tbody>
<tr><td>A</td><td>A name to an IPv4 address</td><td>The website pointing at the server IP</td></tr>
<tr><td>AAAA</td><td>A name to an IPv6 address</td><td>IPv6 reachability, alongside the A record</td></tr>
<tr><td>CNAME</td><td>A name to another name, never to an IP</td><td>Subdomains such as shop or blog; some static platforms connect the apex through a CNAME-style or ALIAS mechanism</td></tr>
<tr><td>MX</td><td>Where mail for the domain is delivered</td><td>Email hosting; changing this silently breaks the inbox</td></tr>
<tr><td>TXT</td><td>Free-form text</td><td>SPF, and domain verification for Google and other services</td></tr>
<tr><td>NS</td><td>Which servers answer for the domain</td><td>Delegating the whole zone to a host or DNS provider</td></tr>
</tbody>
</table>
<p>Propagation is not instant and not broken when it lags. DNS answers are cached at several layers for the period set by each record's TTL, so after a change some visitors see the new server while others still see the old one. Plan for hours rather than minutes, and test from a phone on mobile data, because your router and your own machine both cache.</p>
<p>Three common mistakes: leaving the domain parked at the registrar and wondering why nothing appears; changing nameservers after configuring mail on the old provider, which drops the MX records; and forgetting the www variant, so both <b>yourdomain.pk</b> and <b>www.yourdomain.pk</b> must resolve, with one redirecting to the other rather than serving duplicate content. If a Saudi or UAE client is waiting on the site, their clock runs two to four hours behind Pakistan, so a change made at 6pm in Lahore reaches them mid-afternoon.</p>

<h2 id="ssl">HTTPS: free SSL, then forcing it properly</h2>
<p>HTTPS is not optional: browsers label plain HTTP as not secure, most form submissions need a secure context, and ranking favours encrypted sites. Encryption used to mean buying a certificate; today it is free through Let's Encrypt and ZeroSSL, issued automatically by most cPanel hosts via AutoSSL or a Let's Encrypt button, or provided by static platforms. Cloudflare also terminates TLS free in front of your site and adds a CDN, which is often the simplest fix when a host's own renewal keeps failing.</p>
<ol>
<li>Issue the certificate and confirm it covers both the apex domain and the www variant, since a certificate for one name leaves the other warning.</li>
<li>Install the private key and the intermediate chain together; a partial chain looks fine in Chrome and errors in other clients and in WhatsApp link previews.</li>
<li>Switch hardcoded http links to https, or use root-relative internal links so the issue cannot recur.</li>
<li>Only then add the redirect that forces https and one canonical hostname.</li>
<li>If you sit behind Cloudflare, use Full (strict) encryption, not Flexible, which talks to the server over plain HTTP and loops when the server redirects to HTTPS.</li>
</ol>
<p>Forcing HTTPS and choosing one hostname is done in <code>.htaccess</code> with mod_rewrite rules on Apache-based hosting; static platforms call it enforced HTTPS or a hostname redirect, and Cloudflare has an Always Use HTTPS toggle. Test all four combinations afterwards: http with www, http without, https with www, https without. Exactly one should display the page, and the other three should reach it through a single redirect each.</p>
<div class="bt-callout bt-callout--warn"><p><b>Mixed content is the classic after-SSL bug.</b> If the padlock is missing or the browser warns that part of the page came over HTTP, some image, script or stylesheet still carries an explicit http address. Search the HTML for it and fix each hit; the console names them.</p></div>

<h2 id="polish">Icons, social previews, 404 and caching</h2>
<p><b>Favicon and touch icons.</b> Replace the template placeholder with a square PNG or SVG plus the browser-tab and touch-icon sizes, declared in the head.</p>
<p><b>Title, description and Open Graph per page.</b> Every page needs its own title tag and meta description, then the social tags: og:title, og:description, og:url and og:image. Without an og:image, a link shared in a WhatsApp group shows bare text or a random screenshot. Because so much Pakistani traffic arrives through WhatsApp and Facebook shares rather than Google, this is a conversion detail, not decoration. The preview image must be a real hosted file referenced by full URL and reachable without a login; test it by sending the link to your own phone.</p>
<p><b>A custom 404 page.</b> Typo links happen and old URLs die. A branded 404 offering home, services and contact keeps the visitor; a raw server error loses them. Declare it in <code>.htaccess</code> on cPanel or in the platform's error-page setting, and keep the status code 404 rather than serving a fake page with 200, because a soft 404 confuses search engines.</p>
<p><b>Caching and compression.</b> Set expiry headers so CSS, JavaScript and images are cached on return visits, enable gzip or brotli on text files, and version asset filenames when you change them so returning visitors get the new file.</p>
<h3>Analytics, Search Console and SEO basics</h3>
<p>Add a measurement tag for Google Analytics, or a lighter privacy-focused alternative, once in the template head rather than pasted into every copy. Verify ownership in Google Search Console through the DNS TXT record or an HTML file at the root, and submit your sitemap there. Search Console shows which queries bring people over, which pages are indexed, crawl errors and mobile usability problems. If a new domain shows nothing after a fortnight, suspect a blocking rule: a leftover noindex tag, a Disallow line copied from a development robots.txt, or a host-level "search engine visible" toggle switched off.</p>
<p>Then the basics a template rarely ships with done properly:</p>
<ul>
<li><b>One H1 per page</b> describing that page, with a logical heading hierarchy beneath it, rather than headings chosen for visual size.</li>
<li><b>Unique title and description per page;</b> copied pages inherit identical metadata, which is why a five-page template shows the same sentence in every result.</li>
<li><b>Descriptive URLs</b> such as <code>/services.html</code> rather than <code>/page2.html</code>, and one canonical version once the www question is settled.</li>
<li><b>Alt text</b> written for a person, not stuffed with keywords, and <b>internal links</b> between related pages so a crawler finds more than the homepage.</li>
<li><b>sitemap.xml</b> listing the real pages, submitted in Search Console, plus a <b>robots.txt</b> that allows those pages and does not accidentally block the assets folder.</li>
<li><b>Structured data</b> for a business: name, address, phone, opening hours and area served, matching what appears visibly on the page.</li>
</ul>
<p>None of this is a trick to rank; it is minimum legibility. A clean static template with accurate metadata, fast images and a sitemap beats a slow, badly labelled site on a popular platform.</p>
<h3>Launch checklist</h3>
<ol>
<li>Back up the original template folder and keep the licence file.</li>
<li>Confirm every page loads with no red lines in the browser console.</li>
<li>Standardise on one path style and match file-name case to the references.</li>
<li>Verify <code>index.html</code> sits at the root of <code>public_html</code> with <code>assets</code> beside it.</li>
<li>Resize, compress and convert images; add dimensions, alt text and lazy-loading.</li>
<li>Audit fonts: licence confirmed, weights limited, hosting choice made, swap enabled.</li>
<li>Confirm the viewport tag and test at three widths plus one real Android phone.</li>
<li>Replace the dummy form with a hosted endpoint, a PHP script with authenticated SMTP, or a WhatsApp click-to-chat link, and add spam protection.</li>
<li>Submit the enquiry path from a phone on mobile data and check the spam folder.</li>
<li>Remove demo content, lorem ipsum, placeholder testimonials, dead links and sample images.</li>
<li>Give every page its own title, description and heading structure.</li>
<li>Add favicon, touch icon and a real og:image, then test a share preview on a phone.</li>
<li>Upload the whole folder over SFTP, or zip and extract carefully through File Manager.</li>
<li>Point the domain through nameservers or a single A or CNAME record, handling www and non-www.</li>
<li>Issue free SSL, install on both hostnames, fix mixed content, then force HTTPS.</li>
<li>Add a custom 404 page, caching headers and compression.</li>
<li>Install analytics, verify Search Console, upload sitemap.xml and robots.txt, submit the sitemap.</li>
<li>Check the site on mobile data and from outside your own network.</li>
<li>Take a fresh backup and store host, FTP and registrar logins in one password manager entry.</li>
</ol>

<h2 id="handoff">When to hand it to a developer instead</h2>
<p>A template plus this checklist handles a portfolio, a landing page, a restaurant menu, a student project and a small business brochure site comfortably. The effort stops being worthwhile when the site must remember things about visitors, or let someone other than you change content.</p>
<table>
<thead><tr><th>Requirement</th><th>Static template</th><th>What it needs instead</th></tr></thead>
<tbody>
<tr><td>Owner edits prices, menus or articles without coding</td><td>Poor fit; every change is a file edit and re-upload</td><td>A CMS, or a headless content source with a build step</td></tr>
<tr><td>Online booking with real availability</td><td>Not possible alone</td><td>Booking system with a database and calendar logic</td></tr>
<tr><td>Customer accounts, orders, invoices, stock</td><td>Not possible</td><td>E-commerce or an ERP-type business system</td></tr>
<tr><td>Many pages sharing headers and footers</td><td>Repetitive; one nav change touches every file</td><td>A site generator or templating layer</td></tr>
<tr><td>Payment processing</td><td>Never on static files</td><td>A gateway integration plus server-side verification</td></tr>
<tr><td>Enquiries routed to staff with records and follow-ups</td><td>Form forwarding only</td><td>A small CRM or portal with tracking</td></tr>
</tbody>
</table>
<p>The dividing line is repetition and data. "Update this paragraph once a year" is cheaper as a template. "Twenty branch managers update their own prices weekly" is expensive as a template, because you become the bottleneck. Buying a nulled premium template to dodge a development cost is a different category altogether: modified files routinely carry hidden backdoors, and the saving disappears in the first cleanup bill.</p>

<h2 id="final">The short version</h2>
<p>Take the whole folder, not just the HTML. Fix paths before judging the design. Shrink the images, because that is where the speed is. Give the form a real destination or replace it with a WhatsApp button, since that is what Pakistani customers actually use. Upload everything to the correct root, point the domain, get the free certificate, force HTTPS, then add the favicon, the social preview image, the 404 page, analytics and a sitemap. Work down the checklist and the site looks finished rather than downloaded.</p>
<h2 id="recovery">If the live site gets hacked after launch</h2>
<p>Static sites break too: an FTP password leaked in another breach, a hosting account compromise, a defaced <code>index.html</code>, spam links injected into a footer, or a folder deleted during a careless migration. Whatever the cause, that is a service we run every week — <a href="/recovery.html">hacked website recovery</a>. We take the site offline, work from a copy, restore the files from a clean source or a backup, remove anything that was added, rotate the credentials that let the intruder in, then put HTTPS and the correct permissions back before it goes live again.</p>
<p>Then comes the part a template launch usually skips: ongoing website security as a service. Off-site backups that are tested by restoring them, file-change alerts so a modified page is caught the same day, login and FTP hardening, uptime and malware monitoring, plus a named person to message when the site misbehaves. A fixed monthly fee rather than an emergency rate, and it can start the same week you launch. Details on the <a href="/recovery.html">recovery page</a>, or send the URL through <a href="/contact.html">contact</a> for a free look.</p>
<div class="bt-callout bt-callout--ok"><p><b>Launch-day rule:</b> a site is only as safe as its weakest credential. Set up a backup that restores, an alert that fires when a file changes, and a forced-HTTPS redirect before you tell anyone the URL — the rest of this checklist is polish.</p></div>
`,
    faqs: [
      { q: "Why does my HTML template look broken when I open it?", a: "Almost always a path problem. The template expects its assets folder to sit next to the HTML file, so moving or uploading only index.html breaks every CSS, JavaScript and image reference. Keep the whole folder together, then check the browser console and Network tab, which name the exact file that is missing." },
      { q: "Can I host an HTML template website for free?", a: "Yes. Static hosting platforms serve HTML, CSS, JavaScript and images on a free tier with automatic HTTPS and a custom domain. The limits are that PHP does not run, so a contact form needs a hosted form endpoint or a WhatsApp link, and you generally do not get mailboxes on your own domain." },
      { q: "How do I make the contact form in a template actually send email?", a: "A plain HTML form has no backend, so pick one of three routes: point the form action at a hosted form service, add a short PHP mailer script on cPanel hosting with authenticated SMTP and SPF and DKIM set up, or replace the form with a wa.me WhatsApp click-to-chat link carrying a prefilled message. Test from a phone on mobile data and check spam before announcing the site." },
      { q: "How long does a domain take to connect to a new host?", a: "DNS changes spread gradually because records are cached for the period set by their TTL, so allow hours rather than minutes and expect some networks to lag further. Test from a phone on mobile data rather than only your own Wi-Fi, and if you manage mail on the domain, change only the A record instead of the nameservers so the MX records stay untouched." },
      { q: "Do I need a developer to turn a template into a website?", a: "Not for a small static site: fixing paths, optimising images, wiring a contact route, uploading, connecting the domain and enabling SSL are all checklist tasks. Bring in a developer when the site needs a CMS, bookings, customer accounts, payments, or content that non-technical staff update themselves." }
    ],
    related: [
      ["/blog/free-hosting-static-website.html", "Free hosting for a static website"],
      ["/blog/how-to-host-website-free-pakistan.html", "How to host a website free in Pakistan"],
      ["/blog/domain-vs-hosting-explained.html", "Domain vs hosting explained"],
      ["/blog/free-ssl-certificate-guide.html", "Free SSL certificate guide"]
    ],
    cta: { h: "Template launched — and hacked, broken or offline?", p: "We take an HTML template and launch it properly: paths fixed, images compressed, working WhatsApp or form enquiries, domain, SSL and SEO basics done. If a live site is hacked we recover it whatever the cause — defacement, spam links, stolen FTP, deleted files — and website security is an ongoing service too: tested backups, file-change alerts, hardening and monitoring. We also build business websites, booking systems and ERP software in Lahore at fixed package prices.", href: "https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Mere%20paas%20HTML%20template%20hai%2C%20usay%20live%20website%20banane%20aur%20hosting%20set%20karwane%20ke%20liye%20madad%20chahiye.", label: "Message on WhatsApp" }
  }
];
