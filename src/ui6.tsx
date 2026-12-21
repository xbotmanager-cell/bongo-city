// BONGO CITY — Stage 6 screens: Zawadi Customs, petrol, repair,
// ownership/insurance/delivery, fuel gauge, radio and driver camera.
import { useEffect, useState } from "react";
import type { GameHandle, Hud, OwnedCar6 } from "./game";
import { FINISHES, NEONS, PAINTS, RIMS, SHOWROOM, SPOILERS, UPGRADES } from "./story6";
import { Sheet, tzs4 } from "./ui4";

type G = () => GameHandle | null;

export function Stage6Hud({ hud, game }: { hud: Hud; game: G }) {
  const s = hud.s6;
  if (!hud.driving || hud.s4.cutscene) return null;
  const low = s.fuel <= 15;
  return (
    <>
      <div className="absolute bottom-[31%] left-3 z-10 w-[150px] sm:left-5">
        <div className={`rounded-lg border bg-black/68 px-2.5 py-2 shadow-xl backdrop-blur-[3px] ${low ? "border-[#ff5040]" : "border-white/25"}`}
          style={low ? { animation: "bc-pulse .7s infinite" } : undefined}>
          <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.16em]">
            <span className={low ? "text-[#ff8a7a]" : "text-white/80"}>⛽ Mafuta</span>
            <span className="tabular-nums text-white">{s.fuel}%</span>
          </div>
          <div className="mt-1 h-[8px] overflow-hidden rounded-full bg-white/18" role="meter" aria-label={`Mafuta ${s.fuel}%`} aria-valuenow={s.fuel} aria-valuemin={0} aria-valuemax={100}>
            <div className={`h-full transition-[width] duration-300 ${low ? "bg-[#ff2a14]" : s.fuel < 35 ? "bg-[#fcd116]" : "bg-[#3ddc8e]"}`} style={{ width: `${s.fuel}%` }} />
          </div>
          {s.ownedId && <div className="mt-1 text-[8.5px] font-black uppercase tracking-widest text-[#fcd116]">🔑 Gari lako</div>}
          {s.fuel <= 28 && s.jerry > 0 && (
            <button type="button" onClick={() => game()?.useJerry6()} aria-label="Use a jerry can"
              className="bc-btn mt-1.5 w-full rounded-full bg-[#fcd116] py-1 text-[9.5px] font-black uppercase text-black">🛢️ Dumu ({s.jerry})</button>
          )}
        </div>
        {s.radioOn && (
          <div className="mt-1.5 rounded-lg border border-[#2ee6c8]/50 bg-[#04141a]/78 px-2.5 py-1.5 shadow-xl">
            <div className="truncate text-[9.5px] font-black uppercase tracking-wider text-[#2ee6c8]">📻 {s.station}</div>
            <div className="truncate text-[9px] font-bold italic text-white/70">♪ {s.track}</div>
          </div>
        )}
      </div>
      <div className="absolute right-3 top-[46%] z-10 flex flex-col gap-1.5 sm:right-5">
        <button type="button" onClick={() => game()?.camera6()} aria-label={`Driver camera: ${s.camera}. Tap to change view`}
          className="bc-btn flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/45 bg-black/58 text-white backdrop-blur-[3px]">
          <span className="text-[15px] leading-none">{s.camera === "cockpit" ? "👁️" : s.camera === "hood" ? "🏎️" : "📷"}</span>
          <span className="text-[6.5px] font-black uppercase">{s.camera === "cockpit" ? "Ndani" : s.camera === "hood" ? "Boneti" : "Nje"}</span>
        </button>
        <button type="button" onClick={() => game()?.radio6(1)} onContextMenu={(e) => { e.preventDefault(); game()?.radio6(0); }}
          aria-label="Next radio station" className="bc-btn flex h-11 w-11 flex-col items-center justify-center rounded-full border border-[#2ee6c8]/60 bg-black/58 text-white backdrop-blur-[3px]">
          <span className="text-[15px] leading-none">📻</span><span className="text-[6.5px] font-black uppercase">Redio</span>
        </button>
        {s.emergency && (
          <button type="button" onClick={() => game()?.siren6()} aria-label={s.siren ? "Turn siren off" : "Turn siren on"}
            className={`bc-btn flex h-11 w-11 flex-col items-center justify-center rounded-full border-2 text-white ${s.siren ? "border-[#ff2a14] bg-[#5c1008]/80" : "border-white/45 bg-black/58"}`}
            style={s.siren ? { animation: "bc-pulse .45s infinite" } : undefined}>
            <span className="text-[15px] leading-none">🚨</span><span className="text-[6.5px] font-black uppercase">Siren</span>
          </button>
        )}
      </div>
    </>
  );
}

function CarCard({ c, active, onClick }: { c: OwnedCar6; active: boolean; onClick: () => void }) {
  const paint = PAINTS.find((p) => p[0] === c.paint);
  return (
    <button type="button" onClick={onClick} aria-label={`Chagua ${c.name}`}
      className={`bc-btn min-w-[132px] flex-1 rounded-lg border p-2.5 text-left ${active ? "border-[#fcd116] bg-[#fcd116]/12" : "border-white/15 bg-white/6"}`}>
      <span className="flex items-center gap-2">
        <span className="h-7 w-7 shrink-0 rounded-full border-2 border-white/50" style={{ background: paint?.[2] ?? "#888" }} />
        <span className="min-w-0">
          <span className="block truncate text-[12px] font-black text-white">{c.name}</span>
          <span className="block text-[8.5px] font-black uppercase tracking-wider text-white/55">{c.stored ? "🏠 Gerejini" : "Mtaani"} · {c.insured ? "🛡️ Bima" : "Hakuna bima"}</span>
        </span>
      </span>
      <span className="mt-1.5 block text-[9px] font-bold tabular-nums text-white/70">⛽ {Math.round(c.fuel)}% · Uharibifu {Math.round(c.damage * 100)}% · Injini {c.engine}/3</span>
    </button>
  );
}

export function Panel6UI({ hud, game }: { hud: Hud; game: G }) {
  const p = hud.s4.panel4;
  const [msg, setMsg] = useState("");
  const [sel, setSel] = useState("");
  const [tab, setTab] = useState("custom");
  useEffect(() => { setMsg(""); }, [p?.kind, p?.id]);
  useEffect(() => { if (!hud.s6.cars.some((c) => c.id === sel)) setSel(hud.s6.ownedId || hud.s6.cars[0]?.id || ""); }, [hud.s6.cars, hud.s6.ownedId, sel]);
  if (!p || !["garage", "petrol", "repair", "mycars"].includes(p.kind)) return null;
  const close = () => game()?.closePanel4();
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const car = hud.s6.cars.find((c) => c.id === sel);

  if (p.kind === "petrol") {
    return (
      <Sheet title={`⛽ ${p.title}`} sub="Mafuta · madumu · chai ya njiani" cash={hud.cash} close={close} accent="#0d4d2e">
        <div className="p-3">
          <div className="rounded-lg bg-white/6 p-3 text-center">
            <div className="text-[13px] font-black text-white">{hud.driving ? hud.vehicleName : "Simamisha gari karibu na pampu"}</div>
            <div className="mx-auto mt-2 h-[14px] max-w-[420px] overflow-hidden rounded-full bg-white/15">
              <div className={`h-full ${hud.s6.fuel <= 15 ? "bg-[#ff2a14]" : "bg-[#3ddc8e]"}`} style={{ width: `${hud.s6.fuel}%` }} />
            </div>
            <div className="mt-1 text-[11px] font-black tabular-nums text-white/80">Tanki {hud.s6.fuel}% · madumu {hud.s6.jerry}/4</div>
          </div>
          {msg && <p className="pt-2 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {[[25, "+25%"], [50, "+50%"], [100, "Jaza tanki"]].map(([n, label]) => (
              <button key={label} type="button" onClick={() => act(game()?.refuel6(Number(n)))} aria-label={`Nunua mafuta ${label}`}
                className="bc-btn rounded-lg bg-[#15965a] px-3 py-3 text-[12px] font-black text-white">⛽ {label}</button>
            ))}
            <button type="button" onClick={() => act(game()?.buyJerry6())} aria-label="Buy a full jerry can"
              className="bc-btn rounded-lg bg-[#fcd116] px-3 py-3 text-[12px] font-black text-black">🛢️ Dumu {tzs4(65000)}</button>
          </div>
          <p className="pt-2 text-center text-[10.5px] font-bold text-white/55">Dumu ni +28% popote (J au kitufe cha mafuta). Gari likiisha, injini inanyamaza kweli.</p>
        </div>
      </Sheet>
    );
  }
  if (p.kind === "repair") {
    return (
      <Sheet title="🔧 Fundi wa Mwananyamala" sub="Matengenezo · matairi · hakuna maswali" cash={hud.cash} close={close} accent="#27313d">
        <div className="p-4 text-center">
          <p className="text-[13px] font-bold italic text-white/85">“Umeigonga wapi safari hii? Sijali. Lipa, nikurudishie ikiwa zima.”</p>
          <div className="mt-2 text-[12px] font-black text-white">{hud.driving ? `${hud.vehicleName} · uharibifu ${hud.damage}%` : "Lete gari unaloendesha"}</div>
          {msg && <p className="pt-2 text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
          <button type="button" onClick={() => act(game()?.repair6())} className="bc-btn mt-3 rounded-full bg-[#fcd116] px-7 py-3 text-[12px] font-black uppercase tracking-wider text-black">🔧 Tengeneza gari</button>
        </div>
      </Sheet>
    );
  }

  const garageId = p.id === "bandari" ? "bandari" : "zawadi";
  return (
    <Sheet title={`🔧 ${p.title}`} sub={p.sub} cash={hud.cash} close={close} accent="#5c2a10">
      <div className="flex gap-1.5 px-3 pt-2">
        {[["custom", "✨ Pamba"], ["power", "⚙️ Nguvu"], ["buy", "🔑 Nunua gari"], ["mine", `🏠 Magari yangu (${hud.s6.cars.length})`]].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id as string)} aria-label={label as string}
            className={`bc-btn flex-1 rounded-full px-2 py-2 text-[10.5px] font-black uppercase ${tab === id ? "bg-[#fcd116] text-black" : "border border-white/25 text-white"}`}>{label}</button>
        ))}
      </div>
      {msg && <p className="px-4 pt-2 text-center text-[12px] font-extrabold text-[#fcd116]">{msg}</p>}
      {tab === "buy" ? (
        <div className="grid grid-cols-2 gap-1.5 p-3 lg:grid-cols-4">
          {SHOWROOM.map((q) => (
            <div key={q.kind} className="rounded-lg border border-white/15 bg-white/6 p-3">
              <div className="text-[28px]">{q.icon}</div>
              <div className="text-[13px] font-black text-white">{q.name}</div>
              <p className="min-h-[28px] text-[10px] font-semibold leading-tight text-white/65">{q.note}</p>
              <button type="button" onClick={() => act(game()?.buyCar6(q.kind))} aria-label={`Nunua ${q.name} kwa ${tzs4(q.price)}`}
                className={`bc-btn mt-2 w-full rounded-full py-2 text-[11px] font-black tabular-nums ${hud.cash >= q.price ? "bg-[#fcd116] text-black" : "bg-white/12 text-[#ff8a7a]"}`}>{tzs4(q.price)}</button>
            </div>
          ))}
        </div>
      ) : !car ? (
        <div className="p-5 text-center">
          <p className="text-[13px] font-bold text-white/85">Bado huna gari lako. Nunua moja hapa — au anza Chapter 3, Zawadi ana funguo zenye jina lako.</p>
          <button type="button" onClick={() => setTab("buy")} className="bc-btn mt-3 rounded-full bg-[#fcd116] px-6 py-2.5 text-[11px] font-black uppercase text-black">🔑 Tazama magari</button>
        </div>
      ) : (
        <div className="p-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {hud.s6.cars.map((c) => <CarCard key={c.id} c={c} active={c.id === car.id} onClick={() => setSel(c.id)} />)}
          </div>
          {tab === "custom" && (
            <div className="mt-2 space-y-3">
              <section><h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-white/60">Rangi · {tzs4(120000)}</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {PAINTS.map(([id, name, css]) => (
                    <button key={id} type="button" title={name} aria-label={`Rangi ${name}`} onClick={() => act(game()?.customize6(car.id, "paint", id))}
                      className={`bc-btn h-10 w-10 rounded-full border-[3px] ${car.paint === id ? "border-[#fcd116]" : "border-white/35"}`} style={{ background: `linear-gradient(135deg,#fff8,transparent 45%),${css}` }} />
                  ))}
                </div></section>
              {([
                ["finish", "Finish", FINISHES.map((f) => [f.id, `${f.name} · ${f.sw}`, f.price] as const)],
                ["rims", "Rims", RIMS.map((f) => [f.id, f.name, f.price] as const)],
                ["spoiler", "Spoiler", SPOILERS.map((f) => [f.id, f.name, f.price] as const)],
                ["neon", "Neon chini", NEONS.map((f) => [f.id, f.name, f.price] as const)],
              ] as const).map(([field, label, opts]) => (
                <section key={field}><h3 className="text-[10px] font-black uppercase tracking-[0.18em] text-white/60">{label}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {opts.map(([id, name, price]) => {
                      const active = (car as unknown as Record<string, string>)[field] === id;
                      return <button key={id} type="button" onClick={() => act(game()?.customize6(car.id, field, id))} aria-label={`${label}: ${name}`}
                        className={`bc-btn rounded-full px-3.5 py-2 text-[10.5px] font-black ${active ? "bg-[#fcd116] text-black" : "border border-white/28 text-white"}`}>
                        {name}{price && !active ? ` · ${tzs4(price)}` : active ? " ✓" : ""}</button>;
                    })}
                  </div></section>
              ))}
            </div>
          )}
          {tab === "power" && (
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {UPGRADES.map((u) => {
                const lvl = (car as unknown as Record<string, number>)[u.id] ?? 0;
                return (
                  <div key={u.id} className="rounded-lg border border-white/15 bg-white/6 p-3">
                    <div className="flex items-center justify-between"><span className="text-[22px]">{u.icon}</span>
                      <span className="flex gap-1">{[0,1,2].map((i)=><span key={i} className={`h-2.5 w-5 rounded-full ${i<lvl?"bg-[#fcd116]":"bg-white/18"}`} />)}</span></div>
                    <div className="mt-1 text-[13px] font-black text-white">{u.name} <span className="text-white/50">· {u.en}</span></div>
                    <p className="text-[10px] font-semibold text-white/65">{u.note}. Mbio za gari lako zinahisi tofauti.</p>
                    <button type="button" disabled={lvl>=3} onClick={() => act(game()?.upgrade6(car.id, u.id))} aria-label={`Boresha ${u.name}`}
                      className="bc-btn mt-2 w-full rounded-full bg-[#fcd116] py-2 text-[11px] font-black text-black disabled:bg-white/15 disabled:text-white/60">
                      {lvl>=3 ? "Stage 3 kamili ✓" : `Stage ${lvl+1} · ${tzs4(u.prices[lvl] as number)}`}</button>
                  </div>
                );
              })}
            </div>
          )}
          {tab === "mine" && (
            <div className="mt-2 rounded-lg bg-white/6 p-3">
              <div className="text-[12px] font-bold leading-relaxed text-white/80">
                {car.name} · gereji ya {car.garage === "bandari" ? "Bandari" : "Zawadi"} · ⛽ {Math.round(car.fuel)}% · uharibifu {Math.round(car.damage*100)}% · {car.insured ? "🛡️ bima hai" : "hakuna bima"}.
                Rangi, neon, injini na mahali pake vinahifadhiwa.
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <button type="button" onClick={() => act(game()?.driveOwned6(car.id))} className="bc-btn rounded-full bg-[#fcd116] px-4 py-2.5 text-[11px] font-black text-black">🏎️ Endesha sasa</button>
                <button type="button" onClick={() => act(game()?.deliver6(car.id))} className="bc-btn rounded-full bg-[#3ddc8e] px-4 py-2.5 text-[11px] font-black text-black">🔑 Niletee · {tzs4(30000)}</button>
                <button type="button" onClick={() => act(game()?.store6(car.id, garageId))} className="bc-btn rounded-full bg-white/14 px-4 py-2.5 text-[11px] font-black text-white">{car.stored ? "Itoe gerejini" : "Ihifadhi gerejini"}</button>
                <button type="button" onClick={() => act(game()?.repair6(car.id))} className="bc-btn rounded-full bg-white/14 px-4 py-2.5 text-[11px] font-black text-white">🔧 Tengeneza</button>
                {!car.insured
                  ? <button type="button" onClick={() => act(game()?.insure6(car.id))} className="bc-btn rounded-full bg-[#2a5cff] px-4 py-2.5 text-[11px] font-black text-white">🛡️ Bima · {tzs4(350000)}</button>
                  : <button type="button" onClick={() => act(game()?.claim6(car.id))} className="bc-btn rounded-full bg-[#2a5cff] px-4 py-2.5 text-[11px] font-black text-white">🛡️ Dai bima · {tzs4(80000)}</button>}
              </div>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}
