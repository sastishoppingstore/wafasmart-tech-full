import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Masar Almutamar Land Transport Company — Capacitor configuration
 * App ID and bundle ID: com.wafasmart.masaralmutamar
 * Web assets are produced by `npm run build:web` into ./www
 */
const config: CapacitorConfig = {
  appId: 'com.wafasmart.masaralmutamar',
  appName: 'Masar Almutamar Land Transport Company',
  webDir: 'www',

  // Deep emerald brand colour — prevents any white flash around the WebView.
  backgroundColor: '#0a1f19',

  // Pinch-to-zoom is disabled for a native-app feel (also enforced in CSS/JS).
  zoomEnabled: false,

  loggingBehavior: 'none',

  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#0a1f19',
  },

  ios: {
    backgroundColor: '#0a1f19',
    contentInset: 'always',
    scrollEnabled: true,
  },

  plugins: {
    SplashScreen: {
      // We hide the splash ourselves from native.js once the web app has loaded.
      launchAutoHide: false,
      backgroundColor: '#0a1f19',
      androidSplashResourceName: 'splash',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      overlaysWebView: false,
      // LIGHT = light icons on our dark emerald background.
      style: 'LIGHT',
      backgroundColor: '#0a1f19',
    },
  },
};

export default config;
