/* ==========================================================================
   MASAR ALMUTAMAR — admin.js
   A plain-JS content editor for vehicles.json.

   - passcode gate (client-side only, see README)
   - edit company details and every vehicle (text, price, seats, photo)
   - photos are resized in the browser and stored as data URLs
   - save a draft in localStorage, preview it, export vehicles.json
   ========================================================================== */
(function () {
  'use strict';

  var LIVE_URL = 'vehicles.json';
  var DRAFT_KEY = 'masar:vehicles';
  var PASS_KEY = 'masar:pass';
  var SESSION_KEY = 'masar:admin';
  var DEFAULT_PASS = 'masar2026';
  var MAX_FULL = 1200;
  var MAX_CARD = 640;
  var PLACEHOLDER =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="475">' +
        '<rect width="760" height="475" fill="#e7e4da"/>' +
        '<g fill="none" stroke="#9aa89f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M170 310v-40l34-92a34 34 0 0 1 32-22h276a34 34 0 0 1 32 22l34 92v40"/>' +
        '<path d="M150 310h460v52a10 10 0 0 1-10 10h-34a10 10 0 0 1-10-10v-12H204v12a10 10 0 0 1-10 10h-34a10 10 0 0 1-10-10v-52Z"/>' +
        '<path d="M214 238h332"/></g>' +
        '<text x="380" y="405" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#7d8c84">Add a photo</text>' +
      '</svg>'
    );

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

  var state = null;
  var view = 'company';
  var dirty = false;
  var toastTimer = null;

  /* ---------------- helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function pass() {
    try { return localStorage.getItem(PASS_KEY) || DEFAULT_PASS; } catch (e) { return DEFAULT_PASS; }
  }
  function toast(msg, bad) {
    var el = $('#toast');
    if (!el) { return; }
    el.textContent = msg;
    el.style.background = bad ? '#8c2f24' : '';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }
  function slugify(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'vehicle';
  }
  function uniqueSlug(base) {
    var slug = slugify(base);
    var n = 2;
    while (state.vehicles.some(function (v) { return v.slug === slug; })) {
      slug = slugify(base) + '-' + n++;
    }
    return slug;
  }
  function indexOfVehicle(slug) {
    for (var i = 0; i < state.vehicles.length; i++) {
      if (state.vehicles[i].slug === slug) { return i; }
    }
    return -1;
  }
  function toLines(v) {
    return String(v || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function sizeText(json) {
    var bytes = new Blob([json]).size;
    if (bytes > 1048576) { return (bytes / 1048576).toFixed(1) + ' MB'; }
    return Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function markDirty() {
    dirty = true;
    var chip = $('#stateChip');
    if (chip) { chip.textContent = 'Unpublished changes'; chip.className = 'state-chip dirty'; }
  }
  function markClean() {
    dirty = false;
    var chip = $('#stateChip');
    if (chip) { chip.textContent = 'Live'; chip.className = 'state-chip'; }
  }

  /* ---------------- data ---------------- */
  function normalize(json) {
    if (!json || typeof json !== 'object') { throw new Error('Not a JSON object'); }
    if (!json.company || typeof json.company !== 'object') { throw new Error('Missing "company"'); }
    if (!Array.isArray(json.vehicles)) { throw new Error('Missing "vehicles" array'); }
    json.vehicles.forEach(function (v, i) {
      if (!v || typeof v !== 'object') { throw new Error('Vehicle ' + (i + 1) + ' is invalid'); }
      if (!v.slug) { v.slug = uniqueSlug(v.name || 'vehicle-' + (i + 1)); }
      v.name = v.name || 'Vehicle ' + (i + 1);
      v.nameAr = v.nameAr || v.name;
      v.category = v.category || '';
      v.categoryAr = v.categoryAr || v.category;
      v.badge = v.badge || '';
      v.badgeAr = v.badgeAr || '';
      v.seats = Number(v.seats) || 1;
      v.bags = Number(v.bags) || 0;
      v.priceText = v.priceText || json.company.priceText || '';
      v.priceTextAr = v.priceTextAr || v.priceText;
      v.image = v.image || PLACEHOLDER;
      v.imageCard = v.imageCard || v.image;
      v.desc = v.desc || '';
      v.descAr = v.descAr || v.desc;
      v.features = Array.isArray(v.features) ? v.features : toLines(v.features);
      v.featuresAr = Array.isArray(v.featuresAr) ? v.featuresAr : toLines(v.featuresAr);
      v.ideal = Array.isArray(v.ideal) ? v.ideal : toLines(v.ideal);
      v.idealAr = Array.isArray(v.idealAr) ? v.idealAr : toLines(v.idealAr);
    });
    return json;
  }

  function loadLive() {
    return readCloud().catch(function () {
      return fetch(LIVE_URL, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) { throw new Error('HTTP ' + r.status); }
        return r.json();
      });
    });
  }

  function readDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  /* ---------------- gate ---------------- */
  function hideGate() {
    var gate = $('#gate');
    var app = $('#adminApp');
    if (gate) { gate.hidden = true; gate.style.display = 'none'; }
    if (app) { app.hidden = false; }
  }

  function initGate() {
    var gate = $('#gate');
    var form = $('#gateForm');
    if (sessionStorage.getItem(SESSION_KEY) === '1') {
      hideGate();
      return bootApp();
    }
    if (gate) { gate.hidden = false; gate.style.display = ''; }
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var input = $('#gatePass');
        var err = $('#gateErr');
        if (input && input.value === pass()) {
          sessionStorage.setItem(SESSION_KEY, '1');
          if (err) { err.textContent = ''; }
          hideGate();
          bootApp();
        } else {
          if (err) { err.textContent = 'Wrong passcode. Try again.'; }
          if (input) { input.value = ''; input.focus(); }
        }
      });
    }
    setTimeout(function () { var i = $('#gatePass'); if (i) { i.focus(); } }, 60);
  }

  /* ---------------- app ---------------- */
  function bootApp() {
    var chip = document.createElement('span');
    chip.id = 'stateChip';
    chip.className = 'state-chip';
    chip.textContent = 'Loading';
    var actions = $('.admin-top .at-actions');
    if (actions && !$('#stateChip')) { actions.insertBefore(chip, actions.firstChild); }

    var draft = readDraft();
    loadLive()
      .then(function (live) {
        live = normalize(live);
        var useDraft = !!draft;
        state = normalize(useDraft ? draft : live);
        markClean();
        if (useDraft) {
          toast('Draft restored — publish when ready');
        }
        bindChrome();
        render();
      })
      .catch(function (err) {
        state = { company: {}, vehicles: [] };
        markClean();
        bindChrome();
        renderError(err);
      });
  }

  function renderError(err) {
    var editor = $('#editor');
    if (!editor) { return; }
    editor.innerHTML =
      '<div class="admin-card"><h2>Could not load vehicles.json</h2>' +
      '<p class="ac-sub">Open this page from a web server (not file://) or check the file exists.</p>' +
      '<p style="color:#8c2f24;font-size:13px">' + esc(err && err.message) + '</p>' +
      '<button class="btn dark" type="button" onclick="location.reload()">Try again</button></div>';
  }

  function bindChrome() {
    var logout = $('#logoutBtn');
    if (logout) {
      logout.addEventListener('click', function () {
        if (dirty && !confirm('You have unsaved changes. Lock anyway?')) { return; }
        sessionStorage.removeItem(SESSION_KEY);
        location.reload();
      });
    }

    $$('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        view = btn.getAttribute('data-edit');
        render();
      });
    });

    var list = $('#vehList');
    if (list) {
      list.addEventListener('click', function (ev) {
        var item = ev.target.closest('[data-edit]');
        if (item) {
          view = item.getAttribute('data-edit');
          render();
          return;
        }
      });
    }

    var editor = $('#editor');
    if (editor) {
      editor.addEventListener('input', onField);
      editor.addEventListener('change', onChange);
      editor.addEventListener('click', onClick);
    }

    var importFile = $('#importFile');
    if (importFile) {
      importFile.addEventListener('change', function () {
        var file = importFile.files && importFile.files[0];
        importFile.value = '';
        if (file) { importJSON(file); }
      });
    }

    window.addEventListener('beforeunload', function (ev) {
      if (dirty) { ev.preventDefault(); ev.returnValue = ''; }
    });
  }

  /* ---------------- sidebar + view ---------------- */
  function renderSidebar() {
    var list = $('#vehList');
    if (!list) { return; }
    list.innerHTML = state.vehicles.map(function (v) {
      return '<button class="vitem" type="button" data-edit="' + esc(v.slug) + '">' +
        '<img class="veh-thumb" src="' + esc(v.imageCard || v.image) + '" alt="">' +
        '<span class="vmeta"><b>' + esc(v.name) + '</b><span>' + esc(v.category || 'Vehicle') + ' · ' + v.seats + '</span></span>' +
        '</button>';
    }).join('');

    $$('[data-edit]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-edit') === view);
    });
  }

  function render() {
    renderSidebar();
    var editor = $('#editor');
    if (!editor) { return; }
    if (view === 'company') { editor.innerHTML = companyView(); }
    else if (view === 'publish') { editor.innerHTML = publishView(); }
    else {
      var i = indexOfVehicle(view);
      if (i < 0) { view = 'company'; render(); return; }
      editor.innerHTML = vehicleView(state.vehicles[i], i);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function headerBlock(title, sub) {
    return '<h2>' + esc(title) + '</h2><p class="ac-sub">' + esc(sub) + '</p>';
  }

  function fieldRow(label, scope, index, key, value, opts) {
    opts = opts || {};
    var attrs = 'data-scope="' + scope + '" data-key="' + key + '"' +
      (scope === 'vehicle' ? ' data-index="' + index + '"' : '') +
      (opts.type ? ' data-type="' + opts.type + '"' : '');
    var input;
    if (opts.textarea) {
      input = '<textarea ' + attrs + ' rows="' + (opts.rows || 3) + '">' + esc(value) + '</textarea>';
    } else {
      input = '<input ' + attrs + ' type="' + (opts.type || 'text') + '" value="' + esc(value) + '"' +
        (opts.min != null ? ' min="' + opts.min + '"' : '') +
        (opts.max != null ? ' max="' + opts.max + '"' : '') +
        (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') + '>';
    }
    return '<div class="' + (opts.full ? 'full' : '') + '">' +
      '<label>' + esc(label) + '</label>' + input +
      (opts.hint ? '<div class="hint">' + esc(opts.hint) + '</div>' : '') + '</div>';
  }

  function actionsBar(extra) {
    return '<div class="admin-actions">' +
      '<button class="btn dark" type="button" data-act="save">Save &amp; publish</button>' +
      '<button class="btn" type="button" data-act="download">Download vehicles.json</button>' +
      '<button class="btn outline" type="button" data-act="import">Import JSON</button>' +
      (extra || '') +
      '</div>' +
      '<p class="hint" style="margin-top:10px;font-size:11.5px;color:var(--muted)">' +
      '<b>Save &amp; publish</b> updates the live website straight away — no redeploy needed. ' +
      'Use <b>Preview draft</b> to check before publishing.</p>';
  }

  function companyView() {
    var c = state.company;
    return '<div class="admin-card">' +
      headerBlock('Company details', 'These values feed the footer, WhatsApp links and every vehicle page.') +
      '<div class="form-grid">' +
        fieldRow('Company name (EN)', 'company', 0, 'name', c.name) +
        fieldRow('Company name (AR)', 'company', 0, 'nameAr', c.nameAr) +
        fieldRow('Tagline (EN)', 'company', 0, 'tagline', c.tagline) +
        fieldRow('Tagline (AR)', 'company', 0, 'taglineAr', c.taglineAr) +
        fieldRow('WhatsApp number', 'company', 0, 'whatsapp', c.whatsapp, { hint: 'Digits only, with country code. Example: 966543221471' }) +
        fieldRow('Phone shown on site', 'company', 0, 'phoneDisplay', c.phoneDisplay) +
        fieldRow('Email', 'company', 0, 'email', c.email, { type: 'email' }) +
        fieldRow('City (EN)', 'company', 0, 'city', c.city) +
        fieldRow('City (AR)', 'company', 0, 'cityAr', c.cityAr) +
        fieldRow('Hours (EN)', 'company', 0, 'hours', c.hours) +
        fieldRow('Hours (AR)', 'company', 0, 'hoursAr', c.hoursAr) +
        fieldRow('Price note (EN)', 'company', 0, 'priceText', c.priceText, { full: true, hint: 'Shown on every card and vehicle page. No numbers needed.' }) +
        fieldRow('Price note (AR)', 'company', 0, 'priceTextAr', c.priceTextAr, { full: true }) +
      '</div>' +
      '<div class="divider"></div>' +
      '<h3 style="font-size:17px;margin-bottom:4px">Admin passcode</h3>' +
      '<p class="ac-sub">The passcode is stored in this browser only. Clearing site data resets it.</p>' +
      '<div class="form-grid">' +
        '<div><label>Current passcode</label><input id="passCurrent" type="password" autocomplete="current-password"></div>' +
        '<div><label>New passcode</label><input id="passNew" type="password" autocomplete="new-password" minlength="4"></div>' +
        '<div><label>Confirm new passcode</label><input id="passAgain" type="password" autocomplete="new-password" minlength="4"></div>' +
        '<div style="display:flex;align-items:flex-end"><button class="btn dark" type="button" data-act="change-pass" style="width:100%">Update passcode</button></div>' +
      '</div>' +
      actionsBar() +
      '</div>';
  }

  function vehicleView(v, i) {
    var isData = /^data:/i.test(v.image || '');
    return '<div class="admin-card">' +
      headerBlock(v.name || 'Vehicle', 'Slug: ' + v.slug + ' · shown at /cars/' + v.slug + '.html') +
      '<div class="form-grid">' +
        fieldRow('Name (EN)', 'vehicle', i, 'name', v.name) +
        fieldRow('Name (AR)', 'vehicle', i, 'nameAr', v.nameAr) +
        fieldRow('Category (EN)', 'vehicle', i, 'category', v.category) +
        fieldRow('Category (AR)', 'vehicle', i, 'categoryAr', v.categoryAr) +
        fieldRow('Badge (EN)', 'vehicle', i, 'badge', v.badge, { hint: 'Optional. Example: Most requested' }) +
        fieldRow('Badge (AR)', 'vehicle', i, 'badgeAr', v.badgeAr) +
        fieldRow('Seats', 'vehicle', i, 'seats', v.seats, { type: 'number', min: 1, max: 80 }) +
        fieldRow('Suitcases', 'vehicle', i, 'bags', v.bags, { type: 'number', min: 0, max: 80 }) +
        fieldRow('Price note (EN)', 'vehicle', i, 'priceText', v.priceText) +
        fieldRow('Price note (AR)', 'vehicle', i, 'priceTextAr', v.priceTextAr) +
        fieldRow('Description (EN)', 'vehicle', i, 'desc', v.desc, { full: true, textarea: true, rows: 4 }) +
        fieldRow('Description (AR)', 'vehicle', i, 'descAr', v.descAr, { full: true, textarea: true, rows: 4 }) +
        fieldRow('Features (EN)', 'vehicle', i, 'features', (v.features || []).join('\n'), { full: true, textarea: true, rows: 7, hint: 'One feature per line.' }) +
        fieldRow('Features (AR)', 'vehicle', i, 'featuresAr', (v.featuresAr || []).join('\n'), { full: true, textarea: true, rows: 7, hint: 'One feature per line.' }) +
        fieldRow('Best for (EN)', 'vehicle', i, 'ideal', (v.ideal || []).join('\n'), { full: true, textarea: true, rows: 4, hint: 'One item per line. Shown as chips.' }) +
        fieldRow('Best for (AR)', 'vehicle', i, 'idealAr', (v.idealAr || []).join('\n'), { full: true, textarea: true, rows: 4 }) +
        '<div class="full"><label>Photo</label>' +
          '<div class="img-drop">' +
            '<img id="photoPreview" src="' + esc(v.image || PLACEHOLDER) + '" alt="Vehicle photo preview">' +
            '<div class="id-actions">' +
              '<button class="btn dark" type="button" data-act="pick-photo">Upload photo</button>' +
              '<span class="hint">JPG or PNG. Resized and saved inside the JSON.</span>' +
            '</div>' +
          '</div>' +
          '<input id="photoFile" type="file" accept="image/*" hidden>' +
          '<div style="margin-top:10px"><label>Or paste an image path / URL</label>' +
          '<input data-scope="vehicle" data-index="' + i + '" data-key="imageUrl" type="text" value="' +
            esc(isData ? '' : v.image) + '" placeholder="' + (isData ? 'Uploaded photo is active' : 'assets/img/cars/example.jpg') + '">' +
          '<div class="hint">Uploading a photo is recommended. A path like assets/img/cars/gmc.jpg also works.</div></div>' +
        '</div>' +
      '</div>' +
      actionsBar('<button class="btn outline" type="button" data-act="view-car" data-slug="' + esc(v.slug) + '">Open vehicle page</button>') +
      '</div>';
  }

  function publishView() {
    var json = JSON.stringify(state, null, 2);
    var totalPhotos = state.vehicles.filter(function (v) { return /^data:/i.test(v.image || ''); }).length;
    return '<div class="admin-card">' +
      headerBlock('Publish changes', 'Publish puts the current data live instantly. No redeploy, no file replacement.') +
      '<div class="stats" style="grid-template-columns:repeat(4,1fr);margin:0 0 20px;box-shadow:none">' +
        '<div class="stat"><b>' + state.vehicles.length + '</b><span>Vehicles</span></div>' +
        '<div class="stat"><b>' + totalPhotos + '</b><span>Uploaded photos</span></div>' +
        '<div class="stat"><b>' + sizeText(json) + '</b><span>JSON size</span></div>' +
        '<div class="stat"><b>' + (dirty ? 'Unsaved' : 'Live') + '</b><span>State</span></div>' +
      '</div>' +
      '<div class="admin-note"><b>Live publishing:</b> press <b>Publish now</b> to send these details to the website. ' +
      'Every visitor sees the change on their next page load — there is no build or deployment step.</div>' +
      '<textarea class="code-box" readonly id="jsonBox" spellcheck="false">' + esc(json) + '</textarea>' +
      '<div class="admin-actions">' +
        '<button class="btn dark" type="button" data-act="save">Publish now</button>' +
        '<button class="btn" type="button" data-act="download">Backup vehicles.json</button>' +
        '<button class="btn outline" type="button" data-act="import">Import JSON</button>' +
        '<button class="btn outline" type="button" data-act="reset" style="margin-inline-start:auto;color:#8c2f24;border-color:#e3b7b1">Reset to live data</button>' +
      '</div>' +
      '<p class="hint" style="margin-top:12px;font-size:11.5px;color:var(--muted)">Uploaded photos are embedded in this file, so it grows quickly. Keep individual photos under 1 MB.</p>' +
      '</div>';
  }

  /* ---------------- events ---------------- */
  function onField(ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) { return; }
    var key = el.getAttribute('data-key');
    if (!key || !el.getAttribute('data-scope')) { return; }

    if (el.getAttribute('data-scope') === 'company') {
      state.company[key] = el.value;
      markDirty();
      return;
    }

    var i = Number(el.getAttribute('data-index'));
    var v = state.vehicles[i];
    if (!v) { return; }

    if (key === 'imageUrl') {
      var url = el.value.trim();
      if (!url) { return; }
      v.image = url;
      v.imageCard = url;
      var prev = $('#photoPreview');
      if (prev) { prev.src = url; }
      var thumb = $('[data-edit="' + v.slug + '"] img');
      if (thumb) { thumb.src = url; }
      markDirty();
      return;
    }

    if (key === 'seats' || key === 'bags') {
      var n = parseInt(el.value, 10);
      if (isNaN(n)) { n = key === 'seats' ? 1 : 0; }
      if (n < 0) { n = 0; }
      if (key === 'seats' && n < 1) { n = 1; }
      v[key] = n;
    } else if (key === 'features' || key === 'featuresAr' || key === 'ideal' || key === 'idealAr') {
      v[key] = toLines(el.value);
    } else {
      v[key] = el.value;
    }

    if (key === 'name') {
      var btn = $('[data-edit="' + v.slug + '"] b');
      if (btn) { btn.textContent = el.value || 'Untitled'; }
    }
    if (key === 'category') {
      var sub = $('[data-edit="' + v.slug + '"] span span');
      if (sub) { sub.textContent = (el.value || 'Vehicle') + ' · ' + v.seats; }
    }
    markDirty();
  }

  function onChange(ev) {
    if (ev.target && ev.target.id === 'photoFile') {
      var file = ev.target.files && ev.target.files[0];
      ev.target.value = '';
      if (file) { handlePhoto(file); }
      return;
    }
    onField(ev);
  }

  function onClick(ev) {
    var btn = ev.target.closest('[data-act]');
    if (!btn) { return; }
    ev.preventDefault();
    var act = btn.getAttribute('data-act');

    if (act === 'save') { saveDraft(); }
    else if (act === 'download') { downloadJSON(); }
    else if (act === 'import') { var f = $('#importFile'); if (f) { f.click(); } }
    else if (act === 'reset') { resetLive(); }
    else if (act === 'copy-json') { copyJSON(); }
    else if (act === 'pick-photo') { var pf = $('#photoFile'); if (pf) { pf.click(); } }
    else if (act === 'view-car') { window.open('cars/' + btn.getAttribute('data-slug') + '.html?preview=1', '_blank', 'noopener'); }
    else if (act === 'change-pass') { changePass(); }
  }

  /* ---------------- actions ---------------- */


  function saveDraft() {
    var jsonText = JSON.stringify(state);
    try { localStorage.setItem(DRAFT_KEY, jsonText); } catch (e) {}
    if (jsonText.length > 900000) {
      toast('Too much photo data for one publish. Re-upload smaller photos or change fewer vehicles at once.', true);
      return;
    }
    var btn = $('[data-act="save"]');
    var oldLabel = btn ? btn.textContent : '';
    if (btn) { btn.textContent = 'Publishing…'; btn.disabled = true; }
    writeCloud(jsonText)
      .then(function () {
        markClean();
        toast('Published — the website is updated');
      })
      .catch(function (err) {
        markDirty();
        toast('Saved locally but publishing failed: ' + err.message, true);
      })
      .then(function () {
        if (btn) { btn.textContent = oldLabel || 'Save & publish'; btn.disabled = false; }
      });
  }

  function downloadJSON() {
    var json = JSON.stringify(state, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vehicles.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast('vehicles.json downloaded');
  }

  function copyJSON() {
    var text = JSON.stringify(state, null, 2);
    function done() { toast('JSON copied'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('JSON copied'); }
    catch (e) { toast('Copy failed — use Download instead', true); }
    ta.remove();
  }

  function importJSON(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        parsed = normalize(parsed);
        if (!confirm('Replace the current draft with "' + file.name + '"?')) { return; }
        state = parsed;
        view = 'company';
        markDirty();
        render();
        toast('JSON imported — save and publish when ready');
      } catch (e) {
        toast('Import failed: ' + e.message, true);
      }
    };
    reader.readAsText(file);
  }

  function resetLive() {
    if (!confirm('Discard the draft and reload the live vehicles.json?')) { return; }
    loadLive().then(function (live) {
      state = normalize(live);
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      view = 'company';
      markClean();
      render();
      toast('Reset to live data');
    }).catch(function (err) {
      toast('Could not load live data: ' + err.message, true);
    });
  }

  function changePass() {
    var current = $('#passCurrent');
    var next = $('#passNew');
    var again = $('#passAgain');
    if (!current || !next || !again) { return; }
    if (current.value !== pass()) { toast('Current passcode is wrong', true); return; }
    if (next.value.length < 4) { toast('Use at least 4 characters', true); return; }
    if (next.value !== again.value) { toast('New passcodes do not match', true); return; }
    try {
      localStorage.setItem(PASS_KEY, next.value);
      current.value = next.value = again.value = '';
      toast('Passcode updated in this browser');
    } catch (e) {
      toast('Could not save the passcode', true);
    }
  }

  /* ---------------- photo compression ---------------- */
  function compress(file, maxWidth, quality) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) { reject(new Error('Not an image')); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var scale = Math.min(1, maxWidth / img.naturalWidth);
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve({ data: canvas.toDataURL('image/jpeg', quality), width: w, height: h });
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Could not read that image'));
      };
      img.src = url;
    });
  }

  function handlePhoto(file) {
    var i = indexOfVehicle(view);
    if (i < 0) { toast('Open a vehicle first', true); return; }
    var v = state.vehicles[i];
    toast('Processing photo…');
    Promise.all([compress(file, MAX_FULL, 0.78), compress(file, MAX_CARD, 0.76)])
      .then(function (out) {
        v.image = out[0].data;
        v.imageCard = out[1].data;
        var prev = $('#photoPreview');
        if (prev) { prev.src = v.image; }
        var thumb = $('[data-edit="' + v.slug + '"] img');
        if (thumb) { thumb.src = v.imageCard; }
        var urlInput = $('[data-key="imageUrl"]');
        if (urlInput) { urlInput.value = ''; urlInput.placeholder = 'Uploaded photo is active'; }
        markDirty();
        toast('Photo added (' + out[0].width + '×' + out[0].height + ')');
      })
      .catch(function (err) { toast(err.message || 'Photo upload failed', true); });
  }

  /* ---------------- start ---------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGate);
  } else {
    initGate();
  }
})();
