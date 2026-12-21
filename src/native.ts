// The Android shell, from TypeScript's side of the glass.
//
// Everything here no-ops (or falls back to the web behaviour) when the
// same build runs in a plain browser, so `npm run dev` and the app are
// one codebase with no forks in the game itself.
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { ScreenOrientation } from "@capacitor/screen-orientation";
import { Share } from "@capacitor/share";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar } from "@capacitor/status-bar";

export const isNative = Capacitor.isNativePlatform();

/**
 * Landscape, immersive, splash out of the way once React has painted.
 * The AndroidManifest already locks landscape and MainActivity hides the
 * system bars natively; this is the belt to that braces, and it also
 * covers tablets that like to argue about orientation.
 */
export async function initNativeShell(): Promise<void> {
  if (!isNative) return;
  try { await ScreenOrientation.lock({ orientation: "landscape" }); } catch { /* manifest still holds */ }
  try { await StatusBar.hide(); } catch { /* immersive flags still hold */ }
  try { await SplashScreen.hide({ fadeOutDuration: 300 }); } catch { /* already gone */ }
}

/**
 * Android back button / back gesture. App.tsx owns the meaning (close a
 * panel, then pause, then ask before exiting) — this only delivers the
 * press. Registering a listener also stops Capacitor's default
 * behaviour of exiting the app on back, which would kill a mission
 * silently. Returns an unsubscribe function.
 */
export function onBackButton(handler: () => void): () => void {
  if (!isNative) return () => undefined;
  const sub = CapacitorApp.addListener("backButton", () => handler());
  return () => { void sub.then((s) => s.remove()); };
}

/**
 * The OS is about to background us. Autosave here, not just on a timer:
 * Android can reclaim the process without another word, and 25 seconds
 * of Barabara Kuu is still 25 seconds somebody drove.
 */
export function onAppBackground(handler: () => void): () => void {
  if (!isNative) return () => undefined;
  const pause = CapacitorApp.addListener("pause", () => handler());
  const state = CapacitorApp.addListener("appStateChange", ({ isActive }) => { if (!isActive) handler(); });
  return () => { void pause.then((s) => s.remove()); void state.then((s) => s.remove()); };
}

/** Real exit, after the player confirmed and the save landed. */
export async function exitApp(): Promise<void> {
  if (isNative) await CapacitorApp.exitApp();
}

// --- files out of the app: share sheet first, download in a browser ---

function webDownload(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
}

/**
 * Save export. In the app the JSON goes to the cache and out through the
 * Android share sheet (Drive, WhatsApp, Files — wherever the player
 * keeps their life); in a browser it's the same download as always.
 * The file format is unchanged, so web and app saves round-trip.
 */
export async function exportTextFile(filename: string, body: string, title: string): Promise<"shared" | "downloaded"> {
  if (isNative) {
    const { uri } = await Filesystem.writeFile({
      path: `exports/${filename}`, directory: Directory.Cache,
      data: body, encoding: Encoding.UTF8, recursive: true,
    });
    await Share.share({ title, files: [uri], dialogTitle: title });
    return "shared";
  }
  const url = URL.createObjectURL(new Blob([body], { type: "application/json" }));
  webDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}

const base64Of = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(",") + 1);

/** Photo mode's share button: the real Android share sheet in the app. */
export async function sharePhoto(dataUrl: string, filename: string, title: string): Promise<boolean> {
  if (isNative) {
    const { uri } = await Filesystem.writeFile({
      path: `photos/${filename}`, directory: Directory.Cache,
      data: base64Of(dataUrl), recursive: true, // no encoding = base64 binary
    });
    await Share.share({ title, files: [uri], dialogTitle: title });
    return true;
  }
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], filename, { type: "image/jpeg" });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], title });
      return true;
    }
  } catch { /* dismissed or unsupported — caller falls back to saving */ }
  return false;
}

/**
 * Photo mode's "Hifadhi picha". In the app this writes to the public
 * Documents/BongoCity folder so the gallery and file manager can see
 * it; if a device's scoped storage refuses, the photo still escapes
 * through the share sheet rather than vanishing. Browser: download.
 */
export async function savePhoto(dataUrl: string, filename: string, title: string): Promise<"documents" | "shared" | "downloaded"> {
  if (isNative) {
    try {
      await Filesystem.writeFile({
        path: `BongoCity/${filename}`, directory: Directory.Documents,
        data: base64Of(dataUrl), recursive: true,
      });
      return "documents";
    } catch {
      await sharePhoto(dataUrl, filename, title);
      return "shared";
    }
  }
  webDownload(dataUrl, filename);
  return "downloaded";
}
