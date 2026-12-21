// BONGO CITY — Stage 9 screens: houses you furnish yourself, businesses
// with staff and tills, careers with ranks, Chuma Gym mini-games, the
// barber and tattoo chair, tanzanite rings, the wedding, family life,
// pets, and the whole legacy on one screen. Every button runs a real
// game system — nothing here is decoration.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { GameHandle, Hud } from "./game";
import {
PROPERTIES9, FURNITURE9, BUSINESSES9, CAREERS9, RANK_XP9, HAIR9, BEARD9, DYE9,
TATTOOS9, PETS9, RINGS9, PROPOSAL_SPOTS9, WEDDINGS9, FAMILY_EVENTS9, HOME_DIMS9, slotsFor9,
} from "./story9";
import { Sheet, tzs4 } from "./ui4";
import { Ico, type IconName } from "./icons";
import { TROPHIES10, trophiesEarned10 } from "./ui10";

type G = () => GameHandle | null;

function Btn({ children, onClick, tone = "ghost", label, disabled }: {
  children: ReactNode; onClick: () => void; tone?: string; label: string; disabled?: boolean;
}) {
  const tones: Record<string, string> = {
    gold: "border-[#fcd116] bg-[#fcd116] text-black",
    green: "border-[#1eb53a] bg-[#14532d] text-white",
    pink: "border-[#ff7ab0] bg-[#5c1430] text-white",
    sky: "border-[#38b6d8] bg-[#0c3a4a] text-white",
    red: "border-[#c2202e] bg-[#4a0e14] text-white",
    ghost: "border-white/25 bg-white/[0.07] text-white",
  };
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className={`bc-btn rounded-lg border px-3 py-2 text-[11.5px] font-black uppercase tracking-wide disabled:opacity-40 ${tones[tone] ?? tones.ghost}`}>
      {children}
    </button>
  );
}
function Bar({ label, icon, v, color }: { label: string; icon: string; v: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[9.5px] font-black uppercase tracking-[0.14em] text-white/80">
        <span>{icon} {label}</span><span className="tabular-nums">{Math.round(v)}</span>
      </div>
      <div className="mt-0.5 h-[8px] overflow-hidden rounded-full bg-white/15" role="meter"
        aria-label={`${label} ${Math.round(v)}`} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full transition-[width] duration-300"
          style={{ width: `${Math.max(0, Math.min(100, v))}%`, background: v < 20 ? "#ff4030" : color }} />
      </div>
    </div>
  );
}
const H = ({ children, color = "#fcd116" }: { children: ReactNode; color?: string }) => (
  <h3 className="pt-2 text-[12px] font-black uppercase tracking-[0.18em]" style={{ color }}>{children}</h3>
);


/** 1.2: a place is a card, not a form. Icon, name, the four numbers
 *  that matter, two big buttons, and a thumb-friendly close. The story
 *  of the place is one tap away, never in your face. */
export function PlaceCard({ icon, color, name, sub, price, owned, stats, blurb, close, children }: {
  icon: IconName; color: string; name: string; sub: string; price?: string; owned?: boolean;
  stats: [string, string][]; blurb?: string; close: () => void; children: ReactNode;
}) {
  const [more, setMore] = useState(false);
  return (
    <div className="absolute inset-x-0 bottom-0 z-40 flex justify-center p-2 pb-safe sm:p-4"
      style={{ animation: "bc-rise .34s var(--bc-spring) both" }}>
      <div className="bc-glass w-[min(640px,97vw)] overflow-hidden rounded-[1.7rem]">
        <div className="flex items-center gap-3 p-3.5 pb-2.5">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
            style={{ background: `linear-gradient(150deg, ${color}, #0a0f16 130%)` }}>
            <Ico n={icon} size={32} sw={1.7} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] font-black leading-tight text-white">{name}</div>
            <div className="truncate text-[10px] font-black uppercase tracking-[0.16em] text-white/55">{sub}</div>
            {price && <div className={`mt-0.5 text-[16px] font-black tabular-nums ${owned ? "text-[#7be495]" : "text-[#fcd116]"}`}>{price}</div>}
          </div>
          <button type="button" aria-label="Funga" onClick={close}
            className="bc-btn flex h-10 w-10 shrink-0 items-center justify-center self-start rounded-full bg-white/10 text-white">
            <Ico n="x" size={17} sw={2.6} />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1.5 px-3.5">
          {stats.slice(0, 4).map(([v, k]) => (
            <div key={k} className="rounded-xl bg-black/40 px-1 py-2 text-center">
              <span className="block truncate text-[12px] font-black tabular-nums text-white">{v}</span>
              <span className="block truncate text-[8px] font-black uppercase tracking-widest text-white/50">{k}</span>
            </div>
          ))}
        </div>
        {more && blurb && <p className="px-3.5 pt-2.5 text-[11.5px] font-semibold leading-snug text-white/75">{blurb}</p>}
        <div className="flex flex-wrap items-center gap-1.5 p-3.5 pt-2.5">
          {children}
          {blurb && (
            <button type="button" aria-label={more ? "Ficha maelezo" : "Maelezo zaidi"} onClick={() => setMore(!more)}
              className="bc-btn ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/80">
              <Ico n={more ? "chevD" : "info"} size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export const BigBtn = ({ children, onClick, gold = false, green = false, disabled, label }: {
  children: ReactNode; onClick: () => void; gold?: boolean; green?: boolean; disabled?: boolean; label: string;
}) => (
  <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
    className={`bc-btn flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-black uppercase tracking-wide disabled:opacity-40 ${gold ? "bg-[#fcd116] text-black" : green ? "bg-[#1eb53a] text-white" : "border border-white/30 text-white"}`}>
    {children}
  </button>
);
const BIZ_ICON: Record<string, IconName> = {
  duka: "shop", daladala: "bus", farm: "flower", hotel: "bed",
  garage: "wrench", coffee: "coffee", fish: "fish", lodge: "tree",
};

// ---------------- Chuma Gym mini-games ----------------
function GymGame({ game, done }: { game: G; done: (m: string) => void }) {
  const [mode, setMode] = useState("");
  const [pos, setPos] = useState(0);
  const [reps, setReps] = useState<number[]>([]);
  const [taps, setTaps] = useState(0);
  const [secs, setSecs] = useState(0);
  const [target, setTarget] = useState(-1);
  const [hits, setHits] = useState(0);
  const [round, setRound] = useState(0);
  const stateRef = useRef({ mode: "", taps: 0, hits: 0, round: 0 });
  stateRef.current = { mode, taps, hits, round };

  useEffect(() => {
    if (!mode) return;
    const t0 = performance.now();
    const iv = setInterval(() => {
      const t = (performance.now() - t0) / 1000;
      if (mode === "bench") setPos(Math.abs(((t * 0.85) % 2) - 1));       // 0..1..0
      if (mode === "run") {
        setSecs(Math.max(0, 8 - t));
        if (t >= 8) {
          clearInterval(iv);
          const score = Math.min(100, stateRef.current.taps * 2.4);
          setMode("");
          done(game()?.gym9("run", score)?.msg ?? "");
        }
      }
    }, 30);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    if (mode !== "boxing" || target < 0) return;
    const to = setTimeout(() => nextRound(false), 1050 - round * 45);
    return () => clearTimeout(to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, target, round]);

  const nextRound = (hit: boolean) => {
    const h = stateRef.current.hits + (hit ? 1 : 0);
    const r = stateRef.current.round + 1;
    setHits(h); setRound(r);
    if (r >= 10) {
      setMode(""); setTarget(-1);
      done(game()?.gym9("boxing", h * 10)?.msg ?? "");
    } else setTarget(Math.floor(Math.random() * 3));
  };

  if (!mode) return (
    <div className="grid gap-2 sm:grid-cols-3">
      {([
        ["bench", "🏋️ Bench Press", "Gonga wakati chuma kiko kijanini — reps 5"],
        ["run", "🏃 Mbio za Kasi", "Gonga haraka sana kwa sekunde 8"],
        ["boxing", "🥊 Ndondi", "Piga mfuko unaowaka — raundi 10"],
      ] as const).map(([id, name, sub]) => (
        <button key={id} type="button" aria-label={name}
          onClick={() => { setReps([]); setTaps(0); setHits(0); setRound(0); setSecs(8); setMode(id); if (id === "boxing") setTarget(Math.floor(Math.random() * 3)); }}
          className="bc-btn rounded-xl border border-[#c2202e]/70 bg-[#2a0a10]/80 p-3 text-left">
          <div className="text-[14px] font-black text-white">{name}</div>
          <div className="mt-0.5 text-[11px] font-bold text-white/70">{sub}</div>
        </button>
      ))}
    </div>
  );

  if (mode === "bench") return (
    <div className="rounded-xl border border-white/20 bg-black/50 p-4">
      <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-white">
        <span>🏋️ Bench press</span><span>Rep {reps.length + 1}/5 {reps.map((r) => (r > 80 ? "🔥" : r > 50 ? "💪" : "😖")).join("")}</span>
      </div>
      <div className="relative mt-3 h-9 overflow-hidden rounded-lg bg-gradient-to-r from-[#c2202e] via-[#e8b13a] to-[#1eb53a]">
        <div className="absolute inset-y-0 bg-white/85" style={{ left: "78%", width: "3%" }} />
        <div className="absolute inset-y-0 w-2.5 rounded bg-black shadow-[0_0_10px_#000]"
          style={{ left: `calc(${(pos * 100).toFixed(1)}% - 5px)` }} />
      </div>
      <button type="button" aria-label="Nyanyua — lift now"
        onClick={() => {
          const score = Math.max(0, 100 - Math.abs(pos - 0.8) * 260);
          const next = [...reps, score];
          if (next.length >= 5) { setMode(""); done(game()?.gym9("bench", next.reduce((a, b) => a + b, 0) / 5)?.msg ?? ""); }
          else setReps(next);
        }}
        className="bc-btn mt-3 w-full rounded-xl bg-[#c2202e] py-4 text-[16px] font-black uppercase tracking-widest text-white">
        Nyanyua! 🏋️
      </button>
      <p className="mt-1.5 text-center text-[10.5px] font-bold text-white/60">Simamisha chuma kwenye mstari mweupe kijanini</p>
    </div>
  );

  if (mode === "run") return (
    <div className="rounded-xl border border-white/20 bg-black/50 p-4">
      <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-white">
        <span>🏃 Mbio za kasi</span><span className="tabular-nums">{secs.toFixed(1)}s · hatua {taps}</span>
      </div>
      <div className="relative mt-3 h-10 overflow-hidden rounded-lg bg-[#1c2432]">
        <div className="absolute bottom-1 text-[26px] transition-[left] duration-100"
          style={{ left: `calc(${Math.min(94, taps * 2.2)}% )` }}>🏃🏾</div>
        <div className="absolute inset-y-0 right-2 w-1.5 bg-[#fcd116]" />
      </div>
      <button type="button" aria-label="Kimbia — tap fast" onPointerDown={() => setTaps((t) => t + 1)}
        className="bc-btn mt-3 w-full rounded-xl bg-[#14532d] py-5 text-[17px] font-black uppercase tracking-widest text-white">
        Kimbia! Kimbia! 🏃
      </button>
    </div>
  );

  return (
    <div className="rounded-xl border border-white/20 bg-black/50 p-4">
      <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-white">
        <span>🥊 Ndondi — mfuko mzito</span><span>Raundi {Math.min(10, round + 1)}/10 · 🎯 {hits}</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {["Kushoto", "Kati", "Kulia"].map((name, i) => (
          <button key={name} type="button" aria-label={`Piga ${name}`}
            onPointerDown={() => { if (target >= 0) nextRound(i === target); }}
            className={`bc-btn rounded-xl border py-6 text-[30px] transition-colors ${target === i
              ? "border-[#fcd116] bg-[#c2202e] shadow-[0_0_24px_rgba(252,209,22,.7)]"
              : "border-white/15 bg-white/[0.05] opacity-60"}`}>
            🥊
            <div className="text-[9.5px] font-black uppercase tracking-widest text-white">{name}</div>
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[10.5px] font-bold text-white/60">Piga mfuko unaowaka kabla haujapoa</p>
    </div>
  );
}

// ---------------- the panels ----------------
export function Panel9UI({ hud, game, on10 }: { hud: Hud; game: G; on10?: (v: "trophies" | "completion" | "epilogue" | "photo") => void }) {
  const p = hud.s4.panel4;
  const s = hud.s9;
  const [msg, setMsg] = useState("");
  const [slot, setSlot] = useState("");
  const [tab, setTab] = useState("");
  useEffect(() => { setMsg(""); setSlot(""); setTab(""); }, [p?.kind, p?.id]);
  const kinds = ["life9", "homes9", "home9", "furnish9", "furniture9", "bizlist9", "biz9", "careers9",
    "career9", "gym9", "barber9", "jeweler9", "shelter9", "pets9", "family9", "wedding9"];
  if (!p || !kinds.includes(p.kind)) return null;
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  const close = () => game()?.closePanel4();
  const open = (kind: string, id: string) => game()?.openPanel9(kind, id);
  const money = hud.cash + hud.bank;
  const Msg = msg ? <p className="px-4 pt-2 text-center text-[12.5px] font-extrabold text-[#fcd116]">{msg}</p> : null;
  const ownedHome = (id: string) => s.homes.find((h) => h.id === id);
  const ownedBiz = (id: string) => s.biz.find((b) => b.id === id);
  const needs = (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
      <Bar label="Shibe" icon="🍽️" v={hud.hunger} color="#ff9a3c" />
      <Bar label="Usingizi" icon="😴" v={s.energy} color="#8ab4ff" />
      <Bar label="Usafi" icon="🚿" v={s.hygiene} color="#2ee6c8" />
      <Bar label="Nguvu" icon="💪" v={s.fitness} color="#c2202e" />
    </div>
  );

  // ---- dashboard ----
  if (p.kind === "life9") {
    const ending = s.ending === "coop" ? "🤝 Uaminifu wa Barabara — the road belongs to everyone"
      : s.ending === "empire" ? "👑 Kariakoo Inashika Funguo — your people, your prices"
      : s.ending === "sell" ? "💼 Uliuza Barabara — rich, and building your own life"
      : "📖 Hadithi bado inaandikwa — Chapter 6 inasubiri";
    return (
      <Sheet title="Maisha Yangu" sub={`Baraka Mrema · ${hud.s4.repTitle} · kukamilika ${s.completion}%`} cash={hud.cash} close={close} accent="#14532d">
        {Msg}
        <div className="space-y-3 p-4">
          <div className="rounded-xl border border-[#fcd116]/60 bg-[#1a1608]/85 p-3">
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-white/70">Thamani yote · net worth</div>
            <div className="text-[26px] font-black leading-tight text-[#fcd116]">{tzs4(s.netWorth)}</div>
            <div className="text-[11.5px] font-bold text-white/80">
              Mfukoni {tzs4(hud.cash)} · benki {tzs4(hud.bank)} · biashara zinachuma {tzs4(s.bizRate)}/saa
              {s.tillTotal > 0 ? ` · 💰 ${tzs4(s.tillTotal)} kwenye droo` : ""}
            </div>
            <div className="mt-2 h-[10px] overflow-hidden rounded-full bg-white/15">
              <div className="h-full bg-gradient-to-r from-[#1eb53a] via-[#fcd116] to-[#38b6d8]" style={{ width: `${s.completion}%` }} />
            </div>
            <div className="mt-1 text-[10.5px] font-black uppercase tracking-widest text-white/75">
              BONGO CITY {s.completion}% · hadithi {hud.s4.done.length}/55 · mikoa {hud.s8.discovered.length}/9
            </div>
            <div className="mt-1.5 text-[12px] font-extrabold text-[#7be495]">{ending}</div>
          </div>
          {needs}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {([
              ["homes9", "🏠", `Nyumba ${s.homes.length}/${PROPERTIES9.length}`, s.familyHome ? PROPERTIES9.find((q) => q.id === s.familyHome)?.name ?? "" : "Nunua mlango wako"],
              ["bizlist9", "🏪", `Biashara ${s.biz.length}/${BUSINESSES9.length}`, s.biz.length ? `${tzs4(s.bizRate)}/saa` : "Duka, daladala, shamba…"],
              ["careers9", "🎖️", "Kazi za Heshima", CAREERS9.map((c) => c.ranks[s.careers[c.id]?.rank ?? 0]).join(" · ").slice(0, 42)],
              ["family9", s.married ? "💒" : "💍", s.married ? "Baraka & Neema" : s.engaged ? "Mmechumbiwa!" : "Neema", s.married ? `Furaha ${s.happiness}/100 · matukio ${s.familyEvents}` : `Mapenzi ${s.neemaLove}/100`],
              ["pets9", "🐾", s.pets.length ? s.pets.map((q) => q.name).join(" na ") : "Wanyama", s.pets.length ? "Marafiki wa miguu minne" : "Makazi ya Msasani yanasubiri"],
              ["gym9", "🏋️", `Chuma · nguvu ${s.fitness}`, `Mazoezi ${s.gymSessions} · ${s.fitness > 75 ? "mkufunzi anajivunia" : "chuma hakidanganyi"}`],
            ] as const).map(([kind, icon, name, sub]) => (
              <button key={kind} type="button" aria-label={name} onClick={() => open(kind, kind)}
                className="bc-btn rounded-xl border border-white/18 bg-white/[0.05] p-3 text-left">
                <div className="text-[20px] leading-none">{icon}</div>
                <div className="mt-1 text-[12.5px] font-black leading-tight text-white">{name}</div>
                <div className="mt-0.5 line-clamp-2 text-[10.5px] font-bold leading-snug text-white/65">{sub}</div>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {s.tillTotal > 1000 && <Btn tone="gold" label="Chukua pesa zote za biashara" onClick={() => act(game()?.collectBiz9())}>💰 Chukua {tzs4(s.tillTotal)}</Btn>}
            <Btn label="Nyumbani Furniture" onClick={() => open("furniture9", "dar")}>🛋️ Fanicha</Btn>
            <Btn label="Saluni ya Bongo" onClick={() => open("barber9", "dar")}>💈 Saluni</Btn>
            {!s.married && <Btn tone="pink" label="Vito na pete" onClick={() => open("jeweler9", "dar")}>💍 Vito</Btn>}
          </div>
          {on10 && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {([
                ["trophies", "🏆", `Tuzo ${trophiesEarned10(hud).length}/${TROPHIES10.length}`, "Shaba hadi tanzanite"],
                ["completion", "💯", `Kukamilika ${hud.s10.completion}%`, "Kila sehemu na uzito wake"],
                ["epilogue", "🌅", hud.s10.epilogueOpen ? `Siku za Uhuru ${hud.s10.epilogue.length}/12` : "Siku za Uhuru", hud.s10.epilogueOpen ? "Hakuna muda, hakuna anayekufukuza" : "Baada ya Chapter 6"],
                ["photo", "📸", `Picha ${hud.s10.photosTaken}`, "Kamera, pose, machweo"],
              ] as const).map(([v, icon, name, sub]) => (
                <button key={v} type="button" aria-label={name} onClick={() => on10(v)}
                  className="bc-btn rounded-xl border border-[#fcd116]/45 bg-[#1a1608]/70 p-3 text-left">
                  <div className="text-[20px] leading-none">{icon}</div>
                  <div className="mt-1 text-[12.5px] font-black leading-tight text-white">{name}</div>
                  <div className="mt-0.5 text-[10.5px] font-bold leading-snug text-white/65">{sub}</div>
                </button>
              ))}
            </div>
          )}
          <H color="#7be495">Urithi kwa namba</H>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11.5px] font-bold text-white/85 sm:grid-cols-3">
            <span>📖 Hadithi {hud.s4.done.length}/55</span>
            <span>⭐ {hud.s4.repTitle}</span>
            <span>🏠 Nyumba {s.homes.length} · fanicha {s.homes.reduce((a, h) => a + h.placed.length, 0)}</span>
            <span>🏪 Biashara {s.biz.length} · wafanyakazi {s.biz.reduce((a, b) => a + b.staff, 0)}</span>
            <span>🎖️ Zamu {Object.values(s.careers).reduce((a, c) => a + c.shifts, 0)}</span>
            <span>🚩 Mitaa {hud.s5.owned}/8 · Wana {hud.s5.crew}/3</span>
            <span>🔑 Magari {hud.s6.cars.length} · ⛵ {hud.s7.craft.length}</span>
            <span>🦁 Safari {hud.s8.tours} · 📸 {Object.keys(hud.s8.photos).length}/8</span>
            <span>🏁 Mbio {Object.values(hud.s4.races).reduce((a, x) => a + x.wins, 0)} wins</span>
            <span>🏘️ Majengo {hud.visited}/{hud.buildingsTotal}</span>
            <span>🍛 Milo {hud.mealsEaten} · 😴 {s.homes.length ? "nyumbani" : "barabarani"}</span>
            <span>❤️ Neema {s.neemaLove}/100{s.married ? " · mkeo" : ""}</span>
          </div>
        </div>
      </Sheet>
    );
  }

  // ---- houses ----
  if (p.kind === "homes9") return (
    <Sheet title="Nyumba za Nchi Nzima" sub={`Milango ${s.homes.length}/${PROPERTIES9.length} · mfukoni na benki ${tzs4(money)}`} cash={hud.cash} close={close} accent="#5c3a08">
      {Msg}
      <div className="grid gap-2 p-4 sm:grid-cols-2">
        {PROPERTIES9.map((q) => {
          const owned = ownedHome(q.id);
          return (
            <div key={q.id} className={`rounded-xl border p-3 ${owned ? "border-[#1eb53a]/80 bg-[#0a1f12]/85" : "border-white/18 bg-white/[0.04]"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="text-[13.5px] font-black leading-tight text-white">{q.icon} {q.name}</div>
                <div className={`shrink-0 text-[12px] font-black ${owned ? "text-[#7be495]" : "text-[#fcd116]"}`}>{owned ? "YAKO ✓" : tzs4(q.price)}</div>
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-white/60">{q.sub} · {HOME_DIMS9[q.tier]?.label}</div>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/80">{q.blurb}</p>
              {owned && <div className="mt-1 text-[10.5px] font-black uppercase tracking-wider text-[#7be495]">
                Fanicha {owned.placed.length}/{slotsFor9(q.tier).length}{s.familyHome === q.id ? " · 🏡 nyumbani kwenu" : ""}</div>}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {owned ? <>
                  <Btn tone="green" label={`Ingia ${q.name}`} onClick={() => act(game()?.enterHome9(q.id))}>🚪 Ingia</Btn>
                  <Btn label={`Panga fanicha ${q.name}`} onClick={() => open("furnish9", q.id)}>🛋️ Panga</Btn>
                  <Btn label={`GPS ${q.name}`} onClick={() => game()?.goto9("home9", q.id)}>🧭 GPS</Btn>
                  {s.familyHome !== q.id && <Btn label="Fanya nyumbani kwenu" onClick={() => act(game()?.setFamilyHome9(q.id))}>🏡 Makao makuu</Btn>}
                </> : <>
                  <Btn tone="gold" label={`Nunua ${q.name}`} disabled={money < q.price} onClick={() => act(game()?.buyHome9(q.id))}>🔑 Nunua</Btn>
                  <Btn label={`GPS ${q.name}`} onClick={() => game()?.goto9("home9", q.id)}>🧭 Nenda kaone</Btn>
                </>}
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );

  if (p.kind === "home9") {
    const q = PROPERTIES9.find((x) => x.id === p.id) as (typeof PROPERTIES9)[number];
    const owned = ownedHome(q.id);
    return (
      <>
        {Msg}
        <PlaceCard icon="home" color="#b4531f" name={q.name}
          sub={`${q.sub} · ${HOME_DIMS9[q.tier]?.label ?? ""}`}
          price={owned ? "Yako" : tzs4(q.price)} owned={!!owned} close={close}
          blurb={`${q.blurb} Ndani: sebule, jiko, bafu, kabati${q.tier >= 2 ? ", chumba cha kulala" : ""} — na kila fanicha unayochagua mwenyewe.${(s.married || s.engaged) ? " Ukiifanya nyumbani kwenu, Neema ataishi hapa." : ""}`}
          stats={[[q.tier === 1 ? "Studio" : q.tier === 2 ? "Familia" : "Kubwa", "ukubwa"],
            [`${slotsFor9(q.tier).length}`, "fanicha"],
            [owned ? `${owned.placed.length}` : "—", "zilizowekwa"],
            [owned ? "Nyumbani" : money >= q.price ? "Tayari" : tzs4(q.price - money), owned ? "miliki" : money >= q.price ? "unaweza" : "bado unahitaji"]]}>
          {owned ? <>
            <BigBtn green label="Ingia ndani" onClick={() => act(game()?.enterHome9(q.id))}><Ico n="door" size={15} /> Ingia</BigBtn>
            <BigBtn label="Panga fanicha" onClick={() => open("furnish9", q.id)}><Ico n="sofa" size={15} /> Panga</BigBtn>
            {s.familyHome !== q.id && <BigBtn label="Makao makuu" onClick={() => act(game()?.setFamilyHome9(q.id))}><Ico n="heart" size={15} /></BigBtn>}
            <BigBtn label={`Uza nyumba kwa ${tzs4(q.price * 0.82)}`} onClick={() => act(game()?.sellHome9(q.id))}>Uza</BigBtn>
          </> : <>
            <BigBtn gold label={`Nunua ${q.name}`} disabled={money < q.price} onClick={() => act(game()?.buyHome9(q.id))}>
              <Ico n="key" size={15} /> Nunua</BigBtn>
            <BigBtn label="Nenda kaone" onClick={() => game()?.goto9("home9", q.id)}><Ico n="nav" size={15} /> Nenda</BigBtn>
          </>}
          <BigBtn label="Nyumba zote" onClick={() => open("homes9", "homes9")}><Ico n="layers" size={15} /></BigBtn>
        </PlaceCard>
      </>
    );
  }

  // ---- furnishing ----
  if (p.kind === "furnish9") {
    const q = PROPERTIES9.find((x) => x.id === p.id) as (typeof PROPERTIES9)[number];
    const owned = ownedHome(q.id);
    const slots = slotsFor9(q.tier);
    const cur = slots.find((x) => x.id === slot);
    return (
      <Sheet title={`Panga — ${q.name}`} sub={`Fanicha ${owned?.placed.length ?? 0}/${slots.length} · ghalani ${s.storage.reduce((a, x) => a + x.n, 0)}`} cash={hud.cash} close={close} accent="#5c3a08">
        {Msg}
        <div className="space-y-2 p-4">
          <p className="text-[11.5px] font-bold text-white/75">Gonga nafasi, chagua fanicha kutoka ghalani — utaiona ikikaa ndani mara moja. Zungusha, hamisha, badilisha: nyumba ni yako.</p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {slots.map((sl) => {
              const pl = owned?.placed.find((x) => x.slot === sl.id);
              const f = FURNITURE9.find((x) => x.id === pl?.item);
              return (
                <button key={sl.id} type="button" aria-label={sl.label} onClick={() => setSlot(slot === sl.id ? "" : sl.id)}
                  className={`bc-btn rounded-lg border p-2.5 text-left ${slot === sl.id ? "border-[#fcd116] bg-[#1a1608]/90" : pl ? "border-[#1eb53a]/60 bg-white/[0.05]" : "border-dashed border-white/25 bg-white/[0.03]"}`}>
                  <div className="text-[9px] font-black uppercase tracking-widest text-white/55">{sl.room}</div>
                  <div className="text-[12px] font-black leading-tight text-white">{f ? `${f.icon} ${f.name}` : `＋ ${sl.label}`}</div>
                  {f && <div className="text-[10px] font-bold text-white/60">{sl.label}</div>}
                </button>
              );
            })}
          </div>
          {cur && (
            <div className="rounded-xl border border-[#fcd116]/60 bg-black/50 p-3">
              <div className="text-[12px] font-black uppercase tracking-wider text-[#fcd116]">{cur.label}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.storage.filter((x) => FURNITURE9.find((f) => f.id === x.id)?.kind === cur.kind).map((x) => {
                  const f = FURNITURE9.find((q2) => q2.id === x.id) as (typeof FURNITURE9)[number];
                  return <Btn key={x.id} tone="gold" label={`Weka ${f.name}`} onClick={() => act(game()?.placeFurniture9(q.id, cur.id, x.id))}>
                    {f.icon} {f.name}{x.n > 1 ? ` ×${x.n}` : ""}</Btn>;
                })}
                {owned?.placed.some((x) => x.slot === cur.id) && <>
                  <Btn label="Zungusha fanicha" onClick={() => act(game()?.rotateFurniture9(q.id, cur.id))}>↻ Zungusha</Btn>
                  <Btn label="Rudisha ghalani" onClick={() => act(game()?.removeFurniture9(q.id, cur.id))}>📦 Ghalani</Btn>
                </>}
              </div>
              {!s.storage.some((x) => FURNITURE9.find((f) => f.id === x.id)?.kind === cur.kind) && (
                <p className="mt-1.5 text-[11.5px] font-bold text-white/70">Huna fanicha ya hapa ghalani bado.</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FURNITURE9.filter((f) => f.kind === cur.kind).map((f) => (
                  <Btn key={f.id} label={`Nunua na uweke ${f.name}`} disabled={money < f.price}
                    onClick={() => { const r = game()?.buyFurniture9(f.id); if (r?.ok) act(game()?.placeFurniture9(q.id, cur.id, f.id)); else act(r); }}>
                    🛒 {f.icon} {f.name} · {tzs4(f.price)}</Btn>
                ))}
              </div>
            </div>
          )}
          <Btn label="Nyumbani Furniture yote" onClick={() => open("furniture9", "dar")}>🛋️ Duka la fanicha lote</Btn>
        </div>
      </Sheet>
    );
  }

  if (p.kind === "furniture9") return (
    <Sheet title="Nyumbani Furniture" sub="Mbao wa mninga, vitenge vya NEEMA, tunawasilisha ghalani" cash={hud.cash} close={close} accent="#5c3a08">
      {Msg}
      <div className="space-y-2 p-4">
        {s.storage.length > 0 && <>
          <H color="#7be495">📦 Ghalani kwako — ipange nyumbani</H>
          <div className="flex flex-wrap gap-1.5">
            {s.storage.map((x) => {
              const f = FURNITURE9.find((q) => q.id === x.id);
              return <span key={x.id} className="flex items-center gap-1.5 rounded-lg border border-[#1eb53a]/50 bg-white/[0.05] px-2.5 py-1.5 text-[11px] font-black text-white">
                {f?.icon} {f?.name}{x.n > 1 ? ` ×${x.n}` : ""}
                <button type="button" aria-label={`Uza ${f?.name}`} onClick={() => act(game()?.sellFurniture9(x.id))}
                  className="bc-btn rounded bg-white/15 px-1.5 py-0.5 text-[9.5px] uppercase">Uza</button>
              </span>;
            })}
          </div>
          {s.insideHome && <Btn tone="green" label="Rudi kupanga nyumba" onClick={() => open("furnish9", s.insideHome)}>🛋️ Panga sasa</Btn>}
        </>}
        <div className="grid gap-2 sm:grid-cols-2">
          {FURNITURE9.map((f) => (
            <div key={f.id} className="rounded-xl border border-white/18 bg-white/[0.04] p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[13px] font-black leading-tight text-white">{f.icon} {f.name}</div>
                <div className="shrink-0 text-[12px] font-black text-[#fcd116]">{tzs4(f.price)}</div>
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-white/55">{f.en}</div>
              <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-white/80">{f.blurb}</p>
              <div className="mt-2"><Btn tone="gold" label={`Nunua ${f.name}`} disabled={money < f.price}
                onClick={() => act(game()?.buyFurniture9(f.id))}>🛒 Nunua</Btn></div>
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );

  // ---- businesses ----
  if (p.kind === "biz9") {
    const b = BUSINESSES9.find((x) => x.id === p.id) as (typeof BUSINESSES9)[number];
    const o = ownedBiz(b.id);
    return (
      <>
        {Msg}
        <PlaceCard icon={BIZ_ICON[b.id] ?? "shop"} color={b.color} name={b.name} sub={b.sub}
          price={o ? `Kiwango ${o.level}/5 · yako` : tzs4(b.price)} owned={!!o} blurb={b.blurb} close={close}
          stats={o
            ? [[tzs4(Math.floor(o.till)), "drooni"], [`${tzs4(o.rate)}/saa`, "kipato"],
               [`${o.staff}`, "wafanyakazi"], [`${Math.round(o.condition)}%`, "hali"]]
            : [[`${tzs4(b.base)}/saa`, "kipato"], [`${b.staffNames.length}`, "wafanyakazi"],
               ["5", "viwango"], [money >= b.price ? "Tayari" : tzs4(b.price - money), money >= b.price ? "unaweza" : "bado unahitaji"]]}>
          {o ? <>
            <BigBtn gold label={`Chukua droo ya ${b.name}`} disabled={o.till < 1000} onClick={() => act(game()?.collectBiz9(b.id))}>
              <Ico n="wallet" size={15} /> {tzs4(Math.floor(o.till))}</BigBtn>
            {o.level < 5 && <BigBtn label={`Boresha: ${b.upgradeNames[o.level - 1]}`} onClick={() => act(game()?.upgradeBiz9(b.id))}>
              <Ico n="chevU" size={15} sw={2.6} /> Boresha</BigBtn>}
            {o.staff < b.staffNames.length && <BigBtn label={`Ajiri ${b.staffNames[o.staff]}`} onClick={() => act(game()?.hireBiz9(b.id))}>
              <Ico n="users" size={15} /> Ajiri</BigBtn>}
            <BigBtn label="Matengenezo" onClick={() => act(game()?.maintainBiz9(b.id))}><Ico n="wrench" size={15} /></BigBtn>
            <BigBtn label="Tangazo la redio" onClick={() => act(game()?.promoBiz9(b.id))}><Ico n="speaker" size={15} /></BigBtn>
          </> : <>
            <BigBtn gold label={`Nunua ${b.name}`} disabled={money < b.price} onClick={() => act(game()?.buyBiz9(b.id))}>
              <Ico n="key" size={15} /> Nunua</BigBtn>
            <BigBtn label="Nenda kaone" onClick={() => game()?.goto9("biz9", b.id)}><Ico n="nav" size={15} /> Nenda</BigBtn>
          </>}
          <BigBtn label="Biashara zote" onClick={() => open("bizlist9", "bizlist9")}><Ico n="layers" size={15} /></BigBtn>
        </PlaceCard>
      </>
    );
  }
  if (p.kind === "bizlist9") {
    return (
      <Sheet title="Biashara Zangu" sub={`Zinachuma ${tzs4(s.bizRate)}/saa · droo ${tzs4(s.tillTotal)}`}
        cash={hud.cash} close={close} accent="#0c3a2a">
        {Msg}
        <div className="space-y-2 p-4">
          {s.tillTotal > 1000 &&
            <BigBtn gold label="Chukua pesa zote" onClick={() => act(game()?.collectBiz9())}>
              <Ico n="wallet" size={15} /> Droo zote · {tzs4(s.tillTotal)}</BigBtn>}
          <div className="grid gap-2 sm:grid-cols-2">
            {BUSINESSES9.map((b) => {
              const o = ownedBiz(b.id);
              return (
                <button key={b.id} type="button" aria-label={b.name} onClick={() => open("biz9", b.id)}
                  className={`bc-btn flex items-center gap-3 rounded-2xl border p-3 text-left ${o ? "border-[#1eb53a]/70 bg-[#0a1f12]/85" : "border-white/14 bg-white/[0.04]"}`}>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ background: `linear-gradient(150deg, ${b.color}, #0a0f16 130%)` }}>
                    <Ico n={BIZ_ICON[b.id] ?? "shop"} size={23} sw={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-black text-white">{b.name}</span>
                    <span className="block text-[10px] font-bold text-white/55">
                      {o ? `${tzs4(o.rate)}/saa · droo ${tzs4(Math.floor(o.till))}` : `${tzs4(b.base)}/saa`}
                    </span>
                  </span>
                  <span className={`shrink-0 text-[12px] font-black tabular-nums ${o ? "text-[#7be495]" : "text-[#fcd116]"}`}>
                    {o ? `Lv ${o.level}` : tzs4(b.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Sheet>
    );
  }

  // ---- careers ----
  if (p.kind === "careers9" || p.kind === "career9") {
    const list = p.kind === "career9" ? CAREERS9.filter((c) => c.id === p.id) : CAREERS9;
    return (
      <Sheet title={p.kind === "career9" ? p.title : "🎖️ Kazi za Heshima"}
        sub={p.kind === "career9" ? p.sub : "Zamu za kweli, sare, na vyeo unavyostahili"}
        cash={hud.cash} close={close} accent="#16283e">
        {Msg}
        <div className="space-y-2 p-4">
          {list.map((c) => {
            const rec = s.careers[c.id] ?? { shifts: 0, earned: 0, rank: 0 };
            const next = RANK_XP9[rec.rank + 1];
            return (
              <div key={c.id} className="rounded-xl border border-white/18 bg-white/[0.04] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[13.5px] font-black leading-tight text-white">{c.icon} {c.name}</div>
                  <div className="shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-black uppercase tracking-wider text-black" style={{ background: c.color }}>
                    {c.ranks[rec.rank]}</div>
                </div>
                <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/80">{c.blurb}</p>
                <div className="mt-2 flex items-center gap-1">
                  {c.ranks.map((r, i) => (
                    <span key={r} title={r} className={`h-2 flex-1 rounded-full ${i <= rec.rank ? "" : "bg-white/15"}`}
                      style={i <= rec.rank ? { background: c.color } : undefined} />
                  ))}
                </div>
                <div className="mt-1 text-[10.5px] font-black uppercase tracking-wider text-white/65">
                  Zamu {rec.shifts} · umechuma {tzs4(rec.earned)}
                  {next !== undefined ? ` · zamu ${next - rec.shifts} mpaka ${c.ranks[rec.rank + 1]}` : " · cheo cha juu 🎖️"}
                </div>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {c.shifts.map((sh, i) => (
                    <button key={sh.label} type="button" aria-label={sh.label}
                      onClick={() => act(game()?.startShift9(c.id, i))}
                      className="bc-btn rounded-lg border border-white/22 bg-black/40 p-2.5 text-left">
                      <div className="text-[12px] font-black leading-tight text-white">{sh.label}</div>
                      <div className="text-[10.5px] font-bold text-[#7be495]">
                        {tzs4(sh.pay * (1 + rec.rank * 0.4))} · vituo {sh.stops.length} · sare inatolewa</div>
                    </button>
                  ))}
                </div>
                <div className="mt-2"><Btn label={`GPS ${c.name}`} onClick={() => game()?.goto9("career9", c.id)}>🧭 Kituo cha kazi</Btn></div>
              </div>
            );
          })}
        </div>
      </Sheet>
    );
  }

  // ---- gym ----
  if (p.kind === "gym9") return (
    <Sheet title="Chuma Gym" sub={p.id === "home" ? "Vyuma vya nyumbani — visingizio hakuna" : "Mkufunzi anasema: chuma hakidanganyi"} cash={hud.cash} close={close} accent="#3a0e14">
      {Msg}
      <div className="space-y-3 p-4">
        {needs}
        <p className="text-[11.5px] font-bold text-white/75">
          Nguvu za kweli: kifua na mikono hukua, unakimbia haraka zaidi na stamina hudumu.
          Mazoezi yanakula usingizi na usafi — oga na ule baadaye, kama mtu.
        </p>
        <GymGame game={game} done={setMsg} />
        <div className="text-[11px] font-black uppercase tracking-wider text-white/65">
          Mazoezi {s.gymSessions} · {s.fitness > 80 ? "Tembo Jr anakwepa sasa" : s.fitness > 55 ? "Boda boys wamegundua" : "Barabara imekujenga, chuma kitakumaliza"}
        </div>
      </div>
    </Sheet>
  );

  // ---- barber & tattoos ----
  if (p.kind === "barber9") return (
    <Sheet title="Saluni ya Bongo" sub="Kinyozi anajua habari za mji zote — na fade yako" cash={hud.cash} close={close} accent="#2a0e22">
      {Msg}
      <div className="space-y-2 p-4">
        <div className="flex gap-1.5">
          {([["hair", "✂️ Nywele"], ["tattoo", "🎨 Tattoo"]] as const).map(([id, name]) => (
            <Btn key={id} tone={(tab || "hair") === id ? "gold" : "ghost"} label={name} onClick={() => setTab(id)}>{name}</Btn>
          ))}
        </div>
        {(tab || "hair") === "hair" ? <>
          <H color="#ff7ab0">Mtindo wa nywele</H>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {HAIR9.map((h) => (
              <button key={h.id} type="button" aria-label={h.name} onClick={() => act(game()?.barber9("hair", h.id))}
                className={`bc-btn rounded-lg border p-2.5 text-left ${s.hair === h.id ? "border-[#ff7ab0] bg-[#2a0e22]/90" : "border-white/18 bg-white/[0.04]"}`}>
                <div className="text-[16px]">{h.icon}</div>
                <div className="text-[11.5px] font-black leading-tight text-white">{h.name}{s.hair === h.id ? " ✓" : ""}</div>
                <div className="text-[10px] font-bold text-white/60">{h.en} · {tzs4(h.price)}</div>
              </button>
            ))}
          </div>
          <H color="#ff7ab0">Ndevu</H>
          <div className="flex flex-wrap gap-1.5">
            {BEARD9.map((b) => <Btn key={b.id} tone={s.beard === b.id ? "pink" : "ghost"} label={b.name}
              onClick={() => act(game()?.barber9("beard", b.id))}>{b.name}{s.beard === b.id ? " ✓" : ` · ${tzs4(b.price)}`}</Btn>)}
          </div>
          <H color="#ff7ab0">Rangi</H>
          <div className="flex flex-wrap gap-1.5">
            {DYE9.map((d) => (
              <button key={d.id} type="button" aria-label={d.name} onClick={() => act(game()?.barber9("dye", d.id))}
                className={`bc-btn flex items-center gap-2 rounded-lg border px-3 py-2 text-[11.5px] font-black uppercase text-white ${s.dye === d.id ? "border-[#ff7ab0] bg-[#2a0e22]" : "border-white/25 bg-white/[0.07]"}`}>
                <span className="h-4 w-4 rounded-full border border-white/50" style={{ background: `#${d.color.toString(16).padStart(6, "0")}` }} />
                {d.name}{s.dye === d.id ? " ✓" : ""}
              </button>
            ))}
          </div>
        </> : <>
          <p className="text-[11.5px] font-bold text-white/75">Msanii wa Saluni huchora hadithi yako tu — kitenge, simba, barabara kuu, mama. Chagua mkono, chagua hadithi.</p>
          {(["armL", "armR"] as const).map((spot) => (
            <div key={spot}>
              <H color="#ff7ab0">{spot === "armL" ? "💪 Mkono wa kushoto" : "💪 Mkono wa kulia"}{s.tattoos[spot] ? ` — ${TATTOOS9.find((t) => t.id === s.tattoos[spot])?.name}` : ""}</H>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {TATTOOS9.map((t) => (
                  <button key={t.id} type="button" aria-label={`${t.name} ${spot}`} onClick={() => act(game()?.tattoo9(spot, t.id))}
                    className={`bc-btn rounded-lg border p-2.5 text-left ${s.tattoos[spot] === t.id ? "border-[#ff7ab0] bg-[#2a0e22]/90" : "border-white/18 bg-white/[0.04]"}`}>
                    <div className="flex justify-between gap-2">
                      <span className="text-[12px] font-black text-white">{t.icon} {t.name}{s.tattoos[spot] === t.id ? " ✓" : ""}</span>
                      <span className="text-[11px] font-black text-[#fcd116]">{tzs4(t.price)}</span>
                    </div>
                    <div className="text-[10.5px] font-semibold text-white/70">{t.blurb}</div>
                  </button>
                ))}
              </div>
              {s.tattoos[spot] && <div className="mt-1.5"><Btn label="Futa tattoo" onClick={() => act(game()?.tattoo9(spot, ""))}>Futa hii</Btn></div>}
            </div>
          ))}
        </>}
      </div>
    </Sheet>
  );

  // ---- ring, proposal, wedding ----
  if (p.kind === "jeweler9" || p.kind === "wedding9") return (
    <Sheet title={s.engaged ? "💒 Harusi — Baraka & Neema" : "💍 Vito — Tanzanite na Dhahabu"}
      sub={`Neema ${s.neemaLove}/100 · ${s.married ? "mmeoana ❤️" : s.engaged ? "ameshasema ndiyo!" : s.ring ? "pete iko mfukoni" : "chini ya Kilimanjaro"}`}
      cash={hud.cash} close={close} accent="#16283e">
      {Msg}
      <div className="space-y-2 p-4">
        {s.married ? <>
          <p className="text-[13px] font-semibold text-white/90">
            Mmeoana {WEDDINGS9.find((v) => v.id === s.weddingVenue)?.name}. Mvua ya utepe, pilau ya mama wawili,
            na bajaj iliyoongoza gwaride. Maisha ya familia yako nyumbani kwenu.
          </p>
          <Btn tone="pink" label="Maisha ya familia" onClick={() => open("family9", "family9")}>🏡 Maisha ya familia</Btn>
        </> : s.engaged ? <>
          <p className="text-[12.5px] font-semibold text-white/90">
            "Maji yote mawili, kama ulivyoahidi." Chagua mahali — Neema atashona siku, mama wawili watapika,
            Deo ataleta bajaj yenye utepe bila kujali mnasema nini.
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {WEDDINGS9.map((v) => (
              <div key={v.id} className="rounded-xl border border-[#ff7ab0]/60 bg-[#2a0e22]/70 p-3">
                <div className="text-[20px]">{v.icon}</div>
                <div className="text-[13px] font-black leading-tight text-white">{v.name}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-white/60">{v.en}</div>
                <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">{v.blurb}</p>
                <div className="mt-2"><Btn tone="pink" label={`Harusi ${v.name}`} disabled={money < v.price}
                  onClick={() => act(game()?.wedding9(v.id))}>💒 {tzs4(v.price)}</Btn></div>
              </div>
            ))}
          </div>
        </> : <>
          <div className="grid gap-2 sm:grid-cols-3">
            {RINGS9.map((r) => (
              <div key={r.id} className={`rounded-xl border p-3 ${s.ring === r.id ? "border-[#8ab4ff] bg-[#0c1a3a]/90" : "border-white/18 bg-white/[0.04]"}`}>
                <div className="text-[22px]">{r.icon}</div>
                <div className="text-[12.5px] font-black leading-tight text-white">{r.name}{s.ring === r.id ? " ✓" : ""}</div>
                <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">{r.blurb}</p>
                <div className="mt-2"><Btn tone="sky" label={`Nunua ${r.name}`} disabled={money < r.price || s.ring === r.id}
                  onClick={() => act(game()?.buyRing9(r.id))}>{tzs4(r.price)}</Btn></div>
              </div>
            ))}
          </div>
          <H color="#ff7ab0">💍 Piga goti — mahali petu</H>
          <p className="text-[11.5px] font-bold text-white/75">
            {s.neemaLove < 65
              ? `Neema yuko ${s.neemaLove}/100. Toka naye, maliza hadithi, mletee zawadi — halafu rudi na pete.`
              : "Anakupenda vya kutosha, mbebaji. Chagua machweo."}
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {PROPOSAL_SPOTS9.map((q) => (
              <button key={q.id} type="button" aria-label={`Piga goti ${q.name}`} disabled={!s.ring}
                onClick={() => act(game()?.propose9(q.id))}
                className="bc-btn rounded-lg border border-[#ff7ab0]/60 bg-[#2a0e22]/70 p-3 text-left disabled:opacity-40">
                <div className="text-[13px] font-black text-white">{q.icon} {q.name}</div>
                <div className="text-[10.5px] font-bold text-white/65">{q.en}</div>
              </button>
            ))}
          </div>
          {!s.ring && <p className="text-[11px] font-bold text-white/60">Nunua pete kwanza — goti tupu si mpango.</p>}
        </>}
      </div>
    </Sheet>
  );

  // ---- family ----
  if (p.kind === "family9") return (
    <Sheet title="Maisha ya Familia" sub={s.married ? `Baraka & Neema Mrema · furaha ${s.happiness}/100` : "Neema Shayo"} cash={hud.cash} close={close} accent="#5c1430">
      {Msg}
      <div className="space-y-3 p-4">
        <div className="grid gap-2 sm:grid-cols-2">
          <Bar label="Mapenzi ya Neema" icon="❤️" v={s.neemaLove} color="#ff7ab0" />
          {s.married && <Bar label="Furaha ya familia" icon="🏡" v={s.happiness} color="#fcd116" />}
        </div>
        {!s.married ? <>
          <p className="text-[12.5px] font-semibold leading-relaxed text-white/90">
            {s.engaged
              ? "Ameshasema ndiyo. Mama wawili tayari wanabishana kuhusu pilau na samaki, na Deo anang'arisha bajaj."
              : "Kitenge chake kimevaa nchi nzima, na wewe umebeba kila kreti. Kuna pete ya tanzanite Kariakoo yenye jina lako juu yake, mbebaji."}
          </p>
          <Btn tone="pink" label={s.engaged ? "Panga harusi" : "Vito na pete"} onClick={() => open("jeweler9", "dar")}>
            {s.engaged ? "💒 Panga harusi" : "💍 Pete na goti"}</Btn>
        </> : <>
          <div className="text-[12px] font-bold text-white/85">
            {s.familyHome
              ? `🏡 Nyumbani kwenu: ${PROPERTIES9.find((q) => q.id === s.familyHome)?.name} — Neema yuko ndani na cherehani yake, chai iko tayari.`
              : "Nunua nyumba na uifanye nyumbani kwenu — Neema anasubiri na cherehani yake."}
            {" "}Matukio ya familia {s.familyEvents}.
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {FAMILY_EVENTS9.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-[#ff7ab0]/50 bg-[#2a0e22]/60 p-3">
                <div className="text-[13px] font-black text-white">{ev.icon} {ev.name}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-white/60">{ev.en}</div>
                <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">{ev.blurb}</p>
                <div className="mt-2"><Btn tone="pink" label={ev.name} disabled={!s.familyHome || money < ev.cost}
                  onClick={() => act(game()?.familyEvent9(ev.id))}>{tzs4(ev.cost)}</Btn></div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {s.familyHome && <Btn tone="green" label="Ingia nyumbani kwenu" onClick={() => act(game()?.enterHome9(s.familyHome))}>🚪 Nyumbani</Btn>}
            <Btn label="Nyumba zote" onClick={() => open("homes9", "homes9")}>🏠 Nyumba</Btn>
          </div>
        </>}
      </div>
    </Sheet>
  );

  // ---- pets ----
  if (p.kind === "shelter9" || p.kind === "pets9") return (
    <Sheet title={p.kind === "shelter9" ? "🐾 Makazi ya Wanyama" : "🐾 Wanyama Wangu"}
      sub={`Chakula cha wanyama ${s.petFood} · ${s.pets.length}/2 marafiki`} cash={hud.cash} close={close} accent="#0a2e22">
      {Msg}
      <div className="space-y-2 p-4">
        {s.pets.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {s.pets.map((pet) => {
              const d = PETS9.find((q) => q.id === pet.id) as (typeof PETS9)[number];
              return (
                <div key={pet.id} className="rounded-xl border border-[#1eb53a]/70 bg-[#0a1f12]/85 p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-[15px] font-black text-white">{d.icon} {pet.name}</div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-[#7be495]">{pet.following ? "anakufuata 🐾" : "nyumbani 🏠"}</div>
                  </div>
                  <div className="text-[10.5px] font-bold text-white/65">{d.breed}</div>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <Bar label="Shibe" icon="🍖" v={pet.hunger} color="#ff9a3c" />
                    <Bar label="Furaha" icon="❤️" v={pet.happy} color="#ff7ab0" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Btn tone="gold" label={`Lisha ${pet.name}`} onClick={() => act(game()?.petCare9(pet.id, "feed"))}>🍖 Lisha ({s.petFood})</Btn>
                    <Btn tone="green" label={`Cheza na ${pet.name}`} onClick={() => { act(game()?.petCare9(pet.id, "play")); if (!s.insideHome) close(); }}>🎾 Cheza</Btn>
                    <Btn label={`Bembeza ${pet.name}`} onClick={() => act(game()?.petCare9(pet.id, "pet"))}>❤️ Bembeza</Btn>
                    <Btn label={pet.following ? `${pet.name} abaki nyumbani` : `Ita ${pet.name}`} onClick={() => act(game()?.petCare9(pet.id, "toggle"))}>
                      {pet.following ? "🏠 Baki nyumbani" : "🐾 Njoo!"}</Btn>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <Btn label="Nunua chakula cha wanyama" onClick={() => act(game()?.buyPetFood9())}>🐾 Chakula ×4 · TZS 45,000</Btn>
        {p.kind === "shelter9" && <>
          <H color="#7be495">Wanakusubiri — wao wanakuchagua</H>
          <div className="grid gap-2 sm:grid-cols-2">
            {PETS9.filter((d) => !s.pets.some((q) => q.id === d.id)).map((d) => (
              <div key={d.id} className="rounded-xl border border-white/18 bg-white/[0.04] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-[15px] font-black text-white">{d.icon} {d.name}</div>
                  <div className="text-[11.5px] font-black text-[#fcd116]">{tzs4(d.fee)}</div>
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-white/60">{d.breed}</div>
                <p className="mt-1 text-[11.5px] font-semibold leading-snug text-white/80">{d.blurb}</p>
                <div className="mt-2"><Btn tone="green" label={`Adopt ${d.name}`} disabled={s.pets.length >= 2 || money < d.fee}
                  onClick={() => act(game()?.adoptPet9(d.id))}>🐾 Mchague — atumchagua pia</Btn></div>
              </div>
            ))}
          </div>
        </>}
        {p.kind === "pets9" && !s.pets.length && (
          <div className="space-y-2">
            <p className="text-[12.5px] font-semibold text-white/90">Bado huna mnyama. Simba wa Msasani amekuwa akimfuata Deo kwa wiki — makazi yanasema anachagua watu wake, na anatazama wewe.</p>
            <Btn tone="green" label="Makazi ya wanyama" onClick={() => game()?.goto9("shelter9", "dar")}>🧭 Makazi ya Msasani</Btn>
          </div>
        )}
      </div>
    </Sheet>
  );
  return null;
}
