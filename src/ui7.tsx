// BONGO CITY — Stage 7 screens: breath and flight gauges, the marina,
// MV Bongoyo's timetable, the fish market, Zuhura's airstrip, fishing,
// boat races and touch controls for sea and sky.
import { useState, type PointerEvent as RPE, type ReactNode } from "react";
import type { GameHandle, Hud, Input } from "./game";
import { BOAT_RACES7, CRAFTS7, FERRY_STOPS7, FISH7 } from "./story7";
import { Sheet, tzs4 } from "./ui4";

type G = () => GameHandle | null;
const fishDef = (id: string) => FISH7.find((f) => f.id === id) ?? FISH7[0] as (typeof FISH7)[number];

function Bar({ label, v, color, text }: { label: string; v: number; color: string; text: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.16em]">
        <span className="text-white/80">{label}</span>
        <span className="tabular-nums text-white">{text}</span>
      </div>
      <div className="mt-1 h-[8px] overflow-hidden rounded-full bg-white/18" role="meter"
        aria-label={`${label} ${text}`} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full transition-[width] duration-200" style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: color }} />
      </div>
    </div>
  );
}

export function Stage7Hud({ hud, game }: { hud: Hud; game: G }) {
  const s = hud.s7;
  if (hud.s4.cutscene) return null;
  const air = s.mode === "plane" || s.mode === "heli";
  return (
    <>
      {s.underwater && (
        <div className="pointer-events-none absolute inset-0 z-[5]"
          style={{ background: "radial-gradient(ellipse at center, rgba(10,90,120,.12) 40%, rgba(3,34,56,.55) 100%)" }} />
      )}
      {(s.mode === "swim" || s.fishing) && (
        <div className="absolute bottom-[30%] left-3 z-10 w-[158px] sm:left-5">
          {s.mode === "swim" && (
            <div className={`rounded-lg border bg-[#03141f]/78 px-2.5 py-2 shadow-xl backdrop-blur-[3px] ${s.breath < 26 ? "border-[#ff5040]" : "border-[#2ee6c8]/50"}`}
              style={s.breath < 26 ? { animation: "bc-pulse .6s infinite" } : undefined}>
              <Bar label="🫧 Pumzi" v={s.breath} text={`${s.breath}%`}
                color={s.breath < 26 ? "#ff2a14" : s.breath < 55 ? "#fcd116" : "#2ee6c8"} />
              <div className="mt-1.5 flex justify-between text-[9.5px] font-black uppercase tracking-wider text-white/75">
                <span>{s.underwater ? "🤿 Chini" : "🏊 Juu ya maji"}</span>
                <span className="tabular-nums text-[#8ff2dd]">{s.depth.toFixed(1)} m</span>
              </div>
              <div className="mt-0.5 text-[8.5px] font-bold uppercase tracking-wider text-white/50">
                🦪 {s.pearls}/{s.pearlsTotal} · 💰 {s.chests}/{s.chestsTotal}
              </div>
            </div>
          )}
        </div>
      )}
      {(s.mode === "boat" || air || s.mode === "ferry" || s.mode === "fall" || s.mode === "chute") && (
        <div className="absolute bottom-[31%] left-3 z-10 w-[168px] sm:left-5">
          <div className="rounded-lg border border-white/25 bg-black/68 px-2.5 py-2 shadow-xl backdrop-blur-[3px]">
            <div className="truncate text-[10px] font-black uppercase tracking-wider text-white">
              {s.mode === "ferry" ? "⛴ MV Bongoyo" : s.mode === "fall" || s.mode === "chute"
                ? s.chuteOpen ? "🪂 Mwavuli wa kitenge" : "↓ Unaruka!"
                : `${s.craftName}${s.owned ? " · yako" : ""}`}
            </div>
            {(s.mode === "boat" || air) && (
              <div className="mt-1.5 space-y-1.5">
                <Bar label="⛽ Mafuta" v={s.fuel} text={`${s.fuel}%`}
                  color={s.fuel <= 15 ? "#ff2a14" : s.fuel < 35 ? "#fcd116" : "#3ddc8e"} />
                {s.damage > 2 && <Bar label="🔧 Uharibifu" v={s.damage} text={`${s.damage}%`} color="#ff8a3d" />}
              </div>
            )}
            {(air || s.mode === "fall" || s.mode === "chute") && (
              <div className="mt-1.5 grid grid-cols-2 gap-1 text-center">
                <div className="rounded bg-white/10 px-1 py-1">
                  <div className="text-[7.5px] font-black uppercase tracking-widest text-white/55">Urefu</div>
                  <div className="text-[14px] font-black tabular-nums leading-none text-[#8ab4ff]">{s.altitude}<span className="text-[8px]">m</span></div>
                </div>
                <div className="rounded bg-white/10 px-1 py-1">
                  <div className="text-[7.5px] font-black uppercase tracking-widest text-white/55">Kupanda</div>
                  <div className={`text-[14px] font-black tabular-nums leading-none ${s.vspeed < -7 ? "text-[#ff8a7a]" : "text-[#7be495]"}`}>
                    {s.vspeed > 0 ? "+" : ""}{s.vspeed.toFixed(1)}
                  </div>
                </div>
              </div>
            )}
            {s.mode === "ferry" && (
              <div className="mt-1 text-[9.5px] font-black uppercase tracking-wider text-[#aee2f2]">
                → {FERRY_STOPS7.find((q) => q.id === s.ferry.dest)?.name ?? ""}
                {s.ferry.secs > 0 ? ` · inaondoka ${s.ferry.secs}s` : " · baharini"}
              </div>
            )}
            <div className="mt-1.5 border-t border-white/12 pt-1 text-[8.5px] font-bold uppercase tracking-wider text-white/60">
              {s.sea} · upepo {s.wind} · mawimbi {s.waves.toFixed(1)}m
            </div>
            {air && <div className="text-[8.5px] font-bold uppercase tracking-wider text-white/50">✈ pete {s.rings}/{s.ringsTotal} · 🪂 {s.chutes}</div>}
          </div>
        </div>
      )}
      {s.mode === "fall" && (
        <button type="button" onClick={() => game()?.openChute7()}
          aria-label="Open the kitenge parachute"
          className="bc-btn absolute bottom-[38%] left-1/2 z-20 -translate-x-1/2 rounded-full border-2 border-[#fcd116] bg-[#5c1030]/85 px-6 py-3 text-[14px] font-black uppercase tracking-wide text-white shadow-2xl"
          style={{ animation: "bc-pulse .7s infinite" }}>
          🪂 Fungua mwavuli ({s.chutes})
        </button>
      )}
      {s.fishing && (
        <div className="absolute bottom-4 left-1/2 z-20 w-[min(380px,88vw)] -translate-x-1/2 pb-safe">
          <div className="rounded-xl border border-[#2ee6c8]/55 bg-[#03141f]/88 px-3.5 py-3 shadow-2xl backdrop-blur-md">
            <div className="text-center text-[12.5px] font-black text-white">{s.fishing.msg}</div>
            {s.fishing.phase === "reel" && (
              <div className="mt-2 space-y-1.5">
                <Bar label="Mstari · tension" v={s.fishing.tension} text={`${s.fishing.tension}%`}
                  color={s.fishing.tension > 78 ? "#ff2a14" : s.fishing.tension > 55 ? "#fcd116" : "#2ee6c8"} />
                <Bar label={`🎣 ${s.fishing.fish}`} v={s.fishing.progress} text={`${s.fishing.progress}%`} color="#7be495" />
                <p className="text-center text-[9px] font-bold uppercase tracking-wider text-white/55">
                  Shikilia VUTA · acha samaki akimbia
                </p>
              </div>
            )}
            <div className="mt-2.5 flex gap-2">
              {s.fishing.phase === "bite" && (
                <button type="button" onClick={() => game()?.fishing7("hook")} aria-label="Hook the fish now"
                  className="bc-btn flex-1 rounded-full bg-[#fcd116] py-2.5 text-[13px] font-black uppercase text-black"
                  style={{ animation: "bc-pulse .45s infinite" }}>🎣 Vuta sasa!</button>
              )}
              {s.fishing.phase === "reel" && (
                <button type="button" aria-label="Hold to reel the fish in"
                  onPointerDown={(e) => { e.preventDefault(); game()?.fishing7("reelOn"); }}
                  onPointerUp={() => game()?.fishing7("reelOff")}
                  onPointerLeave={() => game()?.fishing7("reelOff")}
                  onContextMenu={(e) => e.preventDefault()}
                  className="bc-btn flex-1 select-none rounded-full border-2 border-[#2ee6c8] bg-[#06403a] py-3 text-[13px] font-black uppercase text-white">
                  🎣 Shikilia · Vuta
                </button>
              )}
              {s.fishing.phase === "done" && (
                <button type="button" onClick={() => game()?.fishing7("again")} aria-label="Cast again"
                  className="bc-btn flex-1 rounded-full bg-[#2ee6c8] py-2.5 text-[12px] font-black uppercase text-black">🎣 Tena</button>
              )}
              {(s.fishing.phase === "wait" || s.fishing.phase === "cast") && (
                <div className="flex flex-1 items-center justify-center rounded-full border border-white/20 py-2.5 text-[11px] font-black uppercase tracking-widest text-white/70"
                  style={{ animation: "bc-pulse 1.6s infinite" }}>…unasubiri</div>
              )}
              <button type="button" onClick={() => game()?.fishing7("quit")} aria-label="Stop fishing"
                className="bc-btn rounded-full border border-white/35 px-4 py-2.5 text-[11px] font-black uppercase text-white">Acha</button>
            </div>
          </div>
        </div>
      )}
      {s.race7 && (
        <div className="pointer-events-none absolute left-1/2 top-[13%] z-10 -translate-x-1/2 text-center">
          {s.race7.count > 0 ? (
            <div key={Math.ceil(s.race7.count)} className="font-display text-[64px] leading-none text-[#2ee6c8]"
              style={{ animation: "bc-count .9s ease both", textShadow: "0 3px 0 rgba(0,0,0,.9), 0 12px 40px rgba(0,0,0,.8)" }}>
              {Math.ceil(s.race7.count)}
            </div>
          ) : (
            <div className="rounded-full border border-[#2ee6c8]/60 bg-black/70 px-5 py-1.5 text-[12px] font-black uppercase tracking-wider text-white backdrop-blur">
              🚤 {s.race7.name} · <span className="text-[#2ee6c8]">{s.race7.pos}/{s.race7.total}</span>
              {" "}· checkpoint {s.race7.cp}/{s.race7.cps} · {s.race7.time.toFixed(1)}s
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ---------------- touch controls for sea and sky ----------------
function Hold7({ label, sub, onHold, size = 68, className = "", children }: {
  label: string; sub?: string; onHold: (d: boolean) => void; size?: number; className?: string; children?: ReactNode;
}) {
  const down = (e: RPE) => { e.preventDefault(); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); onHold(true); };
  const up = () => onHold(false);
  return (
    <button type="button" aria-label={label} onPointerDown={down} onPointerUp={up} onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
      className={`bc-btn flex flex-col items-center justify-center rounded-full border border-white/35 bg-black/30 text-white backdrop-blur-[3px] ${className}`}
      style={{ width: size, height: size }}>
      {children}
      {sub && <span className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-white/80">{sub}</span>}
    </button>
  );
}
const Arrow = ({ d, size = 28 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor"
    strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export function Stage7Controls({ hud, input, game, joystick }: {
  hud: Hud; input: Input; game: G; joystick: ReactNode;
}) {
  const s = hud.s7;
  if (s.fishing) return null;
  if (s.mode === "swim" || s.mode === "fall" || s.mode === "chute" || s.mode === "ferry") {
    return (
      <>
        <div className="absolute bottom-4 left-4 pb-safe">{joystick}</div>
        <div className="absolute bottom-4 right-4 flex items-end gap-3 pb-safe">
          {s.mode === "swim" && (
            <>
              <Hold7 label="Swim faster" sub="Haraka" size={60} onHold={(d) => { input.sprint = d; }}>
                <Arrow d="M5 5l7 7-7 7M12.5 5l7 7-7 7" size={20} />
              </Hold7>
              <Hold7 label="Dive down" sub="Zama" size={76} className="!border-[#38b6d8]/80"
                onHold={(d) => { input.sink = d; }}>
                <span className="text-[22px] leading-none">🤿</span>
              </Hold7>
              <Hold7 label="Swim up to the air" sub="Juu" size={76} className="mb-6 !border-[#2ee6c8]/85"
                onHold={(d) => { input.rise = d; }}>
                <Arrow d="M12 19V6M6 11l6-6 6 6" size={24} />
              </Hold7>
            </>
          )}
          {s.mode === "fall" && (
            <Hold7 label="Open the parachute" sub="Mwavuli" size={92} className="!border-[#fcd116] !bg-[#5c1030]/55"
              onHold={(d) => { if (d) game()?.openChute7(); }}>
              <span className="text-[34px] leading-none">🪂</span>
            </Hold7>
          )}
          {s.mode === "chute" && (
            <>
              <Hold7 label="Sink faster" sub="Shuka" size={68} onHold={(d) => { input.sink = d; }}>
                <Arrow d="M12 5v13M6 13l6 6 6-6" size={22} />
              </Hold7>
              <Hold7 label="Flare — slow the descent" sub="Pole pole" size={76} className="mb-5 !border-[#fcd116]/85"
                onHold={(d) => { input.rise = d; }}>
                <span className="text-[24px] leading-none">🪂</span>
              </Hold7>
            </>
          )}
          {s.mode === "ferry" && (
            <div className="mb-2 rounded-full border border-[#38b6d8]/60 bg-black/55 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-[#aee2f2] backdrop-blur">
              ⛴ Tembea juu ya feri
            </div>
          )}
        </div>
      </>
    );
  }
  if (s.mode !== "boat" && s.mode !== "plane" && s.mode !== "heli") return null;
  const air = s.mode !== "boat";
  return (
    <>
      <div className="absolute bottom-4 left-4 flex items-end gap-3 pb-safe">
        <Hold7 label={air ? "Bank left" : "Steer the boat left"} size={78} onHold={(d) => { input.left = d; }}>
          <Arrow d="M15.5 4.5L8 12l7.5 7.5" size={32} />
        </Hold7>
        <Hold7 label={air ? "Bank right" : "Steer the boat right"} size={78} onHold={(d) => { input.right = d; }}>
          <Arrow d="M8.5 4.5L16 12l-7.5 7.5" size={32} />
        </Hold7>
        {s.mode === "boat" && (
          <Hold7 label="Sound the boat horn" sub="Honi" size={56} className="mb-1" onHold={(d) => { input.horn = d; }}>
            <span className="text-[19px] leading-none">📯</span>
          </Hold7>
        )}
      </div>
      <div className="absolute bottom-4 right-4 flex items-end gap-2.5 pb-safe">
        {air && (
          <div className="flex flex-col gap-2">
            <Hold7 label={s.mode === "heli" ? "Collective up — climb" : "Nose up — climb"} sub="Panda" size={72}
              className="!border-[#8ab4ff]/85" onHold={(d) => { input.rise = d; }}>
              <Arrow d="M12 19V6M6 11l6-6 6 6" size={24} />
            </Hold7>
            <Hold7 label={s.mode === "heli" ? "Collective down — descend" : "Nose down — descend"} sub="Shuka" size={72}
              onHold={(d) => { input.sink = d; }}>
              <Arrow d="M12 5v13M6 13l6 6 6-6" size={24} />
            </Hold7>
          </div>
        )}
        <Hold7 label={s.mode === "boat" ? "Reverse and slow down" : s.mode === "heli" ? "Tilt back" : "Brake and slow down"}
          sub={s.mode === "boat" ? "Nyuma" : "Pole"} size={72} className="!border-[#ff6a5e]/60"
          onHold={(d) => { input.brake = d; }}>
          <Arrow d="M6 9l6 7 6-7" size={26} />
        </Hold7>
        <Hold7 label={s.mode === "boat" ? "Throttle" : s.mode === "heli" ? "Tilt forward" : "Full throttle"}
          sub={s.mode === "boat" ? "Mafuta" : "Nguvu"} size={90} className="mb-2 !border-[#3ddc8e]/75"
          onHold={(d) => { input.gas = d; }}>
          <Arrow d="M6 15l6-7 6 7" size={32} />
        </Hold7>
      </div>
    </>
  );
}

// ---------------- panels ----------------
function Btn({ children, onClick, tone = "ghost", label }: {
  children: ReactNode; onClick: () => void; tone?: string; label?: string;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick}
      className={`bc-btn rounded-full px-3.5 py-2 text-[11px] font-black uppercase tracking-wide ${
        tone === "gold" ? "bg-[#fcd116] text-black"
        : tone === "sea" ? "bg-[#2ee6c8] text-black"
        : "border border-white/35 text-white"}`}>
      {children}
    </button>
  );
}

export function Panel7UI({ hud, game }: { hud: Hud; game: G }) {
  const p = hud.s4.panel4;
  const s = hud.s7;
  const [msg, setMsg] = useState("");
  if (!p || !["marina", "ferry", "fish", "airfield", "sea"].includes(p.kind)) return null;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const craftCards = (kind: string) => CRAFTS7.filter((c) => c.kind === kind).map((def) => {
    const owned = s.craft.find((q) => q.id === def.id);
    return (
      <div key={def.id} className={`rounded-xl border p-3.5 ${owned ? "border-[#fcd116]/70 bg-[#1a1608]/80" : "border-white/15 bg-white/[0.04]"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-black text-white">{def.icon} {def.name}
              {owned && <span className="ml-2 rounded-full bg-[#fcd116] px-2 py-0.5 align-middle text-[8.5px] font-black uppercase text-black">Yako</span>}
            </div>
            <div className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#8ff2dd]">{def.sw} · {Math.round(def.top * 3.6)} km/h</div>
            <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">{def.note}</p>
            {owned && (
              <p className="mt-1 text-[10.5px] font-bold text-white/60">
                ⛽ {owned.fuel}% · uharibifu {Math.round(owned.damage * 100)}% · iko ({owned.x}, {owned.z})
              </p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(def.price)}</div>
            <div className="text-[10px] font-bold tabular-nums text-white/55">kodi {tzs4(def.rent)}</div>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {!owned && <Btn tone="gold" label={`Buy ${def.name}`} onClick={() => act(game()?.buyCraft7(def.id))}>Nunua</Btn>}
          {!owned && <Btn tone="sea" label={`Rent and board ${def.name}`} onClick={() => act(game()?.rentCraft7(def.id))}>Kodi + panda</Btn>}
          {owned && <Btn tone="sea" label={`Board ${def.name}`} onClick={() => act(game()?.boardCraft7(def.id))}>Panda</Btn>}
          <Btn label={`Refuel ${def.name}`} onClick={() => act(game()?.fuelCraft7(def.id))}>⛽ Jaza</Btn>
          <Btn label={`Repair ${def.name}`} onClick={() => act(game()?.repairCraft7(def.id))}>🔧 Tengeneza</Btn>
          {owned && <Btn label={`Deliver ${def.name} home`} onClick={() => act(game()?.deliverCraft7(def.id))}>📍 Ilete nyumbani</Btn>}
        </div>
      </div>
    );
  });

  return (
    <Sheet title={p.title} sub={p.sub} cash={hud.cash} close={() => game()?.closePanel4()}
      accent={p.kind === "airfield" ? "#1d3a6e" : "#0c4a5c"}>
      <div className="space-y-3 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] font-extrabold uppercase tracking-wider text-white/65">
          <span className="text-[#8ff2dd]">{s.sea}</span>
          <span>Upepo {s.wind} km/h</span><span>Mawimbi {s.waves.toFixed(1)} m</span>
          <span>{hud.weather}</span><span>{hud.time}</span>
        </div>
        {msg && <p className="rounded-lg border border-[#fcd116]/50 bg-black/60 px-3 py-2 text-[12px] font-bold text-[#ffe9a8]">{msg}</p>}

        {p.kind === "marina" && (
          <>
            {craftCards("boat")}
            <h3 className="pt-1 text-[12px] font-black uppercase tracking-[0.18em] text-[#2ee6c8]">🚤 Mbio za Bahari — boat races</h3>
            {BOAT_RACES7.map((r) => {
              const rec = s.races7[r.id];
              return (
                <div key={r.id} className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[14px] font-black text-white">🏁 {r.name}</div>
                      <div className="text-[9.5px] font-extrabold uppercase tracking-widest text-white/55">
                        {r.sw} · {r.rivals + 1} boti · {r.points.length} checkpoints
                        {rec?.wins ? ` · 🏆 ${rec.wins}` : ""}{rec?.best ? ` · bora ${rec.best.toFixed(1)}s` : ""}
                      </div>
                      <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">{r.blurb}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(r.prize)}</div>
                      <div className="text-[10px] font-bold text-white/55">kiingilio {tzs4(r.entry)} · boti imejumuishwa</div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Btn tone="sea" label={`Race ${r.name}`} onClick={() => act(game()?.startBoatRace7(r.id))}>🚤 Anza mbio</Btn>
                  </div>
                </div>
              );
            })}
            <p className="text-[11px] font-semibold leading-snug text-white/55">
              Jahazi huenda kwa tanga hata mafuta yakiisha. Maji mafupi hukwaruza chombo — fuata maboya,
              na dhoruba hufanya mawimbi kuwa barabara yenyewe.
            </p>
          </>
        )}

        {p.kind === "ferry" && (
          <>
            <div className="rounded-xl border border-[#38b6d8]/45 bg-[#041a26]/80 p-3.5">
              <div className="text-[13px] font-black text-white">
                ⛴ MV Bongoyo {s.ferry.at
                  ? `iko ${FERRY_STOPS7.find((q) => q.id === s.ferry.at)?.name} — inaondoka baada ya ${s.ferry.secs}s`
                  : `iko baharini, inaenda ${FERRY_STOPS7.find((q) => q.id === s.ferry.next)?.name}`}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {s.ferry.timetable.map((t, i) => (
                  <div key={i} className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
                    <div className="text-[13px] font-black tabular-nums text-[#aee2f2]">{t.time}</div>
                    <div className="truncate text-[9px] font-extrabold uppercase tracking-wider text-white/60">{t.stop}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10.5px] font-semibold text-white/55">
                Dhoruba huchelewesha feri. Kusubiri gatini kuna chai, na muda unasonga mbele — hupati hasara ya hadithi.
              </p>
            </div>
            {FERRY_STOPS7.filter((q) => q.id !== p.id).map((q) => {
              const fare = q.id === "pwani" ? (FERRY_STOPS7.find((w) => w.id === p.id)?.fare ?? 15000) : q.fare;
              const here = s.ferry.at === p.id;
              return (
                <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/[0.04] p-3.5">
                  <div>
                    <div className="text-[14px] font-black text-white">🏝️ {q.name}</div>
                    <div className="text-[10.5px] font-bold text-white/60">{q.sub}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(fare)}</span>
                    <Btn tone={here ? "gold" : "sea"} label={`Buy a ferry ticket to ${q.name}`}
                      onClick={() => act(game()?.ferryTicket7(q.id, !here))}>
                      {here ? "🎟 Panda sasa" : "☕ Subiri + panda"}
                    </Btn>
                  </div>
                </div>
              );
            })}
            <p className="text-[11px] font-semibold text-white/55">
              Umesafiri mara {s.ferryTrips}. Juu ya feri unaweza kutembea — mashangazi, kreti za samaki na Neema wakikufuatilia.
            </p>
          </>
        )}

        {p.kind === "fish" && (
          <>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-extrabold uppercase tracking-wider text-white/70">
              <span>🎣 {s.fishCaught} wamevuliwa</span>
              <span className="text-[#7be495]">{tzs4(s.fishEarned)} sokoni</span>
              <span>Mkubwa {s.bestFish ? `${s.bestFish} kg` : "—"}</span>
              <span>Kreti {s.fish.length}/40</span>
            </div>
            {s.fish.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/25 p-5 text-center">
                <div className="text-[30px]">🎣</div>
                <p className="mt-1 text-[12.5px] font-bold text-white/75">
                  Kreti tupu. Nenda gatini au chukua mashua maji marefu — jodari hawakujii wenyewe.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  {s.fish.map((f, i) => {
                    const d = fishDef(f.id);
                    return (
                      <div key={i} className="flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2">
                        <span className="text-[12.5px] font-black text-white">{d.icon} {d.name}
                          <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-white/50">{d.en} · {f.kg} kg</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="text-[12px] font-black tabular-nums text-[#7be495]">{tzs4(Math.round(d.priceKg * f.kg / 500) * 500)}</span>
                          <Btn label={`Sell ${d.name}`} onClick={() => act(game()?.sellFish7(false, i))}>Uza</Btn>
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Btn tone="gold" label="Sell the whole crate" onClick={() => act(game()?.sellFish7(true))}>🐟 Uza kreti yote</Btn>
                  <Btn label="Grill and eat one fish" onClick={() => act(game()?.eatFish7())}>🍽️ Choma mmoja</Btn>
                </div>
              </>
            )}
            <p className="text-[11px] font-semibold leading-snug text-white/55">
              Bei za leo: {FISH7.map((f) => `${f.name} ${tzs4(f.priceKg)}/kg`).join(" · ")}.
              Heshima yako sokoni huongeza bei kidogo — Juma anajua mtu wake.
            </p>
          </>
        )}

        {p.kind === "airfield" && (
          <>
            {craftCards("air")}
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-[#fcd116]/45 bg-[#1a1208]/80 p-3.5">
                <div className="text-[14px] font-black text-white">🪂 Miavuli ya Kitenge · {s.chutes}</div>
                <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">
                  Neema ameshona, Zuhura amekagua. Ruka kutoka ndegeni kwa E, fungua kwa JUMP — mapema ni bora kuliko marehemu.
                </p>
                <div className="mt-2"><Btn tone="gold" label="Buy a kitenge parachute" onClick={() => act(game()?.buyChute7())}>Nunua · {tzs4(85000)}</Btn></div>
              </div>
              <div className="rounded-xl border border-[#ff5040]/45 bg-[#1c0a08]/80 p-3.5">
                <div className="text-[14px] font-black text-white">🚁 Kazi za Uokoaji · {s.rescues}</div>
                <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">
                  Wavuvi waliokwama, mgonjwa Mbudya, mlinzi wa taa. Tua karibu nao, wapakia, walete nyumbani — {tzs4(380000)} kwa safari.
                </p>
                <div className="mt-2"><Btn tone="sea" label="Take a helicopter rescue job" onClick={() => act(game()?.rescue7())}>Chukua uokoaji</Btn></div>
              </div>
            </div>
            <p className="text-[11px] font-semibold leading-snug text-white/55">
              Ndege: mafuta yote, acha ipande, PANDA/SHUKA ni pua, ◀ ▶ ni mbawa. Kasi ikishuka sana inakwama (stall).
              Helikopta: PANDA/SHUKA ni mwinuko, tua paani au Mbudya. Upepo na dhoruba ni marubani wenzako — wasikilize.
            </p>
          </>
        )}

        {p.kind === "sea" && (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ["🦪 Lulu", `${s.pearls}/${s.pearlsTotal}`], ["💰 Hazina", `${s.chests}/${s.chestsTotal}`],
                ["✈ Pete", `${s.rings}/${s.ringsTotal}`], ["🪂 Miavuli", `${s.chutes}`],
                ["🎣 Samaki", `${s.fishCaught}`], ["⛴ Safari za feri", `${s.ferryTrips}`],
                ["🛩️ Kuruka", `${s.flights}`], ["✓ Kutua", `${s.landings}`],
                ["🪂 Kuruka angani", `${s.jumps}`], ["🤿 Kuzama", `${s.dives}`],
                ["🚁 Uokoaji", `${s.rescues}`], ["🐟 Mkubwa", s.bestFish ? `${s.bestFish}kg` : "—"],
              ] as const).map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white/[0.05] px-2.5 py-2 text-center">
                  <div className="text-[15px] font-black tabular-nums text-white">{v}</div>
                  <div className="text-[8.5px] font-extrabold uppercase tracking-widest text-white/55">{k}</div>
                </div>
              ))}
            </div>
            {s.craft.length === 0
              ? <p className="rounded-xl border border-dashed border-white/25 p-4 text-center text-[12px] font-bold text-white/70">
                  Bado huna boti wala mbawa. Marina ina kodi ya kuanza, na bahari haina haraka.</p>
              : <>{craftCards("boat")}{craftCards("air")}</>}
            <div className="flex flex-wrap gap-2">
              <Btn label="Open the marina" onClick={() => game()?.openPanel7("marina", "marina")}>⛵ Marina</Btn>
              <Btn label="Open the airstrip" onClick={() => game()?.openPanel7("airfield", "airstrip")}>✈ Uwanja</Btn>
              <Btn label="Open the fish market" onClick={() => game()?.openPanel7("fish", "fish")}>🎣 Samaki</Btn>
            </div>
            <p className="text-[11px] font-semibold leading-snug text-white/55">
              Mbio: {BOAT_RACES7.map((r) => `${r.name} ${s.races7[r.id]?.wins ? `🏆${s.races7[r.id]?.wins}` : "—"}${s.races7[r.id]?.best ? ` ${s.races7[r.id]?.best.toFixed(1)}s` : ""}`).join(" · ")}
            </p>
          </>
        )}
      </div>
    </Sheet>
  );
}
