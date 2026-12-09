/* ==========================================================================
   MASAR ALMUTAMAR — site runtime
   - loads vehicles.json (single source of truth)
   - EN / AR switching with RTL
   - fleet rendering, filters, related vehicles
   - car detail hydration
   - WhatsApp booking links & quote form
   ========================================================================== */
(function () {
  'use strict';

  var LS_LANG = 'masar:lang';
  var root = document.documentElement;
  var body = document.body;
  var base = body.getAttribute('data-base') || (/\/(cars|services|routes|cities|guides|company)\//.test(location.pathname) ? '../' : '');
  var page = body.getAttribute('data-page') || 'home';

  /* ---------------- multi-domain SEO resolution ----------------
     Static tags point to the primary domain for SEO consolidation.
     When the same site is opened on an approved mirror, canonical /
     og:url / og:image and JSON-LD URLs follow the active host so no
     link points to an unrelated domain. */
  var PRIMARY_DOMAIN = 'masarumrahtaxi.com';
  var APPROVED_DOMAINS = ['masarumrahtaxi.com', 'masarumrahtaxi.online', 'masarumrahtaxi.org'];
  (function resolveActiveDomain() {
    try {
      var host = (location.hostname || '').toLowerCase().replace(/^www\./, '');
      if (APPROVED_DOMAINS.indexOf(host) < 0 || host === PRIMARY_DOMAIN) { return; }
      var from = 'https://' + PRIMARY_DOMAIN;
      var to = 'https://' + host;

      var nodes = document.querySelectorAll('link[rel="canonical"],meta[property="og:url"],meta[property="og:image"]');
      for (var i = 0; i < nodes.length; i++) {
        var attr = nodes[i].tagName === 'LINK' ? 'href' : 'content';
        var value = nodes[i].getAttribute(attr) || '';
        if (value.indexOf(from) === 0) { nodes[i].setAttribute(attr, to + value.slice(from.length)); }
      }

      var scripts = document.querySelectorAll('script[type="application/ld+json"]');
      for (var j = 0; j < scripts.length; j++) {
        var raw = scripts[j].textContent || '';
        if (raw.indexOf(from) < 0) { continue; }
        var replaced = raw.split(from).join(to);
        try { scripts[j].textContent = JSON.stringify(JSON.parse(replaced)); }
        catch (e) { scripts[j].textContent = replaced; }
      }
    } catch (e) {}
  })();

  var lang = 'en';
  try {
    var saved = localStorage.getItem(LS_LANG);
    if (saved === 'ar' || saved === 'en') { lang = saved; }
    else if ((navigator.language || 'en').toLowerCase().indexOf('ar') === 0) { lang = 'ar'; }
  } catch (e) {}

  var company = {};
  var vehicles = [];
  var isAr = function () { return lang === 'ar'; };
  var pick = function (obj, key) {
    return (obj && (obj[key + (isAr() ? 'Ar' : '')] || obj[key])) || '';
  };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var bySlug = function (slug) {
    for (var i = 0; i < vehicles.length; i++) {
      if (vehicles[i].slug === slug) { return vehicles[i]; }
    }
    return null;
  };
  var assetSrc = function (path) {
    if (/^(data:|https?:|\/)/.test(path || '')) { return path; }
    return base + path;
  };

  /* ---------------- icons ---------------- */
  var ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm4.52 12.15c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z"/></svg>',
    seat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 19v-2m12 2v-2M5 13V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6"/><rect x="4" y="13" width="16" height="4" rx="1.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="7" width="14" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M9 11v5m6-5v5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-9Z"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16v-3l2-5a2 2 0 0 1 1.9-1.3h8.2A2 2 0 0 1 18 8l2 5v3"/><path d="M3 16h18v2.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18H6.5v.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V16Z"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8.5a15 15 0 0 1 19 0"/><path d="M5.5 12a10.5 10.5 0 0 1 13 0"/><path d="M8.5 15.5a6 6 0 0 1 7 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.9-5.2 2.9 1-5.9L3.5 9.2l5.9-.8L12 3Z"/></svg>',
    verified: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 5.5 5.6v5.6c0 4.3 2.8 8 6.5 9.2 3.7-1.2 6.5-4.9 6.5-9.2V5.6L12 2.8Z"/><path d="m9 12 2 2 4-4"/></svg>'
  };

  /* ---------------- whatsapp ---------------- */
  function waLink(message) {
    var num = company.whatsapp || '966543221471';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(message);
  }

  var AR_INQUIRY = 'السلام عليكم، أرغب في حجز نقل عمرة مع شركه مسار المعتمر للنقل البري .هل يمكنكم إرسال عرض السعر؟';
  var EN_INQUIRY = 'Assalamu Alaikum, I would like to book Umrah transportation with Masar Almutamar Land Transport Company. Could you please send me a price quote?';

  function buildMessage(kind, arg) {
    var v = arg ? bySlug(arg) : null;
    if (isAr()) {
      if (kind === 'car' && v) {
        return AR_INQUIRY + '\nالمركبة: ' + pick(v, 'name');
      }
      if (kind === 'route' && arg) {
        return AR_INQUIRY + '\nالمسار: ' + arg;
      }
      return AR_INQUIRY;
    }
    if (kind === 'car' && v) {
      return EN_INQUIRY + '\nVehicle: ' + pick(v, 'name') + ' (' + v.seats + ' seats)';
    }
    if (kind === 'route' && arg) {
      return EN_INQUIRY + '\nRoute: ' + arg;
    }
    return EN_INQUIRY;
  }

  function refreshLinks() {
    var nodes = document.querySelectorAll('[data-wa]');
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      var kind = a.getAttribute('data-wa') || 'general';
      var arg = a.getAttribute('data-wa-arg') || '';
      var msg = a.getAttribute('data-msg-' + lang) || a.getAttribute('data-msg') || buildMessage(kind, arg);
      a.setAttribute('href', waLink(msg));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    }
  }

  /* ---------------- i18n ---------------- */
  function applyLang() {
    root.lang = lang;
    root.dir = isAr() ? 'rtl' : 'ltr';
    body.classList.toggle('is-ar', isAr());

    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = el.getAttribute('data-' + lang);
      if (val == null) { continue; }
      el.innerHTML = val;
    }
    var phs = document.querySelectorAll('[data-ph-en]');
    for (var j = 0; j < phs.length; j++) {
      var pv = phs[j].getAttribute('data-ph-' + lang);
      if (pv != null) { phs[j].setAttribute('placeholder', pv); }
    }
    var title = body.getAttribute('data-title-' + lang);
    if (title) { document.title = title; }
    var desc = body.getAttribute('data-desc-' + lang);
    if (desc) {
      var md = document.querySelector('meta[name="description"]');
      var od = document.querySelector('meta[property="og:description"]');
      var td = document.querySelector('meta[name="twitter:description"]');
      if (md) { md.setAttribute('content', desc); }
      if (od) { od.setAttribute('content', desc); }
      if (td) { td.setAttribute('content', desc); }
    }
    var toggles = document.querySelectorAll('[data-lang-label]');
    for (var k = 0; k < toggles.length; k++) {
      toggles[k].textContent = isAr() ? 'English' : 'العربية';
    }
    var labelled = document.querySelectorAll('[data-aria-en]');
    for (var m = 0; m < labelled.length; m++) {
      var label = labelled[m].getAttribute('data-aria-' + lang);
      if (label) { labelled[m].setAttribute('aria-label', label); }
    }

    renderFleet();
    renderRelated();
    hydrateCarPage();
    refreshQuoteOptions();
    refreshLinks();
    updateInfoModal();
    renderHomeReviews();
    renderVehicleReviews();
    updateReviewModalLang();
  }

  function setLang(next) {
    lang = next === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(LS_LANG, lang); } catch (e) {}
    applyLang();
  }

  /* ---------------- data ---------------- */
  /* ---- live content (Firestore REST, no redeploy needed) ---- */
  var API_KEY = 'AIzaSyBKf1QPmh4LmYOUFGl11PdnRn0SN4--uIs';
  var CLOUD_URL = 'https://firestore.googleapis.com/v1/projects/wafasmart-tech/databases/(default)/documents/masar_almutamar/vehicles?key=' + API_KEY;

  /* ---------------- reviews (Firestore + localStorage fallback) ---------------- */
  var REVIEWS_URL = 'https://firestore.googleapis.com/v1/projects/wafasmart-tech/databases/(default)/documents/masar_reviews?key=' + API_KEY;
  var LS_REVIEWS = 'masar:reviews';
  var REVIEW_SEED_URL = base + 'reviews.json';
  /* Homepage cards intentionally show a curated 4★/5★ badge (flagships = 5★). */
  var REVIEW_BADGE = { gmc: 5, 'mercedes-s500': 5, 'big-bus': 5, staria: 4, camry: 4, coaster: 4, hiace: 4 };
  var reviews = [];
  var reviewsLoaded = false;
  var rvVisible = 6;
  var homeReviewFilter = { vehicle: 'all', stars: 'all', sort: 'new' };

  function readCloud() {
    return fetch(CLOUD_URL, { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) { throw new Error('cloud ' + r.status); }
        return r.json();
      })
      .then(function (doc) {
        var raw = doc && doc.fields && doc.fields.data && doc.fields.data.stringValue;
        if (!raw) { throw new Error('cloud document empty'); }
        return JSON.parse(raw);
      });
  }

  function writeCloud(jsonText) {
    var payload = {
      fields: {
        data: { stringValue: jsonText },
        updatedAt: { integerValue: String(Date.now()) }
      }
    };
    return fetch(CLOUD_URL, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) { throw new Error('publish failed ' + r.status); }
      return r.json();
    });
  }

  function useData(data) {
    company = (data && data.company) || {};
    vehicles = (data && data.vehicles) || [];
  }

  var previewMode = false;

  function loadData() {
    var usePreview = /(\?|&)preview=1/.test(location.search);
    if (usePreview) {
      try {
        var preview = localStorage.getItem('masar:vehicles');
        if (preview) {
          var parsed = JSON.parse(preview);
          if (parsed && parsed.vehicles) {
            company = parsed.company || {};
            vehicles = parsed.vehicles || [];
            previewMode = true;
            return Promise.resolve();
          }
        }
      } catch (e) {}
    }
    // Fast first paint: render from the same-origin seed file immediately so the
    // fleet, header and footer never wait on the cross-origin Firestore request.
    // The live document is fetched in the background afterwards (refreshFromCloud)
    // and only re-renders when its content actually differs.
    return fetch(base + 'vehicles.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) { throw new Error('vehicles.json ' + r.status); }
        return r.json();
      })
      .then(function (data) {
        useData(data);
        document.documentElement.setAttribute('data-source', 'seed');
      })
      .catch(function (err) {
        // Seed missing -> the cloud becomes the only source.
        return readCloud()
          .then(function (data) {
            useData(data);
            document.documentElement.setAttribute('data-source', 'live');
          })
          .catch(function (e) {
            if (window.console) { console.error('Masar: could not load content', err, e); }
          });
      });
  }

  function contentSig(d) {
    return JSON.stringify({ company: (d && d.company) || {}, vehicles: (d && d.vehicles) || [] });
  }

  function refreshFromCloud() {
    var before = contentSig({ company: company, vehicles: vehicles });
    readCloud().then(function (data) {
      document.documentElement.setAttribute('data-source', 'live');
      if (contentSig(data) === before) { return; }
      var companyChanged = JSON.stringify((data && data.company) || {}) !== JSON.stringify(company);
      useData(data);
      if (companyChanged) {
        injectHeader();
        injectFooter();
        bindLangToggle();
        bindMobileNav();
        bindHeaderScroll();
      }
      applyLang();
    }).catch(function () { /* keep the seed render */ });
  }

  /* ---------------- reviews: data ---------------- */
  function reviewTime(rv) {
    var t = new Date(rv && rv.createdAt).getTime();
    return isNaN(t) ? 0 : t;
  }

  function starGlyphs(value) {
    var n = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<span' + (i <= n ? '' : ' class="rv-star-off"') + '>' + (i <= n ? '★' : '☆') + '</span>';
    }
    return out;
  }

  function reviewText(rv) {
    return isAr() ? (rv.textAr || rv.text || '') : (rv.text || rv.textAr || '');
  }

  function reviewRoute(rv) {
    return isAr() ? (rv.routeAr || rv.route || '') : (rv.route || rv.routeAr || '');
  }

  function normalizeReview(rv) {
    rv = rv || {};
    var rating = parseInt(rv.rating, 10);
    return {
      id: String(rv.id || ('rv_' + Math.random().toString(36).slice(2))),
      vehicle: rv.vehicle || 'general',
      name: String(rv.name || (isAr() ? 'زائر' : 'Guest')).slice(0, 60),
      nameAr: String(rv.nameAr || rv.name || (isAr() ? 'زائر' : 'Guest')).slice(0, 60),
      route: String(rv.route || '').slice(0, 90),
      routeAr: String(rv.routeAr || rv.route || '').slice(0, 90),
      text: String(rv.text || '').slice(0, 600),
      textAr: String(rv.textAr || rv.text || '').slice(0, 600),
      rating: isNaN(rating) ? 5 : Math.max(1, Math.min(5, rating)),
      createdAt: rv.createdAt || new Date().toISOString(),
      source: rv.source || 'seed'
    };
  }

  function isHiddenReview(rv) {
    var name = String((rv && rv.name) || '').trim().toLowerCase();
    return name === 'jamshaid';
  }

  function mergeReviews() {
    var map = {};
    for (var a = 0; a < arguments.length; a++) {
      var list = arguments[a] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id && !isHiddenReview(list[i])) { map[list[i].id] = normalizeReview(list[i]); }
      }
    }
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function loadLocalReviews() {
    try {
      var raw = localStorage.getItem(LS_REVIEWS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function persistLocalReview(rv) {
    try {
      var arr = loadLocalReviews();
      arr.push(rv);
      localStorage.setItem(LS_REVIEWS, JSON.stringify(arr.slice(-200)));
    } catch (e) {}
  }

  function parseCloudReviews(payload) {
    var docs = (payload && payload.documents) || [];
    return docs.map(function (doc) {
      var f = doc.fields || {};
      var val = function (k) {
        var fld = f[k] || {};
        return fld.stringValue != null ? fld.stringValue : (fld.integerValue != null ? fld.integerValue : (fld.doubleValue != null ? fld.doubleValue : ''));
      };
      var created = parseInt(val('createdAt'), 10);
      return normalizeReview({
        id: val('id') || String(doc.name || '').split('/').pop(),
        vehicle: val('vehicle'),
        name: val('name'),
        route: val('route'),
        text: val('text'),
        rating: parseInt(val('rating'), 10),
        createdAt: created ? new Date(created).toISOString() : (doc.createTime || ''),
        source: 'cloud'
      });
    });
  }

  function loadReviews() {
    var seedP = fetch(REVIEW_SEED_URL, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .catch(function () { return []; });
    var cloudP = fetch(REVIEWS_URL + '&pageSize=300', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { documents: [] }; })
      .then(parseCloudReviews)
      .catch(function () { return []; });
    return Promise.all([seedP, cloudP]).then(function (res) {
      reviews = mergeReviews(res[0] || [], loadLocalReviews(), res[1] || []);
      reviewsLoaded = true;
      renderHomeReviews();
      renderVehicleReviews();
    });
  }

  function publishReview(rv) {
    var body = {
      fields: {
        id: { stringValue: rv.id },
        vehicle: { stringValue: rv.vehicle },
        name: { stringValue: rv.name },
        route: { stringValue: rv.route || '' },
        text: { stringValue: rv.text },
        rating: { integerValue: String(rv.rating) },
        createdAt: { integerValue: String(reviewTime(rv) || Date.now()) }
      }
    };
    return fetch(REVIEWS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) { throw new Error('publish ' + r.status); }
      return r.json();
    });
  }

  /* ---------------- reviews: rendering ---------------- */
  function reviewStats(list) {
    var total = list.length, sum = 0, counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (var i = 0; i < list.length; i++) {
      sum += list[i].rating;
      counts[list[i].rating] = (counts[list[i].rating] || 0) + 1;
    }
    return { total: total, avg: total ? sum / total : 0, counts: counts };
  }

  function barsHTML(stats) {
    var out = '';
    for (var r = 5; r >= 1; r--) {
      var c = stats.counts[r] || 0;
      var pct = stats.total ? Math.round((c / stats.total) * 100) : 0;
      out += '<div class="rv-bar-row">' +
        '<span class="rv-bar-label">' + r + ' ★</span>' +
        '<span class="rv-bar-track"><span class="rv-bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="rv-bar-count">' + c + '</span>' +
        '</div>';
    }
    return out;
  }

  var AR_HIJRI_MONTHS = ['', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

  function toArabicDigits(s) {
    return String(s).replace(/[0-9]/g, function (digit) { return '٠١٢٣٤٥٦٧٨٩'[+digit]; });
  }

  function reviewDate(rv) {
    var d = new Date(rv.createdAt);
    if (isNaN(d.getTime())) { return ''; }
    if (!isAr()) {
      try {
        return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
      } catch (e) { return ''; }
    }
    // Deterministic Hijri (Umm al-Qura) formatting: take the numeric day/month/
    // year parts, then build the Arabic string ourselves so no locale/ICU quirk
    // can append a stray zero to the digits.
    try {
      var parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
      var day = '', month = '', year = '';
      parts.forEach(function (p) {
        if (p.type === 'day') { day = p.value; }
        else if (p.type === 'month') { month = p.value; }
        else if (p.type === 'year') { year = p.value; }
      });
      var monthName = AR_HIJRI_MONTHS[parseInt(month, 10)] || '';
      if (!day || !year || !monthName) { throw new Error('parts'); }
      return toArabicDigits(day) + ' ' + monthName + ' ' + toArabicDigits(year) + ' هـ';
    } catch (e) {
      try {
        return d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
      } catch (e2) { return ''; }
    }
  }

  function reviewItemHTML(rv) {
    var v = bySlug(rv.vehicle);
    var vname = v ? pick(v, 'name') : (isAr() ? 'خدمة عامة' : 'General service');
    var route = reviewRoute(rv);
    var displayName = isAr() ? (rv.nameAr || rv.name) : rv.name;
    var initial = String(displayName || 'G').trim().charAt(0).toUpperCase() || 'G';
    var date = reviewDate(rv);
    return '<article class="rv-item">' +
      '<div class="rv-item-head">' +
        '<span class="rv-avatar" aria-hidden="true">' + esc(initial) + '</span>' +
        '<div class="rv-who">' +
          '<b>' + esc(displayName) + '</b>' +
          '<span>' + esc(vname) + (route ? ' · ' + esc(route) : '') + (date ? ' · ' + esc(date) : '') + '</span>' +
        '</div>' +
        '<span class="rv-item-stars" aria-label="' + rv.rating + ' / 5">' + starGlyphs(rv.rating) + '</span>' +
      '</div>' +
      '<p class="rv-item-body">' + esc(reviewText(rv)) + '</p>' +
      '<span class="rv-verified">' + ICON.verified + '<span>' + (isAr() ? 'مسافر موثّق' : 'Verified passenger') + '</span></span>' +
      '</article>';
  }

  function filteredHomeReviews() {
    var list = reviews.slice();
    if (homeReviewFilter.vehicle !== 'all') {
      list = list.filter(function (rv) { return rv.vehicle === homeReviewFilter.vehicle; });
    }
    if (homeReviewFilter.stars !== 'all') {
      var want = Number(homeReviewFilter.stars);
      list = list.filter(function (rv) { return rv.rating === want; });
    }
    list.sort(function (a, b) {
      if (homeReviewFilter.sort === 'high' && b.rating !== a.rating) { return b.rating - a.rating; }
      return reviewTime(b) - reviewTime(a);
    });
    return list;
  }

  function renderReviewFilters() {
    var vsel = document.querySelector('[data-rv-vehicle-filter]');
    if (vsel) {
      vsel.innerHTML = '';
      var all = document.createElement('option');
      all.value = 'all';
      all.textContent = isAr() ? 'كل المركبات' : 'All vehicles';
      vsel.appendChild(all);
      for (var i = 0; i < vehicles.length; i++) {
        var o = document.createElement('option');
        o.value = vehicles[i].slug;
        o.textContent = pick(vehicles[i], 'name');
        vsel.appendChild(o);
      }
      vsel.value = homeReviewFilter.vehicle;
    }
    var ssel = document.querySelector('[data-rv-star-filter]');
    if (ssel) {
      ssel.innerHTML = '';
      var a = document.createElement('option');
      a.value = 'all';
      a.textContent = isAr() ? 'كل النجوم' : 'All stars';
      ssel.appendChild(a);
      for (var s = 5; s >= 1; s--) {
        var so = document.createElement('option');
        so.value = String(s);
        so.textContent = s + ' ★';
        ssel.appendChild(so);
      }
      ssel.value = homeReviewFilter.stars;
    }
    var sort = document.querySelector('[data-rv-sort]');
    if (sort) {
      sort.innerHTML = '';
      var opts = [['new', isAr() ? 'الأحدث' : 'Newest'], ['high', isAr() ? 'الأعلى تقييماً' : 'Highest rated']];
      for (var k = 0; k < opts.length; k++) {
        var op = document.createElement('option');
        op.value = opts[k][0];
        op.textContent = opts[k][1];
        sort.appendChild(op);
      }
      sort.value = homeReviewFilter.sort;
    }
  }

  function renderHomeReviews() {
    var home = document.querySelector('[data-reviews-home]');
    if (!home) { return; }
    renderReviewFilters();

    var stats = reviewStats(reviews);
    var avgEl = home.querySelector('[data-rv-avg]');
    var totalEl = home.querySelector('[data-rv-total]');
    var starsEl = home.querySelector('[data-rv-avg-stars]');
    var barsEl = home.querySelector('[data-rv-bars]');
    if (avgEl) { avgEl.textContent = stats.total ? stats.avg.toFixed(1) : '0.0'; }
    if (totalEl) { totalEl.textContent = String(stats.total); }
    if (starsEl) { starsEl.innerHTML = starGlyphs(stats.avg); }
    if (barsEl) { barsEl.innerHTML = barsHTML(stats); }

    var list = filteredHomeReviews();
    var shown = list.slice(0, rvVisible);
    var listEl = home.querySelector('[data-rv-list]');
    var emptyEl = home.querySelector('[data-rv-empty]');
    var moreEl = home.querySelector('[data-rv-more]');
    if (listEl) { listEl.innerHTML = shown.map(reviewItemHTML).join(''); }
    if (emptyEl) { emptyEl.hidden = list.length !== 0; }
    if (moreEl) { moreEl.hidden = list.length <= rvVisible; }
  }

  function renderVehicleReviews() {
    var host = document.getElementById('vehicle-reviews');
    if (!host) { return; }
    var slug = host.getAttribute('data-reviews-vehicle') || body.getAttribute('data-vehicle') || '';
    var list = reviews.filter(function (rv) { return rv.vehicle === slug; });
    list.sort(function (a, b) { return reviewTime(b) - reviewTime(a); });

    var stats = reviewStats(list);
    var avgEl = host.querySelector('[data-rv-avg]');
    var totalEl = host.querySelector('[data-rv-total]');
    var starsEl = host.querySelector('[data-rv-avg-stars]');
    var barsEl = host.querySelector('[data-rv-bars]');
    if (avgEl) { avgEl.textContent = stats.total ? stats.avg.toFixed(1) : '0.0'; }
    if (totalEl) { totalEl.textContent = String(stats.total); }
    if (starsEl) { starsEl.innerHTML = starGlyphs(stats.avg); }
    if (barsEl) { barsEl.innerHTML = barsHTML(stats); }

    var listEl = host.querySelector('[data-rv-list]');
    var emptyEl = host.querySelector('[data-rv-empty]');
    if (listEl) {
      listEl.innerHTML = list.length
        ? list.map(reviewItemHTML).join('')
        : '<p class="rv-empty">' + (isAr()
            ? 'لا توجد تقييمات لهذه المركبة بعد — كن أول من يقيّمها.'
            : 'No reviews for this vehicle yet — be the first to rate it.') + '</p>';
    }
    if (emptyEl) { emptyEl.hidden = true; }
  }

  /* ---------------- reviews: write modal ---------------- */
  var rvModal = null;
  var rvSelectedRating = 0;
  var rvHoverRating = 0;

  function starWord(n) {
    if (!n) { return isAr() ? 'اختر عدد النجوم' : 'Tap a star to rate'; }
    var en = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
    var ar = ['', 'ضعيف', 'مقبول', 'جيد', 'جيد جداً', 'ممتاز'];
    return (isAr() ? ar : en)[n];
  }

  function renderReviewVehicleOptions() {
    if (!rvModal) { return; }
    var sel = rvModal.querySelector('#rvVehicle');
    if (!sel) { return; }
    var current = sel.value;
    sel.innerHTML = '';
    var general = document.createElement('option');
    general.value = 'general';
    general.textContent = isAr() ? 'خدمة عامة (بدون مركبة محددة)' : 'General service (no specific vehicle)';
    sel.appendChild(general);
    for (var i = 0; i < vehicles.length; i++) {
      var o = document.createElement('option');
      o.value = vehicles[i].slug;
      o.textContent = pick(vehicles[i], 'name');
      sel.appendChild(o);
    }
    sel.value = current || 'general';
  }

  function paintStars(n) {
    if (!rvModal) { return; }
    var btns = rvModal.querySelectorAll('[data-star]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('on', Number(btns[i].getAttribute('data-star')) <= n);
    }
    var label = rvModal.querySelector('[data-rv-pick-label]');
    if (label) {
      label.textContent = starWord(n);
      label.classList.toggle('err', false);
    }
  }

  function updateReviewModalLang() {
    if (!rvModal) { return; }
    renderReviewVehicleOptions();
    var btns = rvModal.querySelectorAll('[data-star]');
    for (var i = 0; i < btns.length; i++) {
      var n = Number(btns[i].getAttribute('data-star'));
      btns[i].setAttribute('aria-label', isAr() ? ('تقييم ' + n + ' من 5') : (n + ' out of 5 stars'));
      btns[i].setAttribute('aria-checked', n === rvSelectedRating ? 'true' : 'false');
    }
    paintStars(rvHoverRating || rvSelectedRating);
  }

  function initReviewModal() {
    if (rvModal) { return; }
    var stars = '';
    for (var i = 1; i <= 5; i++) {
      stars += '<button type="button" class="rv-star-btn" data-star="' + i + '" role="radio" aria-checked="false">★</button>';
    }
    rvModal = document.createElement('div');
    rvModal.className = 'rv-modal';
    rvModal.id = 'rvModal';
    rvModal.setAttribute('aria-hidden', 'true');
    rvModal.innerHTML =
      '<div class="rv-scrim" data-rv-close></div>' +
      '<div class="rv-panel" role="dialog" aria-modal="true" aria-labelledby="rvTitle">' +
        '<button class="rv-close" type="button" data-rv-close aria-label="Close">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        '</button>' +
        '<span class="eyebrow" data-en="Customer review" data-ar="تقييم عميل">Customer review</span>' +
        '<h2 id="rvTitle" data-en="Write a review" data-ar="أضف تقييمك">Write a review</h2>' +
        '<p class="rv-sub" data-en="Rate your ride and help other pilgrims choose with confidence." data-ar="قيّم رحلتك وساعد المعتمرين الآخرين على الاختيار بثقة.">Rate your ride and help other pilgrims choose with confidence.</p>' +
        '<form class="rv-form" id="rvForm" novalidate>' +
          '<div class="rv-field">' +
            '<label data-en="Your rating" data-ar="تقييمك">Your rating</label>' +
            '<div class="rv-starpick" data-rv-starpick role="radiogroup" aria-label="Rating">' + stars + '</div>' +
            '<p class="rv-pick-label" data-rv-pick-label></p>' +
          '</div>' +
          '<div class="rv-field"><label for="rvVehicle" data-en="Vehicle" data-ar="المركبة">Vehicle</label><select id="rvVehicle" name="vehicle"></select></div>' +
          '<div class="rv-field"><label for="rvName" data-en="Your name" data-ar="اسمك">Your name</label><input id="rvName" name="name" type="text" maxlength="60" autocomplete="name"></div>' +
          '<div class="rv-field"><label for="rvRoute" data-en="Route / trip (optional)" data-ar="المسار / الرحلة (اختياري)">Route / trip (optional)</label><input id="rvRoute" name="route" type="text" maxlength="90" data-ph-en="Jeddah Airport → Makkah" data-ph-ar="مطار جدة ← مكة" placeholder="Jeddah Airport → Makkah"></div>' +
          '<div class="rv-field"><label for="rvText" data-en="Your review" data-ar="تقييمك">Your review</label><textarea id="rvText" name="text" maxlength="600"></textarea></div>' +
          '<p class="rv-feedback" data-rv-feedback role="status" aria-live="polite"></p>' +
          '<button class="btn wa block" type="submit"><span data-en="Submit review" data-ar="أرسل التقييم">Submit review</span></button>' +
        '</form>' +
      '</div>';
    document.body.appendChild(rvModal);

    var picker = rvModal.querySelector('[data-rv-starpick]');
    picker.addEventListener('mouseover', function (ev) {
      var b = ev.target.closest('[data-star]');
      if (!b) { return; }
      rvHoverRating = Number(b.getAttribute('data-star'));
      paintStars(rvHoverRating);
    });
    picker.addEventListener('mouseleave', function () {
      rvHoverRating = 0;
      paintStars(rvSelectedRating);
    });
    picker.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-star]');
      if (!b) { return; }
      rvSelectedRating = Number(b.getAttribute('data-star'));
      rvHoverRating = 0;
      paintStars(rvSelectedRating);
      updateReviewModalLang();
    });
    picker.addEventListener('keydown', function (ev) {
      var b = ev.target.closest('[data-star]');
      if (!b) { return; }
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var next = rvSelectedRating + (ev.key === 'ArrowRight' ? 1 : -1);
        next = Math.max(1, Math.min(5, next || 1));
        rvSelectedRating = next;
        paintStars(next);
        updateReviewModalLang();
        var focusBtn = picker.querySelector('[data-star="' + next + '"]');
        if (focusBtn) { focusBtn.focus(); }
      }
    });

    rvModal.addEventListener('click', function (ev) {
      if (ev.target.closest && ev.target.closest('[data-rv-close]')) { closeReviewModal(); }
    });

    var form = rvModal.querySelector('#rvForm');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      submitReview(form);
    });
    updateReviewModalLang();
  }

  function openReviewModal(slug) {
    initReviewModal();
    rvSelectedRating = 0;
    rvHoverRating = 0;
    var form = rvModal.querySelector('#rvForm');
    form.reset();
    rvModal.querySelector('[data-rv-feedback]').className = 'rv-feedback';
    rvModal.querySelector('[data-rv-feedback]').textContent = '';
    renderReviewVehicleOptions();
    var sel = rvModal.querySelector('#rvVehicle');
    var target = slug || body.getAttribute('data-vehicle') || 'general';
    var exists = target === 'general';
    for (var i = 0; i < vehicles.length && !exists; i++) { if (vehicles[i].slug === target) { exists = true; } }
    sel.value = exists ? target : 'general';
    paintStars(0);
    updateReviewModalLang();
    rvModal.classList.add('open');
    rvModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setTimeout(function () {
      var first = rvModal.querySelector('#rvName');
      if (first) { first.focus(); }
    }, 80);
  }

  function closeReviewModal() {
    if (!rvModal) { return; }
    rvModal.classList.remove('open');
    rvModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function submitReview(form) {
    var fb = form.querySelector('[data-rv-feedback]');
    var name = (form.querySelector('#rvName').value || '').trim();
    var text = (form.querySelector('#rvText').value || '').trim();
    var route = (form.querySelector('#rvRoute').value || '').trim();
    var vehicle = (form.querySelector('#rvVehicle').value || 'general').trim() || 'general';
    var fail = function (msg) {
      fb.className = 'rv-feedback show err';
      fb.textContent = msg;
    };
    if (!rvSelectedRating) { fail(isAr() ? 'اختر تقييماً من 1 إلى 5 نجوم أولاً.' : 'Please choose a rating from 1 to 5 stars first.'); return; }
    if (!name) { fail(isAr() ? 'الاسم مطلوب.' : 'Your name is required.'); return; }
    if (!text) { fail(isAr() ? 'اكتب نص التقييم.' : 'Please write your review.'); return; }

    var rv = normalizeReview({
      id: 'rv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      vehicle: vehicle,
      name: name,
      route: route,
      text: text,
      rating: rvSelectedRating,
      createdAt: new Date().toISOString(),
      source: 'local'
    });
    reviews = mergeReviews(reviews, [rv]);
    persistLocalReview(rv);
    renderHomeReviews();
    renderVehicleReviews();

    fb.className = 'rv-feedback show ok';
    fb.textContent = isAr() ? 'شكراً لك! تم نشر تقييمك.' : 'Thank you! Your review has been published.';

    publishReview(rv).catch(function () {
      /* Firestore unavailable — review stays saved on this device. */
    });

    form.reset();
    rvSelectedRating = 0;
    paintStars(0);
    setTimeout(closeReviewModal, 1500);
  }

  function bindReviewControls() {
    var vsel = document.querySelector('[data-rv-vehicle-filter]');
    if (vsel) {
      vsel.addEventListener('change', function () { homeReviewFilter.vehicle = this.value; rvVisible = 6; renderHomeReviews(); });
    }
    var ssel = document.querySelector('[data-rv-star-filter]');
    if (ssel) {
      ssel.addEventListener('change', function () { homeReviewFilter.stars = this.value; rvVisible = 6; renderHomeReviews(); });
    }
    var sort = document.querySelector('[data-rv-sort]');
    if (sort) {
      sort.addEventListener('change', function () { homeReviewFilter.sort = this.value; renderHomeReviews(); });
    }
    var more = document.querySelector('[data-rv-more]');
    if (more) {
      more.addEventListener('click', function () { rvVisible += 6; renderHomeReviews(); });
    }
    document.addEventListener('click', function (ev) {
      if (!ev.target.closest) { return; }
      /* star badge: show this vehicle's real reviews (filtered) */
      var scroller = ev.target.closest('[data-rv-scroll]');
      if (scroller) {
        ev.preventDefault();
        var want = scroller.getAttribute('data-rv-scroll') || '';
        var sec = document.getElementById('reviews');
        if (sec) {
          homeReviewFilter.vehicle = bySlug(want) ? want : 'all';
          rvVisible = 6;
          renderHomeReviews();
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (bySlug(want)) {
          location.href = base + 'cars/' + want + '.html#vehicle-reviews';
        }
        return;
      }
      /* "Rate & Review": open the write-review modal for this vehicle */
      var opener = ev.target.closest('[data-rv-open]');
      if (opener) {
        ev.preventDefault();
        openReviewModal(opener.getAttribute('data-rv-open') || '');
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && rvModal && rvModal.classList.contains('open')) { closeReviewModal(); }
    });
  }

  /* ---------------- booking by email ---------------- */
  function bindQuoteEmail() {
    var btn = document.getElementById('quoteEmailBtn');
    var form = document.getElementById('quoteForm');
    var fb = document.getElementById('quoteFeedback');
    if (!btn || !form || !fb) { return; }
    btn.addEventListener('click', function () {
      fb.className = 'qc-feedback';
      fb.textContent = '';
      var data = new FormData(form);
      var get = function (k) { return (data.get(k) || '').toString().trim(); };
      if (!get('name')) {
        form.reportValidity();
        fb.className = 'qc-feedback show err';
        fb.textContent = isAr() ? 'يرجى إدخال اسمك أولاً.' : 'Please enter your name first.';
        form.querySelector('#q-name').focus();
        return;
      }
      if (!get('pickup') && !get('dropoff')) {
        fb.className = 'qc-feedback show err';
        fb.textContent = isAr() ? 'يرجى إدخال نقطة الالتقاء أو الوجهة.' : 'Please enter a pickup or drop-off point.';
        return;
      }
      var chosen = get('vehicle');
      var chosenVehicle = chosen ? bySlug(chosen) : null;
      var vname = chosenVehicle ? pick(chosenVehicle, 'name') : (isAr() ? 'حسب التوفر' : 'Best available');
      var email = company.email || 'masaralmutamar@gmail.com';
      var subject = (isAr() ? 'طلب حجز نقل عمرة — ' : 'Umrah transport booking request — ') + (get('name') || '');
      var lines = isAr() ? [
        AR_INQUIRY,
        'الاسم: ' + (get('name') || '—'),
        'واتساب: ' + (get('phone') || '—'),
        'نقطة الالتقاء: ' + (get('pickup') || '—'),
        'الوجهة: ' + (get('dropoff') || '—'),
        'التاريخ: ' + (get('date') || '—'),
        'عدد الركاب: ' + (get('passengers') || '—'),
        'المركبة: ' + vname,
        get('notes') ? 'ملاحظات: ' + get('notes') : ''
      ] : [
        EN_INQUIRY,
        'Name: ' + (get('name') || '—'),
        'WhatsApp: ' + (get('phone') || '—'),
        'Pickup: ' + (get('pickup') || '—'),
        'Drop-off: ' + (get('dropoff') || '—'),
        'Date: ' + (get('date') || '—'),
        'Passengers: ' + (get('passengers') || '—'),
        'Vehicle: ' + vname,
        get('notes') ? 'Notes: ' + get('notes') : ''
      ];
      var bodyText = lines.filter(Boolean).join('\n');

      btn.disabled = true;
      fb.className = 'qc-feedback show';
      fb.textContent = isAr() ? 'جارٍ إرسال طلبك…' : 'Sending your request…';

      fetch('https://formsubmit.co/ajax/' + encodeURIComponent(email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          name: get('name'),
          whatsapp: get('phone'),
          pickup: get('pickup'),
          dropoff: get('dropoff'),
          date: get('date'),
          passengers: get('passengers'),
          vehicle: vname,
          notes: get('notes'),
          message: bodyText
        })
      }).then(function (r) {
        if (!r.ok) { throw new Error('formsubmit ' + r.status); }
        return r.json();
      }).then(function () {
        fb.className = 'qc-feedback show ok';
        fb.textContent = isAr()
          ? 'تم إرسال طلبك بالبريد الإلكتروني. سنرد عليك قريباً.'
          : 'Your request was sent by email. We will reply shortly.';
      }).catch(function () {
        fb.className = 'qc-feedback show err';
        fb.textContent = isAr()
          ? 'تعذر الإرسال التلقائي — نفتح تطبيق البريد لديك لإكمال الطلب.'
          : 'Automatic sending failed — opening your email app to finish the request.';
        window.location.href = 'mailto:' + email +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(bodyText);
      }).then(function () {
        btn.disabled = false;
      });
    });
  }

  /* ---------------- fleet ---------------- */
  var GROUP = { gmc: 'suv', 'mercedes-s500': 'sedan', camry: 'sedan', staria: 'van', coaster: 'coach', hiace: 'van', 'big-bus': 'coach' };
  var activeFilter = 'all';

  function mailBookHref(v) {
    var vName = pick(v, 'name');
    var email = company.email || 'masaralmutamar@gmail.com';
    var subject = (isAr() ? 'طلب حجز - ' : 'Booking Inquiry - ') + vName;
    var text = isAr()
      ? AR_INQUIRY + '\nالمركبة: ' + vName +
        '\nالاسم: \nنقطة الالتقاء: \nالوجهة: \nالتاريخ والوقت: \nعدد الركاب: '
      : EN_INQUIRY + '\nVehicle: ' + vName +
        '\nName: \nPickup: \nDrop-off: \nDate & time: \nPassengers: ';
    return 'mailto:' + email +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(text);
  }

  function cardHTML(v) {
    var href = base + 'cars/' + v.slug + '.html';
    var badge = pick(v, 'badge');
    var seatsLabel = isAr() ? v.seats + ' مقعداً' : v.seats + ' seats';
    var bagsLabel = isAr() ? v.bags + ' حقيبة' : v.bags + ' bags';
    var view = isAr() ? 'التفاصيل' : 'View details';
    var mailHref = mailBookHref(v);
    return '' +
      '<article class="car-card reveal" data-group="' + (GROUP[v.slug] || 'other') + '">' +
        '<a class="car-media" href="' + href + '" aria-label="' + esc(pick(v, 'name')) + '">' +
          '<img src="' + esc(assetSrc(v.imageCard || v.image)) + '" alt="' + esc(pick(v, 'name')) + ' — ' + esc(pick(v, 'category')) + '" loading="lazy" width="760" height="475">' +
          (badge ? '<span class="car-badge">' + esc(badge) + '</span>' : '') +
          '<span class="car-seats">' + ICON.seat + esc(seatsLabel) + '</span>' +
        '</a>' +
        '<div class="car-body">' +
          '<span class="car-cat">' + esc(pick(v, 'category')) + '</span>' +
          '<h3><a href="' + href + '">' + esc(pick(v, 'name')) + '</a></h3>' +
          '<div class="car-rating-row">' +
            '<button type="button" class="car-rating-badge" data-rv-scroll="' + esc(v.slug) + '" aria-label="' + esc(isAr() ? 'عرض تقييمات ' + pick(v, 'name') : 'View ' + pick(v, 'name') + ' reviews') + '">' +
              '<span class="crb-stars" aria-hidden="true">' + starGlyphs(REVIEW_BADGE[v.slug] || 4) + '</span>' +
            '</button>' +
            '<button type="button" class="car-rate-btn" data-rv-open="' + esc(v.slug) + '">' + ICON.star + '<span>' + (isAr() ? 'أضف تقييم' : 'Rate &amp; Review') + '</span></button>' +
          '</div>' +
          '<div class="car-spec">' +
            '<span>' + ICON.seat + esc(seatsLabel) + '</span>' +
            '<span>' + ICON.bag + esc(bagsLabel) + '</span>' +
          '</div>' +
          '<div class="car-wifi">' + ICON.wifi + '<span data-en="Free WiFi" data-ar="واي فاي مجاني">' + (isAr() ? 'واي فاي مجاني' : 'Free WiFi') + '</span></div>' +
          '<div class="car-price">' + ICON.wa + esc(pick(v, 'priceText') || pick(company, 'priceText')) + '</div>' +
          '<div class="car-actions">' +
            '<a class="btn dark" href="' + href + '">' + esc(view) + ' ' + ICON.arrow + '</a>' +
            '<a class="icon-btn" data-wa="car" data-wa-arg="' + esc(v.slug) + '" aria-label="WhatsApp" title="WhatsApp">' + ICON.wa + '</a>' +
            '<a class="icon-btn icon-btn-mail" href="' + esc(mailHref) + '" aria-label="' + esc(isAr() ? 'احجز عبر البريد الإلكتروني' : 'Book via email') + '" title="' + esc(isAr() ? 'احجز عبر البريد الإلكتروني' : 'Book via email') + '">' + ICON.mail + '</a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderFleet() {
    var grid = document.getElementById('fleetGrid');
    if (!grid) { return; }
    var list = vehicles;
    if (activeFilter !== 'all') {
      list = vehicles.filter(function (v) { return (GROUP[v.slug] || 'other') === activeFilter; });
    }
    if (!list.length) {
      grid.innerHTML = '<p class="fleet-empty">' + (isAr() ? 'لا توجد مركبات في هذا التصنيف.' : 'No vehicles in this category.') + '</p>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join('');
    observeReveals(grid);
  }

  function bindFilters() {
    var chips = document.querySelectorAll('[data-filter]');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        activeFilter = this.getAttribute('data-filter');
        for (var j = 0; j < chips.length; j++) { chips[j].classList.toggle('active', chips[j] === this); }
        renderFleet();
      });
    }
  }

  function renderRelated() {
    var grid = document.getElementById('relatedGrid');
    if (!grid) { return; }
    var slug = body.getAttribute('data-vehicle');
    var others = vehicles.filter(function (v) { return v.slug !== slug; }).slice(0, 3);
    grid.innerHTML = others.map(cardHTML).join('');
    observeReveals(grid);
  }

  /* ---------------- car page ---------------- */
  function hydrateCarPage() {
    var slug = body.getAttribute('data-vehicle');
    if (!slug) { return; }
    var v = bySlug(slug);
    if (!v) { return; }

    var img = document.querySelector('[data-car-photo]');
    if (img) {
      img.src = assetSrc(v.image);
      img.alt = pick(v, 'name') + ' — ' + pick(v, 'category');
    }
    var prices = document.querySelectorAll('[data-car-price]');
    for (var p = 0; p < prices.length; p++) {
      prices[p].textContent = pick(v, 'priceText') || pick(company, 'priceText');
    }
    var links = document.querySelectorAll('[data-wa="car"]');
    for (var k = 0; k < links.length; k++) { links[k].setAttribute('data-wa-arg', v.slug); }

    var mailLinks = document.querySelectorAll('[data-car-mail]');
    for (var ml = 0; ml < mailLinks.length; ml++) { mailLinks[ml].setAttribute('href', mailBookHref(v)); }

    var features = (isAr() && v.featuresAr && v.featuresAr.length ? v.featuresAr : v.features) || [];
    var fbox = document.getElementById('carFeatures');
    if (fbox) {
      fbox.innerHTML = features.map(function (f) {
        return '<div class="inc"><span class="ii">' + ICON.check + '</span><span>' + esc(f) + '</span></div>';
      }).join('');
    }
    var ideal = (isAr() && v.idealAr && v.idealAr.length ? v.idealAr : v.ideal) || [];
    var ibox = document.getElementById('carIdeal');
    if (ibox) {
      ibox.innerHTML = ideal.map(function (i) { return '<span>' + esc(i) + '</span>'; }).join('');
    }
    refreshLinks();
  }

  /* ---------------- quote form ---------------- */
  function refreshQuoteOptions() {
    var form = document.getElementById('quoteForm');
    if (!form) { return; }
    var select = form.querySelector('select[name="vehicle"]');
    if (!select) { return; }
    var chosen = select.value;
    select.innerHTML = '';
    var first = document.createElement('option');
    first.value = '';
    first.textContent = isAr() ? 'أي مركبة — انصحوني' : 'Any vehicle — advise me';
    select.appendChild(first);
    for (var i = 0; i < vehicles.length; i++) {
      var o = document.createElement('option');
      o.value = vehicles[i].slug;
      o.textContent = pick(vehicles[i], 'name');
      select.appendChild(o);
    }
    select.value = chosen;
  }

  function bindQuoteForm() {
    var form = document.getElementById('quoteForm');
    if (!form) { return; }
    refreshQuoteOptions();
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = new FormData(form);
      var get = function (k) { return (data.get(k) || '').toString().trim(); };
      var chosen = get('vehicle');
      var chosenVehicle = chosen ? bySlug(chosen) : null;
      var vname = chosenVehicle ? pick(chosenVehicle, 'name') : '';
      var lines;
      if (isAr()) {
        lines = [
          AR_INQUIRY,
          'الاسم: ' + (get('name') || '—'),
          'واتساب: ' + (get('phone') || '—'),
          'نقطة الالتقاء: ' + (get('pickup') || '—'),
          'الوجهة: ' + (get('dropoff') || '—'),
          'التاريخ: ' + (get('date') || '—'),
          'عدد الركاب: ' + (get('passengers') || '—'),
          'المركبة: ' + (vname || 'حسب التوفر'),
          get('notes') ? 'ملاحظات: ' + get('notes') : ''
        ];
      } else {
        lines = [
          EN_INQUIRY,
          'Name: ' + (get('name') || '—'),
          'WhatsApp: ' + (get('phone') || '—'),
          'Pickup: ' + (get('pickup') || '—'),
          'Drop-off: ' + (get('dropoff') || '—'),
          'Date: ' + (get('date') || '—'),
          'Passengers: ' + (get('passengers') || '—'),
          'Vehicle: ' + (vname || 'Best available'),
          get('notes') ? 'Notes: ' + get('notes') : ''
        ];
      }
      window.open(waLink(lines.filter(Boolean).join('\n')), '_blank', 'noopener');
    });
  }

  /* ---------------- shell ---------------- */
  function injectHeader() {
    var host = document.getElementById('siteHeader');
    if (!host) { return; }
    var nav = [
      ['index.html#fleet', 'Fleet', 'الأسطول'],
      ['index.html#services', 'Services', 'الخدمات'],
      ['index.html#routes', 'Routes', 'المسارات'],
      ['index.html#ziyarat', 'Ziyarat', 'الزيارات'],
      ['index.html#guides', 'Guides', 'الأدلة'],
      ['index.html#contact', 'Contact', 'اتصل بنا']
    ];
    var links = nav.map(function (n) {
      return '<a class="nlink" href="' + base + n[0] + '" data-en="' + n[1] + '" data-ar="' + n[2] + '">' + n[1] + '</a>';
    }).join('');
    host.innerHTML = '' +
      '<div class="topbar"><div class="wrap">' +
        '<div class="tb-left"><span class="tb-note" data-en="24/7 dispatch · all of Saudi Arabia" data-ar="خدمة 24/7 · كامل المملكة العربية السعودية">24/7 dispatch · all of Saudi Arabia</span></div>' +
        '<div class="tb-right">' +
          '<a href="tel:+' + esc(company.whatsapp || '966543221471') + '">' + ICON.phone + '<span dir="ltr" class="phone-num">' + esc(company.phoneDisplay || '+966 54 322 1471') + '</span></a>' +
          '<a href="mailto:' + esc(company.email || 'masaralmutamar@gmail.com') + '">' + ICON.mail + '<span>' + esc(company.email || 'masaralmutamar@gmail.com') + '</span></a>' +
        '</div>' +
      '</div></div>' +
      '<header class="site-header"><div class="wrap">' +
        '<a class="brand" href="' + base + 'index.html">' +
          '<img class="brand-logo" src="' + base + 'assets/img/logo.webp" alt="Masar Almutamar Land Transport Company" width="100" height="67">' +
        '</a>' +
        '<nav class="nav">' + links + '</nav>' +
        '<div class="header-actions">' +
          '<button class="lang-toggle" type="button" data-lang-toggle data-aria-en="Switch language" data-aria-ar="تغيير اللغة">' + ICON.globe + '<span data-lang-label>العربية</span></button>' +
          '<a class="btn sm" data-wa="general" href="#" data-en="Book on WhatsApp" data-ar="احجز على واتساب">Book on WhatsApp</a>' +
          '<button class="burger" type="button" data-burger data-aria-en="Menu" data-aria-ar="القائمة" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
        '</div>' +
      '</div></header>' +
      '<div class="mobile-nav" id="mobileNav"><div class="scrim" data-mclose></div><div class="panel">' +
        '<button class="icon-btn mclose" type="button" data-mclose data-aria-en="Close" data-aria-ar="إغلاق" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        links +
        '<a class="btn wa" style="margin-top:14px" data-wa="general" href="#" data-en="Book on WhatsApp" data-ar="احجز على واتساب">Book on WhatsApp</a>' +
      '</div></div>';
  }

  function injectFooter() {
    var host = document.getElementById('siteFooter');
    if (!host) { return; }
    var vehicleLinks = vehicles.map(function (v) {
      return '<li><a href="' + base + 'cars/' + v.slug + '.html" data-en="' + esc(v.name) + '" data-ar="' + esc(v.nameAr || v.name) + '">' + esc(v.name) + '</a></li>';
    }).join('');
    host.innerHTML = '' +
      '<footer class="site-footer" id="contact"><div class="wrap">' +
        '<div class="footer-grid">' +
          '<div>' +
            '<a class="brand" href="' + base + 'index.html">' +
              '<img class="brand-logo footer-logo" src="' + base + 'assets/img/logo.webp" alt="Masar Almutamar Land Transport Company" width="100" height="67">' +
            '</a>' +
            '<p class="fdesc" data-en="Private Umrah transport across all of Saudi Arabia — every city. Clean vehicles, professional drivers and a price agreed on WhatsApp before you travel." data-ar="نقل عمرة خاص في كامل المملكة العربية السعودية — كل مدينة. سيارات نظيفة وسائقون محترفون وسعر متفق عليه على واتساب قبل السفر.">Private Umrah transport across all of Saudi Arabia — every city. Clean vehicles, professional drivers and a price agreed on WhatsApp before you travel.</p>' +
          '</div>' +
          '<div><h3 data-en="Explore" data-ar="تصفح">Explore</h3><ul>' +
            '<li><a href="' + base + 'index.html#fleet" data-en="Our fleet" data-ar="أسطولنا">Our fleet</a></li>' +
            '<li><a href="' + base + 'index.html#services" data-en="Services" data-ar="الخدمات">Services</a></li>' +
            '<li><a href="' + base + 'index.html#routes" data-en="Routes" data-ar="المسارات">Routes</a></li>' +
            '<li><a href="' + base + 'index.html#guides" data-en="Guides" data-ar="الأدلة">Guides</a></li>' +
            '<li><a href="' + base + 'company/why-choose-masar-almutamar.html" data-en="Why choose us" data-ar="لماذا نحن">Why choose us</a></li>' +
            '<li><a href="' + base + 'company/payment-methods.html" data-en="Payment methods" data-ar="طرق الدفع">Payment methods</a></li>' +
            '<li><a href="' + base + 'index.html#faq" data-en="FAQ" data-ar="الأسئلة الشائعة">FAQ</a></li>' +
          '</ul></div>' +
          '<div><h3 data-en="Vehicles" data-ar="المركبات">Vehicles</h3><ul>' + vehicleLinks + '</ul></div>' +
          '<div><h3 data-en="Contact" data-ar="التواصل">Contact</h3><div class="footer-contact">' +
            '<span>' + ICON.phone + '<a href="tel:+' + esc(company.whatsapp || '966543221471') + '"><span dir="ltr" class="phone-num">' + esc(company.phoneDisplay || '+966 54 322 1471') + '</span></a></span>' +
            '<span>' + ICON.mail + '<a href="mailto:' + esc(company.email || '') + '">' + esc(company.email || '') + '</a></span>' +
            '<span>' + ICON.pin + '<span data-en="Jeddah, Saudi Arabia" data-ar="جدة، المملكة العربية السعودية">Jeddah, Saudi Arabia</span></span>' +
            '<span>' + ICON.clock + '<span data-en="24/7 dispatch" data-ar="خدمة 24/7">24/7 dispatch</span></span>' +
          '</div></div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>&copy; <span data-year>2026</span> <span data-en="Masar Almutamar Land Transport Company. All rights reserved." data-ar="شركه مسار المعتمر للنقل البري. جميع الحقوق محفوظة.">Masar Almutamar Land Transport Company. All rights reserved.</span></span>' +
          '<span class="fb-links">' +
            '<a href="' + base + 'credits.html" data-en="Image credits" data-ar="حقوق الصور">Image credits</a>' +
            '<a href="' + base + 'admin.html" data-en="Admin" data-ar="الإدارة">Admin</a>' +
          '</span>' +
          '<span class="fb-credit"><span class="fbc-label" data-en="Designed &amp; Developed by" data-ar="تصميم وتطوير">Designed &amp; Developed by</span>' +
            '<a class="fbc-btn" href="https://waffa.tech" target="_blank" rel="noopener noreferrer"><span data-en="Waffa Technology" data-ar="وفا تكنولوجى">Waffa Technology</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>' +
          '</span>' +
        '</div>' +
      '</div></footer>' +
      '<a class="wa-float" data-wa="general" href="#" data-aria-en="Chat on WhatsApp" data-aria-ar="تواصل على واتساب" aria-label="Chat on WhatsApp">' + ICON.wa + '</a>' +
      '<div class="mobile-bar">' +
        '<a href="' + base + 'index.html" class="' + (page === 'home' ? 'active' : '') + '">' + ICON.home + '<span data-en="Home" data-ar="الرئيسية">Home</span></a>' +
        '<a href="' + base + 'index.html#fleet" class="' + (page === 'car' ? 'active' : '') + '">' + ICON.car + '<span data-en="Fleet" data-ar="الأسطول">Fleet</span></a>' +
        '<a href="' + base + 'index.html#routes">' + ICON.pin + '<span data-en="Routes" data-ar="المسارات">Routes</span></a>' +
        '<a class="wa" data-wa="general" href="#">' + ICON.wa + '<span data-en="Book" data-ar="احجز">Book</span></a>' +
      '</div>';
    var y = host.querySelector('[data-year]');
    if (y) { y.textContent = String(new Date().getFullYear()); }
  }

  function bindLangToggle() {
    var btn = document.querySelector('[data-lang-toggle]');
    if (!btn) { return; }
    btn.addEventListener('click', function () { setLang(isAr() ? 'en' : 'ar'); });
  }

  function bindMobileNav() {
    var open = document.querySelector('[data-burger]');
    var panel = document.getElementById('mobileNav');
    if (!open || !panel) { return; }
    var close = function () {
      panel.classList.remove('open');
      document.body.classList.remove('no-scroll');
    };
    open.addEventListener('click', function () {
      panel.classList.add('open');
      document.body.classList.add('no-scroll');
    });
    panel.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-mclose]') || ev.target.closest('a')) { close(); }
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { close(); } });
  }

  /* ---------------- reveals / header ---------------- */
  var io = null;
  function observeReveals(scope) {
    var nodes = (scope || document).querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < nodes.length; i++) { nodes[i].classList.add('in'); }
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    for (var j = 0; j < nodes.length; j++) { io.observe(nodes[j]); }
  }

  function bindHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) { return; }
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------- service info modal ---------------- */
  /* Every service card opens this panel with the full details: 24/7 service,
     lowest rates in Saudi Arabia, VIP option and every payment method. */
  var modal = null;

  function initInfoModal() {
    var tpl = document.getElementById('serviceInfoTpl');
    if (!tpl) { return; }
    modal = document.createElement('div');
    modal.className = 'info-modal';
    modal.id = 'infoModal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = '' +
      '<div class="im-scrim" data-im-close></div>' +
      '<div class="im-panel" role="dialog" aria-modal="true" aria-labelledby="imTitle">' +
        '<button class="im-close" type="button" data-im-close data-aria-en="Close" data-aria-ar="إغلاق" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        '</button>' +
        '<span class="eyebrow" data-en="Service details" data-ar="تفاصيل الخدمة">Service details</span>' +
        '<h2 id="imTitle"></h2>' +
        '<p class="im-desc" id="imDesc"></p>' +
        '<div id="imInfo">' + tpl.innerHTML + '</div>' +
        '<div class="im-actions">' +
          '<a class="btn wa" data-wa="general" href="#" data-en="Ask on WhatsApp" data-ar="اسأل على واتساب">Ask on WhatsApp</a>' +
          '<a class="btn outline" href="' + base + 'index.html#fleet" data-en="See the fleet" data-ar="شاهد الأسطول">See the fleet</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    document.addEventListener('click', function (ev) {
      var card = ev.target.closest ? ev.target.closest('[data-info-service]') : null;
      if (card) {
        ev.preventDefault();
        openInfoModal(card);
        return;
      }
      if (modal && ev.target.closest && ev.target.closest('[data-im-close]')) {
        closeInfoModal();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && modal && modal.classList.contains('open')) { closeInfoModal(); }
    });
    updateInfoModal();
  }

  function openInfoModal(card) {
    if (!modal) { return; }
    var title = card.querySelector('h3');
    var desc = card.querySelector('p');
    var t = modal.querySelector('#imTitle');
    var d = modal.querySelector('#imDesc');
    t.setAttribute('data-en', title ? title.getAttribute('data-en') || title.textContent : '');
    t.setAttribute('data-ar', title ? title.getAttribute('data-ar') || title.textContent : '');
    d.setAttribute('data-en', desc ? desc.getAttribute('data-en') || desc.textContent : '');
    d.setAttribute('data-ar', desc ? desc.getAttribute('data-ar') || desc.textContent : '');
    t.innerHTML = t.getAttribute('data-' + lang);
    d.innerHTML = d.getAttribute('data-' + lang);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    refreshLinks();
  }

  function closeInfoModal() {
    if (!modal) { return; }
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function updateInfoModal() {
    if (!modal) { return; }
    var t = modal.querySelector('#imTitle');
    var d = modal.querySelector('#imDesc');
    if (t && t.getAttribute('data-' + lang) != null) { t.innerHTML = t.getAttribute('data-' + lang); }
    if (d && d.getAttribute('data-' + lang) != null) { d.innerHTML = d.getAttribute('data-' + lang); }
  }

  /* ---------------- boot ---------------- */
  loadData().then(function () {
    injectHeader();
    injectFooter();
    bindLangToggle();
    bindMobileNav();
    initInfoModal();
    bindQuoteForm();
    bindQuoteEmail();
    bindReviewControls();
    initReviewModal();
    bindFilters();
    applyLang();
    bindHeaderScroll();
    observeReveals(document);
    document.documentElement.classList.add('ready');
    loadReviews();
    if (!previewMode) { refreshFromCloud(); }
  });
})();
