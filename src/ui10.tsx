// BONGO CITY 1.0 — the finish screens. Photo mode, trophies, the honest
// 100%, Siku za Uhuru, save slots with backups, the full settings book
// (graphics, sound, difficulty, accessibility, remappable keys), a
// searchable help book, the first-day tutorial and the credits.
// Every number on these screens comes from the same state the game saves.
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE, type ReactNode } from "react";
import { savePhoto, sharePhoto } from "./native";
import {
BOAT_RACES7, DIFFICULTY10, EPILOGUE10, HEISTS, MISSIONS, QUALITY10, RACES,
type GameHandle, type Hud, type Quality, type Settings,
} from "./game";
import { CREDITS10, KEY_ACTIONS10, VERSION10, keyName10 } from "./story10";
import { HELP10, HELP_CATS10 } from "./help10";
import { ALL_TRACKS13, addSongs13, mySongs13, removeSong13, type MySong } from "./radio13";

function Music13() {
  const [songs, setSongs] = useState<MySong[]>([]);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const load = () => { void mySongs13().then(setSongs); };
  useEffect(load, []);
  return (
    <div className="space-y-4">
      <Card10>
        <H10 color="#fcd116">Redio Yangu · Nyimbo zako</H10>
        <p className="text-[11.5px] font-semibold leading-snug text-white/65">
          Weka nyimbo zako kutoka simuni — zinacheza kwenye kituo cha Redio Yangu ukiwa unaendesha.
          Zinakaa kwenye kifaa chako tu, haziendi mtandaoni wala kwenye save.
        </p>
        <input ref={fileRef} type="file" accept="audio/*,.mp3,.ogg,.m4a,.wav" multiple className="hidden"
          aria-label="Chagua nyimbo kutoka simu"
          onChange={(e) => { if (e.target.files?.length) void addSongs13(e.target.files).then((n) => { setMsg(`Nyimbo ${n} zimeongezwa`); load(); }); e.target.value = ""; }} />
        <button type="button" onClick={() => fileRef.current?.click()}
          className="bc-btn mt-3 w-full rounded-2xl bg-gradient-to-r from-[#fcd116] to-[#e8a10c] px-4 py-3 text-[13px] font-black uppercase tracking-wide text-black shadow-lg active:scale-[.98]">
          ♪ Ongeza nyimbo kutoka simu
        </button>
        {msg && <p className="mt-2 text-[11.5px] font-black text-[#2ee6a8]">{msg}</p>}
        <div className="mt-3 space-y-1.5">
          {songs.length === 0 && <p className="text-[11.5px] font-bold text-white/45">Bado hakuna nyimbo zako.</p>}
          {songs.map((song) => (
            <div key={song.id} className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 ring-1 ring-white/10">
              <span className="text-[#fcd116]" aria-hidden>♪</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-extrabold text-white">{song.name}</span>
              <span className="text-[10px] font-bold text-white/45">{(song.size / 1048576).toFixed(1)} MB</span>
              <button type="button" aria-label={`Ondoa ${song.name}`}
                onClick={() => { void removeSong13(song.id).then(load); }}
                className="bc-btn rounded-full bg-[#ff2a14]/20 px-2.5 py-1 text-[10.5px] font-black text-[#ffb3a8]">Ondoa</button>
            </div>
          ))}
        </div>
      </Card10>
      <Card10>
        <H10>Nyimbo za redio · sifa</H10>
        <div className="space-y-1.5">
          {ALL_TRACKS13.map((t) => (
            <div key={t.title} className="flex items-baseline gap-2 text-[12px]">
              <span className="font-black text-white">{t.title}</span>
              <span className="min-w-0 flex-1 truncate font-semibold text-white/60">{t.artist}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-black text-white/70">{t.lic}</span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[10.5px] font-semibold leading-snug text-white/50">
          Nyimbo halisi kutoka OpenGameArt, leseni ya kila wimbo imehakikiwa kwenye ukurasa wake.
          Bongo Flava, Singeli, Pwani Soul, Mtaa Hip-Hop na Posta Night Jazz zinacheza nyimbo hizi;
          Radio Mtaa Talk inabaki na mazungumzo.
        </p>
      </Card10>
    </div>
  );
}

type G = () => GameHandle | null;
export const tzs10 = (n: number) => `TZS ${Math.round(n).toLocaleString("en-US")}`;

// ---------------- trophies ----------------
export interface Trophy10 {
  id: string; icon: string; name: string; sub: string;
  tier: "shaba" | "fedha" | "dhahabu" | "tanzanite";
  got: (h: Hud) => number; of: number; unit?: string;
}
const raceWins = (h: Hud) => Object.values(h.s4.races).reduce((a, x) => a + x.wins, 0)
  + Object.values(h.s7.races7).reduce((a, x) => a + x.wins, 0);
const distinctRaces = (h: Hud) => RACES.filter((r) => (h.s4.races[r.id]?.wins ?? 0) > 0).length
  + BOAT_RACES7.filter((r) => (h.s7.races7[r.id]?.wins ?? 0) > 0).length;
const rankTotal = (h: Hud) => Object.values(h.s9.careers).reduce((a, c) => a + c.rank, 0);

export const TROPHIES10: Trophy10[] = [
  { id: "mgeni", icon: "🧳", name: "Mgeni Mjini", sub: "Finish your first mission — Deo is waiting with the bajaj", tier: "shaba", got: (h) => h.s4.done.length, of: 1 },
  { id: "mafunzo", icon: "🎓", name: "Mtu wa Mjini", sub: "Finish the first-day tutorial", tier: "shaba", got: (h) => (h.s10.tutorialDone ? 1 : 0), of: 1 },
  { id: "soko", icon: "🧺", name: "Bei ya Kwanza si ya Mwisho", sub: "Buy 50 things across the markets of the country", tier: "shaba", got: (h) => h.itemsBought, of: 50 },
  { id: "pilau", icon: "🍛", name: "Pilau ya Mama Nia", sub: "Eat 25 meals. Nobody makes a big decision hungry", tier: "shaba", got: (h) => h.mealsEaten, of: 25 },
  { id: "milango25", icon: "🚪", name: "Kila Mlango Unafunguka", sub: "Go inside 25 buildings", tier: "shaba", got: (h) => h.visited, of: 25 },
  { id: "mbio1", icon: "🏁", name: "Zawadi Ameona", sub: "Win your first race, road or water", tier: "shaba", got: raceWins, of: 1 },
  { id: "samaki", icon: "🎣", name: "Mvuvi", sub: "Catch 25 fish", tier: "shaba", got: (h) => h.s7.fishCaught, of: 25 },
  { id: "feri", icon: "⛴️", name: "MV Bongoyo Inakujua", sub: "Ride the ferry five times", tier: "shaba", got: (h) => h.s7.ferryTrips, of: 5 },
  { id: "picha1", icon: "📸", name: "Picha ya Kwanza", sub: "Take a photo worth keeping", tier: "shaba", got: (h) => h.s10.photosTaken, of: 1 },
  { id: "simba", icon: "🐾", name: "Simba Amekuchagua", sub: "Adopt a pet — they choose their people", tier: "shaba", got: (h) => h.s9.pets.length, of: 1 },
  { id: "ch1", icon: "🌆", name: "Soko ni Lako Kulinda", sub: "Finish Chapter 1", tier: "fedha", got: (h) => h.s4.done.length, of: 10 },
  { id: "wana", icon: "🚩", name: "Wana wa Kariakoo", sub: "Recruit the full crew of three", tier: "fedha", got: (h) => h.s5.crew, of: 3 },
  { id: "mitaa4", icon: "⚔️", name: "Nusu ya Ramani", sub: "Hold four of the eight corners", tier: "fedha", got: (h) => h.s10.turfOwned, of: 4 },
  { id: "heist1", icon: "🧵", name: "Uzi wa Salu", sub: "Pull off a planned heist", tier: "fedha", got: (h) => h.s5.heistsDone.length, of: 1 },
  { id: "gari", icon: "🔑", name: "Funguo Zako", sub: "Own four cars", tier: "fedha", got: (h) => h.s6.cars.length, of: 4 },
  { id: "customs", icon: "🎨", name: "Zawadi Customs Inakujua kwa Jina", sub: "Spend TZS 2,000,000 on customization", tier: "fedha", got: (h) => h.s6.customSpent, of: 2000000, unit: "tzs" },
  { id: "mwavuli", icon: "🪂", name: "Mwavuli wa Kitenge", sub: "Parachute five times and walk away", tier: "fedha", got: (h) => h.s7.jumps, of: 5 },
  { id: "ndege", icon: "🛩️", name: "Zuhura Anakuamini", sub: "Land the Pwani Cub or Kipepeo five times", tier: "fedha", got: (h) => h.s7.landings, of: 5 },
  { id: "safari", icon: "🦁", name: "Albamu ya Mikumi", sub: "Photograph all eight species — cameras, not hunting", tier: "fedha", got: (h) => Object.keys(h.s8.photos).length, of: 8 },
  { id: "nyumba1", icon: "🏠", name: "Mlango Wako", sub: "Buy a house somewhere in the country", tier: "fedha", got: (h) => h.s9.homes.length, of: 1 },
  { id: "chuma", icon: "🏋️", name: "Chuma Hakidanganyi", sub: "Reach 80 fitness at Chuma Gym", tier: "fedha", got: (h) => h.s9.fitness, of: 80 },
  { id: "picha10", icon: "🖼️", name: "Mpiga Picha wa Barabara", sub: "Take ten photos in photo mode", tier: "fedha", got: (h) => h.s10.photosTaken, of: 10 },
  { id: "hadithi", icon: "📖", name: "Urithi", sub: "Finish the story, all six chapters", tier: "dhahabu", got: (h) => h.s4.done.length, of: MISSIONS.length },
  { id: "harusi", icon: "💒", name: "Baraka & Neema Mrema", sub: "Marry Neema, where both waters can see", tier: "dhahabu", got: (h) => (h.s9.married ? 1 : 0), of: 1 },
  { id: "mikoa", icon: "🗺️", name: "Nchi Nzima", sub: "Discover all nine regions in person", tier: "dhahabu", got: (h) => h.s8.discovered.length, of: 9 },
  { id: "alama", icon: "🇹🇿", name: "Alama Zote", sub: "Find all 36 road markers", tier: "dhahabu", got: (h) => h.s8.markers.length, of: 36 },
  { id: "lulu", icon: "🦪", name: "Miamba ya Matumbawe", sub: "Every pearl on the reef", tier: "dhahabu", got: (h) => h.s7.pearls, of: 12 },
  { id: "pete", icon: "✈️", name: "Anga la Pwani", sub: "Fly through all ten aerial rings", tier: "dhahabu", got: (h) => h.s7.rings, of: 10 },
  { id: "mitaa8", icon: "👑", name: "Ramani Yote ni Njano", sub: "Hold every corner in the city", tier: "dhahabu", got: (h) => h.s10.turfOwned, of: 8 },
  { id: "heists", icon: "💎", name: "Bodi Imeisha", sub: "Every target on Salu's string board", tier: "dhahabu", got: (h) => h.s5.heistsDone.length, of: HEISTS.length },
  { id: "mbiozote", icon: "🏆", name: "Hakuna wa Pili", sub: "Win every race in the country, road and water", tier: "dhahabu", got: distinctRaces, of: RACES.length + BOAT_RACES7.length },
  { id: "akiba", icon: "💵", name: "Akiba ya Mjini", sub: "Every cash stash, including Lighthouse Island", tier: "dhahabu", got: (h) => h.pickupsFound, of: 24 },
  { id: "biashara", icon: "🏪", name: "Jina Lako Mlangoni", sub: "Own all eight businesses", tier: "dhahabu", got: (h) => h.s9.biz.length, of: 8 },
  { id: "kazi", icon: "🎖️", name: "Heshima Iliyopatikana", sub: "Ten career ranks across five honest jobs", tier: "dhahabu", got: rankTotal, of: 10 },
  { id: "km", icon: "🛣️", name: "Dereva wa Barabara Kuu", sub: "Travel 60 km of real road, water and sky", tier: "dhahabu", got: (h) => Math.floor(h.distanceKm), of: 60, unit: "km" },
  { id: "uhuru1", icon: "🌅", name: "Siku ya Kwanza ya Uhuru", sub: "Live an epilogue day after the story", tier: "dhahabu", got: (h) => h.s10.epilogue.length, of: 1 },
  { id: "nyumbazote", icon: "🏡", name: "Milango Kumi", sub: "A house in every corner of the country", tier: "tanzanite", got: (h) => h.s9.homes.length, of: 10 },
  { id: "tajiri", icon: "💰", name: "Tajiri wa Kariakoo", sub: "A net worth of TZS 60,000,000", tier: "tanzanite", got: (h) => h.s9.netWorth, of: 60000000, unit: "tzs" },
  { id: "uhuru", icon: "🌄", name: "Siku Zote za Uhuru", sub: "Every epilogue day, including the whole highway once more", tier: "tanzanite", got: (h) => h.s10.epilogue.length, of: EPILOGUE10.length },
  { id: "mia", icon: "💯", name: "BONGO CITY IMEKAMILIKA", sub: "100%. The whole country, honestly counted", tier: "tanzanite", got: (h) => Math.floor(h.s10.completion), of: 100, unit: "%" },
];
export const trophiesEarned10 = (h: Hud) => TROPHIES10.filter((t) => t.got(h) >= t.of);
const TIER10: Record<Trophy10["tier"], { label: string; color: string; pts: number }> = {
  shaba: { label: "Shaba", color: "#d08a4e", pts: 15 },
  fedha: { label: "Fedha", color: "#c8d4de", pts: 30 },
  dhahabu: { label: "Dhahabu", color: "#fcd116", pts: 90 },
  tanzanite: { label: "Tanzanite", color: "#8a7bff", pts: 300 },
};
const fmtGot = (t: Trophy10, v: number) =>
  t.unit === "tzs" ? tzs10(Math.min(v, t.of)) : `${Math.min(Math.floor(v), t.of)}${t.unit === "%" ? "%" : t.unit === "km" ? " km" : ""}`;

// ---------------- shared screen furniture ----------------
export function Screen10({ title, sub, onBack, children, accent = "#14532d", right }: {
  title: string; sub: string; onBack: () => void; children: ReactNode; accent?: string; right?: ReactNode;
}) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#070d13]/97" style={{ animation: "bc-fadein .25s ease both" }}>
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6"
        style={{ background: `linear-gradient(90deg, ${accent}, #070d13 72%)` }}>
        <button type="button" onClick={onBack} aria-label="Rudi — back"
          className="bc-btn flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/35 bg-black/40 px-3.5 text-[11px] font-black uppercase tracking-widest text-white">
          ← Rudi
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[17px] font-black uppercase italic leading-none text-white sm:text-[20px]">{title}</h2>
          <p className="mt-1 truncate text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-[#fcd116]">{sub}</p>
        </div>
        {right}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 pb-safe sm:px-6">
        <div className="mx-auto w-[min(860px,100%)]">{children}</div>
      </div>
    </div>
  );
}
export const Btn10 = ({ children, onClick, tone = "ghost", disabled, label }: {
  children: ReactNode; onClick: () => void; tone?: string; disabled?: boolean; label?: string;
}) => {
  const tones: Record<string, string> = {
    gold: "border-[#fcd116] bg-[#fcd116] text-black",
    green: "border-[#1eb53a] bg-[#14532d] text-white",
    sky: "border-[#38b6d8] bg-[#0c3a4a] text-white",
    red: "border-[#c2202e] bg-[#4a0e14] text-white",
    ghost: "border-white/25 bg-white/[0.07] text-white",
  };
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className={`bc-btn rounded-lg border px-3.5 py-2 text-[11.5px] font-black uppercase tracking-wide disabled:opacity-40 ${tones[tone] ?? tones.ghost}`}>
      {children}
    </button>
  );
};
function Seg10<T extends string>({ value, options, onChange, label }: {
  value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
          className={`bc-btn min-w-[74px] flex-1 rounded-lg px-2 py-2.5 text-[11.5px] font-black uppercase tracking-wider transition-colors ${value === o.v ? "bg-[#fcd116] text-black" : "bg-white/10 text-white/85"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
function Toggle10({ label, sub, value, onChange }: {
  label: string; sub?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="min-w-0">
        <div className="text-[13px] font-black text-white">{label}</div>
        {sub && <div className="text-[11px] font-semibold leading-snug text-white/60">{sub}</div>}
      </div>
      <button type="button" role="switch" aria-checked={value} aria-label={label}
        onClick={() => onChange(!value)}
        className={`bc-btn relative h-7 w-14 shrink-0 rounded-full transition-colors ${value ? "bg-[#1eb53a]" : "bg-white/20"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${value ? "left-8" : "left-1"}`} />
      </button>
    </div>
  );
}
function Slider10({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  const id = `bc10-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center justify-between text-[13px] font-black text-white">
        <span>{label}</span><span className="tabular-nums text-[#fcd116]">{format(value)}</span>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#fcd116]" />
    </div>
  );
}
const Card10 = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-xl border border-white/14 bg-white/[0.045] p-4 ${className}`}>{children}</div>
);
const H10 = ({ children, color = "#fcd116" }: { children: ReactNode; color?: string }) => (
  <h3 className="mb-2 text-[11px] font-black uppercase tracking-[0.2em]" style={{ color }}>{children}</h3>
);

// ---------------- settings, complete ----------------
export function Settings10({ settings, onChange, onBack, hud }: {
  settings: Settings; onChange: (s: Settings) => void; onBack: () => void; hud: Hud | null;
}) {
  const [tab, setTab] = useState("picha");
  const [binding, setBinding] = useState("");
  const set = (patch: Partial<Settings>) => onChange({ ...settings, ...patch });

  useEffect(() => {
    if (!binding) return;
    const onKey = (ev: KeyboardEvent) => {
      ev.preventDefault(); ev.stopPropagation();
      const raw = ev.key.toLowerCase();
      if (raw === "escape") { setBinding(""); return; }
      const map = { ...settings.keyMap };
      // a key can only do one job: whoever held it before gets yours
      const previous = map[binding] ?? binding;
      for (const [want, bound] of Object.entries(map)) if (bound === raw && want !== binding) map[want] = previous;
      const clash = KEY_ACTIONS10.find((a) => a.id === raw && a.id !== binding && !map[a.id]);
      if (clash) map[clash.id] = previous;
      if (raw === binding) delete map[binding]; else map[binding] = raw;
      set({ keyMap: map });
      setBinding("");
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [binding]);

  const q = QUALITY10[settings.quality];
  const tabs = [
    ["picha", "🎮 Picha"], ["sauti", "🔊 Sauti"], ["muziki", "♪ Muziki"], ["uchezaji", "🎯 Uchezaji"],
    ["ufikiaji", "♿ Ufikiaji"], ["vitufe", "⌨️ Vitufe"],
  ] as const;
  return (
    <Screen10 title="Mipangilio · Settings" sub={`${VERSION10} · kila chaguo linafanya kitu cha kweli`} onBack={onBack} accent="#0c3a4a">
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Settings sections">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`bc-btn shrink-0 rounded-full px-4 py-2 text-[11.5px] font-black uppercase tracking-wider ${tab === id ? "bg-[#fcd116] text-black" : "bg-white/10 text-white/85"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "picha" && (
        <div className="space-y-4">
          <Card10>
            <H10>Graphics · Ubora wa picha</H10>
            <Seg10 label="Graphics quality" value={settings.quality}
              options={(["low", "medium", "high", "ultra"] as Quality[]).map((v) => ({ v, label: QUALITY10[v].label }))}
              onChange={(v) => set({ quality: v })} />
            <p className="mt-2.5 text-[12.5px] font-semibold leading-snug text-white/80">{q.blurb}</p>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11.5px] font-bold text-white/70 sm:grid-cols-3">
              <span>Resolution <b className="text-white">{q.dpr}×</b></span>
              <span>Shadows <b className="text-white">{q.shadow ? `${q.shadow}px` : "off"}{q.shadowEvery === 2 ? " · half rate" : ""}</b></span>
              <span>View distance <b className="text-white">{Math.round(q.fog * 100)}%</b></span>
              <span>People <b className="text-white">{q.npcs}</b></span>
              <span>Traffic <b className="text-white">{q.traffic}</b></span>
              <span>Region streaming <b className="text-white">{q.cull}m</b></span>
            </div>
            <p className="mt-2.5 text-[11px] font-semibold leading-snug text-white/50">
              These numbers are the engine's own table, printed as-is, and they apply the moment you tap — shadows included.
              Anti-aliasing is the one exception: it's decided when the game boots, so it follows your quality next time you open the city.
            </p>
          </Card10>
          <Card10>
            <H10 color="#38b6d8">Performance · Utendaji</H10>
            <Toggle10 label="Dynamic resolution" value={settings.dynamicRes}
              sub="If frames run long, the image steps down a little and climbs back when there's headroom. Nothing else is ever dropped."
              onChange={(v) => set({ dynamicRes: v })} />
            <Toggle10 label="FPS meter" value={settings.fpsMeter}
              sub="Frames, frame time, resolution scale, draw calls and triangles, live in the corner."
              onChange={(v) => set({ fpsMeter: v })} />
            {hud && (
              <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
                {[[`${hud.s10.fps}`, "fps"], [`${hud.s10.frameMs}ms`, "frame"],
                  [`${Math.round(hud.s10.renderScale * 100)}%`, "resolution"],
                  [`${hud.s10.drawCalls}`, "draw calls"]].map(([a, b]) => (
                  <div key={b} className="rounded-lg bg-black/40 p-2.5">
                    <div className="text-[17px] font-black tabular-nums text-[#7be495]">{a}</div>
                    <div className="text-[9px] font-black uppercase tracking-widest text-white/55">{b}</div>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-[11.5px] font-semibold leading-snug text-white/60">
              1.0 also moved every collider in the country into a spatial grid and stopped rebuilding the road
              network on each GPS refresh, so a trader in Kariakoo no longer does arithmetic about a rock in Mwanza.
              Low-end Android in landscape is still the phone this game is tuned for first.
            </p>
          </Card10>
        </div>
      )}

      {tab === "sauti" && (
        <div className="space-y-4">
          <Card10>
            <H10>Sauti · Sound</H10>
            <Toggle10 label="Sound" value={settings.sound} onChange={(v) => set({ sound: v })}
              sub="Engines, rain and the market are synthesized; the radio plays real CC-licensed songs plus your own." />
            <div className="mt-3 space-y-3">
              <Slider10 label="World & effects" value={settings.sfxVol} min={0} max={1} step={0.05}
                format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set({ sfxVol: v })} />
              <Slider10 label="Bongo Radio" value={settings.musicVol} min={0} max={1} step={0.05}
                format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set({ musicVol: v })} />
              <Slider10 label="Voices" value={settings.voiceVol} min={0} max={1} step={0.05}
                format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => set({ voiceVol: v })} />
            </div>
            <p className="mt-2 text-[11px] font-semibold leading-snug text-white/55">
              Real buses: turn the market down and the radio stays where you put it.
            </p>
          </Card10>
          <Card10>
            <H10 color="#ff9ec4">Manukuu na sauti za watu</H10>
            <Seg10 label="Subtitle language" value={settings.subtitles}
              options={[{ v: "sw", label: "Swahili" }, { v: "en", label: "English" }, { v: "off", label: "Off" }]}
              onChange={(v) => set({ subtitles: v })} />
            <p className="mt-2 text-[11.5px] font-semibold leading-snug text-white/65">
              People speak English out loud in cutscenes, missions, shops, dates, police shouts and on the
              radio — each person with their own voice. Subtitles are OFF by default; turn them on here in
              Swahili or English whenever you want them. If a phone has no speech engine at all, subtitles
              step in automatically so you never miss a line.
            </p>
            <div className="mt-3">
              <div className="mb-1.5 text-[13px] font-black text-white">Subtitle size</div>
              <Seg10 label="Subtitle size" value={settings.subtitleSize}
                options={[{ v: "s", label: "Ndogo" }, { v: "m", label: "Kawaida" }, { v: "l", label: "Kubwa" }]}
                onChange={(v) => set({ subtitleSize: v })} />
            </div>
            <Toggle10 label="Voices · Sauti za watu" value={settings.voices} onChange={(v) => set({ voices: v })}
              sub="Greetings in the street, haggling in Kariakoo, and every cutscene." />
          </Card10>
        </div>
      )}

      {tab === "muziki" && <Music13 />}

      {tab === "uchezaji" && (
        <div className="space-y-4">
          <Card10>
            <H10>Ugumu · Difficulty</H10>
            <Seg10 label="Difficulty" value={settings.difficulty}
              options={(["mpole", "kawaida", "shujaa"] as const).map((v) => ({ v, label: DIFFICULTY10[v].sw }))}
              onChange={(v) => set({ difficulty: v })} />
            <p className="mt-2.5 text-[12.5px] font-semibold leading-snug text-white/80">
              <b className="text-[#fcd116]">{DIFFICULTY10[settings.difficulty].label}.</b> {DIFFICULTY10[settings.difficulty].blurb}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11.5px] font-bold text-white/70 sm:grid-cols-3">
              {(["damage", "heat", "bust", "needs", "pay"] as const).map((k) => (
                <span key={k} className="capitalize">{k === "bust" ? "Arrest speed" : k === "pay" ? "Job pay" : k === "heat" ? "Polisi heat" : k}{" "}
                  <b className="text-white">{Math.round(DIFFICULTY10[settings.difficulty][k] * 100)}%</b></span>
              ))}
            </div>
            <p className="mt-2 text-[11px] font-semibold text-white/50">Change it whenever you like. No trophy, ending or price cares which one you picked.</p>
          </Card10>
          <Card10>
            <H10 color="#38b6d8">Kamera na udhibiti</H10>
            <Slider10 label="Camera sensitivity" value={settings.sensitivity} min={0.4} max={2.2} step={0.1}
              format={(v) => `${v.toFixed(1)}×`} onChange={(v) => set({ sensitivity: v })} />
            <Toggle10 label="Camera follows the car" value={settings.autoCamera} onChange={(v) => set({ autoCamera: v })}
              sub="Eases in behind you at speed when you stop dragging. Off means the camera stays exactly where you put it." />
            <Toggle10 label="Toggle sprint" value={settings.toggleSprint} onChange={(v) => set({ toggleSprint: v })}
              sub="Tap run once instead of holding it. Kinder on a phone, and on thumbs." />
            <div className="mt-2">
              <div className="mb-1.5 text-[13px] font-black text-white">Aim assist</div>
              <Seg10 label="Aim assist" value={settings.aimAssist}
                options={[{ v: "off", label: "Off" }, { v: "normal", label: "Kawaida" }, { v: "strong", label: "Nguvu" }]}
                onChange={(v) => set({ aimAssist: v })} />
              <p className="mt-2 text-[11.5px] font-semibold leading-snug text-white/60">
                Off removes target lock completely — the crosshair is yours. Nguvu widens the cone and forgives
                more, which is how a phone fight should feel.
              </p>
            </div>
          </Card10>
        </div>
      )}

      {tab === "ufikiaji" && (
        <div className="space-y-4">
          <Card10>
            <H10>Ufikiaji · Accessibility</H10>
            <Toggle10 label="Reduce camera shake" value={settings.reduceShake} onChange={(v) => set({ reduceShake: v })}
              sub="Crashes, shotgun recoil and hard landings stop throwing the camera around." />
            <Toggle10 label="Reduce flashing" value={settings.reduceFlash} onChange={(v) => set({ reduceFlash: v })}
              sub="Lightning stops strobing and the police siren vignette holds steady instead of alternating." />
            <Toggle10 label="Toggle sprint" value={settings.toggleSprint} onChange={(v) => set({ toggleSprint: v })}
              sub="Tap run once instead of holding it down." />
            <Toggle10 label="Camera follows the car" value={settings.autoCamera} onChange={(v) => set({ autoCamera: v })}
              sub="Turn it off if a camera that moves on its own makes you queasy." />
          </Card10>
          <Card10>
            <H10 color="#ff9ec4">Kusoma na kusikiliza</H10>
            <div className="mb-1.5 text-[13px] font-black text-white">Subtitle size</div>
            <Seg10 label="Subtitle size" value={settings.subtitleSize}
              options={[{ v: "s", label: "Ndogo" }, { v: "m", label: "Kawaida" }, { v: "l", label: "Kubwa" }]}
              onChange={(v) => set({ subtitleSize: v })} />
            <div className="mt-3 mb-1.5 text-[13px] font-black text-white">Aim assist</div>
            <Seg10 label="Aim assist" value={settings.aimAssist}
              options={[{ v: "off", label: "Off" }, { v: "normal", label: "Kawaida" }, { v: "strong", label: "Nguvu" }]}
              onChange={(v) => set({ aimAssist: v })} />
            <p className="mt-3 text-[11.5px] font-semibold leading-snug text-white/65">
              Nothing in Bongo City is timed by a cutscene you can't skip, the tutorial can be left at any step,
              and Mpole difficulty exists so the story never has to be earned twice. The epilogue has no timers at all.
            </p>
          </Card10>
        </div>
      )}

      {tab === "vitufe" && (
        <div className="space-y-3">
          <p className="text-[12.5px] font-semibold leading-snug text-white/75">
            Tap a binding, then press the key you want. The translation happens at the one door every key comes
            through, so swimming, heists, the helicopter and the market all honour it. Arrow keys always keep
            working, and a key can only do one job — whoever held it before takes yours.
          </p>
          {binding && (
            <div className="rounded-xl border border-[#fcd116] bg-[#fcd116]/12 p-3 text-center text-[13px] font-black text-[#fcd116]"
              style={{ animation: "bc-pulse .9s ease-in-out infinite" }}>
              Bonyeza kitufe chochote… <span className="text-white/70">(Esc to cancel)</span>
            </div>
          )}
          <div className="grid gap-1.5 sm:grid-cols-2">
            {KEY_ACTIONS10.map((a) => {
              const bound = settings.keyMap[a.id] ?? a.id;
              const changed = bound !== a.id;
              return (
                <button key={a.id} type="button" onClick={() => setBinding(binding === a.id ? "" : a.id)}
                  aria-label={`Remap ${a.label}, currently ${keyName10(bound)}`}
                  className={`bc-btn flex items-center gap-3 rounded-xl border p-3 text-left ${binding === a.id ? "border-[#fcd116] bg-[#fcd116]/15" : "border-white/14 bg-white/[0.045]"}`}>
                  <span className={`flex h-10 min-w-[52px] shrink-0 items-center justify-center rounded-lg border-b-4 px-2 text-[13px] font-black ${changed ? "border-[#a8840a] bg-[#fcd116] text-black" : "border-black/60 bg-white/90 text-black"}`}>
                    {keyName10(bound)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-black leading-tight text-white">{a.sw} · {a.label}</span>
                    <span className="block text-[10.5px] font-semibold leading-snug text-white/55">
                      {a.note}{changed ? ` · was ${keyName10(a.id)}` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Btn10 onClick={() => set({ keyMap: {} })} disabled={!Object.keys(settings.keyMap).length}>
              ↺ Rudisha vitufe vya kawaida
            </Btn10>
            <span className="text-[11px] font-semibold text-white/55">
              Tab cycles weapons and 1–9 picks one directly. On a phone, every one of these has a button.
            </span>
          </div>
        </div>
      )}
    </Screen10>
  );
}

// ---------------- help book ----------------
export function Help10({ onBack, onTutorial, settings }: {
  onBack: () => void; onTutorial?: () => void; settings: Settings;
}) {
  const [cat, setCat] = useState("zote");
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return HELP10.filter((r) => (cat === "zote" || r.cat === cat)
      && (!needle || `${r.k} ${r.v}`.toLowerCase().includes(needle)));
  }, [cat, q]);
  return (
    <Screen10 title="Msaada · How to play" sub={`Mifumo ${HELP10.length} · tafuta au chagua sehemu`} onBack={onBack} accent="#5c3a08"
      right={onTutorial ? <Btn10 tone="gold" onClick={onTutorial} label="Start the tutorial">🎓 Mafunzo</Btn10> : undefined}>
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-white/18 bg-black/45 px-3.5">
        <span aria-hidden className="text-[15px]">🔎</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tafuta — ferry, haggle, parachute, polisi…"
          aria-label="Search the help book"
          className="min-w-0 flex-1 bg-transparent py-3 text-[13.5px] font-bold text-white outline-none placeholder:text-white/40" />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search"
            className="bc-btn shrink-0 rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-black text-white">✕</button>
        )}
      </div>
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Help sections">
        {HELP_CATS10.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}
            className={`bc-btn shrink-0 rounded-full px-3.5 py-2 text-[11px] font-black uppercase tracking-wider ${cat === c.id ? "bg-[#fcd116] text-black" : "bg-white/10 text-white/85"}`}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>
      {onTutorial && (
        <button type="button" onClick={onTutorial}
          className="bc-btn mb-4 flex w-full items-center gap-3.5 rounded-xl border border-[#fcd116]/70 bg-[#1a1608]/90 p-4 text-left">
          <span className="text-[26px] leading-none">🎓</span>
          <span className="min-w-0">
            <span className="block text-[14px] font-black uppercase italic text-white">Mafunzo · the first day, taught by doing it</span>
            <span className="block text-[11.5px] font-semibold leading-snug text-white/70">
              Eight short steps the game watches you complete — walk, look, drive, map, phone, a door, the gold
              letter. Pays TZS 50,000 the first time, and you can leave at any step.
            </span>
          </span>
        </button>
      )}
      {!rows.length && (
        <Card10><p className="text-[13px] font-semibold text-white/75">
          Hakuna kilichopatikana kwa “{q}”. Try a Swahili word from the street — <b>feri</b>, <b>mwavuli</b>, <b>bembeleza</b> — or clear the search.
        </p></Card10>
      )}
      <div className="grid gap-1.5 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={`${r.cat}-${r.k}`} className="rounded-xl border border-white/12 bg-white/[0.04] p-3.5">
            <div className="text-[12.5px] font-black uppercase tracking-wide text-[#fcd116]">{r.k}</div>
            <p className="mt-1 text-[12.5px] font-semibold leading-snug text-white/88">{r.v}</p>
          </div>
        ))}
      </div>
      <Card10 className="mt-4">
        <H10 color="#38b6d8">⌨️ Vitufe vyako sasa · your keys right now</H10>
        <div className="flex flex-wrap gap-1.5">
          {KEY_ACTIONS10.map((a) => (
            <span key={a.id} className="flex items-center gap-1.5 rounded-lg bg-black/40 py-1 pl-1 pr-2.5 text-[10.5px] font-bold text-white/75">
              <b className={`rounded px-1.5 py-0.5 text-[10.5px] font-black ${(settings.keyMap[a.id] ?? a.id) !== a.id ? "bg-[#fcd116] text-black" : "bg-white/90 text-black"}`}>
                {keyName10(settings.keyMap[a.id] ?? a.id)}
              </b>{a.sw}
            </span>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] font-semibold text-white/55">Remap any of them in Settings → Vitufe. Gold means you changed it.</p>
      </Card10>
    </Screen10>
  );
}

// ---------------- trophies ----------------
export function Trophies10({ hud, onBack }: { hud: Hud; onBack: () => void }) {
  const [filter, setFilter] = useState("zote");
  const earned = trophiesEarned10(hud);
  const pts = earned.reduce((a, t) => a + TIER10[t.tier].pts, 0);
  const totalPts = TROPHIES10.reduce((a, t) => a + TIER10[t.tier].pts, 0);
  const level = Math.min(20, 1 + Math.floor(pts / 220));
  const list = TROPHIES10.filter((t) => filter === "zote" || (filter === "zilizopatikana" ? t.got(hud) >= t.of : t.tier === filter));
  return (
    <Screen10 title="Tuzo · Trophies" sub={`${earned.length}/${TROPHIES10.length} · kiwango ${level} · pointi ${pts}/${totalPts}`}
      onBack={onBack} accent="#4a3a08">
      <div className="mb-4 rounded-xl border border-[#fcd116]/55 bg-[#1a1608]/90 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#fcd116] bg-black/50">
            <span className="text-[22px] font-black leading-none text-[#fcd116]">{level}</span>
            <span className="text-[8px] font-black uppercase tracking-widest text-white/60">kiwango</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-black uppercase italic text-white">
              {earned.length === TROPHIES10.length ? "Kabati limejaa kabisa" : hud.s4.repTitle}
            </div>
            <div className="mt-1.5 h-[9px] overflow-hidden rounded-full bg-white/15">
              <div className="h-full bg-gradient-to-r from-[#d08a4e] via-[#fcd116] to-[#8a7bff] transition-[width] duration-500"
                style={{ width: `${(pts / totalPts) * 100}%` }} />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-3.5 text-[10.5px] font-black uppercase tracking-wider">
              {(Object.keys(TIER10) as Trophy10["tier"][]).map((tier) => (
                <span key={tier} style={{ color: TIER10[tier].color }}>
                  ● {TIER10[tier].label} {earned.filter((t) => t.tier === tier).length}/{TROPHIES10.filter((t) => t.tier === tier).length}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-3 text-[11.5px] font-semibold leading-snug text-white/65">
          Every trophy reads straight from your save, so the nine stages before 1.0 count in full — the game kept
          the receipts. Nothing here needs a difficulty, a timer, or a second playthrough.
        </p>
      </div>
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Trophy filter">
        {[["zote", "Zote"], ["zilizopatikana", "Zilizopatikana"], ["shaba", "Shaba"], ["fedha", "Fedha"], ["dhahabu", "Dhahabu"], ["tanzanite", "Tanzanite"]].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id as string)}
            className={`bc-btn shrink-0 rounded-full px-3.5 py-2 text-[11px] font-black uppercase tracking-wider ${filter === id ? "bg-[#fcd116] text-black" : "bg-white/10 text-white/85"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {list.map((t) => {
          const v = t.got(hud), done = v >= t.of, tier = TIER10[t.tier];
          return (
            <div key={t.id} className={`flex gap-3 rounded-xl border p-3.5 ${done ? "bg-white/[0.07]" : "bg-black/30"}`}
              style={{ borderColor: done ? `${tier.color}99` : "rgba(255,255,255,0.12)" }}>
              <div className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full text-[24px] ${done ? "" : "opacity-35 grayscale"}`}
                style={{ background: done ? `radial-gradient(circle at 35% 30%, ${tier.color}55, rgba(0,0,0,.55))` : "rgba(255,255,255,.06)", border: `2px solid ${done ? tier.color : "rgba(255,255,255,.18)"}` }}>
                {t.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[13px] font-black leading-tight ${done ? "text-white" : "text-white/70"}`}>{t.name}</span>
                  <span className="shrink-0 text-[9px] font-black uppercase tracking-widest" style={{ color: tier.color }}>
                    {done ? "✓ " : ""}{tier.label}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-white/65">{t.sub}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-white/12">
                    <div className="h-full transition-[width] duration-500"
                      style={{ width: `${Math.min(100, (v / t.of) * 100)}%`, background: tier.color }} />
                  </div>
                  <span className="shrink-0 text-[10px] font-black tabular-nums text-white/70">
                    {fmtGot(t, v)} / {t.unit === "tzs" ? tzs10(t.of) : `${t.of}${t.unit === "%" ? "%" : t.unit === "km" ? " km" : ""}`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Screen10>
  );
}

// ---------------- the honest 100% ----------------
export function Completion10({ hud, onBack, onEpilogue, onTrophies }: {
  hud: Hud; onBack: () => void; onEpilogue: () => void; onTrophies: () => void;
}) {
  const s = hud.s10;
  const done = s.cats.filter((c) => c.pct >= 1).length;
  const hours = s.playSeconds / 3600;
  const next = [...s.cats].filter((c) => c.pct < 1).sort((a, b) => b.weight * (1 - b.pct) - a.weight * (1 - a.pct))[0];
  return (
    <Screen10 title="Kukamilika · 100%" sub={`${s.completion}% · sehemu ${done}/${s.cats.length} zimekamilika`} onBack={onBack} accent="#14532d">
      <div className="mb-4 overflow-hidden rounded-2xl border border-[#fcd116]/55 bg-[#0d1a12]/95 p-5">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
          <div className="font-display text-[58px] italic leading-none text-white">
            {s.completion}<span className="text-[26px] text-[#fcd116]">%</span>
          </div>
          <div className="min-w-0 flex-1 pb-1">
            <div className="text-[13px] font-black uppercase tracking-wide text-white">
              {s.completion >= 100 ? "BONGO CITY IMEKAMILIKA 🏆"
                : s.completion >= 75 ? "Karibu kabisa — the country is nearly all yours"
                : s.completion >= 45 ? "Nusu ya barabara — halfway down the road"
                : s.completion >= 15 ? "Mji unakujua sasa" : "Mwanzo wa hadithi"}
            </div>
            <div className="mt-1 text-[11.5px] font-bold text-white/65">
              {hours >= 1 ? `${hours.toFixed(1)} saa` : `${Math.round(s.playSeconds / 60)} dakika`} umeishi hapa ·
              {" "}{hud.distanceKm.toFixed(1)} km · thamani {tzs10(hud.s9.netWorth)}
            </div>
          </div>
        </div>
        <div className="mt-4 flex h-[14px] overflow-hidden rounded-full bg-white/12" role="meter"
          aria-label={`Completion ${s.completion} percent`} aria-valuenow={s.completion} aria-valuemin={0} aria-valuemax={100}>
          {s.cats.map((c, i) => (
            <div key={c.id} title={`${c.label} ${c.got}/${c.of}`}
              style={{
                width: `${c.pct * c.weight}%`,
                background: ["#1eb53a", "#fcd116", "#00a3dd", "#ff8a5e", "#8a7bff", "#2ee6c8"][i % 6],
              }} />
          ))}
        </div>
        <p className="mt-2.5 text-[11px] font-semibold leading-snug text-white/60">
          The bar is the categories themselves, each as wide as its weight. The weights sum to exactly 100 and
          every count comes from your save — no hidden categories, no rounding you into a victory.
        </p>
        {next && (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-xl bg-black/40 p-3">
            <span className="text-[20px]">{next.icon}</span>
            <span className="min-w-0 flex-1 text-[12px] font-bold leading-snug text-white/85">
              <b className="text-[#fcd116]">Hatua inayofuata:</b> {next.label} — {next.got}/{next.of}, worth another{" "}
              {Math.round((1 - next.pct) * next.weight * 10) / 10}% on its own.
            </span>
            {s.epilogueOpen && <Btn10 tone="gold" onClick={onEpilogue}>🌅 Siku za Uhuru</Btn10>}
            <Btn10 onClick={onTrophies}>🏆 Tuzo</Btn10>
          </div>
        )}
      </div>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {s.cats.map((c) => (
          <div key={c.id} className={`rounded-xl border p-3.5 ${c.pct >= 1 ? "border-[#1eb53a]/70 bg-[#0a1f12]/85" : "border-white/12 bg-white/[0.04]"}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[13px] font-black leading-tight text-white">{c.icon} {c.label}</span>
              <span className={`shrink-0 text-[12px] font-black tabular-nums ${c.pct >= 1 ? "text-[#7be495]" : "text-[#fcd116]"}`}>
                {c.pct >= 1 ? "✓ " : ""}{c.got}/{c.of}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-semibold leading-snug text-white/60">{c.detail}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/12">
                <div className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${c.pct * 100}%`, background: c.pct >= 1 ? "#1eb53a" : "linear-gradient(90deg,#1eb53a,#fcd116)" }} />
              </div>
              <span className="shrink-0 text-[9.5px] font-black uppercase tracking-wider text-white/50">
                {Math.round(c.pct * c.weight * 10) / 10} / {c.weight}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </Screen10>
  );
}

// ---------------- Siku za Uhuru ----------------
export function Epilogue10UI({ hud, game, onBack, onStarted }: {
  hud: Hud; game: G; onBack: () => void; onStarted: () => void;
}) {
  const [msg, setMsg] = useState("");
  const s = hud.s10;
  const ending = hud.s9.ending === "coop" ? "🤝 Uaminifu wa Barabara — the road belongs to everyone, and they wave when you pass"
    : hud.s9.ending === "empire" ? "👑 Kariakoo Inashika Funguo — your people, your prices, your peace to keep"
    : hud.s9.ending === "sell" ? "💼 Uliuza Barabara — rich, free, and building a life nobody can invoice"
    : "";
  if (!s.epilogueOpen) {
    return (
      <Screen10 title="Siku za Uhuru · Epilogue" sub="Zinaanza baada ya hadithi" onBack={onBack} accent="#5c3a08">
        <Card10 className="text-center">
          <div className="text-[42px] leading-none">🌅</div>
          <h3 className="mt-3 text-[17px] font-black uppercase italic text-white">Bado kuna barabara</h3>
          <p className="mx-auto mt-2 max-w-[480px] text-[13px] font-semibold leading-relaxed text-white/80">
            Twelve epilogue days wait on the other side of Chapter 6 — market day with Neema, Zawadi's honour lap,
            a ranger's round in Mikumi, family day on Bongoyo, and the whole Barabara Kuu once more, purely
            because you can. No timers, nobody chasing you.
          </p>
          <div className="mx-auto mt-4 max-w-[420px]">
            <div className="flex justify-between text-[10.5px] font-black uppercase tracking-widest text-white/65">
              <span>Hadithi</span><span>{hud.s4.done.length}/{MISSIONS.length}</span>
            </div>
            <div className="mt-1 h-[9px] overflow-hidden rounded-full bg-white/14">
              <div className="h-full bg-gradient-to-r from-[#1eb53a] via-[#fcd116] to-[#ff8a5e]"
                style={{ width: `${(hud.s4.done.length / MISSIONS.length) * 100}%` }} />
            </div>
            <p className="mt-2.5 text-[11.5px] font-semibold text-white/60">
              Follow the gold letter. Bismarck Rock isn't going anywhere.
            </p>
          </div>
        </Card10>
        <div className="mt-3 grid gap-1.5 opacity-45 sm:grid-cols-2">
          {EPILOGUE10.slice(0, 6).map((e) => (
            <div key={e.id} className="rounded-xl border border-white/10 bg-black/30 p-3.5">
              <div className="text-[13px] font-black text-white/80">{e.icon} {e.title} 🔒</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-white/45">{e.sub}</div>
            </div>
          ))}
        </div>
      </Screen10>
    );
  }
  return (
    <Screen10 title="Siku za Uhuru · Epilogue" sub={`Siku ${s.epilogue.length}/${EPILOGUE10.length} zimeishiwa · hakuna muda, hakuna anayekufukuza`}
      onBack={onBack} accent="#7a4a08">
      {ending && (
        <div className="mb-4 rounded-xl border border-[#fcd116]/50 bg-[#1a1608]/90 p-4">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Mwisho wako · your ending</div>
          <div className="mt-1 text-[14.5px] font-black leading-snug text-[#f5d76e]">{ending}</div>
          <p className="mt-1.5 text-[11.5px] font-semibold leading-snug text-white/65">
            The story is finished and the country didn't close. These days repeat whenever you want them, they
            pay properly, and whoever the day belonged to will write to you afterwards.
          </p>
        </div>
      )}
      {msg && <p className="mb-3 text-center text-[12.5px] font-extrabold text-[#fcd116]">{msg}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {EPILOGUE10.map((e) => {
          const done = s.epilogue.includes(e.id);
          const locked = (e.needs === "married" && !hud.s9.married)
            || (e.needs === "biz" && !hud.s9.biz.length)
            || (e.needs === "turf" && s.turfOwned < 3);
          return (
            <div key={e.id} className={`flex flex-col rounded-xl border p-4 ${done ? "border-[#1eb53a]/65 bg-[#0a1f12]/80" : "border-white/14 bg-white/[0.045]"}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[24px] leading-none">{e.icon}</span>
                <span className={`rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-widest ${done ? "bg-[#1eb53a] text-black" : locked ? "bg-white/12 text-white/60" : "bg-[#fcd116] text-black"}`}>
                  {done ? "✓ Imeishiwa" : locked ? "🔒" : "Mpya"}
                </span>
              </div>
              <div className="mt-2 text-[14.5px] font-black leading-tight text-white">{e.title}</div>
              <div className="text-[9.5px] font-black uppercase tracking-[0.16em] text-[#f5d76e]">{e.sub}</div>
              <p className="mt-1.5 flex-1 text-[12px] font-semibold leading-snug text-white/78">{e.blurb}</p>
              <div className="mt-2.5 text-[10.5px] font-bold leading-snug text-white/55">
                {e.stops.map((q) => q.name.split(" — ")[0]).join("  →  ")}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Btn10 tone={locked ? "ghost" : "gold"} disabled={locked} label={`Anza ${e.title}`}
                  onClick={() => {
                    const r = game()?.startEpilogue10(e.id);
                    if (r?.ok) onStarted(); else setMsg(r?.msg ?? "");
                  }}>
                  {done ? "↻ Ishi tena" : "▶ Anza siku"}
                </Btn10>
                <span className="text-[11px] font-black text-[#7be495]">{tzs10(e.pay)}</span>
                <span className="text-[10.5px] font-bold text-white/55">{e.stops.length} vituo · hakuna muda</span>
              </div>
              {locked && <p className="mt-2 text-[11px] font-bold text-[#ffb35e]">{e.lockedWhy}</p>}
            </div>
          );
        })}
      </div>
    </Screen10>
  );
}

// ---------------- credits ----------------
export function Credits10({ onBack, hud }: { onBack: () => void; hud: Hud | null }) {
  const [rolling, setRolling] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!rolling) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const el = ref.current?.closest("[data-credits-scroll]") as HTMLElement | null
        ?? ref.current?.parentElement?.parentElement;
      if (el) el.scrollTop += (now - last) * 0.028;
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const t = setTimeout(() => { raf = requestAnimationFrame(tick); }, 900);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); };
  }, [rolling]);
  return (
    <Screen10 title="Sifa · Credits" sub={VERSION10} onBack={onBack} accent="#111418"
      right={<Btn10 onClick={() => setRolling((v) => !v)}>{rolling ? "⏸ Simamisha" : "▶ Endelea"}</Btn10>}>
      <div ref={ref} className="pb-[46dvh] pt-[6dvh] text-center" onPointerDown={() => setRolling(false)}>
        <div className="font-display text-[clamp(34px,7vw,64px)] italic leading-none bc-logo-text">BONGO CITY</div>
        <div className="mx-auto mt-3 flex h-[5px] w-32 overflow-hidden rounded-full">
          <span className="flex-1 bg-[#1eb53a]" /><span className="w-[3px] bg-[#fcd116]" />
          <span className="flex-1 bg-[#111418]" /><span className="w-[3px] bg-[#fcd116]" />
          <span className="flex-1 bg-[#00a3dd]" />
        </div>
        <p className="mt-3 text-[11px] font-black uppercase tracking-[0.34em] text-white/70">Tanzania · 1.0</p>
        {hud && (
          <p className="mx-auto mt-5 max-w-[460px] text-[12.5px] font-bold leading-relaxed text-[#f5d76e]">
            Baraka Mrema: {hud.s4.done.length}/{MISSIONS.length} missions, {hud.s10.completion}% of a country,
            {" "}{hud.distanceKm.toFixed(1)} km{hud.s9.married ? ", and Neema waiting at home" : ""}.
          </p>
        )}
        {CREDITS10.map((section) => (
          <div key={section.h} className="mt-14">
            <h3 className="text-[11px] font-black uppercase tracking-[0.34em] text-[#fcd116]">{section.h}</h3>
            <div className="mt-5 space-y-5">
              {section.rows.map(([k, v]) => (
                <div key={k}>
                  <div className="text-[15px] font-black uppercase italic tracking-wide text-white">{k}</div>
                  <p className="mx-auto mt-1 max-w-[520px] text-[12.5px] font-semibold leading-relaxed text-white/70">{v}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-20 text-[30px]">🌅</div>
        <p className="mt-3 font-display text-[20px] italic text-white">KARIBU NYUMBANI, BARAKA</p>
        <p className="mt-2 text-[11px] font-black uppercase tracking-[0.28em] text-white/55">{VERSION10} · Kariakoo hadi Mwanza</p>
      </div>
    </Screen10>
  );
}

// ---------------- save slots ----------------
export interface SlotInfo10 {
  slot: number; empty: boolean; damaged: boolean; hasBackup: boolean;
  updatedAt: string | null; missions: number; cash: number; bank: number;
  distanceKm: number; married: boolean; engaged: boolean; ending: boolean;
  homes: number; biz: number; regions: number; playSeconds: number;
  timeOfDay: number; x: number; z: number;
}
export function SaveSlots10({ slots, active, inGame, busy, msg, onBack, onLoad, onSaveHere, onNew, onDelete, onExport, onImport, onRestore }: {
  slots: SlotInfo10[]; active: number; inGame: boolean; busy: boolean; msg: string;
  onBack: () => void; onLoad: (n: number) => void; onSaveHere: (n: number) => void;
  onNew: (n: number) => void; onDelete: (n: number) => void; onExport: (n: number) => void;
  onImport: (n: number, file: File) => void; onRestore: (n: number) => void;
}) {
  const [confirm, setConfirm] = useState<{ slot: number; what: "delete" | "new" | "restore" } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [importSlot, setImportSlot] = useState(1);
  const when = (iso: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };
  const chapter = (m: number) => m >= MISSIONS.length ? "Hadithi imeisha 🌅"
    : `Sura ${Math.min(6, m < 10 ? 1 : 2 + Math.floor((m - 10) / 9))} · misheni ${m}/${MISSIONS.length}`;
  return (
    <Screen10 title="Hifadhi · Save slots" sub="Nafasi tatu · kila moja ina nakala yake ya ziada" onBack={onBack} accent="#0c3a4a">
      <p className="mb-4 text-[12.5px] font-semibold leading-snug text-white/78">
        Autosave keeps writing to the slot you're playing. A manual save, an import or a delete first copies the
        old game into that slot's backup, and restoring swaps the two — so no version of Baraka is ever thrown
        away. Export gives you the whole save as a file you can keep anywhere.
      </p>
      {msg && <p className="mb-3 rounded-xl border border-[#38b6d8]/60 bg-[#0c3a4a]/70 p-3 text-center text-[12.5px] font-extrabold text-white">{msg}</p>}
      <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" aria-label="Choose a Bongo City save file"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(importSlot, f); e.target.value = ""; }} />
      <div className="space-y-2.5">
        {slots.map((s) => (
          <div key={s.slot} className={`rounded-2xl border p-4 ${s.slot === active && inGame ? "border-[#fcd116] bg-[#1a1608]/90" : "border-white/15 bg-white/[0.045]"}`}>
            <div className="flex flex-wrap items-center gap-3">
              <div className={`flex h-[56px] w-[56px] shrink-0 flex-col items-center justify-center rounded-xl ${s.empty ? "bg-white/8" : "bg-gradient-to-br from-[#1eb53a] via-[#111418] to-[#00a3dd]"}`}>
                <span className="font-display text-[22px] italic leading-none text-white">{s.slot}</span>
                <span className="text-[7.5px] font-black uppercase tracking-widest text-white/75">nafasi</span>
              </div>
              <div className="min-w-[180px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-black uppercase italic text-white">
                    {s.damaged ? "Nakala imeharibika" : s.empty ? "Nafasi tupu" : s.ending ? "Baraka Mrema, uhuru" : "Baraka Mrema"}
                  </span>
                  {s.slot === active && inGame && (
                    <span className="rounded-full bg-[#fcd116] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-black">Unacheza hii</span>
                  )}
                  {s.hasBackup && <span className="rounded-full bg-[#0c3a4a] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-[#7fd8f0]">🛡️ nakala ya ziada</span>}
                </div>
                {s.empty && !s.damaged ? (
                  <p className="mt-1 text-[12px] font-semibold text-white/65">A fresh Baraka could start here — TZS 25,000, Deo's bajaj, and the whole road again.</p>
                ) : s.damaged ? (
                  <p className="mt-1 text-[12px] font-bold text-[#ffb35e]">
                    This copy won't parse{s.hasBackup ? ", but its backup is intact — restore it and you'll lose at most the last session." : " and there's no backup yet. Import an export if you have one."}
                  </p>
                ) : (
                  <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] font-bold text-white/72">
                    <span className="text-[#f5d76e]">{chapter(s.missions)}</span>
                    <span>💵 {tzs10(s.cash + s.bank)}</span>
                    <span>🗺️ mikoa {s.regions}/9</span>
                    {s.homes > 0 && <span>🏠 {s.homes}</span>}
                    {s.biz > 0 && <span>🏪 {s.biz}</span>}
                    {s.married ? <span>💒 Neema</span> : s.engaged ? <span>💍 Neema</span> : null}
                    <span>🛣️ {s.distanceKm.toFixed(1)} km</span>
                    {s.playSeconds > 60 && <span>⏱️ {s.playSeconds >= 3600 ? `${(s.playSeconds / 3600).toFixed(1)} saa` : `${Math.round(s.playSeconds / 60)} dak`}</span>}
                    <span className="text-white/50">imehifadhiwa {when(s.updatedAt)}</span>
                  </div>
                )}
              </div>
            </div>
            {confirm?.slot === s.slot ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#c2202e]/70 bg-[#2a0a0e]/85 p-3">
                <span className="min-w-[160px] flex-1 text-[12px] font-bold leading-snug text-white/90">
                  {confirm.what === "delete" ? `Futa nafasi ${s.slot}? Mchezo wake unahamia kwenye nakala ya ziada kwanza — unaweza kuurudisha.`
                    : confirm.what === "new" ? `Anza upya kwenye nafasi ${s.slot}? Baraka wa sasa anahifadhiwa kwenye nakala ya ziada.`
                    : "Rudisha nakala ya ziada? Toleo lililopo litakuwa nakala mpya, kwa hiyo hakuna kinachopotea."}
                </span>
                <Btn10 tone="red" disabled={busy} onClick={() => {
                  const w = confirm.what; setConfirm(null);
                  if (w === "delete") onDelete(s.slot); else if (w === "new") onNew(s.slot); else onRestore(s.slot);
                }}>Ndiyo, endelea</Btn10>
                <Btn10 onClick={() => setConfirm(null)}>Hapana</Btn10>
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {!s.empty && !s.damaged && !(inGame && s.slot === active) && (
                  <Btn10 tone="gold" disabled={busy} onClick={() => onLoad(s.slot)} label={`Cheza nafasi ${s.slot}`}>▶ Cheza</Btn10>
                )}
                {inGame && <Btn10 tone="green" disabled={busy} onClick={() => onSaveHere(s.slot)} label={`Hifadhi kwenye nafasi ${s.slot}`}>
                  💾 Hifadhi hapa{s.slot !== active ? " (nakala)" : ""}
                </Btn10>}
                {(s.empty || !inGame || s.slot !== active) && (
                  <Btn10 disabled={busy} onClick={() => (s.empty ? onNew(s.slot) : setConfirm({ slot: s.slot, what: "new" }))}>
                    ✦ Mchezo mpya
                  </Btn10>
                )}
                {!s.empty && !s.damaged && <Btn10 tone="sky" disabled={busy} onClick={() => onExport(s.slot)}>⬇️ Toa faili</Btn10>}
                <Btn10 disabled={busy} onClick={() => { setImportSlot(s.slot); fileRef.current?.click(); }}>⬆️ Ingiza</Btn10>
                {s.hasBackup && (
                  <Btn10 disabled={busy} onClick={() => setConfirm({ slot: s.slot, what: "restore" })}>🛡️ Rudisha nakala</Btn10>
                )}
                {!s.empty && !(inGame && s.slot === active) && (
                  <Btn10 tone="red" disabled={busy} onClick={() => setConfirm({ slot: s.slot, what: "delete" })}>Futa</Btn10>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {!slots.length && <Card10><p className="text-[13px] font-bold text-white/75">Inasoma nafasi…</p></Card10>}
    </Screen10>
  );
}

// ---------------- FPS meter ----------------
export function FpsMeter10({ hud, quality }: { hud: Hud; quality: Quality }) {
  const s = hud.s10;
  const tone = s.fps >= 50 ? "#7be495" : s.fps >= 30 ? "#f5d76e" : "#ff8a7a";
  return (
    <div className="pointer-events-none absolute left-2 top-2 z-20 rounded-lg border border-white/20 bg-black/62 px-2.5 py-1.5 font-mono text-[10px] font-bold leading-tight text-white/85 backdrop-blur-sm">
      <span className="text-[15px] font-black tabular-nums" style={{ color: tone }}>{s.fps}</span>
      <span className="text-white/55"> fps · </span>{s.frameMs}ms
      <div className="tabular-nums text-white/65">
        {QUALITY10[quality].label} · {Math.round(s.renderScale * 100)}% · {s.drawCalls} calls · {s.triangles}k tri
      </div>
    </div>
  );
}

// ---------------- tutorial ----------------
export interface TutorialSignals10 { cam: boolean; map: boolean; phone: boolean }
const TUTORIAL10 = [
  { id: "tembea", icon: "👣", sw: "Tembea kidogo", en: "Walk with the left stick — or WASD. Kariakoo rewards people who look around." },
  { id: "kamera", icon: "👀", sw: "Zungusha kamera", en: "Drag anywhere on the city to look. Deo's bajaj is around here somewhere." },
  { id: "gari", icon: "🚪", sw: "Ingia kwenye chombo", en: "Walk up to a bajaj, boda or car and tap the door button (E)." },
  { id: "endesha", icon: "🛺", sw: "Endesha", en: "Get it moving properly — gas on the right, handbrake to drift. Mind the traders." },
  { id: "ramani", icon: "🗺️", sw: "Fungua ramani", en: "Tap the minimap. Every district is named, and you can set a GPS waypoint anywhere." },
  { id: "simu", icon: "📱", sw: "Fungua simu", en: "Contacts, jobs, M-Pesa, the bank, the weather. Your whole life lives in there." },
  { id: "mlango", icon: "🏠", sw: "Ingia ndani", en: "Every door in this country opens — houses, towers with lifts, the market, the bank." },
  { id: "hadithi", icon: "📖", sw: "Fuata herufi ya dhahabu", en: "The gold letter on the map is the story. Go and start Chapter 1, or take a job on the phone." },
];
export function Tutorial10({ hud, signals, onDone, onExit }: {
  hud: Hud; signals: TutorialSignals10; onDone: () => void; onExit: () => void;
}) {
  const [step, setStep] = useState(0);
  const base = useRef<{ dist: number; visited: number } | null>(null);
  if (!base.current) base.current = { dist: hud.distanceKm, visited: hud.visited };
  const [driveBase, setDriveBase] = useState(0);

  useEffect(() => {
    if (step >= TUTORIAL10.length) { onDone(); return; }
    const b = base.current!;
    const done =
      step === 0 ? hud.distanceKm > b.dist + 0.015
      : step === 1 ? signals.cam
      : step === 2 ? hud.driving || !!hud.s7.craft
      : step === 3 ? hud.speedKmh >= 28 || (driveBase > 0 && hud.distanceKm > driveBase + 0.08)
      : step === 4 ? signals.map
      : step === 5 ? signals.phone
      : step === 6 ? hud.indoors || hud.visited > b.visited
      : !!hud.s4.objective || hud.s4.done.length > 0;
    if (done) {
      if (step === 2) setDriveBase(hud.distanceKm);
      setStep((v) => v + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud, signals, step]);

  const t = TUTORIAL10[Math.min(step, TUTORIAL10.length - 1)] ?? TUTORIAL10[0]!;
  // A hint shouldn't sit on the city. It reads, then folds to a chip.
  const [open, setOpen] = useState(true);
  useEffect(() => {
    setOpen(true);
    const q = setTimeout(() => setOpen(false), 7000);
    return () => clearTimeout(q);
  }, [step]);
  useEffect(() => {
    if (!open) return;
    const q = setTimeout(() => setOpen(false), 7000);
    return () => clearTimeout(q);
  }, [open]);
  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`Mafunzo: ${t.sw}. Gusa kusoma`}
      className="bc-btn absolute left-1/2 top-2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#fcd116]/80 bg-[#12100a]/90 py-1.5 pl-2 pr-3.5 shadow-xl">
      <span aria-hidden>{t.icon}</span>
      <span className="text-[11px] font-black uppercase tracking-wide text-white">{t.sw}</span>
      <span className="text-[9px] font-black text-[#f5d76e]">{Math.min(step + 1, TUTORIAL10.length)}/{TUTORIAL10.length}</span>
    </button>
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-2 z-20 w-[min(440px,92vw)] -translate-x-1/2" style={{ animation: "bc-fadein .3s ease both" }}>
      <div className="pointer-events-auto rounded-2xl border border-[#fcd116]/70 bg-[#12100a]/92 p-3.5 shadow-[0_14px_44px_rgba(0,0,0,.6)] backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#fcd116] bg-black/50 text-[20px]">{t.icon}</span>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-black uppercase tracking-[0.22em] text-[#f5d76e]">
              Mafunzo · hatua {Math.min(step + 1, TUTORIAL10.length)}/{TUTORIAL10.length}
            </div>
            <div className="text-[14.5px] font-black uppercase italic leading-tight text-white">{t.sw}</div>
          </div>
          <button type="button" onClick={onExit} aria-label="Ondoka kwenye mafunzo — leave the tutorial"
            className="bc-btn shrink-0 rounded-full bg-white/12 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-white/85">✕</button>
        </div>
        <p className="mt-1.5 text-[12px] font-semibold leading-snug text-white/82">{t.en}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <div className="flex flex-1 gap-1">
            {TUTORIAL10.map((x, i) => (
              <span key={x.id} className="h-[5px] flex-1 rounded-full"
                style={{ background: i < step ? "#1eb53a" : i === step ? "#fcd116" : "rgba(255,255,255,.18)" }} />
            ))}
          </div>
          <button type="button" onClick={() => setStep((v) => v + 1)}
            className="bc-btn shrink-0 rounded-full bg-white/12 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white">
            Ruka hatua ›
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- photo mode ----------------
export interface PhotoState10 {
  yaw: number; pitch: number; dist: number; fov: number; pose: string;
  time: number; hidePlayer: boolean; look: number; roll: number; clock: number;
}
const POSES10 = [
  ["none", "🧍 Kama ulivyo"], ["shujaa", "😎 Shujaa"], ["amani", "✌️ Amani"],
  ["cheza", "🕺 Cheza"], ["nguvu", "💪 Nguvu"], ["salamu", "👋 Salamu"],
  ["onyesha", "👉 Onyesha"], ["kaa", "🪑 Kaa"], ["simu", "📱 Simu"], ["tembea", "🚶 Tembea"],
] as const;
const FILTERS10: { id: string; label: string; css: string }[] = [
  { id: "none", label: "Kawaida", css: "none" },
  { id: "machweo", label: "Machweo 🌅", css: "sepia(.28) saturate(1.35) hue-rotate(-12deg) brightness(1.05) contrast(1.08)" },
  { id: "pwani", label: "Pwani 🌊", css: "saturate(1.25) hue-rotate(10deg) brightness(1.06) contrast(1.05)" },
  { id: "kitenge", label: "Kitenge 🎨", css: "saturate(1.75) contrast(1.14) brightness(1.03)" },
  { id: "filamu", label: "Filamu 🎬", css: "contrast(1.22) saturate(.86) brightness(.98)" },
  { id: "zamani", label: "Zamani 📜", css: "sepia(.72) contrast(1.05) brightness(1.02) saturate(.8)" },
  { id: "usiku", label: "Usiku 🌙", css: "brightness(.86) saturate(1.15) hue-rotate(16deg) contrast(1.12)" },
  { id: "nyeusi", label: "Nyeusi na Nyeupe", css: "grayscale(1) contrast(1.18)" },
];
const FRAMES10 = [["none", "Bila sura"], ["cinema", "🎬 Sinema"], ["postcard", "✉️ Postikadi"], ["bendera", "🇹🇿 Bendera"]] as const;
const clock10 = (t: number) => {
  const h = Math.floor(((t % 24) + 24) % 24), m = Math.floor((t % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(Math.abs(m)).padStart(2, "0")}`;
};

export function PhotoMode10({ initial, hud, game, onClose, onFilter, onCaptured }: {
  initial: PhotoState10; hud: Hud; game: G;
  onClose: () => void; onFilter: (css: string) => void; onCaptured: () => void;
}) {
  const [cam, setCam] = useState(initial);
  const [tab, setTab] = useState<"kamera" | "pose" | "mwanga" | "sura">("kamera");
  const [filter, setFilter] = useState(FILTERS10[0]!);
  const [frame, setFrame] = useState<string>("bendera");
  const [caption, setCaption] = useState(true);
  const [grid, setGrid] = useState(false);
  const [panel, setPanel] = useState(true);
  const [shots, setShots] = useState<string[]>([]);
  const [shot, setShot] = useState("");
  const [note, setNote] = useState("");
  const front = useRef(initial.yaw);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef(0);

  const apply = (patch: Partial<PhotoState10>) => {
    setCam((c) => {
      const next = { ...c, ...patch };
      game()?.setPhoto10({
        yaw: next.yaw, pitch: next.pitch, dist: next.dist, fov: next.fov, pose: next.pose,
        time: next.time, hidePlayer: next.hidePlayer, look: next.look, roll: next.roll,
      });
      return next;
    });
  };
  useEffect(() => () => onFilter("none"), [onFilter]);

  const onDown = (e: RPE) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
    }
  };
  const onMove = (e: RPE) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
      if (pinch.current > 0 && d > 0) {
        apply({ dist: Math.min(34, Math.max(1.6, cam.dist * (pinch.current / d))) });
      }
      pinch.current = d;
      return;
    }
    apply({
      yaw: cam.yaw - (e.clientX - prev.x) * 0.008,
      pitch: Math.min(1.25, Math.max(-0.45, cam.pitch + (e.clientY - prev.y) * 0.006)),
    });
  };
  const onUp = (e: RPE) => { pointers.current.delete(e.pointerId); pinch.current = 0; };

  const place = hud.s10.place || hud.place || "Bongo City";
  const shownTime = cam.time >= 0 ? cam.time : cam.clock;
  const capture = () => {
    const url = game()?.capture10({
      filter: filter.css, frame,
      caption: caption ? place : "",
      sub: caption ? `${clock10(shownTime)} · ${VERSION10}` : "",
    }) ?? "";
    if (!url) { setNote("Picha haikupigwa — jaribu tena"); return; }
    setShots((v) => [url, ...v].slice(0, 12));
    setShot(url);
    setNote("");
    onCaptured();
  };
  const photoName = () =>
    `bongo-city-${place.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${clock10(shownTime).replace(":", "")}.jpg`;
  const download = (url: string) => {
    // App: Documents/BongoCity where the gallery can find it (share
    // sheet if a device refuses). Browser: the usual download.
    void savePhoto(url, photoName(), `${place} · ${VERSION10}`).then((where) => {
      setNote(where === "documents"
        ? "Imehifadhiwa: Documents/BongoCity 📸"
        : "Imehifadhiwa kwenye kifaa chako 📸");
    }).catch(() => setNote("Picha haikuhifadhiwa — jaribu tena"));
  };
  const share = async (url: string) => {
    try {
      // App: the real Android share sheet. Browser: Web Share if it
      // exists, a saved photo if it doesn't.
      if (await sharePhoto(url, photoName(), `${place} · ${VERSION10}`)) {
        setNote("");
      } else {
        download(url);
        setNote("Kifaa hiki hakishiriki faili moja kwa moja — picha imehifadhiwa badala yake");
      }
    } catch { /* the share sheet was dismissed; nothing to fix */ }
  };
  const presets: [string, Partial<PhotoState10>][] = [
    ["🤳 Selfie", { yaw: front.current, pitch: 0.14, dist: 2.4, fov: 58, look: 1.55, roll: 0 }],
    ["😎 Shujaa", { yaw: front.current - 0.5, pitch: -0.14, dist: 5, fov: 46, look: 1.25, roll: 0 }],
    ["🚗 Chombo", { yaw: front.current + 0.8, pitch: 0.12, dist: 11, fov: 42, look: 1, roll: 0 }],
    ["🌆 Mazingira", { pitch: 0.28, dist: 18, fov: 64, look: 1.4, roll: 0 }],
    ["🦅 Juu", { pitch: 1.05, dist: 14, fov: 55, look: 0.8, roll: 0 }],
  ];
  const chip = (on: boolean) =>
    `bc-btn shrink-0 rounded-full px-3 py-2 text-[11px] font-black ${on ? "bg-[#fcd116] text-black" : "bg-white/12 text-white"}`;

  return (
    <div className="bc-photo-ui absolute inset-0 z-40 select-none">
      <div className="absolute inset-0" style={{ touchAction: "none" }}
        role="application" aria-label="Photo camera — drag to orbit, pinch to move closer"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} />
      {grid && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {[33.33, 66.66].map((p) => (
            <span key={`v${p}`} className="absolute top-0 h-full w-px bg-white/45" style={{ left: `${p}%` }} />
          ))}
          {[33.33, 66.66].map((p) => (
            <span key={`h${p}`} className="absolute left-0 h-px w-full bg-white/45" style={{ top: `${p}%` }} />
          ))}
        </div>
      )}
      {/* viewfinder corners */}
      <div className="pointer-events-none absolute inset-3" aria-hidden>
        {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2",
          "bottom-0 left-0 border-b-2 border-l-2", "bottom-0 right-0 border-b-2 border-r-2"].map((c) => (
          <span key={c} className={`absolute h-6 w-6 border-white/70 ${c}`} />
        ))}
      </div>

      <div className="absolute left-3 top-3 flex items-center gap-2">
        <button type="button" onClick={onClose} aria-label="Funga kamera — leave photo mode"
          className="bc-btn rounded-full border border-white/40 bg-black/60 px-3.5 py-2 text-[11px] font-black uppercase tracking-widest text-white backdrop-blur">
          ← Rudi
        </button>
        <span className="rounded-full bg-black/55 px-3 py-2 text-[11px] font-black text-white backdrop-blur">
          📸 {place} · {clock10(shownTime)}{cam.time >= 0 ? " (jua limehamishwa)" : ""}
        </span>
      </div>
      <div className="absolute right-3 top-3 flex gap-1.5">
        <button type="button" aria-pressed={grid} onClick={() => setGrid((v) => !v)} aria-label="Gridi — rule of thirds"
          className={chip(grid)}>▦</button>
        <button type="button" aria-pressed={panel} onClick={() => setPanel((v) => !v)}
          className={chip(panel)}>{panel ? "Ficha" : "Onyesha"}</button>
      </div>

      {/* shutter */}
      <button type="button" onClick={capture} aria-label="Piga picha — take the photo"
        className="bc-btn absolute right-4 top-1/2 flex h-[74px] w-[74px] -translate-y-1/2 items-center justify-center rounded-full border-4 border-white bg-black/35 backdrop-blur-sm">
        <span className="h-[56px] w-[56px] rounded-full bg-white shadow-inner" />
      </button>
      {shots.length > 0 && (
        <button type="button" onClick={() => setShot(shots[0] ?? "")} aria-label={`Albamu — ${shots.length} photos this session`}
          className="bc-btn absolute right-5 top-[calc(50%+58px)] h-12 w-12 overflow-hidden rounded-lg border-2 border-white/80">
          <img src={shots[0]} alt="" className="h-full w-full object-cover" />
        </button>
      )}

      {panel && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/72 to-transparent px-3 pb-safe pt-6 sm:px-5">
          <div className="mx-auto w-[min(820px,100%)]">
            <div className="mb-2 flex gap-1.5" role="tablist" aria-label="Photo controls">
              {([["kamera", "🎥 Kamera"], ["pose", "😎 Pose"], ["mwanga", "🌅 Mwanga"], ["sura", "🖼️ Sura"]] as const).map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                  className={`bc-btn rounded-full px-3.5 py-1.5 text-[10.5px] font-black uppercase tracking-wider ${tab === id ? "bg-[#fcd116] text-black" : "bg-white/12 text-white"}`}>
                  {label}
                </button>
              ))}
              <span className="ml-auto hidden self-center text-[10px] font-bold text-white/55 sm:block">
                Buruta kuzungusha · bana kukaribia
              </span>
            </div>
            <div className="min-h-[86px]">
              {tab === "kamera" && (
                <div>
                  <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
                    {presets.map(([label, patch]) => (
                      <button key={label} type="button" onClick={() => apply(patch)} className={chip(false)}>{label}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-4">
                    <Slider10 label="Umbali" value={cam.dist} min={1.6} max={34} step={0.2}
                      format={(v) => `${v.toFixed(1)}m`} onChange={(v) => apply({ dist: v })} />
                    <Slider10 label="Kukuza · lens" value={cam.fov} min={22} max={85} step={1}
                      format={(v) => `${Math.round(24 + (85 - v) * 2.6)}mm`} onChange={(v) => apply({ fov: v })} />
                    <Slider10 label="Urefu wa macho" value={cam.look} min={-0.5} max={4} step={0.1}
                      format={(v) => `${v.toFixed(1)}m`} onChange={(v) => apply({ look: v })} />
                    <Slider10 label="Mwinamo" value={cam.roll} min={-0.5} max={0.5} step={0.02}
                      format={(v) => `${Math.round((v * 180) / Math.PI)}°`} onChange={(v) => apply({ roll: v })} />
                  </div>
                </div>
              )}
              {tab === "pose" && (
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {POSES10.map(([id, label]) => (
                      <button key={id} type="button" aria-pressed={cam.pose === id}
                        onClick={() => apply({ pose: id, hidePlayer: false })} className={chip(cam.pose === id && !cam.hidePlayer)}>
                        {label}
                      </button>
                    ))}
                    <button type="button" aria-pressed={cam.hidePlayer}
                      onClick={() => apply({ hidePlayer: !cam.hidePlayer })} className={chip(cam.hidePlayer)}>
                      🌆 Mazingira tu
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-white/65">
                    {hud.driving || hud.s7.mode !== "land"
                      ? "Uko ndani ya chombo, kwa hiyo pose zinasubiri — kamera inakizunguka chombo chenyewe."
                      : "Cheza na Salamu zinaendelea kucheza wakati unapanga picha. Mazingira tu humficha Baraka kabisa."}
                  </p>
                </div>
              )}
              {tab === "mwanga" && (
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {([["Sasa", -1], ["🌅 06:40", 6.66], ["☀️ 12:00", 12], ["🌇 17:45", 17.75], ["🌆 18:35", 18.58], ["🌙 21:30", 21.5]] as const).map(([label, t]) => (
                      <button key={label} type="button" aria-pressed={cam.time === t}
                        onClick={() => apply({ time: t })} className={chip(cam.time === t)}>{label}</button>
                    ))}
                    <span className="text-[10.5px] font-bold text-white/60">Saa halisi inarudi ukitoka</span>
                  </div>
                  <Slider10 label="Jua · time of day" value={shownTime} min={0} max={23.9} step={0.1}
                    format={clock10} onChange={(v) => apply({ time: v })} />
                  <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
                    {FILTERS10.map((f) => (
                      <button key={f.id} type="button" aria-pressed={filter.id === f.id}
                        onClick={() => { setFilter(f); onFilter(f.css); }} className={chip(filter.id === f.id)}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {tab === "sura" && (
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {FRAMES10.map(([id, label]) => (
                      <button key={id} type="button" aria-pressed={frame === id}
                        onClick={() => setFrame(id)} className={chip(frame === id)}>{label}</button>
                    ))}
                    <button type="button" aria-pressed={caption} onClick={() => setCaption((v) => !v)} className={chip(caption)}>
                      ✍️ {place} · {clock10(shownTime)}
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] font-semibold leading-snug text-white/65">
                    Picha inatolewa kwa hadi pikseli 2560, hata kama simu ilikuwa ikichora ndogo zaidi. Sura na
                    maandishi vinawekwa kwenye faili yenyewe — si kwenye skrini tu.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {shot && (
        <div className="absolute inset-0 z-10 flex flex-col bg-[#05080c] p-3 sm:p-5" style={{ animation: "bc-fadein .2s ease both" }}>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <img src={shot} alt={`${place} — ${VERSION10} photo`}
              className="max-h-full max-w-full rounded-lg object-contain shadow-[0_24px_70px_rgba(0,0,0,.7)]" />
          </div>
          {note && <p className="mt-2 text-center text-[12px] font-extrabold text-[#f5d76e]">{note}</p>}
          {shots.length > 1 && (
            <div className="mt-2 flex justify-center gap-1.5 overflow-x-auto">
              {shots.map((u, i) => (
                <button key={i} type="button" onClick={() => setShot(u)} aria-label={`Picha ${shots.length - i}`}
                  className={`bc-btn h-11 w-16 shrink-0 overflow-hidden rounded-md border-2 ${u === shot ? "border-[#fcd116]" : "border-white/25"}`}>
                  <img src={u} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 flex flex-wrap justify-center gap-2 pb-safe">
            <Btn10 tone="gold" onClick={() => download(shot)}>⬇️ Hifadhi picha</Btn10>
            <Btn10 tone="green" onClick={() => void share(shot)}>↗️ Shiriki</Btn10>
            <Btn10 onClick={() => { setShot(""); setNote(""); }}>📸 Piga nyingine</Btn10>
            <Btn10 onClick={onClose}>← Rudi mjini</Btn10>
          </div>
        </div>
      )}
    </div>
  );
}
