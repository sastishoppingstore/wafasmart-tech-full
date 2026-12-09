// ============================================================
// WAFA SMART TECH — web development courses (10 SEO landing pages)
// Fixed, published fees. Every page is unique: syllabus, outcomes,
// audience, inclusions and FAQs. Rendered by build/courses-render.js.
// Change a fee in ONE place (the `fee` field) and rebuild.
// ============================================================
"use strict";

const COURSES = [
  /* 1 — hub / overview */
  {
    slug: "web-development-course-pakistan",
    hub: true,
    name: "Web Development Course in Pakistan",
    shortName: "Web Development (all tracks)",
    h1: "Web Development Course in Pakistan — Fees, Duration & Syllabus",
    kicker: "Pakistan · Web Development Courses",
    metaTitle: "Web Development Course in Pakistan | Wafa Smart Tech",
    metaDesc: "Web development course in Pakistan from PKR 8,000. HTML, CSS, JavaScript, React, PHP, WordPress, freelancing — live classes, real projects, certificate.",
    level: "Beginner to advanced",
    duration: "3–12 weeks",
    iso: "P12W",
    mode: "On-campus in Lahore + live online",
    modeSchema: "Blended",
    fee: 8000,
    feeNote: "starting fee · pay per track",
    batch: "New batch every Monday",
    city: "Pakistan",
    region: "Pakistan",
    sub: "Learn web development in Pakistan at fixed fees from PKR 8,000. Pick one track or build the full stack — live classes, real client projects, a certificate in your name and a portfolio that survives an interview.",
    outcomes: [
      { icon: "code", t: "Write real code, not slides", d: "Every class ends with working files on your laptop — semantic HTML, responsive CSS, JavaScript logic, database queries and a deployed site." },
      { icon: "layers", t: "Ship three portfolio projects", d: "A business landing page, a JavaScript app and a database-backed portal. These are the three links you send to employers and clients." },
      { icon: "chart", t: "Understand SEO and speed", d: "Titles, schema, Core Web Vitals and image compression — the same checklist our agency uses on paid client builds." },
      { icon: "shield", t: "Secure the basics", d: "Form validation, password hashing, prepared statements and HTTPS. You learn why each one matters before you touch a live server." },
      { icon: "wa", t: "Work the WhatsApp workflow", d: "Pakistani clients brief, approve and pay on WhatsApp. You practise scoping, daily updates and a clean handover in that channel." },
      { icon: "brief", t: "Price and present your work", d: "A written quote, a delivery date and a demo-first pitch — the exact process we use for PKR 14,000 websites and PKR 20,000 portals." }
    ],
    modules: [
      { t: "1 · Choose your track", d: "A free 30-minute call maps your goal — job, freelance income or your own business — to the shortest track. No pressure to buy the longest course." },
      { t: "2 · Free demo class", d: "Sit in on a live class before paying. See the teaching style, the batch size and the projects, then decide." },
      { t: "3 · Fundamentals block", d: "HTML structure, CSS layout, responsive design and Git. Everyone starts here, even if you have used a page builder before." },
      { t: "4 · Logic and backend block", d: "JavaScript, DOM, fetch/APIs, then PHP and MySQL or React depending on your track. Small exercises every day." },
      { t: "5 · Client-style project", d: "You receive a written brief like a real client, build it, and present it for review. Feedback is specific and written." },
      { t: "6 · Launch and job help", d: "Deploy to hosting, connect the domain, add analytics, polish the portfolio and practise interview questions and freelance proposals." }
    ],
    audience: [
      "Students and fresh graduates who want a skill that pays before their degree finishes.",
      "Shop, clinic and school owners who want to edit their own website instead of paying for every text change.",
      "Freelancers and job-seekers who need real projects and a written process, not another certificate PDF."
    ],
    tools: ["VS Code", "HTML5", "CSS3", "JavaScript", "React", "PHP", "MySQL", "WordPress", "Git", "cPanel"],
    includes: ["Live classes + recordings", "Printed notes and code files", "3 portfolio projects", "Certificate on completion", "WhatsApp support group"],
    faqs: [
      { q: "How much does a web development course cost in Pakistan?", a: "Tracks start at PKR 8,000 for HTML and CSS, PKR 10,000 for JavaScript, PKR 12,000 for WordPress or online, PKR 15,000 for PHP/MySQL or the Lahore programme, PKR 18,000 for React and PKR 30,000 for the 12-week full-stack course. The fee is fixed and written before the first class." },
      { q: "Do I need a laptop and previous experience?", a: "You need a laptop that can run VS Code and a browser. No previous coding experience is required for beginner tracks; JavaScript and React tracks expect basic HTML and CSS." },
      { q: "Are classes online or in Lahore?", a: "Both. You can join live online classes from anywhere in Pakistan or the Gulf, or attend on-campus sessions on Lahore-Sharqpur Road. Recordings are shared after every class." },
      { q: "Will I get a certificate and a job?", a: "You receive a completion certificate with a verifiable project list. We do not promise a job, but we do run portfolio reviews, mock interviews and freelance proposal practice until your work is presentable." },
      { q: "Can I pay in instalments?", a: "Yes. Most tracks allow 50% at enrolment and 50% before the final project. JazzCash, EasyPaisa and bank transfer are accepted, with a written receipt." }
    ],
    related: ["web-development-course-lahore", "online-web-development-course", "full-stack-web-development-course", "javascript-course-pakistan", "react-course-lahore", "freelancing-course-pakistan"]
  },

  /* 2 — Lahore programme */
  {
    slug: "web-development-course-lahore",
    hub: false,
    name: "Web Development Course in Lahore",
    shortName: "Web Development — Lahore",
    h1: "Web Development Course in Lahore — 8 Weeks, Real Client Projects",
    kicker: "Lahore · Web Development Course",
    metaTitle: "Web Development Course in Lahore | Wafa Smart Tech",
    metaDesc: "Web development course in Lahore, 8 weeks at PKR 15,000. On-campus or online, real client projects, certificate, portfolio and interview practice.",
    level: "Beginner",
    duration: "8 weeks",
    iso: "P8W",
    mode: "On-campus, Lahore-Sharqpur Road",
    modeSchema: "Onsite",
    fee: 15000,
    feeNote: "8-week programme",
    batch: "New batch every Monday · 6 seats",
    city: "Lahore",
    region: "Punjab, Pakistan",
    sub: "An eight-week web development course in Lahore with real client briefs, small batches and a fixed PKR 15,000 fee. Learn HTML, CSS, JavaScript, PHP and WordPress on campus at Lahore-Sharqpur Road, or join the same class live online.",
    outcomes: [
      { icon: "code", t: "A complete business website", d: "You plan, design and build a five-page responsive site — home, services, gallery, about and contact — and deploy it with SSL." },
      { icon: "cart", t: "A working order flow", d: "Build a product catalog and a WhatsApp order button that carries the item name and price into the message." },
      { icon: "gear", t: "A small admin panel", d: "Add, edit and hide content through PHP and MySQL instead of editing HTML files by hand." },
      { icon: "pin", t: "Local SEO for Lahore", d: "Area pages, Google Business setup, schema and title/meta writing for Gulberg, DHA, Johar Town and Model Town." },
      { icon: "phone", t: "Mobile QA on real phones", d: "Test on low-cost Android devices and slow connections, because most Lahore visitors never open the desktop version." },
      { icon: "brief", t: "A client-ready handover", d: "Hand over the domain, hosting, admin access and a short video walkthrough — the same handover we give paying clients." }
    ],
    modules: [
      { t: "Week 1 · HTML and page structure", d: "Semantic tags, headings, forms, tables, images and accessibility. You hand-code a one-page profile without a framework." },
      { t: "Week 2 · CSS and responsive layout", d: "Flexbox, grid, spacing systems, media queries and mobile-first thinking. Your page must survive a 320px screen." },
      { t: "Week 3 · JavaScript essentials", d: "Variables, functions, events, DOM changes and form validation. You build a quote calculator and a testimonial slider." },
      { t: "Week 4 · Design system and 3D polish", d: "Type scale, colour tokens, cards, shadows and tasteful motion. We reuse the agency's Sora and Manrope house style." },
      { t: "Week 5 · PHP and MySQL", d: "Forms that save to a database, prepared statements, sessions and a simple login. No copy-paste without understanding." },
      { t: "Week 6 · WordPress and client editing", d: "Themes, pages, menus, plugins, backups and security. You hand a site to a non-technical owner and watch them edit it." },
      { t: "Week 7 · Client project", d: "A written brief, a fixed deadline and a review. You present the build on screen and take written feedback." },
      { t: "Week 8 · Launch and interviews", d: "Deploy, connect the domain, add analytics, write your portfolio page and practise five common interview questions." }
    ],
    audience: [
      "Lahore students and job-seekers who want an evening or weekend skill with a visible portfolio.",
      "Shop, clinic and academy owners who want to stop depending on a developer for every small change.",
      "Freelancers who can design but freeze when a client asks for a database or an admin panel."
    ],
    tools: ["VS Code", "Chrome DevTools", "HTML5", "CSS3", "JavaScript", "PHP 8", "MySQL", "WordPress", "cPanel", "Git"],
    includes: ["16 on-campus sessions", "Class recordings", "3 reviewed projects", "Certificate", "30 days of post-course support"],
    faqs: [
      { q: "Where is the Lahore course held?", a: "On-campus at Lahore-Sharqpur Road, near 20 km, Lahore. WhatsApp 0324 6627054 before visiting so we can schedule a focused tour and demo class." },
      { q: "What is the fee and duration?", a: "The eight-week programme is PKR 15,000 fixed, with 50% at enrolment and 50% before the final project. Classes run twice a week, with recordings for missed sessions." },
      { q: "What time are the classes?", a: "Weekday evening batches and Saturday batches are available. Tell us your work or university schedule and we will place you in the closest batch." },
      { q: "Do I get a certificate?", a: "Yes, a completion certificate listing your three projects. Employers care more about the live links, so the portfolio is graded before the certificate is issued." },
      { q: "Can I join online instead?", a: "Yes. The same Lahore batch is streamed live, and you can switch between campus and online when needed." }
    ],
    related: ["web-development-course-pakistan", "online-web-development-course", "html-css-course-lahore", "full-stack-web-development-course", "wordpress-course-lahore"]
  },

  /* 3 — online */
  {
    slug: "online-web-development-course",
    hub: false,
    name: "Online Web Development Course",
    shortName: "Web Development — Online",
    h1: "Online Web Development Course — Live Classes From Any City",
    kicker: "Pakistan & Gulf · Online",
    metaTitle: "Online Web Development Course | Wafa Smart Tech",
    metaDesc: "Live online web development course at PKR 12,000. Evening classes, recordings, real projects and WhatsApp support for Pakistan and Gulf students.",
    level: "Beginner",
    duration: "8 weeks",
    iso: "P8W",
    mode: "Live online (Zoom) + recordings",
    modeSchema: "Online",
    fee: 12000,
    feeNote: "8-week online programme",
    batch: "New batch every Monday · 8 seats",
    city: "Pakistan",
    region: "Pakistan & Gulf",
    sub: "A live online web development course for students in Karachi, Islamabad, Peshawar, Hyderabad and the Gulf. Eight weeks, PKR 12,000 fixed, evening classes, recordings and a WhatsApp group where questions actually get answered.",
    outcomes: [
      { icon: "desk", t: "Study without moving city", d: "Attend live from home, ask questions by voice or chat, and rewatch the recording before the next class." },
      { icon: "code", t: "Build and deploy remotely", d: "Your projects go live on real hosting with a real domain — the same deploy process clients pay for." },
      { icon: "clock", t: "A schedule that fits work", d: "Evening and weekend batches, with a recorded class every session so a shift change does not cost you a week." },
      { icon: "wa", t: "Support beyond the class", d: "A WhatsApp group for errors, screenshots and code snippets. Answers come from the instructor, not a bot." },
      { icon: "chart", t: "Portfolio review on camera", d: "Share your screen, get line-by-line feedback, and leave with a fixed list of changes." },
      { icon: "shield", t: "Same certificate and files", d: "Online students receive the same code files, notes, certificate and 30-day support as on-campus students." }
    ],
    modules: [
      { t: "Week 1 · Setup and HTML", d: "Install VS Code, Git and a browser profile for development. Build and validate your first semantic page." },
      { t: "Week 2 · CSS and responsive UI", d: "Flexbox, grid, clamp-based type and mobile-first breakpoints. We review your layout at 320px, 768px and 1440px." },
      { t: "Week 3 · JavaScript logic", d: "Events, arrays, objects, functions and fetch. Build a searchable list and a form that validates before submitting." },
      { t: "Week 4 · Components and reuse", d: "Turn repeated markup into reusable patterns, then add light animation with reduced-motion support." },
      { t: "Week 5 · Backend and data", d: "PHP forms, MySQL tables, prepared statements and an admin list. Understand every query you write." },
      { t: "Week 6 · WordPress handover", d: "Set up a theme, pages, menus, plugins and backups, then hand the site to a non-technical owner." },
      { t: "Week 7 · Project week", d: "A client-style brief with a deadline. You submit a live URL and a short written explanation of your decisions." },
      { t: "Week 8 · Portfolio and pricing", d: "Write your service page, set a rate, practise a discovery call and record a two-minute project walkthrough." }
    ],
    audience: [
      "Students in cities where no practical web course is available nearby.",
      "Working people who cannot attend a fixed on-campus timetable.",
      "Overseas Pakistanis in Saudi Arabia and the UAE who want Pakistani rates and Urdu explanations."
    ],
    tools: ["Zoom", "VS Code", "Git", "HTML5", "CSS3", "JavaScript", "PHP", "MySQL", "WordPress", "cPanel"],
    includes: ["16 live sessions", "Session recordings", "Code files and notes", "Certificate", "WhatsApp support group"],
    faqs: [
      { q: "How do online classes work?", a: "Classes run live on Zoom with screen sharing, voice questions and a shared code folder. Every session is recorded and posted the same night." },
      { q: "What is the fee for the online course?", a: "PKR 12,000 fixed for the eight-week programme, paid 50% at enrolment and 50% before the final project. No hidden charges for recordings or notes." },
      { q: "What internet speed do I need?", a: "A stable 3G or better connection is enough. Classes are audio-first with slides and code, so video can be switched off when bandwidth is low." },
      { q: "Can I join from Saudi Arabia or the UAE?", a: "Yes. Evening Pakistan time works for Gulf students, and recordings cover any missed session. Payments can be made by bank transfer or Remitly-style services." },
      { q: "Is the certificate accepted by employers?", a: "It is a completion certificate from a registered Lahore software house, backed by three live projects. Bring the projects to the interview — that is what gets evaluated." }
    ],
    related: ["web-development-course-pakistan", "web-development-course-lahore", "javascript-course-pakistan", "freelancing-course-pakistan", "full-stack-web-development-course"]
  },

  /* 4 — HTML & CSS */
  {
    slug: "html-css-course-lahore",
    hub: false,
    name: "HTML & CSS Course in Lahore",
    shortName: "HTML & CSS — Lahore",
    h1: "HTML & CSS Course in Lahore — Build Your First Website in 4 Weeks",
    kicker: "Lahore · HTML & CSS",
    metaTitle: "HTML & CSS Course in Lahore | Wafa Smart Tech",
    metaDesc: "HTML and CSS course in Lahore, 4 weeks at PKR 8,000. Hand-code responsive pages, learn flexbox and grid, and publish a live website with SSL.",
    level: "Beginner",
    duration: "4 weeks",
    iso: "P4W",
    mode: "On-campus + live online",
    modeSchema: "Blended",
    fee: 8000,
    feeNote: "4-week foundation",
    batch: "New batch every Monday",
    city: "Lahore",
    region: "Punjab, Pakistan",
    sub: "A four-week HTML and CSS course in Lahore for absolute beginners. Hand-code responsive pages, master flexbox and grid, and publish a live website with SSL — PKR 8,000 fixed, no prior experience needed.",
    outcomes: [
      { icon: "code", t: "Hand-code clean HTML", d: "Headings, lists, links, forms, tables, images and semantic landmarks, written from a blank file without a page builder." },
      { icon: "layers", t: "Lay out with flexbox and grid", d: "Build navigation bars, card grids, split sections and footers that behave at every screen width." },
      { icon: "phone", t: "Design mobile-first", d: "Start at 320px, then add breakpoints. Your final page must pass a real phone test, not just a browser resize." },
      { icon: "bolt", t: "Make pages fast", d: "Compress images, use WebP, avoid unused CSS and keep the first screen under three seconds on a weak connection." },
      { icon: "spark", t: "Add tasteful motion", d: "Hover states, reveal-on-scroll and a simple 3D card tilt — with prefers-reduced-motion respected." },
      { icon: "check", t: "Publish it live", d: "Upload to hosting, connect a domain, enable SSL and submit the page to Google Search Console." }
    ],
    modules: [
      { t: "Week 1 · HTML from zero", d: "Document structure, text, links, images, forms and accessibility. You build a personal profile page by hand." },
      { t: "Week 2 · CSS fundamentals", d: "Selectors, specificity, the box model, spacing, colours, typography and a reusable class system." },
      { t: "Week 3 · Layout systems", d: "Flexbox for rows and navigation, CSS grid for galleries and dashboards, plus sticky and fixed positioning." },
      { t: "Week 4 · Responsive and launch", d: "Media queries, fluid type, image srcset, performance checks, hosting upload and SSL." },
      { t: "Extra · Landing page build", d: "You rebuild a real business landing page from a screenshot — hero, features, pricing, FAQ and a WhatsApp call to action." },
      { t: "Extra · Code review", d: "A line-by-line review of your files: naming, structure, duplication and accessibility warnings." }
    ],
    audience: [
      "Complete beginners who have never opened a code editor.",
      "Designers who use Canva or Figma but cannot turn a layout into a live page.",
      "Business owners who want to edit their own site without calling a developer."
    ],
    tools: ["VS Code", "Chrome DevTools", "HTML5", "CSS3", "WebP", "Git", "cPanel"],
    includes: ["8 hands-on sessions", "Starter code files", "One reviewed landing page", "Certificate", "Hosting setup help"],
    faqs: [
      { q: "How much is the HTML and CSS course?", a: "PKR 8,000 fixed for four weeks, including code files, review and certificate. There are no extra charges for the hosting walkthrough." },
      { q: "Do I need to know programming?", a: "No. This is the starting point. If you can type and use a browser, you can follow the first class." },
      { q: "Will I build a real website?", a: "Yes. You finish with a responsive landing page published on live hosting with SSL, plus the source files in your own folder." },
      { q: "Is this enough to get freelance work?", a: "It is enough for small landing pages and template edits. For client databases and payments, continue with JavaScript and PHP or WordPress." },
      { q: "What should I bring?", a: "A laptop, a charger and a notebook. We provide the code files, hosting walkthrough and a browser checklist." }
    ],
    related: ["javascript-course-pakistan", "wordpress-course-lahore", "web-development-course-lahore", "web-development-course-pakistan", "freelancing-course-pakistan"]
  },

  /* 5 — JavaScript */
  {
    slug: "javascript-course-pakistan",
    hub: false,
    name: "JavaScript Course in Pakistan",
    shortName: "JavaScript — Pakistan",
    h1: "JavaScript Course in Pakistan — From Basics to Real Apps",
    kicker: "Pakistan · JavaScript",
    metaTitle: "JavaScript Course in Pakistan | Wafa Smart Tech",
    metaDesc: "JavaScript course in Pakistan, 5 weeks at PKR 10,000. Learn DOM, events, APIs, async/await and build three interactive apps with live code reviews.",
    level: "Beginner to intermediate",
    duration: "5 weeks",
    iso: "P5W",
    mode: "Live online + Lahore campus",
    modeSchema: "Blended",
    fee: 10000,
    feeNote: "5-week programme",
    batch: "New batch every Monday",
    city: "Pakistan",
    region: "Pakistan",
    sub: "A practical JavaScript course in Pakistan. Five weeks, PKR 10,000, and you finish with three working apps: a quote calculator, a searchable catalog and a weather dashboard that talks to a real API.",
    outcomes: [
      { icon: "code", t: "Think in functions and data", d: "Variables, scope, arrays, objects and functions — practised daily instead of memorised from slides." },
      { icon: "gear", t: "Control the page with the DOM", d: "Select, create, update and remove elements; handle clicks, input, submit and keyboard events." },
      { icon: "bolt", t: "Use APIs and async code", d: "fetch, promises, async/await, loading states and error handling against a real public API." },
      { icon: "shield", t: "Validate before you send", d: "Client-side validation, clear error messages and protection against duplicate submissions." },
      { icon: "layers", t: "Structure a small app", d: "Split code into modules, keep state in one place and avoid the tangled onclick handlers beginners ship." },
      { icon: "chart", t: "Debug without guessing", d: "Breakpoints, the console, network panel and a repeatable method for finding the line that broke." }
    ],
    modules: [
      { t: "Week 1 · Language basics", d: "Values, types, operators, conditionals, loops and functions. Daily 20-minute exercises with instant review." },
      { t: "Week 2 · Arrays, objects and the DOM", d: "Render lists from data, filter and sort, and update the page without reloading." },
      { t: "Week 3 · Events and forms", d: "Clicks, input, submit, debounce, validation and accessible error messages." },
      { t: "Week 4 · APIs and async", d: "fetch, JSON, promises, async/await, loading skeletons and graceful failure when the network drops." },
      { t: "Week 5 · Project and review", d: "Build a small app from a written brief, then present it and refactor it after review." },
      { t: "Extra · Modern syntax", d: "Template literals, destructuring, spread, modules and the parts of ES2020+ you will actually use." }
    ],
    audience: [
      "HTML/CSS learners who can build a page but cannot make it interactive.",
      "WordPress users who want to fix small JavaScript problems without hiring someone.",
      "Job-seekers preparing for a front-end interview or a junior developer test."
    ],
    tools: ["VS Code", "Chrome DevTools", "JavaScript ES2020+", "Fetch API", "Git", "JSON"],
    includes: ["10 live sessions", "Recordings", "3 working apps", "Code review", "Certificate"],
    faqs: [
      { q: "What is the JavaScript course fee?", a: "PKR 10,000 fixed for five weeks, including recordings, code reviews and a certificate. Payment is 50% at enrolment and 50% before the final project." },
      { q: "Do I need HTML and CSS first?", a: "Yes, basic HTML and CSS are required. If you are starting from zero, take the four-week HTML and CSS course first." },
      { q: "Will I learn React in this course?", a: "No. This course covers vanilla JavaScript and the DOM. React is a separate five-week course that builds on this foundation." },
      { q: "How much homework is there?", a: "About 45–60 minutes after each class. The exercises are short and reviewed, so falling behind is visible early." },
      { q: "Is the course useful for backend work?", a: "It teaches the language fundamentals and async patterns used by Node.js, but it does not cover servers or databases. Pair it with the PHP and MySQL course for backend work." }
    ],
    related: ["react-course-lahore", "html-css-course-lahore", "full-stack-web-development-course", "web-development-course-pakistan", "freelancing-course-pakistan"]
  },

  /* 6 — React */
  {
    slug: "react-course-lahore",
    hub: false,
    name: "React JS Course in Lahore",
    shortName: "React JS — Lahore",
    h1: "React JS Course in Lahore — Build Modern Web Apps",
    kicker: "Lahore · React JS",
    metaTitle: "React JS Course in Lahore | Wafa Smart Tech",
    metaDesc: "React JS course in Lahore, 5 weeks at PKR 18,000. Components, hooks, routing, API data and a deployed dashboard project with code review.",
    level: "Intermediate",
    duration: "5 weeks",
    iso: "P5W",
    mode: "On-campus + live online",
    modeSchema: "Blended",
    fee: 18000,
    feeNote: "5-week programme",
    batch: "New batch every Monday · 6 seats",
    city: "Lahore",
    region: "Punjab, Pakistan",
    sub: "A hands-on React JS course in Lahore for developers who already know JavaScript. Five weeks, PKR 18,000, and you deploy a real dashboard with components, hooks, routing and API data.",
    outcomes: [
      { icon: "layers", t: "Build with components", d: "Break a screen into reusable components with clear props, sensible state and no copy-pasted markup." },
      { icon: "gear", t: "Use hooks correctly", d: "useState, useEffect, useRef, useMemo and custom hooks — including the dependency-array mistakes that cause infinite loops." },
      { icon: "chart", t: "Fetch and cache data", d: "Loading, error and empty states; aborting stale requests; keeping the UI honest when the API is slow." },
      { icon: "code", t: "Route a multi-page app", d: "Client-side routing, protected routes, deep links and a 404 page that does not break the back button." },
      { icon: "bolt", t: "Optimise the bundle", d: "Code splitting, lazy loading, image sizing and a Lighthouse pass before the final demo." },
      { icon: "brief", t: "Ship like a team", d: "Folder structure, environment variables, Git branches and a build that a client can host on any static server." }
    ],
    modules: [
      { t: "Week 1 · Components and JSX", d: "Project setup with Vite, JSX rules, props, conditional rendering and list keys." },
      { t: "Week 2 · State and events", d: "Lifting state, controlled forms, derived values and avoiding duplicated sources of truth." },
      { t: "Week 3 · Effects and data", d: "useEffect, cleanup, fetching, loading and error states, and a small custom data hook." },
      { t: "Week 4 · Routing and structure", d: "React Router, nested layouts, protected routes, shared state and folder conventions." },
      { t: "Week 5 · Dashboard project", d: "Build a filterable admin dashboard from a written brief, then deploy it and present it." },
      { t: "Extra · Performance review", d: "Measure, then fix: memoisation, lazy routes, image sizes and render-count debugging." }
    ],
    audience: [
      "JavaScript developers who want a modern front-end job or better freelance rates.",
      "Agency developers maintaining a React codebase without formal training.",
      "Backend developers who need to build and debug the front end themselves."
    ],
    tools: ["VS Code", "Vite", "React 18", "React Router", "JavaScript ES2020+", "Git", "Lighthouse"],
    includes: ["10 live sessions", "Starter repo", "Deployed dashboard", "Code review", "Certificate"],
    faqs: [
      { q: "What does the React course cost?", a: "PKR 18,000 fixed for five weeks, including the starter repository, recordings, code review and certificate. Instalments are 50% at enrolment and 50% before the final project." },
      { q: "Do I need JavaScript experience?", a: "Yes. You should be comfortable with functions, arrays, objects, the DOM and basic async code. Our JavaScript course covers exactly that." },
      { q: "Do you teach Next.js?", a: "The core course is React with Vite. Next.js routing and server rendering are covered as an optional final module for students who want it." },
      { q: "Will I get a job after this?", a: "You will have one deployed React project and a review history. We run interview practice and portfolio checks, but hiring depends on your interview performance." },
      { q: "Can I attend online?", a: "Yes. Campus seats are limited to six, and the same sessions are streamed live with recordings." }
    ],
    related: ["javascript-course-pakistan", "full-stack-web-development-course", "web-development-course-lahore", "php-mysql-course-pakistan", "freelancing-course-pakistan"]
  },

  /* 7 — PHP & MySQL */
  {
    slug: "php-mysql-course-pakistan",
    hub: false,
    name: "PHP & MySQL Course in Pakistan",
    shortName: "PHP & MySQL — Pakistan",
    h1: "PHP & MySQL Course in Pakistan — Backend, Databases & Admin Panels",
    kicker: "Pakistan · PHP & MySQL",
    metaTitle: "PHP & MySQL Course in Pakistan | Wafa Smart Tech",
    metaDesc: "PHP and MySQL course in Pakistan, 6 weeks at PKR 15,000. Learn backend forms, databases, logins and admin panels by building a working portal.",
    level: "Beginner to intermediate",
    duration: "6 weeks",
    iso: "P6W",
    mode: "Live online + Lahore campus",
    modeSchema: "Blended",
    fee: 15000,
    feeNote: "6-week programme",
    batch: "New batch every Monday",
    city: "Pakistan",
    region: "Pakistan",
    sub: "A backend course that turns forms into databases. Six weeks of PHP 8 and MySQL, PKR 15,000, and you build a working admin portal with login, CRUD, search and exports — the same stack behind most Pakistani business sites.",
    outcomes: [
      { icon: "gear", t: "Connect PHP to MySQL", d: "Create tables, insert and read records, and use prepared statements so user input can never break a query." },
      { icon: "brief", t: "Build a real admin panel", d: "List, search, add, edit and delete records with pagination and confirmation dialogs." },
      { icon: "shield", t: "Handle logins safely", d: "Password hashing, sessions, role checks and logout. You test what happens when a user edits the URL by hand." },
      { icon: "mail", t: "Send and validate forms", d: "Server-side validation, file uploads with type and size checks, and email or WhatsApp handoff." },
      { icon: "chart", t: "Export data", d: "CSV exports and printable reports for the owner who still wants a spreadsheet." },
      { icon: "bolt", t: "Deploy on cPanel", d: "Upload, set permissions, create the database, import SQL and switch on HTTPS without breaking the site." }
    ],
    modules: [
      { t: "Week 1 · PHP foundations", d: "Syntax, variables, arrays, functions, includes and request handling. Build a multi-page site with shared header and footer." },
      { t: "Week 2 · Forms and validation", d: "GET vs POST, sanitising, required fields, CSRF basics and clear error messages." },
      { t: "Week 3 · MySQL and schema design", d: "Tables, keys, relationships, indexes and the queries behind a products and orders schema." },
      { t: "Week 4 · CRUD and admin", d: "Create, read, update, delete with prepared statements, search, sorting and pagination." },
      { t: "Week 5 · Auth and roles", d: "Registration, login, hashed passwords, sessions, role-based access and logout." },
      { t: "Week 6 · Portal project", d: "Build and deploy a small management portal, then document the setup and hand it over." }
    ],
    audience: [
      "Front-end learners who want to build complete sites instead of static pages.",
      "Business owners who need a simple stock, booking or records system.",
      "Freelancers quoting portals and admin panels who currently outsource the backend."
    ],
    tools: ["PHP 8", "MySQL", "phpMyAdmin", "VS Code", "cPanel", "Git"],
    includes: ["12 live sessions", "Database schema files", "Working portal project", "Code review", "Certificate"],
    faqs: [
      { q: "What is the PHP and MySQL course fee?", a: "PKR 15,000 fixed for six weeks, including recordings, schema files, project review and certificate. Pay 50% at enrolment and 50% before the final project." },
      { q: "Is PHP still worth learning in 2026?", a: "Yes for Pakistani business sites. Most shared hosting, WordPress and local client work runs on PHP, and it is the fastest path to a database-backed site on a PKR 20,000 budget." },
      { q: "Do I need JavaScript first?", a: "Basic JavaScript helps for form interactions, but it is not required. HTML and CSS are required." },
      { q: "Will I learn Laravel?", a: "No. The course teaches plain PHP so you understand the request, database and session flow. Laravel is easier to learn afterwards." },
      { q: "Can I build a school or clinic system after this?", a: "Yes, a small one. You will know CRUD, roles and reports. Larger systems need more time, testing and a written scope." }
    ],
    related: ["javascript-course-pakistan", "wordpress-course-lahore", "full-stack-web-development-course", "web-development-course-pakistan", "react-course-lahore"]
  },

  /* 8 — WordPress */
  {
    slug: "wordpress-course-lahore",
    hub: false,
    name: "WordPress Course in Lahore",
    shortName: "WordPress — Lahore",
    h1: "WordPress Course in Lahore — Build & Sell Client Sites in 3 Weeks",
    kicker: "Lahore · WordPress",
    metaTitle: "WordPress Course in Lahore | Wafa Smart Tech",
    metaDesc: "WordPress course in Lahore, 3 weeks at PKR 12,000. Build client-ready sites, secure and speed them up, and hand over an editable website with confidence.",
    level: "Beginner",
    duration: "3 weeks",
    iso: "P3W",
    mode: "On-campus + live online",
    modeSchema: "Blended",
    fee: 12000,
    feeNote: "3-week programme",
    batch: "New batch every Monday",
    city: "Lahore",
    region: "Punjab, Pakistan",
    sub: "A three-week WordPress course in Lahore for people who want to sell websites, not just blog. PKR 12,000 fixed — install, design, secure, speed up and hand over a client-ready site you can charge for.",
    outcomes: [
      { icon: "desk", t: "Install the right stack", d: "Domain, hosting, SSL, WordPress, theme and the minimum plugin set — without the 30-plugin mess." },
      { icon: "pen", t: "Build pages that look custom", d: "Block editor patterns, reusable templates, brand colours, typography and responsive spacing." },
      { icon: "cart", t: "Sell with WooCommerce", d: "Products, variations, shipping, COD and bank transfer, order emails and a simple checkout flow." },
      { icon: "shield", t: "Secure and back up", d: "Updates, strong logins, role limits, backups and a recovery plan for the day a plugin breaks the site." },
      { icon: "bolt", t: "Pass a speed check", d: "Caching, image compression, lazy loading and plugin cleanup to get a small business site under three seconds." },
      { icon: "brief", t: "Hand over properly", d: "A short training video, an admin account for the owner and a written list of what they can safely change." }
    ],
    modules: [
      { t: "Week 1 · Install and design", d: "Hosting, domain, SSL, theme setup, menus, pages, typography and a five-page business site." },
      { t: "Week 2 · WooCommerce and forms", d: "Products, payments, delivery charges, order emails, contact forms and WhatsApp order buttons." },
      { t: "Week 3 · Speed, security and handover", d: "Caching, backups, updates, roles, a client training video and a priced maintenance offer." },
      { t: "Extra · Elementor and blocks", d: "When to use the block editor, when a builder saves time, and how to avoid a slow page built from 40 nested sections." },
      { t: "Extra · SEO setup", d: "Permalinks, titles, schema, sitemap, Google Search Console and local business details." },
      { t: "Extra · Pricing your service", d: "A simple PKR 14,000 site package, a PKR 20,000 store package and a PKR 5,000 monthly care plan." }
    ],
    audience: [
      "Beginners who want a fast, sellable skill without learning a programming language first.",
      "Shop and clinic owners who want to run their own site and catalog.",
      "Freelancers who want a repeatable package, a checklist and a maintenance retainer."
    ],
    tools: ["WordPress", "WooCommerce", "cPanel", "Cloudflare", "Google Search Console", "Canva"],
    includes: ["6 hands-on sessions", "Staging site access", "One reviewed client site", "Certificate", "30-day support"],
    faqs: [
      { q: "How much is the WordPress course?", a: "PKR 12,000 fixed for three weeks, including hosting walkthrough, staging access, project review and certificate." },
      { q: "Do I need coding knowledge?", a: "No. You should be comfortable using a browser and file manager. A little HTML helps when editing small design details." },
      { q: "Will I build a complete website?", a: "Yes. You build a five-page business site and a small WooCommerce store on staging, then move one of them live." },
      { q: "Can I earn after this course?", a: "Yes, if you package it. Students typically start with PKR 10,000–20,000 sites plus a small monthly care fee. The course includes a pricing and proposal checklist." },
      { q: "Do you cover SEO plugins?", a: "Yes, but we focus on the fundamentals first: permalinks, titles, headings, schema, sitemap and Google Search Console." }
    ],
    related: ["html-css-course-lahore", "web-development-course-lahore", "freelancing-course-pakistan", "php-mysql-course-pakistan", "web-development-course-pakistan"]
  },

  /* 9 — Full-stack */
  {
    slug: "full-stack-web-development-course",
    hub: false,
    name: "Full-Stack Web Development Course",
    shortName: "Full-Stack — 12 weeks",
    h1: "Full-Stack Web Development Course — 12 Weeks, Job-Ready Portfolio",
    kicker: "Pakistan · Full-Stack",
    metaTitle: "Full-Stack Web Development Course | Wafa Smart Tech",
    metaDesc: "12-week full-stack web development course at PKR 30,000. HTML, CSS, JavaScript, React, PHP, MySQL, Git and deployment with three portfolio projects.",
    level: "Beginner to job-ready",
    duration: "12 weeks",
    iso: "P12W",
    mode: "Live online + Lahore campus",
    modeSchema: "Blended",
    fee: 30000,
    feeNote: "12-week programme",
    batch: "New batch every Monday · 8 seats",
    city: "Pakistan",
    region: "Pakistan",
    sub: "The complete path from blank editor to deployed full-stack application. Twelve weeks, PKR 30,000 fixed — front end, back end, database, Git and deployment, with three portfolio projects and interview practice.",
    outcomes: [
      { icon: "code", t: "Front end you can defend", d: "Semantic HTML, responsive CSS, modern JavaScript and React components — explained line by line in review." },
      { icon: "gear", t: "A backend you understand", d: "PHP 8, MySQL schema design, prepared statements, sessions and role-based admin access." },
      { icon: "layers", t: "Three portfolio projects", d: "A business site, a React dashboard and a database-backed portal — the three links that carry your CV." },
      { icon: "shield", t: "Security habits", d: "Input validation, password hashing, HTTPS, file-upload rules and a checklist before every deploy." },
      { icon: "chart", t: "Performance and SEO", d: "Core Web Vitals, image budgets, schema and sitemaps, measured rather than assumed." },
      { icon: "brief", t: "Interview and client practice", d: "Mock interviews, code explanations, written quotes and a live project walkthrough on camera." }
    ],
    modules: [
      { t: "Weeks 1–2 · HTML, CSS and responsive design", d: "Structure, layout, type, colour, mobile-first breakpoints and a reviewed landing page." },
      { t: "Weeks 3–4 · JavaScript and the DOM", d: "Logic, events, forms, fetch, async/await and a small interactive app." },
      { t: "Weeks 5–6 · React and component UI", d: "Components, props, state, hooks, routing and a data-driven dashboard." },
      { t: "Weeks 7–8 · PHP and MySQL", d: "Schemas, CRUD, auth, roles, file uploads and a working admin portal." },
      { t: "Weeks 9–10 · Integration and security", d: "Connect React to the API, handle errors, validate on both sides and harden the deploy." },
      { t: "Weeks 11–12 · Portfolio, deploy and interviews", d: "Deploy all three projects, write case studies, rehearse interview answers and present to the group." }
    ],
    audience: [
      "Career-changers who want one structured programme instead of ten disconnected tutorials.",
      "Freelancers who can build a page but lose confidence when a database or login is required.",
      "Graduates who need three real projects and a clear explanation of their own code."
    ],
    tools: ["VS Code", "Git", "HTML5", "CSS3", "JavaScript", "React", "PHP 8", "MySQL", "cPanel", "Lighthouse"],
    includes: ["24 live sessions", "All recordings", "3 deployed projects", "Weekly code review", "Interview practice + certificate"],
    faqs: [
      { q: "What does the full-stack course cost?", a: "PKR 30,000 fixed for twelve weeks. Instalments are 50% at enrolment, 25% after week six and 25% before the final project. No hidden lab or certificate charges." },
      { q: "How much time per week?", a: "Plan for six to eight hours: two live sessions plus project work. Students with full-time jobs usually take the evening batch." },
      { q: "Do I need prior experience?", a: "No coding experience is required, but you must be comfortable with a computer and basic maths. We start from HTML." },
      { q: "Will I be job-ready?", a: "You will have three deployed projects and interview practice. Job-readiness still depends on your effort; we do not guarantee employment." },
      { q: "Is there a certificate?", a: "Yes, with a project list and a review score. The live portfolio matters more, so it is assessed first." }
    ],
    related: ["javascript-course-pakistan", "react-course-lahore", "php-mysql-course-pakistan", "web-development-course-lahore", "online-web-development-course", "freelancing-course-pakistan"]
  },

  /* 10 — Freelancing */
  {
    slug: "freelancing-course-pakistan",
    hub: false,
    name: "Freelancing Course in Pakistan",
    shortName: "Freelancing — Pakistan",
    h1: "Freelancing Course in Pakistan — Start Earning With Web Skills",
    kicker: "Pakistan · Freelancing",
    metaTitle: "Freelancing Course in Pakistan | Wafa Smart Tech",
    metaDesc: "Freelancing course in Pakistan, 4 weeks at PKR 10,000. Pick a service, price it, write proposals, get paid and handle clients without losing money.",
    level: "Beginner",
    duration: "4 weeks",
    iso: "P4W",
    mode: "Live online + Lahore campus",
    modeSchema: "Blended",
    fee: 10000,
    feeNote: "4-week programme",
    batch: "New batch every Monday",
    city: "Pakistan",
    region: "Pakistan",
    sub: "A four-week freelancing course for people who already have a skill and need clients. PKR 10,000 fixed — choose a service, price it, write proposals, vet clients, get paid and keep the work profitable.",
    outcomes: [
      { icon: "brief", t: "A narrow, sellable service", d: "Stop offering everything. Pick one outcome — a five-page business site, a WordPress store or an AI receptionist — and package it." },
      { icon: "chart", t: "Pricing without guessing", d: "Cost your hours, set a floor, quote in writing and raise the price when demand exceeds your calendar." },
      { icon: "pen", t: "Proposals that get replies", d: "A short structure: their problem, your proof, the deliverable, the price, the deadline. No 900-word essays." },
      { icon: "shield", t: "Client vetting and scope", d: "Spot the free-work request, the moving goalposts and the client who will not pay. Put revisions in writing." },
      { icon: "wa", t: "Communication that closes", d: "WhatsApp and email templates for discovery, updates, delays and handover — in English and Roman Urdu." },
      { icon: "check", t: "Get paid safely", d: "Advance payments, JazzCash, bank transfer, Wise/Payoneer basics and a simple invoice that looks professional." }
    ],
    modules: [
      { t: "Week 1 · Pick your service and market", d: "Choose a niche, study five competitors, and write a one-line offer you can repeat on a call." },
      { t: "Week 2 · Portfolio and proof", d: "Build a one-page portfolio, three case studies and a demo you can show before being hired." },
      { t: "Week 3 · Proposals, pricing and outreach", d: "Write three proposal templates, practise a discovery call and send ten real messages with tracked results." },
      { t: "Week 4 · Delivery, payment and retention", d: "Scope documents, revision policy, invoices, advances and a simple monthly care plan." },
      { t: "Extra · Platforms vs direct clients", d: "When Upwork and Fiverr help, when they trap you on price, and how direct WhatsApp clients compare." },
      { t: "Extra · Records and tax", d: "Keep income records, separate business money and understand the basics of freelance tax filing in Pakistan." }
    ],
    audience: [
      "Developers and designers who can do the work but freeze when it comes to charging.",
      "Students who want income before graduation without waiting for a job offer.",
      "Small agency owners who need a repeatable sales and delivery process."
    ],
    tools: ["WhatsApp Business", "Google Docs", "Canva", "Google Sheets", "Payoneer", "Wise"],
    includes: ["8 live sessions", "Proposal and scope templates", "Invoice template", "Portfolio review", "Certificate"],
    faqs: [
      { q: "How much is the freelancing course?", a: "PKR 10,000 fixed for four weeks, including templates, proposal reviews and a certificate. Pay 50% at enrolment and 50% before the final pitch." },
      { q: "Do I need a technical skill first?", a: "Yes. This course sells a skill you already have. If you are starting from zero, take HTML/CSS or WordPress first, then return for freelancing." },
      { q: "Will you create my Upwork or Fiverr account?", a: "We help you set up a profile and write the description, but we do not sell accounts or guarantee platform approval." },
      { q: "How much can a beginner earn?", a: "A first small website often sells for PKR 10,000–20,000 in Pakistan, or $50–150 internationally. The course focuses on repeat clients, not one-off cheap gigs." },
      { q: "Do you cover contracts?", a: "Yes, a simple one-page scope and payment agreement in plain English, plus WhatsApp message templates that confirm changes in writing." }
    ],
    related: ["wordpress-course-lahore", "web-development-course-pakistan", "javascript-course-pakistan", "online-web-development-course", "full-stack-web-development-course"]
  }
];

module.exports = { COURSES };
