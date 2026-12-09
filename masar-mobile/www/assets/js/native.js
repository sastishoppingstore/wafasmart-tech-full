/**
 * Masar Almutamar Land Transport Company — native UX layer (no bundler, no imports).
 * Loaded only inside the Capacitor bundle (see scripts/build-web.mjs).
 * Uses the Capacitor runtime + plugin UMD bundles injected before this file.
 */
(function () {
  'use strict';

  if (window.__masarNativeReady) return;
  window.__masarNativeReady = true;

  var CAP = window.Capacitor || {};
  var Plugins = CAP.Plugins || {};
  var platform = (CAP.getPlatform && CAP.getPlatform()) || 'web';
  var isNative =
    platform === 'android' ||
    platform === 'ios' ||
    !!(CAP.isNativePlatform && CAP.isNativePlatform());

  function plugin(name) {
    return Plugins[name] || null;
  }

  function safe(fn) {
    try {
      var result = fn();
      if (result && typeof result.catch === 'function') {
        result.catch(function () {});
      }
    } catch (error) {
      /* Native plugin unavailable — the app still works as a normal website. */
    }
  }

  /* ------------------------------------------------------------------ *
   * Custom offline banner + exit confirmation (no browser error screens) *
   * ------------------------------------------------------------------ */
  var offlineEl = null;
  var exitEl = null;
  var exitYes = null;
  var exitNo = null;

  function ensureUI() {
    if (offlineEl) return;

    offlineEl = document.createElement('div');
    offlineEl.id = 'msr-offline';
    offlineEl.setAttribute('role', 'status');
    offlineEl.innerHTML =
      '<span class="msr-dot"></span>' +
      '<span>You are offline — showing saved content · ' +
      'أنت غير متصل — يتم عرض المحتوى المحفوظ</span>';
    document.body.appendChild(offlineEl);

    exitEl = document.createElement('div');
    exitEl.id = 'msr-exit';
    exitEl.innerHTML =
      '<div class="msr-dialog">' +
      '<h3>Close Masar Almutamar Land Transport Company?</h3>' +
      '<p>هل تريد إغلاق شركه مسار المعتمر للنقل البري؟</p>' +
      '<div class="msr-actions">' +
      '<button type="button" id="msr-exit-no">Stay · البقاء</button>' +
      '<button type="button" id="msr-exit-yes">Exit · خروج</button>' +
      '</div></div>';
    document.body.appendChild(exitEl);

    exitNo = document.getElementById('msr-exit-no');
    exitYes = document.getElementById('msr-exit-yes');
    exitNo.addEventListener('click', closeExit);
    exitYes.addEventListener('click', function () {
      var app = plugin('App');
      if (app && app.exitApp) {
        safe(function () { return app.exitApp(); });
      } else {
        window.close();
      }
    });
    exitEl.addEventListener('click', function (event) {
      if (event.target === exitEl) closeExit();
    });
  }

  function closeExit() {
    if (exitEl) exitEl.classList.remove('show');
  }

  function setOffline(offline) {
    ensureUI();
    offlineEl.classList.toggle('show', !!offline);
    document.documentElement.classList.toggle('msr-is-offline', !!offline);
  }

  /* ------------------------------- Status bar ------------------------ */
  if (isNative) {
    var statusBar = plugin('StatusBar');
    if (statusBar) {
      if (statusBar.setOverlaysWebView) {
        safe(function () { return statusBar.setOverlaysWebView({ overlay: false }); });
      }
      if (statusBar.setStyle) {
        safe(function () { return statusBar.setStyle({ style: 'LIGHT' }); });
      }
      if (statusBar.setColor) {
        safe(function () { return statusBar.setColor({ color: '#0a1f19' }); });
      }
      if (statusBar.show) {
        safe(function () { return statusBar.show(); });
      }
    }
  }

  /* ------------------- Splash: hide when web app is ready ------------ */
  function hideSplash() {
    var splash = plugin('SplashScreen');
    if (splash && splash.hide) {
      safe(function () { return splash.hide({ fadeDuration: 300 }); });
    }
    document.documentElement.classList.add('msr-ready');
  }

  if (isNative) {
    var hideWhenLoaded = function () { setTimeout(hideSplash, 200); };
    if (document.readyState === 'complete') {
      hideWhenLoaded();
    } else {
      window.addEventListener('load', hideWhenLoaded, { once: true });
    }
    // Safety net: never leave a user stuck on the splash screen.
    setTimeout(hideSplash, 3500);
  } else {
    document.documentElement.classList.add('msr-ready');
  }

  /* --------------------------- Connectivity -------------------------- */
  async function initNetwork() {
    ensureUI();
    var network = plugin('Network');

    if (network && network.getStatus) {
      try {
        var status = await network.getStatus();
        setOffline(status.connected === false);
      } catch (error) {
        setOffline(!navigator.onLine);
      }
      if (network.addListener) {
        try {
          var handle = await network.addListener('networkStatusChange', function (state) {
            setOffline(state.connected === false);
          });
          if (handle && handle.remove && window.__masarNetHandle) {
            window.__masarNetHandle.remove();
          }
          window.__masarNetHandle = handle;
        } catch (error) { /* fall back to window events below */ }
      }
    } else {
      setOffline(!navigator.onLine);
    }

    window.addEventListener('online', function () { setOffline(false); });
    window.addEventListener('offline', function () { setOffline(true); });
  }
  initNetwork();

  /* --------------------------- Service worker ------------------------ */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
    });
  }

  /* --------------------- Android hardware back button ---------------- */
  function wireBackButton() {
    var app = plugin('App');
    if (!app || !app.addListener) return;

    safe(function () {
      return app.addListener('backButton', function (info) {
        if (exitEl && exitEl.classList.contains('show')) {
          closeExit();
          return;
        }
        if (info && info.canGoBack && window.history.length > 1) {
          window.history.back();
          return;
        }
        // Root screen: ask before closing the app.
        ensureUI();
        exitEl.classList.add('show');
      });
    });
  }
  if (isNative) wireBackButton();

  /* --------------- Touch UX: no selection, bounce or pinch ----------- */
  document.documentElement.classList.add('msr-native-ui');
  document.addEventListener('gesturestart', function (event) {
    event.preventDefault();
  }, { passive: false });
  document.addEventListener('touchmove', function (event) {
    if (event.touches && event.touches.length > 1) event.preventDefault();
  }, { passive: false });
})();
