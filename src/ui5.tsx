// BONGO CITY — Stage 5 screens: the turf map app, Makao (crew + income),
// Salu's heist planning board with crew cuts, Mzee Komba's night market,
// Sergeant Kweka, gang-war and heist HUD, and the sniper scope.
import { useEffect, useState } from "react";
import type { GameHandle, Hud } from "./game";
import { WEAPONS } from "./story";
import { DEALER_ITEMS, GANGS, HEISTS, HEIST_CREW, TURFS } from "./story5";
import { Sheet, tzs4 } from "./ui4";

type G = () => GameHandle | null;
const CREW_NAMES = ["Sefu", "Aisha", "Doto"];
const CREW_COST = [250000, 600000, 1200000];

// ---------------- HUD: war, heist, helicopter, attacks ----------------
export function Stage5Hud({ hud }: { hud: Hud }) {
  const s = hud.s5;
  if (hud.s4.cutscene) return null;
  return (
    <>
      {s.war && (
        <div className="pointer-events-none absolute left-1/2 top-[13%] w-[min(420px,72vw)] -translate-x-1/2" style={{ animation: "bc-obj .35s ease both" }}>
          <div className="rounded-lg border bg-black/68 px-3.5 py-2 shadow-2xl backdrop-blur-[3px]" style={{ borderColor: s.war.color }}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-[0.18em]" style={{ color: s.war.color }}>
                🚩 {s.war.kind === "defend" ? "Linda kona" : "Vita vya mtaa"}
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-white/80">
                Wimbi {s.war.wave}/{s.war.waves} · {s.war.left} wamebaki
              </span>
            </div>
            <div className="mt-0.5 truncate text-[14px] font-black italic text-white">{s.war.name}</div>
            <div className="mt-1.5 h-[7px] overflow-hidden rounded-full bg-white/18">
              <div className="h-full bg-[#fcd116] transition-[width] duration-300" style={{ width: `${Math.round(s.war.pct * 100)}%` }} />
            </div>
            {s.war.away > 0 && (
              <div className="mt-1 text-center text-[11px] font-black uppercase tracking-widest text-[#ff6a5e]" style={{ animation: "bc-pulse .6s infinite" }}>
                ⚠ Rudi kwenye duara — {s.war.away}s
              </div>
            )}
          </div>
        </div>
      )}
      {s.heist && (s.heist.phase === "cams" || s.heist.phase === "vault") && (
        <div className="pointer-events-none absolute bottom-[24%] left-1/2 w-[min(400px,70vw)] -translate-x-1/2">
          <div className="rounded-lg border border-[#ff5040]/80 bg-black/72 px-3.5 py-2 shadow-2xl backdrop-blur-[3px]">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.18em]">
              <span className="text-[#ff8a7a]">{s.heist.phase === "cams" ? "📷 Kamera zinakufa" : "💰 Mifuko inajaa"}</span>
              <span className="text-white/80">{s.heist.approach === "quiet" ? "Kimya" : "Kelele"} · yako {tzs4(s.heist.net)}</span>
            </div>
            <div className="mt-1.5 h-[9px] overflow-hidden rounded-full bg-white/18">
              <div className="h-full bg-gradient-to-r from-[#ff5040] to-[#fcd116] transition-[width] duration-150" style={{ width: `${Math.round(s.heist.pct * 100)}%` }} />
            </div>
          </div>
        </div>
      )}
      {s.attack && !s.war && (
        <div className="pointer-events-none absolute left-1/2 top-[13%] -translate-x-1/2">
          <span className="rounded-full border-2 border-[#ff2a14] bg-black/78 px-4 py-1.5 text-[11px] font-black uppercase tracking-widest text-[#ff8a7a] shadow-2xl"
            style={{ animation: "bc-pulse .8s infinite" }}>
            🚩 {s.attack.name} inashambuliwa — {s.attack.secs}s
          </span>
        </div>
      )}
      {(s.heli || s.swat || s.tires) && (
        <div className="pointer-events-none absolute right-3 top-[30%] flex flex-col items-end gap-1.5 sm:right-5">
          {s.heli && (
            <div className="w-[132px] rounded-lg border border-white/35 bg-black/68 px-2.5 py-1.5 shadow-xl">
              <div className="text-[9px] font-black uppercase tracking-[0.18em] text-white/85">🚁 Helikopta {s.heliLock > 0.45 ? "· imekuona" : "· inakutafuta"}</div>
              <div className="mt-1 h-[5px] overflow-hidden rounded-full bg-white/20">
                <div className={`h-full transition-[width] duration-150 ${s.heliLock > 0.45 ? "bg-[#ff2a14]" : "bg-[#f5d76e]"}`} style={{ width: `${Math.round(s.heliLock * 100)}%` }} />
              </div>
              <div className="mt-0.5 text-[8px] font-bold text-white/55">Chuchumaa kivulini kuivunja</div>
            </div>
          )}
          {s.swat && <span className="rounded-full border border-[#8ab4ff]/80 bg-[#0a1428]/85 px-3 py-1 text-[9.5px] font-black uppercase tracking-widest text-[#a8c4ff]">🛡️ SWAT</span>}
          {s.tires && <span className="rounded-full border border-[#ff6a5e]/80 bg-black/78 px-3 py-1 text-[9.5px] font-black uppercase tracking-widest text-[#ff8a7a]">⚠ Matairi yamepasuka</span>}
        </div>
      )}
    </>
  );
}

/** The sniper scope: a real lens over a real zoom. */
export function ScopeUI({ hud }: { hud: Hud }) {
  if (!hud.s4.aiming || hud.s4.weapon !== "sniper" || hud.s4.cutscene) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at center, transparent 31%, rgba(0,0,0,0.55) 36%, #000 41%)" }} />
      <div className="absolute left-1/2 top-1/2 h-[74dvh] w-[74dvh] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-black/90 shadow-[inset_0_0_60px_rgba(0,0,0,.7)]" />
      <div className="absolute left-1/2 top-[13dvh] h-[74dvh] w-px -translate-x-1/2 bg-black/85" />
      <div className="absolute left-1/2 top-1/2 h-px w-[74dvh] -translate-x-1/2 bg-black/85" />
      {[0.18, 0.32, 0.68, 0.82].map((f) => (
        <span key={f} className="absolute left-1/2 h-[9px] w-[2px] -translate-x-1/2 bg-black/85" style={{ top: `calc(13dvh + ${f * 74}dvh)` }} />
      ))}
      <span className={`absolute left-1/2 top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black ${hud.s4.locked ? "bg-[#ff2a14]" : "bg-transparent"}`} />
      <span className="absolute bottom-[7dvh] left-1/2 -translate-x-1/2 text-[9px] font-black uppercase tracking-[0.3em] text-white/60">Snaipa · pumzi moja</span>
    </div>
  );
}

// ---------------- panels ----------------
function GangLegend({ hud }: { hud: Hud }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {Object.values(GANGS).map((g) => {
        const n = TURFS.filter((t) => hud.s5.turf[t.id] === g.id).length;
        return (
          <div key={g.id} className="rounded-lg border p-2" style={{ borderColor: `${g.color}88`, background: `${g.dark}66` }}>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm" style={{ background: g.color }} />
              <span className="truncate text-[10.5px] font-black uppercase text-white">{g.name}</span>
            </div>
            <div className="mt-0.5 text-[9px] font-bold text-white/60">{g.leader} · kona {n}/8</div>
          </div>
        );
      })}
    </div>
  );
}

export function Panel5UI({ hud, game }: { hud: Hud; game: G }) {
  const p = hud.s4.panel4;
  const [msg, setMsg] = useState("");
  const [heistId, setHeistId] = useState("benki");
  const [approach, setApproach] = useState("quiet");
  const [driver, setDriver] = useState("zawadi");
  const [tech, setTech] = useState("salu");
  const [gunman, setGunman] = useState("pili");
  useEffect(() => { setMsg(""); }, [p?.kind, p?.id]);
  if (!p || !["hq", "heists", "dealer", "kweka", "turf"].includes(p.kind)) return null;
  const s = hud.s5;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const close = () => game()?.closePanel4();
  const note = msg && <p className="px-4 pt-1.5 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>;

  if (p.kind === "turf") {
    const t = TURFS.find((q) => q.id === p.id) ?? TURFS[0];
    if (!t) return null;
    const g = GANGS[s.turf[t.id] ?? t.owner];
    const mine = (s.turf[t.id] ?? t.owner) === "kariakoo";
    return (
      <Sheet title={`🚩 ${t.name}`} sub={`${g?.name ?? ""} · ${g?.leader ?? ""}`} cash={hud.cash} close={close} accent={g?.dark ?? "#222"}>
        <p className="px-4 pt-2.5 text-[12.5px] font-semibold leading-snug text-white/88">{t.blurb}</p>
        <p className="px-4 pt-1 text-[11px] font-semibold italic leading-snug text-white/60">{g?.blurb}</p>
        {note}
        <div className="grid grid-cols-3 gap-1.5 p-3 text-center">
          {[[tzs4(t.income), "Mapato / mara"], [`${"⚔".repeat(t.strength)}`, "Nguvu ya kona"], [mine ? "Yako ✓" : g?.name ?? "", "Mmiliki"]].map(([v, k]) => (
            <div key={k} className="rounded-lg bg-white/6 py-2">
              <span className="block truncate px-1 text-[12.5px] font-black text-white">{v}</span>
              <span className="text-[8.5px] font-black uppercase tracking-widest text-white/50">{k}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 px-3 pb-3.5">
          {!mine ? (
            <button type="button" onClick={() => act(game()?.attackTurf(t.id))} aria-label={`Shambulia ${t.name}`}
              className="bc-btn flex-1 rounded-full bg-[#c2202e] py-3 text-[12px] font-black uppercase tracking-widest text-white">
              ⚔ Shambulia kona — vita vya mtaa
            </button>
          ) : (
            <span className="flex-1 rounded-full border border-[#fcd116]/60 py-3 text-center text-[11px] font-black uppercase tracking-widest text-[#fcd116]">
              🚩 Njano — mashuhuda hapa hawapigi simu
            </span>
          )}
          <button type="button" onClick={() => game()?.openPanel5("hq", "hq")}
            className="bc-btn rounded-full border border-white/35 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-white">Ramani yote</button>
        </div>
        <p className="px-4 pb-3 text-[10px] font-bold text-white/50">Baki kwenye duara, maliza mawimbi, na kona inabadili rangi. Wana wako wanapigana nawe — ajiri na uwasilishe silaha makao.</p>
      </Sheet>
    );
  }

  if (p.kind === "hq") {
    return (
      <Sheet title="🚩 Makao ya Wana wa Kariakoo" sub={`Kona ${s.owned}/8 · mapato ${tzs4(s.incomeRate)} kwa mara`} cash={hud.cash} close={close} accent="#6e5a06">
        {note}
        <div className="space-y-2.5 p-3">
          <GangLegend hud={hud} />
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#7be495]/50 bg-[#0a2a1c]/70 p-3">
            <span className="min-w-0 flex-1">
              <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-[#7be495]">Pot ya mitaa</span>
              <span className="block text-[19px] font-black tabular-nums text-white">{tzs4(s.pot)}</span>
              <span className="text-[9.5px] font-bold text-white/55">Kona zako zinalipa zenyewe. Heshima kubwa, malipo makubwa.</span>
            </span>
            <button type="button" onClick={() => act(game()?.collectIncome())} disabled={s.pot <= 0}
              className="bc-btn rounded-full bg-[#1eb53a] px-6 py-3 text-[11.5px] font-black uppercase tracking-widest text-white disabled:opacity-40">💰 Chukua pesa</button>
          </div>
          <div className="rounded-lg bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[#fcd116]">Wana wako · {s.crew}/3</span>
              <span className="text-[9.5px] font-bold text-white/60">{s.crewArmed === 2 ? "Rifeli 🎯" : s.crewArmed === 1 ? "Bastola 🔫" : "Mikono 👊"} · {s.crewFollowing ? "wanafuata" : "makao"}</span>
            </div>
            <div className="mt-2 flex gap-1.5">
              {CREW_NAMES.map((n, i) => (
                <span key={n} className={`flex-1 rounded-lg py-2 text-center text-[11px] font-black ${i < s.crew ? "bg-[#fcd116] text-black" : "bg-white/8 text-white/40"}`}>
                  {i < s.crew ? `🚩 ${n}` : n}
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {s.crew < 3 && (
                <button type="button" onClick={() => act(game()?.recruitCrew())}
                  className="bc-btn flex-1 rounded-full bg-[#fcd116] py-2.5 text-[11px] font-black uppercase tracking-wider text-black">
                  Ajiri {CREW_NAMES[s.crew]} · {tzs4(CREW_COST[s.crew] ?? 0)}
                </button>
              )}
              {s.crew > 0 && s.crewArmed < 2 && (
                <button type="button" onClick={() => act(game()?.armCrew())}
                  className="bc-btn flex-1 rounded-full bg-[#c2202e] py-2.5 text-[11px] font-black uppercase tracking-wider text-white">
                  {s.crewArmed === 0 ? "🔫 Silaha za Wana · TZS 500,000" : "🎯 Rifeli · TZS 1,100,000"}
                </button>
              )}
              {s.crew > 0 && (
                <button type="button" onClick={() => act(game()?.crewToggle())}
                  className="bc-btn rounded-full border border-white/35 px-4 py-2.5 text-[11px] font-black uppercase tracking-wider text-white">
                  {s.crewFollowing ? "Baki makao" : "Nifuateni"}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[9.5px] font-bold text-white/50">Wana wanafuata, wanapanda gari nawe, wanashika milango vitani — na wakibaki makao, wanalinda mitaa inayoshambuliwa.</p>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {TURFS.map((t) => {
              const g = GANGS[s.turf[t.id] ?? t.owner];
              const mine = (s.turf[t.id] ?? t.owner) === "kariakoo";
              return (
                <button key={t.id} type="button" onClick={() => { game()?.gotoTurf(t.id); close(); }}
                  aria-label={`${t.name}, ${g?.name}. Nenda`}
                  className="bc-btn flex items-center gap-2 rounded-lg border p-2.5 text-left" style={{ borderColor: `${g?.color}77`, background: `${g?.dark}55` }}>
                  <span className="h-8 w-2.5 shrink-0 rounded" style={{ background: g?.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-black text-white">{mine ? "🚩 " : ""}{t.name}</span>
                    <span className="block truncate text-[9px] font-bold text-white/60">{g?.name} · {tzs4(t.income)} · {"⚔".repeat(t.strength)}</span>
                  </span>
                  <span className="shrink-0 text-[9px] font-black uppercase text-white/70">GPS ▸</span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[9.5px] font-bold text-white/50">Vita {s.warsWon} umeshinda · {s.defenses} umelinda · {s.warsLost} umepoteza — ramani kamili iko kwenye ramani ya mji 🗺️</p>
        </div>
      </Sheet>
    );
  }

  if (p.kind === "heists") {
    const h = HEISTS.find((q) => q.id === heistId) ?? HEISTS[0];
    if (!h) return null;
    const picks = { driver, tech, gunman } as Record<string, string>;
    const setters = { driver: setDriver, tech: setTech, gunman: setGunman } as Record<string, (v: string) => void>;
    const cuts = Object.entries(picks).reduce((a, [role, id]) => a + ((HEIST_CREW[role] ?? []).find((c) => c.id === id)?.cut ?? 0), 0);
    const gross = Math.round(h.loot * (approach === "loud" ? 1.1 : 1));
    return (
      <Sheet title="🧵 Bodi ya Mpango" sub="Salu · uzi, sehemu na hatima" cash={hud.cash} close={close} accent="#5c1410">
        <p className="px-4 pt-2 text-center text-[12px] font-bold italic text-white/85">“Chagua lengo, chagua timu, chagua kelele. Mimi nitashika uzi.”</p>
        {note}
        <div className="space-y-2.5 p-3">
          <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-4">
            {HEISTS.map((q) => (
              <button key={q.id} type="button" onClick={() => setHeistId(q.id)} aria-label={q.name}
                className={`bc-btn rounded-lg border p-2.5 text-left ${q.id === heistId ? "border-[#ff5040] bg-[#ff5040]/14" : "border-white/15 bg-white/5"}`}>
                <span className="block text-[11.5px] font-black leading-tight text-white">{q.name}</span>
                <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-wider text-white/55">{q.sw}</span>
                <span className="mt-1 block text-[12px] font-black tabular-nums text-[#7be495]">{tzs4(q.loot)}</span>
                {s.heistsDone.includes(q.id) && <span className="text-[8.5px] font-black uppercase text-[#fcd116]">✓ Umeifanya</span>}
              </button>
            ))}
          </div>
          <p className="text-[11.5px] font-semibold leading-snug text-white/80">{h.blurb}</p>
          <div className="flex gap-1.5" role="group" aria-label="Njia — approach">
            {[["quiet", "🤫 Kimya", "Kamera kwanza, polisi polepole"], ["loud", "💥 Kelele", "Mlango unavunjika, +10% mifukoni"]].map(([id, label, sub]) => (
              <button key={id} type="button" onClick={() => setApproach(id ?? "quiet")} aria-pressed={approach === id}
                className={`bc-btn flex-1 rounded-lg border p-2.5 text-left ${approach === id ? "border-[#fcd116] bg-[#fcd116]/12" : "border-white/15 bg-white/5"}`}>
                <span className="block text-[12.5px] font-black text-white">{label}</span>
                <span className="block text-[9.5px] font-bold text-white/60">{sub}</span>
              </button>
            ))}
          </div>
          {(["driver", "tech", "gunman"] as const).map((role) => (
            <div key={role}>
              <div className="mb-1 text-[9px] font-black uppercase tracking-[0.22em] text-[#ff8a7a]">
                {role === "driver" ? "🏁 Dereva — gari na uokaji" : role === "tech" ? "📷 Mtaalamu — kamera na hazina" : "🔫 Mpiganaji — mlango"}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(HEIST_CREW[role] ?? []).map((c) => (
                  <button key={c.id} type="button" onClick={() => setters[role]?.(c.id)} aria-pressed={picks[role] === c.id}
                    aria-label={`${c.name}, ${c.role}, asilimia ${c.cut}`}
                    className={`bc-btn rounded-lg border p-2 text-left ${picks[role] === c.id ? "border-[#fcd116] bg-[#fcd116]/12" : "border-white/15 bg-white/5"}`}>
                    <span className="block truncate text-[11px] font-black text-white">{c.name}</span>
                    <span className="block text-[9px] font-black text-[#fcd116]">{"★".repeat(c.skill)} · {c.cut}%</span>
                    <span className="mt-0.5 block text-[8.5px] font-semibold leading-tight text-white/55">{c.note}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-black/50 p-3">
            <span className="min-w-0 flex-1 text-[11px] font-bold text-white/75">
              Mifukoni <b className="text-white">{tzs4(gross)}</b> · timu inachukua <b className="text-[#ff8a7a]">{cuts}%</b> · yako{" "}
              <b className="text-[15px] text-[#7be495]">{tzs4(Math.round(gross * (1 - cuts / 100)))}</b>
              <span className="block text-[9.5px] text-white/50">Awamu: kamera → hazina → gari la dereva → mahali pa kushusha, bila polisi nyuma yako.</span>
            </span>
            <button type="button" onClick={() => act(game()?.startHeist5(heistId, approach, driver, tech, gunman))}
              className="bc-btn rounded-full bg-[#c2202e] px-7 py-3 text-[12px] font-black uppercase tracking-widest text-white">Anza mpango ▸</button>
          </div>
        </div>
      </Sheet>
    );
  }

  if (p.kind === "dealer") {
    const stock = WEAPONS.filter((w) => w.black || w.kind === "melee");
    return (
      <Sheet title="🌙 Mzee Komba — Soko la Giza" sub="Taslimu tu · hakuna majina · 19:30–05:30" cash={hud.cash} close={close} accent="#24301c">
        <p className="px-4 pt-2 text-center text-[12.5px] font-bold italic text-white/85">“Duka safi kwa nyakati chafu. Usibembeleze, mwanangu.”</p>
        {note}
        <div className="grid grid-cols-2 gap-1.5 p-3 lg:grid-cols-4">
          {stock.map((w) => {
            const a = hud.s4.weapons[w.id];
            return (
              <div key={w.id} className={`rounded-lg border p-3 ${a ? "border-[#9ab86a]/70 bg-[#9ab86a]/10" : "border-white/15 bg-white/5"}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[30px] leading-none">{w.icon}</span>
                  {a && <span className="rounded-full bg-[#9ab86a] px-2 py-0.5 text-[8.5px] font-black uppercase text-black">Yako ✓</span>}
                </div>
                <div className="mt-1.5 text-[14px] font-black uppercase text-white">{w.name}</div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-white/50">{w.sw}</div>
                <p className="mt-1 min-h-[34px] text-[10.5px] font-semibold leading-tight text-white/65">{w.note}</p>
                {a && w.mag > 0 && <div className="text-[11px] font-black tabular-nums text-white/85">{a.mag} / {a.reserve}</div>}
                <div className="mt-2 flex gap-1.5">
                  {!a ? (
                    <button type="button" onClick={() => act(game()?.buyDealer(w.id))} aria-label={`Nunua ${w.name}`}
                      className={`bc-btn flex-1 rounded-full py-2 text-[11px] font-black tabular-nums ${hud.cash >= w.price ? "bg-[#9ab86a] text-black" : "bg-white/12 text-[#ff8a7a]"}`}>{tzs4(w.price)}</button>
                  ) : (
                    <>
                      {w.ammoPrice > 0 && (
                        <button type="button" onClick={() => act(game()?.buyDealer(w.id))}
                          className="bc-btn flex-1 rounded-full bg-white/14 py-2 text-[10.5px] font-black text-white">Risisi {tzs4(w.ammoPrice)}</button>
                      )}
                      <button type="button" onClick={() => game()?.equip(w.id)}
                        className="bc-btn flex-1 rounded-full bg-[#9ab86a] px-3 py-2 text-[10.5px] font-black text-black">Shika</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-1.5 px-3 pb-3.5 lg:grid-cols-4">
          {DEALER_ITEMS.map((it) => (
            <div key={it.id} className="rounded-lg border border-white/15 bg-white/5 p-3">
              <span className="text-[24px] leading-none">{it.icon}</span>
              <div className="mt-1 text-[12px] font-black text-white">{it.name}</div>
              <div className="text-[8.5px] font-black uppercase tracking-wider text-white/50">{it.en}
                {it.id === "plates" && s.plates ? ` · una ${s.plates}` : ""}{it.id === "kit" && s.kits ? ` · una ${s.kits}` : ""}</div>
              <p className="mt-1 min-h-[30px] text-[10px] font-semibold leading-tight text-white/65">{it.note}</p>
              <button type="button" onClick={() => act(game()?.buyDealer(it.id))} aria-label={`Nunua ${it.name}`}
                className="bc-btn mt-2 w-full rounded-full bg-white/14 py-2 text-[10.5px] font-black tabular-nums text-white">{tzs4(it.price)}</button>
            </div>
          ))}
        </div>
      </Sheet>
    );
  }

  // Kweka
  return (
    <Sheet title="★ Sajini Kweka" sub="Mafaili mepesi · wiki tulivu · biashara" cash={hud.cash} close={close} accent="#4a3a10">
      <p className="px-4 pt-2.5 text-center text-[12.5px] font-bold italic text-white/85">“Nyota inapotea kwa bei, Baraka. Wiki inakuwa tulivu kwa bei kubwa zaidi.”</p>
      {note}
      <div className="space-y-2 p-3">
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white/5 p-3">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-black text-white">Futa nyota sasa {"★".repeat(hud.wanted) || "— hakuna"}</span>
            <span className="text-[10px] font-bold text-white/60">Vizuizi vinasahau barabara yako, helikopta inapoteza macho. Pia inafanya kazi kwa simu katikati ya msako (B).</span>
          </span>
          <button type="button" onClick={() => act(game()?.bribe())} disabled={!hud.wanted}
            className="bc-btn rounded-full bg-[#e8c86a] px-6 py-3 text-[11.5px] font-black uppercase tracking-widest text-black disabled:opacity-40">📲 Lipa Kweka</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white/5 p-3">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-black text-white">Wiki tulivu {s.payoff > 0 ? `· inaendelea (${Math.ceil(s.payoff)}h)` : ""}</span>
            <span className="text-[10px] font-bold text-white/60">Kila ripoti inafika polepole wakati Kweka amelipwa — nyota zinapanda kwa nusu ya kasi.</span>
          </span>
          <button type="button" onClick={() => act(game()?.payoff())}
            className="bc-btn rounded-full border border-[#e8c86a]/80 px-6 py-3 text-[11.5px] font-black uppercase tracking-widest text-[#e8c86a]">🤫 TZS 900,000</button>
        </div>
        <p className="text-center text-[9.5px] font-bold text-white/50">Umemlipa mara {s.bribes}. Lema anajua sauti yake na bei zake — kamba iko mkononi mwake.</p>
      </div>
    </Sheet>
  );
}

// ---------------- the phone's turf app ----------------
export function TurfPhone({ hud, game, close }: { hud: Hud; game: G; close: () => void }) {
  const s = hud.s5;
  const [msg, setMsg] = useState("");
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  return (
    <div className="space-y-1.5">
      <div className="text-[9px] font-black uppercase tracking-[0.26em] text-[#fcd116]">Mitaa · kona {s.owned}/8 ni njano</div>
      {msg && <p className="rounded-lg bg-[#fcd116]/15 px-3 py-1.5 text-center text-[10.5px] font-extrabold text-[#fcd116]">{msg}</p>}
      {s.attack && <p className="rounded-lg border border-[#ff2a14] px-3 py-1.5 text-center text-[10.5px] font-black text-[#ff8a7a]">🚩 {s.attack.name} inashambuliwa — {s.attack.secs}s</p>}
      {/* Escape tools first — nobody scrolls a turf list mid-chase. */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button type="button" onClick={() => act(game()?.bribe())} disabled={!hud.wanted}
          className="bc-btn rounded-xl bg-[#e8c86a] py-2.5 text-[10px] font-black uppercase tracking-wider text-black disabled:opacity-40">★ Lipa Kweka</button>
        <button type="button" onClick={() => act(game()?.usePlate())} disabled={!s.plates}
          className="bc-btn rounded-xl bg-white/12 py-2.5 text-[10px] font-black uppercase tracking-wider text-white disabled:opacity-40">🪪 Namba ({s.plates})</button>
        <button type="button" onClick={() => act(game()?.useKit())} disabled={!s.kits}
          className="bc-btn rounded-xl bg-white/12 py-2.5 text-[10px] font-black uppercase tracking-wider text-white disabled:opacity-40">🩹 Dawa ({s.kits})</button>
        <button type="button" onClick={() => act(game()?.crewToggle())} disabled={!s.crew}
          className="bc-btn rounded-xl bg-white/12 py-2.5 text-[10px] font-black uppercase tracking-wider text-white disabled:opacity-40">🚩 Wana {s.crewAlive}/{s.crew}</button>
      </div>
      {TURFS.map((t) => {
        const g = GANGS[s.turf[t.id] ?? t.owner];
        const mine = (s.turf[t.id] ?? t.owner) === "kariakoo";
        return (
          <button key={t.id} type="button" onClick={() => { game()?.gotoTurf(t.id); close(); }}
            aria-label={`${t.name}, ${g?.name}`}
            className="bc-btn flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left" style={{ borderColor: `${g?.color}66`, background: `${g?.dark}44` }}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-black text-black" style={{ background: g?.color }}>{mine ? "🚩" : "⚔"}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-black text-white">{t.name}</span>
              <span className="block truncate text-[9px] font-bold text-white/60">{g?.name} · {tzs4(t.income)} · {"⚔".repeat(t.strength)}</span>
            </span>
            <span className="shrink-0 text-[9px] font-black text-white/70">GPS ▸</span>
          </button>
        );
      })}
      <p className="pt-1 text-center text-[9px] font-bold text-white/45">
        Pot makao {tzs4(s.pot)} · mapato {tzs4(s.incomeRate)} kwa mara{s.payoff > 0 ? " · 🤫 wiki tulivu" : ""}
      </p>
    </div>
  );
}
