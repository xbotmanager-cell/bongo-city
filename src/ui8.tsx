// BONGO CITY — Stage 8 screens: the safari gate and photo album, real
// bus / plane / lake-ferry tickets, regional work, and the whole
// country at a glance. Every button here runs a real game system.
import { useState, type ReactNode } from "react";
import type { GameHandle, Hud } from "./game";
import { COLLECT8, JOBS8, REGIONS8, SPECIES8, TOWNS8 } from "./story8";
import { Sheet, tzs4 } from "./ui4";

type G = () => GameHandle | null;

function Btn({ children, onClick, tone = "ghost", label, disabled }: {
  children: ReactNode; onClick: () => void; tone?: string; label: string; disabled?: boolean;
}) {
  const tones: Record<string, string> = {
    gold: "border-[#fcd116] bg-[#fcd116] text-black",
    green: "border-[#1eb53a] bg-[#14532d] text-white",
    sky: "border-[#38b6d8] bg-[#0c3a4a] text-white",
    ghost: "border-white/25 bg-white/[0.07] text-white",
  };
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className={`bc-btn rounded-lg border px-3.5 py-2 text-[12px] font-black uppercase tracking-wide disabled:opacity-40 ${tones[tone] ?? tones.ghost}`}>
      {children}
    </button>
  );
}

export function Stage8Hud({ hud }: { hud: Hud }) {
  const s = hud.s8;
  if (hud.s4.cutscene || !s.tour) return null;
  return (
    <div className="absolute bottom-[30%] left-3 z-10 w-[178px] sm:left-5">
      <div className="rounded-lg border border-[#7be495]/60 bg-[#0a1a0e]/82 px-2.5 py-2 shadow-xl backdrop-blur-[3px]">
        <div className="flex items-center justify-between text-[9.5px] font-black uppercase tracking-[0.16em] text-white">
          <span>🦁 Safari ya Mikumi</span>
          <span className="tabular-nums text-[#7be495]">{s.tour.mins.toFixed(1)}m</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {Object.entries(SPECIES8).map(([id, sp]) => (
            <span key={id} title={`${sp.sw} — ${sp.name}`}
              className={`rounded-md px-1.5 py-0.5 text-[13px] leading-none ${s.tour?.got.includes(id)
                ? "bg-[#fcd116] text-black" : "bg-white/10 opacity-45 grayscale"}`}>{sp.icon}</span>
          ))}
        </div>
        <div className="mt-1.5 text-[9.5px] font-bold uppercase tracking-wider text-white/70">
          Aina {s.tour.got.length}/{s.tour.need} · polepole, wanyama wana barabara
        </div>
      </div>
    </div>
  );
}

export function Panel8UI({ hud, game }: { hud: Hud; game: G }) {
  const p = hud.s4.panel4;
  const s = hud.s8;
  const [msg, setMsg] = useState("");
  if (!p || !["travel8", "safari", "jobs8", "country"].includes(p.kind)) return null;
  const act = (r?: { ok: boolean; msg: string }) => { if (r && !r.ok) setMsg(r.msg); else setMsg(""); };
  const speciesGot = Object.keys(s.photos).filter((k) => (s.photos[k] ?? 0) > 0).length;

  const album = (
    <>
      <h3 className="pt-1 text-[12px] font-black uppercase tracking-[0.18em] text-[#7be495]">
        📸 Albamu ya Mikumi — {speciesGot}/{Object.keys(SPECIES8).length} aina
      </h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {Object.entries(SPECIES8).map(([id, sp]) => {
          const n = s.photos[id] ?? 0;
          return (
            <div key={id} className={`rounded-xl border p-3 ${n ? "border-[#fcd116]/70 bg-[#1a1608]/80" : "border-white/15 bg-white/[0.04]"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="text-[14px] font-black text-white">
                  <span className={n ? "" : "opacity-40 grayscale"}>{sp.icon}</span> {sp.sw}
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${n ? "bg-[#fcd116] text-black" : "bg-white/10 text-white/60"}`}>
                  {n ? `📸 ${n}` : "Bado"}
                </span>
              </div>
              <div className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#7be495]">{sp.name}</div>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">{sp.note}</p>
            </div>
          );
        })}
      </div>
    </>
  );

  const regionCard = (r: (typeof REGIONS8)[number]) => {
    const seen = s.discovered.includes(r.id);
    const marks = COLLECT8.filter((m) => m.region === r.id);
    const got = marks.filter((m) => s.markers.includes(m.id)).length;
    const town = TOWNS8.find((t) => t.id === r.id);
    const zoneName = town?.name ?? (r.id === "msolwa" ? "Msolwa" : r.id === "mikumi" ? "Mikumi" : r.id === "ukerewe" ? "Ukerewe" : "");
    const doors = zoneName ? (s.buildings[zoneName] ?? 0) : 0;
    return (
      <div key={r.id} className={`rounded-xl border p-3.5 ${s.region === r.id
        ? "border-[#fcd116] bg-[#1a1608]/85" : seen ? "border-white/20 bg-white/[0.05]" : "border-white/10 bg-white/[0.02]"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[15px] font-black text-white">{r.icon} {r.name}
              {s.region === r.id && <span className="ml-2 rounded-full bg-[#fcd116] px-2 py-0.5 align-middle text-[8.5px] font-black uppercase text-black">Uko hapa</span>}
              {!seen && <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 align-middle text-[8.5px] font-black uppercase text-white/70">Bado hujafika</span>}
            </div>
            <div className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#7be495]">{r.sub}</div>
            {town && <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">{town.blurb}</p>}
            {town && <p className="mt-1 text-[10.5px] font-bold text-white/55">{town.streets.join(" · ")}</p>}
          </div>
          <div className="shrink-0 text-right text-[10.5px] font-bold text-white/60">
            <div className="text-[13px] font-black tabular-nums text-[#fcd116]">🇹🇿 {got}/{marks.length}</div>
            {doors > 0 && <div>🚪 majengo {doors}</div>}
            <div>💼 kazi {JOBS8.filter((j) => j.region === r.id).length}</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Sheet title={p.title} sub={p.sub} cash={hud.cash} close={() => game()?.closePanel4()}
      accent={p.kind === "safari" ? "#14532d" : p.kind === "travel8" ? "#0c3a4a" : "#3a2c10"}>
      <div className="space-y-3 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] font-extrabold uppercase tracking-wider text-white/65">
          <span className="text-[#7be495]">🗺️ Mikoa {s.discovered.length}/9</span>
          <span>🇹🇿 Alama {s.markers.length}/{COLLECT8.length}</span>
          <span>📸 Aina {speciesGot}/{Object.keys(SPECIES8).length}</span>
          <span>{hud.place}</span><span>{hud.time}</span>
        </div>
        {msg && <p className="rounded-lg border border-[#fcd116]/50 bg-black/60 px-3 py-2 text-[12px] font-bold text-[#ffe9a8]">{msg}</p>}

        {p.kind === "travel8" && s.travel && (
          <>
            <p className="text-[11.5px] font-semibold leading-snug text-white/65">
              Unasafiri kama abiria: muda unapita kweli, na gari lako linabaki mahali uliloliacha —
              basi halibebi gari, na feri inabeba mihogo na bibi kwanza.
            </p>
            {s.travel.quotes.map((q) => (
              <div key={q.id} className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${q.here
                ? "border-[#fcd116]/70 bg-[#1a1608]/80" : "border-white/15 bg-white/[0.04]"}`}>
                <div className="min-w-0">
                  <div className="truncate text-[14.5px] font-black text-white">
                    {REGIONS8.find((r) => r.id === q.region)?.icon} {q.name}
                  </div>
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-white/55">
                    {q.here ? "Uko hapa sasa" : `km ${q.km} · saa ${q.hours.toFixed(1)}${s.discovered.includes(q.region) ? "" : " · mkoa mpya"}`}
                  </div>
                </div>
                {q.here
                  ? <span className="shrink-0 rounded-full bg-[#fcd116] px-2.5 py-1 text-[9px] font-black uppercase text-black">Hapa</span>
                  : (
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(q.fare)}</span>
                      <Btn tone="sky" label={`Buy a ticket to ${q.name} for ${tzs4(q.fare)}`}
                        disabled={hud.cash < q.fare}
                        onClick={() => act(game()?.travel8(s.travel?.kind ?? "bus", q.id))}>
                        Tiketi →
                      </Btn>
                    </div>
                  )}
              </div>
            ))}
            <p className="text-[11px] font-semibold text-white/50">
              Safari zako: 🚌 {s.busTrips} · ✈️ {s.airTrips} · ⛴️ {s.lakeFerry} · jumla {tzs4(s.travelSpent)}
            </p>
          </>
        )}

        {p.kind === "safari" && (
          <>
            <div className="rounded-xl border border-[#7be495]/50 bg-[#0a1a0e]/80 p-3.5">
              <div className="text-[14.5px] font-black text-white">🚙 Safari ya Wageni — guided tour</div>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">
                Piga picha aina 5 tofauti za wanyama ndani ya dakika 10. Kitufe cha dhahabu kinapiga
                picha ukiwa karibu na mnyama — hata ukiwa ndani ya gari. Endesha polepole:
                swala na pundamilia hukimbia injini yenye kelele, tembo hufungua masikio, na simba
                amelala kivulini karibu na jiwe.
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Btn tone="green" label="Start a Mikumi safari tour" disabled={!!s.tour}
                  onClick={() => act(game()?.startTour8())}>
                  {s.tour ? `Safari inaendelea · ${s.tour.got.length}/${s.tour.need}` : "🦁 Anza safari"}
                </Btn>
                <span className="text-[11px] font-bold text-white/60">
                  Safari {s.tours} · umepata {tzs4(s.tourEarned)}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5">
              <div className="text-[13.5px] font-black text-white">🛡️ Sheria za Ranger Sifa</div>
              <ul className="mt-1 space-y-1 text-[11.5px] font-semibold leading-snug text-white/70">
                <li>Wanyama wana barabara — malori na mabasi husimama, na wewe pia.</li>
                <li>Hakuna uwindaji hapa. Kamera ndiyo bunduki ya Mikumi.</li>
                <li>Bwawa ni la viboko. Simba hulala karibu na miamba ya mashariki na magharibi.</li>
                <li>Doria ya walinzi iko kwenye kazi za Mikumi, langoni.</li>
              </ul>
              <div className="mt-2">
                <Btn label="Open Mikumi ranger work" onClick={() => game()?.openPanel8("jobs8", "mikumi")}>💼 Kazi za Mikumi</Btn>
              </div>
            </div>
            {album}
          </>
        )}

        {p.kind === "jobs8" && (
          <>
            {JOBS8.filter((j) => j.region === p.id).map((j) => (
              <div key={j.id} className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-black text-white">{j.icon} {j.label}</div>
                    <div className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#7be495]">
                      {j.sw} · vituo {j.stops.length}
                    </div>
                    <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/70">{j.blurb}</p>
                  </div>
                  <div className="shrink-0 text-right text-[13px] font-black tabular-nums text-[#7be495]">{tzs4(j.pay)}</div>
                </div>
                <div className="mt-2.5">
                  <Btn tone="gold" label={`Start job: ${j.label}`} onClick={() => act(game()?.startJob8(j.id))}>
                    Anza kazi
                  </Btn>
                </div>
              </div>
            ))}
            <p className="text-[11px] font-semibold text-white/50">
              Kazi za mikoani ulizomaliza: {s.jobs8}. GPS inakufuata barabara halali, si mstari wa uongo.
            </p>
          </>
        )}

        {p.kind === "country" && (
          <>
            <p className="text-[11.5px] font-semibold leading-snug text-white/65">
              Barabara Kuu inaanza Ubungo: Kibaha, Msolwa, Morogoro, Mikumi, Dodoma, Arusha,
              hadi Mwanza ziwani — na Ukerewe kwa feri. Kila mji una soko, benki, ATM, polisi,
              hospitali, petroli, kituo cha basi, kazi na mbio zake.
            </p>
            {REGIONS8.map(regionCard)}
            {album}
            <p className="text-[11px] font-semibold text-white/50">
              Usafiri: 🚌 {s.busTrips} · ✈️ {s.airTrips} · ⛴️ {s.lakeFerry} · safari {s.tours} ·
              kazi za mikoani {s.jobs8}
            </p>
          </>
        )}
      </div>
    </Sheet>
  );
}
