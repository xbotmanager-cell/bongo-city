import { useCallback, useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from "react";
import { api, type ApiResponse } from "./api";
import { exitApp, exportTextFile, onAppBackground, onBackButton } from "./native";
import {
createGame, loadModels, newInput, FRESH_START, ITEMS, CATALOG, OUTFIT_NAMES, DEFAULT_SETTINGS, detectQuality11,
TOWNS12, CHARS12, type GameHandle, type Hud, type Settings, type StartState,
} from "./game";
import { ObjectiveHud, CutsceneUI, WeaponUI, PassedFailed, Panel4UI, PhoneUI } from "./ui4";
import { Panel5UI, ScopeUI, Stage5Hud } from "./ui5";
import { Panel6UI, Stage6Hud } from "./ui6";
import { Panel7UI, Stage7Controls, Stage7Hud } from "./ui7";
import { Panel8UI, Stage8Hud } from "./ui8";
import { Panel9UI } from "./ui9";
import {
Completion10, Credits10, Epilogue10UI, FpsMeter10, Help10, PhotoMode10, SaveSlots10,
Settings10, TROPHIES10, Trophies10, Tutorial10, trophiesEarned10,
type PhotoState10, type SlotInfo10, type Trophy10, type TutorialSignals10,
} from "./ui10";
import { VERSION10 } from "./story10";
import { Ico, ItemIco, WeaponIco, WeatherIco, type IconName } from "./icons";
// action-chip icons: game code sends a letter or a legacy glyph;
// the HUD speaks one SVG language
/** What the round button should show, read from the prompt itself:
 *  a car door for vehicles, a door for buildings, a cart for shops,
 *  a chat bubble for people. Words shrink to a name chip. */
function promptIcon(text: string, driving: boolean): { icon: IconName; name: string } {
  const t = text.toLowerCase();
  const name = text.replace(/^(ingia|fungua|nenda|tazama|enter|open|talk to|ongea na|panda|chukua|nunua)\s+/i, "")
    .split(" — ")[0]?.split(" · ")[0]?.trim() || text;
  if (driving) return { icon: "door", name: "Shuka" };
  if (/gari|bajaj|boda|daladala|basi|treni|sgr|boti|ndege|gari la|endesha|panda|baiskeli|skate|helikopta|feri/.test(t))
    return { icon: /treni|sgr/.test(t) ? "train" : /boti|feri/.test(t) ? "boat" : /ndege/.test(t) ? "plane" : /baiskeli|boda/.test(t) ? "bike" : "car", name };
  if (/duka|nunua|soko|kiosk|mgahawa|hoteli|baa|klabu|gereji|benki|hospitali|shule|ofisi|nyumba|mlango|ingia/.test(t))
    return { icon: /duka|soko|nunua/.test(t) ? "cart" : /benki/.test(t) ? "bank" : /nyumba/.test(t) ? "home" : "door", name };
  if (/ongea|mama|deo|neema|omari|mtu|rafiki|miadi|tumia muda/.test(t)) return { icon: "message", name };
  if (/pesa|mkoba|chukua|loot|tazama mwili/.test(t)) return { icon: "wallet", name };
  if (/kazi|mzigo|beba/.test(t)) return { icon: "briefcase", name };
  return { icon: "sparkle", name };
}
const ACTION_ICON: Record<string, IconName> = {
  "♥": "heart", "🏁": "race", "💼": "briefcase", "🚩": "flag", "★": "star",
  "🔫": "crosshair", "⏳": "timer", "💰": "wallet", "loot": "bag", "🎣": "fish",
  "⛵": "sail", "⛴": "ferry", "✈": "plane", "🥥": "fruit", "🔧": "wrench",
  "⛽": "fuel", "🌙": "moon", "🧵": "route", "🛺": "car", "◆": "nav",
};
function ActionGlyph({ icon }: { icon: string }) {
  const n = ACTION_ICON[icon];
  return n ? <Ico n={n} size={19} sw={2.2} /> : <span className="text-[15px] font-black">{icon}</span>;
}
import load1 from "./assets/load1.webp";
import load2 from "./assets/load2.webp";
import load3 from "./assets/load3.webp";

type Save = NonNullable<ApiResponse<typeof api, "loadSave">["save"]>;
const ART = [
  { src: load1, anim: "kenburns-a", alt: "A young man in a teal jacket leans on a red sports car on the coastal boulevard at sunset, daladala and bajaj behind him" },
  { src: load2, anim: "kenburns-b", alt: "A woman in a yellow jacket in the Kariakoo market at dusk, kanga fabrics, bajaj and boda boda riders around her" },
  { src: load3, anim: "kenburns-c", alt: "Cars crossing the harbor bridge at night toward the lit Bongo City skyline and port cranes" },
];
const TIPS = [
  "Hold the handbrake through a corner to drift. Let go early — the Simba GT bites back.",
  "Green markers on the minimap are cash stashes. The lighthouse island hides the biggest one.",
  "Any parked vehicle is yours: daladala, bajaj, boda boda, pickup, SUV. Karibu, chukua gari.",
  "Headlights come on by themselves at dusk. The boulevard at sunset is worth the drive.",
  "Smoke from the bonnet means you have been driving like a daladala driver at rush hour.",
  "Every building opens. Houses have families cooking, sleeping and watching football — knock politely, or don't.",
  "Kariakoo prices are a conversation. Haggle with the seller and the price really does come down.",
  "Big buildings have working lifts and stairwells, real floors of flats and offices, and a roof worth the trip.",
  "The eye over somebody's head means they're phoning polisi. Move, or stop them — most scuffles nobody reports.",
  "Hungry? Chips mayai at Mama Neema's stall, pilau at mama lishe, or chai at a friendly house with a warm porch lamp.",
  "Witnesses phone the polisi. Break their line of sight and stay hidden — the stars cool down.",
  "Three stars means roadblocks. Five means the whole city is coming. Kuwa mpole, au kimbia sana.",
  "Rain makes the roads slick and the daladala braver. Brake earlier in a storm.",
  "Your game saves by itself. Continue drops you back exactly where you left the city.",
  "Follow the gold letter: Baraka's story starts at the bus stop, and Deo is already waiting with the bajaj.",
  "Neema remembers everything — what you said at the seawall, whether you called, and who you took dancing.",
  "Salu's back room sells what the market won't. Heshima, reputation, makes his prices kinder.",
  "Robbing the bank is a story job with a crew. Robbing a stall alone is faster — and lonelier.",
  "Zawadi has never lost the Boulevard Sprint. Bet on yourself anyway; she respects confidence.",
  "Your phone is real now: story, contacts, SMS, Simu Pesa, races and mapenzi all live in it.",
  "Petrol is real now. Three stations, jerry cans in the boot, and an empty tank means a quiet engine.",
  "Zawadi Customs remembers everything: paint, rims, neon, engine stages, insurance and where you parked.",
  "Tap the camera while driving for a real cockpit — dashboard, wheel and Bongo Radio.",
  "Hold AIM on a pedestrian and they'll understand. Witnesses understand too, and they have phones.",
  "Walk into the sea. It lets you — then ZAMA takes you under the reef for pearls and sunken containers.",
  "MV Bongoyo sails Pwani–Bongoyo–Mbudya on a real timetable. Tea at the terminal moves time if she's away.",
  "A dhow under sail never runs out of fuel. A speedboat in a storm is a rollercoaster with a licence.",
  "Captain Zuhura's windsock tells the truth. Read it before you touch the Pwani Cub.",
  "Jump from the plane with E, open Neema's kitenge parachute early, and land where the island can see you.",
  "Jodari fight like they owe rent. Reel when they rest, give line when they run, or the line snaps.",
  "Barabara Kuu starts at Ubungo, west of the city. Kibaha is first — Mwanza and Mama Mrema are the whole country away.",
  "Every town opens: market, bank, ATMs, polisi, hospitali, petroli, bus stand, houses with families inside. No fake places.",
  "In Mikumi the animals have the road. Lorries stop for giraffes, and Ranger Sifa pays for photographs, not hunting.",
  "Simba sleep in the shade by the kopjes. Tembo with her ears out is telling you something. Listen to her.",
  "Bus, plane and MV Ukerewe all sell real tickets — time passes, and your car stays where you left it.",
  "36 road markers hide across nine regions. The gold dots on the map are the ones you haven't found.",
  "The map now shows the whole country. Zoom in and the street names, markets and airstrips appear.",
  "Ten houses are for sale across the country. Gold markers, real interiors, and Nyumbani Furniture delivers to your storage.",
  "Businesses earn while you sleep — check the tills, hire staff, and don't let the daladala condition fall apart.",
  "Chuma Gym doesn't lie: bench, sprint and boxing really grow Baraka's chest, speed and stamina.",
  "Sleep, shower, eat. Needs are kind, but a man running on empty runs slower.",
  "There's a tanzanite ring in Kariakoo with Neema's name on it. Bongoyo at sunset, mbebaji.",
  "Simba the dog at Msasani shelter chooses his people. Bring pet food and a throwing arm.",
  "Chapter 6 ends the story three ways. The road cooperative remembers what you chose — and so does your income.",
  "Photo mode holds the world still: orbit the camera, pick a pose, move the sun to golden hour, and keep a 2560px postcard. The real clock goes back when you leave.",
  "Forty trophies read straight from your save, so the nine stages before 1.0 count in full. The game kept the receipts.",
  "The 100% tracker shows every category and its exact weight. The weights add up to 100 — no hidden categories, no rounding you into a victory.",
  "Twelve Siku za Uhuru open after Chapter 6: market day, the honour lap, a ranger's round, family day on Bongoyo. No timers. That part of your life is over.",
  "Three save slots now, each with its own backup. Manual saves, imports and deletes copy the old Baraka aside first.",
  "Low to Ultra apply live — resolution, shadows, view distance, how busy the streets are. Turn on the FPS meter and the game will show you the truth.",
];
const LOAD_STEPS = [
  "Loading Story Mode", "Waking up Kariakoo market", "Starting daladala and bajaj",
  "Raising the Posta skyline", "Briefing polisi patrols", "Wiring traffic lights",
  "Brewing coastal weather", "Furnishing every house", "Cooking pilau, waking families",
  "Testing lifts and stairwells", "Waking Baraka, Neema and Deo",
  "Plotting Kifaru's mall", "Stocking Salu's back room", "Charging Baraka's phone",
  "Lining up Zawadi's racers", "Opening Zawadi Customs", "Filling petrol stations", "Tuning Bongo Radio",
  "Rigging Mzee Juma's dhow", "Sailing MV Bongoyo to the islands", "Growing the coral reef", "Fuelling Zuhura's Pwani Cub", "Sewing a kitenge parachute", "Paving Barabara Kuu to Mwanza", "Raising Bunge and the Clock Tower", "Balancing Bismarck Rock", "Waking the Mikumi pride", "Planting Msolwa's maize", "Fuelling MV Ukerewe", "Putting ten houses up for sale", "Opening Nyumbani Furniture", "Chalking Chuma Gym bars", "Cutting tanzanite rings", "Walking Simba the dog", "Polishing forty trophies", "Counting the honest 100%", "Backing up three save slots", "Loading the photo camera", "Writing the epilogue days", "Karibu nyumbani, Baraka — 1.2",
];

function Logo({ size = "lg" }: { size?: "lg" | "sm" }) {
  const big = size === "lg";
  return (
    <div className="select-none leading-none" aria-label="Bongo City">
      <div className={`font-display italic tracking-tight bc-logo-text ${big ? "text-[clamp(38px,8.5vw,84px)]" : "text-3xl"}`}>
        BONGO CITY
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex h-[5px] w-24 overflow-hidden rounded-full shadow-[0_2px_8px_rgba(0,0,0,.7)]">
          <span className="flex-1 bg-[#1eb53a]" /><span className="w-[3px] bg-[#fcd116]" />
          <span className="flex-1 bg-[#111418]" /><span className="w-[3px] bg-[#fcd116]" />
          <span className="flex-1 bg-[#00a3dd]" />
        </div>
        <span className="text-[11px] font-extrabold uppercase tracking-[0.34em] text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,.9)]">
          Tanzania&nbsp;·&nbsp;1.2
        </span>
      </div>
    </div>
  );
}

function Artwork({ index, dim = 0 }: { index: number; dim?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#06090d]">
      {ART.map((a, i) => (
        <img key={a.src} src={a.src} alt={i === index ? a.alt : ""} draggable={false}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms]"
          style={{
            opacity: i === index ? 1 : 0,
            animation: i === index ? `${a.anim} 9s ease-out forwards` : undefined,
          }} />
      ))}
      <div className="bc-vignette absolute inset-0" />
      <div className="bc-grain pointer-events-none absolute inset-0 opacity-25" />
      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/55 to-transparent" />
      {dim > 0 && <div className="absolute inset-0 bg-black" style={{ opacity: dim }} />}
    </div>
  );
}

// ---------------- loading screen ----------------
function Loading({ progress, detail, ready, onDone }: {
  progress: number; detail: string; ready: boolean; onDone: () => void;
}) {
  const [art, setArt] = useState(0);
  const [tip, setTip] = useState(() => Math.floor(Math.random() * TIPS.length));
  // The bar is the real work — every 3D model, the paintings, the font
  // and the save check, counted as they actually finish. There is no
  // Skip and no fake timer: the menu opens when the country is loaded,
  // and gameplay is never entered half-loaded.
  useEffect(() => {
    const artTimer = setInterval(() => setArt((x) => (x + 1) % ART.length), 3400);
    const tipTimer = setInterval(() => setTip((x) => (x + 1) % TIPS.length), 4200);
    return () => { clearInterval(artTimer); clearInterval(tipTimer); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(onDone, 700); // a beat at 100%, then the menu
    return () => clearTimeout(t);
  }, [ready, onDone]);
  const step = LOAD_STEPS[Math.min(LOAD_STEPS.length - 1, Math.floor(progress / 100 * LOAD_STEPS.length))] ?? "";
  return (
    <div className="absolute inset-0 overflow-hidden text-white">
      <Artwork index={art} />
      <div className="absolute left-5 top-4 sm:left-8 sm:top-6" style={{ animation: "bc-fadein .9s ease both" }}>
        <Logo />
      </div>
      <div className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col gap-2">
        {ART.map((_, i) => (
          <span key={i} className={`block w-[3px] rounded-full transition-all duration-500 ${i === art ? "h-9 bg-white" : "h-4 bg-white/35"}`} />
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-0 px-5 pb-5 sm:px-8 sm:pb-7">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-[200px] max-w-[560px] flex-1" style={{ animation: "bc-fadein .8s .15s ease both" }}>
            <div className="mb-1 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#fcd116]">
              <span className="inline-block h-[2px] w-6 bg-[#fcd116]" /> Tip {tip + 1}/{TIPS.length}
            </div>
            <p key={tip} className="text-[13px] font-semibold leading-snug text-white/95 [text-shadow:0_1px_8px_rgba(0,0,0,.9)] sm:text-[15px]"
              style={{ animation: "bc-fadein .6s ease both" }}>
              {TIPS[tip]}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 pb-0.5">
            <div className="text-right">
              <div className="text-[13px] font-extrabold uppercase tracking-[0.14em] [text-shadow:0_1px_8px_rgba(0,0,0,.9)]">{step}</div>
              <div className="text-[11px] font-bold tabular-nums text-white/85">{ready ? "Tayari — karibu mjini" : detail} · {Math.floor(progress)}%</div>
            </div>
            <svg width="30" height="30" viewBox="0 0 30 30" style={ready ? undefined : { animation: "bc-spin 1s linear infinite" }} aria-hidden>
              <circle cx="15" cy="15" r="12.5" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="3" />
              <path d="M15 2.5 A12.5 12.5 0 0 1 27.5 15" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div className="h-[5px] overflow-hidden rounded-full bg-white/20 shadow-[inset_0_1px_3px_rgba(0,0,0,.6)]"
          role="progressbar" aria-label="Loading Bongo City" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress)}>
          <div className="h-full rounded-full transition-[width] duration-150 ease-linear"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg,#1eb53a,#fcd116 45%,#ffffff 70%,#00a3dd)",
              backgroundSize: "200% 100%",
              animation: "bc-shimmer 1.6s linear infinite",
              boxShadow: "0 0 14px rgba(252,209,22,.65)",
            }} />
        </div>
        <div className="mt-2.5 flex justify-between text-[9.5px] font-bold uppercase tracking-[0.24em] text-white/45">
          <span>An original Tanzania open world</span>
          <span className="hidden sm:inline">BONGO CITY 1.2 — Watu Halisi</span>
        </div>
      </div>
    </div>
  );
}

// ---------------- shared UI ----------------
function MenuItem({ label, sub, onClick, accent, icon }: {
  label: string; sub?: string; onClick: () => void; accent?: boolean; icon?: IconName;
}) {
  return (
    <button type="button" onClick={onClick}
      className="group relative flex w-full items-center gap-3 overflow-hidden whitespace-normal rounded-xl py-2 pl-3 pr-3 text-left transition-all duration-200 hover:translate-x-1.5 active:translate-x-1.5">
      <span className={`absolute inset-0 origin-left scale-x-0 rounded-xl transition-transform duration-200 group-hover:scale-x-100 group-active:scale-x-100
        ${accent ? "bg-gradient-to-r from-[#fcd116] via-[#fcd116]/85 to-transparent" : "bg-gradient-to-r from-white/90 via-white/55 to-transparent"}`} />
      {icon && (
        <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors
          ${accent ? "border-[#fcd116]/70 bg-[#fcd116]/15 text-[#fcd116] group-hover:border-black/30 group-hover:bg-black/10 group-hover:text-black"
            : "border-white/25 bg-black/35 text-white/90 group-hover:border-black/25 group-hover:bg-black/10 group-hover:text-black"}`}>
          <Ico n={icon} size={18} sw={2.1} />
        </span>
      )}
      <span className="relative min-w-0">
        <span className="block text-[19px] font-black uppercase italic leading-none tracking-wide text-white transition-colors [text-shadow:0_2px_10px_rgba(0,0,0,.85)] group-hover:text-[#0b1116] group-hover:[text-shadow:none] sm:text-[22px]">
          {label}
        </span>
        {sub && (
          <span className="mt-1 block text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/65 transition-colors group-hover:text-black/60">
            {sub}
          </span>
        )}
      </span>
      <span className="relative ml-auto text-white/0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-black/70">
        <Ico n="chevR" size={18} sw={2.6} />
      </span>
    </button>
  );
}

// ---------------- touch controls ----------------
function HoldBtn({ label, sub, onHold, size = 62, className = "", children }: {
  label: string; sub?: string; onHold: (down: boolean) => void; size?: number; className?: string; children?: ReactNode;
}) {
  const down = (e: RPE) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); onHold(true); };
  const up = () => onHold(false);
  return (
    <button type="button" aria-label={label}
      onPointerDown={down} onPointerUp={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}
      className={`bc-btn bc-touch flex flex-col items-center justify-center rounded-full text-white ${className}`}
      style={{ width: size, height: size }}>
      {children}
      {sub && <span className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-white/75">{sub}</span>}
    </button>
  );
}
const Icon = ({ d, size = 24, fill = true }: { d: string; size?: number; fill?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden
    fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function Joystick({ input }: { input: ReturnType<typeof newInput> }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pid = useRef<number | null>(null);
  const R = 44;
  const move = (e: RPE) => {
    const base = baseRef.current; if (!base) return;
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    setKnob({ x: dx, y: dy });
    input.joyX = dx / R; input.joyY = dy / R;
  };
  const end = () => { pid.current = null; setKnob({ x: 0, y: 0 }); input.joyX = 0; input.joyY = 0; };
  return (
    <div ref={baseRef} role="application" aria-label="Movement joystick"
      className="bc-btn bc-touch relative h-[122px] w-[122px] rounded-full"
      onPointerDown={(e) => { e.preventDefault(); pid.current = e.pointerId; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); move(e); }}
      onPointerMove={(e) => { if (e.pointerId === pid.current) move(e); }}
      onPointerUp={end} onPointerCancel={end}>
      <span className="absolute left-1/2 top-1.5 -translate-x-1/2 text-white/45"><Ico n="chevU" size={13} sw={2.8} /></span>
      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-white/45"><Ico n="chevD" size={13} sw={2.8} /></span>
      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-white/45"><Ico n="chevL" size={13} sw={2.8} /></span>
      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/45"><Ico n="chevR" size={13} sw={2.8} /></span>
      <div className="absolute left-1/2 top-1/2 h-[54px] w-[54px] rounded-full border border-white/55 bg-gradient-to-b from-white/50 to-white/15 shadow-[0_6px_18px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.5)]"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
    </div>
  );
}

function Speedo({ kmh, gear, damage }: { kmh: number; gear: string; damage: number }) {
  const max = 200;
  const a = -225 + Math.min(1, kmh / max) * 270;
  const ticks = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180, 200];
  return (
    <div className="relative h-[118px] w-[118px] shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-[0_4px_16px_rgba(0,0,0,.55)]">
        <circle cx="60" cy="60" r="57" fill="rgba(6,11,17,.66)" stroke="rgba(255,255,255,.3)" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6" />
        <circle cx="60" cy="60" r="50" fill="none" stroke={kmh >= 160 ? "#ff5040" : "#fcd116"} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${Math.min(1, kmh / max) * 235.6} 314.2`} transform="rotate(135 60 60)"
          style={{ transition: "stroke-dasharray .12s linear" }} />
        {ticks.map((t) => {
          const ang = (-225 + (t / max) * 270) * Math.PI / 180;
          const x1 = 60 + Math.sin(ang) * 46, y1 = 60 - Math.cos(ang) * 46;
          const x2 = 60 + Math.sin(ang) * 51, y2 = 60 - Math.cos(ang) * 51;
          const xt = 60 + Math.sin(ang) * 38, yt = 60 - Math.cos(ang) * 38;
          return (
            <g key={t}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t >= 160 ? "#ff5040" : "rgba(255,255,255,.85)"} strokeWidth="2" />
              <text x={xt} y={yt + 3} textAnchor="middle" fontSize="8.5" fontWeight="800"
                fill={t >= 160 ? "#ff7a6a" : "rgba(255,255,255,.8)"} fontFamily="Archivo, Arial">{t}</text>
            </g>
          );
        })}
        <g style={{ transform: `rotate(${a}deg)`, transformOrigin: "60px 60px", transition: "transform .12s linear" }}>
          <path d="M60 14 L62.2 60 L57.8 60 Z" fill="#fcd116" />
        </g>
        <circle cx="60" cy="60" r="6.5" fill="#141a20" stroke="rgba(255,255,255,.5)" strokeWidth="1.5" />
      </svg>
      <div className="absolute inset-x-0 bottom-[13px] text-center leading-none">
        <span className="text-[19px] font-black tabular-nums text-white">{kmh}</span>
        <span className="ml-1 text-[8.5px] font-extrabold uppercase tracking-widest text-white/60">km/h</span>
      </div>
      <div className={`absolute left-1/2 top-[68px] -translate-x-1/2 rounded px-1.5 text-[11px] font-black ${gear === "R" ? "bg-[#ff5040] text-white" : "bg-white/15 text-white"}`}>
        {gear}
      </div>
      {damage > 8 && (
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#7c1d12]/90 px-2 py-0.5 text-[8.5px] font-extrabold uppercase tracking-widest text-[#ffb4a2]">
          Damage {damage}%
        </div>
      )}
    </div>
  );
}


// ---------------- Stage 3 panels ----------------
const tzs = (n: number) => `TZS ${n.toLocaleString("en-US")}`;

function GamePanel({ hud, game, subtitles }: {
  hud: Hud; game: () => GameHandle | null; subtitles: Settings["subtitles"];
}) {
  const p = hud.panel;
  const [msg, setMsg] = useState("");
  useEffect(() => { setMsg(""); }, [p?.title]);
  if (!p) return null;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const line = subtitles === "en" ? p.lineEn : p.line;
  const items = p.shopType === "wardrobe" ? [] : (CATALOG[p.shopType] ?? CATALOG.general ?? []);
  return (
    <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-safe sm:px-6"
      style={{ animation: "bc-fadein .25s ease both" }}>
      <div className="bc-glass mb-3 w-[min(760px,100%)] overflow-hidden rounded-2xl" style={{ animation: "bc-rise .3s var(--bc-spring) both" }}>
        <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#14532d] via-[#0e3a2a] to-[#0a1016] px-4 py-2.5">
          <div className="min-w-0">
            <div className="truncate text-[15px] font-black uppercase italic tracking-wide text-white">{p.title}</div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#fcd116]">{p.seller}</div>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[13px] font-black tabular-nums text-[#7be495]">{tzs(hud.cash)}</div>
            <div className="text-[9.5px] font-bold uppercase tracking-widest text-white/55">Benki {tzs(hud.bank)}</div>
          </div>
          <button type="button" aria-label="Close panel" onClick={() => game()?.closePanel()}
            className="bc-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 text-white"><Ico n="x" size={15} sw={2.6} /></button>
        </div>
        {subtitles !== "off" && line && (
          <p className="px-4 pt-2 text-center text-[13px] font-bold italic leading-snug text-white/95">
            “{line}”
          </p>
        )}
        {msg && <p className="px-4 pt-1 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}

        {p.kind === "shop" && p.shopType !== "wardrobe" && (
          <>
            <div className="grid max-h-[38dvh] grid-cols-2 gap-1.5 overflow-y-auto p-3 sm:grid-cols-3">
              {items.map((id) => {
                const it = ITEMS[id];
                if (!it) return null;
                const price = Math.round(it.price * (1 - p.discount) / 100) * 100;
                const owned = it.outfit ? hud.wardrobe.includes(it.outfit) : false;
                const afford = hud.cash >= price || owned;
                return (
                  <button key={id} type="button" onClick={() => act(game()?.buy(id))}
                    aria-label={`Buy ${it.name} for ${tzs(price)}`}
                    className={`bc-btn rounded-lg border px-2.5 py-2 text-left transition-colors ${afford ? "border-white/15 bg-white/6 hover:border-[#fcd116]/80" : "border-white/8 bg-black/30 opacity-55"}`}>
                    <span className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/8 text-[#fcd116]"><ItemIco id={id} kind={it.kind} size={20} /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-black leading-tight text-white">{it.name}</span>
                        <span className="block truncate text-[9.5px] font-semibold text-white/50">{it.en}</span>
                      </span>
                    </span>
                    <span className="mt-1 flex items-center justify-between">
                      <span className={`text-[11.5px] font-black tabular-nums ${afford ? "text-[#7be495]" : "text-[#ff8a7a]"}`}>
                        {owned ? "Umeinunua" : tzs(price)}
                      </span>
                      <span className="flex items-center gap-2 text-[9.5px] font-black tabular-nums text-white/55">
                        {it.hunger ? <span className="flex items-center gap-0.5 text-[#ff9a3c]"><Ico n="food" size={11} sw={2.4} />{it.hunger}</span> : null}
                        {it.health && it.health > 0 ? <span className="flex items-center gap-0.5 text-[#3ddc8e]"><Ico n="heart" size={11} sw={2.4} />{it.health}</span> : null}
                        {it.stamina ? <span className="flex items-center gap-0.5 text-[#fcd116]"><Ico n="bolt" size={11} sw={2.4} />{it.stamina}</span> : null}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {p.haggle && (
              <div className="flex items-center gap-3 px-3 pb-3">
                <button type="button" onClick={() => act(game()?.haggle())}
                  className="bc-btn rounded-full bg-[#fcd116] px-5 py-2 text-[12px] font-black uppercase tracking-widest text-black">
                  <span className="flex items-center gap-2"><Ico n="message" size={15} sw={2.4} /> Bembeleza · Haggle</span>
                </button>
                <span className="text-[11px] font-bold text-white/60">
                  {p.discount > 0 ? `Bei imeshuka ${Math.round(p.discount * 100)}%` : "Kariakoo, bei ya kwanza si bei ya mwisho"}
                  {p.patience <= 0 ? " · mwisho kabisa" : ""}
                </span>
              </div>
            )}
          </>
        )}

        {p.kind === "shop" && p.shopType === "wardrobe" && (
          <div className="grid max-h-[38dvh] grid-cols-2 gap-1.5 overflow-y-auto p-3 sm:grid-cols-3">
            {hud.wardrobe.map((id) => (
              <button key={id} type="button" onClick={() => act(game()?.wear(id))}
                className={`bc-btn rounded-lg border px-3 py-2.5 text-left ${hud.outfit === id ? "border-[#fcd116] bg-[#fcd116]/15" : "border-white/15 bg-white/6"}`}>
                <span className="flex items-center gap-2 text-[12.5px] font-black text-white"><Ico n="shirt" size={16} /> {OUTFIT_NAMES[id] ?? id}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/55">{hud.outfit === id ? "Umeivaa sasa" : "Vaa hii"}</span>
              </button>
            ))}
          </div>
        )}

        {p.kind === "bank" && (
          <div className="grid gap-2 p-3 sm:grid-cols-2">
            {(["deposit", "withdraw"] as const).map((kind) => (
              <div key={kind} className="rounded-lg border border-white/12 bg-white/5 p-2.5">
                <div className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/60">
                  {kind === "deposit" ? "Weka pesa · Deposit" : "Toa pesa · Withdraw"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[10000, 50000, 100000, 250000].map((a) => (
                    <button key={a} type="button" onClick={() => act(game()?.bankTx(kind, a))}
                      className="bc-btn rounded-full border border-[#2ee6a8]/50 bg-[#0a2a1c] px-3.5 py-1.5 text-[12px] font-black tabular-nums text-[#8ff2cd]">
                      {(a / 1000)}k
                    </button>
                  ))}
                  <button type="button"
                    onClick={() => act(game()?.bankTx(kind, kind === "deposit" ? hud.cash : hud.bank))}
                    className="bc-btn rounded-full bg-[#2ee6a8] px-3.5 py-1.5 text-[12px] font-black uppercase text-[#05231a]">
                    Yote · All
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {p.kind === "lift" && (
          <div className="flex flex-wrap items-center justify-center gap-2 p-4">
            {Array.from({ length: (p.floors ?? 0) + 1 }, (_, i) => i).map((f) => (
              <button key={f} type="button" aria-label={`Go to floor ${f}`}
                onClick={() => game()?.liftTo(f)}
                className={`bc-btn flex h-12 w-12 items-center justify-center rounded-full border-2 text-[15px] font-black ${p.floor === f ? "border-[#fcd116] bg-[#fcd116] text-black" : "border-white/35 bg-white/8 text-white"}`}>
                {f === 0 ? "G" : f}
              </button>
            ))}
            <button type="button" aria-label="Go to the rooftop"
              onClick={() => game()?.liftTo((p.floors ?? 0) + 1)}
              className={`bc-btn flex h-12 items-center justify-center rounded-full border-2 px-4 text-[12px] font-black uppercase tracking-wider ${(p.floor ?? 0) > (p.floors ?? 0) ? "border-[#fcd116] bg-[#fcd116] text-black" : "border-[#38b6d8]/70 bg-[#0a2430] text-[#aee2f2]"}`}>
              <span className="flex items-center gap-1.5"><Ico n="sun" size={14} /> Paa · Roof</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function BagPanel({ hud, game, onBack }: { hud: Hud | null; game: () => GameHandle | null; onBack: () => void }) {
  const [msg, setMsg] = useState("");
  return (
    <div style={{ animation: "bc-fadein .35s ease both" }} className="w-[min(560px,92vw)]">
      <h2 className="mb-1 text-xl font-black uppercase italic text-white">Mkoba · Your bag</h2>
      <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/60">
        {tzs(hud?.cash ?? 0)} mkononi · Benki {tzs(hud?.bank ?? 0)} · Shibe {hud?.hunger ?? 0}%
      </p>
      {msg && <p className="mb-2 text-[12.5px] font-extrabold text-[#fcd116]">{msg}</p>}
      <div className="max-h-[34dvh] overflow-y-auto rounded-lg border border-white/15 bg-black/55 p-3 backdrop-blur-md">
        {!hud?.inventory.length && (
          <p className="text-[13px] font-semibold leading-snug text-white/65">
            Mkoba uko tupu. Kariakoo kuna chips mayai, mishkaki, vitenge, vocha — nenda kanunue, na ubembeleze bei.
          </p>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          {(hud?.inventory ?? []).map(({ id, n }) => {
            const it = ITEMS[id];
            if (!it) return null;
            const usable = !!(it.hunger || it.health || it.stamina);
            return (
              <button key={id} type="button" disabled={!usable}
                onClick={() => { const r = game()?.useItem(id); if (r) setMsg(r.msg); }}
                className={`bc-btn rounded-lg border px-2.5 py-2 text-left ${usable ? "border-white/18 bg-white/7" : "border-white/8 bg-black/25 opacity-70"}`}>
                <span className="flex items-center gap-2 truncate text-[12px] font-black text-white"><span className="text-[#fcd116]"><ItemIco id={id} kind={it.kind} size={17} /></span>{it.name} {n > 1 ? `×${n}` : ""}</span>
                <span className="block text-[9.5px] font-bold uppercase tracking-wide text-white/50">
                  {usable ? "Gusa kula / tumia" : it.note ?? it.en}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <h3 className="mb-2 mt-4 text-[11px] font-black uppercase tracking-[0.22em] text-white/60">Mavazi · Wardrobe</h3>
      <div className="flex flex-wrap gap-1.5">
        {(hud?.wardrobe ?? ["street"]).map((id) => (
          <button key={id} type="button" onClick={() => { const r = game()?.wear(id); if (r) setMsg(r.msg); }}
            className={`bc-btn rounded-full border px-3.5 py-1.5 text-[11.5px] font-black ${hud?.outfit === id ? "border-[#fcd116] bg-[#fcd116] text-black" : "border-white/25 bg-black/50 text-white"}`}>
            <span className="flex items-center gap-1.5"><Ico n="shirt" size={14} /> {OUTFIT_NAMES[id] ?? id}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={onBack}
        className="bc-btn mt-4 rounded border border-white/30 bg-black/45 px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.2em] text-white">
        <span className="flex items-center gap-1.5"><Ico n="chevL" size={14} sw={2.6} /> Back</span>
      </button>
    </div>
  );
}

function WorldMap({ game, onClose }: { game: () => GameHandle | null; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ id: number; x: number; y: number; sx: number; sy: number } | null>(null);
  const [wp, setWp] = useState<{ name: string; dist: number } | null>(() => game()?.waypoint11() ?? null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      const c = cv.getContext("2d");
      if (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); game()?.drawWorldMap(c, r.width, r.height, zoom, pan.x, pan.y); }
    };
    draw();
    const t = setInterval(draw, 500);
    window.addEventListener("resize", draw);
    return () => { clearInterval(t); window.removeEventListener("resize", draw); };
  }, [game, zoom, pan]);
  const legend: [string, string][] = [
    ["#8b98a5", "Nyumba"], ["#5b8db8", "Ghorofa"], ["#38b6d8", "Hoteli"], ["#e8b13a", "Duka"],
    ["#ffb35c", "Chakula"], ["#e05c9a", "Mavazi"], ["#2ee6a8", "Benki/ATM"], ["#ff5040", "Hospitali"], ["#4a7dff", "Polisi"],
  ];
  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#07131e]" style={{ animation: "bc-fadein .25s ease both" }}>
      <div className="bc-flagbar shrink-0 rounded-none"><span /><span /><span /><span /><span /></div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <div>
          <h2 className="text-[16px] font-black uppercase italic leading-none text-white">Ramani · Tanzania — Barabara Kuu</h2>
          <p className="mt-1 text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-white/50">Dar hadi Mwanza · gusa kuweka alama ya GPS · vuta na kuza</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, z / 1.45))}
            className="bc-btn bc-glass-soft flex h-9 w-9 items-center justify-center rounded-full text-white"><Ico n="minus" size={16} sw={2.6} /></button>
          <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(10, z * 1.45))}
            className="bc-btn bc-glass-soft flex h-9 w-9 items-center justify-center rounded-full text-white"><Ico n="plus" size={16} sw={2.6} /></button>
          <button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
            className="bc-btn rounded-full border border-white/35 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white">Reset</button>
          <button type="button" aria-label="Close map" onClick={onClose}
            className="bc-btn flex h-9 w-9 items-center justify-center rounded-full bg-[#fcd116] font-black text-black shadow-[0_6px_18px_rgba(252,209,22,.4)]"><Ico n="x" size={16} sw={2.8} /></button>
        </div>
      </div>
      <canvas ref={ref} className="min-h-0 w-full flex-1 touch-none" aria-label="World map of Bongo City"
        onPointerDown={(e) => { drag.current = { id: e.pointerId, x: e.clientX - pan.x, y: e.clientY - pan.y, sx: e.clientX, sy: e.clientY }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current?.id === e.pointerId) setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }); }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null;
          if (!d || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 7) return;   // that was a pan
          const r = (e.target as HTMLElement).getBoundingClientRect();
          const base = Math.min(r.width / 2620, r.height / 1620) * zoom;
          const x = (e.clientX - r.left - r.width / 2 - pan.x) / base - 590;
          const z = (e.clientY - r.top - r.height / 2 - pan.y) / base - 90;
          const q = game()?.setWaypoint11(x, z);
          if (q) setWp(q);
        }} onPointerCancel={() => { drag.current = null; }} />
      <div className="flex flex-wrap items-center gap-2 px-4 pt-2">
        {wp ? (
          <>
            <span className="bc-chip border border-[#38b6ff]/70 bg-[#06283e]/90 text-[#aee2ff]">
              <Ico n="pin" size={14} sw={2.4} /> {wp.name} · {wp.dist >= 1000 ? `${(wp.dist / 1000).toFixed(1)} km` : `${wp.dist} m`} · GPS imewashwa
            </span>
            <button type="button" onClick={() => { game()?.clearWaypoint11(); setWp(null); }}
              className="bc-btn rounded-full border border-white/35 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white">Ondoa alama</button>
            <button type="button" onClick={onClose}
              className="bc-btn flex items-center gap-1 rounded-full bg-[#38b6ff] px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-black">Twende <Ico n="nav" size={12} sw={2.6} /></button>
          </>
        ) : (
          <span className="flex items-center gap-1.5 text-[11px] font-extrabold text-white/65"><Ico n="pin" size={14} className="text-[#38b6ff]" /> Gusa popote kwenye ramani kuweka alama — GPS itakuchorea njia ya barabarani.</span>
        )}
      </div>
      <div className="bc-scroll flex items-center gap-1.5 overflow-x-auto px-4 pt-2 pb-0.5">
        <span className="flex shrink-0 items-center gap-1 text-[9.5px] font-black uppercase tracking-widest text-[#fcd116]"><Ico n="bus" size={13} /> Basi la mikoani · TZS 12,000</span>
        {TOWNS12.map((t) => (
          <button key={t.id} type="button" aria-label={`Safari ya basi kwenda ${t.name}, mkoa wa ${t.region}`}
            onClick={() => { const r = game()?.travel12(t.x, t.z, t.name); if (r?.ok) onClose(); }}
            className="bc-btn shrink-0 rounded-full border border-white/25 bg-white/[0.07] px-3 py-1.5 text-[10.5px] font-extrabold text-white">
            {t.name} <span className="text-white/50">· {t.region}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 px-4 py-2 pb-safe">
        {legend.map(([col, name]) => (
          <span key={name} className="flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white/70">
            <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: col }} />{name}
          </span>
        ))}
        <span className="flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#fcd116]"><Ico n="nav" size={11} sw={2.6} /> Wewe · alama za barabara · vuta ramani</span>
      </div>
    </div>
  );
}

// ======================================================================
const settingsOf10 = (sv: Save): Settings => ({
  ...DEFAULT_SETTINGS,
  quality: sv.quality, sensitivity: sv.sensitivity, sound: sv.sound,
  subtitles: sv.subtitles, voices: sv.voices, difficulty: sv.difficulty,
  fpsMeter: sv.fpsMeter, dynamicRes: sv.dynamicRes, sfxVol: sv.sfxVol,
  musicVol: sv.musicVol, voiceVol: sv.voiceVol, subtitleSize: sv.subtitleSize,
  reduceShake: sv.reduceShake, reduceFlash: sv.reduceFlash, aimAssist: sv.aimAssist,
  toggleSprint: sv.toggleSprint, autoCamera: sv.autoCamera, keyMap: { ...(sv.keyMap ?? {}) },
});
const startOf10 = (save: Save): StartState => ({
  x: save.x, z: save.z, heading: save.heading, cash: save.cash, health: save.health,
  timeOfDay: save.timeOfDay, pickups: save.pickups, distanceKm: save.distanceKm,
  busted: save.busted, wasted: save.wasted, carjacks: save.carjacks, finesPaid: save.finesPaid,
  bank: save.bank, hunger: save.hunger, inventory: save.inventory, outfit: save.outfit,
  wardrobe: save.wardrobe, visited: save.visited, itemsBought: save.itemsBought, mealsEaten: save.mealsEaten,
  s4: save.s4, s5: save.s5, s6: save.s6, s7: save.s7, s8: save.s8, s9: save.s9, s10: save.s10, s12: save.s12,
});
type View10 = "" | "settings" | "help" | "slots" | "credits" | "trophies" | "completion" | "epilogue";

export function App() {
  const [screen, setScreen] = useState<"loading" | "menu" | "game">("loading");
  const [menuView, setMenuView] = useState<"main" | "confirm">("main");
  const [view10, setView10] = useState<View10>("");
  const [slot, setSlot] = useState(() => {
    try { const n = Number(localStorage.getItem("bongo-slot")); return [1, 2, 3].includes(n) ? n : 1; }
    catch { return 1; }
  });
  const [slots, setSlots] = useState<SlotInfo10[]>([]);
  const [slotBusy, setSlotBusy] = useState(false);
  const [slotMsg, setSlotMsg] = useState("");
  const [photo, setPhoto] = useState<PhotoState10 | null>(null);
  const [photoFilter, setPhotoFilter] = useState("none");
  const [tutorial, setTutorial] = useState(false);
  const [signals, setSignals] = useState<TutorialSignals10>({ cam: false, map: false, phone: false });
  const [trophyToast, setTrophyToast] = useState<Trophy10 | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [menuArt, setMenuArt] = useState(0);
  const [save, setSave] = useState<Save | null>(null);
  const [saveLoaded, setSaveLoaded] = useState(false);
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS, quality: detectQuality11() });
  const [hud, setHud] = useState<Hud | null>(null);
  const [paused, setPaused] = useState(false);
  const [pauseView, setPauseView] = useState<"main" | "cheats" | "bag">("main");
  const [toast, setToast] = useState<{ msg: string; key: number } | null>(null);
  const [placeFlash, setPlaceFlash] = useState<{ place: string; key: number } | null>(null);
  const [portrait, setPortrait] = useState(false);
  const [portraitOk, setPortraitOk] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [savedNote, setSavedNote] = useState("");
  const [mapOpen, setMapOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [charWheel, setCharWheel] = useState(false);
  const [exitConfirm, setExitConfirm] = useState(false); // Android back, last step

  const containerRef = useRef<HTMLDivElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameHandle | null>(null);
  const inputRef = useRef(newInput());
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const startRef = useRef<StartState>(FRESH_START);
  const lastPlace = useRef("");
  const slotRef = useRef(slot);
  const trophyBoot = useRef(false);
  const trophyPending = useRef(new Set<string>());
  const pickSlot = useCallback((n: number) => {
    slotRef.current = n; setSlot(n);
    try { localStorage.setItem("bongo-slot", String(n)); } catch { /* private mode */ }
  }, []);

  useEffect(() => {
    const check = () => {
      setPortrait(window.innerHeight > window.innerWidth && Math.min(window.innerWidth, window.innerHeight) < 640);
      setIsTouch(window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window || window.innerHeight < 520);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const refreshSlots = useCallback(async () => {
    try { const r = await api.listSaves({}); setSlots(r.slots); return r.slots; }
    catch { return [] as SlotInfo10[]; }
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const list = await refreshSlots();
        let n = slotRef.current;
        let r = await api.loadSave({ slot: n });
        if (!r.save) {
          const filled = list.find((x) => !x.empty && !x.damaged);
          if (filled && filled.slot !== n) { n = filled.slot; r = await api.loadSave({ slot: n }); }
        }
        if (r.save) {
          pickSlot(n);
          setSave(r.save);
          const loaded = settingsOf10(r.save);
          // 1.2: voices speak English, subtitles start OFF. Applied
          // once; whatever Lupin picks in Settings after that sticks.
          try {
            if (!localStorage.getItem("bongo-subs12")) {
              loaded.subtitles = "off";
              localStorage.setItem("bongo-subs12", "1");
            }
          } catch { /* private mode */ }
          setSettings(loaded);
          if (r.recovered) setSlotMsg(`Nafasi ${n} ilikuwa imeharibika — nakala yake ya ziada imerudishwa, hakuna kilichopotea`);
        }
      } catch { /* menu still opens; slots screen will say what it finds */ }
      setSaveLoaded(true);
    })();
  }, []); // eslint-disable-line

  useEffect(() => {
    if (screen !== "menu") return;
    const t = setInterval(() => setMenuArt((a) => (a + 1) % ART.length), 7000);
    return () => clearInterval(t);
  }, [screen]);

  const showToast = useCallback((msg: string) => setToast({ msg, key: Date.now() + Math.random() }), []);

  const persist = useCallback(async (quiet = true, opts?: { slot?: number; manual?: boolean }) => {
    const g = gameRef.current; if (!g) return false;
    const target = opts?.slot ?? slotRef.current;
    const full: Save = { ...g.snapshot(), ...settingsRef.current };
    // a last-resort copy on the device itself, in case the network isn't
    try { localStorage.setItem(`bongo-emergency-${target}`, JSON.stringify(full)); } catch { /* full */ }
    try {
      await api.writeSave({ save: full, slot: target, manual: opts?.manual ?? !quiet });
      if (target === slotRef.current) setSave(full);
      if (!quiet) { setSavedNote("Saved ✓"); setTimeout(() => setSavedNote(""), 2000); }
      return true;
    } catch {
      if (!quiet) setSavedNote("Save failed — try again");
      return false;
    }
  }, []);

  const startGame = useCallback((start: StartState) => {
    startRef.current = start;
    setHud(null); setPaused(false); setPauseView("main"); setView10("");
    setPhoto(null); setPhotoFilter("none"); setMapOpen(false); setPhoneOpen(false);
    trophyBoot.current = false; trophyPending.current.clear();
    lastPlace.current = "";
    setGameKey((k) => k + 1);   // loading another slot mid-game rebuilds the world cleanly
    setScreen("game");
  }, []);

  // 1.2: the real 3D models load once, locally, on the loading screen
  // before the menu even opens — tips cover the wait, the bar counts
  // real files, and a missing model just leaves that one thing
  // hand-built instead of breaking the game.
  const [modelsReady, setModelsReady] = useState(false);
  const [loadCount, setLoadCount] = useState({ models: 0, modelTotal: 0, art: 0, fonts: false });
  useEffect(() => {
    void loadModels((done, total) => setLoadCount((v) => ({ ...v, models: done, modelTotal: total })))
      .then(() => setModelsReady(true));
    // The paintings decode for real (not just requested), and the font
    // settles, all on the loading screen's honest count. A painting
    // that fails still counts as attempted — the menu must not hang on it.
    let artDone = 0;
    ART.forEach((x) => {
      const i = new Image();
      const fin = () => { artDone++; setLoadCount((v) => ({ ...v, art: Math.min(ART.length, artDone) })); };
      i.onload = () => { void i.decode().then(fin).catch(fin); };
      i.onerror = fin;
      i.src = x.src;
    });
    void (document.fonts?.ready ?? Promise.resolve())
      .then(() => setLoadCount((v) => ({ ...v, fonts: true })));
  }, []);
  // Everything the first minute needs, counted one by one: every model,
  // three paintings, the font, and the save check. The menu waits for all.
  const loadTotal = (loadCount.modelTotal || 131) + ART.length + 2;
  const loadDone = loadCount.models + loadCount.art + (loadCount.fonts ? 1 : 0) + (saveLoaded ? 1 : 0);
  const loadReady = modelsReady && loadCount.art >= ART.length && loadCount.fonts && saveLoaded;
  const loadDetail = !modelsReady
    ? `Modeli halisi za 3D · ${loadCount.models}/${loadCount.modelTotal || 131}`
    : loadCount.art < ART.length ? "Picha za mwanzo"
    : !loadCount.fonts ? "Herufi" : "Hifadhi yako";
  useEffect(() => {
    if (screen !== "game" || !modelsReady || !containerRef.current || !minimapRef.current) return;
    const game = createGame(
      containerRef.current, minimapRef.current, inputRef.current,
      startRef.current, settingsRef.current,
      (h) => {
        setHud(h);
        if (h.place !== lastPlace.current) {
          lastPlace.current = h.place;
          setPlaceFlash({ place: h.place, key: Date.now() });
        }
      },
      showToast,
    );
    gameRef.current = game;
    game.audioStart();
    showToast("Karibu nyumbani — BONGO CITY 1.2 Watu Halisi. Watu, magari na nyumba ni modeli halisi za 3D sasa — Kariakoo hadi Mwanza, kila mlango unafunguka.");
    const auto = setInterval(() => { void persist(true); }, 25000);
    const onVis = () => { if (document.hidden) void persist(true); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(auto);
      document.removeEventListener("visibilitychange", onVis);
      game.dispose();
      gameRef.current = null;
    };
  }, [screen, gameKey, persist, showToast, modelsReady]);

  useEffect(() => { gameRef.current?.setPaused(paused); }, [paused]);
  const passedKey = hud?.s4.passed ? `${hud.s4.passed.title}-${hud.s4.done.length}-${hud.s4.jobs}` : "";
  useEffect(() => { if (passedKey) void persist(true); }, [passedKey]); // eslint-disable-line

  const changeSettings = (s: Settings) => {
    try { localStorage.setItem("bongo-subs12", "1"); } catch { /* */ }
    setSettings(s);
    settingsRef.current = s;
    gameRef.current?.applySettings(s);
  };

  const beginTutorial = useCallback(() => {
    setSignals({ cam: false, map: false, phone: false });
    setTutorial(true);
  }, []);
  const newGame = async (n = slotRef.current) => {
    setSlotBusy(true);
    try { await api.clearSave({ slot: n }); } catch { /* start anyway */ }
    pickSlot(n); setSave(null); setMenuView("main"); setSlotMsg("");
    void refreshSlots(); setSlotBusy(false);
    startGame({ ...FRESH_START, pickups: [] });
    beginTutorial();
  };
  const continueGame = () => { if (save) startGame(startOf10(save)); };
  const quitToMenu = async () => {
    await persist(true);
    setPaused(false); setTutorial(false); setPhoto(null);
    setScreen("menu"); setMenuView("main");
    void refreshSlots();
  };
  const loadSlot = async (n: number) => {
    setSlotBusy(true); setSlotMsg("");
    try {
      if (screen === "game" && n !== slotRef.current) await persist(true);
      const r = await api.loadSave({ slot: n });
      if (!r.save) { setSlotMsg(`Nafasi ${n} ni tupu — anza mchezo mpya hapo`); return; }
      pickSlot(n); setSave(r.save); setSettings(settingsOf10(r.save));
      settingsRef.current = settingsOf10(r.save);
      startGame(startOf10(r.save));
      if (r.recovered) setTimeout(() => showToast("Nakala ya ziada imerudishwa — mchezo wako uko salama"), 600);
    } catch { setSlotMsg("Haikupakika — jaribu tena"); }
    finally { setSlotBusy(false); }
  };
  const saveHere = async (n: number) => {
    setSlotBusy(true);
    const ok = await persist(true, { slot: n, manual: true });
    setSlotMsg(ok ? (n === slotRef.current
      ? `Imehifadhiwa kwenye nafasi ${n} ✓ Toleo la awali liko kwenye nakala ya ziada.`
      : `Nakala imeandikwa kwenye nafasi ${n} ✓ Unaendelea kucheza nafasi ${slotRef.current}.`)
      : "Kuhifadhi kumeshindikana — jaribu tena");
    await refreshSlots(); setSlotBusy(false);
  };
  const deleteSlot = async (n: number) => {
    setSlotBusy(true);
    try {
      await api.clearSave({ slot: n });
      if (n === slotRef.current && screen !== "game") setSave(null);
      setSlotMsg(`Nafasi ${n} imefutwa — mchezo wake uko kwenye nakala ya ziada, unaweza kuurudisha`);
    } catch { setSlotMsg("Haikufutika — jaribu tena"); }
    await refreshSlots(); setSlotBusy(false);
  };
  const restoreSlot = async (n: number) => {
    setSlotBusy(true);
    try {
      const r = await api.restoreBackup({ slot: n });
      setSlotMsg(r.msg);
      if (r.ok && n === slotRef.current && screen !== "game") {
        const back = await api.loadSave({ slot: n });
        if (back.save) { setSave(back.save); setSettings(settingsOf10(back.save)); }
      }
    } catch { setSlotMsg("Nakala haikurudi — jaribu tena"); }
    await refreshSlots(); setSlotBusy(false);
  };
  const exportSlot = async (n: number) => {
    setSlotBusy(true);
    try {
      if (screen === "game" && n === slotRef.current) await persist(true);
      const r = await api.loadSave({ slot: n });
      if (!r.save) { setSlotMsg(`Nafasi ${n} ni tupu`); return; }
      const body = JSON.stringify({
        game: "BONGO CITY", version: "1.0", exportedAt: new Date().toISOString(),
        slot: n, save: r.save,
      }, null, 2);
      // Android: the real share sheet. Browser: the same download as
      // always. The file itself doesn't change either way.
      await exportTextFile(
        `bongo-city-1.0-nafasi-${n}-${new Date().toISOString().slice(0, 10)}.json`,
        body, `BONGO CITY — nafasi ${n}`,
      );
      setSlotMsg(`Nafasi ${n} imetolewa kama faili ✓ Weka popote — "Ingiza" itairudisha.`);
    } catch { setSlotMsg("Faili haikutoka — jaribu tena"); }
    finally { setSlotBusy(false); }
  };
  const importSlot = async (n: number, file: File) => {
    setSlotBusy(true);
    try {
      const parsed = JSON.parse(await file.text()) as { save?: unknown };
      const raw = (parsed && typeof parsed === "object" && "save" in parsed ? parsed.save : parsed) as Save;
      if (!raw || typeof raw !== "object" || typeof raw.x !== "number" || typeof raw.z !== "number") {
        setSlotMsg("Faili hiyo si hifadhi ya Bongo City — inahitaji nafasi ya Baraka mjini");
        return;
      }
      // the server's schema is the judge, and manual:true backs the old game up first
      await api.writeSave({ save: raw, slot: n, manual: true });
      setSlotMsg(`Imeingizwa kwenye nafasi ${n} ✓ Mchezo uliokuwepo hapo uko kwenye nakala ya ziada.`);
      if (n === slotRef.current && screen !== "game") {
        const back = await api.loadSave({ slot: n });
        if (back.save) { setSave(back.save); setSettings(settingsOf10(back.save)); }
      }
    } catch {
      setSlotMsg("Faili haikuingia — inaweza kuwa imeharibika au si hifadhi ya Bongo City. Nafasi yako haijaguswa.");
    }
    await refreshSlots(); setSlotBusy(false);
  };
  const openSlots = () => { setSlotMsg(""); setView10("slots"); void refreshSlots(); };
  const enterPhoto = () => {
    const g = gameRef.current; if (!g || !hud) return;
    setView10(""); setPhoneOpen(false);
    setPhoto(g.photo10(true));
  };
  const leavePhoto = useCallback(() => {
    gameRef.current?.photo10(false);
    setPhoto(null); setPhotoFilter("none"); setPaused(false);
  }, []);
  const signal = useCallback((k: keyof TutorialSignals10) => {
    setSignals((v) => (v[k] ? v : { ...v, [k]: true }));
  }, []);

  // --- Android shell ---------------------------------------------------
  // Back closes things in the order a player expects: the exit question
  // itself, photo mode, a 1.0 screen, the map, the phone, whatever panel
  // the city has open, the tutorial, a pause submenu — then it pauses,
  // and only from the pause menu (or the main menu) does it ask before
  // exiting. Back never kills a mission silently, and it never skips a
  // cutscene: story moments aren't accidents to undo.
  const backRef = useRef<() => void>(() => undefined);
  backRef.current = () => {
    if (exitConfirm) { setExitConfirm(false); return; }
    if (photo) { leavePhoto(); return; }
    if (view10) {
      const wasSettings = view10 === "settings";
      setView10("");
      if (wasSettings && screen === "game") void persist(true);
      return;
    }
    if (screen !== "game") {
      if (menuView === "confirm") { setMenuView("main"); return; }
      setExitConfirm(true);
      return;
    }
    if (charWheel) { setCharWheel(false); return; }
    if (mapOpen) { setMapOpen(false); setPaused(false); return; }
    if (hud?.s4.cutscene || hud?.s4.failed) return;
    if (hud?.s4.passed) { gameRef.current?.dismissPassed(); return; }
    if (phoneOpen) { setPhoneOpen(false); return; }
    if (hud?.panel) { gameRef.current?.closePanel(); return; }
    if (hud?.s4.panel4) { gameRef.current?.closePanel4(); return; }
    if (tutorial && !paused) { setTutorial(false); return; }
    if (paused && pauseView !== "main") { setPauseView("main"); return; }
    if (!paused) { setPaused(true); void persist(true); return; }
    setExitConfirm(true);
  };
  useEffect(() => onBackButton(() => backRef.current()), []);
  // Lifecycle autosave: Android backgrounding us is a save point, not a
  // suggestion. persist() already no-ops when no game is running.
  useEffect(() => onAppBackground(() => { void persist(true); }), [persist]);
  const confirmExit = async () => {
    if (screen === "game") await persist(true);
    await exitApp();
  };

  // trophies: derived from the save, announced once each. The first HUD of
  // a session quietly marks everything already earned, because a player
  // who finished Chapter 6 in Stage 9 should not be buried in toasts.
  useEffect(() => {
    if (!hud || screen !== "game") return;
    const earned = trophiesEarned10(hud);
    const unseen = earned.filter((t) => !hud.s10.seen.includes(t.id) && !trophyPending.current.has(t.id));
    if (!trophyBoot.current) {
      trophyBoot.current = true;
      if (unseen.length) {
        unseen.forEach((t) => trophyPending.current.add(t.id));
        gameRef.current?.markSeen10(unseen.map((t) => t.id));
        setTimeout(() => showToast(`Tuzo ${earned.length}/${TROPHIES10.length} zimetambuliwa kutoka kwenye hifadhi yako — Pause → Tuzo`), 1400);
        setTimeout(() => void persist(true), 2000);
      }
      return;
    }
    const fresh = unseen[0];
    if (!fresh || trophyToast) return;
    trophyPending.current.add(fresh.id);
    gameRef.current?.markSeen10([fresh.id]);
    gameRef.current?.trophySound10();
    setTrophyToast(fresh);
    setTimeout(() => void persist(true), 600);
    const t = setTimeout(() => setTrophyToast(null), 4600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud, screen, trophyToast]);

  const driving = hud?.driving ?? false;
  const mode7 = hud?.s7.mode ?? "land";
  const carDriving = driving && mode7 === "land";
  const input = inputRef.current;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#06090d] text-white"
      style={{ height: "100dvh", ["--bc-sub" as string]: settings.subtitleSize === "l" ? "20px" : settings.subtitleSize === "s" ? "13.5px" : "17px" }}>
      {screen === "loading" && (
        <Loading progress={loadReady ? 100 : Math.min(99, (loadDone / loadTotal) * 100)}
          detail={loadDetail} ready={loadReady} onDone={() => setScreen("menu")} />
      )}

      {screen === "menu" && (
        <div className="absolute inset-0 overflow-hidden">
          <Artwork index={menuArt} dim={menuView === "main" ? 0.08 : 0.3} />
          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
            <div style={{ animation: "bc-fadein .7s ease both" }}><Logo /></div>
            <div className="flex items-end justify-between gap-6">
              <div className="min-w-0">
                {menuView === "main" && (
                  <nav className="w-[min(470px,86vw)] space-y-1" aria-label="Main menu" style={{ animation: "bc-fadein .6s .1s ease both" }}>
                    {save && (
                      <MenuItem accent icon="play" label="Continue" onClick={continueGame}
                        sub={`Nafasi ${slot} · hadithi ${save.s4?.done?.length ?? 0}/63 · TZS ${save.cash.toLocaleString("en-US")}${save.s9?.married ? " · Baraka na Neema" : save.s4?.girlfriend ? " · ana mpenzi" : ""}`} />
                    )}
                    <MenuItem icon="save" label="Save Slots · Hifadhi" sub="Three games, backups, export a file" onClick={openSlots} />
                    <MenuItem icon="sparkle" label="New Game" sub="Baraka arrives with one bag — and a tutorial"
                      onClick={() => (save ? setMenuView("confirm") : void newGame())} />
                    <MenuItem icon="settings" label="Settings" sub={`${settings.quality} graphics · ${settings.difficulty} · sound ${settings.sound ? "on" : "off"} · subtitles ${settings.subtitles}`}
                      onClick={() => setView10("settings")} />
                    <MenuItem icon="help" label="How to Play" sub="Searchable help, your keys, ten stages" onClick={() => setView10("help")} />
                    <MenuItem icon="users" label="Credits · Sifa" sub="Lupin, Musye, and everyone on the road" onClick={() => setView10("credits")} />
                  </nav>
                )}
                {menuView === "confirm" && (
                  <div className="bc-glass w-[min(380px,88vw)] rounded-2xl p-5" style={{ animation: "bc-pop .3s var(--bc-spring) both" }}>
                    <h2 className="text-lg font-black uppercase italic">Start over?</h2>
                    <p className="mt-1.5 text-[13px] leading-snug text-white/75">
                      A new game in slot {slot} sets aside story progress ({save?.s4?.done?.length ?? 0}/63 missions), your turf and your Wana, relationships,
                      guns, race records and TZS {save?.cash.toLocaleString("en-US")}. The old game moves into this slot's backup first, so you can bring
                      him back from Save Slots — or start the new Baraka in an empty slot instead and keep both.
                    </p>
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => void newGame()}
                        className="bc-btn flex-1 rounded bg-[#c2202e] py-2.5 text-[12px] font-extrabold uppercase tracking-widest text-white">
                        Yes, new game
                      </button>
                      <button type="button" onClick={() => setMenuView("main")}
                        className="bc-btn flex-1 rounded border border-white/35 py-2.5 text-[12px] font-extrabold uppercase tracking-widest">
                        Keep my game
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="hidden shrink-0 pb-1 text-right md:block">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.28em] text-white/55">Kariakoo to Mwanza · kila mlango unafunguka</div>
                <div className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.28em] text-[#fcd116]/90">BONGO CITY 1.2 · watu halisi, kasi ile ile</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {screen === "game" && (
        <div className={`absolute inset-0 ${photo ? "bc-photo-on" : ""}`}>
          <div ref={containerRef} className="absolute inset-0"
            style={photo && photoFilter !== "none" ? { filter: photoFilter } : undefined}
            onPointerMoveCapture={(e) => { if (e.buttons > 0) signal("cam"); }} />

          <div className={`pointer-events-none absolute left-3 top-3 transition-opacity sm:left-4 sm:top-4 ${hud?.s4.cutscene ? "opacity-0" : ""}`}>
            <button type="button" aria-label="Fungua ramani — open the full map"
              onClick={() => { signal("map"); setMapOpen(true); setPaused(true); }}
              className="bc-btn pointer-events-auto relative block h-[118px] w-[118px] rounded-full sm:h-[138px] sm:w-[138px]">
              <canvas ref={minimapRef} width={276} height={276} className="h-full w-full rounded-full" aria-hidden />
              <div className="absolute inset-0 rounded-full border-[2.5px] border-white/50 shadow-[0_10px_30px_rgba(0,0,0,.6),inset_0_0_28px_rgba(0,0,0,.4)]" />
              <div className="absolute inset-[3px] rounded-full border border-black/35" />
            </button>
            <div className="bc-glass-soft mt-2 w-[122px] space-y-1.5 rounded-2xl px-2.5 py-2 sm:w-[142px]">
              <div className="flex h-[7px] gap-[2px]" aria-label={`Health ${hud?.health ?? 100}`}>
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className="flex-1 rounded-[1px] shadow-[0_1px_3px_rgba(0,0,0,.6)]"
                    style={{ background: (hud?.health ?? 100) > i * 10 ? ((hud?.health ?? 100) <= 30 ? "#ff4030" : "#3ddc8e") : "rgba(10,14,18,.65)" }} />
                ))}
              </div>
              <div className="h-[5px] overflow-hidden rounded-[2px] bg-black/55">
                <div className="h-full bg-[#fcd116] transition-[width] duration-200" style={{ width: `${hud?.stamina ?? 100}%` }} />
              </div>
              <div className="flex items-center gap-1.5" aria-label={`Hunger ${hud?.hunger ?? 82} percent full`}>
                <span className="text-[#ff9a3c]"><Ico n="food" size={12} sw={2.4} /></span>
                <div className="h-[5px] flex-1 overflow-hidden rounded-[2px] bg-black/55">
                  <div className={`h-full transition-[width] duration-300 ${(hud?.hunger ?? 82) < 22 ? "bg-[#ff5040]" : "bg-[#ff9a3c]"}`} style={{ width: `${hud?.hunger ?? 82}%` }} />
                </div>
              </div>
              {hud && ([["moon", hud.s9.energy, "#8ab4ff", "Energy"], ["shower", hud.s9.hygiene, "#2ee6c8", "Hygiene"]] as const).map(([icon, v, color, name]) => (
                <div key={name} className="flex items-center gap-1.5" aria-label={`${name} ${Math.round(v)} percent`}>
                  <span style={{ color }}><Ico n={icon} size={12} sw={2.4} /></span>
                  <div className="h-[5px] flex-1 overflow-hidden rounded-[2px] bg-black/55">
                    <div className="h-full transition-[width] duration-300"
                      style={{ width: `${v}%`, background: v < 20 ? "#ff5040" : color }} />
                  </div>
                </div>
              ))}
              {(hud?.s4.armor ?? 0) > 0 && (
                <div className="flex items-center gap-1.5" aria-label={`Armour ${Math.round(hud?.s4.armor ?? 0)}`}>
                  <span className="text-[#8ab4ff]"><Ico n="vest" size={12} sw={2.4} /></span>
                  <div className="h-[5px] flex-1 overflow-hidden rounded-[2px] bg-black/55">
                    <div className="h-full bg-[#8ab4ff] transition-[width] duration-200" style={{ width: `${hud?.s4.armor ?? 0}%` }} />
                  </div>
                </div>
              )}
              {hud?.indoors && (
                <div className="pt-0.5 text-[9px] font-black uppercase leading-tight tracking-[0.12em] text-white/85 [text-shadow:0_1px_6px_rgba(0,0,0,.95)]">
                  {hud.room || hud.indoorsSub || hud.indoors}
                </div>
              )}
            </div>
          </div>

          <div className={`bc-glass-soft pointer-events-none absolute right-3 top-3 rounded-2xl px-3.5 py-2.5 text-right transition-opacity sm:right-5 sm:top-4 ${hud?.s4.cutscene ? "opacity-0" : ""}`}>
            <div className="flex items-center justify-end gap-2.5">
              <span className="text-[15px] font-black tabular-nums tracking-wider [text-shadow:0_2px_8px_rgba(0,0,0,.9)]">{hud?.time ?? "--:--"}</span>
              <span className="flex gap-[1px]" aria-label={`Wanted level ${hud?.wanted ?? 0} stars`}
                style={(hud?.wantedFlash ?? false) && !settings.reduceFlash ? { animation: "bc-starflash .55s ease-in-out infinite" } : undefined}>
                {Array.from({ length: 5 }, (_, i) => {
                  const lit = i < (hud?.wanted ?? 0);
                  return (
                    <svg key={i} width="18" height="18" viewBox="0 0 24 24" aria-hidden
                      style={lit ? { filter: "drop-shadow(0 0 6px rgba(252,209,22,.9))" } : undefined}>
                      <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"
                        fill={lit ? "#fcd116" : "rgba(8,12,16,.45)"}
                        stroke={lit ? "#fff3c4" : "rgba(255,255,255,.55)"} strokeWidth="1.4" />
                    </svg>
                  );
                })}
              </span>
            </div>
            <div className="mt-0.5 text-[21px] font-black tabular-nums leading-none text-[#7be495] [text-shadow:0_2px_10px_rgba(0,0,0,.95)] sm:text-[25px]">
              <span className="mr-1.5 text-[11px] font-extrabold tracking-[0.2em] text-[#7be495]/80">TZS</span>
              {(hud?.cash ?? 0).toLocaleString("en-US")}
            </div>
            <div className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/75 [text-shadow:0_1px_6px_rgba(0,0,0,.9)]">
              Benki {(hud?.bank ?? 0).toLocaleString("en-US")} · Stashes {hud?.pickupsFound ?? 0}/{hud?.pickupsTotal ?? 24}
              {driving && hud?.vehicleName ? <span className="text-[#fcd116]"> · {hud.vehicleName}</span> : null}
            </div>
            {(hud?.witness ?? 0) > 0 && (
              <div className="mt-1.5 flex justify-end">
                <span className="bc-chip border border-[#fcd116]/80 bg-black/70 text-[10px] font-black uppercase tracking-[0.14em] text-[#fcd116]"
                  style={{ animation: "bc-pulse 0.7s ease-in-out infinite" }}>
                  <Ico n="eye" size={14} sw={2.4} /> Mshuhuda anapiga simu
                </span>
              </div>
            )}
            {hud?.weather && (
              <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#a8c8e0]">
                <WeatherIco weather={hud.weather} night={hud.isNight} /> {hud.weather}
              </div>
            )}
            {driving && (
              <div className="mt-2 flex justify-end">
                <Speedo kmh={hud?.speedKmh ?? 0} gear={hud?.gear ?? "N"} damage={hud?.damage ?? 0} />
              </div>
            )}
          </div>

          <div className={`absolute left-1/2 top-3 flex -translate-x-1/2 gap-2 transition-opacity sm:top-4 ${hud?.s4.cutscene ? "pointer-events-none opacity-0" : ""}`}>
            <button type="button" aria-label="Open city map" onClick={() => { signal("map"); setMapOpen(true); setPaused(true); }}
              className="bc-btn bc-iconbtn"><Ico n="map" size={19} /></button>
            <button type="button" aria-label="Pause game" onClick={() => { setPaused(true); void persist(true); }}
              className="bc-btn bc-iconbtn"><Ico n="pause" size={18} sw={2.8} /></button>
            <button type="button" aria-label={`Open Baraka's phone${hud?.s4.unread ? `, ${hud.s4.unread} new messages` : ""}`} onClick={() => { signal("phone"); setPhoneOpen((v) => !v); }}
              className="bc-btn bc-iconbtn relative !border-[#fcd116]/60"><Ico n="phone" size={19} />
              {(hud?.s4.unread ?? 0) > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff2a14] px-1 text-[9px] font-black text-white" style={{ animation: "bc-pulse .8s infinite" }}>{hud?.s4.unread}</span>}
            </button>
            <button type="button" aria-label="Open your bag" onClick={() => { setPauseView("bag"); setPaused(true); }}
              className="bc-btn bc-iconbtn"><Ico n="bag" size={19} /></button>
            <button type="button" aria-label={`Badilisha mhusika — sasa wewe ni ${hud?.char12.name ?? "Baraka"}`}
              onClick={() => setCharWheel(true)}
              className="bc-btn bc-iconbtn relative" style={{ borderColor: CHARS12.find((c) => c.id === hud?.char12.id)?.color }}>
              <Ico n="users" size={19} />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full px-1.5 text-[7.5px] font-black uppercase tracking-wider text-black"
                style={{ background: CHARS12.find((c) => c.id === hud?.char12.id)?.color ?? "#fcd116" }}>
                {hud?.char12.name ?? "Baraka"}
              </span>
            </button>
          </div>
          {charWheel && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-[3px]"
              onPointerDown={() => setCharWheel(false)} role="dialog" aria-label="Badilisha mhusika — character switch">
              <div className="relative h-[min(340px,86dvh)] w-[min(340px,86dvh)]" style={{ animation: "bc-wheel .3s cubic-bezier(.2,.9,.25,1.12) both" }}>
                <div className="bc-glass absolute inset-0 rounded-full" />
                <div className="absolute inset-[15%] rounded-full border border-white/10" aria-hidden />
                <div className="absolute left-1/2 top-1/2 w-[48%] -translate-x-1/2 -translate-y-1/2 text-center">
                  <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white/55">Maisha manne</div>
                  <div className="mt-0.5 text-[15px] font-black italic text-white">Chagua maisha</div>
                  <div className="mt-1 text-[9.5px] font-bold leading-tight text-white/60">
                    Kila mmoja ana nyumba, pesa, simu na siku yake. Ukimwacha, anaendelea kuishi.
                  </div>
                </div>
                {CHARS12.map((c, i) => {
                  const ang = (i / CHARS12.length) * Math.PI * 2 - Math.PI / 2;
                  const unlocked = hud?.char12.unlocked.includes(c.id);
                  const current = hud?.char12.id === c.id;
                  return (
                    <button key={c.id} type="button" disabled={!unlocked}
                      aria-label={unlocked ? `Cheza kama ${c.full} — ${c.role}` : `${c.name} bado hajafunguliwa, endelea hadithi`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        if (!unlocked) return;
                        const r = gameRef.current?.switchChar12(c.id);
                        if (r?.ok) setCharWheel(false);
                        else if (r) showToast(r.msg);
                      }}
                      className={`bc-btn absolute flex h-[104px] w-[104px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 px-1.5 text-center shadow-xl ${current ? "bg-white/16" : "bg-black/72"} ${unlocked ? "" : "opacity-45"}`}
                      style={{ left: `${50 + Math.cos(ang) * 36}%`, top: `${50 + Math.sin(ang) * 36}%`, borderColor: c.color }}>
                      {hud?.char12.portraits?.[c.id]
                        ? <span className="relative block h-[54px] w-[54px] overflow-hidden rounded-full ring-2" style={{ background: `linear-gradient(160deg, ${c.color}55, #10161f 70%)`, ["--tw-ring-color" as string]: c.color }}>
                            <img src={hud.char12.portraits[c.id]} alt={`Uso wa ${c.full}`} className={`h-full w-full object-cover ${unlocked ? "" : "grayscale"}`} />
                            {!unlocked && <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-white"><Ico n="lock" size={16} sw={2.6} /></span>}
                          </span>
                        : <span className="flex h-9 w-9 items-center justify-center rounded-full text-[16px] font-black text-black" style={{ background: c.color }}>
                            {unlocked ? c.name.slice(0, 1) : <Ico n="lock" size={15} sw={2.6} />}
                          </span>}
                      <span className="mt-1 text-[11px] font-black uppercase tracking-wide text-white">{c.name}</span>
                      <span className="text-[7.5px] font-extrabold leading-tight text-white/60">
                        {current ? "Wewe sasa" : unlocked ? c.skill.split("—")[0] : `Kazi ${c.unlockAt} kufungua`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {(hud?.alert ?? 0) > 2 && (
            <div className="pointer-events-none absolute left-1/2 top-[11%] w-[min(300px,62vw)] -translate-x-1/2">
              <div className="mb-1 text-center text-[10px] font-black uppercase tracking-[0.22em] text-[#ffb3a8] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
                <span className="flex items-center justify-center gap-1.5"><Ico n="warning" size={13} sw={2.4} /> {hud?.alertLabel}</span>
              </div>
              <div className="h-[7px] overflow-hidden rounded-full border border-white/35 bg-black/65">
                <div className="h-full bg-gradient-to-r from-[#fcd116] to-[#ff2a14] transition-[width] duration-150"
                  style={{ width: `${Math.round(hud?.alert ?? 0)}%` }} />
              </div>
            </div>
          )}
          {hud?.subtitle && !hud.panel && !hud.s4.cutscene && (
            <div key={hud.subtitle} className="pointer-events-none absolute bottom-[15%] left-1/2 w-[min(640px,90vw)] -translate-x-1/2 text-center"
              style={{ animation: `bc-subfade ${Math.min(6, Math.max(2.6, 1.6 + hud.subtitle.length / 17))}s ease both` }}>
              <span className="bc-glass inline-block max-w-full rounded-2xl px-4 py-2 shadow-2xl">
                {hud.subtitleWho && (
                  <span className="mb-0.5 flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-[0.28em] text-[#fcd116]">
                    <span className="flex items-end gap-[2px]" aria-hidden>
                      {[0, 1, 2].map((i) => <span key={i} className="w-[2.5px] rounded bg-[#fcd116]" style={{ height: 5 + i * 3, animation: `bc-pulse ${0.45 + i * 0.14}s ease-in-out infinite` }} />)}
                    </span>
                    {hud.subtitleWho}
                  </span>
                )}
                <span className="block font-bold leading-snug text-white"
                  style={{ fontSize: settings.subtitleSize === "l" ? 19 : settings.subtitleSize === "s" ? 12.5 : 15.5 }}>
                  {hud.subtitle}
                </span>
              </span>
            </div>
          )}

          {placeFlash && (
            <div key={placeFlash.key} className="pointer-events-none absolute bottom-[21%] right-5 text-right"
              style={{ animation: "bc-place 4s ease both" }}>
              <span className="font-display text-[clamp(15px,3.4vw,26px)] uppercase italic tracking-wide text-white [text-shadow:0_2px_4px_rgba(0,0,0,.9),0_6px_24px_rgba(0,0,0,.7)]">
                {placeFlash.place}
              </span>
            </div>
          )}

          {toast && (
            <div key={toast.key} className="pointer-events-none absolute bottom-[8%] left-1/2 w-[min(560px,92vw)] -translate-x-1/2"
              style={{ animation: "bc-toast 3.4s ease both" }}>
              <div className="bc-glass mx-auto w-fit max-w-full overflow-hidden rounded-2xl text-center shadow-2xl">
                <div className="bc-flagbar rounded-none"><span /><span /><span /><span /><span /></div>
                <div className="px-4 py-2 text-[12.5px] font-extrabold leading-snug tracking-wide text-white">{toast.msg}</div>
              </div>
            </div>
          )}

          {(hud?.prompt || driving) && !paused && (() => {
            const raw = mode7 === "plane" || mode7 === "heli"
              ? ((hud?.s7.altitude ?? 0) > 11 ? "Ruka" : "Shuka")
              : driving ? "Shuka" : (hud?.prompt ?? "");
            const { icon, name } = promptIcon(raw, driving && mode7 === "land");
            return (
              <div className="absolute bottom-[24%] right-4 z-10 flex flex-col items-center gap-1.5 sm:right-6">
                <span className="bc-glass-soft max-w-[46vw] truncate rounded-full px-3 py-1 text-[10.5px] font-black uppercase tracking-wide text-white">
                  {name}
                </span>
                <button type="button" onClick={() => gameRef.current?.interact()}
                  aria-label={driving ? "Get out of the vehicle" : hud?.prompt}
                  className="bc-btn bc-touch flex h-[68px] w-[68px] items-center justify-center rounded-full !border-2 !border-[#fcd116] text-[#fcd116]"
                  style={{ animation: "bc-pulse 1.8s ease-in-out infinite" }}>
                  <Ico n={icon} size={30} sw={2} />
                </button>
                {!isTouch && <span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-white/70">E</span>}
              </div>
            );
          })()}

          {hud?.s4.action && !paused && !hud.s4.cutscene && !hud.s4.panel4 && (
            <div className="absolute bottom-[42%] right-4 z-10 flex flex-col items-center gap-1.5 sm:right-6">
              <span className="bc-glass-soft max-w-[46vw] truncate rounded-full px-3 py-1 text-[10.5px] font-black uppercase tracking-wide text-white">
                {hud.s4.action.split(" — ")[0]?.split(" · ")[0]}
              </span>
              <button type="button" onClick={() => gameRef.current?.action4()} aria-label={hud.s4.action}
                className="bc-btn flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#fcd116] text-black shadow-[0_10px_30px_rgba(252,209,22,.45)]"
                style={{ animation: "bc-pulse 1.6s ease-in-out infinite" }}>
                <ActionGlyph icon={hud.s4.actionIcon} />
              </button>
              {!isTouch && <span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-white/70">T</span>}
            </div>
          )}

          {hud?.char12.title && (
            <div key={hud.char12.title} className="pointer-events-none absolute inset-x-0 bottom-[16%] z-20 flex flex-col items-center"
              style={{ animation: "bc-missioncard .7s var(--bc-spring) both" }}>
              <span className="text-[9px] font-black uppercase tracking-[0.5em] text-[#fcd116]">Maisha mengine</span>
              <span className="font-display mt-1 text-center text-[26px] uppercase italic leading-none text-white drop-shadow-[0_3px_0_rgba(0,0,0,.9)] sm:text-[34px]">
                {hud.char12.title.split(" — ")[0]}
              </span>
              <span className="mt-1 text-[11px] font-extrabold uppercase tracking-[0.24em] text-white/80">{hud.char12.title.split(" — ")[1]}</span>
            </div>
          )}

          {isTouch && !paused && mode7 === "land" && !hud?.s7.fishing && !driving && !hud?.panel && !hud?.s4.panel4 && !hud?.s4.cutscene && !hud?.s4.passed && !hud?.s4.failed && !phoneOpen && (
            <>
              <div className="absolute bottom-4 left-4 pb-safe"><Joystick input={input} /></div>
              {hud?.s4.weapon !== "fists" && hud?.s4.weapon !== "panga" && hud?.s4.weapon !== "rungu" ? (
                <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2 pb-safe">
                  <div className="flex gap-2">
                    <HoldBtn label="Crouch — toggle cover stance" sub="Chuchumaa" size={52} className={hud?.s4.crouch ? "!border-[#fcd116] !bg-[#fcd116]/30" : ""}
                      onHold={(d) => { input.crouch = d; }}><Ico n="crouch" size={21} /></HoldBtn>
                    <HoldBtn label="Reload" sub="Jaza" size={52} onHold={(d) => { if (d) gameRef.current?.reload(); }}>
                      <Ico n="reload" size={20} sw={2.3} /></HoldBtn>
                    <HoldBtn label="Jump" sub="Ruka" size={52} onHold={(d) => { if (d) input.jump = true; }}>
                      <Icon d="M12 19V6M6 11l6-6 6 6" size={19} fill={false} /></HoldBtn>
                  </div>
                  <div className="flex items-end gap-2.5">
                    <HoldBtn label="Sprint" sub={settings.toggleSprint ? "Run · gusa" : "Run"} size={58} onHold={(d) => { if (settings.toggleSprint) { if (d) input.sprint = !input.sprint; } else input.sprint = d; }}>
                      <Icon d="M5 5l7 7-7 7M12.5 5l7 7-7 7" size={20} fill={false} /></HoldBtn>
                    <HoldBtn label={hud?.s4.weapon === "sniper" ? "Scope — tap to toggle" : "Aim — tap to toggle"} sub={hud?.s4.aiming ? "Lenga · on" : "Lenga"} size={72} className={hud?.s4.aiming ? "!border-[#fcd116] !bg-[#fcd116]/30" : "!border-white/60"}
                      onHold={(d) => { if (d) input.aim = !input.aim; }}><Ico n={hud?.s4.weapon === "sniper" ? "scope" : "crosshair"} size={27} sw={2.1} /></HoldBtn>
                    <HoldBtn label="Fire" sub="Piga risasi" size={88} className="!border-[#ff5040]/85 !bg-[#5c1008]/50"
                      onHold={(d) => { input.fire = d; }}><WeaponIco id={hud?.s4.weapon ?? "pistol"} size={38} /></HoldBtn>
                  </div>
                </div>
              ) : (
              <div className="absolute bottom-4 right-4 flex items-end gap-3 pb-safe">
                <HoldBtn label="Sprint" sub={settings.toggleSprint ? "Run · gusa" : "Run"} size={64} onHold={(d) => { if (settings.toggleSprint) { if (d) input.sprint = !input.sprint; } else input.sprint = d; }}>
                  <Icon d="M5 5l7 7-7 7M12.5 5l7 7-7 7" size={22} fill={false} />
                </HoldBtn>
                <HoldBtn label="Jump" sub="Jump" size={66} className="mb-8"
                  onHold={(d) => { if (d) input.jump = true; }}>
                  <Icon d="M12 19V6M6 11l6-6 6 6" size={24} fill={false} />
                </HoldBtn>
                <HoldBtn label="Fight — punch, kick or swing your weapon" sub="Piga" size={80} className="!border-[#ff8a5e]/75"
                  onHold={(d) => { if (d) input.fight = true; }}>
                  {hud?.s4.weapon === "panga" || hud?.s4.weapon === "rungu"
                    ? <WeaponIco id={hud.s4.weapon} size={34} /> : <Ico n="fist" size={30} />}
                </HoldBtn>
              </div>
              )}
            </>
          )}
          {isTouch && hud && !paused && mode7 !== "land" && !hud.s4.cutscene && !hud.s4.passed && !hud.s4.failed && !hud.s4.panel4 && !phoneOpen && (
            <Stage7Controls hud={hud} input={input} game={() => gameRef.current} joystick={<Joystick input={input} />} />
          )}
          {isTouch && !paused && carDriving && !hud?.s4.cutscene && !hud?.s4.passed && !hud?.s4.failed && !phoneOpen && (
            <>
              <div className="absolute bottom-4 left-4 flex items-end gap-3 pb-safe">
                <HoldBtn label="Steer left" size={78} onHold={(d) => { input.left = d; }}>
                  <Icon d="M15.5 4.5L8 12l7.5 7.5" size={32} fill={false} />
                </HoldBtn>
                <HoldBtn label="Steer right" size={78} onHold={(d) => { input.right = d; }}>
                  <Icon d="M8.5 4.5L16 12l-7.5 7.5" size={32} fill={false} />
                </HoldBtn>
                <HoldBtn label="Horn" sub="Horn" size={56} className="mb-1" onHold={(d) => { input.horn = d; }}>
                  <Icon d="M4 10v4h3l6 5V5l-6 5H4zm13.5-.5a4.5 4.5 0 0 1 0 5M19.5 7a8 8 0 0 1 0 10" size={20} fill={false} />
                </HoldBtn>
              </div>
              <div className="absolute bottom-4 right-4 flex items-end gap-3 pb-safe">
                <HoldBtn label="Handbrake" sub="Drift" size={58} onHold={(d) => { input.handbrake = d; }}>
                  <span className="text-[17px] font-black">P</span>
                </HoldBtn>
                <HoldBtn label="Brake and reverse" sub="Brake" size={72}
                  className="!border-[#ff6a5e]/60" onHold={(d) => { input.brake = d; }}>
                  <Icon d="M6 9l6 7 6-7" size={26} fill={false} />
                </HoldBtn>
                <HoldBtn label="Accelerate" sub="Gas" size={88} className="mb-2 !border-[#3ddc8e]/70"
                  onHold={(d) => { input.gas = d; }}>
                  <Icon d="M6 15l6-7 6 7" size={32} fill={false} />
                </HoldBtn>
              </div>
            </>
          )}
          {!isTouch && !paused && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/45 px-4 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/75 backdrop-blur">
              {mode7 === "swim" ? "W A S D swim · C dive · Space rise · Shift fast · E pier or boat"
                : mode7 === "boat" ? "W throttle · S reverse · A D steer · H horn · E tie up or swim"
                : mode7 === "plane" ? "W throttle · Space climb · C descend · A D wings · E jump with parachute"
                : mode7 === "heli" ? "Space up · C down · W forward · A D turn · E get out"
                : mode7 === "fall" || mode7 === "chute" ? "W A S D steer · X open parachute · Space flare · C sink"
                : mode7 === "ferry" ? "W A S D stroll the deck · MV Bongoyo does the work"
                : driving ? "W A S D drive · V cockpit · Q radio · L siren · J jerry can · Space drift · E get out"
                : hud?.s4.weapon !== "fists"
                  ? "T story & people · Aim/fire · G grenade · H dawa · B bribe Kweka · C crouch · Tab weapons"
                  : "W A S D move · T story & people · E doors & shops · Q fight · Shift sprint · Space jump"}
            </div>
          )}

          {(hud?.s4.dmgT ?? 0) > 0.03 && !hud?.fate && (
            <div className="pointer-events-none absolute left-1/2 top-1/2 z-10" aria-hidden
              style={{ transform: `translate(-50%,-50%) rotate(${hud?.s4.dmgDir ?? 0}rad)`, opacity: Math.min(1, (hud?.s4.dmgT ?? 0) * 1.4) }}>
              <svg width="190" height="190" viewBox="0 0 190 190">
                <path d="M45 38 A78 78 0 0 1 145 38" fill="none" stroke="#ff2a14" strokeWidth="7" strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 10px rgba(255,42,20,.8))" }} />
              </svg>
            </div>
          )}
          {(hud?.health ?? 100) <= 28 && !hud?.fate && (
            <div className="pointer-events-none absolute inset-0" aria-hidden
              style={{ boxShadow: "inset 0 0 110px rgba(160,10,8,.75)", animation: settings.reduceFlash ? undefined : "bc-lowhp 1.15s ease-in-out infinite" }} />
          )}
          {(hud?.wanted ?? 0) > 0 && !hud?.fate && (
            <div className="pointer-events-none absolute inset-0"
              style={settings.reduceFlash
                ? { boxShadow: "inset 0 0 90px rgba(90,40,120,.34)" }
                : { animation: "bc-siren .42s steps(1) infinite" }} />
          )}
          {(hud?.bustMeter ?? 0) > 0.02 && !hud?.fate && (
            <div className="pointer-events-none absolute left-1/2 top-[16%] w-[min(280px,60vw)] -translate-x-1/2">
              <div className="mb-1 text-center text-[10px] font-black uppercase tracking-[0.3em] text-[#8ab4ff] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
                Wanakushika · Being arrested
              </div>
              <div className="h-[9px] overflow-hidden rounded-full border border-white/40 bg-black/65">
                <div className="h-full bg-gradient-to-r from-[#2a5cff] to-[#ff2a14] transition-[width] duration-100"
                  style={{ width: `${Math.round((hud?.bustMeter ?? 0) * 100)}%` }} />
              </div>
            </div>
          )}
          {hud?.fate && (
            <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center"
              style={{
                animation: "bc-fate-bg 1.1s ease both",
                background: hud.fate === "busted"
                  ? "radial-gradient(ellipse at center, rgba(10,26,64,.38) 0%, rgba(4,8,20,.88) 78%)"
                  : "radial-gradient(ellipse at center, rgba(70,8,6,.34) 0%, rgba(14,3,3,.9) 78%)",
                backdropFilter: "grayscale(72%) contrast(1.12)",
                WebkitBackdropFilter: "grayscale(72%) contrast(1.12)",
              }}>
              <div className="font-display uppercase"
                style={{
                  fontSize: "clamp(38px,10vw,96px)",
                  animation: "bc-fate 3.4s cubic-bezier(.16,.8,.3,1) both",
                  color: hud.fate === "busted" ? "#7aa2ff" : "#e03428",
                  textShadow: "0 3px 0 rgba(0,0,0,.9), 0 14px 44px rgba(0,0,0,.85)",
                  paddingLeft: "0.34em",
                }}>
                {hud.fate === "busted" ? "Busted" : "Wasted"}
              </div>
              <div className="mt-4 px-6 text-center text-[11px] font-extrabold uppercase tracking-[0.24em] text-white/85 [text-shadow:0_1px_8px_rgba(0,0,0,.95)]"
                style={{ animation: "bc-fadein .8s .7s ease both" }}>
                {hud.fateSub}
              </div>
            </div>
          )}

          {hud && !paused && <ObjectiveHud hud={hud} />}
          {hud && !paused && <WeaponUI hud={hud} game={() => gameRef.current} />}
          {hud?.panel && !paused && <GamePanel hud={hud} game={() => gameRef.current} subtitles={settings.subtitles} />}
          {hud && <Stage5Hud hud={hud} />}
          {hud && !paused && mode7 === "land" && <Stage6Hud hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Stage7Hud hud={hud} game={() => gameRef.current} />}
          {hud && <ScopeUI hud={hud} />}
          {hud && !paused && <Panel4UI hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Panel5UI hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Panel6UI hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Panel7UI hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Stage8Hud hud={hud} />}
          {hud && !paused && <Panel8UI hud={hud} game={() => gameRef.current} />}
          {hud && !paused && <Panel9UI hud={hud} game={() => gameRef.current}
            on10={(v) => { gameRef.current?.closePanel4(); if (v === "photo") enterPhoto(); else setView10(v); }} />}
          {hud && <CutsceneUI hud={hud} game={() => gameRef.current} />}
          {hud && <PassedFailed hud={hud} game={() => gameRef.current} />}
          {hud && phoneOpen && !paused && !hud.s4.cutscene && <PhoneUI hud={hud} game={() => gameRef.current} close={() => setPhoneOpen(false)} />}
          {mapOpen && <WorldMap game={() => gameRef.current} onClose={() => { setMapOpen(false); setPaused(false); }} />}
          {hud && settings.fpsMeter && !photo && <FpsMeter10 hud={hud} quality={settings.quality} />}
          {hud && tutorial && !paused && !photo && !hud.s4.cutscene && (
            <Tutorial10 hud={hud} signals={signals} onExit={() => setTutorial(false)}
              onDone={() => {
                setTutorial(false);
                const r = gameRef.current?.tutorialDone10();
                if (r) showToast(r.msg);
                setTimeout(() => void persist(true), 500);
              }} />
          )}
          {trophyToast && !photo && (
            <div key={trophyToast.id} className="pointer-events-none absolute right-3 top-[18%] z-20 w-[min(320px,86vw)]"
              style={{ animation: "bc-fadein .35s cubic-bezier(.16,.8,.3,1) both" }} role="status">
              <div className="flex items-center gap-3 rounded-2xl border border-[#fcd116]/80 bg-[#171204]/94 p-3 shadow-[0_18px_50px_rgba(0,0,0,.65)] backdrop-blur">
                <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-[#fcd116] bg-black/50 text-[#fcd116]">
                  <Ico n="trophy" size={26} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[9px] font-black uppercase tracking-[0.24em] text-[#fcd116]">Tuzo imepatikana · Trophy earned</span>
                  <span className="block text-[14px] font-black leading-tight text-white">{trophyToast.name}</span>
                  <span className="block text-[11px] font-semibold leading-snug text-white/70">{trophyToast.sub}</span>
                </span>
              </div>
            </div>
          )}
          {hud && photo && (
            <PhotoMode10 initial={photo} hud={hud} game={() => gameRef.current}
              onClose={leavePhoto} onFilter={setPhotoFilter}
              onCaptured={() => setTimeout(() => void persist(true), 400)} />
          )}
          {paused && !mapOpen && !photo && (
            <div className="absolute inset-0 z-20 flex overflow-y-auto bg-[#05080c]/70 py-4 backdrop-blur-[6px]">
              <div className="my-auto w-full max-w-[640px] px-6 sm:px-10">
                {pauseView === "main" && (
                  <div style={{ animation: "bc-fadein .35s ease both" }}>
                    <Logo size="sm" />
                    <div className="mb-4 mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                      <span className="text-[#7be495]">TZS {(hud?.cash ?? 0).toLocaleString("en-US")}</span>
                      <span>Stashes {hud?.pickupsFound ?? 0}/{hud?.pickupsTotal ?? 24}</span>
                      <span>{(hud?.distanceKm ?? 0).toFixed(1)} km travelled</span>
                      <span>{hud?.time}</span>
                      <span className="text-[#8ab4ff]">Busted {hud?.busted ?? 0}×</span>
                      <span className="text-[#ff8a7a]">Wasted {hud?.wasted ?? 0}×</span>
                      <span>Carjacks {hud?.carjacks ?? 0}</span>
                      <span className="text-[#8ff2cd]">Benki TZS {(hud?.bank ?? 0).toLocaleString("en-US")}</span>
                      <span>{hud?.visited ?? 0}/{hud?.buildingsTotal ?? 0} buildings entered</span>
                      <span>{hud?.mealsEaten ?? 0} meals · {hud?.itemsBought ?? 0} bought</span>
                      <span>{OUTFIT_NAMES[hud?.outfit ?? "street"] ?? ""}</span>
                      <span className="text-[#fcd116]">Hadithi · {hud?.s4.done.length ?? 0}/63</span>
                      <span>⭐ {hud?.s4.repTitle}</span>
                      <span className="text-[#ff9ec4]">{hud?.s4.dates ?? 0} dates{hud?.s4.girlfriend ? " · ana mpenzi" : ""}</span>
                      <span>{Object.values(hud?.s4.races ?? {}).reduce((a, x) => a + x.wins, 0)} wins</span>
                      <span>{hud?.s4.robberies ?? 0} robberies · {hud?.s4.heists ?? 0} heists</span>
                      <span>{hud?.s4.jobs ?? 0} jobs</span>
                      <span className="text-[#fcd116]">Mitaa {hud?.s5.owned ?? 1}/8 · Wana {hud?.s5.crew ?? 0}/3</span>
                      <span className="text-[#ff8a3d]">Magari {hud?.s6.cars.length ?? 0} · madumu {hud?.s6.jerry ?? 0}</span>
                      <span className="text-[#2ee6c8]">{hud?.s7.craft.length ?? 0} boti na mbawa · {hud?.s7.fishCaught ?? 0} samaki</span>
                      <span className="text-[#8ab4ff]">{hud?.s7.pearls ?? 0}/{hud?.s7.pearlsTotal ?? 12} · {hud?.s7.rings ?? 0}/{hud?.s7.ringsTotal ?? 10} · {hud?.s7.jumps ?? 0} jumps · {hud?.s7.ferryTrips ?? 0} ferry</span>
                      <span className="text-[#7be495]">Mikoa {hud?.s8.discovered.length ?? 1}/9 · alama {hud?.s8.markers.length ?? 0}/36 · {hud?.s8.regionName ?? ""}</span>
                      <span className="text-[#f5d76e]">Safari {hud?.s8.tours ?? 0} · aina {Object.keys(hud?.s8.photos ?? {}).length}/8 · {hud?.s8.busTrips ?? 0} · {hud?.s8.airTrips ?? 0} · {hud?.s8.lakeFerry ?? 0}</span>
                      <span className="text-[#ffb86e]">Nyumba {hud?.s9.homes.length ?? 0}/10 · biashara {hud?.s9.biz.length ?? 0}/8 · zamu {Object.values(hud?.s9.careers ?? {}).reduce((a, c) => a + c.shifts, 0)}</span>
                      <span className="text-[#ff9ec4]">{hud?.s9.married ? "Baraka & Neema Mrema" : hud?.s9.engaged ? "Mmechumbiwa" : "Pete inasubiri"} · {hud?.s9.pets.map((q) => q.name).join(", ") || "bado"} · {hud?.s9.fitness ?? 0}</span>
                      <span className="text-[#fcd116]">Thamani TZS {(hud?.s9.netWorth ?? 0).toLocaleString("en-US")} · BONGO CITY {hud?.s10.completion ?? 0}%</span>
                      <span className="text-[#c9b8ff]">{hud ? trophiesEarned10(hud).length : 0}/{TROPHIES10.length} · {hud?.s10.photosTaken ?? 0} picha · {hud?.s10.epilogue.length ?? 0}/12 · {VERSION10}</span>
                    </div>
                    <nav className="w-[min(470px,88vw)] space-y-0.5" aria-label="Pause menu">
                      <MenuItem accent label="Resume" onClick={() => setPaused(false)} />
                      <MenuItem label="Picha · Photo Mode" sub="Camera, poses, golden hour, keep the shot" onClick={enterPhoto} />
                      <MenuItem label={savedNote || "Save Game"} sub="Position, cash, stashes, clock, settings"
                        onClick={() => void persist(false)} />
                      <MenuItem label="Map · Ramani" sub="Dar to Mwanza — nine regions, every door" onClick={() => setMapOpen(true)} />
                      <MenuItem label="Simu · Phone" sub="Story & replay, watu, SMS, Simu Pesa, mapenzi"
                        onClick={() => { setPaused(false); setPhoneOpen(true); }} />
                      <MenuItem label="Magari Yangu · My Cars" sub="Garage, insurance, Deo delivery, customization"
                        onClick={() => { setPaused(false); gameRef.current?.openPanel6("mycars", "mycars"); }} />
                      <MenuItem label="Bahari na Anga · Sea & Sky" sub="Boats, wings, pearls, fish, ferry and records"
                        onClick={() => { setPaused(false); gameRef.current?.openPanel7("sea", "sea"); }} />
                      <MenuItem label="Barabara Kuu · The Country" sub="Kibaha to Mwanza, safari album, road markers"
                        onClick={() => { setPaused(false); gameRef.current?.openPanel8("country", "country"); }} />
                      <MenuItem label="Maisha Yangu · My Life" sub="Nyumba, biashara, kazi, familia, wanyama, urithi"
                        onClick={() => { setPaused(false); gameRef.current?.openPanel9("life9", "life9"); }} />
                      <MenuItem label="Tuzo · Trophies" sub={hud ? `${trophiesEarned10(hud).length}/${TROPHIES10.length} · shaba hadi tanzanite` : ""}
                        onClick={() => setView10("trophies")} />
                      <MenuItem label="Kukamilika · 100%" sub={hud ? `${hud.s10.completion}% · every category, honestly counted` : ""}
                        onClick={() => setView10("completion")} />
                      <MenuItem label="Siku za Uhuru · Epilogue"
                        sub={hud?.s10.epilogueOpen ? `${hud.s10.epilogue.length}/12 days lived · no timers` : "Twelve days wait after Chapter 6"}
                        onClick={() => setView10("epilogue")} />
                      <MenuItem label="Save Slots · Hifadhi" sub={`Nafasi ${slot} · backups, export, import`} onClick={openSlots} />
                      <MenuItem label="Bag & Wardrobe" sub="Food, medicine, kitenge" onClick={() => setPauseView("bag")} />
                      <MenuItem label="Settings" sub="Graphics, difficulty, accessibility, keys" onClick={() => setView10("settings")} />
                      <MenuItem label="Mafunzo · Tutorial" sub="The first day, taught by doing it"
                        onClick={() => { setPaused(false); beginTutorial(); }} />
                      <MenuItem label="Cheats · Ujanja" sub="Storms, wanted stars, fast travel" onClick={() => setPauseView("cheats")} />
                      <MenuItem label="How to Play" onClick={() => setView10("help")} />
                      <MenuItem label="Credits · Sifa" onClick={() => { gameRef.current?.creditsSeen10(); setView10("credits"); }} />
                      <MenuItem label={driving ? "Repair & Reset Car" : "Back to Boulevard"}
                        onClick={() => { gameRef.current?.resetCar(); setPaused(false); }} />
                      <MenuItem label="Quit to Menu" sub="Saves first" onClick={() => void quitToMenu()} />
                    </nav>
                  </div>
                )}
                {pauseView === "bag" && <BagPanel hud={hud} game={() => gameRef.current} onBack={() => setPauseView("main")} />}
                {pauseView === "cheats" && (
                  <div style={{ animation: "bc-fadein .35s ease both" }}>
                    <h2 className="mb-3 text-xl font-black uppercase italic text-white [text-shadow:0_2px_10px_rgba(0,0,0,.9)]">
                      Cheats · Ujanja
                    </h2>
                    <div className="grid max-h-[56dvh] w-[min(520px,90vw)] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                      {([
                        ["storm", "Summon storm", "Dhoruba, lightning, slick roads"],
                        ["rain", "Make it rain", "Mvua and umbrellas"],
                        ["sun", "Clear skies", "Jua kali again"],
                        ["wanted", "Raise wanted", "Polisi wanakujia"],
                        ["clean", "Wipe record", "Stars gone, police leave"],
                        ["night", "Night city", "21:36, signs glowing"],
                        ["morning", "Morning rush", "07:36, daladala everywhere"],
                        ["kariakoo", "→ Kariakoo", "Fast travel to the market"],
                        ["boulevard", "→ Boulevard", "Fast travel to the coast"],
                        ["cash", "+ TZS 500,000", "Ujanja wa kweli"],
                        ["fed", "Full & healthy", "Pilau imefanya kazi"],
                        ["home", "Friendly house", "Chai na mandazi"],
                        ["bank", "Benki ya Bongo", "Tellers and ATMs"],
                        ["fashion", "Kariakoo Fashion", "Kitenge, kanzu, suits"],
                        ["tower", "Big tower", "Lifts, stairs, rooftop"],
                        ["hotel", "Hotel", "Guests and room service"],
                        ["supermarket", "Supermarket", "Aisles and tills"],
                        ["story", "Next mission", "Follow the gold letter"],
                        ["objective", "Go to objective", "Ujanja wa ramani"],
                        ["arsenal", "Full arsenal", "Salu's whole back room"],
                        ["guns", "→ Salu's yard", "Guns, ammo, armour"],
                        ["neema", "Neema's stall", "Kitenge and trouble"],
                        ["race", "Race start", "Zawadi is waiting"],
                        ["love", "Mapenzi +25", "The market adores you"],
                        ["rep", "⭐ Heshima +30", "Shujaa wa Kariakoo"],
                        ["ch2", "Chapter 2", "Mji ni Wetu? — turf and heists"],
                        ["turf", "Enemy corner", "Start a gang war"],
                        ["hq", "→ Makao", "Crew, income, the map"],
                        ["crew", "Full Wana", "Three crew, rifles ready"],
                        ["komba", "Mzee Komba", "Night market, sniper, grenades"],
                        ["board", "Heist board", "Salu's string, cuts and targets"],
                        ["heli", "SWAT + heli", "The full escalation, good luck"],
                        ["ch3", "Chapter 3", "Magari na Nyumbani — cars and home"],
                        ["garage", "Zawadi Customs", "Paint, neon, engine, insurance"],
                        ["petrol", "Petroli", "Fuel and jerry cans"],
                        ["mycars", "Magari yangu", "Your collection and Deo delivery"],
                        ["dry", "Tanki tupu", "Empty the tank — test jerry cans"],
                        ["ch4", "Chapter 4", "Bahari na Anga — sea and sky"],
                        ["marina", "Marina", "Juma, boats and boat races"],
                        ["bongoyo", "Bongoyo", "Beach houses and volleyball"],
                        ["mbudya", "Mbudya", "Reef, helipad, quiet sand"],
                        ["airstrip", "Airstrip", "Zuhura, Pwani Cub, Kipepeo"],
                        ["boat", "Speedboat", "Simba wa Bahari, full tank"],
                        ["plane", "Pwani Cub", "On the runway, ready"],
                        ["kipepeo", "Kipepeo", "Helicopter on the pad"],
                        ["sky", "Already flying", "85m over the coast, parachutes ready"],
                        ["dive", "The reef", "Underwater at the coral"],
                        ["sea", "Sea & Sky", "Your boats, wings and records"],
                        ["feri", "Ferry tickets", "MV Bongoyo timetable"],
                        ["samaki", "Fish market", "Your crate and today's prices"],
                        ["ch5", "Chapter 5", "Barabara Kuu — the highway home"],
                        ["region:kibaha", "Kibaha", "Pineapples and the weighbridge"],
                        ["region:msolwa", "Msolwa", "The village, farms and goats"],
                        ["region:morogoro", "Morogoro", "Uluguru, Soko Kuu, railway"],
                        ["safari", "Mikumi safari", "Gate, tours and the album"],
                        ["region:dodoma", "Dodoma", "Bunge, vineyards, red earth"],
                        ["region:arusha", "Arusha", "Clock Tower under Meru"],
                        ["region:mwanza", "Mwanza", "Bismarck Rock and Mama's house"],
                        ["region:ukerewe", "Ukerewe", "The island in Lake Victoria"],
                        ["country", "The country", "Nine regions at a glance"],
                        ["ch6", "Chapter 6", "Urithi — the story finale"],
                        ["life9", "Maisha yangu", "Houses, businesses, family, legacy"],
                        ["tajiri", "+ TZS 10,000,000", "Tajiri wa Kariakoo"],
                        ["nyumba9", "Kariakoo Flat", "A house for sale, door and all"],
                        ["gym9", "Chuma Gym", "Bench, sprint, boxing"],
                        ["saluni9", "Saluni ya Bongo", "Fades, dreads, tattoos"],
                        ["makazi9", "Makazi ya wanyama", "Simba is waiting"],
                        ["pete9", "Vito", "Tanzanite rings and the wedding"],
                        ["kazi9", "Kazi za heshima", "Five careers, five ranks"],
                        ["siku9", "⏩ +Siku moja", "Businesses earn a day"],
                        ["machweo10", "Machweo", "Golden hour, clear skies — photo weather"],
                        ["uhuru10", "Uhuru (ujianja)", "Finishes the story and opens Siku za Uhuru"],
                      ] as const).map(([kind, label, sub]) => (
                        <button key={kind} type="button"
                          onClick={() => { gameRef.current?.cheat(kind); setPaused(false); }}
                          className="bc-btn rounded-lg border border-white/18 bg-black/55 px-3.5 py-2.5 text-left backdrop-blur-md transition-colors hover:border-[#fcd116]/70">
                          <span className="block text-[13px] font-black uppercase tracking-wide text-white">{label}</span>
                          <span className="mt-0.5 block text-[10.5px] font-semibold text-white/55">{sub}</span>
                        </button>
                      ))}
                    </div>
                    <button type="button" onClick={() => setPauseView("main")}
                      className="bc-btn mt-3 rounded border border-white/30 bg-black/45 px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.2em] text-white backdrop-blur">
                      <span className="flex items-center gap-1.5"><Ico n="chevL" size={14} sw={2.6} /> Back</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {view10 === "settings" && (
        <Settings10 settings={settings} hud={screen === "game" ? hud : null}
          onChange={(x) => { changeSettings(x); }}
          onBack={() => { setView10(""); if (screen === "game") void persist(true); }} />
      )}
      {view10 === "help" && (
        <Help10 settings={settings} onBack={() => setView10("")}
          onTutorial={screen === "game" ? () => { setView10(""); setPaused(false); beginTutorial(); } : undefined} />
      )}
      {view10 === "slots" && (
        <SaveSlots10 slots={slots} active={slot} inGame={screen === "game"} busy={slotBusy} msg={slotMsg}
          onBack={() => setView10("")}
          onLoad={(n) => void loadSlot(n)} onSaveHere={(n) => void saveHere(n)}
          onNew={(n) => void newGame(n)} onDelete={(n) => void deleteSlot(n)}
          onExport={(n) => void exportSlot(n)} onImport={(n, f) => void importSlot(n, f)}
          onRestore={(n) => void restoreSlot(n)} />
      )}
      {view10 === "credits" && <Credits10 hud={screen === "game" ? hud : null} onBack={() => setView10("")} />}
      {view10 === "trophies" && hud && <Trophies10 hud={hud} onBack={() => setView10("")} />}
      {view10 === "completion" && hud && (
        <Completion10 hud={hud} onBack={() => setView10("")}
          onEpilogue={() => setView10("epilogue")} onTrophies={() => setView10("trophies")} />
      )}
      {view10 === "epilogue" && hud && (
        <Epilogue10UI hud={hud} game={() => gameRef.current} onBack={() => setView10("")}
          onStarted={() => { setView10(""); setPaused(false); }} />
      )}

      {exitConfirm && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 p-5 backdrop-blur-[4px]"
          role="alertdialog" aria-modal="true" aria-label="Leave Bongo City?">
          <div className="w-[min(360px,90vw)] rounded-lg border border-white/15 bg-[#0a0e13]/95 p-4"
            style={{ animation: "bc-fadein .25s ease both" }}>
            <h2 className="text-lg font-black uppercase italic">Unaondoka mjini?</h2>
            <p className="mt-1.5 text-[13px] leading-snug text-white/75">
              {screen === "game"
                ? "Baraka atahifadhiwa pale pale alipo — mji utakusubiri kama ulivyowacha. Your game saves exactly where you're standing before the app closes."
                : "Mji utakusubiri. Bongo City will be right here when you come back."}
            </p>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => void confirmExit()}
                className="bc-btn flex-1 rounded bg-[#c2202e] py-2.5 text-[12px] font-extrabold uppercase tracking-widest text-white">
                Hifadhi &amp; ondoka
              </button>
              <button type="button" onClick={() => setExitConfirm(false)}
                className="bc-btn flex-1 rounded border border-white/35 py-2.5 text-[12px] font-extrabold uppercase tracking-widest">
                Baki mjini
              </button>
            </div>
          </div>
        </div>
      )}

      {portrait && !portraitOk && (
        <div className="absolute inset-0 z-40 overflow-hidden">
          <img src={load1} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35" />
          <div className="relative flex h-full flex-col items-center justify-between px-7 pt-10 pb-safe text-center">
            <Logo />
            <div>
              <svg width="76" height="76" viewBox="0 0 24 24" className="mx-auto text-[#fcd116]"
                style={{ animation: "bc-rotate 1.8s ease-in-out infinite alternate" }} aria-hidden
                fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="7" y="2.5" width="10" height="19" rx="2.4" />
                <line x1="10.5" y1="18.8" x2="13.5" y2="18.8" strokeLinecap="round" />
              </svg>
              <h2 className="mt-5 text-[22px] font-black uppercase italic leading-tight">Geuza simu yako</h2>
              <p className="mx-auto mt-2 max-w-[300px] text-[13.5px] font-semibold leading-snug text-white/80">
                Bongo City is built for landscape, like a real console game. Turn your phone sideways and the city opens up.
              </p>
            </div>
            <button type="button" onClick={() => setPortraitOk(true)}
              className="bc-btn rounded-full border border-white/35 bg-black/40 px-5 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
              Play in portrait anyway
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
