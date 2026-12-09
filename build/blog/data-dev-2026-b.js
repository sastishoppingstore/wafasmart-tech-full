"use strict";
/* Developer troubleshooting cluster — two long-form fix guides for the white
   screen of death and the HTTP 500 internal server error, written for owners
   on Pakistani shared hosting (cPanel, File Manager, SFTP). Only stable
   technical facts are stated; anything time-sensitive is marked [VERIFY].
   Body is trusted static HTML. */
module.exports = [
  {
    slug: "white-screen-of-death-php-error-fix",
    title: "White Screen of Death: Fix PHP Fatal Errors Step by Step",
    h1: "White Screen of Death and PHP Fatal Errors: A Developer's Debugging Route Map (2026)",
    desc: "A blank page almost always hides a PHP fatal error. Here is how to reveal it in wp-config.php, read the log, isolate the plugin and fix it.",
    kw: "white screen of death, wsod wordpress fix, php fatal error blank page, wp debug log enable, wordpress white screen after update, memory limit exhausted error, blank page website fix, disable plugins ftp, php deprecated function error, rest api 500 error",
    category: "Website Recovery",
    cluster: "trending",
    theme: "code",
    themeLabel: "Developer fix guide · PHP",
    themeHint: "Enable debug logs, isolate plugin or theme, memory limit, PHP version",
    date: "2026-11-15",
    read: 21,
    image: "service-design",
    imageAlt: "Developer reading a PHP fatal error log to fix a blank white screen of death",
    intro: "A white screen of death is not a mystery and it is rarely a virus. In almost every case a PHP fatal error stopped the page halfway through, and the only reason you see nothing is that the site has error reporting switched off. The fix follows one order: turn WP_DEBUG_LOG on in wp-config.php, read the file and line named in the last fatal entry, disable plugins by renaming the plugins folder over SFTP or File Manager, switch the theme by renaming its folder, then raise the memory limit or correct the PHP version. Restore from backup only when you cannot find the cause.",
    body: `
<h2 id="what">What the white screen actually is</h2>
<p>A white screen of death is a page that never finished building. When PHP hits a fatal error halfway through producing your HTML, it stops outputting at that exact character. If the visitor has already received part of the page, they see a half-built layout. If nothing was sent yet, they see a pure white rectangle with no markup and no clue.</p>
<ul>
<li><b>The blank page is a symptom, not a cause.</b> A plugin conflict, an exhausted memory limit, a function removed in a newer PHP build and a syntax error in a theme file all produce exactly the same white screen. Guessing wastes hours; reading the error takes minutes.</li>
<li><b>Errors are hidden on purpose.</b> Production hosting suppresses error messages so visitors never see file paths or database details. The information exists somewhere; you have to ask the server to show it to you.</li>
<li><b>Caching hides the fix.</b> Once a page has been cached as a blank document, a plugin can be repaired and the visitor still sees white. Clear cache layers before concluding nothing changed.</li>
</ul>
<p>WordPress is where most people meet this fault, because plugins share one PHP process and one memory budget. It also happens on plain PHP applications and custom business software, where a single undefined variable in a template can blank an entire page.</p>

<h2 id="reveal">Step 1: make the error visible</h2>
<p>You cannot debug what you cannot see, so the first job is to force the server to record the failure. On WordPress there are three constants, and using all three together is the fastest route.</p>
<p>Open <code>wp-config.php</code> through cPanel File Manager or SFTP, and add these lines immediately above the comment that says "That's all, stop editing":</p>
<div class="bt-callout bt-callout--ok"><p><b>The three-line block that solves most WSOD reports:</b> <code>define('WP_DEBUG', true);</code> <code>define('WP_DEBUG_LOG', true);</code> <code>define('WP_DEBUG_DISPLAY', false);</code> The log writes errors to a file while display stays off, so visitors never see server details. That combination is safe to leave enabled for a day while you investigate.</p></div>
<table>
<thead><tr><th>Constant</th><th>Effect</th><th>Setting while debugging</th></tr></thead>
<tbody>
<tr><td><code>WP_DEBUG</code></td><td>Turns PHP error reporting on inside WordPress and unlocks debug output in many plugins</td><td><code>true</code></td></tr>
<tr><td><code>WP_DEBUG_LOG</code></td><td>Writes every notice, warning and fatal error to <code>debug.log</code> inside <code>wp-content</code></td><td><code>true</code></td></tr>
<tr><td><code>WP_DEBUG_DISPLAY</code></td><td>Prints errors into the HTML the visitor receives</td><td><code>false</code> on any live site</td></tr>
</tbody>
</table>
<p>On a custom PHP application without WordPress, the equivalent is <code>ini_set('display_errors', '1');</code> plus <code>error_reporting(E_ALL);</code> at the top of the entry script, or <code>php_flag display_errors on</code> in <code>.htaccess</code>. Remove whichever you added once the fault is found.</p>
<p>After saving, load the broken page once more, then open <code>wp-content/debug.log</code>. If the file did not exist, it is created now. Read the last entries, not the first ones.</p>
<div class="bt-callout bt-callout--warn"><p><b>Delete the log afterwards.</b> <code>debug.log</code> sits inside a public folder and records file paths, plugin names and sometimes database details. Once the fault is fixed, set <code>WP_DEBUG</code> back to <code>false</code> and remove the file. Leaving it on a live business site is a small information leak that scanners do pick up.</p></div>

<h2 id="read">Step 2: read the fatal error line properly</h2>
<p>A PHP fatal error looks noisy but contains four useful facts in a fixed order. Take this typical line apart:</p>
<p><code>Fatal error: Uncaught Error: Call to undefined function mysql_connect() in /home/username/public_html/wp-content/plugins/old-slider/init.php:47</code></p>
<ol>
<li><b>The type.</b> "Fatal error" stops execution. "Warning" and "Notice" usually do not, so a screen that goes white points at a fatal or an uncaught exception.</li>
<li><b>The reason.</b> Undefined function, redeclared class, out of memory, maximum execution time exceeded, or a parse error. Each maps to a different fix.</li>
<li><b>The file path.</b> This is the gold. Note whether it lives in <code>wp-content/plugins</code>, <code>wp-content/themes</code>, <code>wp-includes</code>, <code>wp-config.php</code> or <code>.htaccess</code>. That one path tells you which component to touch.</li>
<li><b>The line number.</b> Open the file and go straight to that line rather than scrolling for something obvious.</li>
</ol>
<p>Read from the bottom upward and treat the deepest <b>Fatal error</b> as the primary suspect; notices such as a deprecated-function warning are noise until they become fatals in a much newer PHP release. If the log stays silent after a fresh page load, the failure happens before WordPress loads. That points at <code>wp-config.php</code>, a must-use plugin in <code>wp-content/mu-plugins</code>, a bad <code>.htaccess</code> rule or a syntax error in a dropped-in file. Skip ahead to the isolation steps, which work without the CMS booting.</p>

<h2 id="scope">Step 3: narrow the scope before changing anything</h2>
<p>Before touching files, spend two minutes establishing how wide the damage is. The pattern tells you the cause more reliably than any scanner.</p>
<table>
<thead><tr><th>What you see</th><th>Most likely cause</th><th>First action</th></tr></thead>
<tbody>
<tr><td>Whole site white, front end and admin</td><td>Plugin fatal, theme fatal, or exhausted memory across every request</td><td>Rename the plugins folder over SFTP</td></tr>
<tr><td>Only the front end white, admin works</td><td>Active theme or a front-end plugin</td><td>Rename the theme folder; WordPress falls back to a default theme</td></tr>
<tr><td>Only one page or post white</td><td>Shortcode, page builder widget or a filter running on that content only</td><td>Edit that page, remove the shortcode blocks one group at a time</td></tr>
<tr><td>Only the admin area white</td><td>Security, backup or SEO plugin hooking admin pages, or an expired SSL check</td><td>Rename plugins folder, log in, reactivate one by one</td></tr>
<tr><td>White only for logged-in users</td><td>Membership, WooCommerce or role-based plugin failing on a conditional tag</td><td>Test in an incognito window, then compare user roles</td></tr>
<tr><td>White only for some visitors or countries</td><td>Cache or CDN serving a stored blank page, or bot-blocking rule</td><td>Purge cache, then temporarily disable the optimisation plugin</td></tr>
<tr><td>White screen right after updating</td><td>New plugin build, new theme build, or a PHP version the host moved to</td><td>Roll back the specific update; check the PHP version in the hosting panel</td></tr>
<tr><td>Site worked yesterday, nothing was changed</td><td>Hosting resource limit hit, disk quota full, auto-update ran overnight</td><td>Check hosting usage stats and the auto-updater log</td></tr>
</tbody>
</table>
<p>Also confirm you are not chasing a cached ghost. Load the site from a phone on mobile data, from an incognito window, and from a tool that fetches the raw response headers. If the server returns a 200 with a body of a few bytes, the fault is real. If it returns 500, jump to our <a href="/blog/internal-server-error-500-fix.html">internal server error 500 guide</a> as well, because the two faults overlap heavily.</p>

<h2 id="plugins">Step 4: safe mode without the dashboard</h2>
<p>The classic advice is "deactivate plugins from the dashboard", which is useless when the dashboard itself is white. The developer route is to rename the folder, deactivating everything at once without needing the site to load.</p>
<ol>
<li><b>Open cPanel File Manager</b> on the account, or connect with an SFTP client. File Manager is fine for a rename; use SFTP if you want to keep a copy of anything.</li>
<li><b>Navigate to <code>public_html/wp-content/</code></b> — check the folder name rather than assuming it, since some installs sit inside a subdirectory.</li>
<li><b>Rename <code>plugins</code> to <code>plugins_off</code>.</b> Right-click and rename, or over SSH run <code>mv wp-content/plugins wp-content/plugins_off</code>.</li>
<li><b>Load the site.</b> If the white screen disappears, a plugin caused it and you now have a controlled experiment.</li>
<li><b>Rename the folder back to <code>plugins</code></b>, then activate one at a time from Dashboard → Plugins, reloading after each. The activation that brings the white screen back is your culprit.</li>
</ol>
<p>Two notes for Pakistani shared hosting. File Manager sometimes caches directory listings, so reload the whole cPanel tab after a rename before trusting the result. And on a store with thirty or forty plugins, browser-based activation is slow: WP-CLI is much faster where the host enables it, with <code>wp plugin list --status=active</code> showing what was active and <code>wp plugin deactivate --all</code> plus individual <code>wp plugin activate</code> calls giving the same isolation from a terminal.</p>

<h2 id="theme">Step 5: theme switch by renaming the folder</h2>
<p>When the active theme folder disappears, WordPress falls back to a bundled default theme, which is enough to serve the front end and get you into the dashboard.</p>
<ol>
<li>Go to <code>wp-content/themes/</code> and identify the folder matching your active theme.</li>
<li>Rename it, for example <code>bella</code> to <code>bella_off</code>.</li>
<li>Reload the site. If content appears, the theme caused the fatal.</li>
<li>Compare against a clean copy from the developer. Differences in <code>functions.php</code>, <code>header.php</code> or <code>index.php</code> are where hand edits and injected code both live.</li>
<li>Reinstall the theme from its original source rather than renaming the folder back, unless you are certain the only problem was a syntax slip you can repair.</li>
</ol>
<div class="bt-callout bt-callout--warn"><p><b>Do not delete a theme folder you paid for.</b> On a custom-designed site the theme often holds content settings, custom post types and template logic that cannot be rebuilt in an afternoon. Rename it, download it, and diff against a clean copy before replacing anything. If the theme came from a nulled-script site, expect modified files and treat the whole folder as untrusted.</p></div>
<p>Child themes complicate this slightly: if a child theme is active, the fatal usually sits in the child's <code>functions.php</code>, and renaming the child leaves the parent intact. Check which folder is genuinely active before deciding what to move.</p>

<h2 id="memory">Step 6: memory limit exhausted</h2>
<p>"Allowed memory size of X bytes exhausted" is one of the most common fatal errors on WordPress and the one most often misdiagnosed as a plugin bug. Limits apply per process, so a bloated plugin stack can pass on a quiet morning and fail during a campaign evening when traffic and background jobs overlap.</p>
<p>Raise the limit in this order, testing after each change:</p>
<ol>
<li><b>In <code>wp-config.php</code>:</b> <code>define('WP_MEMORY_LIMIT', '256M');</code> This governs the front end and normal admin use, and is the change most hosts allow on shared plans.</li>
<li><b>In <code>.htaccess</code> (Apache with mod_php):</b> <code>php_value memory_limit 256M</code> On LiteSpeed and many PHP-FPM setups this line is ignored or triggers a 500 of its own, so test immediately after adding it.</li>
<li><b>In <code>.user.ini</code> (PHP-FPM, the usual case on cPanel):</b> a file in the site root containing <code>memory_limit = 256M</code>. Changes take effect after a short delay or once the PHP process recycles.</li>
<li><b>In the hosting panel:</b> cPanel → Select PHP Version → Options usually exposes a memory limit selector. This is the reliable route on shared hosting because it changes the actual PHP configuration rather than relying on overrides.</li>
</ol>
<p>Raising the ceiling treats the symptom, not the cause. If a site needs an unusually high limit just to render a homepage, something is loading far more than it should: an unbounded database query, a slider pulling hundreds of images, a backup plugin compressing the account inside a web request, or a plugin leaking memory on every hook. Note the peak reported at the bottom of the fatal error line and treat a figure close to the limit as a design problem.</p>

<h2 id="phpver">Step 7: PHP version mismatch and deprecated functions</h2>
<p>This is a leading cause of a sudden white screen on Pakistani hosting and the least expected by owners, because the owner changed nothing — the host did.</p>
<p>Shared hosts routinely migrate accounts to a newer PHP build for security reasons. A plugin written years ago that calls a function removed in a later release throws a fatal instantly. Old MySQL-style database calls, stricter type handling and removed extension aliases are the usual offenders. The reverse also happens: a modern plugin needs a newer PHP than the account is pinned to and fails on activation.</p>
<table>
<thead><tr><th>Symptom in the log</th><th>What it means</th><th>Fix</th></tr></thead>
<tbody>
<tr><td><code>Call to undefined function ...</code></td><td>Function removed from PHP, or extension not installed on the server</td><td>Update the plugin or theme; enable the extension in the panel if the code legitimately needs it</td></tr>
<tr><td><code>Deprecated: ... since version ...</code></td><td>Code still works but will break in a future PHP release</td><td>Update the component; log it as scheduled maintenance rather than an emergency</td></tr>
<tr><td><code>Parse error: syntax error, unexpected ...</code></td><td>Hand edit broke the file, or a newer language feature ran on an older build</td><td>Repair the file from a clean copy, or move the account to a PHP version supporting the code</td></tr>
<tr><td><code>Cannot redeclare ...</code></td><td>Same function defined twice — duplicated include, or two plugins shipping one library</td><td>Find both declarations in the stack trace and remove one source</td></tr>
<tr><td><code>Uncaught TypeError</code> or <code>ArgumentCountError</code></td><td>Stricter typing in a newer PHP exposed sloppy code</td><td>Update the plugin; report the file and line to the developer</td></tr>
</tbody>
</table>
<p>To check the current build: cPanel → Select PHP Version, <code>php -v</code> over SSH, or <code>phpinfo()</code> on a staging copy. Switching versions is instant on most panels and reversible in seconds, which makes it an excellent diagnostic: if the site comes alive on the previous build, the fault is compatibility rather than corruption. Treat that as temporary while you find the outdated component — staying on an unsupported PHP version is a security risk.</p>

<h2 id="logs">Step 8: where the server keeps its own error log</h2>
<p>WordPress' <code>debug.log</code> only captures errors after the CMS loads. For failures before that point, and for custom PHP applications, the server log is the authority. On cPanel shared hosting you normally find it in one of these places:</p>
<ul>
<li><b><code>public_html/error_log</code></b> — the fallback location on many shared servers, and the file to check first when nothing else appears.</li>
<li><b>cPanel → Metrics → Errors</b>, a filtered view of recent Apache or LiteSpeed entries.</li>
<li><b>Raw access and error logs</b> in the <code>logs</code> directory at the account root, alongside <code>public_html</code>.</li>
<li><b>MultiPHP INI or Error Logs screens</b> on newer cPanel builds, sometimes labelled "PHP Details".</li>
<li><b>Domain-specific logs</b> if the account hosts addon domains or subdomains; each can have its own file.</li>
<li><b>On a VPS or dedicated box:</b> <code>/var/log/apache2/error.log</code>, <code>/var/log/httpd/error_log</code>, <code>/var/log/litespeed/</code> or <code>/var/log/php-fpm/</code> depending on the stack.</li>
</ul>
<p>Two directives decide whether there is anything to read: <code>log_errors = On</code> controls recording, and <code>error_log</code> sets the destination path. If the account ships <code>log_errors = Off</code> in <code>.user.ini</code>, you get a blank page with no trace — exactly the situation people describe as "there is nothing in the log". Confirm both settings before concluding the server produced no record.</p>
<p>Read timestamps carefully. A fatal logged at 03:12 with no visitor present usually indicates a cron job or a backup plugin exhausting memory, not a page problem — a different diagnosis entirely.</p>

<h2 id="ini">Step 9: .user.ini versus php.ini on shared hosting</h2>
<p>People lose whole evenings here because they edit the wrong file. The difference is simple and worth memorising:</p>
<table>
<thead><tr><th>File</th><th>Where it lives</th><th>Applies to</th></tr></thead>
<tbody>
<tr><td><code>php.ini</code></td><td>Server-wide or per-account on VPS and dedicated boxes</td><td>Every PHP process using that configuration; usually not writable on shared hosting</td></tr>
<tr><td><code>.user.ini</code></td><td>Your site root on PHP-FPM setups, the common cPanel case</td><td>Only your account's PHP processes; cached for a few minutes before changes apply</td></tr>
<tr><td><code>.htaccess</code> with <code>php_value</code></td><td>Next to <code>public_html</code> on Apache with mod_php</td><td>Ignored under PHP-FPM, and can throw a 500 on LiteSpeed</td></tr>
</tbody>
</table>
<p>Practical consequences: <code>.user.ini</code> is a hidden file, so enable "Show hidden files" in File Manager or you will not see it. It uses plain <code>directive = value</code> lines with no <code>php_</code> prefix, so <code>memory_limit = 256M</code> here becomes <code>php_value memory_limit 256M</code> in <code>.htaccess</code>. Because PHP caches it, an edit may appear to do nothing for a couple of minutes — wait before assuming failure. A single malformed line in either file can blank an entire account, so change one directive at a time.</p>

<h2 id="staging">Step 10: reproduce safely on a staging copy</h2>
<p>Debugging a live business site is risky. Every page load writes to logs, every plugin toggle can trigger a redirect storm, and a mistaken file deletion is visible to customers within seconds. The professional move is to clone first.</p>
<ol>
<li><b>Take a full backup</b> through the hosting panel or <code>wp db export</code> plus a file download, and keep the copy off the server.</li>
<li><b>Create a staging subdomain</b> or a local copy. Many cPanel hosts provide a one-click staging tool; otherwise a subdomain with the same files and database works.</li>
<li><b>Set <code>WP_DEBUG_DISPLAY</code> to <code>true</code> on staging only.</b> Seeing the error printed on screen, with the file and line, is often faster than parsing a log, and on staging there is no visitor to expose.</li>
<li><b>Reproduce the fatal.</b> If it does not reproduce, the cause is environmental: a different PHP version, a missing extension, a different memory limit, or production-only caching.</li>
<li><b>Fix and verify on staging,</b> then apply the identical change to production and confirm with a hard refresh plus a cache purge.</li>
</ol>
<p>On a live site with no staging option, at least put the site into maintenance mode while you isolate plugins, and avoid working during the hours your customers are actually browsing.</p>

<h2 id="rest">Step 11: REST endpoints, timeouts and admin-only blanks</h2>
<p>Some white screens are narrower than the whole-site variety and need their own diagnosis.</p>
<h3>REST API returning 500 or blank JSON</h3>
<p>When the dashboard shows "Something has gone wrong" in the block editor, or a plugin cannot save, the underlying call is usually to the WordPress REST endpoint. Test it directly by requesting <code>/wp-json/wp/v2/posts</code> on your own domain. A JSON response means the API works and the fault is elsewhere; a blank body or a 500 points at permalink rewrite rules, a security plugin blocking internal requests, a firewall rule, or the host disabling the <code>index.php</code> rewrite. Related fixes: re-save permalinks, check for a <code>RewriteBase</code> pointing at the wrong folder, confirm the security plugin is not blocking loopback requests, and inspect <code>.htaccess</code> for a rule that denies access to <code>wp-json</code>.</p>
<h3>Timeouts masquerading as a white screen</h3>
<p>PHP stops at <code>max_execution_time</code>, and the web server stops earlier at its own limit. A page that builds slowly — a large export, a bulk image resize, a report query on a big database — can return a blank page after 30 or 60 seconds with a "maximum execution time exceeded" fatal behind it. Raising the time limit is legitimate for occasional admin jobs but is the wrong answer for a customer-facing page; that needs the query fixed or the work moved to a background process.</p>
<h3>Admin-only white screen</h3>
<p>When only <code>/wp-admin</code> goes blank, the suspects are narrower: a security or login-rename plugin, a plugin that hooks <code>admin_init</code>, an expired SSL certificate breaking forced HTTPS, or a whitespace character added to the top of a PHP file by a careless edit. That last one is common and easy to miss: a space or blank line before the opening PHP tag sends output early and breaks admin redirects. Download the file, open it in a proper editor, and confirm the very first characters are the opening tag.</p>
<h3>Opcache holding onto the old build</h3>
<p>PHP caches compiled files. After you replace a plugin file, opcache may keep serving the previous compiled version for a while, so the fix "does nothing". Wait for the cache to expire, restart PHP through the hosting panel where available, or use the host's clear-opcache action. On LiteSpeed there is often a purge button in the panel. Never conclude a fix failed before you have cleared every cache layer: object cache, page cache, opcache, CDN and browser.</p>

<h2 id="backup">Step 12: restoring from backup, and why it is last</h2>
<p>Restoring is fast and it is frequently the wrong choice. A backup rolls the whole site backwards, including content, orders, enquiries and settings changed since the snapshot. On a store that took orders yesterday, that is a business problem, not a technical one.</p>
<p>Restore when at least one of these is true:</p>
<ul>
<li>The backup predates the fault and you know exactly what you will lose.</li>
<li>You cannot identify the offending file, and the site is generating revenue that is currently stopped.</li>
<li>There is evidence of injected code, in which case cleanup belongs in the recovery workflow rather than a plain restore.</li>
<li>The database itself is damaged and rebuilding from a known-good copy is cheaper than repairing tables.</li>
</ul>
<p>If you restore, restore files and database together, then immediately re-check the PHP version, the permalinks and the debug settings, because those live outside the backed-up content in some panel configurations. Take a fresh backup the moment the site is healthy again, so the next incident has a usable reference point.</p>

<h2 id="report">Step 13: handing a developer a clean bug report</h2>
<p>Half the cost of a repair job comes from the developer having to rediscover what you already knew. A good report turns a day of investigation into an hour, and on a fixed-price job that difference is money saved rather than quality lost. Send these seven items, ideally pasted as text rather than screenshots of screenshots:</p>
<ol>
<li><b>The exact URL</b> that fails, and whether it fails for everyone or only logged-in users.</li>
<li><b>The status code</b> from the browser's Network tab: 200 with an empty body, 500, 502, 504.</li>
<li><b>The last five to ten lines of <code>debug.log</code></b> or the server <code>error_log</code>, copied verbatim including file paths and line numbers.</li>
<li><b>What changed recently:</b> plugin update, theme update, PHP version change, hosting migration, new <code>.htaccess</code> rule, a design edit.</li>
<li><b>What you already tried,</b> including plugin renames and memory-limit changes, so nobody repeats your work.</li>
<li><b>The PHP version and hosting environment</b> from the control panel, plus whether the site runs behind a CDN.</li>
<li><b>Backup availability:</b> the date of the most recent known-good backup and where it lives.</li>
</ol>
<p>Never send an admin password in the same message as the fault description. Create a separate staging or temporary account, share credentials through a channel that is not the ticket thread, and remove access when the job is done. Good developers will ask for exactly this; anyone happy to work from a screenshot alone is guessing.</p>

<h2 id="recovery">Blank screen from a break-in? We recover it whatever the cause</h2>
<p>A blank page caused by malware, a hacked file, a deleted database or a suspended host is a different job from a plugin conflict, and it is a service we run every week: <a href="/recovery.html">hacked website recovery</a>. Malware, SEO spam injection, defacement, stolen admin or FTP credentials, corrupt or wiped data, host suspension — whatever the cause, the order is the same: take a forensic copy, isolate the account, clean files and database, restore from a known-good backup, rebuild credentials and permissions, then close the entry point so the same screen does not come back in six weeks.</p>
<p>Beyond the emergency we provide website security as an ongoing service: off-site backups that are tested by restoring them, update management on a staging copy, file-change and malware alerts, login hardening, uptime and resource monitoring, and a named person on WhatsApp when something breaks. Fixed monthly price, cancel whenever, and it can start the same week as the cleanup.</p>
<div class="box3d"><p><b>Blank page you cannot pin down?</b> Send the URL and the last few lines of your error log on WhatsApp <b>0324 6627054</b>. We inspect free, tell you which file is failing and quote a fixed price before touching anything (pehle free inspection, phir fixed price).</p><p><a href="/recovery.html">Hacked website recovery service →</a> · <a href="/contact.html">Ask for a security review →</a></p></div>
`,
    faqs: [
      { q: "Does a white screen of death mean my website was hacked?", a: "Not usually. The overwhelming majority are PHP fatal errors from a plugin, theme, memory limit or PHP version change. Hackers do sometimes leave code that blanks a page, so check whether files changed that you did not change, whether unknown admin accounts exist and whether spam links appeared in Google. If any of those are true, treat it as a security incident and follow a full cleanup rather than only fixing the screen." },
      { q: "How do I see the error when I cannot reach the dashboard?", a: "Add the three debug constants to wp-config.php over SFTP or cPanel File Manager, load the broken page once, then open wp-content/debug.log. If that file stays empty, the failure happens before WordPress boots, so look at the server error log instead and check wp-config.php, mu-plugins and .htaccess directly." },
      { q: "Should I leave WP_DEBUG enabled on a live site?", a: "No. Keep WP_DEBUG_DISPLAY false so visitors never see server details, and turn WP_DEBUG and WP_DEBUG_LOG off once the fault is fixed. Delete debug.log too, because it accumulates file paths and plugin names inside a publicly reachable folder." },
      { q: "Why did my site go white after the host updated PHP?", a: "Because a plugin or theme still calls a function that newer PHP versions removed, or relies on behaviour that became stricter. Switching back to the previous PHP version in the hosting panel confirms the diagnosis in seconds, but it is a temporary measure. Update or replace the outdated component and stay on a supported build." },
      { q: "Is raising the memory limit a real fix or a workaround?", a: "Both, depending on the site. Moving from a very low limit to a sensible one is a genuine fix when the install is simply bigger than the budget allows. If a homepage needs an unusually high limit to render, the increase only hides a badly written plugin or an unbounded query, and the fault tends to come back on a busy evening." }
    ],
    related: [
      ["/blog/internal-server-error-500-fix.html", "Internal server error 500 fix"],
      ["/blog/wordpress-malware-removal-cleanup.html", "WordPress malware removal checklist"],
      ["/blog/hacked-website-recovery-pakistan.html", "Hacked website recovery in Pakistan"],
      ["/blog/domain-vs-hosting-explained.html", "Domain vs hosting explained"]
    ],
    cta: { h: "White screen — bug or break-in? We fix both", p: "We debug PHP fatal errors on a fixed price, and we recover hacked websites whatever the cause (malware, spam injection, stolen logins, defacement, deleted database). Website security is an ongoing service too: staging updates, tested off-site backups, file-change alerts and monitoring. Free inspection first.", href: "https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20white%20screen%20de%20rahi%20hai%2C%20PHP%20fatal%20error%20ka%20masla%20hai.%20Mujhe%20inspection%20chahiye.", label: "Message on WhatsApp" }
  },
  {
    slug: "internal-server-error-500-fix",
    title: "Internal Server Error 500: 15-Minute Diagnosis and Fixes",
    h1: "Internal Server Error 500: What It Means and How to Diagnose It in 15 Minutes (2026)",
    desc: "HTTP 500 means the server gave up before answering. Work the causes in order: .htaccess, permissions, PHP limits, plugins, then the server error log.",
    kw: "internal server error 500, http 500 wordpress fix, htaccess error 500, internal server error shared hosting, 500 vs 502 vs 504, file permissions 755 644, max execution time exceeded, server error log cpanel, cloudflare 521 522 524, disk quota full website",
    category: "Website Recovery",
    cluster: "trending",
    theme: "code",
    themeLabel: "Developer fix guide · server errors",
    themeHint: ".htaccess, permissions, PHP limits, server logs",
    date: "2026-11-15",
    read: 20,
    image: "service-website",
    imageAlt: "Diagnosing an internal server error 500 on shared web hosting",
    intro: "HTTP 500 tells you the server failed but not how, which is why the fix is a sequence rather than a guess. Work it in this order on shared hosting: rename .htaccess to test the number-one cause, check file and folder permissions, raise the PHP memory and time limits, disable plugins by renaming the folder, then read the server error log for the exact line. Most 500 errors on cPanel hosting are resolved in the first three steps, and the log settles anything left over.",
    body: `
<h2 id="meaning">What HTTP 500 actually says</h2>
<p>An internal server error 500 means the request reached the server, the server understood it, and something inside failed before a valid response could be produced. Status codes are grouped by who is at fault: a 4xx code means the client asked for something wrong, a 5xx code means the server could not deliver something it accepted. The 500 is the generic member of that 5xx family.</p>
<p>The important nuance is that 500 carries no detail. It is deliberately vague, because exposing the reason would leak server information to any visitor who asks. So the code is a starting gun, not a diagnosis. Everything below is about converting that single number into a file path, a directive name or a resource limit.</p>
<p>Also note where the 500 originates. On shared hosting the request passes through several pieces of software — Cloudflare or another CDN, the web server, a PHP handler, the application and the database. Any of them can produce a 5xx page, and a page branded by the CDN rather than your host usually means the failure happened behind it. Look at the styling of the error page and any reference identifier on it; those identify whose error you are actually reading.</p>
<p>One distinction saves time in a business context. A 500 that appears on every request is deterministic and almost always configuration or code. A 500 that appears intermittently is usually capacity: workers busy, disk full, or a scheduled job colliding with traffic. Treat the two as different incidents with different fixes, because chasing a deterministic bug when you have a capacity problem produces days of pointless edits.</p>

<h2 id="order">The 15-minute diagnostic order</h2>
<p>Order matters because it is arranged by likelihood divided by effort. Renaming one file takes ten seconds and fixes a large share of incidents; reading a stack trace takes longer and rarely beats the quick checks.</p>
<table>
<thead><tr><th>Minute</th><th>Check</th><th>Command or action</th><th>What it proves</th></tr></thead>
<tbody>
<tr><td>0–2</td><td>Is it really down, or just you?</td><td>Load over mobile data, incognito, and a different device</td><td>Rules out a browser cache holding an error page</td></tr>
<tr><td>2–3</td><td>Who served the error?</td><td>Read the error page branding and any reference ID</td><td>Tells you whether the fault is your host, the CDN or the app</td></tr>
<tr><td>3–5</td><td><code>.htaccess</code></td><td>Rename it to <code>.htaccess_off</code> in File Manager, reload</td><td>Confirms or clears the single most common cause</td></tr>
<tr><td>5–7</td><td>Server error log</td><td>cPanel → Metrics → Errors, or <code>public_html/error_log</code></td><td>Names the file, directive or limit that failed</td></tr>
<tr><td>7–9</td><td>Disk quota and resources</td><td>Check usage stats and inode count in the panel</td><td>A full account produces 500s with no code change at all</td></tr>
<tr><td>9–11</td><td>Permissions</td><td>Folders <code>755</code>, files <code>644</code>, owned by the account user</td><td>Rules out the second most common structural cause</td></tr>
<tr><td>11–13</td><td>PHP limits</td><td>Raise <code>memory_limit</code> and <code>max_execution_time</code> in the panel</td><td>Separates a resource ceiling from a code fault</td></tr>
<tr><td>13–15</td><td>Plugins or core files</td><td>Rename the plugins folder; verify core against a clean release</td><td>Isolates application-level faults</td></tr>
</tbody>
</table>
<p>Stop as soon as the site responds. Resist the urge to keep working down the list once the fault is gone, because extra changes make it harder to identify what actually solved it — and later you will want to know.</p>

<h2 id="htaccess">Cause 1: a bad .htaccess directive</h2>
<p>On Apache and LiteSpeed shared hosting this is the number-one cause, and it behaves exactly like a mysterious server error because <code>.htaccess</code> is read on every request and a single invalid line aborts the request before your application ever runs.</p>
<p>Typical offenders:</p>
<ul>
<li>An <code>AddType</code> or <code>DirectoryIndex</code> line pointing at a file that no longer exists.</li>
<li>A security plugin's block rule referencing a path or module the server does not have.</li>
<li><code>php_value</code> lines on a PHP-FPM or LiteSpeed server that ignores or rejects them.</li>
<li>A rewrite rule with an unterminated condition, or a duplicated <code>BEGIN/END</code> marker block left behind by a plugin that was deleted.</li>
<li>Encoding damage: a file uploaded in binary mode through FTP, or edited on Windows, leaving stray characters.</li>
<li>A <code>RewriteBase</code> left over from moving the site out of a subfolder.</li>
</ul>
<p>The test is trivially simple and is the reason it belongs early:</p>
<ol>
<li>Open the site root in cPanel File Manager (with hidden files shown) or connect over SFTP.</li>
<li>Rename <code>.htaccess</code> to <code>.htaccess_off</code>.</li>
<li>Reload the site. If it comes back, the file was the cause.</li>
<li>Restore the file from a backup copy, or regenerate it, rather than leaving it renamed — permalinks and security rules depend on it.</li>
</ol>
<p>To find the guilty line, put the old file back and re-enable sections in halves. Bisecting a forty-line file takes two reloads and beats reading it while hoping to spot the mistake. Marker blocks are the easiest thing to break: everything between a plugin's <code>BEGIN</code> and <code>END</code> comments belongs together, so deleting half of one block corrupts the whole file.</p>
<h3>Flushing permalinks to rebuild the file</h3>
<p>For WordPress, the clean regeneration route is Settings → Permalinks → Save Changes, which rewrites the standard block. If the admin area is unreachable, the equivalent from WP-CLI is <code>wp rewrite flush --hard</code>. Doing this after a migration or an SSL change fixes both 500 errors and the "page not found" errors that follow broken rewrite rules. Keep a copy of the previous file first if it contained custom security or caching rules you cannot reproduce from memory.</p>
<h3>Infinite redirect loops</h3>
<p>A forced-HTTPS rule combined with an application that also forces HTTPS, or a www-to-non-www rule fighting a canonical setting, can bounce a request until something gives up. Browsers report this as "too many redirects"; some servers surface it as a 500. Break the loop by removing one of the two rules, and check for a redirect that points a URL at itself — a condition matching the target rather than the source is a classic self-referential trap that survives testing because the homepage works while every other page fails.</p>
<h3>When the site lives in a subfolder</h3>
<p>Installations moved out of <code>/shop</code> or <code>/new</code> into the account root often keep a stale <code>RewriteBase</code>. The result can be a working homepage with broken inner pages, or a server error on anything that reaches the rewrite engine. Delete the leftover base directive, regenerate permalinks, then clear any server-side cache that stored the failing response.</p>

<h2 id="permissions">Cause 2: file permissions and ownership</h2>
<p>Web servers refuse to run code they consider unsafe, and they also refuse to write where they are not allowed. Both refusals can surface as a 500.</p>
<table>
<thead><tr><th>Item</th><th>Correct mode</th><th>What goes wrong</th></tr></thead>
<tbody>
<tr><td>Directories</td><td><code>755</code></td><td><code>777</code> is rejected by hardened servers; <code>600</code> makes folders unreadable to PHP</td></tr>
<tr><td>Files</td><td><code>644</code></td><td>Non-executable is correct for PHP files; the web user only needs read access</td></tr>
<tr><td><code>wp-config.php</code></td><td><code>440</code> or <code>640</code> where the host allows</td><td>Overly open config files trip security rules on some servers</td></tr>
<tr><td>Uploads directory</td><td><code>755</code></td><td>Too tight blocks uploads; too loose invites executable uploads</td></tr>
<tr><td>Ownership</td><td>The account's own user, and web-user group where required</td><td>Restored backups often arrive owned by the wrong user and break everything at once</td></tr>
</tbody>
</table>
<p>Fix from the shell where you have it, restricting the sweep to the site root rather than the whole home directory:</p>
<p><code>find public_html -type d -exec chmod 755 {} ;</code> and <code>find public_html -type f -exec chmod 644 {} ;</code></p>
<p>In File Manager you can select all, choose Permissions and tick "Apply to directories", then repeat for files, though it is slower and easier to get wrong on a large tree. Never apply one mode to everything at once: directories need the execute bit so they can be traversed, and giving files that same bit is how a server decides your uploads are executable.</p>
<p>Ownership problems appear most often after a restore, a migration between hosts, or an unzip performed by root over SSH. If files suddenly belong to <code>root</code> instead of your account username, the web process cannot read them, and a 500 with "permission denied" phrases in the log follows. This is a support-ticket item on shared hosting, and a one-line <code>chown</code> on a VPS you control.</p>
<p>One more permission angle worth knowing: some hardened servers refuse requests when a script sits in a world-writable directory, and several PHP handlers run under a different user than the FTP account. That mismatch means files you uploaded look correct in File Manager but are unreadable to the process actually serving the page. Check the owner column, not just the numbers.</p>

<h2 id="limits">Cause 3: PHP memory and execution time</h2>
<p>Two limits produce server errors constantly and are almost always tested too late:</p>
<ul>
<li><b><code>memory_limit</code></b> — when a PHP process exceeds it, the script dies mid-request. Depending on the stack you get a 500, a blank page or a partially rendered page.</li>
<li><b><code>max_execution_time</code></b> — a script running past the cap is killed. Long exports, bulk operations, report generation and slow database queries hit this first.</li>
</ul>
<p>Raise them through cPanel → Select PHP Version → Options, which is the dependable route on shared hosting, or through <code>.user.ini</code> for PHP-FPM accounts. Test after each change, and revert anything that makes the site worse, since a malformed directive in <code>.user.ini</code> is itself a classic 500 cause.</p>
<p>Important caveat: on many shared plans the host caps what you can set, and a higher ceiling may require a plan upgrade [VERIFY: your hosting plan's PHP limits and whether the panel lets you raise them]. Equally, a site that needs extreme values to load a normal page has a performance fault, not a limit fault. Fixing the query is cheaper forever than paying for more memory each month.</p>
<p>A related limit is the number of concurrent PHP workers. Under a traffic spike, once every worker is busy, additional requests queue and eventually fail. Shared hosts often surface this as a 508 or a 500 with "Resource Information" wording in the panel. Traffic surges from a campaign or a viral post are the usual trigger, and the honest answer is a bigger plan or better caching.</p>

<h2 id="plugin">Cause 4: a plugin or a corrupt core file</h2>
<p>Application-level faults dominate once server configuration is cleared. Isolation is the same technique as in our white screen guide: rename the plugin folder over SFTP or File Manager, confirm the site returns, then reactivate one at a time. Where WP-CLI is available, <code>wp plugin deactivate --all</code> followed by individual activations is faster and leaves fewer half-loaded states.</p>
<p>Corrupt core files are the other half. They appear after an interrupted upload, a partial auto-update, a failed migration or a cleanup that deleted the wrong thing. Verify by reinstalling core from the official source, keeping only <code>wp-content</code> and the database, or by comparing file hashes against a fresh release. On a custom PHP application, redeploy from your repository rather than editing files on the server — a hotfix typed into File Manager at midnight is how outages become week-long mysteries.</p>
<div class="bt-callout bt-callout--warn"><p><b>Watch for a plugin rewriting <code>.htaccess</code> on activation.</b> Security, caching and firewall plugins routinely modify this file. If a 500 returns every time a particular plugin is active, that plugin is writing a directive your server rejects. Read what it added, remove the incompatible line, and report it to the developer with the exact directive and your server type.</p></div>

<h2 id="logs">Cause 5: read the server error log</h2>
<p>Everything above is hypothesis. The log is evidence, and it is where a competent developer goes the moment the quick checks fail. Locations on typical hosting:</p>
<ul>
<li><b>cPanel → Metrics → Errors</b> for a filtered recent view.</li>
<li><b><code>public_html/error_log</code></b> — the fallback file on many shared accounts, and the one to check first.</li>
<li><b>The <code>logs</code> directory</b> at the account root, alongside <code>public_html</code>, holding raw access and error logs.</li>
<li><b>Log files listed in the virtual host config</b> on a VPS: commonly under <code>/var/log/apache2/</code>, <code>/var/log/httpd/</code>, <code>/var/log/litespeed/</code> or <code>/var/log/nginx/</code>.</li>
<li><b>PHP-FPM pool logs</b> when the web server itself looks healthy but requests die.</li>
</ul>
<p>Grep for the timeframe rather than scrolling. Something like <code>tail -n 200 error_log</code> gets you the recent entries, and searching for <code>PHP Fatal</code>, <code>premature EOF</code>, <code>Permission denied</code>, <code>Invalid command</code> or <code>client denied by server configuration</code> finds the meaningful lines quickly.</p>
<p>Confirm <code>log_errors = On</code> in your PHP configuration before trusting an empty log. If logging is disabled account-wide, you genuinely have nothing to read, and enabling it is step zero rather than a last resort.</p>

<h2 id="stacks">Apache, LiteSpeed and Nginx behave differently</h2>
<p>Most Pakistani shared hosting runs cPanel with LiteSpeed or Apache. Nginx is common on VPS and managed cloud. The error you see depends on which one gave up.</p>
<table>
<thead><tr><th>Server</th><th>Configuration file that can break the site</th><th>Typical 500 wording</th><th>Notes for debugging</th></tr></thead>
<tbody>
<tr><td>Apache (mod_php)</td><td><code>.htaccess</code>, <code>httpd.conf</code></td><td>"Internal Server Error" with a plain styled page</td><td><code>php_value</code> lines work here; the error log names the offending directive and line number</td></tr>
<tr><td>LiteSpeed</td><td><code>.htaccess</code>, <code>litespeed.conf</code>, <code>.litespeed</code> cache rules</td><td>"500 Internal Server Error" often with an empty body</td><td>Reads most Apache rules but rejects some; supports <code>.user.ini</code>; has its own error log location and a panel-side cache purge</td></tr>
<tr><td>Nginx</td><td>Site config blocks (<code>.htaccess</code> is ignored entirely)</td><td>"An error occurred. The website is temporarily unable to fulfill your request"</td><td>No per-directory override files, so a rule copied from an Apache tutorial silently does nothing; check <code>try_files</code> and the PHP socket path</td></tr>
<tr><td>PHP-FPM behind any of them</td><td>Pool config, <code>.user.ini</code></td><td>"Primary script unknown" or a 502 rather than 500</td><td>When the FPM master dies, every site on the box fails at once — a strong hint the fault is server-level, not yours</td></tr>
</tbody>
</table>
<p>The practical takeaway: if you copied a fix written for Apache onto an Nginx server, it will not merely fail to help, it can waste an hour of your life. Identify the stack from the hosting panel or the response headers before applying advice from a forum.</p>

<h2 id="codes">500 against 502, 503, 504 and the Cloudflare family</h2>
<p>These codes are constantly confused, and each points at a different party. Getting the distinction right saves you from emailing your developer about a hosting problem, or your host about a code problem.</p>
<table>
<thead><tr><th>Code</th><th>Who failed</th><th>Meaning</th><th>Where to look</th></tr></thead>
<tbody>
<tr><td><code>500</code></td><td>Your application or server config</td><td>Generic server failure while handling a valid request</td><td>Application error log, <code>.htaccess</code>, permissions, PHP limits</td></tr>
<tr><td><code>502</code></td><td>A proxy or gateway</td><td>Front server got an invalid response from the backend</td><td>PHP-FPM or upstream process dead, socket path wrong, backend overloaded</td></tr>
<tr><td><code>503</code></td><td>The server, deliberately or under load</td><td>Unavailable — maintenance mode, rate limiting, or capacity exhausted</td><td>Maintenance flag, firewall throttle, resource limits, host-side outage</td></tr>
<tr><td><code>504</code></td><td>A proxy or gateway, on time</td><td>Backend did not answer within the gateway timeout</td><td>Slow database query, external API call, cron contention, raised timeout needed</td></tr>
<tr><td><code>508</code></td><td>The host</td><td>Resource loop or per-account resource cap reached</td><td>CloudLinux-style limits on shared plans; upgrade or reduce concurrency</td></tr>
<tr><td><code>521</code></td><td>CDN cannot reach origin</td><td>Origin server is down or refusing connections</td><td>Host outage, firewall blocking the CDN, wrong origin IP</td></tr>
<tr><td><code>522</code></td><td>CDN timed out reaching origin</td><td>TCP connection to origin not established</td><td>Overloaded origin, routing problem, origin firewall</td></tr>
<tr><td><code>524</code></td><td>CDN gave up waiting</td><td>Origin connected but never finished responding</td><td>Long-running script, big export, slow query — the classic "works without Cloudflare" case</td></tr>
<tr><td><code>525</code>/<code>526</code></td><td>SSL between CDN and origin</td><td>Handshake failed or invalid certificate at origin</td><td>Origin certificate expiry, SSL mode mismatch — see our <a href="/blog/free-ssl-certificate-guide.html">free SSL certificate guide</a></td></tr>
</tbody>
</table>
<p>CDN codes are the ones people most often take to the wrong party. A 521, 522 or 524 is reported by the CDN but caused at the origin or between the two. Change nothing on the CDN side until you have confirmed whether the origin answers directly; a test request to the origin IP or a bypassed hostname settles it in one attempt.</p>
<div class="bt-callout bt-callout--ok"><p><b>Fast tripping tip:</b> check the response headers. A 500 arriving with a <code>server</code> header naming your hosting software came from the machine. A 5xx carrying a CDN reference identifier came from the edge. That single glance decides whether you are debugging code, contacting your host, or opening a CDN ticket.</p></div>

<h2 id="quota">Cause 6: disk quota, inodes and cron spikes</h2>
<p>Under-appreciated and remarkably common on cheap shared plans. An account that has filled its disk cannot write session files, cannot create lock files, cannot log, and cannot build temporary query results. Applications respond with a 500 that looks like a code fault.</p>
<ul>
<li><b>Disk quota full.</b> Backups, mail, unoptimised image sizes and accumulated log files fill a plan quietly over months. Check usage in the panel before checking code.</li>
<li><b>Inode exhaustion.</b> Thousands of tiny files — cache fragments, extracted email attachments, session files, node modules — can hit a file-count cap while plenty of gigabytes remain. Symptom: writes fail randomly with no space warning.</li>
<li><b>Cron collisions.</b> A scheduled backup, sitemap rebuild or report job running at the same minute as a traffic peak exhausts workers and produces intermittent 500s that "only happen at night" or "only on Monday". Review the cron list and stagger the timings.</li>
<li><b>Database growth.</b> Post revisions, transient options, spam comments and log tables inflate a database until queries time out. Cleaning them is routine maintenance, not a repair.</li>
<li><b>Mail queues.</b> A compromised or misconfigured site sending bulk mail consumes the same account resources your storefront depends on.</li>
</ul>
<p>Intermittent 500s that appear and vanish are usually resource-related rather than code-related. Deterministic bugs fail every time; capacity problems fail when the queue is full.</p>

<h2 id="host">When it genuinely is the host's fault</h2>
<p>Sometimes you do everything right and the answer is a support ticket. Hand it over when you see these patterns:</p>
<ul>
<li>Multiple unrelated sites on the same account fail simultaneously, including static pages that run no code of yours.</li>
<li>The panel itself is slow or unreachable, or the host is mid-migration and did not tell you.</li>
<li>The error log names a permission problem on files you did not touch after a restore or a server move.</li>
<li>Every PHP site on the account returns 502 or 500 while the raw HTML landing page still loads — the PHP handler is down at the server level.</li>
<li>Recent, unexplained failures started right after a kernel update, a LiteSpeed restart or a control-panel upgrade.</li>
<li>A suspension notice arrived because a neighbour on the shared server abused resources.</li>
</ul>
<p>Escalate well and you get answers in hours rather than days. Give them: the exact URL, the timestamp to the minute, the status code, the relevant log lines verbatim, the account username, the PHP version in use, and a clear statement of what you already checked. Ask specifically for the raw error log entry corresponding to your timestamp, because the filtered panel view often omits the detail that matters.</p>
<p>Cost reality for Pakistani businesses: a shared-plan resource-limit upgrade or a modest VPS move is a recurring monthly expense rather than a one-off job [VERIFY: current PKR pricing for your hosting tier and upgrade options]. Owners routinely discover that a PKR amount comparable to a couple of meals removes a whole class of outage. We quote hosting review and migration as a fixed job before recommending any change.</p>

<h2 id="prevention">Preventing the next 500</h2>
<ol>
<li><b>Never edit <code>.htaccess</code> live.</b> Copy it, edit the copy, test on staging, and keep the working original one click away.</li>
<li><b>Keep automatic daily off-site backups</b> and test a restore quarterly. A backup that has never been restored is a hypothesis.</li>
<li><b>Use staging for updates.</b> Plugin conflicts discovered on staging cost minutes; the same conflict on a live store costs a trading day.</li>
<li><b>Monitor uptime externally</b> so you learn about an outage before your customers message you on WhatsApp.</li>
<li><b>Log rotation.</b> Turn off verbose logging once a fault is closed so log files do not eat the disk quota.</li>
<li><b>Document your stack.</b> Host, server software, PHP version, memory limit, cron jobs and who has panel access. Half of incident time is normally spent discovering your own setup.</li>
<li><b>Pin permissions correctly from the start</b> and resist the reflex to set <code>777</code> to "make it work" — it creates a security hole and, on hardened servers, the very error you were trying to escape.</li>
<li><b>Keep an eye on quota.</b> A panel alert at 80 percent disk prevents the 500 that arrives at 100 percent.</li>
<li><b>Cache properly.</b> Object and page caching reduce worker pressure during spikes, which is where most shared-hosting 500s actually occur.</li>
<li><b>Update PHP deliberately.</b> Test a version bump on staging, not on the live site during business hours.</li>
</ol>
<p>None of these are exotic, and each one removes a category of outage permanently. A maintenance arrangement exists precisely for this: small recurring work that prevents large unpredictable bills.</p>

<h2 id="recovery">If the 500 is a break-in and not a bug</h2>
<p>Sometimes the status code is not a typo or a limit but an intruder: injected code in <code>.htaccess</code> or a theme file, a spam page generator exhausting the process pool, a database that was deleted or a hosting account suspended because the server was sending mail from your site. Those are recovery jobs, and we take them on whatever the cause — malware, SEO spam injection, defacement, stolen credentials, corrupt or missing data, suspension. The sequence: forensic copy first, isolate, clean files and database, restore from a known-good backup, rebuild every credential and permission, then find and close the entry point before the host puts the site back online.</p>
<p>After recovery comes the part that prevents the next incident. Website security is a service we sell monthly: tested off-site backups, update management on staging, file-change and malware scanning, login and file-permission hardening, uptime and resource monitoring, plus a written report of what was changed. Emergency cleanup and ongoing protection are separate line items, and starting the second one in the same week as the first is the cheapest decision in this guide.</p>
<div class="box3d"><p><b>Server errors eating your trading hours?</b> Send the URL, the status code and the timestamp on WhatsApp <b>0324 6627054</b>. We read the logs with you, tell you whether it is code, config or the host, and quote a fixed price before starting (free inspection, fixed price).</p><p><a href="/recovery.html">Hacked website recovery service →</a> · <a href="/contact.html">Ask for a security review →</a></p></div>
`,
    faqs: [
      { q: "What is the fastest way to find out why I get a 500 error?", a: "Rename .htaccess to .htaccess_off and reload. It takes seconds, it is reversible, and on Apache or LiteSpeed shared hosting it resolves a large share of incidents. If the site returns, restore the file section by section to find the bad directive. If nothing changes, open the server error log and read the last fatal entry." },
      { q: "Is a 500 error my hosting provider's problem or mine?", a: "Usually yours, because 500 means the server accepted the request and then failed inside your configuration or application. It is the host's problem when several unrelated sites on the account fail at once, when the panel itself is down, or when the log shows permission errors on files you never touched. Those patterns justify a support ticket." },
      { q: "Can a 500 error be a sign of hacking?", a: "Occasionally. Injected code in a theme file, .htaccess or wp-config.php can break a request, and a compromised site filling the disk with spam pages or mail queues hits resource limits. If the error appeared with unfamiliar admin users, new files or unexpected redirects, follow a full malware cleanup rather than only chasing the status code." },
      { q: "Why does my site work without Cloudflare but fail with it?", a: "Because the CDN adds its own timeout in front of your server. A slow page that finishes in fifty seconds on the origin may exceed the edge limit and return a 524. The fix is to make the page faster or move the long job into a background process, not to blame the proxy." },
      { q: "Do I need to change file permissions to 777 to fix it?", a: "No. Correct modes are 755 for directories and 644 for files, owned by your account user. Setting 777 creates a security vulnerability, and hardened servers reject world-writable files outright, so it frequently causes the very error you are trying to resolve." }
    ],
    related: [
      ["/blog/white-screen-of-death-php-error-fix.html", "White screen of death fix"],
      ["/blog/how-to-host-website-free-pakistan.html", "How to host a website free in Pakistan"],
      ["/blog/free-hosting-static-website.html", "Free hosting for static websites"],
      ["/blog/wordpress-site-keeps-getting-hacked-hardening.html", "Hardening a site that keeps getting hacked"]
    ],
    cta: { h: "500 errors, or a site hacked and offline?", p: "We diagnose 500, 502 and 504 faults on cPanel, VPS and Cloudflare setups and fix the root cause. We also recover hacked websites whatever the cause — malware, spam injection, stolen logins, wiped data, suspension — and run website security as a monthly service: tested backups, staging updates, file-change alerts and monitoring. Fixed price, free inspection.", href: "https://wa.me/923246627054?text=Assalam%20o%20Alaikum!%20Meri%20website%20par%20internal%20server%20error%20500%20aa%20raha%20hai.%20Mujhe%20inspection%20aur%20repair%20chahiye.", label: "Message on WhatsApp" }
  }
];
