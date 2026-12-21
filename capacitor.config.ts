import type { CapacitorConfig } from "@capacitor/cli";

// BONGO CITY as an Android app. The game itself makes zero network
// calls — saves are local files, the models, font and paintings ship
// inside. The one exception is deliberate: the in-game phone's Mtandao
// browser loads real web pages in a sandboxed iframe when the player
// opens it. Top-level navigation still goes nowhere external, and
// there is no remote server and no mixed content.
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
    // The app frame never navigates anywhere external. The phone
    // browser is a sandboxed subframe, not a navigation.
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
