// Real songs on the radio, plus a station that is entirely yours.
//
// Every bundled track came from OpenGameArt with its licence checked on
// its own page on 2026-12-21 — CC0 or CC-BY 4.0, credited in Credits
// and in the licences file. They ship at 72 kbps, about 10 MB for ten
// full songs, because the APK matters more than audiophile bitrates.
// Songs you import from your phone live in IndexedDB on the device,
// never in the save and never on a server.
import karibu from "./assets/music/bongo-karibu.mp3";
import tribal from "./assets/music/bongo-tribal.mp3";
import jungle from "./assets/music/bongo-jungle.mp3";
import funky from "./assets/music/party-funky.mp3";
import palm from "./assets/music/party-palm.mp3";
import summer from "./assets/music/coast-summer.mp3";
import sunset from "./assets/music/coast-sunset.mp3";
import beat from "./assets/music/hiphop-beat.mp3";
import lazy from "./assets/music/hiphop-lazy.mp3";
import jazz from "./assets/music/jazz-summer.mp3";

export interface Track13 { title: string; artist: string; lic: string; src: string }
export const STATION_TRACKS: Record<string, Track13[]> = {
  bongo: [
    { title: "Karibu Watu Wangu", artist: "Patrick de Arteaga", lic: "CC-BY 4.0", src: karibu },
    { title: "Tribal", artist: "Of Far Different Nature", lic: "CC0", src: tribal },
    { title: "Jungle Jumpin'", artist: "Scott Elliott", lic: "CC-BY 4.0", src: jungle },
  ],
  singeli: [
    { title: "Funky Dance", artist: "FunnyDude", lic: "CC-BY 4.0", src: funky },
    { title: "Palm Tree Paradise Party", artist: "DavidKBD & Eric Matyas", lic: "CC-BY 4.0", src: palm },
    { title: "Jungle Jumpin'", artist: "Scott Elliott", lic: "CC-BY 4.0", src: jungle },
  ],
  coast: [
    { title: "Long Summer Nights", artist: "DavidKBD", lic: "CC-BY 4.0", src: summer },
    { title: "Sunset Magic", artist: "Tausdei", lic: "CC-BY 4.0", src: sunset },
  ],
  hiphop: [
    { title: "New Hip Hop Beat", artist: "vandalorum", lic: "CC-BY 4.0", src: beat },
    { title: "Lazy Saturday", artist: "vandalorum", lic: "CC-BY 4.0", src: lazy },
  ],
  jazz: [
    { title: "Summer Vibe Jazz", artist: "migfus20", lic: "CC-BY 4.0", src: jazz },
    { title: "Sunset Magic", artist: "Tausdei", lic: "CC-BY 4.0", src: sunset },
  ],
};
export const ALL_TRACKS13 = [...new Map(
  Object.values(STATION_TRACKS).flat().map((t) => [t.title, t])).values()];

// ---------- your own songs, kept on the device ----------
export interface MySong { id: string; name: string; size: number; blob: Blob }
function db13(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open("bongo-city-music", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "id" });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function store13(mode: IDBTransactionMode) {
  const d = await db13(); return d.transaction("songs", mode).objectStore("songs");
}
const req = <T,>(r: IDBRequest<T>) => new Promise<T>((res, rej) => {
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
let myCache: MySong[] | null = null;
export async function mySongs13(): Promise<MySong[]> {
  if (myCache) return myCache;
  try { myCache = await req((await store13("readonly")).getAll()) as MySong[]; }
  catch { myCache = []; }
  return myCache;
}
export async function addSongs13(files: FileList | File[]): Promise<number> {
  const st = await store13("readwrite"); let n = 0;
  for (const f of Array.from(files as FileList)) {
    if (!f.type.startsWith("audio") && !/\.(mp3|ogg|m4a|wav|aac|flac)$/i.test(f.name)) continue;
    const song: MySong = { id: `${Date.now()}-${n}-${f.name}`, name: f.name.replace(/\.[^.]+$/, ""), size: f.size, blob: f };
    await req(st.put(song)); n++;
  }
  myCache = null; return n;
}
export async function removeSong13(id: string) {
  await req((await store13("readwrite")).delete(id)); myCache = null;
  if (player.station === "yangu") player.stop();
}

// ---------- the player ----------
class RadioPlayer13 {
  el: HTMLAudioElement | null = null;
  station = ""; index = 0; title = "";
  private urls: string[] = [];
  private ensure() {
    if (!this.el) {
      this.el = new Audio(); this.el.preload = "auto";
      this.el.addEventListener("ended", () => { void this.next(); });
    }
    return this.el;
  }
  private async list(): Promise<{ title: string; src: string }[]> {
    if (this.station === "yangu") {
      const songs = await mySongs13();
      this.urls.forEach((u) => URL.revokeObjectURL(u));
      this.urls = songs.map((s) => URL.createObjectURL(s.blob));
      return songs.map((s, i) => ({ title: s.name, src: this.urls[i] as string }));
    }
    return STATION_TRACKS[this.station] ?? [];
  }
  async play(station: string) {
    if (station !== this.station) { this.station = station; this.index = 0; this.title = ""; }
    const songs = await this.list();
    if (!songs.length) { this.title = ""; return ""; }
    const song = songs[this.index % songs.length] as { title: string; src: string };
    const el = this.ensure();
    if (this.title !== song.title || !el.src) { el.src = song.src; this.title = song.title; }
    if (el.paused) void el.play().catch(() => { /* first tap unlocks audio */ });
    return this.title;
  }
  async next() {
    this.index++; this.title = "";
    if (this.station) await this.play(this.station);
  }
  pause() { this.el?.pause(); }
  stop() { this.el?.pause(); this.station = ""; this.title = ""; }
  setVolume(v: number) { if (this.el) this.el.volume = Math.max(0, Math.min(1, v)); }
}
export const radioPlayer13 = new RadioPlayer13();
const player = radioPlayer13;
