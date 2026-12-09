"use strict";
/* Dev cluster A — two developer-facing recovery guides: hardening a WordPress
   site that keeps getting re-infected, and diagnosing the database connection
   error on Pakistani shared hosting. Body is trusted static HTML. */
module.exports = [
  {
    slug: "wordpress-site-keeps-getting-hacked-hardening",
    title: "WordPress Site Keeps Getting Hacked? Hardening Guide",
    h1: "WordPress Site Keeps Getting Hacked? The Hardening Order That Stops Repeat Infections",
    desc: "Your WordPress site keeps getting hacked after cleanup? A hardening order for permissions, keys, logins, backups and monitoring on shared hosting.",
    kw: "wordpress site keeps getting hacked, wordpress keeps getting hacked again, hacked again after cleanup, wordpress security hardening, stop reinfection wordpress, wordpress file permissions 755 644, wp-config salts, disallow_file_edit, sftp instead of ftp, wordfence scan, wp-cli security scan, htaccess hardening wordpress, xmlrpc abuse, hosting waf pakistan, file change monitoring",
    category: "Website Recovery",
    cluster: "trending",
    theme: "security",
    themeLabel: "Website security · hardening",
    themeHint: "Stop repeat infections, file permissions, keys and monitoring",
    date: "2026-11-15",
    read: 21,
    image: "service-cms",
    imageAlt: "Hardening a WordPress installation on Pakistani shared hosting after repeat hacks",
    intro: "If your WordPress site keeps getting hacked after every cleanup, the malware removal worked and the access did not. A reinfection means something is still writable, still authenticated or still unpatched. Work in this order: confirm the compromise is really gone, take fresh keys, lock the filesystem so an attacker cannot write, close the login surface, move from FTP to SFTP, then add backups, monitoring and a monthly review. Most repeat hacks on Pakistani shared hosting come from reused credentials, world-writable files, an old plugin left installed, or another account on the same server.",
    body: `
<p>If your WordPress site keeps getting hacked even after a proper cleanup, the malware removal worked and the access did not. Hardening is the half of the job that decides whether you are doing this again next month, and it is a sequence rather than a plugin install. Below is the order we work in on Pakistani shared hosting: confirm the infection is gone, take fresh keys, lock the filesystem, shrink the login surface, replace FTP with SFTP, then add backups, monitoring and a monthly review.</p>

<h2 id="loop">Why a cleaned site gets hacked again</h2>
<p>If your WordPress site keeps getting hacked after a professional cleanup, the malware removal probably worked and the access did not. A hack has two halves: the payload that was written, and the access that allowed the write. Cleanup deals with the first half. Only hardening deals with the second, and hardening has to be done deliberately, in the right order, on a server you control.</p>
<p>There are five recurring causes behind reinfection, and almost every case we see falls into one of them:</p>
<ul>
<li><b>The entry point was never identified.</b> The spam pages were deleted, but the vulnerable plugin that created them stayed installed, or stayed updated only partially.</li>
<li><b>Credentials are still valid somewhere.</b> An old admin session, a saved FTP password in a shared office computer, a hosting password reused across twelve sites, or a database user with an unchanged password.</li>
<li><b>The filesystem is writable by the web user.</b> If PHP runs as the same user that owns the files, any code execution bug becomes a file write anywhere in the account.</li>
<li><b>A backdoor survived in an unexpected place.</b> Must-use plugins, mu-plugins drop-ins, an <code>auto_prepend_file</code> line in php.ini, a scheduled cron event, or a rogue admin user with a plausible name.</li>
<li><b>The server itself is the problem.</b> On a cheap shared package, one noisy neighbour account can carry a shell that reaches other accounts if the host does not isolate them.</li>
</ul>
<p>The practical consequence: hardening is not a plugin install. It is a sequence of small, boring changes that remove the ability to write, log in, or reuse a secret. Do them in the order below and each step makes the next one safer.</p>

<h2 id="confirm">Step one: confirm the old infection is actually gone</h2>
<p>Do not start hardening on an infected copy. Every permission you set and every key you rotate is wasted if the attacker still has a live path.</p>
<ol>
<li><b>Take a fresh full backup</b> of files and database, and keep one copy off the server. Note the date on it; you will want to know which snapshot predates which incident.</li>
<li><b>Compare core files against official checksums.</b> From SSH or the cPanel terminal, download the matching WordPress release and diff the core directories. Files that differ and are not yours are the shortlist.</li>
<li><b>Search for the usual payload patterns</b> in uploads, themes and plugins: encoded eval chains, <code>gzinflate</code>, <code>str_rot13</code>, long base64 strings, files with double extensions such as <code>image.jpg.php</code>, and PHP files inside <code>wp-content/uploads</code>.</li>
<li><b>List every file modified in the incident window.</b> Sort by modification time and compare with your own update log. Anything changed at 3am that you did not touch is evidence.</li>
<li><b>Check the users table directly,</b> not just the dashboard list, including users with no visible posts and roles you did not create.</li>
<li><b>Read <code>wp-config.php</code> and <code>.htaccess</code> line by line.</b> Injected proxy settings, extra <code>require</code> statements, hidden rewrite rules and rogue redirect blocks all live here.</li>
<li><b>Look for scheduled tasks</b> in cron, in <code>wp_cron</code> events and in the host's cron journal that fetch remote payloads or re-write files.</li>
</ol>
<div class="bt-callout bt-callout--warn"><p><b>Do not restore an old backup to "get rid of" malware.</b> Backups taken before an attack are clean, but backups taken a week after the first intrusion already contain the backdoor. Until you know when the compromise started, every recent backup is suspect.</p></div>

<h2 id="keys">Step two: fresh keys, because a copied password is still copied</h2>
<p>Rotating secrets sounds trivial and is the single most commonly skipped step. Rotate them from a device you believe is clean, and rotate all of them in one sitting rather than over a week.</p>
<table>
<thead><tr><th>Secret</th><th>Where it lives</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>WordPress admin password</td><td>Users table</td><td>Long, unique, generated; never reused on hosting or email</td></tr>
<tr><td>All other CMS accounts</td><td>Users table</td><td>Delete unknown users, demote editors who do not need it, reset every remaining password</td></tr>
<tr><td>Database user password</td><td><code>wp-config.php</code> plus hosting panel</td><td>Change in the panel, then update the config file in the same minute</td></tr>
<tr><td>Security salts</td><td><code>wp-config.php</code></td><td>Regenerate all eight keys; existing cookies and nonces stop working</td></tr>
<tr><td>cPanel and FTP password</td><td>Hosting account</td><td>Change both; they are often the same password in practice</td></tr>
<tr><td>Hosting portal and billing login</td><td>Host's website</td><td>Change and enable two-factor; this is where a site gets deleted, not hacked</td></tr>
<tr><td>Email accounts</td><td>Mailbox or workspace</td><td>Reset the admin's mailbox password; a password-reset flow that lands in a stolen inbox beats most exploits</td></tr>
<tr><td>API tokens and payment keys</td><td>Plugins, themes, custom code</td><td>Revoke and reissue anything stored on the server</td></tr>
</tbody>
</table>
<h3>The salts people forget</h3>
<p>WordPress stores eight keys in <code>wp-config.php</code>: <code>AUTH_KEY</code>, <code>SECURE_AUTH_KEY</code>, <code>LOGGED_IN_KEY</code>, <code>NONCE_KEY</code> and their four <code>*_SALT</code> partners. They sign cookies and nonces. If an attacker copied your config file, changing the admin password alone does not invalidate a stolen cookie; regenerating the salts does. Generate fresh values from the official WordPress salt service, paste all eight lines, and save the new config through SFTP rather than the file manager.</p>
<p>One caution: regenerating salts logs everyone out, including you, and invalidates any open form nonce. Do it outside office hours and tell the team to log in again.</p>

<h2 id="permissions">Step three: make the filesystem unwritable</h2>
<p>This is the step that separates a hardened site from a scanned one. If the web process cannot write to your PHP files, a code-execution bug stops being a full compromise.</p>
<ol>
<li><b>Directories to 755, files to 644.</b> From the account root, apply 755 to every directory and 644 to every file with two <code>find</code> commands. Some hosts restrict the <code>-exec</code> syntax; use the cPanel file manager or a script your host supports.</li>
<li><b>No 777 anywhere.</b> A directory set to 777 is an open invitation and is usually the mark of someone who fixed a permission error by removing all protection. Find them with <code>find . -perm 777</code> and fix the underlying ownership instead.</li>
<li><b>Config files tighter than the rest.</b> Set <code>wp-config.php</code> to 440 or 400. If the site breaks with a white screen, relax to 640 and check what group the web user needs; hosts differ here.</li>
<li><b>Ownership matters more than mode.</b> Files should be owned by the account user that PHP runs as. Ask your host which user runs PHP for your package; on some setups it is the account user, on others a shared pool user, and that changes what "not writable by the web user" can even mean.</li>
<li><b>Keep one writable path.</b> <code>wp-content/uploads</code> must stay writable so images can be uploaded. Everything else should be read-only to PHP.</li>
</ol>
<h3>Which folders must stay writable</h3>
<table>
<thead><tr><th>Path</th><th>Writable by PHP?</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>WordPress core files</td><td>No</td><td>Update through SSH/WP-CLI or ask the host; disable dashboard updates</td></tr>
<tr><td><code>wp-content/plugins</code> and <code>themes</code></td><td>No</td><td>Install and update from a staging copy, then deploy</td></tr>
<tr><td><code>wp-content/uploads</code></td><td>Yes</td><td>Required, and therefore must not execute PHP</td></tr>
<tr><td><code>wp-content/upgrade</code>, <code>wp-content/temp</code></td><td>Yes, temporarily</td><td>Only during an update; delete leftover install copies afterwards</td></tr>
<tr><td><code>wp-config.php</code></td><td>No</td><td>440 or 400; edit over SFTP only</td></tr>
<tr><td><code>.htaccess</code></td><td>No</td><td>Otherwise a hacker rewrites your redirects in one request</td></tr>
<tr><td>Cache and session folders</td><td>Yes</td><td>Keep them outside the document root where the plugin allows it</td></tr>
</tbody>
</table>
<div class="bt-callout bt-callout--ok"><p><b>Test it properly:</b> after tightening permissions, upload an image through the dashboard, run an update from staging, and try to load a test PHP file placed inside <code>uploads</code>. If that last attempt executes, the lock-down is incomplete.</p></div>

<h2 id="editing">Step four: switch off the built-in editors</h2>
<p>An attacker who reaches the dashboard already has everything they need from a theme editor. Removing that ability costs one line.</p>
<ol>
<li>Add <code>define('DISALLOW_FILE_EDIT', true);</code> to <code>wp-config.php</code>. This removes Appearance → Theme File Editor and the plugin editor.</li>
<li>Consider <code>define('DISALLOW_FILE_MODS', true);</code> on business sites where updates are deployed rather than clicked. It also blocks installing plugins and themes from the dashboard, so updates go through your normal process.</li>
<li>Set <code>define('WP_DEBUG', false);</code> and <code>define('WP_DEBUG_DISPLAY', false);</code> in production. Debug output leaks paths, query structure and plugin names to anyone who triggers an error page.</li>
<li>Force SSL for the admin and logins: <code>define('FORCE_SSL_ADMIN', true);</code> once HTTPS is working reliably on the whole domain.</li>
</ol>
<p>Developers dislike these constants because they slow down quick edits. That is exactly the point. The right answer is a staging site or a local copy where editing is fast, and a live server where it is not.</p>

<h2 id="ftp">Step five: kill FTP, use SFTP</h2>
<p>Plain FTP sends the username and password in clear text across the network. On a shared machine, a café network or a compromised office router, those credentials are collectable. Then someone logs in "as you" and the file timestamps look completely normal, which is why FTP-based intrusions are so hard to spot in the logs.</p>
<ol>
<li>Use SFTP (SSH file transfer) with the same hosting account credentials, or better, an SSH key if your host supports it. In FileZilla choose the SFTP protocol and port supplied by the host.</li>
<li>Turn off plain FTP in the hosting panel if the host exposes that toggle.</li>
<li>Never save passwords in an FTP client on a shared or public computer. Use a password manager and re-enter per session.</li>
<li>Do not leave phpMyAdmin or file-manager sessions open in a shared office browser; both give full write access.</li>
<li>After moving to SFTP, change the hosting password again, since the old one may have travelled in clear text for years.</li>
</ol>

<h2 id="login">Step six: shrink the login surface</h2>
<p>Most automated attacks target <code>wp-login.php</code> and <code>xmlrpc.php</code> all day, every day. You cannot stop the attempts, but you can make each one worthless.</p>
<ul>
<li><b>Two-factor authentication on every account that can publish.</b> Not just the main admin: any author who can post content, and any account with a plugin that touches settings. Use an authenticator app or a hardware key rather than SMS where possible.</li>
<li><b>Never share an administrator login.</b> Give each person their own account with the lowest role that works. Shared credentials mean you can never tell whose session was taken.</li>
<li><b>Limit login attempts</b> with a plugin or host feature, and prefer rate limiting that also protects <code>xmlrpc.php</code> and password-reset flows.</li>
<li><b>Strong, unique passwords</b> generated and stored in a password manager. A sixteen-character random password defeats a dictionary run without any additional plugin.</li>
<li><b>Log out all sessions</b> after the credential rotation, so an old cookie cannot ride along.</li>
</ul>
<h3>xmlrpc.php and pingback abuse</h3>
<p><code>xmlrpc.php</code> powers legitimate features: the WordPress mobile app, Jetpack-style connections and trackbacks. It is also used for brute-force amplification, because one request can test hundreds of passwords, and for pingback DDoS, where your site is asked to POST to a victim's URL while appearing friendly.</p>
<ol>
<li>Decide whether you use it. If not, block access to <code>xmlrpc.php</code> in <code>.htaccess</code> or at the hosting WAF.</li>
<li>If you must keep it, block the pingback and multicall methods specifically rather than killing the whole file.</li>
<li>Disable pingbacks and trackbacks in Discussion settings; they are rarely worth the noise today.</li>
<li>Watch the access log for large POST requests to <code>xmlrpc.php</code>; that is the fingerprint of both abuse types.</li>
</ol>

<h2 id="htaccess">Step seven: .htaccess hardening</h2>
<p>On Apache and LiteSpeed servers — which is nearly every cPanel package in Pakistan — <code>.htaccess</code> is where several defences live at once. Add rules deliberately, test after each one, and keep a copy of the working file outside the server, because a bad rule takes the whole site down with a 500 error.</p>
<ul>
<li><b>Block PHP execution in uploads.</b> A rule that denies access to PHP files inside <code>wp-content/uploads</code> turns a successful file upload into a dead end.</li>
<li><b>Protect <code>wp-config.php</code> and <code>.htaccess</code> themselves</b> with a deny rule so they cannot be fetched over HTTP.</li>
<li><b>Disable directory listing</b> with <code>Options -Indexes</code> so backups and leftover installers are not browsable.</li>
<li><b>Guard <code>wp-login.php</code></b> by IP allow-list if your office or shop has a fixed address, or expect it to be hammered continuously if you do not.</li>
<li><b>Add basic security headers</b> — a restrictive <code>X-Frame-Options</code>, <code>X-Content-Type-Options: nosniff</code> and a Referrer-Policy — to reduce clickjacking and MIME confusion.</li>
<li><b>Remove the generator version meta tag</b> and any exposed readme licence files that tell a scanner which release you run.</li>
</ul>
<div class="bt-callout bt-callout--warn"><p><b>Before editing <code>.htaccess</code>,</b> download the current file and keep it locally. One mistyped rule produces a site-wide 500 error, and if you are locked out of the dashboard you will be fixing it through the hosting panel at the worst possible moment.</p></div>

<h2 id="scan">Step eight: scan properly, with WP-CLI and Wordfence</h2>
<p>A scanner finds suspicious files; it does not decide what is legitimate. Use two independent sources of truth and compare.</p>
<h3>Command-line checks</h3>
<ol>
<li><code>wp core verify-checksums</code> — compares core files against WordPress.org hashes and lists any that differ.</li>
<li><code>wp plugin verify-checksums --all</code> — the same for installed plugins, which catches modified plugin files that a theme-only review would miss.</li>
<li><code>wp user list --role=administrator</code> and <code>wp user list --fields=user_login,user_email,user_registered,roles</code> — audit accounts faster than clicking through the dashboard.</li>
<li><code>wp transient delete --all</code> and <code>wp cache flush</code> after a cleanup, so stale data does not hide the result.</li>
<li><code>wp db check</code> and, if advised, <code>wp db repair</code> — see our guide to the database connection error for how to use these safely.</li>
<li>Vulnerability awareness: WP-CLI itself is not a vulnerability database. To find out whether a specific installed version has a known issue, check the plugin's changelog and the official WordPress advisory sources, and treat any third-party "security scan" command as a helper, not an authority. [VERIFY: which WP-CLI security or vulnerability packages your host allows]</li>
</ol>
<h3>A scanner as a second opinion</h3>
<p>Wordfence or an equivalent scanner adds value in three places: signature matching for known malware, a firewall in front of WordPress, and a file-integrity comparison against WordPress.org. Keep the scan schedule running weekly rather than doing one panic scan after an incident, and remember that its recommendations are generic. Do not let a plugin silently block IP ranges your customers actually use.</p>

<h2 id="plugins">Step nine: plugin and vulnerability management</h2>
<p>Repeat infections almost always trace back to the plugin list. Cleaning it up is the highest-value hour you will spend.</p>
<ol>
<li><b>Inventory everything.</b> Export the plugin and theme list with versions. Anyone who cannot say what is installed cannot secure it.</li>
<li><b>Remove anything unused.</b> A deactivated plugin with a known vulnerability is still exploitable in many cases. Delete it, do not just deactivate.</li>
<li><b>Delete nulled premium software.</b> Nulled themes and plugins are the single most reliable way to get infected twice, because the "free" copy ships with a payload baked in.</li>
<li><b>Check maintenance status.</b> A plugin not updated in a long time, with unresolved support forum reports, is a liability. Replace it with a maintained alternative rather than hoping.</li>
<li><b>Update in a routine, on staging.</b> Core, plugins and themes on a schedule, tested on a staging copy first so an update never breaks the live site.</li>
<li><b>Keep a change log.</b> One line per change with the date. When a hack happens, the log tells you the incident window in seconds.</li>
<li><b>Track vulnerabilities from named sources.</b> Check the official WordPress plugin advisories and your host's security notices before an emergency, not after. [VERIFY: current advisory sources you want to follow]</li>
</ol>

<h2 id="prefix">Step ten: table prefix, database users and least privilege</h2>
<p>Changing the WordPress table prefix from the default <code>wp_</code> is a modest measure. It removes the easy guesses a sloppy script relies on, and it matters most on shared servers where a poorly isolated tool can enumerate common table names. It is not a substitute for anything else on this list.</p>
<ol>
<li>Back up the database first, and confirm you can restore it.</li>
<li>Rename the tables in phpMyAdmin or with a search-and-replace-aware tool, updating every table name and the relevant <code>options</code> and <code>usermeta</code> rows.</li>
<li>Change <code>$table_prefix</code> in <code>wp-config.php</code> to match.</li>
<li>Clear caches, log in again and click through the dashboard, media library and permalinks.</li>
</ol>
<p>The bigger database win is privilege: give WordPress's database user only the rights it needs. Many shared panels create that user with broad rights by default; ask your host whether you can narrow them, and never reuse the database password as the hosting password.</p>

<h2 id="hosting">Step eleven: hosting-level defence and the noisy neighbour</h2>
<p>On a Pakistani shared package, part of your security belongs to the host and is not something a plugin can replace.</p>
<ul>
<li><b>Account isolation.</b> Ask directly whether the platform isolates each account so one compromised site cannot read another's files. If the answer is vague, that is your answer.</li>
<li><b>Hosting WAF.</b> A Web Application Firewall in front of the account blocks common exploit patterns before PHP sees them. Enable it and check that it does not break your forms.</li>
<li><b>Server-side malware scanning</b> at the platform level, with automatic PHP execution blocking in uploads where offered.</li>
<li><b>PHP version.</b> Run a supported PHP release; ask your host which versions they maintain rather than guessing a number. [VERIFY: currently supported PHP versions on your plan]</li>
<li><b>Free SSL and forced HTTPS.</b> See our SSL certificate guide for setting this up correctly without a redirect loop.</li>
<li><b>Real backups.</b> Host-side daily backups are useful, but they are not off-site until you hold a copy yourself.</li>
<li><b>SSH and SFTP availability.</b> If your package gives neither, you are limited in how well you can respond to an incident.</li>
</ul>
<p>If the same site is compromised repeatedly and the host cannot explain isolation, moving to a better package or a VPS you administer is a rational decision, not an upgrade for its own sake. Sometimes the cheapest way to stop getting hacked is to stop sharing a server with whoever keeps hacking you.</p>

<h2 id="backups">Step twelve: off-site backups you can actually restore</h2>
<p>A backup you have never restored is a file, not a recovery plan.</p>
<ol>
<li>Daily database backups and weekly full-file backups for a typical brochure site; daily full backups for a store with orders.</li>
<li>Keep at least one copy off the server, in storage the hosting account cannot write to. If ransomware or a malicious plugin can reach it, so can an attacker.</li>
<li>Retain enough history to go back before the first incident. If you only keep the last seven days and the compromise began eight days ago, every copy is infected.</li>
<li>Test a restore quarterly on a staging or local copy, and record how long it took and what broke.</li>
<li>Store the export outside the document root, never in a publicly reachable folder with a guessable name.</li>
</ol>

<h2 id="monitor">Step thirteen: monitoring, so you hear about it first</h2>
<p>Every reinfection we investigated had a window of days or weeks between the write and the owner noticing. Monitoring closes that window.</p>
<table>
<thead><tr><th>Monitor</th><th>What it catches</th><th>Practical setup</th></tr></thead>
<tbody>
<tr><td>Uptime checks</td><td>Defacement, a blank page, a redirect loop, a suspended account</td><td>External check every few minutes alerting to WhatsApp or email</td></tr>
<tr><td>File-change detection</td><td>A new PHP file in uploads, a modified core file, a rewritten <code>.htaccess</code></td><td>Integrity monitor in your security plugin, or a nightly hash comparison via WP-CLI</td></tr>
<tr><td>Admin user alerts</td><td>A new account with publishing rights</td><td>Email on user creation; review weekly regardless</td></tr>
<tr><td>Plugin and theme version watch</td><td>An abandoned plugin becoming a known risk</td><td>Monthly inventory review against your change log</td></tr>
<tr><td>Google Search Console</td><td>Deceptive content warnings, a sudden spike in indexed pages</td><td>Check the security report monthly; treat it as a free early-warning system</td></tr>
<tr><td>Mail queue and sending volume</td><td>The site sending spam from your domain</td><td>Ask the host for queue alerts, or watch for bounce storms</td></tr>
<tr><td>Resource usage</td><td>Cryptominers, spam jobs, runaway cron</td><td>CPU and inode graphs in the hosting panel, checked monthly</td></tr>
</tbody>
</table>

<h2 id="gsc">Step fourteen: Google Search Console after a blacklist</h2>
<p>If the infection served spam or deceptive pages, the search and safety consequences outlive the files. Handle them in order.</p>
<ol>
<li>Confirm every injected URL returns a genuine 404 or 410, not a soft 404 that still renders your homepage.</li>
<li>Open Search Console and read the Security Issues report. Note exactly which URL patterns Google flagged.</li>
<li>Check Manual Actions. If one exists, submit a reconsideration request that states what happened, when, what you removed, and what you changed so it cannot recur. Be factual and short; the reviewer wants evidence of the fix, not an apology.</li>
<li>Remove spam URLs from every sitemap, delete internal links to them, and resubmit a clean sitemap.</li>
<li>Use the URL removal tool for visible results while the index catches up. Removal from the index is fast; ranking recovery is not.</li>
<li>If the domain appeared on a safe-browsing warning, request a review after the cleanup and expect the browser warning to clear separately from the search warning.</li>
<li>Keep publishing genuinely useful pages during the recovery period. Expect weeks rather than days, and do not accept a promise of a fixed date. [VERIFY: current Search Console review turnaround]</li>
</ol>

<h2 id="routine">A monthly fifteen-minute routine</h2>
<ol>
<li>Run updates on staging, deploy, then record each change in the log.</li>
<li><code>wp core verify-checksums</code> and plugin checksum verification.</li>
<li>Review administrators, editors and any account created since last month.</li>
<li>Scan <code>uploads</code> for PHP files and check core file modification dates.</li>
<li>Confirm backups ran, and restore one somewhere to prove it works.</li>
<li>Read the Search Console security report and the hosting resource graphs.</li>
<li>Verify that <code>DISALLOW_FILE_EDIT</code>, the salts and the permission modes are still in place — a careless update can undo them.</li>
</ol>
<h2 id="recovery">Hacked already? Recovery first, security after</h2>
<p>Everything above is the prevention side. If the site is already defaced, sending spam, quietly redirecting visitors or refusing to load, that is a service we run every week: <a href="/recovery.html">hacked website recovery</a>. Whatever the cause — malware, SEO spam injection, a stolen admin or FTP password, a vulnerable plugin, a corrupted database or a host suspension — the order is the same: isolate the account, clean the files and the database, restore what is salvageable from a known-good backup, close the door that was left open, then hand the site back with a written note of what happened and what has to change.</p>
<p>Cleaning is the emergency. Keeping it clean is the service. We take website security as an ongoing job: forced updates on staging, off-site backups you can actually restore, file-change and malware alerts, login hardening, uptime checks and a named person to message when something breaks, on a fixed monthly fee you can stop whenever. Read the recovery scope on the <a href="/recovery.html">recovery page</a> or ask for a <a href="/contact.html">security review</a> and we will tell you in one email whether the risk is worth paying for.</p>
<div class="bt-callout bt-callout--ok"><p><b>The short version:</b> we recover hacked websites whatever the cause, and we also sell the boring part that stops it happening twice — backups, updates, monitoring and a hardening checklist signed off in writing.</p></div>
`,
    faqs: [
      { q: "My site was cleaned and it got hacked again a month later. What did we miss?", a: "Almost always the access, not the malware. The three usual suspects are an unchanged set of keys (hosting, FTP or database password), a writable filesystem where PHP can modify core files, and the original vulnerable plugin still installed or deactivated rather than removed. Re-run the order: fresh keys, permissions, login surface, then monitoring." },
      { q: "Do I need a paid security plugin to stop reinfection?", a: "No. Paid tools add convenience: firewall rules, scheduled scans and alerts. The changes that actually stop repeat hacks are free: correct permissions, DISALLOW_FILE_EDIT, regenerated salts, SFTP instead of FTP, two-factor, and removing unused plugins." },
      { q: "What should file permissions be on WordPress shared hosting?", a: "Directories 755, files 644, wp-config.php tightened to 440 or 400 where the host allows it, and no 777 anywhere. Only the uploads and cache paths should remain writable by PHP. Ownership matters as much as the mode, so ask your host which user runs PHP on your package." },
      { q: "Is changing the WordPress table prefix worth it?", a: "It is a small, low-risk measure that removes default guesses, mainly useful against sloppy automated scripts and poorly isolated tools. It is not a replacement for updates, permissions and strong credentials, and on a live site it should only be done with a verified backup you can restore." },
      { q: "Can my hosting provider stop this happening?", a: "Partly, and it is worth asking them directly. Account isolation between sites, a hosting-level WAF, server-side malware scanning, blocked PHP execution in uploads, a supported PHP version and usable SFTP are all host responsibilities. If they cannot explain their isolation policy, that answer matters." }
    ],
    related: [
      ["/blog/hacked-website-recovery-pakistan.html", "Hacked website recovery in Pakistan"],
      ["/blog/wordpress-malware-removal-cleanup.html", "WordPress malware removal checklist"],
      ["/blog/seo-spam-injection-google-rankings.html", "SEO spam injection and ranking recovery"],
      ["/blog/free-ssl-certificate-guide.html", "Free SSL certificate guide"]
    ],
    cta: { h: "Recovered from a hack — and kept clean this time?", p: "We recover hacked websites whatever the cause (malware, spam injection, stolen logins, defacement, corrupt database) and then run website security as a monthly service: hardening in this exact order, updates on staging, off-site backups and file-change alerts. Tell us what keeps happening and we will inspect before quoting.", href: "https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Mera%20WordPress%20bar%20bar%20hack%20ho%20raha%20hai%2C%20security%20hardening%20ke%20liye%20madad%20chahiye.", label: "Message on WhatsApp" }
  },
  {
    slug: "error-establishing-database-connection-fix",
    title: "Error Establishing a Database Connection: Fix Guide",
    h1: "Error Establishing a Database Connection: A Step-by-Step Diagnosis for WordPress and PHP Sites",
    desc: "Fix 'error establishing a database connection': check credentials, DB host, corrupt files, server limits and InnoDB damage with a WP-CLI test order.",
    kw: "error establishing a database connection, error establishing database connection fix, wordpress database connection error, wp-config db_host localhost, mysql too many connections, database corrupted wordpress, paknet hosting database password, wp db check repair, innodb corruption fix, pdo connect error php, laravel database url env, restore database backup cpanel",
    category: "Website Recovery",
    cluster: "trending",
    theme: "code",
    themeLabel: "Developer fix guide · MySQL",
    themeHint: "Credentials, corrupt files, server load, step-by-step diagnosis",
    date: "2026-11-15",
    read: 20,
    image: "service-management",
    imageAlt: "Diagnosing a database connection error on Pakistani shared hosting",
    intro: "Error establishing a database connection means PHP reached the point where it needs MySQL and could not complete the handshake. On Pakistani shared hosting the cause is usually one of five things: a wrong or recently changed database password in wp-config.php, a database user that lost its permission link to the database, an overloaded or suspended account, corrupt core files, or the MySQL service itself being restarted by the host. Test in that order, change one thing at a time, and you will normally find it within ten minutes.",
    body: `
<p>The message <b>error establishing a database connection</b> means your site could not open a connection to its MySQL database. It is almost never a design or content problem, and on shared hosting in Pakistan it usually comes down to a credential that no longer matches, an account limit, or a damaged install. This guide walks the diagnosis in order: what the error really says, the two-minute triage, wp-config values, the cPanel password reset, command-line tests, DB_HOST choices, corrupt files, capacity limits, InnoDB damage, restores, and what to write in the support ticket.</p>

<h2 id="means">What the message actually means</h2>
<p>When you see <b>error establishing a database connection</b>, nothing is wrong with your design, your content or your plugin settings. It means the application tried to open a connection to the database server and the connection was refused, failed authentication, or never completed. WordPress says it plainly; a custom PHP site throws a PDO or mysqli exception; Laravel reports an SQLSTATE connection error. Same underlying problem, three different messages.</p>
<p>Four distinct failures produce it, and separating them is half the work:</p>
<ul>
<li><b>Authentication failure.</b> The username, password or database name is wrong, or the user exists but has no privilege on that database.</li>
<li><b>No server listening where expected.</b> The host is wrong, MySQL is down, or you are pointing at a socket or port that does not exist on this account.</li>
<li><b>Connection limit reached.</b> The server accepts connections but refuses yours because every slot is busy.</li>
<li><b>The database exists but is unusable.</b> Missing tables, an InnoDB tablespace problem, or a crashed MyISAM table that stops the site partway through.</li>
</ul>
<p>The reason this error is so common on cheap shared hosting in Pakistan is that all four failure modes are available there at once: passwords changed during a panel migration, MySQL restarted for maintenance, CPU limits throttling PHP workers, and databases restored without their user links.</p>

<h2 id="first">The first two minutes: separate your site from your database</h2>
<p>Do these checks before editing anything, because they tell you which branch to follow.</p>
<ol>
<li><b>Is it only this site?</b> Open another site on the same hosting account. If several sites show the same error, stop debugging code — this is a server or account-level problem and the host owns it.</li>
<li><b>Does phpMyAdmin open?</b> In cPanel, click phpMyAdmin. If it loads and shows your tables, MySQL is alive and your credentials are the suspect. If it errors too, the database server or the account is the problem.</li>
<li><b>Did anything change recently?</b> A hosting renewal, a PHP version switch, a migrated account, a plugin update, a moved site, a password reset. Ask whoever runs the hosting; a surprising number of these incidents start with someone changing a password to fix an unrelated login problem.</li>
<li><b>Check the hosting panel status page and resource graphs.</b> CPU, entry-process and inode usage explain a lot of "database" errors that are really throttling errors. Your host's own status page or support WhatsApp line is the fastest confirmation — ask which channel they monitor. [VERIFY: your host's current status page and support channel]</li>
<li><b>Take a backup before you start changing things,</b> even a broken site's database export, so you can compare later.</li>
</ol>
<p>These five answers place you on one of three paths: credentials, capacity, or damaged data. Take the two minutes rather than skipping straight to config edits — most wasted hours in a database outage come from changing secrets on a server that was never answering.</p>

<h2 id="wpconfig">Reading wp-config.php properly</h2>
<p>WordPress stores exactly four values that decide whether the connection succeeds. Open <code>wp-config.php</code> in the site root over SFTP or the file manager and read these lines character by character.</p>
<table>
<thead><tr><th>Setting</th><th>What it must match</th><th>Typical mistake</th></tr></thead>
<tbody>
<tr><td><code>DB_NAME</code></td><td>The database name shown in the hosting panel, including any account prefix such as <code>user_wp123</code></td><td>Using the short name after a migration, or the old prefix</td></tr>
<tr><td><code>DB_USER</code></td><td>A database user that exists in the panel and is <em>added to that database</em></td><td>User created but never attached to the database</td></tr>
<tr><td><code>DB_PASSWORD</code></td><td>The current password for that user, exactly, with no stray quotes or spaces</td><td>Password changed in the panel but not in the config file</td></tr>
<tr><td><code>DB_HOST</code></td><td>What your host expects: usually <code>localhost</code>, sometimes <code>127.0.0.1</code>, rarely a remote address</td><td>Copied from a tutorial that used a remote host, or left over from the old server</td></tr>
<tr><td><code>$table_prefix</code></td><td>The real prefix of the tables inside the database</td><td>Restored backup with a different prefix than the config</td></tr>
</tbody>
</table>
<p>Two details catch people repeatedly. First, values are wrapped in single quotes; if a password contains a single quote it must be escaped with a backslash, otherwise the line parses as something unintended and the connection fails with no useful message. Second, there must be no trailing space inside the quotes — copying a password out of an email often brings one along invisibly.</p>
<div class="bt-callout bt-callout--warn"><p><b>Never edit <code>wp-config.php</code> in the dashboard.</b> If a syntax error breaks the site you may lose admin access at exactly the moment you need it. Edit over SFTP, keep a copy of the working file locally, and reload the site after each single change rather than making five changes at once.</p></div>

<h2 id="cpanel">Resetting the database password the cPanel way</h2>
<p>On PAKNET, Hostinger, Exabytes and most other packages sold in Pakistan, the flow is the same because the control panel is the same. This fixes the largest single share of these incidents.</p>
<ol>
<li>Log in to cPanel and open <b>MySQL Databases</b> (or the host's own database manager).</li>
<li>Confirm the database named in <code>DB_NAME</code> appears in the list. If it does not exist, nothing else you try will work — you need a restore or the host's help.</li>
<li>Confirm the user named in <code>DB_USER</code> exists. If not, create it with a long generated password.</li>
<li>Scroll to <b>Add User To Database</b>: choose the user, choose the database, click Add, then tick the privileges the application needs and save. This link is the step everyone forgets, and its absence produces exactly this error message.</li>
<li>Under <b>Current Users</b>, use Change Password for that user and set a fresh value. This is the step people describe as "database ka password change karna", and it is separate from the cPanel login.</li>
<li>Immediately paste the same value into <code>DB_PASSWORD</code> in <code>wp-config.php</code>, save, and reload the site. Both halves have to match in the same minute.</li>
<li>If the site still fails, test the credentials directly from the command line before touching anything else.</li>
</ol>
<p>Note that changing the <em>cPanel</em> password and the <em>MySQL user</em> password are different actions. Some panels offer to sync the cPanel password into database users; if you clicked that, existing configs break silently.</p>

<h2 id="cli">Testing the connection yourself, from the shell</h2>
<p>If SSH is enabled on your package, a direct MySQL test removes all doubt about whether the credentials are the problem. Run it with the values from your config file:</p>
<ol>
<li><code>mysql -u DBUSER -p -h localhost DBNAME</code> then enter the password when prompted.</li>
<li>Success gives a <code>mysql&gt;</code> prompt and you can run <code>SHOW TABLES;</code> to confirm the WordPress tables are there. Exit with <code>QUIT;</code>.</li>
<li><b>Access denied for user</b> means the username or password is wrong, or the user lacks privileges on that database. Go back to the panel steps.</li>
<li><b>Can't connect to local MySQL server through socket</b> means MySQL is not running where <code>localhost</code> points. Try <code>127.0.0.1</code>, and if both fail, contact the host.</li>
<li><b>Unknown database</b> means the name or prefix in <code>DB_NAME</code> does not match anything on the server.</li>
<li><b>Too many connections</b> is a server capacity problem, not a credential problem.</li>
</ol>
<p>WP-CLI, if installed, gives the same answer with less typing and adds repair commands:</p>
<h3>Reading the error word by word</h3>
<p>The MySQL client is unusually honest, so learn the four phrases. <b>Access denied</b> is credentials or privileges. <b>Can't connect through socket</b> is the server or the host value. <b>Unknown database</b> is a name mismatch. <b>Too many connections</b> is capacity. Acting on the right phrase saves an hour of guesswork.</p>
<ol>
<li><code>wp db check</code> — runs MySQL's CHECK TABLE across every table and reports damaged ones.</li>
<li><code>wp db optimize</code> — reclaims space and can clear some table-level issues.</li>
<li><code>wp db repair</code> — asks MySQL to repair tables. Use it after <code>wp db check</code> identifies damage, and take a backup export first.</li>
<li><code>wp db query "SHOW TABLES;"</code> — confirms the prefix and that content exists.</li>
<li><code>wp config get DB_HOST</code> and friends — prints what WordPress actually reads, which catches a config file that is not the one you edited.</li>
<li><code>wp core verify-checksums</code> — separates a database problem from corrupt core files.</li>
</ol>

<h2 id="host">DB_HOST: localhost vs 127.0.0.1 vs a socket</h2>
<p>This one line causes disproportionate confusion.</p>
<table>
<thead><tr><th>Value</th><th>How PHP connects</th><th>When it is right</th></tr></thead>
<tbody>
<tr><td><code>localhost</code></td><td>Traditionally a Unix domain socket, not TCP</td><td>Default on most cPanel-style shared hosting</td></tr>
<tr><td><code>127.0.0.1</code></td><td>TCP loopback on the configured port</td><td>When the socket path is missing or wrong, or the host documents it</td></tr>
<tr><td><code>localhost:/path/to/mysql.sock</code></td><td>Socket at an explicit path</td><td>Only where the host tells you to use it</td></tr>
<tr><td>A remote hostname or IP</td><td>TCP to another server</td><td>Split hosting setups; requires the remote server to allow your account's address</td></tr>
<tr><td><code>p:host=...</code></td><td>Persistent connection variant</td><td>Rarely needed; leave it alone unless documented</td></tr>
</tbody>
</table>
<p>The practical rule: use whatever the host's own documentation or panel shows, and if <code>localhost</code> fails, try <code>127.0.0.1</code> once. Do not cycle through random values hoping one works — each attempt teaches you nothing unless you read the resulting error. Remote database hosts are occasionally offered on reseller and VPS setups; confirm yours rather than assuming, because some packages block external MySQL connections entirely. [VERIFY: whether your plan allows remote MySQL access]</p>

<h2 id="corrupt">Corrupt or replaced core files</h2>
<p>A site whose database layer files were damaged produces the same message with perfectly good credentials. This happens after a half-finished FTP transfer, a disk-full write, a careless cleanup plugin deleting "unused" files, or a malware removal that took more than intended.</p>
<ol>
<li>Run <code>wp core verify-checksums</code>. Any listed file is a candidate.</li>
<li>Replace WordPress core with a fresh copy from the official source, keeping <code>wp-content</code> and <code>wp-config.php</code>. Never reuse your existing copy of core files.</li>
<li>Confirm the database class files are present in the root install; a missing file in the core set produces connection failures that look like a password problem.</li>
<li>Temporarily rename <code>.htaccess</code> to rule out a rewrite issue, then regenerate permalinks afterwards.</li>
<li>Enable <code>define('WP_DEBUG', true);</code> plus <code>WP_DEBUG_LOG</code> briefly to capture the real MySQL error into a log file, then turn both off again. Debug output on a live site leaks paths and internals.</li>
</ol>
<div class="bt-callout bt-callout--ok"><p><b>Fast triage trick:</b> write a tiny standalone script in the account that opens a mysqli connection using the same four values as <code>wp-config.php</code>, run it, read the error, then delete it immediately. It isolates the database from every plugin, theme and rewrite rule. Delete it afterwards, because a working connection test left on a public server is a credential leak.</p></div>

<h2 id="limits">Too many connections, CPU limits and suspension</h2>
<p>On shared hosting, the database is often fine and the account is simply out of room.</p>
<ul>
<li><b>Entry processes and PHP workers.</b> Each request holds a database connection while it runs. When a traffic spike, a cron job or a slow plugin fills the allowed workers, new requests cannot get a connection and the site shows this error intermittently.</li>
<li><b>MySQL's global connection cap.</b> If the server is busy because of another account, your connection is refused regardless of your own credentials. Only the host can see this.</li>
<li><b>Disk or inode exhaustion.</b> A full account stops MySQL from writing temporary files, and queries fail in ways that surface as connection errors.</li>
<li><b>Account suspension or partial suspension.</b> Many hosts throttle or suspend an account that exceeds CPU limits without a dramatic email notice. Check for a suspension banner in the panel.</li>
<li><b>Mail queues and spam jobs</b> eating resources — a compromised site can knock your own site offline through resource abuse alone.</li>
<li><b>Backup plugins running against a large database</b> on a small plan. Temporarily disable heavy scheduled jobs while diagnosing.</li>
</ul>
<p>The tell-tale sign of a capacity problem rather than a credential problem is <em>intermittency</em>: the site works on refresh number three, dies again, then works. Wrong credentials fail every single time. If you see that pattern, stop editing config files; you are chasing a limit, not a secret.</p>

<h2 id="innodb">InnoDB and MyISAM damage</h2>
<p>Sometimes the connection succeeds and the data behind it is the problem. Symptoms differ, so read them carefully.</p>
<table>
<thead><tr><th>Symptom</th><th>Likely cause</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>One exact error string, always, right after a password or config change</td><td>Credentials or DB_HOST</td><td>Panel reset plus CLI test above</td></tr>
<tr><td>"Configuration Error" or "Selected database ... does not exist"</td><td><code>DB_NAME</code> mismatch or dropped database</td><td>Verify the name in the panel; restore from backup</td></tr>
<tr><td>Site loads, then fails on pages that touch specific tables</td><td>Crashed MyISAM table or missing tables</td><td><code>wp db check</code>, then <code>wp db repair</code> after an export</td></tr>
<tr><td>Error log mentions InnoDB tablespace or a failed page read</td><td>InnoDB corruption or a storage problem</td><td>Stop writing to the site, take an export if possible, involve the host</td></tr>
<tr><td>Empty site with "Error establishing a database connection" after a restore</td><td>Prefix mismatch or a partially imported dump</td><td>Compare <code>$table_prefix</code> with the actual tables; re-import cleanly</td></tr>
<tr><td>Intermittent failure under load, fine when quiet</td><td>Connection or CPU limits</td><td>Reduce concurrent jobs, ask the host about limits, consider a bigger plan</td></tr>
</tbody>
</table>
<p>For genuine InnoDB tablespace damage, do not experiment on the live account. The safe route is: put the site in maintenance mode, ask the host to confirm the storage layer is healthy, export what can be exported, and restore onto a clean database. Rebuilding a WordPress site from a recent export is a few hours of work; recovering a badly damaged InnoDB table can be far longer and is not guaranteed.</p>

<h2 id="restore">Restoring the database from backup</h2>
<p>When the data itself is damaged, restoring onto fresh infrastructure is faster and safer than repair attempts. Do it in this order:</p>
<ol>
<li>Choose a backup you believe predates the corruption. Note the date and what changed since.</li>
<li>Create a <em>new</em> database and a <em>new</em> user in the panel, attach the user to the database, and point <code>wp-config.php</code> at them. Keeping the broken database intact means you can still go back.</li>
<li>Import the SQL dump through the host's import tool or <code>wp db import</code> from SSH, watching for an incomplete import.</li>
<li>Confirm <code>$table_prefix</code> matches the dumped tables.</li>
<li>Load the site, then flush permalinks and clear object and page caches.</li>
<li>Re-check the options table for the site URL if the domain changed, and test the dashboard login, media library and a form submission.</li>
</ol>
<p>Restores expose how little you know about your backups. If you cannot say which database names existed on the old account, write them down now, alongside the panel login, the database list and the users. That one note turns a future incident from a day of guessing into twenty minutes.</p>

<h2 id="ticket">When the host is at fault: writing a ticket that gets answered</h2>
<p>Support queues on Pakistani shared hosting reward specificity. A ticket that says "my website is not working" enters a general queue; a ticket with an error string, a timestamp and a test result goes to someone with shell access. Paste these items:</p>
<ol>
<li>Domain, cPanel username and the exact database name affected.</li>
<li>The full error text as displayed, plus the URL you visited.</li>
<li>The time it started, and what changed just before (renewal, PHP version switch, migration, password reset).</li>
<li>Your own test results: whether phpMyAdmin opens, and the exact output of a command-line connection attempt, including whether it said access denied, socket error, unknown database or too many connections.</li>
<li>Whether other accounts on the same server report the same problem.</li>
<li>The specific question: is MySQL running, was the database dropped, was the user privilege link removed, are account limits being hit, was there maintenance?</li>
<li>Anything you already did, so they do not repeat it and invalidate your work.</li>
</ol>
<p>Ask them to check the MySQL error log for your instance and to confirm whether the account is under a CPU or entry-process limit. Both are quick for them and impossible for you. If they say the service restarted for maintenance, ask for the window and whether your database users survived it — a restart after a disk cleanup can silently drop privileges.</p>
<p>Overseas owners managing a client site from Saudi Arabia, the UAE or the UK should keep the host's support phone or WhatsApp number saved alongside the panel login. A ticket-only channel costs hours across a time difference, and for anything revenue-bearing, agree in advance who has authority to escalate.</p>

<h2 id="nonwp">The same error on a custom PHP site</h2>
<p>If the site is not WordPress, the diagnosis is identical but the file differs. Look for a config or bootstrap file that defines host, database, user and password, then check it against the panel.</p>
<ol>
<li><b>mysqli style:</b> a connection call taking host, user, password and database. An exception here usually prints the failing host and user, which is a gift — read it.</li>
<li><b>PDO style:</b> a DSN string such as <code>mysql:host=localhost;dbname=myapp;charset=utf8mb4</code>. A wrong DSN format or an unreachable host raises a PDOException with an SQLSTATE code; <code>2002</code> typically means the socket or host could not be reached, and <code>1045</code> means authentication was rejected.</li>
<li>Test with the same command-line connection described earlier; it works identically for non-WordPress databases.</li>
<li>Check that the PHP extension the app expects is actually loaded. A site moved between servers can lose the MySQL extension, and the resulting error mentions classes or functions rather than credentials.</li>
<li>Check the PHP version switch. An app written for an older release may fail on a newer one in a way that surfaces as a connection error.</li>
<li>Look for a hard-coded production credential that a deployment overwrote with a local one, such as <code>root</code> with an empty password. That works on a laptop and fails on a server.</li>
<li>Confirm the charset and collation on a restored database match the original; a mismatch is a different class of problem, but it often arrives in the same incident and must be fixed deliberately.</li>
</ol>
<p>Custom PHP sites on shared packages in Pakistan frequently keep their credentials in more than one place — a config file, a cron script and an admin panel override. Search the whole account for the old database name when a password change seems to have half-worked; that usually locates the second copy.</p>

<h2 id="laravel">Laravel, .env and DATABASE_URL</h2>
<p>Framework sites add a caching layer between your edit and the running application, which is why "I changed the password and nothing happened" is common there.</p>
<ol>
<li>Edit <code>.env</code>: <code>DB_CONNECTION</code>, <code>DB_HOST</code>, <code>DB_PORT</code>, <code>DB_DATABASE</code>, <code>DB_USERNAME</code>, <code>DB_PASSWORD</code>. Values containing spaces or <code>#</code> need quoting, and a <code>#</code> inside an unquoted password truncates it.</li>
<li>If the app uses <code>DATABASE_URL</code> instead, that single URL overrides the individual keys, so editing <code>DB_PASSWORD</code> changes nothing. Pick one style per setting and stay consistent.</li>
<li>After editing, clear the cached configuration so the framework re-reads the file.</li>
<li>Confirm which environment the app is running in; a stale <code>APP_ENV</code> can make it load a different config set entirely.</li>
<li>Test the connection outside the framework using the same credentials before assuming the application code is at fault.</li>
<li>Check queue workers and scheduled tasks separately from the web request. A long-running worker holds its old configuration in memory, so it keeps failing even after the site starts working again.</li>
</ol>
<p>The lesson applies to every stack: know where your live secrets are read from, and confirm the running process actually sees the file you edited.</p>

<h2 id="prevent">Stopping the next occurrence</h2>
<ul>
<li>Keep a private note of database names, users and which config file references them — not a shared spreadsheet with plain-text passwords.</li>
<li>Store credentials in a password manager, and use the panel's generator rather than a variation of the office password.</li>
<li>Take daily off-site database backups and test a restore on a spare database a few times a year.</li>
<li>Give each application its own database user with only the privileges it needs.</li>
<li>Monitor uptime with alerting to WhatsApp or email, so you learn about an outage from a notification instead of an angry customer. [VERIFY: current pricing for the monitoring service you choose]</li>
<li>Set up staging before a change, not during an emergency.</li>
<li>Turn off debug output and log display on production, and rotate logs so a growing file cannot fill the account.</li>
<li>Document the correct <code>DB_HOST</code> for your host somewhere you can find it at 11pm.</li>
</ul>

<h2 id="order">The diagnosis order, condensed</h2>
<ol>
<li>Other sites on the same account also broken? Then it is the server, not your code.</li>
<li>Does phpMyAdmin open and list your tables? Then MySQL is alive.</li>
<li>Read <code>DB_NAME</code>, <code>DB_USER</code>, <code>DB_PASSWORD</code>, <code>DB_HOST</code> and <code>$table_prefix</code> character by character.</li>
<li>Confirm the user is attached to the database with privileges in the panel.</li>
<li>Reset the database user password and update the config in the same sitting.</li>
<li>Test with a command-line connection and read the exact error word.</li>
<li>Try <code>127.0.0.1</code> if <code>localhost</code> fails, then stop guessing.</li>
<li>Run <code>wp db check</code>, then repair or optimise only after an export.</li>
<li>Verify core checksums and replace core from the official source if any file differs.</li>
<li>Check CPU, entry-process, disk and inode usage, plus any suspension notice.</li>
<li>Restore onto a new database and new user if the original is damaged.</li>
<li>Open a specific support ticket with the error string, timestamps and your test output.</li>
</ol>
<p>Worked in this order, the error is rarely mysterious. It is either a secret that does not match, a server that is not answering, a limit that is full, or data that is damaged — and each of those has a different owner and a different fix.</p>
<h2 id="recovery">When the database error is not an accident</h2>
<p>One branch deserves its own warning: a connection error that appeared the day after a hack, a ransom page, or a host suspension. Databases get dropped by attackers, replaced by fake admin accounts, and destroyed by the repair commands above when run on a damaged InnoDB tablespace. If your site is in that state, do not experiment further on the live account. We take <a href="/recovery.html">hacked website recovery</a> as a fixed-price job whatever the cause — malware, spam injection, stolen logins, a wiped or corrupt database, a suspended hosting account — and we work from a clean copy first: isolate, salvage the data, rebuild the credentials properly, restore, then close the entry point.</p>
<p>The follow-on service is website security, because the same error returns when nothing was learned: verified off-site backups that restore in minutes, update management on staging, file-change and malware alerts, login and database-user hardening, and monitoring with a human who answers. That is a monthly package, not an emergency rate, and you can start it the same week as the cleanup. Details on the <a href="/recovery.html">recovery page</a>, or send the URL through <a href="/contact.html">contact</a> and we will say plainly whether it is a five-minute config fix or a break-in.</p>
<div class="bt-callout bt-callout--ok"><p><b>If you only take one thing from this guide:</b> a database connection error is a symptom with four different causes. Diagnose in the order above; if the cause turns out to be an intruder or lost data, recovery and ongoing security are services you can buy instead of guessing at 2am.</p></div>
`,
    faqs: [
      { q: "What is the fastest way to fix 'error establishing a database connection'?", a: "Open cPanel's MySQL Databases, confirm the database and user both exist, confirm the user is attached to that database, reset the user's password, then paste the new value into DB_PASSWORD in wp-config.php. Test with a command-line connection if the site still fails. Most cases end there." },
      { q: "Should DB_HOST be localhost or 127.0.0.1?", a: "Use whatever your hosting provider documents; on most cPanel-style shared packages it is localhost, which traditionally connects over a Unix socket. If localhost fails with a socket error, try 127.0.0.1, which forces a TCP loopback connection. Do not cycle through other values without reading the error." },
      { q: "Is this error always a wrong password?", a: "No. Authentication is the most common single cause, but the same message also appears when MySQL is not running, when the account has hit a connection or CPU limit, when the database was dropped or restored without its user link, when core database files are corrupt, and when the table prefix does not match the restored tables." },
      { q: "Can I repair a corrupted WordPress database myself?", a: "You can diagnose it with wp db check and attempt wp db repair, ideally after taking an export and on a copy rather than the live account. Table-level MyISAM damage is often recoverable; InnoDB tablespace problems usually mean involving your host and restoring from backup rather than experimenting." },
      { q: "My hosting account was suspended and the site shows this error. What now?", a: "Check the panel for a suspension or resource-limit notice, since partial throttling often produces intermittent connection errors rather than a clean suspension page. Ask support specifically whether MySQL is running for your account and whether you are hitting entry-process or CPU limits, and give them the exact error and timestamps." }
    ],
    related: [
      ["/blog/hacked-website-recovery-pakistan.html", "Hacked website recovery in Pakistan"],
      ["/blog/wordpress-malware-removal-cleanup.html", "WordPress malware removal checklist"],
      ["/blog/domain-vs-hosting-explained.html", "Domain vs hosting explained"],
      ["/blog/how-to-host-website-free-pakistan.html", "How to host a website free in Pakistan"]
    ],
    cta: { h: "Database error, wiped data, or a hack behind it?", p: "We recover hacked and broken websites whatever the cause — malware, spam injection, stolen logins, corrupt or deleted databases, suspended hosting — and we provide website security as an ongoing service: backups that restore, update management, file-change alerts and monitoring. Send the error text and we will look before quoting.", href: "https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20par%20error%20establishing%20a%20database%20connection%20aa%20raha%20hai%2C%20madad%20chahiye.", label: "Message on WhatsApp" }
  }
];

