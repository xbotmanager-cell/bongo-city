import type { CapacitorConfig } from "@capacitor/cli";

// BONGO CITY as an Android app. The game makes zero network calls —
// saves are local files, the font and the paintings ship inside — and
// this config keeps it that way: no remote server, no mixed content.
const config: CapacitorConfig = {
  appId: "com.bongocity.game",
  appName: "BONGO CITY",
  webDir: "dist",
  backgroundColor: "#06090d",
  android: {
    allowMixedContent: false,
    // WebGL wants the GPU, and the WebView should never throttle the
    // game loop as if it were a background web page.
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  server: {
    androidScheme: "https",
    // Nothing external to navigate to, ever.
    allowNavigation: [],
  },
  plugins: {
    SplashScreen: {
      // The loading art, held until React paints and native.ts hides it.
      launchShowDuration: 0,
      launchAutoHide: false,
      backgroundColor: "#06090d",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#06090d",
      overlaysWebView: true,
    },
  },
};

export default config;
