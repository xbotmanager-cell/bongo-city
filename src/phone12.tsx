// BONGO CITY 1.2 — the phone, for real.
//
// BongoGram, BongoChat, BongoBet, BongoTube, BongoTok, Habari, Picha,
// Kamera, Ramani, Soko, Klabu, Biashara, Muziki, Sauti ya Polisi, Wenzi,
// Tarehe, Vidokezo, Kikokotoo, Saa — and Mtandao, a real browser that
// shows real pages inside the phone where sites allow embedding, and
// says so honestly where they don't. Every name here is original; the
// feeds are written for this city and they react to what you actually
// did in it. Each character's phone leans toward their own life.
import { useEffect, useMemo, useState } from "react";
import {
  TOWNS12, CLUB_DJS12, PHONES12, CLUB_UPGRADES12, CLUB_PRICE12, PROPERTIES9, BUSINESSES9, ITEMS,
  type GameHandle, type Hud,
} from "./game";
import { CAST, GIRLS, GIRL_INFO } from "./story";
import { SHOWROOM } from "./story6";

import { Ico, type IconName } from "./icons";
import { tzs4 } from "./ui4";
import { BongoBet13 } from "./bongobet";

type G = () => GameHandle | null;
export interface PhoneCtx { hud: Hud; game: G; close: () => void; setMsg: (m: string) => void; go: (tab: string) => void }

/** The extra apps on the home grid, after the Stage 4 seven. */
export const APPS12: [string, IconName, string, string][] = [
  ["gram", "camera", "BongoGram", "#e05c9a"], ["chat", "message", "BongoChat", "#1eb53a"],
  ["bet", "trophy", "BongoBet", "#f5a623"], ["tube", "play", "BongoTube", "#e52e2e"],
  ["tok", "music", "BongoTok", "#23272e"], ["browser", "compass", "Mtandao", "#38b6d8"],
  ["news", "book", "Habari", "#b4531f"], ["gallery", "flower", "Picha", "#7a3fa0"],
  ["kamera", "camera", "Kamera", "#3a424c"], ["ramani", "map", "Ramani", "#0e7c86"],
  ["soko", "cart", "Soko", "#fcd116"], ["klabu", "headphones", "Klabu", "#c22e5c"],
  ["biashara", "briefcase", "Biashara", "#14532d"], ["muziki", "speaker", "Muziki", "#5b2d8e"],
  ["wenzi", "heart", "Wenzi", "#ff7ab0"], ["polisi", "shield", "Polisi", "#2c3a52"],
  ["tarehe", "clock", "Tarehe", "#c2202e"], ["notes", "layers", "Vidokezo", "#e8b13a"],
  ["calc", "layers", "Kikokotoo", "#3a424c"], ["saa", "timer", "Saa", "#14181d"],
];

const dayOf = (hud: Hud) => Math.floor(hud.char12.clock / 24);
function seeded(seed: number) {
  let a = seed * 2654435761 >>> 0;
  return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return (a >>> 0) / 4294967296; };
}
const pickN = <T,>(arr: T[], n: number, r: () => number): T[] => {
  const copy = [...arr]; const out: T[] = [];
  while (out.length < Math.min(n, copy.length)) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0] as T);
  return out;
};
const H = ({ children, color = "#fcd116" }: { children: React.ReactNode; color?: string }) => (
  <div className="mb-2.5 flex items-center gap-2">
    <span className="h-4 w-1 rounded-full" style={{ background: color }} />
    <span className="text-[13px] font-black tracking-tight text-white">{children}</span>
  </div>
);
const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[1.25rem] bg-gradient-to-b from-white/[0.09] to-white/[0.045] p-3 shadow-[0_10px_28px_rgba(0,0,0,.35)] ring-1 ring-white/10 ${className}`}>{children}</div>
);
const Pill = ({ children, onClick, gold = false, label }: { children: React.ReactNode; onClick: () => void; gold?: boolean; label?: string }) => (
  <button type="button" aria-label={label} onClick={onClick}
    className={`bc-btn rounded-full px-3.5 py-2 text-[10.5px] font-black transition active:scale-95 ${gold ? "bg-gradient-to-b from-[#ffe066] to-[#f5a623] text-black shadow-lg" : "bg-white/10 text-white ring-1 ring-white/15"}`}>{children}</button>
);
function speak(text: string, pitch = 1) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB"; u.pitch = pitch; u.rate = 1.02;
    window.speechSynthesis?.speak(u);
  } catch { /* the phone still shows the words */ }
}

/* ---------------- BongoGram ---------------- */
const GRAM: { who: string; name: string; cap: string; place: string; g: string; icon: IconName; tag: string }[] = [
  { who: "@neema.kitenge", name: "Neema Shayo", cap: "Mkoleo mpya umetoka jikoni — kitenge cha bahari. Kariakoo, mlango wa tatu. #NEEMA", place: "Kariakoo", g: "linear-gradient(150deg,#8e1e4e,#e05c9a 55%,#f5d76e)", icon: "shirt", tag: "neema" },
  { who: "@daladala_diaries", name: "Doto Konda", cap: "Posta! Posta! Mwisho! Mtu amesahau viatu vyake leo. Tunarudisha, kama kawaida.", place: "Stendi Kuu", g: "linear-gradient(150deg,#0e5a7a,#38b6d8 60%,#aee2f2)", icon: "bus", tag: "deo" },
  { who: "@pwani.watch", name: "Pwani Watch", cap: "Jua linazama Bongoyo leo kama halina deni la mtu. Karibu pwani.", place: "Coco Beach", g: "linear-gradient(150deg,#6e2a3a,#b4531f 55%,#fcd116)", icon: "waves", tag: "all" },
  { who: "@mama.ntilie", name: "Mama Ntilie", cap: "Pilau ya Ijumaa imeiva. Waliokula jana wanajua, wasiokula watasikia.", place: "Kariakoo", g: "linear-gradient(150deg,#7c2d12,#e8842c 60%,#fde68a)", icon: "food", tag: "all" },
  { who: "@boda_bora", name: "Boda Bora TZ", cap: "Mvua ya jana ilitufundisha: koti la mvua si anasa. Endesha polepole, ndugu.", place: "Morogoro Road", g: "linear-gradient(150deg,#1c2432,#2c4a72 60%,#38b6d8)", icon: "bike", tag: "deo" },
  { who: "@mwaloni_fish", name: "Ushirika wa Mwaloni", cap: "Samaki wa alfajiri, bei za haki, mizani isiyodanganya. Mwanza tunajenga.", place: "Mwanza", g: "linear-gradient(150deg,#06283e,#0e7c86 60%,#7be4c8)", icon: "fish", tag: "omari" },
  { who: "@kariakoo_og", name: "Kariakoo OG", cap: "Kijana amekimbia na simu ya mtu Mtaa wa Aggrey — wananchi wamemkamata kabla ya polisi. Mji unajilinda.", place: "Aggrey", g: "linear-gradient(150deg,#23272e,#5c5344 60%,#e8b13a)", icon: "eye", tag: "all" },
  { who: "@zawadi.customs", name: "Zawadi Customs", cap: "Simba GT imetoka rangi ya kijani cha msituni. Mteja amelia kidogo. Tunakubali malipo ya awamu.", place: "Mwananyamala", g: "linear-gradient(150deg,#08281a,#1eb53a 60%,#fcd116)", icon: "car", tag: "deo" },
  { who: "@mikumi.rangers", name: "Ranger Sifa", cap: "Tembo 14 wamevuka barabara asubuhi. Wageni wamepiga picha, tembo hawakujali.", place: "Mikumi", g: "linear-gradient(150deg,#3a4632,#7a8a4a 60%,#f0c75e)", icon: "tree", tag: "all" },
  { who: "@sgr.tanzania", name: "SGR Tanzania", cap: "Dar hadi Dodoma, viti vya kwanza vimejaa wikendi hii. Kibaha na Morogoro, tunasimama.", place: "Stesheni ya Dar", g: "linear-gradient(150deg,#0a3d2e,#1eb53a 55%,#00a3dd)", icon: "train", tag: "all" },
  { who: "@klabu.pwani", name: "Klabu ya Pwani", cap: "Ijumaa hii: DJ Mwanga, kiingilio cha haki, usalama wa kweli. Usiku ni wetu.", place: "Pwani", g: "linear-gradient(150deg,#2a0a2e,#8e1e4e 55%,#f5a623)", icon: "headphones", tag: "all" },
  { who: "@zanzibar.spice", name: "Viungo vya Zanzibar", cap: "Karafuu za msimu huu zinanukia hadi bandarini. Mji Mkongwe, duka la tatu.", place: "Mji Mkongwe", g: "linear-gradient(150deg,#4a2575,#c22e5c 60%,#f5d76e)", icon: "spice", tag: "neema" },
  { who: "@shamba.msolwa", name: "Shamba la Msolwa", cap: "Mbuzi amezaliwa usiku, jina lake Bahati. Bibi Tatu anasema shamba linajua wakati.", place: "Msolwa", g: "linear-gradient(150deg,#14532d,#7a8a4a 60%,#e8b13a)", icon: "flower", tag: "omari" },
  { who: "@temeke_today", name: "Temeke Today", cap: "Soko jipya la jioni limefunguliwa. Mishkaki, juisi, na muziki wa zamani.", place: "Temeke", g: "linear-gradient(150deg,#6e2a3a,#e8842c 60%,#38b6d8)", icon: "flame", tag: "all" },
];
function Gram({ hud }: PhoneCtx) {
  const [likes, setLikes] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem("bongo-gram-likes") ?? "{}") as Record<string, boolean>; } catch { return {}; }
  });
  const posts = useMemo(() => {
    const r = seeded(dayOf(hud) + 7);
    const mine = GRAM.filter((p) => p.tag === hud.char12.id);
    const rest = pickN(GRAM.filter((p) => p.tag !== hud.char12.id), 7, r);
    return [...mine, ...rest];
  }, [hud]);
  const like = (k: string) => {
    const next = { ...likes, [k]: !likes[k] };
    setLikes(next);
    try { localStorage.setItem("bongo-gram-likes", JSON.stringify(next)); } catch { /* fine */ }
  };
  return (
    <div className="space-y-3">
      <H color="#ff7ab0">BongoGram · mji unajipiga picha</H>
      {hud.char12.feed.slice(0, 3).map((f, i) => (
        <Card key={i} className="border-[#ff6a5e]/50">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c2202e] text-white"><Ico n="eye" size={15} /></span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[11.5px] font-black text-white">{f.who} <span className="text-[#ff8a7a]">· video ya shahidi</span></div>
              <div className="text-[9px] font-bold text-white/50">{f.place} · {"★".repeat(f.stars)} polisi</div>
            </div>
          </div>
          <div className="mt-2 flex h-24 items-center justify-center rounded-xl text-white/80"
            style={{ background: "linear-gradient(150deg,#1a0d10,#5c1420 60%,#c2202e)" }}>
            <Ico n="play" size={30} fill />
          </div>
          <p className="mt-2 text-[11px] font-semibold leading-snug text-white/90">
            "{f.what}" — kila mtu ana simu, {hud.char12.name}. Mji umekuona, na polisi wameiona video pia.
          </p>
          <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-[#ff8a7a]">Sifa yako mitaani inabadilika kwa kila video</p>
        </Card>
      ))}
      {posts.map((p) => {
        const r = seeded(p.who.length * 31 + dayOf(hud));
        const n = 120 + Math.floor(r() * 8400);
        return (
          <Card key={p.who}>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-black text-black" style={{ background: p.g }}>{p.name.slice(0, 1)}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-black text-white">{p.who}</div>
                <div className="text-[9px] font-bold text-white/50">{p.place}</div>
              </div>
            </div>
            <div className="mt-2 flex h-28 items-center justify-center rounded-xl text-white/85" style={{ background: p.g }}>
              <Ico n={p.icon} size={42} sw={1.4} />
            </div>
            <div className="mt-2 flex items-center gap-3">
              <button type="button" aria-label={`Penda chapisho la ${p.who}`} onClick={() => like(p.who)}
                className={likes[p.who] ? "text-[#ff2a5e]" : "text-white/80"}><Ico n="heart" size={19} fill={!!likes[p.who]} /></button>
              <span className="text-[10px] font-black tabular-nums text-white/70">{(n + (likes[p.who] ? 1 : 0)).toLocaleString("en-US")} wamependa</span>
            </div>
            <p className="mt-1 text-[11px] font-semibold leading-snug text-white/90"><b>{p.who}</b> {p.cap}</p>
          </Card>
        );
      })}
    </div>
  );
}

/* ---------------- BongoChat ---------------- */
const GROUPS: { id: string; name: string; color: string; lines: [string, string][] }[] = [
  { id: "wana", name: "Wana wa Kariakoo", color: "#1eb53a", lines: [
    ["Deo", "Bajaj imepata pancha Aggrey. Nani yuko karibu na fundi?"],
    ["Sefu", "Nakuja. Usiendelee kusukuma, utaharibu rimu."],
    ["Doto", "Stendi leo foleni ni ya heshima. Posta mara tatu tayari."],
    ["Kelvin", "Duka limefunga mapema jana — Fatuma anasema hesabu zimekaa sawa."]] },
  { id: "familia", name: "Familia ya Mrema", color: "#f5a623", lines: [
    ["Mama", "Watoto wangu, mmekula? Picha za chakula, si maneno."],
    ["Omari", "Mama, samaki wa leo wameuzwa wote. Ushirika unafanya kazi."],
    ["Mama", "Basi leteni mmoja nyumbani Ijumaa. Na limau."],
    ["Bibi Tatu", "Mbuzi Bahati anakua. Msolwa inawakaribisha wakati wowote."]] },
  { id: "biashara", name: "Kampuni ya Baridi", color: "#38b6d8", lines: [
    ["Neema", "Oda ya Tanga imefika kabla ya wakati. Mteja ameshangaa."],
    ["Omari", "Barafu ni uaminifu. Lori la pili likiwa tayari, Mbeya inafunguka."],
    ["Deo", "Dereva mpya anajua njia za Kibaha kama mfuko wake."]] },
];
function Chat({ hud, game, setMsg }: PhoneCtx) {
  const [open, setOpen] = useState("");
  const [sent, setSent] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState("");
  const s = hud.s4;
  const people = s.met.filter((id) => CAST[id] && id !== hud.char12.id);
  const last = (id: string) => [...s.msgs].reverse().find((m) => m.from === id);
  const group = GROUPS.find((g) => g.id === open);
  const send = () => {
    if (!draft.trim() || !open) return;
    setSent((v) => ({ ...v, [open]: [...(v[open] ?? []), draft.trim()] }));
    setDraft("");
    if (CAST[open]) { const r = game()?.textContact(open, "hi"); if (r) setMsg(r.msg); }
  };
  if (open) {
    const c = CAST[open];
    const msgs = c ? s.msgs.filter((m) => m.from === open).map((m) => [c.name, m.text] as [string, string])
      : group?.lines ?? [];
    return (
      <div>
        <button type="button" onClick={() => setOpen("")} className="bc-btn mb-2 flex items-center gap-0.5 text-[10px] font-black uppercase tracking-widest text-[#3ddc8e]">
          <Ico n="chevL" size={13} sw={2.6} /> BongoChat
        </button>
        <div className="mb-2 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-[15px] font-black text-black"
            style={{ background: c?.color ?? group?.color ?? "#888" }}>{(c?.name ?? group?.name ?? "?").slice(0, 1)}</span>
          <div>
            <div className="text-[13px] font-black text-white">{c?.full ?? group?.name}</div>
            <div className="text-[9px] font-bold text-[#3ddc8e]">{group ? "kikundi · wote wako mtandaoni" : "mtandaoni"}</div>
          </div>
          {c && <button type="button" aria-label={`Mpigie ${c.name}`} onClick={() => { const r = game()?.callContact(open); if (r) setMsg(r.msg); }}
            className="bc-btn ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#1eb53a] text-white"><Ico n="call" size={15} /></button>}
        </div>
        <div className="space-y-1.5 rounded-2xl bg-[#0b1410] p-2.5">
          {msgs.length === 0 && <p className="py-4 text-center text-[10.5px] font-bold text-white/45">Anzisha mazungumzo — salamu inatosha.</p>}
          {msgs.map(([who, text], i) => (
            <div key={i} className="max-w-[86%] rounded-2xl rounded-bl-md bg-white/[0.1] px-3 py-1.5">
              {group && <span className="block text-[8.5px] font-black text-[#3ddc8e]">{who}</span>}
              <span className="text-[11.5px] font-semibold leading-snug text-white/95">{text}</span>
            </div>
          ))}
          {msgs.length > 0 && (
            <div className="flex max-w-[86%] items-center gap-2 rounded-2xl rounded-bl-md bg-white/[0.1] px-3 py-2">
              <button type="button" aria-label="Sikiliza ujumbe wa sauti"
                onClick={() => speak(c ? `It is ${c.name}. Call me when you are free, we have things to discuss.` : "Family first. Friday, do not be late.", c?.pitch ?? 1)}
                className="bc-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1eb53a] text-white"><Ico n="play" size={13} fill /></button>
              <span className="flex flex-1 items-center gap-[2px]" aria-hidden>
                {[6, 12, 8, 16, 10, 18, 7, 13, 9, 15, 6, 11, 8, 5].map((h, i) => (
                  <span key={i} className="w-[3px] rounded-full bg-white/55" style={{ height: h }} />))}
              </span>
              <span className="text-[9px] font-black tabular-nums text-white/60">0:07</span>
            </div>
          )}
          {(sent[open] ?? []).map((t, i) => (
            <div key={i} className="ml-auto max-w-[86%] rounded-2xl rounded-br-md bg-[#14532d] px-3 py-1.5 text-right">
              <span className="text-[11.5px] font-semibold leading-snug text-white">{t}</span>
              <span className="block text-[8px] font-black text-[#7be495]">✓✓ imefika</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Andika ujumbe…"
            aria-label="Andika ujumbe" maxLength={200}
            onKeyDown={(e) => { if (e.key === "Enter") send(); }}
            className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-2 text-[12px] font-semibold text-white outline-none placeholder:text-white/40" />
          <button type="button" aria-label="Tuma" onClick={send}
            className="bc-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1eb53a] text-white"><Ico n="send" size={16} /></button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <H color="#3ddc8e">BongoChat</H>
      <div className="bc-scroll mb-2.5 flex gap-2.5 overflow-x-auto pb-1">
        {people.slice(0, 8).map((id) => CAST[id] && (
          <button key={id} type="button" aria-label={`Hali ya ${CAST[id]?.name}`} onClick={() => setOpen(id)}
            className="bc-btn flex shrink-0 flex-col items-center gap-1">
            <span className="flex h-12 w-12 items-center justify-center rounded-full text-[16px] font-black text-black ring-2 ring-[#1eb53a] ring-offset-2 ring-offset-[#0a0f16]"
              style={{ background: CAST[id]?.color }}>{CAST[id]?.name.slice(0, 1)}</span>
            <span className="text-[8px] font-black text-white/70">{CAST[id]?.name}</span>
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        {GROUPS.map((g) => (
          <button key={g.id} type="button" onClick={() => setOpen(g.id)} aria-label={g.name}
            className="bc-btn flex w-full items-center gap-2.5 rounded-xl bg-white/6 p-2.5 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: g.color }}><Ico n="users" size={17} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-black text-white">{g.name}</span>
              <span className="block truncate text-[9.5px] font-bold text-white/55">{g.lines[g.lines.length - 1]?.[0]}: {g.lines[g.lines.length - 1]?.[1]}</span>
            </span>
          </button>
        ))}
        {people.map((id) => CAST[id] && (
          <button key={id} type="button" onClick={() => setOpen(id)} aria-label={CAST[id]?.full}
            className="bc-btn flex w-full items-center gap-2.5 rounded-xl bg-white/6 p-2.5 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[15px] font-black text-black" style={{ background: CAST[id]?.color }}>{CAST[id]?.name.slice(0, 1)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-black text-white">{CAST[id]?.full}</span>
              <span className="block truncate text-[9.5px] font-bold text-white/55">{last(id)?.text ?? CAST[id]?.role}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Klabu ---------------- */
function Klabu({ hud, game, setMsg }: PhoneCtx) {
  const c = hud.char12.club;
  const act = (a: string, arg?: number) => { const r = game()?.club12(a, arg); if (r) setMsg(r.msg); };
  if (!c.owned) return (
    <div className="space-y-2.5">
      <H color="#ff7ab0">Klabu ya Pwani · inauzwa</H>
      <div className="flex h-32 items-end rounded-2xl p-3" style={{ background: "linear-gradient(160deg,#2a0a2e,#8e1e4e 55%,#f5a623)" }}>
        <div>
          <div className="text-[20px] font-black italic text-white">KLABU YA PWANI</div>
          <div className="text-[10px] font-bold text-white/80">Pwani · leseni kamili · sauti, baa na paani inayowezekana</div>
        </div>
      </div>
      <Card>
        <p className="text-[11.5px] font-semibold leading-snug text-white/85">
          Mzee wa klabu anastaafu kwenda Bagamoyo. Bei ni {tzs4(CLUB_PRICE12)} — jengo, leseni na mfumo wa sauti.
          Ukiimiliki: chagua DJ, weka kiingilio, ajiri watu, boresha, tangaza sherehe. Kila usiku mlango na baa
          huleta pesa, DJ na wafanyakazi hulipwa. Ijumaa na Jumamosi ni usiku mkubwa; kiingilio kikubwa mno hufukuza wageni.
        </p>
        <div className="mt-2 text-[10px] font-bold text-white/55">Una {tzs4(hud.cash + hud.bank)} kwa jumla.</div>
      </Card>
      <button type="button" onClick={() => act("buy")}
        className="bc-btn w-full rounded-full bg-[#c22e5c] py-3 text-[12px] font-black uppercase tracking-widest text-white">
        Nunua klabu · {tzs4(CLUB_PRICE12)}
      </button>
    </div>
  );
  const dj = CLUB_DJS12[c.dj] ?? CLUB_DJS12[0] as (typeof CLUB_DJS12)[number];
  return (
    <div className="space-y-2.5">
      <H color="#ff7ab0">{c.name} · yako</H>
      <div className="rounded-2xl p-3" style={{ background: "linear-gradient(160deg,#2a0a2e,#8e1e4e 60%,#5c1420)" }}>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[9px] font-black uppercase tracking-widest text-white/65">Droo ya klabu</div>
            <div className="text-[22px] font-black tabular-nums text-white">{tzs4(Math.floor(c.till))}</div>
          </div>
          <Pill gold onClick={() => act("collect")}>Chukua pesa</Pill>
        </div>
        <div className="mt-2">
          <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-white/65">
            <span>Sifa ya klabu</span><span>{Math.round(c.hype)}/100</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/40">
            <div className="h-full rounded-full bg-gradient-to-r from-[#e05c9a] to-[#fcd116]" style={{ width: `${c.hype}%` }} />
          </div>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
          {[[`${c.nights}`, "usiku"], [`${c.lastGuests}`, "wageni jana"], [tzs4(Math.abs(c.lastNet)), c.lastNet >= 0 ? "faida jana" : "hasara jana"]].map(([v, k]) => (
            <div key={k} className="rounded-xl bg-black/35 py-1.5">
              <span className="block truncate text-[11px] font-black tabular-nums text-white">{v}</span>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/50">{k}</span>
            </div>))}
        </div>
      </div>
      <Card>
        <div className="text-[9px] font-black uppercase tracking-widest text-white/55">DJ wa usiku</div>
        <div className="mt-1.5 space-y-1.5">
          {CLUB_DJS12.map((d, i) => (
            <button key={d.name} type="button" aria-label={d.name} onClick={() => act("dj", i)}
              className={`bc-btn flex w-full items-center gap-2 rounded-xl p-2.5 text-left ${c.dj === i ? "border border-[#ff7ab0] bg-[#c22e5c]/25" : "bg-black/30"}`}>
              <Ico n="headphones" size={16} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11.5px] font-black text-white">{d.name}</span>
                <span className="text-[9px] font-bold text-white/55">{tzs4(d.pay)} kwa usiku · mvuto x{d.draw.toFixed(2).replace(/0$/, "")}</span>
              </span>
              {c.dj === i && <Ico n="check" size={15} sw={3} />}
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <div className="text-[9px] font-black uppercase tracking-widest text-white/55">Kiingilio mlangoni</div>
        <div className="mt-1.5 flex gap-1.5">
          {[5000, 10000, 20000, 40000].map((n) => (
            <button key={n} type="button" aria-label={`Kiingilio ${tzs4(n)}`} onClick={() => act("fee", n)}
              className={`bc-btn flex-1 rounded-full py-2 text-[10.5px] font-black tabular-nums ${c.fee === n ? "bg-[#c22e5c] text-white" : "border border-white/25 text-white"}`}>
              {n / 1000}k</button>
          ))}
        </div>
        <p className="mt-1.5 text-[9.5px] font-bold text-white/50">DJ: {dj.name}. Wafanyakazi {c.staff} · kiwango {c.level}/5 · inatosha wageni {90 + c.level * 70}.</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Pill onClick={() => act("hire")}>Ajiri mtu</Pill>
          <Pill onClick={() => act("party")}>Sherehe kubwa · 350k</Pill>
          {c.level < 5 && <Pill gold onClick={() => act("upgrade")}>{CLUB_UPGRADES12[c.level - 1]} · {tzs4(1800000 * c.level)}</Pill>}
        </div>
      </Card>
      <p className="text-center text-[9.5px] font-bold text-white/45">Usiku huhesabiwa kila siku mpya — mlango, baa, DJ, mishahara, stock na leseni.</p>
    </div>
  );
}

/* ---------------- Mtandao: the real browser ---------------- */
export function Browser12() {
  const [url, setUrl] = useState("https://sw.wikipedia.org/wiki/Tanzania");
  const [draft, setDraft] = useState("sw.wikipedia.org/wiki/Tanzania");
  const [loaded, setLoaded] = useState(false);
  const [key, setKey] = useState(0);
  const go = (raw: string) => {
    let u = raw.trim();
    if (!u) return;
    if (!/^https?:\/\//i.test(u)) u = u.includes(".") && !u.includes(" ")
      ? `https://${u}` : `https://sw.wikipedia.org/w/index.php?search=${encodeURIComponent(u)}`;
    setLoaded(false); setUrl(u); setDraft(u.replace(/^https?:\/\//, "")); setKey((k) => k + 1);
  };
  const marks: [string, string][] = [
    ["Wikipedia TZ", "https://sw.wikipedia.org/wiki/Tanzania"],
    ["Ramani", "https://www.openstreetmap.org/#map=6/-6.36/34.89"],
    ["Habari", "https://www.bbc.com/swahili"],
    ["Hali ya hewa", "https://www.meteo.go.tz"],
  ];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#38b6d8]/20 text-[#7fd4f2]"><Ico n="compass" size={17} /></span>
        <div className="flex min-w-0 flex-1 items-center gap-1 rounded-full border border-white/25 bg-white/[0.1] pl-3 pr-1">
          <Ico n="lock" size={11} />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Anwani ya tovuti"
            placeholder="Andika au bandika kiungo…" inputMode="url" autoCapitalize="off" autoCorrect="off"
            onKeyDown={(e) => { if (e.key === "Enter") go(draft); }}
            className="min-w-0 flex-1 bg-transparent py-2 text-[12px] font-semibold text-white outline-none placeholder:text-white/40" />
          <button type="button" aria-label="Nenda" onClick={() => go(draft)}
            className="bc-btn shrink-0 rounded-full bg-[#38b6d8] px-3.5 py-1.5 text-[10.5px] font-black text-black">Nenda</button>
        </div>
        <button type="button" aria-label="Pakia upya" onClick={() => { setLoaded(false); setKey((k) => k + 1); }}
          className="bc-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white"><Ico n="refresh" size={15} /></button>
        <a href={url} target="_blank" rel="noreferrer" aria-label="Fungua nje ya mchezo"
          className="bc-btn flex h-9 shrink-0 items-center gap-1 rounded-full border border-white/25 px-3 text-[10px] font-black text-white">
          <Ico n="upload" size={13} /> Nje
        </a>
      </div>
      <div className="bc-scroll mt-1.5 flex shrink-0 gap-1.5 overflow-x-auto pb-0.5">
        {marks.map(([label, u]) => <Pill key={label} onClick={() => go(u)}>{label}</Pill>)}
        <span className="shrink-0 self-center text-[9px] font-bold text-white/45">
          Ukurasa ukiwa mweupe, tovuti hiyo inazuia kuonyeshwa ndani ya programu nyingine — gusa "Nje".
        </span>
      </div>
      <div className="relative mt-1.5 min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
        {!loaded && (
          <div className="absolute inset-x-0 top-0 z-10 h-[3px] overflow-hidden bg-black/10">
            <div className="h-full w-1/3 rounded-full bg-[#38b6d8]" style={{ animation: "bc-shimmer 1.1s linear infinite", backgroundSize: "200% 100%" }} />
          </div>
        )}
        <iframe key={key} src={url} title="Mtandao — ukurasa halisi" onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer" />
      </div>
    </div>
  );
}

/* ---------------- Habari ---------------- */
function News({ hud }: PhoneCtx) {
  const s = hud.s4;
  const mine: [string, string][] = [];
  if (hud.wanted > 0) mine.push([`Polisi wanamtafuta mtu ${hud.place}`, `Video za wananchi zimeenea BongoGram. Inspekta Lema: "Tunamjua. Atajileta mwenyewe au tutamkuta."`]);
  if (s.robberies + s.heists > 2) mine.push(["Wizi wa mfululizo wawatia hofu wafanyabiashara", "Wamiliki wa maduka Kariakoo wameajiri walinzi wa ziada. Polisi wanasema mtandao mmoja unahusika."]);
  if (s.flags.includes("dlcDone")) mine.push(["Kampuni ya baridi ya vijana yashinda zabuni ya bandari", "Baraka Mrema na wenzake wamechukua ghala la bandarini kwa njia halali. 'Barafu ni uaminifu,' anasema Omari Mrema."]);
  if (hud.s9.biz.length >= 3) mine.push(["Mfanyabiashara kijana ajenga himaya ndogo ya haki", `${hud.s9.biz.length} biashara, wafanyakazi ${hud.s9.biz.reduce((a, b) => a + b.staff, 0)}, na TRA inasema kodi yake iko sawa. Mji unashangaa kwa heshima.`]);
  if (hud.char12.club.owned) mine.push(["Klabu ya Pwani yapata mmiliki mpya", `Usiku wa kwanza: wageni ${hud.char12.club.lastGuests || "wengi"}. Majirani wanasema sauti iko sawa, usalama ni wa kweli.`]);
  if (hud.s9.married) mine.push(["Harusi ya msimu: Baraka na Neema", "Kitenge cha bibi harusi kilitengenezwa na mwenyewe. Kariakoo ilifunga mapema siku hiyo."]);
  if (Object.values(s.races).reduce((a, r) => a + r.wins, 0) >= 3) mine.push(["Dereva wa mitaani aendelea kushinda mbio za usiku", "Watazamaji wanamwita 'Mizani'. Polisi wa trafiki wana maoni tofauti."]);
  const world: [string, string][] = [
    ["SGR: treni ya Dodoma yaongeza safari za wikendi", "Abiria wameongezeka kwa asilimia 40. Kibaha na Morogoro sasa ni vituo vikubwa."],
    ["Mvua za masika zinatarajiwa pwani wiki ijayo", "Mamlaka ya hali ya hewa: wavuvi waangalifu, madereva polepole."],
    ["Soko la samaki Mwaloni laweka mizani za kidijitali", "Wavuvi wanasema bei sasa ni za haki kwa mara ya kwanza kwa miaka."],
    ["Kilimanjaro: msimu wa watalii wavunja rekodi", "Waongoza safari wa Moshi wameajiri vijana 300 wapya."],
    ["Daladala za umeme zajaribiwa Ubungo", "Madereva wanasema kimya chake kinawashangaza abiria."],
    ["Bei ya mahindi yashuka Msolwa na Iringa", "Mavuno mazuri na ghala mpya za ushirika."],
    ["Derby ya Msimbazi na Jangwani Jumamosi", "Tiketi zimeisha. Mji utagawanyika rangi mbili, kama kawaida."],
    ["Zanzibar: karafuu zapata bei bora kwa miaka mitano", "Wakulima wa Pemba wanatabasamu."],
  ];
  const items = [...mine, ...pickN(world, 6, seeded(dayOf(hud) + 3))];
  return (
    <div className="space-y-2.5">
      <H color="#ffab8a">Habari za Bongo · siku ya {dayOf(hud) + 1}</H>
      {items.map(([t, body], i) => (
        <Card key={i} className={i < mine.length ? "border-[#fcd116]/50" : ""}>
          {i < mine.length && <span className="mb-1 inline-block rounded-full bg-[#fcd116] px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-black">Kuhusu wewe</span>}
          <div className="text-[13px] font-black leading-snug text-white">{t}</div>
          <p className="mt-1 text-[11px] font-semibold leading-snug text-white/70">{body}</p>
        </Card>
      ))}
    </div>
  );
}

/* ---------------- BongoTube / Tok ---------------- */
const VIDEOS: [string, string, string, string, IconName][] = [
  ["Niliendesha SGR Dar hadi Dodoma — safari nzima", "Safari za Bongo", "18:24", "linear-gradient(150deg,#0a3d2e,#1eb53a 60%,#00a3dd)", "train"],
  ["Kariakoo saa 5 alfajiri: mji unavyoamka", "Macho ya Mji", "12:07", "linear-gradient(150deg,#6e2a3a,#e8842c 60%,#fcd116)", "sun"],
  ["Fundi Salim: bajaj iliyokufa, ikafufuka", "Gereji TV", "9:41", "linear-gradient(150deg,#23272e,#b4531f 60%,#ff8a3d)", "wrench"],
  ["Samaki wa Mwaloni — alfajiri na wavuvi", "Ziwa Letu", "15:52", "linear-gradient(150deg,#06283e,#0e7c86 60%,#7be4c8)", "fish"],
  ["Kupanda Kilimanjaro kwa siku sita", "Mlimani", "24:10", "linear-gradient(150deg,#1c2432,#2c4a72 55%,#e8eef4)", "mountain"],
  ["Neema anafundisha kushona kitenge", "NEEMA Studio", "11:33", "linear-gradient(150deg,#4a1030,#e05c9a 60%,#f5d76e)", "shirt"],
  ["Mbio za daladala — stendi hadi pwani", "Doto Konda", "7:18", "linear-gradient(150deg,#0e5a7a,#38b6d8 60%,#fcd116)", "bus"],
  ["Tembo wa Mikumi wanavuka barabara", "Ranger Sifa", "6:02", "linear-gradient(150deg,#3a4632,#7a8a4a 60%,#f0c75e)", "tree"],
];
function Tube({ hud }: PhoneCtx) {
  const [playing, setPlaying] = useState(-1);
  const vids = useMemo(() => pickN(VIDEOS, 6, seeded(dayOf(hud) + 5)), [hud]);
  return (
    <div className="space-y-3">
      <H color="#ff8a7a">BongoTube</H>
      {vids.map(([t, ch, len, g, icon], i) => (
        <div key={t}>
          <button type="button" aria-label={`Cheza: ${t}`} onClick={() => setPlaying(playing === i ? -1 : i)}
            className="bc-btn relative flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl text-white/90" style={{ background: g }}>
            <Ico n={icon} size={46} sw={1.3} />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white">
                <Ico n={playing === i ? "pause" : "play"} size={20} fill={playing !== i} />
              </span>
            </span>
            <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-1.5 py-0.5 text-[9px] font-black tabular-nums text-white">{len}</span>
            {playing === i && <span className="absolute bottom-0 left-0 h-[3px] w-1/3 bg-[#e52e2e]" />}
          </button>
          <div className="mt-1.5 flex gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-black text-black" style={{ background: g }}>{ch.slice(0, 1)}</span>
            <div className="min-w-0">
              <div className="text-[12px] font-black leading-snug text-white">{t}</div>
              <div className="text-[9.5px] font-bold text-white/50">{ch} · {(3 + i * 7) % 90 + 4}k wametazama · {playing === i ? "inacheza sasa — sauti ya mji" : "leo"}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
const TOKS: [string, string, string, IconName][] = [
  ["@doto.konda", "Posta! Posta! Mwisho! — remix ya stendi", "linear-gradient(170deg,#0e5a7a,#38b6d8)", "bus"],
  ["@mama.ntilie", "Pilau kwa sekunde 30. Siri ni vitunguu.", "linear-gradient(170deg,#7c2d12,#e8842c)", "food"],
  ["@boda_bora", "Njia ya mkato ya Ubungo ambayo hakuna anayejua", "linear-gradient(170deg,#1c2432,#2c4a72)", "bike"],
  ["@neema.kitenge", "Kitenge kimoja, mitindo mitano", "linear-gradient(170deg,#4a1030,#e05c9a)", "shirt"],
  ["@ranger.sifa", "Twiga ananiangalia kama ninadaiwa", "linear-gradient(170deg,#3a4632,#7a8a4a)", "tree"],
  ["@klabu.pwani", "Ijumaa usiku kwa ufupi", "linear-gradient(170deg,#2a0a2e,#c22e5c)", "headphones"],
];
function Tok({ hud }: PhoneCtx) {
  const [i, setI] = useState(0);
  const [liked, setLiked] = useState(false);
  const t = TOKS[(i + dayOf(hud)) % TOKS.length] as (typeof TOKS)[number];
  return (
    <div>
      <H>BongoTok</H>
      <div className="relative flex h-[min(420px,62dvh)] flex-col justify-end overflow-hidden rounded-3xl p-3.5" style={{ background: t[2] }}>
        <span className="absolute inset-0 flex items-center justify-center text-white/70"><Ico n={t[3]} size={84} sw={1} /></span>
        <div className="absolute right-3 top-1/2 flex flex-col items-center gap-3">
          <button type="button" aria-label="Penda" onClick={() => setLiked(!liked)}
            className={`bc-btn flex h-11 w-11 items-center justify-center rounded-full bg-black/45 ${liked ? "text-[#ff2a5e]" : "text-white"}`}>
            <Ico n="heart" size={20} fill={liked} /></button>
          <button type="button" aria-label="Inayofuata" onClick={() => { setI(i + 1); setLiked(false); }}
            className="bc-btn flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white"><Ico n="chevD" size={20} sw={2.6} /></button>
          <button type="button" aria-label="Iliyopita" onClick={() => { setI(Math.max(0, i - 1)); setLiked(false); }}
            className="bc-btn flex h-11 w-11 items-center justify-center rounded-full bg-black/45 text-white"><Ico n="chevU" size={20} sw={2.6} /></button>
        </div>
        <div className="relative">
          <div className="text-[13px] font-black text-white">{t[0]}</div>
          <p className="mt-0.5 max-w-[80%] text-[11.5px] font-semibold leading-snug text-white/90">{t[1]}</p>
          <div className="mt-1 flex items-center gap-1.5 text-[9.5px] font-bold text-white/70"><Ico n="music" size={11} /> sauti ya asili · {t[0]}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Picha + Kamera ---------------- */
const GAL_KEY = "bongo-gallery12";
export const loadGallery = (): { url: string; cap: string }[] => {
  try { return JSON.parse(localStorage.getItem(GAL_KEY) ?? "[]") as { url: string; cap: string }[]; } catch { return []; }
};
export function saveToGallery(url: string, cap: string) {
  // downscale to a phone-photo size so a dozen memories fit comfortably
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement("canvas");
    const k = Math.min(1, 640 / img.width);
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext("2d")?.drawImage(img, 0, 0, cv.width, cv.height);
    const small = cv.toDataURL("image/jpeg", 0.72);
    try { localStorage.setItem(GAL_KEY, JSON.stringify([{ url: small, cap }, ...loadGallery()].slice(0, 16))); } catch { /* full is fine */ }
  };
  img.src = url;
}
function Gallery({ hud, go }: PhoneCtx) {
  const [pics, setPics] = useState(loadGallery);
  const [big, setBig] = useState(-1);
  if (big >= 0 && pics[big]) return (
    <div>
      <button type="button" onClick={() => setBig(-1)} className="bc-btn mb-2 flex items-center gap-0.5 text-[10px] font-black uppercase tracking-widest text-[#c9a0f0]">
        <Ico n="chevL" size={13} sw={2.6} /> Picha
      </button>
      <img src={pics[big]?.url} alt={pics[big]?.cap ?? "Picha ya mchezo"} className="w-full rounded-2xl" />
      <p className="mt-2 text-center text-[11px] font-bold text-white/80">{pics[big]?.cap}</p>
      <div className="mt-2 flex justify-center gap-1.5">
        <Pill onClick={() => {
          const next = pics.filter((_, i) => i !== big);
          setPics(next); setBig(-1);
          try { localStorage.setItem(GAL_KEY, JSON.stringify(next)); } catch { /* fine */ }
        }}>Futa picha</Pill>
      </div>
    </div>
  );
  return (
    <div>
      <H color="#c9a0f0">Picha · kumbukumbu {pics.length}</H>
      {pics.length === 0 && (
        <Card className="text-center">
          <p className="text-[11.5px] font-bold leading-snug text-white/75">
            Bado hakuna picha. Kamera ya simu au photo mode ya mchezo — kila picha unayopiga inatua hapa, {hud.char12.name}.
          </p>
          <div className="mt-2"><Pill gold onClick={() => go("kamera")}>Fungua kamera</Pill></div>
        </Card>
      )}
      <div className="grid grid-cols-3 gap-1.5">
        {pics.map((p, i) => (
          <button key={i} type="button" aria-label={p.cap} onClick={() => setBig(i)} className="bc-btn overflow-hidden rounded-xl">
            <img src={p.url} alt="" className="aspect-square w-full object-cover" />
          </button>
        ))}
      </div>
      {hud.s8.photos && Object.keys(hud.s8.photos).length > 0 && (
        <p className="mt-2.5 text-center text-[9.5px] font-bold text-white/50">
          Albamu ya safari: {Object.keys(hud.s8.photos).length} aina za wanyama umewapiga picha Mikumi na kwingine.
        </p>
      )}
    </div>
  );
}
const FILTERS: [string, string][] = [
  ["Kawaida", "none"], ["Jua la Pwani", "saturate(1.35) contrast(1.08) sepia(0.18)"],
  ["Usiku wa Kariakoo", "contrast(1.15) saturate(1.2) hue-rotate(-8deg)"],
  ["Zamani", "sepia(0.65) contrast(1.05)"], ["Nyeusi na Nyeupe", "grayscale(1) contrast(1.12)"],
];
function Kamera({ hud, game, setMsg, go }: PhoneCtx) {
  const [filter, setFilter] = useState(0);
  const [shot, setShot] = useState("");
  const take = (selfie: boolean) => {
    const g = game(); if (!g) return;
    const url = g.capture10({
      filter: FILTERS[filter]?.[1] ?? "none", frame: selfie ? "postcard" : "none",
      caption: selfie ? hud.char12.name : hud.place, sub: `BONGO CITY · ${hud.time}`,
    });
    if (url) {
      setShot(url);
      saveToGallery(url, `${selfie ? "Selfie" : hud.place} · ${hud.time} · ${FILTERS[filter]?.[0]}`);
      setMsg("Picha imehifadhiwa kwenye Picha");
    }
  };
  return (
    <div className="space-y-2.5">
      <H>Kamera</H>
      {shot
        ? <img src={shot} alt="Picha uliyopiga sasa" className="w-full rounded-2xl" />
        : <div className="flex h-36 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/25 text-white/55">
            <Ico n="camera" size={30} />
            <span className="px-4 text-center text-[10px] font-bold">Simu inapiga unachoona sasa — geuza kamera ya mchezo, kisha gusa kitufe.</span>
          </div>}
      <div className="bc-scroll flex gap-1.5 overflow-x-auto pb-0.5">
        {FILTERS.map(([label], i) => (
          <button key={label} type="button" onClick={() => setFilter(i)}
            className={`bc-btn shrink-0 rounded-full px-3 py-1.5 text-[10px] font-black ${filter === i ? "bg-white text-black" : "border border-white/25 text-white"}`}>{label}</button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 py-1">
        <Pill onClick={() => go("gallery")}>Picha</Pill>
        <button type="button" aria-label="Piga picha" onClick={() => take(false)}
          className="bc-btn flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/25 text-white">
          <span className="h-11 w-11 rounded-full bg-white" />
        </button>
        <Pill onClick={() => take(true)}>Selfie</Pill>
      </div>
    </div>
  );
}

/* ---------------- Ramani / Soko / Biashara / Muziki ---------------- */
function Ramani({ hud, game, setMsg, close }: PhoneCtx) {
  const [q, setQ] = useState("");
  const towns = TOWNS12.filter((t) => `${t.name} ${t.region}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-2">
      <H color="#7be4c8">Ramani · Tanzania yote</H>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tafuta mji" placeholder="Tafuta mji au mkoa…"
        className="w-full rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-2 text-[12px] font-semibold text-white outline-none placeholder:text-white/40" />
      <p className="text-[9.5px] font-bold text-white/50">Uko {hud.place}. Basi la mikoani ni TZS 12,000 kila safari.</p>
      {towns.map((t) => (
        <Card key={t.id} className="!p-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0e7c86]/30 text-[#7be4c8]">
              <Ico n={t.biome === "coast" || t.biome === "island" ? "waves" : t.biome === "highland" ? "mountain" : t.biome === "lake" ? "fish" : "tree"} size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-black text-white">{t.name} <span className="font-bold text-white/50">· {t.region}</span></span>
              <span className="block truncate text-[9px] font-bold text-white/55">{t.sub}</span>
            </span>
            <Pill onClick={() => { game()?.setWaypoint11(t.x, t.z); setMsg(`GPS inaelekeza ${t.name}`); close(); }}>GPS</Pill>
            <Pill gold onClick={() => { const r = game()?.travel12(t.x, t.z, t.name); if (r) setMsg(r.msg); if (r?.ok) close(); }}>Basi</Pill>
          </div>
        </Card>
      ))}
    </div>
  );
}
function Soko({ hud, game, setMsg }: PhoneCtx) {
  const [tab, setTab] = useState("nguo");
  const clothes = Object.values(ITEMS).filter((i) => i.kind === "clothes" && i.outfit);
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  return (
    <div className="space-y-2">
      <H>Soko la Mtandaoni</H>
      <div className="grid grid-cols-4 gap-1.5">
        {([["nguo", "Nguo"], ["magari", "Magari"], ["nyumba", "Nyumba"], ["simu", "Simu"]] as [string, string][]).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`bc-btn rounded-full py-2 text-[10.5px] font-black ${tab === k ? "bg-[#fcd116] text-black" : "border border-white/25 text-white"}`}>{label}</button>
        ))}
      </div>
      {tab === "nguo" && clothes.map((i) => {
        const own = hud.wardrobe.includes(i.outfit as string);
        return (
          <Card key={i.id} className="!p-2.5"><div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white"><Ico n="shirt" size={17} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-black text-white">{i.name}</span>
              <span className="text-[9px] font-bold text-white/55">{own ? "kwenye kabati lako" : tzs4(i.price)}</span>
            </span>
            {own
              ? <Pill onClick={() => act(game()?.wear(i.outfit as string))}>Vaa</Pill>
              : <Pill gold onClick={() => act(game()?.buy(i.id))}>Nunua</Pill>}
          </div></Card>
        );
      })}
      {tab === "magari" && SHOWROOM.map((c) => (
        <Card key={c.kind} className="!p-2.5"><div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white"><Ico n="car" size={17} /></span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-black text-white">{c.name}</span>
            <span className="text-[9px] font-bold text-white/55">{tzs4(c.price)} · Zawadi Customs</span>
          </span>
          <Pill gold onClick={() => act(game()?.buyCar6(c.kind))}>Nunua</Pill>
        </div></Card>
      ))}
      {tab === "nyumba" && PROPERTIES9.map((p) => {
        const own = hud.s9.homes.some((h) => h.id === p.id);
        return (
          <Card key={p.id} className="!p-2.5"><div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white"><Ico n="home" size={17} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-black text-white">{p.name}</span>
              <span className="block truncate text-[9px] font-bold text-white/55">{own ? "yako" : `${tzs4(p.price)} · ${p.sub}`}</span>
            </span>
            {!own && <Pill gold onClick={() => act(game()?.buyHome9(p.id))}>Nunua</Pill>}
          </div></Card>
        );
      })}
      {tab === "simu" && PHONES12.map((ph) => {
        const mine = hud.char12.phone;
        return (
          <Card key={ph.name} className={mine === ph.tier ? "border-[#fcd116]/70" : ""}>
            <div className="flex items-center gap-3">
              <span className="flex h-20 w-11 shrink-0 items-end justify-center rounded-[0.9rem] border-2 border-white/25 pb-1.5"
                style={{ background: `linear-gradient(165deg, ${ph.color}, #0a0f16 78%)` }}>
                <span className="h-1 w-5 rounded-full bg-white/60" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-black text-white">{ph.name}</span>
                <span className="block text-[9px] font-black uppercase tracking-widest text-white/50">{ph.cam} · {ph.screen}</span>
                <span className="mt-0.5 block text-[10px] font-semibold leading-snug text-white/70">{ph.blurb}</span>
                <span className="mt-1 block text-[11px] font-black tabular-nums text-[#fcd116]">{ph.price ? tzs4(ph.price) : "uliyofika nayo"}</span>
              </span>
              {mine === ph.tier
                ? <span className="shrink-0 rounded-full bg-[#1eb53a] px-3 py-1.5 text-[9.5px] font-black text-white">YAKO</span>
                : mine > ph.tier ? null
                : <Pill gold onClick={() => act(game()?.buyPhone12(ph.tier))}>Nunua</Pill>}
            </div>
          </Card>
        );
      })}
      {tab === "simu" && <p className="text-center text-[9px] font-bold text-white/50">Kila mhusika ana simu yake — ya Neema si ya Deo.</p>}
      <p className="text-center text-[9px] font-bold text-white/45">Bei ni za Tanzania halisi — hakuna milioni za bure hapa.</p>
    </div>
  );
}
function Biashara({ hud, game, setMsg, go }: PhoneCtx) {
  const act = (r?: { ok: boolean; msg: string }) => { if (r) setMsg(r.msg); };
  return (
    <div className="space-y-2">
      <H color="#7be495">Biashara · dashibodi</H>
      <Card className="border-[#1eb53a]/40">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          {[[tzs4(hud.s9.netWorth), "thamani yako"], [tzs4(hud.s9.bizRate) + "/saa", "mapato"], [tzs4(hud.s9.tillTotal), "droo zote"]].map(([v, k]) => (
            <div key={k}><span className="block truncate text-[11px] font-black tabular-nums text-white">{v}</span>
              <span className="text-[8px] font-black uppercase tracking-widest text-white/50">{k}</span></div>))}
        </div>
        <div className="mt-2 flex gap-1.5">
          <Pill gold onClick={() => act(game()?.collectBiz9())}>Chukua droo zote</Pill>
          <Pill onClick={() => go("klabu")}>{hud.char12.club.owned ? "Klabu yako" : "Klabu inauzwa"}</Pill>
        </div>
        <p className="mt-1.5 text-[9px] font-bold text-white/50">
          Mtaji {tzs4(hud.char12.capital)} · deni {tzs4(hud.char12.loan)} · mfumuko wa bei x{hud.char12.inflation.toFixed(2)} · TRA huchukua 2% ya droo kila siku.
        </p>
      </Card>
      {BUSINESSES9.map((b) => {
        const own = hud.s9.biz.find((x) => x.id === b.id);
        return (
          <Card key={b.id} className="!p-2.5">
            <div className="flex items-center gap-2">
              <span className="h-9 w-2 shrink-0 rounded-full" style={{ background: b.color }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-black text-white">{b.name}</span>
                <span className="block truncate text-[9px] font-bold text-white/55">
                  {own ? `kiwango ${own.level} · wafanyakazi ${own.staff} · ${tzs4(own.rate)}/saa · droo ${tzs4(Math.floor(own.till))} · hali ${Math.round(own.condition)}%`
                    : `${b.sub} · ${tzs4(b.price)}`}
                </span>
              </span>
              {own
                ? <Pill onClick={() => act(game()?.collectBiz9(b.id))}>Droo</Pill>
                : <Pill gold onClick={() => act(game()?.buyBiz9(b.id))}>Nunua</Pill>}
            </div>
            {own && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 pl-4">
                <Pill onClick={() => act(game()?.hireBiz9(b.id))}>Ajiri</Pill>
                <Pill onClick={() => act(game()?.maintainBiz9(b.id))}>Tengeneza</Pill>
                <Pill onClick={() => act(game()?.promoBiz9(b.id))}>Tangaza</Pill>
                {own.level < 5 && <Pill onClick={() => act(game()?.upgradeBiz9(b.id))}>Boresha</Pill>}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
function Muziki({ hud, game }: PhoneCtx) {
  return (
    <div className="space-y-2.5">
      <H color="#c9a0f0">Muziki · redio ya Bongo</H>
      <div className="rounded-3xl p-4" style={{ background: "linear-gradient(160deg,#2a1450,#5b2d8e 60%,#c22e5c)" }}>
        <div className="flex h-28 items-center justify-center text-white/85"><Ico n="headphones" size={56} sw={1.2} /></div>
        <div className="text-center">
          <div className="text-[15px] font-black text-white">{hud.s6.station || "Redio imezimwa"}</div>
          <div className="text-[10px] font-bold text-white/70">{hud.s6.track || hud.s6.stationSw || "Gusa cheza — Bongo Flava, singeli, taarabu na habari"}</div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-3">
          <button type="button" aria-label="Kituo kilichopita" onClick={() => game()?.radio6(-1)}
            className="bc-btn flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white"><Ico n="chevL" size={19} sw={2.6} /></button>
          <button type="button" aria-label={hud.s6.radioOn ? "Zima redio" : "Washa redio"} onClick={() => game()?.radio6(0)}
            className="bc-btn flex h-14 w-14 items-center justify-center rounded-full bg-white text-black">
            <Ico n={hud.s6.radioOn ? "pause" : "play"} size={22} fill={!hud.s6.radioOn} /></button>
          <button type="button" aria-label="Kituo kinachofuata" onClick={() => game()?.radio6(1)}
            className="bc-btn flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white"><Ico n="chevR" size={19} sw={2.6} /></button>
        </div>
      </div>
      <p className="text-center text-[9.5px] font-bold text-white/50">Redio inafanya kazi garini na mfukoni — watangazaji wanazungumza Kiingereza, muziki ni wa nyumbani.</p>
    </div>
  );
}

/* ---------------- Wenzi / Polisi / tarehe / notes / calc / saa ---------------- */
function Wenzi({ hud, game, setMsg, close }: PhoneCtx) {
  const [i, setI] = useState(0);
  const ids = GIRLS.filter((id) => CAST[id]);
  const id = ids[i % ids.length] as string;
  const c = CAST[id] as (typeof CAST)[string];
  const info = GIRL_INFO[id];
  const met = hud.s4.met.includes(id);
  return (
    <div className="space-y-2.5">
      <H color="#ff7ab0">Wenzi · watu wa kweli, si picha tu</H>
      <div className="overflow-hidden rounded-3xl border border-white/12">
        <div className="flex h-40 items-end p-3.5" style={{ background: `linear-gradient(165deg, ${c.color}55, ${c.color})` }}>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/35 text-[30px] font-black text-white">{c.name.slice(0, 1)}</span>
        </div>
        <div className="bg-white/[0.06] p-3.5">
          <div className="text-[16px] font-black text-white">{met ? c.full : "Bado hamjakutana…"}</div>
          <div className="text-[9.5px] font-black uppercase tracking-wider text-white/55">{c.role}</div>
          <p className="mt-1.5 text-[11.5px] font-semibold leading-snug text-white/85">
            {met ? c.bio : "Mtu halisi mji huu — hadithi itawakutanisha. Wenzi haibadilishi maisha kuwa orodha."}
          </p>
          {info && met && <p className="mt-1 text-[10px] font-bold text-[#ffabce]">Anapenda: {info.loves}</p>}
          {met && <p className="mt-1 text-[10px] font-black text-white/60">Mapenzi {Math.round(hud.s4.love[id] ?? 0)}/100{hud.s4.girlfriend === id ? " · mpenzi wako" : ""}</p>}
        </div>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button type="button" aria-label="Ruka" onClick={() => setI(i + 1)}
          className="bc-btn flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white"><Ico n="x" size={20} sw={2.6} /></button>
        <button type="button" aria-label={`Tuma maneno matamu kwa ${c.name}`}
          onClick={() => { if (!met) { setMsg("Bado hamjakutana — hadithi kwanza"); return; } const r = game()?.textContact(id, "love"); if (r) setMsg(r.msg); }}
          className="bc-btn flex h-14 w-14 items-center justify-center rounded-full bg-[#ff2a5e] text-white"><Ico n="heart" size={24} fill /></button>
        {met && info && (
          <button type="button" aria-label={`Nenda kwa ${c.name}`} onClick={() => { game()?.gotoMarker(info.meet); close(); }}
            className="bc-btn flex h-12 w-12 items-center justify-center rounded-full border border-[#fcd116]/70 text-[#fcd116]"><Ico n="nav" size={19} /></button>
        )}
      </div>
    </div>
  );
}
function Polisi({ hud }: PhoneCtx) {
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    const pool = hud.wanted > 0 ? [
      `Kituo: mtuhumiwa anaonekana ${hud.place}. Vitengo vya karibu, jibuni.`,
      "Inspekta Lema: msimdhuru raia. Mkamateni, si kumaliza.",
      "Doria ya pwani: tunaona gari lake. Tunafuata kwa mbali.",
      "Kituo: video za BongoGram zimefika. Ushahidi unatosha.",
    ] : [
      "Kituo: foleni Morogoro Road, trafiki aende huko.",
      "Doria ya Kariakoo: soko limetulia. Wafanyabiashara wanafunga.",
      "Inspekta Lema: ripoti za leo ziko safi. Endeleeni hivyo.",
      "Bandarini: lori la mizigo limekwama, fundi anakuja.",
      "Pwani: watalii wamepoteza simu, imepatikana. Mji mzuri leo.",
    ];
    setLines([pool[0] as string]);
    let i = 1;
    const iv = setInterval(() => { setLines((v) => [pool[i % pool.length] as string, ...v].slice(0, 7)); i++; }, 4200);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.wanted > 0]);
  return (
    <div className="space-y-2">
      <H color="#7fd4f2">Sauti ya Polisi · 146.5 MHz</H>
      <Card className={hud.wanted > 0 ? "border-[#ff6a5e]/60" : ""}>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${hud.wanted > 0 ? "bg-[#ff2a14]" : "bg-[#1eb53a]"}`} style={{ animation: "bc-pulse 1.2s ease infinite" }} />
          <span className="text-[11px] font-black text-white">
            {hud.wanted > 0 ? `Wanakutafuta — nyota ${hud.wanted}. Sikiliza, kisha potea.` : "Mji umetulia. Hakuna anayekutaja."}
          </span>
        </div>
      </Card>
      {lines.map((l, i) => (
        <div key={i} className="rounded-xl bg-black/40 px-3 py-2 font-mono text-[10.5px] font-bold leading-snug text-[#7be495]" style={{ opacity: 1 - i * 0.12 }}>
          {hud.time} · {l}
        </div>
      ))}
      <p className="text-center text-[9px] font-bold text-white/45">Redio ya zamani ya Salu. Kuisikiliza si kosa; kuitumia vibaya ni juu yako.</p>
    </div>
  );
}
function Tarehe({ hud }: PhoneCtx) {
  const day = dayOf(hud);
  const names = ["Jumatatu", "Jumanne", "Jumatano", "Alhamisi", "Ijumaa", "Jumamosi", "Jumapili"];
  const events: Record<number, string> = {
    4: "Ijumaa: pilau ya Mama · klabu usiku mkubwa", 5: "Jumamosi: derby au mbio za usiku",
    6: "Jumapili: soko la samaki mapema, familia jioni", 2: "Jumatano: soko la Kariakoo la jioni",
  };
  return (
    <div className="space-y-2">
      <H color="#ff8a7a">Tarehe</H>
      <Card className="text-center">
        <div className="text-[11px] font-black uppercase tracking-[0.3em] text-[#ff8a7a]">{names[day % 7]}</div>
        <div className="text-[44px] font-black leading-none text-white">{day + 1}</div>
        <div className="text-[10px] font-bold text-white/55">siku ya maisha yako Bongo City · {hud.time}</div>
      </Card>
      {[0, 1, 2, 3, 4, 5, 6].map((d) => (
        <Card key={d} className={`!p-2.5 ${d === 0 ? "border-[#fcd116]/60" : ""}`}>
          <div className="flex items-center gap-2.5">
            <span className="w-10 shrink-0 text-center">
              <span className="block text-[8px] font-black uppercase tracking-widest text-white/50">{(names[(day + d) % 7] as string).slice(0, 3)}</span>
              <span className="block text-[16px] font-black text-white">{day + d + 1}</span>
            </span>
            <span className="text-[11px] font-bold leading-snug text-white/80">
              {events[(day + d) % 7] ?? "Kazi, mji, na watu wako."}
              {d === 0 && hud.s4.objective ? ` Leo: ${hud.s4.objective}` : ""}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}
function Notes({ hud, game }: PhoneCtx) {
  const [notes, setNotes] = useState(hud.char12.notes);
  const [draft, setDraft] = useState("");
  const save = (n: string[]) => { setNotes(n); game()?.notes12(n); };
  return (
    <div className="space-y-2">
      <H>Vidokezo</H>
      <div className="flex gap-1.5">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Kidokezo kipya" maxLength={400}
          placeholder="Andika kitu cha kukumbuka…" onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) { save([draft.trim(), ...notes]); setDraft(""); } }}
          className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-2 text-[12px] font-semibold text-white outline-none placeholder:text-white/40" />
        <Pill gold label="Hifadhi kidokezo" onClick={() => { if (draft.trim()) { save([draft.trim(), ...notes]); setDraft(""); } }}>Hifadhi</Pill>
      </div>
      {notes.length === 0 && <p className="py-4 text-center text-[10.5px] font-bold text-white/45">Bei za soko, majina, ahadi — andika hapa, vinahifadhiwa kwenye mchezo.</p>}
      {notes.map((n, i) => (
        <Card key={i} className="!bg-[#f5e6b8] !p-3">
          <p className="text-[12px] font-bold leading-snug text-[#2c2410]">{n}</p>
          <button type="button" aria-label="Futa kidokezo" onClick={() => save(notes.filter((_, k) => k !== i))}
            className="bc-btn mt-1 text-[9px] font-black uppercase tracking-widest text-[#8a6a10]">Futa</button>
        </Card>
      ))}
    </div>
  );
}
function Calc() {
  const [expr, setExpr] = useState("");
  const [out, setOut] = useState("0");
  const press = (k: string) => {
    if (k === "C") { setExpr(""); setOut("0"); return; }
    if (k === "=") {
      // a tiny honest parser: numbers, + - * / and brackets
      let i = 0;
      const peek = () => expr[i] ?? "";
      const num = (): number => {
        if (peek() === "(") { i++; const v = sum(); if (peek() === ")") i++; return v; }
        if (peek() === "-") { i++; return -num(); }
        let t = "";
        while (/[0-9.]/.test(peek())) t += expr[i++];
        return parseFloat(t || "0");
      };
      const term = (): number => {
        let v = num();
        while (peek() === "*" || peek() === "/") { const op = expr[i++]; const r = num(); v = op === "*" ? v * r : v / r; }
        return v;
      };
      const sum = (): number => {
        let v = term();
        while (peek() === "+" || peek() === "-") { const op = expr[i++]; const r = term(); v = op === "+" ? v + r : v - r; }
        return v;
      };
      const v = expr ? sum() : 0;
      setOut(Number.isFinite(v) ? String(Math.round(v * 100) / 100) : "—");
      return;
    }
    setExpr((expr + k).slice(0, 40));
  };
  return (
    <div>
      <H>Kikokotoo</H>
      <div className="rounded-2xl bg-black/50 p-3.5 text-right">
        <div className="min-h-[18px] truncate text-[12px] font-bold tabular-nums text-white/55">{expr || " "}</div>
        <div className="truncate text-[30px] font-black tabular-nums text-white">{out}</div>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {["C", "(", ")", "/", "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "000", "="].map((k) => (
          <button key={k} type="button" aria-label={k === "=" ? "Sawa" : k} onClick={() => press(k)}
            className={`bc-btn rounded-2xl py-3 text-[15px] font-black ${k === "=" ? "bg-[#f5a623] text-black" : /[C()/*+-]/.test(k) ? "bg-white/15 text-[#ffce7a]" : "bg-white/[0.07] text-white"}`}>{k}</button>
        ))}
      </div>
      <p className="mt-2 text-center text-[9px] font-bold text-white/45">Hesabu za soko: 000 ni rafiki yako.</p>
    </div>
  );
}
function Saa({ hud }: PhoneCtx) {
  const [sw, setSw] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t0 = performance.now() - sw;
    const iv = setInterval(() => setSw(performance.now() - t0), 47);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const fmt = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${Math.floor(ms / 100) % 10}`;
  return (
    <div className="space-y-2.5">
      <H>Saa</H>
      <Card className="py-5 text-center">
        <div className="text-[46px] font-black tabular-nums leading-none text-white">{hud.time}</div>
        <div className="mt-1 text-[10px] font-bold text-white/55">{hud.place} · {hud.weather} · siku ya {dayOf(hud) + 1}</div>
      </Card>
      <Card className="text-center">
        <div className="text-[9px] font-black uppercase tracking-widest text-white/55">Saa ya kupima</div>
        <div className="my-1 text-[30px] font-black tabular-nums text-[#fcd116]">{fmt(sw)}</div>
        <div className="flex justify-center gap-1.5">
          <Pill gold onClick={() => setRunning(!running)}>{running ? "Simamisha" : "Anzisha"}</Pill>
          <Pill onClick={() => { setRunning(false); setSw(0); }}>Rudisha</Pill>
        </div>
      </Card>
      {[["Dar es Salaam", hud.time], ["Mwanza", hud.time], ["Zanzibar", hud.time], ["Nairobi", hud.time]].map(([c, t]) => (
        <Card key={c} className="!p-2.5"><div className="flex items-center justify-between">
          <span className="text-[12px] font-black text-white">{c}</span>
          <span className="text-[13px] font-black tabular-nums text-white/75">{t}</span>
        </div></Card>
      ))}
    </div>
  );
}

export function PhoneApp12({ tab, ...ctx }: PhoneCtx & { tab: string }) {
  switch (tab) {
    case "gram": return <Gram {...ctx} />;
    case "chat": return <Chat {...ctx} />;
    case "bet": return <BongoBet13 {...ctx} />;
    case "tube": return <Tube {...ctx} />;
    case "tok": return <Tok {...ctx} />;
    case "news": return <News {...ctx} />;
    case "gallery": return <Gallery {...ctx} />;
    case "kamera": return <Kamera {...ctx} />;
    case "ramani": return <Ramani {...ctx} />;
    case "soko": return <Soko {...ctx} />;
    case "klabu": return <Klabu {...ctx} />;
    case "biashara": return <Biashara {...ctx} />;
    case "muziki": return <Muziki {...ctx} />;
    case "wenzi": return <Wenzi {...ctx} />;
    case "polisi": return <Polisi {...ctx} />;
    case "tarehe": return <Tarehe {...ctx} />;
    case "notes": return <Notes {...ctx} />;
    case "calc": return <Calc />;
    case "saa": return <Saa {...ctx} />;
    default: return null;
  }
}
