// BONGO CITY — Stage 4 screens: cutscene letterbox, objectives, weapon
// wheel, race/robbery HUD, Salu's back room, dates, jobs, and Baraka's
// phone (story, contacts, SMS, Simu Pesa, races, love).
import { useEffect, useState } from "react";
import {
ITEMS, type GameHandle, type Hud,
} from "./game";
import { CAST, GIRLS, GIRL_INFO, WEAPONS, RACES, MISSIONS, DATE_ACTIVITIES, weaponById } from "./story";
import { TurfPhone } from "./ui5";
import { APPS12, Browser12, PhoneApp12 } from "./phone12";
import { Ico, WeaponIco, StatusIcons, type IconName } from "./icons";
const DATE_ICON: Record<string, IconName> = {
  restaurant: "food", beach: "waves", drive: "car", dance: "headphones", garden: "coffee",
  race: "race", coco: "waves", bongoyo: "ferry", mikumiDate: "tree", bismarckDate: "mountain",
};
const PHONE_WALL: Record<string, string> = {
  baraka: "linear-gradient(155deg,#0b3547 0%,#123a2e 46%,#6e2a3a 78%,#b4531f 100%)",
  deo: "linear-gradient(155deg,#0a3d1e 0%,#14532d 45%,#b4531f 100%)",
  neema: "linear-gradient(155deg,#4a1030 0%,#8e1e4e 48%,#e05c9a 100%)",
  omari: "linear-gradient(155deg,#06283e 0%,#0e5a7a 50%,#38b6d8 100%)",
};
const JOB_ICON: Record<string, IconName> = {
  delivery: "food", taxi: "car", daladala: "bus", boda: "bike", ambulance: "cross",
  fire: "flame", tow: "wrench", forklift: "briefcase", bus: "bus", lorry: "truck",
};

export const tzs4 = (n: number) => `TZS ${n.toLocaleString("en-US")}`;
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}.${Math.floor((s % 1) * 10)}`;
type G = () => GameHandle | null;

export function LoveBar({ v, big = false }: { v: number; big?: boolean }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Mapenzi ${Math.round(v)} kati ya 100`}>
      <span className="text-[#ff7ab0]" style={{ animation: v >= 60 ? "bc-heart 1.1s ease-in-out infinite" : undefined }}><Ico n="heart" size={big ? 16 : 12} fill /></span>
      <div className={`${big ? "h-[9px]" : "h-[6px]"} flex-1 overflow-hidden rounded-full bg-white/15`}>
        <div className="h-full rounded-full bg-gradient-to-r from-[#ff7ab0] to-[#e0346e] transition-[width] duration-500" style={{ width: `${Math.min(100, v)}%` }} />
      </div>
      <span className="text-[10px] font-black tabular-nums text-[#ff9ec4]">{Math.round(v)}</span>
    </div>
  );
}
export const loveLabel = (v: number, gf: boolean) =>
  gf ? "Mpenzi wako" : v >= 75 ? "Anakupenda sana" : v >= 55 ? "Mapenzi yanakua" : v >= 35 ? "Anakuvutia" : v >= 15 ? "Rafiki mpya" : "Mgeni";

// ---------------- objectives, race, robbery ----------------
export function ObjectiveHud({ hud }: { hud: Hud }) {
  const s = hud.s4;
  // The objective reads itself out, then gets out of the way. Tap the
  // chip any time to read it again; it folds itself back up.
  const [open, setOpen] = useState(true);
  useEffect(() => {
    setOpen(true);
    const t = setTimeout(() => setOpen(false), 6500);
    return () => clearTimeout(t);
  }, [s.objective]);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setOpen(false), 6500);
    return () => clearTimeout(t);
  }, [open]);
  if (s.cutscene) return null;
  return (
    <>
      {s.objective && !open && (
        <button type="button" onClick={() => setOpen(true)} aria-label={`Lengo: ${s.objective}. Gusa kusoma tena`}
          className="bc-btn bc-glass-soft absolute left-3 top-[19%] flex items-center gap-1.5 rounded-full !border-[#fcd116]/70 py-1.5 pl-2 pr-3 sm:left-5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fcd116] text-black"
            style={{ transform: `rotate(${s.objDir}rad)` }} aria-hidden><Ico n="nav" size={13} sw={2.6} /></span>
          <span className="text-[11px] font-black tabular-nums text-[#fcd116]">
            {s.objDist >= 1000 ? `${(s.objDist / 1000).toFixed(1)} km` : `${s.objDist} m`}
          </span>
          {s.timer > 0 && <span className={`flex items-center gap-1 text-[11px] font-black tabular-nums ${s.timer < 20 ? "text-[#ff6a5e]" : "text-white/85"}`}><Ico n="timer" size={12} sw={2.4} />{fmtTime(s.timer)}</span>}
        </button>
      )}
      {s.objective && open && (
        <div className="pointer-events-none absolute left-3 top-[19%] max-w-[min(340px,58vw)] sm:left-5" style={{ animation: "bc-obj .4s ease both" }} key={s.objective}>
          {s.missionTitle && (
            <div className="mb-0.5 text-[9.5px] font-black uppercase tracking-[0.28em] text-[#fcd116] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">{s.missionTitle}</div>
          )}
          <div className="bc-glass flex items-start gap-2.5 rounded-2xl px-3 py-2.5">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fcd116] text-black shadow-[0_4px_14px_rgba(252,209,22,.45)]"
              style={{ transform: `rotate(${s.objDir}rad)` }} aria-hidden><Ico n="nav" size={15} sw={2.6} /></span>
            <span className="min-w-0">
              <span className="block text-[13px] font-black leading-tight text-white">{s.objective}</span>
              {s.objectiveSub && <span className="block text-[10.5px] font-bold italic leading-tight text-white/65">{s.objectiveSub}</span>}
              <span className="mt-0.5 block text-[10px] font-black uppercase tracking-widest text-[#fcd116]">
                {s.objDist >= 1000 ? `${(s.objDist / 1000).toFixed(1)} km` : `${s.objDist} m`}
                {s.timer > 0 && <span className={s.timer < 20 ? " text-[#ff6a5e]" : " text-white/85"}> · {fmtTime(s.timer)}</span>}
              </span>
              {s.timer > 0 && s.timerMax > 0 && (
                <span className="mt-1 block h-[4px] w-full overflow-hidden rounded-full bg-white/20">
                  <span className={`block h-full ${s.timer < 20 ? "bg-[#ff2a14]" : "bg-[#fcd116]"}`} style={{ width: `${(s.timer / s.timerMax) * 100}%` }} />
                </span>
              )}
            </span>
          </div>
        </div>
      )}
      {s.bag > 0 && (
        <div className="pointer-events-none absolute left-3 top-[38%] sm:left-5">
          <span className="bc-glass-soft flex items-center gap-1.5 rounded-full !border-[#7be495]/70 px-3 py-1.5 text-[11px] font-black tracking-wide text-[#7be495]">
            <Ico n="bag" size={14} sw={2.3} /> {tzs4(s.bag)} <span className="font-bold text-white/70">— wapoteze polisi</span>
          </span>
        </div>
      )}
      {s.companion && CAST[s.companion] && (
        <div className="pointer-events-none absolute left-3 top-[45%] sm:left-5">
          <span className="bc-glass-soft flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest"
            style={{ borderColor: CAST[s.companion]?.color, color: CAST[s.companion]?.color }}>
            <Ico n="users" size={12} sw={2.4} /> {CAST[s.companion]?.name} yuko nawe
          </span>
        </div>
      )}
      {s.rob && (
        <div className="pointer-events-none absolute left-1/2 top-[22%] w-[min(340px,70vw)] -translate-x-1/2 text-center">
          <div className="mb-1 text-[11px] font-black uppercase tracking-[0.22em] text-[#ffb3a8] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
            {s.rob.label} — baki karibu!
          </div>
          <div className="h-[11px] overflow-hidden rounded-full border border-white/40 bg-black/70">
            <div className="h-full bg-gradient-to-r from-[#fcd116] via-[#ff8a5e] to-[#ff2a14] transition-[width] duration-150" style={{ width: `${s.rob.pct * 100}%` }} />
          </div>
          <div className="mt-1 text-[11px] font-black tabular-nums text-[#7be495] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
            {tzs4(Math.round(s.rob.loot * s.rob.pct))} kwenye mkoba
          </div>
        </div>
      )}
      {s.race && (
        <>
          <div className="pointer-events-none absolute right-3 top-[34%] text-right sm:right-5">
            <div className="font-display text-[44px] italic leading-none text-white [text-shadow:0_3px_0_rgba(0,0,0,.9),0_8px_28px_rgba(0,0,0,.8)]">
              {s.race.pos}<span className="text-[20px] text-white/70">/{s.race.total}</span>
            </div>
            <div className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#fcd116] [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
              {s.race.name} · CP {s.race.cp}/{s.race.cps}{s.race.laps > 1 ? ` · Lap ${s.race.lap}/${s.race.laps}` : ""}
            </div>
            <div className="text-[15px] font-black tabular-nums text-white [text-shadow:0_1px_8px_rgba(0,0,0,.95)]">
              {fmtTime(s.race.time)}{s.race.best > 0 && <span className="ml-2 text-[10px] font-bold text-white/65">bora {fmtTime(s.race.best)}</span>}
            </div>
            {s.race.bet > 0 && <div className="text-[10px] font-black uppercase tracking-widest text-[#7be495]">Dau {tzs4(s.race.bet)}</div>}
          </div>
          {s.race.wrong && (
            <div className="pointer-events-none absolute left-1/2 top-[26%] -translate-x-1/2">
              <span className="rounded bg-[#c2202e]/92 px-4 py-1.5 text-[13px] font-black uppercase tracking-[0.2em] text-white shadow-2xl" style={{ animation: "bc-pulse .5s infinite" }}>
                Njia siyo — wrong way
              </span>
            </div>
          )}
          {s.race.count > 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span key={Math.ceil(s.race.count)} className="font-display italic text-white"
                style={{ fontSize: "clamp(80px,22vw,190px)", animation: "bc-count .9s cubic-bezier(.16,.8,.3,1) both", textShadow: "0 4px 0 rgba(0,0,0,.9), 0 18px 60px rgba(0,0,0,.85)", color: s.race.count < 0.6 ? "#3ddc8e" : "#fcd116" }}>
                {Math.ceil(s.race.count)}
              </span>
            </div>
          )}
        </>
      )}
      {s.aiming && s.weapon === "sniper" && (
        <div className="pointer-events-none absolute inset-0 z-10" aria-hidden
          style={{ background: "radial-gradient(circle at 50% 50%, transparent 0 31vmin, rgba(0,0,0,.55) 34vmin, #000 38vmin)" }}>
          <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" width="72vmin" height="72vmin" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="172" fill="none" stroke="rgba(0,0,0,.9)" strokeWidth="10" />
            <circle cx="200" cy="200" r="166" fill="none" stroke="rgba(160,220,255,.35)" strokeWidth="1.5" />
            <g stroke="rgba(10,14,10,.92)" strokeWidth="2">
              <line x1="200" y1="34" x2="200" y2="366" /><line x1="34" y1="200" x2="366" y2="200" />
            </g>
            <g stroke="rgba(10,14,10,.92)" strokeWidth="5">
              <line x1="200" y1="34" x2="200" y2="110" /><line x1="200" y1="290" x2="200" y2="366" />
              <line x1="34" y1="200" x2="110" y2="200" /><line x1="290" y1="200" x2="366" y2="200" />
            </g>
            {[140, 160, 180, 220, 240, 260].map((v) => (
              <g key={v} stroke="rgba(10,14,10,.9)" strokeWidth="2">
                <line x1={v} y1="194" x2={v} y2="206" /><line x1="194" y1={v} x2="206" y2={v} />
              </g>
            ))}
            <circle cx="200" cy="200" r="3" fill={s.locked ? "#ff2a14" : "rgba(10,14,10,.9)"} />
          </svg>
          <span className="absolute bottom-[13%] left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#aee2ff]">
            Darubini · gusa LENGA kufunga
          </span>
        </div>
      )}
      {s.aiming && s.weapon !== "sniper" && (() => {
        // modern dynamic reticle: the gap breathes with spread, movement
        // and recoil; a locked target turns it red and tightens the ring
        const gap = Math.max(4, Math.min(30, s.spreadPx));
        const col = s.locked ? "#ff2a14" : "rgba(255,255,255,.94)";
        const arm = 11, c = 40;
        return (
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden>
            <svg width="80" height="80" viewBox="0 0 80 80">
              <g stroke={col} strokeWidth="2.4" strokeLinecap="round" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,.95))", transition: "stroke .12s" }}>
                <line x1={c} y1={c - gap - arm} x2={c} y2={c - gap} />
                <line x1={c} y1={c + gap} x2={c} y2={c + gap + arm} />
                <line x1={c - gap - arm} y1={c} x2={c - gap} y2={c} />
                <line x1={c + gap} y1={c} x2={c + gap + arm} y2={c} />
              </g>
              <circle cx={c} cy={c} r={s.locked ? 5 : 1.8} fill={s.locked ? "none" : col}
                stroke={col} strokeWidth="1.8" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,.95))" }} />
            </svg>
          </div>
        );
      })()}
      {(s.hitT > 0.03 || s.killT > 0.03) && (
        <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden
          style={{ opacity: Math.max(s.hitT, s.killT), animation: "bc-hitmark .22s ease-out both" }}>
          <svg width="34" height="34" viewBox="0 0 34 34" className="-translate-x-1/2 -translate-y-1/2">
            <g stroke={s.killT > 0.03 ? "#ff2a14" : "#ffffff"} strokeWidth={s.killT > 0.03 ? 3.4 : 2.6} strokeLinecap="round"
              style={{ filter: "drop-shadow(0 1px 4px rgba(0,0,0,.95))" }}>
              <line x1="6" y1="6" x2="13" y2="13" /><line x1="28" y1="6" x2="21" y2="13" />
              <line x1="6" y1="28" x2="13" y2="21" /><line x1="28" y1="28" x2="21" y2="21" />
            </g>
          </svg>
        </div>
      )}
    </>
  );
}

// ---------------- cutscene ----------------
export function CutsceneUI({ hud, game }: { hud: Hud; game: G }) {
  const c = hud.s4.cutscene;
  if (!c) return null;
  return (
    <div className="absolute inset-0 z-30">
      <div className="absolute inset-x-0 top-0 h-[11dvh] bg-black" style={{ animation: "bc-bar-t .8s cubic-bezier(.2,.8,.3,1) both" }} />
      <div className="absolute inset-x-0 bottom-0 h-[11dvh] bg-black" style={{ animation: "bc-bar-b .8s cubic-bezier(.2,.8,.3,1) both" }} />
      {c.fade > 0.02 && <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: c.fade }} />}
      {c.title && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ animation: "bc-fadein 1s ease both" }}>
          <div className="text-[10px] font-black uppercase tracking-[0.42em] text-[#fcd116] [text-shadow:0_2px_10px_rgba(0,0,0,.95)]">{c.sub}</div>
          <div className="font-display mt-2 uppercase italic leading-none text-white [text-shadow:0_3px_0_rgba(0,0,0,.9),0_14px_44px_rgba(0,0,0,.9)]"
            style={{ fontSize: "clamp(28px,7vw,72px)" }}>{c.title}</div>
          <div className="mt-4 flex h-[4px] w-32 overflow-hidden rounded-full">
            <span className="flex-1 bg-[#1eb53a]" /><span className="w-[3px] bg-[#fcd116]" /><span className="flex-1 bg-[#111418]" /><span className="w-[3px] bg-[#fcd116]" /><span className="flex-1 bg-[#00a3dd]" />
          </div>
        </div>
      )}
      {!c.title && c.choices && (
        <div className="absolute inset-x-0 bottom-[13dvh] flex flex-col items-center px-4" style={{ animation: "bc-fadein .35s ease both" }}>
          {c.prompt && (
            <p className="bc-glass mb-3 max-w-[620px] rounded-2xl px-4 py-2.5 text-center text-[14px] font-bold italic leading-snug text-white">
              {c.name && <span className="mr-2 text-[10px] font-black uppercase not-italic tracking-[0.2em]" style={{ color: c.color }}>{c.name}</span>}
              “{c.prompt}”
            </p>
          )}
          <div className="flex w-[min(680px,94vw)] flex-col gap-2 sm:flex-row">
            {c.choices.map((o, i) => (
              <button key={o.id} type="button" onClick={() => game()?.choose(o.id)}
                aria-label={`Chagua: ${o.text}`}
                className="bc-btn bc-glass flex-1 rounded-2xl !border-[#fcd116]/50 px-4 py-3 text-left transition-colors hover:!border-[#fcd116]">
                <span className="text-[9px] font-black uppercase tracking-[0.28em] text-[#fcd116]">Chaguo {i + 1}{o.hint ? ` · ${o.hint}` : ""}</span>
                <span className="mt-1 block text-[13.5px] font-black leading-snug text-white">“{o.text}”</span>
              </button>
            ))}
          </div>
          <div className="mt-2 text-[9px] font-black uppercase tracking-[0.3em] text-white/60 [text-shadow:0_1px_6px_rgba(0,0,0,.95)]">Hadithi itakukumbuka · the story remembers</div>
        </div>
      )}
      {!c.title && !c.choices && c.text && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[12.5dvh] flex justify-center px-4">
          <div className="bc-glass max-w-[700px] rounded-2xl px-5 py-3 text-center" key={c.text} style={{ animation: "bc-fadein .25s ease both" }}>
            {c.name && (
              <div className="mb-1 flex items-center justify-center gap-2">
                <span className="flex items-end gap-[2.5px]" aria-hidden>
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="w-[3px] rounded-full" style={{ height: 5 + ((i * 7) % 8), background: c.color, animation: `bc-pulse ${0.5 + i * 0.13}s ease-in-out infinite` }} />
                  ))}
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: c.color }}>{c.name}</span>
              </div>
            )}
            <span className="block font-bold leading-snug text-white" style={{ fontSize: "var(--bc-sub, 17px)" }}>{c.text}</span>
          </div>
        </div>
      )}
      <div className="absolute right-4 top-[12.5dvh] flex gap-2">
        {!c.choices && (
          <button type="button" onClick={() => game()?.nextLine()} aria-label="Next line"
            className="bc-btn bc-glass-soft flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white">Endelea <Ico n="chevR" size={12} sw={2.6} /></button>
        )}
        <button type="button" onClick={() => game()?.skipScene()} aria-label="Skip cutscene"
          className="bc-btn bc-glass-soft flex items-center gap-1.5 rounded-full px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Ruka · Skip <Ico n="chevR" size={12} sw={2.6} /><Ico n="chevR" size={12} sw={2.6} className="-ml-2.5" /></button>
      </div>
    </div>
  );
}

// ---------------- weapons ----------------
export function WeaponUI({ hud, game }: { hud: Hud; game: G }) {
  const [wheel, setWheel] = useState(false);
  const s = hud.s4;
  const w = weaponById(s.weapon);
  const owned = WEAPONS.filter((x) => x.id === "fists" || s.weapons[x.id]);
  if (s.cutscene || hud.driving) return null;
  return (
    <>
      <button type="button" onClick={() => setWheel(true)} aria-label={`Silaha: ${w.name}. Fungua gurudumu la silaha`}
        className="bc-btn bc-glass-soft absolute right-3 top-[19%] flex items-center gap-2.5 rounded-2xl px-3 py-2 sm:right-5">
        <span className="flex h-9 w-11 items-center justify-center rounded-xl bg-white/[0.08] text-white"><WeaponIco id={w.id} size={30} /></span>
        <span className="text-left leading-none">
          <span className="block text-[9px] font-black uppercase tracking-[0.18em] text-white/70">{w.name}</span>
          {w.id !== "fists"
            ? <span className={`block text-[15px] font-black tabular-nums ${s.mag === 0 ? "text-[#ff6a5e]" : "text-white"}`}>{s.mag}<span className="text-[10px] text-white/60"> / {s.reserve}</span>{s.reloading && <span className="ml-1 text-[9px] uppercase text-[#fcd116]">inajaza…</span>}</span>
            : <span className="block text-[10px] font-black uppercase text-white/80">Ngumi · fists</span>}
        </span>
        {s.armor > 0 && (
          <span className="ml-1 text-left leading-none">
            <span className="block text-[#8ab4ff]"><Ico n="vest" size={13} sw={2.2} /></span>
            <span className="block text-[12px] font-black tabular-nums text-[#8ab4ff]">{Math.round(s.armor)}</span>
          </span>
        )}
      </button>
      {wheel && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-[3px]"
          onPointerDown={() => setWheel(false)} role="dialog" aria-label="Gurudumu la silaha — weapon wheel">
          <div className="relative h-[min(330px,84dvh)] w-[min(330px,84dvh)]" style={{ animation: "bc-wheel .3s cubic-bezier(.2,.9,.25,1.12) both" }}>
            <div className="bc-glass absolute inset-0 rounded-full" />
            <div className="absolute inset-[13%] rounded-full border border-white/10" aria-hidden />
            <div className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 text-center">
              <div className="flex justify-center text-white"><WeaponIco id={w.id} size={52} /></div>
              <div className="mt-1 text-[12px] font-black uppercase tracking-widest text-[#fcd116]">{w.name}</div>
              <div className="text-[9.5px] font-bold leading-tight text-white/60">{w.note}</div>
              {w.mag > 0 && (
                <div className="mt-1.5 space-y-1 text-left">
                  {([["Nguvu", Math.min(1, w.dmg * w.pellets / 160)], ["Kasi", Math.min(1, 0.12 / Math.max(0.05, w.rate))], ["Umbali", Math.min(1, w.range / 170)], ["Usahihi", Math.max(0.08, 1 - w.spread * 12)]] as [string, number][]).map(([n, v]) => (
                    <div key={n} className="flex items-center gap-1.5">
                      <span className="w-12 text-[8px] font-black uppercase tracking-wider text-white/55">{n}</span>
                      <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-white/15"><span className="block h-full bg-[#fcd116]" style={{ width: `${v * 100}%` }} /></span>
                    </div>
                  ))}
                  <div className="pt-0.5 text-center text-[8.5px] font-black uppercase tracking-widest text-white/55">{w.ammo} · {w.auto ? "auto" : "moja moja"} · mag {w.mag}</div>
                </div>
              )}
            </div>
            {owned.map((x, i) => {
              const ang = (i / owned.length) * Math.PI * 2 - Math.PI / 2;
              const a = s.weapons[x.id];
              return (
                <button key={x.id} type="button" aria-label={`Chagua ${x.name}${a ? `, risasi ${a.mag} na ${a.reserve}` : ""}`}
                  onPointerDown={(e) => { e.stopPropagation(); game()?.equip(x.id); setWheel(false); }}
                  className={`bc-btn absolute flex ${owned.length > 6 ? "h-[60px] w-[60px]" : "h-[74px] w-[74px]"} -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 shadow-xl ${s.weapon === x.id ? "border-[#fcd116] bg-[#fcd116]/22" : "border-white/30 bg-black/70"}`}
                  style={{ left: `${50 + Math.cos(ang) * 37}%`, top: `${50 + Math.sin(ang) * 37}%` }}>
                  <span className="text-white"><WeaponIco id={x.id} size={34} /></span>
                  <span className="mt-0.5 text-[8px] font-black uppercase tracking-wider text-white">{x.name}</span>
                  {a && <span className="text-[9px] font-black tabular-nums text-white/70">{a.mag}/{a.reserve}</span>}
                </button>
              );
            })}
            {owned.length === 1 && (
              <div className="absolute inset-x-6 bottom-5 text-center text-[10px] font-bold text-white/70">
                Bunduki ziko kwa Salu — endelea hadithi au tafuta chumba chake cha nyuma
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ---------------- passed / failed / call ----------------
export function PassedFailed({ hud, game }: { hud: Hud; game: G }) {
  const s = hud.s4;
  return (
    <>
      {s.passed && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-5"
          style={{ background: "radial-gradient(ellipse at center, rgba(20,16,2,.34) 0%, rgba(6,5,2,.86) 80%)", animation: "bc-fate-bg .7s ease both" }}>
          <div className="text-[10px] font-black uppercase tracking-[0.44em] text-[#fcd116]">{s.passed.kind === "mission" ? "Kazi imekamilika" : s.passed.kind === "race" ? "Mbio zimekwisha" : "Imekamilika"}</div>
          <div className="font-display bc-shine mt-2 text-center uppercase italic leading-none"
            style={{ fontSize: "clamp(34px,9vw,92px)", animation: "bc-fate 1.6s cubic-bezier(.16,.8,.3,1) both" }}>
            {s.passed.kind === "mission" ? "Mission Passed" : s.passed.title}
          </div>
          <p className="mt-1 max-w-[520px] text-center text-[12.5px] font-bold leading-snug text-white/75">{s.passed.sub}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {s.passed.reward !== 0 && <span className="rounded-full border border-[#7be495]/70 bg-black/70 px-4 py-1.5 text-[13px] font-black tabular-nums text-[#7be495]">+{tzs4(s.passed.reward)}</span>}
            {s.passed.rep > 0 && <span className="bc-glass-soft flex items-center gap-1.5 rounded-full !border-[#fcd116]/70 px-4 py-1.5 text-[13px] font-black text-[#fcd116]"><Ico n="star" size={14} fill /> Heshima +{s.passed.rep} · {s.repTitle}</span>}
          </div>
          {s.passed.unlocks && <div className="bc-glass mt-3 flex max-w-[540px] items-center gap-2 rounded-2xl px-4 py-2.5 text-center text-[12px] font-extrabold text-[#a8e6ff]"><Ico n="unlock" size={15} className="shrink-0" /> {s.passed.unlocks}</div>}
          <button type="button" onClick={() => game()?.dismissPassed()}
            className="bc-btn mt-6 rounded-full bg-[#fcd116] px-9 py-3 text-[13px] font-black uppercase tracking-[0.22em] text-black shadow-2xl">
            Endelea · Continue
          </button>
        </div>
      )}
      {s.failed && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center px-5"
          style={{ background: "radial-gradient(ellipse at center, rgba(50,6,6,.36) 0%, rgba(10,3,3,.88) 80%)", animation: "bc-fate-bg .7s ease both" }}>
          <div className="text-[10px] font-black uppercase tracking-[0.44em] text-[#ff8a7a]">Imeshindikana</div>
          <div className="font-display mt-2 text-center uppercase italic leading-none text-[#e03428]"
            style={{ fontSize: "clamp(32px,8.5vw,84px)", textShadow: "0 3px 0 rgba(0,0,0,.9), 0 14px 44px rgba(0,0,0,.9)", animation: "bc-fate 1.6s cubic-bezier(.16,.8,.3,1) both" }}>
            Mission Failed
          </div>
          <div className="mt-2 text-[15px] font-black uppercase italic text-white">{s.failed.title}</div>
          <p className="mt-1 max-w-[500px] text-center text-[13px] font-bold leading-snug text-white/80">{s.failed.why}</p>
          <div className="mt-6 flex gap-2.5">
            {s.failed.canRetry && (
              <button type="button" onClick={() => game()?.retryMission()}
                className="bc-btn rounded-full bg-[#fcd116] px-7 py-3 text-[12px] font-black uppercase tracking-[0.18em] text-black shadow-2xl">
                Jaribu tena · Checkpoint
              </button>
            )}
            <button type="button" onClick={() => game()?.abandonMission()}
              className="bc-btn rounded-full border border-white/40 bg-black/60 px-7 py-3 text-[12px] font-black uppercase tracking-[0.18em] text-white">
              Rudi mjini
            </button>
          </div>
        </div>
      )}
      {s.call && (
        <div className="pointer-events-none absolute bottom-[17%] right-3 z-20 w-[min(270px,62vw)] sm:right-5" style={{ animation: "bc-phone .4s cubic-bezier(.2,.9,.3,1.2) both" }}>
          <div className="bc-glass rounded-[1.4rem] p-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[16px] font-black text-black" style={{ background: CAST[s.call.who]?.color ?? "#fcd116" }}>
                {s.call.name.slice(0, 1)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-black text-white">{s.call.name}</span>
                <span className="flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.2em] text-[#3ddc8e]"><Ico n="call" size={11} sw={2.4} /> Simu inaendelea</span>
              </span>
              <span className="ml-auto flex gap-[3px]" aria-hidden>
                {[0, 1, 2, 3].map((i) => <span key={i} className="w-[3px] rounded bg-[#3ddc8e]" style={{ height: 6 + i * 3, animation: `bc-pulse ${0.5 + i * 0.13}s infinite` }} />)}
              </span>
            </div>
            {s.call.text && <p className="mt-2 text-[12px] font-bold italic leading-snug text-white/92">“{s.call.text}”</p>}
          </div>
        </div>
      )}
    </>
  );
}

// ---------------- panels: guns, race, girl, jobs ----------------
export function Sheet({ title, sub, cash, close, children, accent = "#14532d" }: {
  title: string; sub: string; cash: number; close: () => void; children: React.ReactNode; accent?: string;
}) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-safe sm:px-6" style={{ animation: "bc-fadein .25s ease both" }}>
      <div className="bc-glass bc-scroll mb-3 max-h-[86dvh] w-[min(780px,100%)] overflow-y-auto rounded-[1.6rem]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 px-4 py-2.5" style={{ background: `linear-gradient(90deg, ${accent}, #0a1016)` }}>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-black uppercase italic tracking-wide text-white">{title}</div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#fcd116]">{sub}</div>
          </div>
          <div className="shrink-0 text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(cash)}</div>
          <button type="button" aria-label="Funga — close panel" onClick={close}
            className="bc-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 text-white"><Ico n="x" size={15} sw={2.6} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Panel4UI({ hud, game }: { hud: Hud; game: G }) {
  const p = hud.s4.panel4;
  const [msg, setMsg] = useState("");
  const [bet, setBet] = useState(0);
  useEffect(() => { setMsg(""); setBet(0); }, [p?.kind, p?.id]);
  if (!p || !["guns", "race", "girl", "jobs"].includes(p.kind)) return null;
  const s = hud.s4;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const close = () => game()?.closePanel4();

  if (p.kind === "guns") {
    return (
      <Sheet title="Chumba cha Nyuma" sub="Salu wa Ujanja · bei za marafiki, hakuna risiti" cash={hud.cash} close={close} accent="#5c1620">
        <p className="px-4 pt-2 text-center text-[12.5px] font-bold italic text-white/85">“Shujaa! Kila kitu mtu wa soko anaweza kuhitaji. Binamu yangu alileta hizi mwenyewe.”</p>
        {msg && <p className="px-4 pt-1 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
        <div className="grid grid-cols-2 gap-1.5 p-3 lg:grid-cols-4">
          {WEAPONS.filter((w) => w.id !== "fists" && !w.black && w.kind !== "melee").map((w) => {
            const a = s.weapons[w.id];
            return (
              <div key={w.id} className={`rounded-lg border p-3 ${a ? "border-[#fcd116]/60 bg-[#fcd116]/8" : "border-white/15 bg-white/5"}`}>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-16 items-center justify-center rounded-xl bg-white/[0.07] text-white"><WeaponIco id={w.id} size={44} /></span>
                  {a && <span className="flex items-center gap-1 rounded-full bg-[#fcd116] px-2 py-0.5 text-[8.5px] font-black uppercase text-black"><Ico n="check" size={10} sw={3} /> Yako</span>}
                </div>
                <div className="mt-1.5 text-[14px] font-black uppercase text-white">{w.name}</div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-white/50">{w.sw} · mag {w.mag}{w.auto ? " · auto" : ""}</div>
                <p className="mt-1 min-h-[30px] text-[10.5px] font-semibold leading-tight text-white/65">{w.note}</p>
                {a && <div className="text-[11px] font-black tabular-nums text-white/85">Risisi {a.mag} / {a.reserve}</div>}
                <div className="mt-2 flex gap-1.5">
                  {!a
                    ? <button type="button" onClick={() => act(game()?.buyGun(w.id, false))} aria-label={`Nunua ${w.name} kwa ${tzs4(w.price)}`}
                        className={`bc-btn flex-1 rounded-full py-2 text-[11px] font-black tabular-nums ${hud.cash >= w.price ? "bg-[#fcd116] text-black" : "bg-white/12 text-[#ff8a7a]"}`}>{tzs4(w.price)}</button>
                    : <>
                        <button type="button" onClick={() => act(game()?.buyGun(w.id, true))} aria-label={`Nunua risasi za ${w.name}`}
                          className="bc-btn flex-1 rounded-full bg-white/14 py-2 text-[10.5px] font-black text-white">Risisi {tzs4(w.ammoPrice)}</button>
                        <button type="button" onClick={() => game()?.equip(w.id)} aria-label={`Shika ${w.name}`}
                          className="bc-btn rounded-full bg-[#fcd116] px-3 py-2 text-[10.5px] font-black text-black">Shika</button>
                      </>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
          <button type="button" onClick={() => act(game()?.buyArmor())}
            className="bc-btn rounded-full bg-[#2a5cff] px-5 py-2.5 text-[11.5px] font-black uppercase tracking-wider text-white">
            Kizibao cha risasi · {tzs4(180000)} {s.armor > 0 ? `(${Math.round(s.armor)})` : ""}
          </button>
          <span className="text-[10.5px] font-bold text-white/55">Heshima kubwa = bei ndogo. Snaipa, maguruneti na panga? Mzee Komba, usiku.</span>
        </div>
      </Sheet>
    );
  }

  if (p.kind === "race") {
    const r = RACES.find((x) => x.id === p.id) ?? RACES[0];
    if (!r) return null;
    const rec = s.races[r.id];
    const locked = !!r.need && !(s.races[r.need]?.wins);
    return (
      <Sheet title={r.name} sub={`${r.sw} · ${r.rivals + 1} waendeshaji · ${r.laps} lap${r.laps > 1 ? "s" : ""}${r.night ? " · usiku" : ""}`} cash={hud.cash} close={close} accent="#6e2a10">
        <p className="px-4 pt-2.5 text-[12.5px] font-semibold leading-snug text-white/85">{r.blurb}</p>
        {msg && <p className="px-4 pt-1 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
        <div className="grid grid-cols-4 gap-1.5 p-3 text-center">
          {[[`${tzs4(r.prize)}`, "Mshindi"], [`${tzs4(r.entry)}`, "Kuingia"], [rec ? `${rec.wins}` : "0", "Ushindi wako"], [rec?.best ? fmtTime(rec.best) : "—", "Muda bora"]].map(([v, k]) => (
            <div key={k} className="rounded-lg bg-white/6 px-1 py-2">
              <div className="truncate text-[12px] font-black tabular-nums text-white">{v}</div>
              <div className="text-[8.5px] font-black uppercase tracking-widest text-white/50">{k}</div>
            </div>
          ))}
        </div>
        {locked ? (
          <p className="flex items-center justify-center gap-1.5 px-4 pb-4 text-center text-[12.5px] font-extrabold text-[#ffb35e]"><Ico n="lock" size={14} /> Shinda {RACES.find((x) => x.id === r.need)?.name} kwanza — Zawadi anasema heshima kwanza, mbio baadaye.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2 px-3 pb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/60">Dau kwako:</span>
            {[0, 50000, 150000, 400000].map((b) => (
              <button key={b} type="button" onClick={() => setBet(b)} aria-label={b ? `Weka dau ${tzs4(b)}` : "Bila dau"}
                className={`bc-btn rounded-full px-3.5 py-2 text-[11px] font-black tabular-nums ${bet === b ? "bg-[#7be495] text-black" : "border border-white/30 text-white"}`}>
                {b ? tzs4(b) : "Hapana"}
              </button>
            ))}
            <button type="button" onClick={() => act(game()?.startRaceById(r.id, bet))}
              className="bc-btn ml-auto rounded-full bg-[#fcd116] px-7 py-2.5 text-[12px] font-black uppercase tracking-[0.16em] text-black shadow-xl">
              Anza mbio
            </button>
          </div>
        )}
      </Sheet>
    );
  }

  if (p.kind === "girl") {
    const c = CAST[p.id]; const info = GIRL_INFO[p.id];
    if (!c || !info) return null;
    const v = s.love[p.id] ?? 0;
    const gifts = hud.inventory.filter((i) => i.n > 0 && ITEMS[i.id]);
    return (
      <Sheet title={c.full} sub={`${c.role} · ${loveLabel(v, s.girlfriend === p.id)}`} cash={hud.cash} close={close} accent="#6e1440">
        <div className="flex gap-3 px-4 pt-3">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[30px] font-black text-black shadow-xl" style={{ background: `linear-gradient(145deg, ${c.color}, #ffffff66)` }}>
            {c.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <LoveBar v={v} big />
            <p className="mt-1.5 text-[11.5px] font-semibold leading-snug text-white/80">{c.bio}</p>
            <p className="mt-1 text-[10.5px] font-bold text-[#ff9ec4]">Anapenda: {info.loves}</p>
          </div>
        </div>
        {msg && <p className="px-4 pt-2 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
        <div className="px-3 pt-2 text-[9.5px] font-black uppercase tracking-[0.24em] text-white/55">Mpeleke miadi · take her out</div>
        <div className="grid grid-cols-2 gap-1.5 p-3 pt-1.5 sm:grid-cols-3">
          {DATE_ACTIVITIES.map((a) => (
            <button key={a.id} type="button" onClick={() => act(game()?.startDate(p.id, a.id))}
              aria-label={`${a.name} na ${c.name}${a.cost ? `, ${tzs4(a.cost)}` : ", bure"}`}
              className={`bc-btn rounded-lg border px-2.5 py-2 text-left ${hud.cash >= a.cost ? "border-white/15 bg-white/6 hover:border-[#ff7ab0]/80" : "border-white/8 opacity-50"}`}>
              <span className="flex items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff7ab0]/20 text-[#ff9ec4]"><Ico n={DATE_ICON[a.id] ?? "heart"} size={18} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-black text-white">{a.name}</span>
                  <span className="block text-[9.5px] font-semibold text-white/50">{a.en} · mapenzi +{a.love}</span>
                </span>
              </span>
              <span className="mt-1 block text-[9.5px] font-semibold leading-tight text-white/60">{a.blurb}</span>
              <span className="mt-0.5 block text-[11px] font-black tabular-nums text-[#7be495]">{a.cost ? tzs4(a.cost) : "Bure"}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 px-3 pb-3">
          <span className="flex items-center gap-1 text-[9.5px] font-black uppercase tracking-[0.2em] text-white/55"><Ico n="gift" size={13} className="text-[#ff9ec4]" /> Zawadi kutoka mkobani:</span>
          {gifts.length === 0 && <span className="text-[10.5px] font-bold text-white/50">Mkoba mtupu — nunua Kariakoo kwanza (vitenge, chokoleti, matunda…)</span>}
          {gifts.slice(0, 8).map((i) => {
            const it = ITEMS[i.id];
            if (!it) return null;
            return (
              <button key={i.id} type="button" onClick={() => act(game()?.giveGift(p.id, i.id))}
                aria-label={`Mpe ${c.name} ${it.name}`}
                className={`bc-btn rounded-full px-3 py-1.5 text-[10.5px] font-black ${info.gift.includes(i.id) ? "bg-[#ff7ab0] text-black" : "border border-white/30 text-white"}`}>
                {it.name} ×{i.n}{info.gift.includes(i.id) ? " · anapenda" : ""}
              </button>
            );
          })}
          <span className="ml-auto flex gap-1.5">
            <button type="button" onClick={() => { close(); act(game()?.callContact(p.id)); }} className="bc-btn flex items-center gap-1.5 rounded-full bg-white/14 px-4 py-2 text-[10.5px] font-black text-white"><Ico n="call" size={13} /> Mpigie</button>
            <button type="button" onClick={() => act(game()?.textContact(p.id, "love"))} className="bc-btn flex items-center gap-1.5 rounded-full bg-white/14 px-4 py-2 text-[10.5px] font-black text-white"><Ico n="message" size={13} /> Mtumie ujumbe</button>
          </span>
        </div>
      </Sheet>
    );
  }

  const jobs = [
    { id: "delivery", icon: "🍛", name: "Mama Nia's deliveries", sw: "Pilau moto Kariakoo", pay: "TZS 45,000+", blurb: "Hot pilau to two customers. Cold food, cold tips." },
    { id: "taxi", icon: "🚕", name: "Taxi fare", sw: "Abiria wa mjini", pay: "Kwa umbali", blurb: "Pick up a passenger, beat the clock, earn the tip." },
    { id: "daladala", icon: "🚌", name: "Daladala route", sw: "Posta! Posta! Mwisho!", pay: "TZS 80,000", blurb: "Thirty passengers, five stops, one conductor with no fear." },
    { id: "boda", icon: "🏍", name: "Boda courier", sw: "Kifurushi cha haraka", pay: "TZS 60,000", blurb: "An urgent parcel and a city that does not move aside." },
    { id: "ambulance", icon: "🚑", name: "Ambulansi", sw: "King'ora · hospitali", pay: "TZS 140,000", blurb: "Siren on, traffic yields, bring them breathing." },
    { id: "fire", icon: "🚒", name: "Zimamoto", sw: "Moto na uokoaji", pay: "TZS 160,000", blurb: "The ladder truck through Kariakoo gaps." },
    { id: "tow", icon: "🛻", name: "Kukokota", sw: "Tow truck 24h", pay: "TZS 120,000", blurb: "Stranded cars and very bad parking." },
    { id: "forklift", icon: "🏗️", name: "Forklift ya Bandari", sw: "Makontena ya Pili", pay: "TZS 110,000", blurb: "Slow, heavy, exact. The port respects hands." },
    { id: "bus", icon: "🚌", name: "Basi la Mjini", sw: "Kariakoo–Posta–Pwani", pay: "TZS 100,000", blurb: "A real city bus route, stops and all." },
    { id: "lorry", icon: "🚛", name: "Lori la Bandari", sw: "Mzigo mzito", pay: "TZS 150,000", blurb: "Port haulage. Mind the fuel gauge." },
  ];
  return (
    <Sheet title="Kazi za Mjini" sub="Pesa halali · honest money, mostly" cash={hud.cash} close={close}>
      {msg && <p className="px-4 pt-2 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
      <div className="grid grid-cols-2 gap-1.5 p-3">
        {jobs.map((j) => (
          <button key={j.id} type="button" onClick={() => act(game()?.startJob(j.id))} aria-label={`Anza kazi: ${j.name}`}
            className="bc-btn rounded-lg border border-white/15 bg-white/6 p-3 text-left hover:border-[#3ddc8e]/80">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3ddc8e]/16 text-[#3ddc8e]"><Ico n={JOB_ICON[j.id] ?? "briefcase"} size={22} /></span>
            <span className="mt-1 block text-[13px] font-black text-white">{j.name}</span>
            <span className="block text-[9.5px] font-black uppercase tracking-wider text-[#3ddc8e]">{j.sw} · {j.pay}</span>
            <span className="mt-1 block text-[10.5px] font-semibold leading-tight text-white/65">{j.blurb}</span>
          </button>
        ))}
      </div>
      <p className="px-4 pb-3 text-center text-[10.5px] font-bold text-white/55">Kazi za mitaani pia zinatokea zenyewe — wezi wa soko, pochi zilizopotea, bajaj zilizokwama. Heshima inakua ukisaidia.</p>
    </Sheet>
  );
}

// ---------------- the phone ----------------
export function PhoneUI({ hud, game, close }: { hud: Hud; game: G; close: () => void }) {
  const [tab, setTab] = useState("home");
  const [who, setWho] = useState("");
  const [msg, setMsg] = useState("");
  const s = hud.s4;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const baseApps: [string, IconName, string, string][] = [
    ["story", "book", "Hadithi", "#fcd116"], ["people", "users", "Watu", "#3ddc8e"],
    ["sms", "message", "Ujumbe", "#38b6d8"], ["money", "sim", "Simu Pesa", "#1eb53a"],
    ["races", "race", "Mbio", "#ff8a5e"], ["love", "heart", "Mapenzi", "#ff7ab0"],
    ["mitaa", "flag", "Mitaa", "#c2202e"],
  ];
  // every phone leans toward its owner's life: Neema opens on her
  // studio feed, Deo on the road, Omari on the lake and the ledger
  const pins: Record<string, string[]> = {
    baraka: ["gram", "chat", "klabu", "browser"],
    deo: ["ramani", "bet", "chat", "tok"],
    neema: ["gram", "soko", "biashara", "chat"],
    omari: ["biashara", "ramani", "chat", "news"],
  };
  const pinned = pins[hud.char12.id] ?? [];
  const apps = [...baseApps, ...APPS12].sort((a, b) =>
    (pinned.includes(a[0]) ? 0 : 1) - (pinned.includes(b[0]) ? 0 : 1));
  const next = MISSIONS[s.mission];
  return (
    <div className={tab === "browser"
      ? "absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4"
      : "absolute bottom-2 right-2 z-40 sm:bottom-4 sm:right-5"}
      style={{ animation: "bc-phone .38s cubic-bezier(.2,.9,.3,1.15) both" }}>
      <div className={`flex flex-col overflow-hidden border-[6px] border-[#1a212b] bg-[#080d14] shadow-[0_28px_80px_rgba(0,0,0,.85),inset_0_0_0_1px_rgba(255,255,255,.08)] ${tab === "browser"
        ? "h-[min(94dvh,620px)] w-[min(97vw,1080px)] rounded-[1.6rem]"
        : "h-[min(640px,96dvh)] w-[min(440px,94vw)] rounded-[2.4rem]"}`}>
        <div className="relative shrink-0 px-5 pb-2 pt-2" style={{ background: PHONE_WALL[hud.char12.id] ?? PHONE_WALL.baraka }}>
          <div className="absolute left-1/2 top-[5px] flex h-[16px] w-[76px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-2" aria-hidden>
            <span className="h-[6px] w-[6px] rounded-full bg-[#1c2a38] ring-1 ring-white/15" />
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[10px] font-black tabular-nums text-white">{hud.time}</span>
            <span className="flex items-center gap-1.5 text-white/90">
              <span className="text-[8px] font-black uppercase tracking-[0.16em]">BongoTel</span>
              <StatusIcons />
            </span>
          </div>
          <div className="mt-2.5 flex items-end justify-between">
            <span className="text-[26px] font-black tabular-nums leading-none text-white">{hud.time}</span>
            <span className="flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 text-[8.5px] font-black uppercase tracking-wider text-[#fcd116]">
              <Ico n="star" size={10} fill /> {s.repTitle}
            </span>
          </div>
          <div className="mt-1 truncate text-[10px] font-extrabold text-white/90">
            {CAST[hud.char12.id]?.full ?? "Baraka Mrema"} · {hud.place} · {tzs4(hud.cash)}
          </div>
        </div>
        <div className={tab === "browser" ? "min-h-0 flex-1 px-3 py-2.5" : "bc-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2.5"}>
          {tab === "browser" && <Browser12 />}
          {tab !== "browser" && <PhoneApp12 tab={tab} hud={hud} game={game} close={close} setMsg={setMsg} go={(t) => { setTab(t); setMsg(""); }} />}
          {msg && <p className="mb-2 rounded-lg bg-[#fcd116]/15 px-3 py-1.5 text-center text-[10.5px] font-extrabold text-[#fcd116]">{msg}</p>}
          {tab === "home" && (
            <>
              <button type="button" onClick={() => setTab("story")} className="bc-btn mb-2.5 w-full rounded-2xl border border-[#fcd116]/50 bg-gradient-to-br from-[#2a2206] to-[#12100a] p-3 text-left">
                <span className="text-[8.5px] font-black uppercase tracking-[0.26em] text-[#fcd116]">{s.mission >= 19 ? "Chapter 3 · Magari na Nyumbani" : s.mission >= 10 ? "Chapter 2 · Mji ni Wetu?" : "Chapter 1 · Mgeni Mjini"} — {s.done.length}/{MISSIONS.length}</span>
                <span className="mt-0.5 block text-[15px] font-black italic text-white">{next ? `${next.letter} · ${next.title}` : "Chapter 3 imekamilika!"}</span>
                <span className="block text-[10px] font-bold leading-tight text-white/65">{next ? next.brief.sw : "Mji ni wako, Baraka. Cheza tena kazi, kimbia mbio, mpende mtu."}</span>
              </button>
              {(s.unread > 0 || s.objective) && (
                <button type="button" onClick={() => { if (s.unread > 0) { setTab("sms"); game()?.markRead(); } }}
                  className="bc-btn mb-2.5 flex w-full items-start gap-2.5 rounded-2xl border border-white/14 bg-white/[0.08] p-2.5 text-left backdrop-blur">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#38b6d8] text-white"><Ico n={s.unread > 0 ? "message" : "nav"} size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between text-[8.5px] font-black uppercase tracking-widest text-white/55">
                      <span>{s.unread > 0 ? "Ujumbe" : "Lengo"}</span><span>sasa hivi</span>
                    </span>
                    <span className="block truncate text-[11.5px] font-extrabold text-white">
                      {s.unread > 0 ? `Ujumbe ${s.unread} mpya unasubiri` : s.objective}
                    </span>
                  </span>
                </button>
              )}
              <div className="grid grid-cols-5 gap-1">
                {apps.map(([id, icon, name, color]) => (
                  <button key={id} type="button" onClick={() => { setTab(id); setMsg(""); if (id === "sms") game()?.markRead(); }}
                    aria-label={name} className="bc-btn relative flex flex-col items-center gap-1.5 rounded-[1.3rem] py-2.5 transition active:scale-90">
                    <span className="flex h-[52px] w-[52px] items-center justify-center rounded-[16px] text-white shadow-[0_10px_22px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.45),inset_0_-8px_14px_rgba(0,0,0,.25)]" style={{ background: `linear-gradient(150deg, ${color}, ${color}b0 55%, ${color}70)` }}><Ico n={icon} size={24} sw={2.1} /></span>
                    <span className="w-full truncate text-center text-[9px] font-bold text-white/90">{name}</span>
                    {id === "sms" && s.unread > 0 && <span className="absolute right-2 top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#ff2a14] px-1 text-[9px] font-black text-white">{s.unread}</span>}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-center">
                {[[`${s.dates}`, "Miadi"], [`${s.robberies + s.heists}`, "Wizi"], [`${Object.values(s.races).reduce((a, r) => a + r.wins, 0)}`, "Mbio"], [`${s.jobs}`, "Kazi"]].map(([v, k]) => (
                  <div key={k} className="rounded-xl bg-white/6 py-1.5">
                    <span className="block text-[15px] font-black tabular-nums text-white">{v}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/50">{k}</span>
                  </div>
                ))}
              </div>
              {(s.objective || s.job) && (
                <button type="button" onClick={() => { game()?.quitActivity(); close(); }}
                  className="bc-btn mt-2.5 w-full rounded-full border border-[#ff6a5e]/60 py-2 text-[10px] font-black uppercase tracking-widest text-[#ff8a7a]">
                  Acha kinachoendelea · quit activity
                </button>
              )}
            </>
          )}
          {tab === "story" && (
            <div className="space-y-1.5">
              <div className="text-[9px] font-black uppercase tracking-[0.26em] text-[#fcd116]">Chapter 1 · Mgeni Mjini — Chapter 2 · Mji ni Wetu? — Chapter 3 · Magari na Nyumbani</div>
              {MISSIONS.map((m, i) => {
                const done = s.done.includes(m.id); const cur = i === s.mission;
                return (
                  <div key={m.id} className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${cur ? "border-[#fcd116]/80 bg-[#fcd116]/10" : done ? "border-white/12 bg-white/5" : "border-white/8 bg-black/30 opacity-55"}`}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[14px] font-black text-black" style={{ background: done || cur ? m.color : "#3a424c" }}>{done ? <Ico n="check" size={16} sw={3} /> : m.letter}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-black text-white">{done || cur ? m.title : `Kazi ya ${i + 1} — bado`}</span>
                      <span className="block truncate text-[9.5px] font-bold text-white/55">{done || cur ? m.brief.sw : "Hadithi itakufikia"}</span>
                    </span>
                    {cur && <button type="button" onClick={() => { game()?.gotoMarker("mission"); close(); }} aria-label="Nenda kwenye kazi" className="bc-btn flex shrink-0 items-center gap-1 rounded-full bg-[#fcd116] px-3 py-1.5 text-[9.5px] font-black text-black"><Ico n="nav" size={11} sw={2.6} /> GPS</button>}
                    {done && <button type="button" onClick={() => { act(game()?.replayMission(m.id)); close(); }} aria-label={`Cheza tena ${m.title}`} className="bc-btn flex shrink-0 items-center gap-1 rounded-full border border-white/35 px-3 py-1.5 text-[9.5px] font-black text-white"><Ico n="refresh" size={11} sw={2.4} /> Tena</button>}
                  </div>
                );
              })}
            </div>
          )}
          {tab === "mitaa" && <TurfPhone hud={hud} game={game} close={close} />}
          {tab === "people" && !who && (
            <div className="space-y-1.5">
              {s.met.map((id) => CAST[id]).filter(Boolean).map((c) => c && (
                <button key={c.id} type="button" onClick={() => setWho(c.id)} aria-label={c.full}
                  className="bc-btn flex w-full items-center gap-2.5 rounded-xl bg-white/6 p-2.5 text-left">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[16px] font-black text-black" style={{ background: c.color }}>{c.name.slice(0, 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-black text-white">{c.full}{s.girlfriend === c.id ? " · mpenzi" : ""}</span>
                    <span className="block truncate text-[9.5px] font-bold text-white/55">{c.role}</span>
                    {GIRL_INFO[c.id] && <LoveBar v={s.love[c.id] ?? 0} />}
                  </span>
                  <span className="text-white/40"><Ico n="chevR" size={16} /></span>
                </button>
              ))}
              <p className="pt-1 text-center text-[9.5px] font-bold text-white/45">Watu wapya wanajitokeza hadithi inavyoendelea</p>
            </div>
          )}
          {tab === "people" && who && CAST[who] && (
            <div>
              <button type="button" onClick={() => setWho("")} className="bc-btn mb-2 flex items-center gap-0.5 text-[10px] font-black uppercase tracking-widest text-[#38b6d8]"><Ico n="chevL" size={13} sw={2.6} /> Watu</button>
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-full text-[24px] font-black text-black" style={{ background: CAST[who]?.color }}>{CAST[who]?.name.slice(0, 1)}</span>
                <div className="min-w-0">
                  <div className="text-[15px] font-black leading-tight text-white">{CAST[who]?.full}</div>
                  <div className="text-[9.5px] font-black uppercase tracking-wider text-white/55">{CAST[who]?.role} · {CAST[who]?.phone}</div>
                </div>
              </div>
              {GIRL_INFO[who] && <div className="mt-2"><LoveBar v={s.love[who] ?? 0} big /></div>}
              <p className="mt-2 text-[11px] font-semibold leading-snug text-white/75">{CAST[who]?.bio}</p>
              <button type="button" onClick={() => { act(game()?.callContact(who)); close(); }}
                className="bc-btn mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#1eb53a] py-2.5 text-[12px] font-black uppercase tracking-widest text-white"><Ico n="call" size={15} /> Mpigie simu</button>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {([["hi", "Habari"], ["date", GIRL_INFO[who] ? "Twende miadi" : "Twende"], ["love", "Maneno matamu"], ["sorry", "Samahani"]] as [string, string][]).map(([k, label]) => (
                  <button key={k} type="button" onClick={() => act(game()?.textContact(who, k))}
                    className="bc-btn rounded-full border border-white/25 py-2 text-[10.5px] font-black text-white">{label}</button>
                ))}
              </div>
              <button type="button" onClick={() => { game()?.gotoMarker(CAST[who]?.home ?? "kariakoo"); close(); }}
                className="bc-btn mt-2 flex w-full items-center justify-center gap-1.5 rounded-full border border-[#fcd116]/60 py-2 text-[10.5px] font-black uppercase tracking-widest text-[#fcd116]"><Ico n="nav" size={13} /> Nenda alipo</button>
            </div>
          )}
          {tab === "sms" && (
            <div className="space-y-1.5">
              {s.msgs.length === 0 && <p className="py-6 text-center text-[11px] font-bold text-white/50">Hakuna ujumbe bado. Mji bado unakujua.</p>}
              {[...s.msgs].reverse().map((m, i) => (
                <div key={i} className="flex items-end gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-black text-black" style={{ background: CAST[m.from]?.color ?? "#888" }}>
                    {(CAST[m.from]?.name ?? "?").slice(0, 1)}
                  </span>
                  <span className="min-w-0 max-w-[85%] rounded-2xl rounded-bl-md bg-white/[0.1] px-3 py-2">
                    <span className="block text-[9.5px] font-black" style={{ color: CAST[m.from]?.color ?? "#fff" }}>{CAST[m.from]?.full ?? m.from}</span>
                    <span className="block text-[11.5px] font-semibold leading-snug text-white/95">{m.text}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
          {tab === "money" && (
            <div>
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#177a3c] via-[#14532d] to-[#08281a] p-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[8.5px] font-black uppercase tracking-[0.26em] text-[#7be495]"><Ico n="sim" size={13} /> Simu Pesa</span>
                  <span className="text-[8.5px] font-black uppercase tracking-widest text-white/60">Baraka Mrema</span>
                </div>
                <div className="mt-1 text-[22px] font-black tabular-nums text-white">{tzs4(hud.bank)}</div>
                <div className="text-[10px] font-bold text-white/70">Mfukoni: {tzs4(hud.cash)}{s.bag > 0 ? ` · mkoba ${tzs4(s.bag)}` : ""}</div>
              </div>
              {[50000, 200000, 1000000].map((a) => (
                <div key={a} className="mt-2 flex gap-1.5">
                  <button type="button" onClick={() => act(game()?.bankTx("deposit", a))} className="bc-btn flex-1 rounded-full bg-[#1eb53a]/85 py-2 text-[10.5px] font-black tabular-nums text-white">Weka {tzs4(a)}</button>
                  <button type="button" onClick={() => act(game()?.bankTx("withdraw", a))} className="bc-btn flex-1 rounded-full border border-white/30 py-2 text-[10.5px] font-black tabular-nums text-white">Toa {tzs4(a)}</button>
                </div>
              ))}
              <div className="mt-3 rounded-2xl border border-white/14 bg-white/[0.06] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase tracking-[0.22em] text-white/60">Mkopo wa benki</span>
                  <span className={`text-[11px] font-black tabular-nums ${hud.char12.loan > 0 ? "text-[#ffb35e]" : "text-[#7be495]"}`}>
                    {hud.char12.loan > 0 ? `Deni ${tzs4(hud.char12.loan)}` : "Hakuna deni"}
                  </span>
                </div>
                <p className="mt-1 text-[9.5px] font-semibold leading-snug text-white/55">
                  Mkopo hadi TZS 500,000, riba 12% kwa wiki. Mtaji wa biashara: {tzs4(hud.char12.capital)}.
                </p>
                <div className="mt-2 flex gap-1.5">
                  {[100000, 300000].map((a) => (
                    <button key={a} type="button" onClick={() => act(game()?.loan12("borrow", a))}
                      className="bc-btn flex-1 rounded-full border border-[#fcd116]/60 py-2 text-[10px] font-black tabular-nums text-[#fcd116]">
                      Kopa {tzs4(a)}
                    </button>
                  ))}
                  <button type="button" onClick={() => act(game()?.loan12("repay", hud.char12.loan))}
                    className="bc-btn flex-1 rounded-full bg-[#1eb53a]/85 py-2 text-[10px] font-black text-white">
                    Lipa deni
                  </button>
                </div>
              </div>
              <p className="mt-3 text-center text-[9.5px] font-bold leading-snug text-white/50">Benki ya Bongo — pesa benki ni salama; polisi wakikukamata, mfuko ndio unaumia.</p>
            </div>
          )}
          {tab === "races" && (
            <div className="space-y-1.5">
              {RACES.map((r) => {
                const rec = s.races[r.id]; const locked = !!r.need && !(s.races[r.need]?.wins);
                return (
                  <div key={r.id} className={`rounded-xl p-2.5 ${locked ? "bg-black/35 opacity-60" : "bg-white/6"}`}>
                    <div className="flex items-center gap-2">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${locked ? "bg-white/8 text-white/50" : "bg-[#ff8a5e]/20 text-[#ffab8a]"}`}><Ico n={locked ? "lock" : "race"} size={18} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-black text-white">{r.name}</span>
                        <span className="block text-[9.5px] font-bold text-white/55">{tzs4(r.prize)} · ushindi {rec?.wins ?? 0}{rec?.best ? ` · bora ${fmtTime(rec.best)}` : ""}{locked ? ` · shinda ${RACES.find((x) => x.id === r.need)?.name} kwanza` : ""}</span>
                      </span>
                      {!locked && <button type="button" onClick={() => { game()?.gotoMarker(r.start); close(); }} aria-label={`Nenda ${r.name}`} className="bc-btn flex shrink-0 items-center gap-1 rounded-full bg-[#fcd116] px-3 py-1.5 text-[9.5px] font-black text-black"><Ico n="nav" size={11} sw={2.6} /> GPS</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {tab === "love" && (
            <div className="space-y-1.5">
              {GIRLS.map((id) => {
                const c = CAST[id]; const info = GIRL_INFO[id]; const met = s.met.includes(id);
                if (!c || !info) return null;
                return (
                  <div key={id} className={`rounded-xl p-2.5 ${met ? "bg-white/6" : "bg-black/35 opacity-60"}`}>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[16px] font-black text-black" style={{ background: met ? c.color : "#3a424c" }}>{met ? c.name.slice(0, 1) : "?"}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-black text-white">{met ? c.full : "Bado hamjakutana…"}</span>
                        <span className="block truncate text-[9.5px] font-bold text-white/55">{met ? `${loveLabel(s.love[id] ?? 0, s.girlfriend === id)} · anapenda ${info.loves.split(",")[0]?.toLowerCase()}` : "Mji una watu wengi, Baraka"}</span>
                      </span>
                      {met && <button type="button" onClick={() => { game()?.gotoMarker(info.meet); close(); }} aria-label={`Nenda kwa ${c.name}`} className="bc-btn flex shrink-0 items-center gap-1 rounded-full bg-[#ff7ab0] px-3 py-1.5 text-[9.5px] font-black text-black">Nenda <Ico n="chevR" size={11} sw={2.8} /></button>}
                    </div>
                    {met && <div className="mt-1.5"><LoveBar v={s.love[id] ?? 0} /></div>}
                  </div>
                );
              })}
              <p className="pt-1 text-center text-[9.5px] font-bold leading-snug text-white/50">Miadi, zawadi za Kariakoo na simu huongeza mapenzi. Kumpuuza au kutoka na mwingine — wanasikia, Baraka. Mji mdogo.</p>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-around border-t border-white/12 bg-black/60 px-4 pb-safe pt-2">
          <button type="button" aria-label="Simu — nyumbani" onClick={() => { setTab("home"); setWho(""); }}
            className={`bc-btn flex h-10 w-10 items-center justify-center rounded-full ${tab === "home" ? "bg-white/14 text-white" : "text-white/70"}`}><Ico n="home" size={19} /></button>
          <button type="button" aria-label="Funga simu" onClick={close}
            className="bc-btn flex h-9 items-center justify-center rounded-full border border-white/30 px-5 text-[10px] font-black uppercase tracking-widest text-white">Funga</button>
          <button type="button" aria-label="Ujumbe" onClick={() => { setTab("sms"); game()?.markRead(); }}
            className={`bc-btn relative flex h-10 w-10 items-center justify-center rounded-full ${tab === "sms" ? "bg-white/14 text-white" : "text-white/70"}`}>
            <Ico n="message" size={19} />
            {s.unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-[#ff2a14]" />}
          </button>
        </div>
      </div>
    </div>
  );
}
