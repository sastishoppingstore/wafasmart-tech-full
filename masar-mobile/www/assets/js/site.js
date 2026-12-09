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
    car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16v-3l2-5a2 2 0 0 1 1.9-1.3h8.2A2 2 0 0 1 18 8l2 5v3"/><path d="M3 16h18v2.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V18H6.5v.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V16Z"/></svg>'
  };

  /* ---------------- whatsapp ---------------- */
  function waLink(message) {
    var num = company.whatsapp || '966543221471';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(message);
  }

  function buildMessage(kind, arg) {
    var name = pick(company, 'name') || 'Masar Almutamar Land Transport Company';
    var v = arg ? bySlug(arg) : null;
    if (isAr()) {
      if (kind === 'car' && v) {
        return 'السلام عليكم، أرغب في حجز ' + pick(v, 'name') + ' (' + v.seats + ' مقعداً) مع ' + name + '.\n' +
          'التاريخ: \nنقطة الالتقاء: \nالوجهة: \nعدد الركاب: ';
      }
      if (kind === 'route') {
        return 'السلام عليكم، أرغب في معرفة سعر رحلة ' + (arg || '') + ' مع ' + name + '.';
      }
      return 'السلام عليكم، أرغب في حجز نقل عمرة مع ' + name + '. هل يمكنكم إرسال عرض السعر؟';
    }
    if (kind === 'car' && v) {
      return 'Hello ' + name + ', I would like to book the ' + pick(v, 'name') + ' (' + v.seats + ' seats).\n' +
        'Date: \nPickup: \nDrop-off: \nPassengers: ';
    }
    if (kind === 'route') {
      return 'Hello ' + name + ', please send me a price for ' + (arg || '') + '.';
    }
    return 'Hello ' + name + ', I would like to book Umrah transport. Could you send me a quote?';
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
            return Promise.resolve();
          }
        }
      } catch (e) {}
    }
    return readCloud()
      .then(function (data) {
        useData(data);
        document.documentElement.setAttribute('data-source', 'live');
      })
      .catch(function (err) {
        // offline / cloud unavailable -> use the static fallback file
        return fetch(base + 'vehicles.json', { cache: 'no-store' })
          .then(function (r) {
            if (!r.ok) { throw new Error('vehicles.json ' + r.status); }
            return r.json();
          })
          .then(function (data) {
            useData(data);
            document.documentElement.setAttribute('data-source', 'fallback');
          })
          .catch(function (e) {
            if (window.console) { console.error('Masar: could not load content', err, e); }
          });
      });
  }

  /* ---------------- fleet ---------------- */
  var GROUP = { gmc: 'suv', 'mercedes-s500': 'sedan', camry: 'sedan', staria: 'van', coaster: 'coach', hiace: 'van', 'big-bus': 'coach' };
  var activeFilter = 'all';

  function cardHTML(v) {
    var href = base + 'cars/' + v.slug + '.html';
    var badge = pick(v, 'badge');
    var seatsLabel = isAr() ? v.seats + ' مقعداً' : v.seats + ' seats';
    var bagsLabel = isAr() ? v.bags + ' حقيبة' : v.bags + ' bags';
    var view = isAr() ? 'التفاصيل' : 'View details';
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
          '<div class="car-spec">' +
            '<span>' + ICON.seat + esc(seatsLabel) + '</span>' +
            '<span>' + ICON.bag + esc(bagsLabel) + '</span>' +
          '</div>' +
          '<div class="car-price">' + ICON.wa + esc(pick(v, 'priceText') || pick(company, 'priceText')) + '</div>' +
          '<div class="car-actions">' +
            '<a class="btn dark" href="' + href + '">' + esc(view) + ' ' + ICON.arrow + '</a>' +
            '<a class="icon-btn" data-wa="car" data-wa-arg="' + esc(v.slug) + '" aria-label="WhatsApp" title="WhatsApp">' + ICON.wa + '</a>' +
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
          'السلام عليكم، أرغب في عرض سعر لنقل العمرة:',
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
          'Hello, I would like a quote for Umrah transport:',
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
          '<a href="tel:+' + esc(company.whatsapp || '966543221471') + '">' + ICON.phone + '<span>' + esc(company.phoneDisplay || '+966 54 322 1471') + '</span></a>' +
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
          '<button class="burger" type="button" data-burger aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
        '</div>' +
      '</div></header>' +
      '<div class="mobile-nav" id="mobileNav"><div class="scrim" data-mclose></div><div class="panel">' +
        '<button class="icon-btn mclose" type="button" data-mclose aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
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
            '<span>' + ICON.phone + '<a href="tel:+' + esc(company.whatsapp || '966543221471') + '">' + esc(company.phoneDisplay || '+966 54 322 1471') + '</a></span>' +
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
        '</div>' +
      '</div></footer>' +
      '<a class="wa-float" data-wa="general" href="#" aria-label="WhatsApp">' + ICON.wa + '</a>' +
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
        '<button class="im-close" type="button" data-im-close aria-label="Close">' +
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
    bindFilters();
    applyLang();
    bindHeaderScroll();
    observeReveals(document);
    document.documentElement.classList.add('ready');
  });
})();
