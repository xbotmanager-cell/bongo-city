// BongoBet — Lupin's betting house, rebuilt properly.
// 56 original Tanzanian-style teams, fixtures generated fresh every
// round (never the same sequence), accumulators across many matches,
// and every match actually plays for two real minutes with a live
// minute-by-minute score before it settles itself. The only stake
// limit is the wallet. Aviator is the crash game, same rule.
import { useEffect, useRef, useState } from "react";
import { Ico } from "./icons";
import { tzs4 } from "./ui4";
import type { PhoneCtx } from "./phone12";

const PLACES = ["Kariakoo","Msimbazi","Jangwani","Chamazi","Temeke","Ilala","Kinondoni","Ubungo","Bagamoyo","Tanga","Moshi","Arusha","Babati","Singida","Dodoma","Tabora","Shinyanga","Mwanza","Musoma","Bukoba","Kigoma","Mpanda","Sumbawanga","Mbeya","Njombe","Iringa","Morogoro","Songea","Lindi","Mtwara","Zanzibar","Pemba","Mikumi","Kilimanjaro","Pwani","Mwananyamala","Posta","Upanga","Kigamboni","Tegeta","Mwenge","Geita","Kahama","Korogwe","Handeni","Kilosa","Ifakara","Mafinga","Makambako","Tukuyu","Kyela","Bariadi","Nzega","Igunga","Manyoni","Kondoa","Hai"];
const NICK = ["Simba Wekundu","Wafanyabiashara","Wavuvi","Wakulima","Nyota","Mabingwa","Wapanda Farasi","Tembo","Chui","Wakali","Wazee wa Mji","Vijana","Majeshi","Wageni","Wajenzi","Wanajeshi wa Pwani","Sokoni","Mafundi","Waganga","Walimu","Wanafunzi","Wafugaji","Wachimbaji","Wafanyabiashara Wadogo","Nyuki","Tai","Fisi","Nyati","Pundamilia","Twiga","Kifaru","Mamba","Samaki","Mawimbi","Jua Kali","Mvua","Upepo","Moto","Radi","Umeme","Dhihaka","Umoja","Amani","Uhuru","Jamhuri","Mapinduzi","Azania","Tanganyika","Bongo Flava","Daladala","Boda Boda","Bajaj","SGR","Feri","Bandari","Soko Kuu","Mlimani"];
export const TEAMS13 = PLACES.map((p,i)=>({ name:`${p} ${NICK[i%NICK.length]}`, short:p.slice(0,3).toUpperCase(),
  rating: 62 + ((i*37)%29), color:["#c2202e","#0e7c4a","#124a9e","#e8b13a","#6e2a8e","#0e7c86","#e86a17","#23272e"][i%8] as string }));

interface Fixture { id:string; home:number; away:number; league:string; kick:string;
  probs:[number,number,number]; odds:[number,number,number]; over:number; under:number; btts:number; nbtts:number; seed:number }
interface Leg { fid:string; home:number; away:number; market:string; pick:string; label:string; odds:number; seed:number; probs:[number,number,number] }
interface Ticket { id:string; legs:Leg[]; stake:number; odds:number; start:number; settled?:number; payout?:number; cashout?:boolean }
interface Hist { t:number; what:string; stake:number; payout:number }

const MATCH_MS = 120_000; // Lupin: kila mechi icheze dakika 2 halisi
const LEAGUES = ["Ligi Kuu ya Bongo","Kombe la Azania","Ligi ya Pwani","Ligi ya Kaskazini","Ligi ya Ziwa","Ligi ya Kusini"];
function rngFrom(seed:number){ let a=seed>>>0||1; return ()=>{ a^=a<<13;a^=a>>>17;a^=a<<5; return (a>>>0)/4294967296; }; }
function makeFixtures(): Fixture[] {
  const seed = (Date.now() ^ Math.floor(Math.random()*1e9)) >>> 0;
  const r = rngFrom(seed);
  const idx = TEAMS13.map((_,i)=>i);
  for (let i=idx.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [idx[i],idx[j]]=[idx[j] as number, idx[i] as number]; }
  const out:Fixture[]=[];
  for (let i=0;i<14;i++){
    const home=idx[i*2] as number, away=idx[i*2+1] as number;
    const hr=(TEAMS13[home]?.rating??70)+4+(r()-0.5)*7, ar=(TEAMS13[away]?.rating??70)+(r()-0.5)*7;
    const diff=(hr-ar)/22;
    let p=1/(1+Math.exp(-diff))*0.76, d=0.27-Math.min(0.09,Math.abs(diff)*0.06), a=Math.max(0.06,1-p-d);
    const tot=p+d+a; p/=tot; d/=tot; a/=tot;
    const o=(x:number)=>Math.max(1.04,Math.round((0.93/x)*100)/100);
    const goals=0.42+r()*0.22, bt=0.44+r()*0.2;
    out.push({ id:`${seed}-${i}`, home, away, league:LEAGUES[Math.floor(r()*LEAGUES.length)] as string,
      kick:`${13+Math.floor(r()*7)}:${r()<0.5?"00":"30"}`, probs:[p,d,a], odds:[o(p),o(d),o(a)],
      over:o(goals), under:o(1-goals), btts:o(bt), nbtts:o(1-bt), seed:(seed+i*2654435761)>>>0 });
  }
  return out;
}
/** Deterministic match script: goal minutes and events from the seed,
 *  so the live score is the same story however often you look. */
function script(leg:{seed:number;probs:[number,number,number]}) {
  const r=rngFrom(leg.seed);
  const roll=r(); const res=roll<leg.probs[0]?0:roll<leg.probs[0]+leg.probs[1]?1:2;
  const pickScore=()=>{ const x=r();
    if (res===1) return x<0.34?[0,0]:x<0.78?[1,1]:x<0.95?[2,2]:[3,3];
    const w=x<0.3?[1,0]:x<0.55?[2,1]:x<0.72?[2,0]:x<0.86?[3,1]:x<0.94?[3,2]:x<0.98?[4,1]:[4,2];
    return res===0?w:[w[1] as number,w[0] as number]; };
  const [fh,fa]=pickScore() as [number,number];
  const goals:{min:number;side:0|1}[]=[];
  for(let i=0;i<fh;i++) goals.push({min:3+Math.floor(r()*88),side:0});
  for(let i=0;i<fa;i++) goals.push({min:3+Math.floor(r()*88),side:1});
  goals.sort((a,b)=>a.min-b.min);
  const events:{min:number;text:string}[]=[];
  const EV=["Kona hatari","Kadi ya njano","Mpira umegonga mwamba","Kipa ameokoa","Shuti kali nje","Mabadiliko ya mchezaji","Faulo karibu na boksi","Mashabiki wanapiga kelele","VAR inaangalia","Penalti imekataliwa"];
  for(let i=0;i<7;i++) events.push({min:4+Math.floor(r()*86),text:EV[Math.floor(r()*EV.length)] as string});
  return { fh, fa, goals, events:events.sort((a,b)=>a.min-b.min) };
}
const minuteOf=(start:number,now:number)=>Math.min(90,Math.max(0,Math.floor((now-start)/MATCH_MS*90)));
function scoreAt(leg:Leg,min:number){ const s=script(leg); let h=0,a=0;
  for(const g of s.goals) if(g.min<=min) (g.side? a++:h++);
  return { h,a, s }; }
function legWon(leg:Leg,h:number,a:number){
  if(leg.market==="1x2") return leg.pick==="1"?h>a:leg.pick==="x"?h===a:a>h;
  if(leg.market==="ou") return leg.pick==="over"?h+a>=3:h+a<=2;
  return leg.pick==="btts"?h>0&&a>0:!(h>0&&a>0);
}
function load<T>(k:string,fb:T):T{ try{ return JSON.parse(localStorage.getItem(k)??"null") as T ?? fb; }catch{ return fb; } }
function save(k:string,v:unknown){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{ /* simu imejaa */ } }

let settleTimer: number | undefined;
export function BongoBet13({ hud, game, setMsg }: PhoneCtx) {
  const [tab,setTab]=useState<"mpira"|"live"|"ndege"|"historia">("mpira");
  const [fixtures,setFixtures]=useState<Fixture[]>(()=>makeFixtures());
  const [slip,setSlip]=useState<Leg[]>([]);
  const [stake,setStake]=useState(5000);
  const [tickets,setTickets]=useState<Ticket[]>(()=>load("bongobet-tickets",[]));
  const [hist,setHist]=useState<Hist[]>(()=>load("bongobet-hist",[]));
  const [now,setNow]=useState(Date.now());
  const [market,setMarket]=useState<"1x2"|"ou"|"btts">("1x2");
  const cash=hud.cash;
  useEffect(()=>{ const iv=setInterval(()=>setNow(Date.now()),500); return ()=>clearInterval(iv); },[]);
  // settlement keeps running even when the phone closes
  useEffect(()=>{
    const settle=()=>{
      const list=load<Ticket[]>("bongobet-tickets",[]); let changed=false;
      const h=load<Hist[]>("bongobet-hist",[]);
      for(const t of list){
        if(t.settled || Date.now()-t.start<MATCH_MS) continue;
        const won=t.legs.every(l=>{ const s=script(l); return legWon(l,s.fh,s.fa); });
        t.settled=Date.now(); t.payout=won?Math.floor(t.stake*t.odds):0; changed=true;
        game()?.betSettle13(t.stake,t.payout,won?`Tiketi ya mechi ${t.legs.length} imeshinda!`:`Tiketi ya mechi ${t.legs.length} imekufa`);
        h.unshift({t:Date.now(),what:`Mpira ×${t.legs.length} @ ${t.odds.toFixed(2)}`,stake:t.stake,payout:t.payout});
      }
      if(changed){ save("bongobet-tickets",list); save("bongobet-hist",h.slice(0,60)); setTickets(list); setHist(h.slice(0,60)); }
    };
    settle();
    if(settleTimer) clearInterval(settleTimer);
    settleTimer=window.setInterval(settle,2000);
  },[game]);
  const combined=slip.reduce((a,l)=>a*l.odds,1);
  const toggle=(f:Fixture,pick:string,odds:number,label:string)=>{
    setSlip((s)=>{
      const same=s.find(l=>l.fid===f.id&&l.market===market&&l.pick===pick);
      if(same) return s.filter(l=>l!==same);
      if(s.some(l=>l.fid===f.id)) { setMsg("Mechi moja, chaguo moja kwa tiketi"); return s; }
      return [...s,{fid:f.id,home:f.home,away:f.away,market,pick,label,odds,seed:f.seed,probs:f.probs}];
    });
  };
  const place=()=>{
    if(!slip.length) return;
    const st=Math.min(Math.floor(stake)||0,cash);
    const r=game()?.betPlace13(st); if(!r?.ok){ setMsg(r?.msg??"Imeshindikana"); return; }
    const t:Ticket={id:`t${Date.now()}`,legs:slip,stake:st,odds:combined,start:Date.now()};
    const list=[t,...tickets].slice(0,24); setTickets(list); save("bongobet-tickets",list);
    setSlip([]); setFixtures(makeFixtures()); setTab("live");
    setMsg(`Tiketi imewekwa — mechi ${t.legs.length} zimeanza, dakika 2 halisi`);
  };
  const cashout=(t:Ticket)=>{
    const min=minuteOf(t.start,now);
    let prob=1;
    for(const l of t.legs){ const {h,a}=scoreAt(l,min); const winning=legWon(l,h,a);
      const left=1-min/90;
      prob*= winning? Math.min(0.97,1-left*0.55) : Math.max(0.02,left*0.32); }
    return Math.floor(t.stake*t.odds*prob*0.92);
  };
  const doCashout=(t:Ticket)=>{
    const v=cashout(t); if(v<=0) return;
    t.settled=Date.now(); t.payout=v; t.cashout=true;
    game()?.betSettle13(t.stake,v,"Umechukua cashout");
    const list=[...tickets]; setTickets(list); save("bongobet-tickets",list);
    const h=[{t:Date.now(),what:`Cashout mpira ×${t.legs.length}`,stake:t.stake,payout:v},...hist].slice(0,60);
    setHist(h); save("bongobet-hist",h);
  };
  const live=tickets.filter(t=>!t.settled);
  return (
    <div className="overflow-hidden rounded-[1.4rem] bg-[#07130d] ring-1 ring-white/10">
      <div className="bg-gradient-to-r from-[#0a3d24] via-[#0e5c34] to-[#0a3d24] px-3.5 py-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-[17px] font-black italic tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f5a623] text-black"><Ico n="trophy" size={17} /></span>
            BONGO<span className="text-[#f5a623]">BET</span></span>
          <span className="rounded-full bg-black/40 px-3 py-1.5 text-[12px] font-black tabular-nums text-[#7be4a8]">{tzs4(cash)}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-full bg-black/35 p-1">
          {([["mpira","Mpira"],["live",live.length?`Live ${live.length}`:"Live"],["ndege","Aviator"],["historia","Historia"]] as const).map(([k,l])=>(
            <button key={k} type="button" onClick={()=>setTab(k)}
              className={`bc-btn rounded-full py-1.5 text-[10.5px] font-black ${tab===k?"bg-[#f5a623] text-black":"text-white/75"}`}>{l}</button>))}
        </div>
      </div>
      <div className="p-2.5">
      {tab==="mpira" && <>
        <div className="mb-2 flex items-center gap-1.5">
          {([["1x2","1 X 2"],["ou","Magoli 2.5"],["btts","Wote kufunga"]] as const).map(([k,l])=>(
            <button key={k} type="button" onClick={()=>setMarket(k)}
              className={`bc-btn rounded-full px-3 py-1.5 text-[10px] font-black ${market===k?"bg-white text-black":"border border-white/20 text-white/80"}`}>{l}</button>))}
          <button type="button" aria-label="Mechi mpya" onClick={()=>{setFixtures(makeFixtures());setSlip([]);}}
            className="bc-btn ml-auto flex items-center gap-1 rounded-full border border-[#f5a623]/60 px-2.5 py-1.5 text-[10px] font-black text-[#ffce7a]"><Ico n="refresh" size={12}/> Mpya</button>
        </div>
        <div className="space-y-1.5">
        {fixtures.map(f=>{
          const H=TEAMS13[f.home] as typeof TEAMS13[number], A=TEAMS13[f.away] as typeof TEAMS13[number];
          const opts = market==="1x2" ? [["1","1",f.odds[0]],["x","X",f.odds[1]],["2","2",f.odds[2]]] as const
            : market==="ou" ? [["over","Zaidi",f.over],["under","Chini",f.under]] as const
            : [["btts","Ndiyo",f.btts],["nbtts","Hapana",f.nbtts]] as const;
          return (
          <div key={f.id} className="rounded-2xl bg-white/[0.055] p-2.5 ring-1 ring-white/8">
            <div className="mb-1.5 flex justify-between text-[8.5px] font-black uppercase tracking-widest text-white/45"><span>{f.league}</span><span>{f.kick}</span></div>
            {[H,A].map((t,i)=>(
              <div key={i} className="flex items-center gap-2 py-0.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[7.5px] font-black text-white ring-1 ring-white/30" style={{background:t.color}}>{t.short}</span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-extrabold text-white">{t.name}</span>
                <span className="text-[9px] font-black tabular-nums text-white/35">{t.rating}</span>
              </div>))}
            <div className={`mt-2 grid gap-1.5 ${opts.length===3?"grid-cols-3":"grid-cols-2"}`}>
              {opts.map(([pick,label,odds])=>{
                const on=slip.some(l=>l.fid===f.id&&l.market===market&&l.pick===pick);
                return <button key={pick} type="button" aria-label={`${H.name} dhidi ya ${A.name} ${label} ${odds}`}
                  onClick={()=>toggle(f,pick,odds as number,`${label} · ${H.short}-${A.short}`)}
                  className={`bc-btn rounded-xl py-2 text-center transition ${on?"bg-[#f5a623] text-black":"bg-black/40 text-white ring-1 ring-white/10"}`}>
                  <span className={`block text-[8.5px] font-black uppercase ${on?"text-black/60":"text-white/50"}`}>{label}</span>
                  <span className="block text-[15px] font-black tabular-nums leading-none">{(odds as number).toFixed(2)}</span>
                </button>;})}
            </div>
          </div>);})}
        </div>
        <p className="px-1 py-2 text-center text-[9px] font-bold text-white/40">18+ · Odds zina faida ya nyumba ya 7% · Kikomo ni mfuko wako tu</p>
      </>}
      {tab==="live" && <div className="space-y-2">
        {!tickets.length && <p className="py-8 text-center text-[11px] font-bold text-white/50">Hakuna tiketi bado. Chagua mechi, weka dau, ziache zicheze dakika 2.</p>}
        {tickets.map(t=>{
          const min=t.settled?90:minuteOf(t.start,now);
          const left=Math.max(0,Math.ceil((MATCH_MS-(now-t.start))/1000));
          return <div key={t.id} className="rounded-2xl bg-white/[0.055] p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-black text-white">
                {!t.settled && <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff3b30]"/>}
                Mechi {t.legs.length} · @{t.odds.toFixed(2)}</span>
              <span className="text-[11px] font-black tabular-nums text-[#ffce7a]">{t.settled?(t.cashout?"CASHOUT":t.payout?"IMESHINDA":"IMEKUFA"):`${min}' · ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`}</span>
            </div>
            {!t.settled && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/50"><div className="h-full rounded-full bg-gradient-to-r from-[#1eb53a] to-[#f5a623] transition-all" style={{width:`${min/90*100}%`}}/></div>}
            <div className="mt-2 space-y-1.5">
              {t.legs.map((l,i)=>{
                const {h,a,s}=scoreAt(l,min); const ok=legWon(l,h,a);
                const ev=[...s.goals.filter(g=>g.min<=min).map(g=>({min:g.min,text:`GOLI! ${g.side?TEAMS13[l.away]?.short:TEAMS13[l.home]?.short} ${g.min}'`})),
                  ...s.events.filter(e=>e.min<=min)].sort((x,y)=>y.min-x.min)[0];
                return <div key={i} className="rounded-xl bg-black/35 px-2.5 py-2">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${ok?"bg-[#1eb53a]":"bg-white/15"} text-white`}><Ico n={ok?"check":"clock"} size={11} sw={3}/></span>
                    <span className="min-w-0 flex-1 truncate text-[11px] font-extrabold text-white">{TEAMS13[l.home]?.name} — {TEAMS13[l.away]?.name}</span>
                    <span className="text-[15px] font-black tabular-nums text-white">{h}–{a}</span>
                  </div>
                  <div className="mt-0.5 flex justify-between pl-7 text-[9px] font-bold text-white/50">
                    <span>{l.label} @{l.odds.toFixed(2)}</span><span className="truncate pl-2 text-[#ffce7a]/80">{ev?`${ev.min}' ${ev.text}`:""}</span>
                  </div>
                </div>;})}
            </div>
            <div className="mt-2 flex items-center justify-between text-[10.5px] font-black tabular-nums">
              <span className="text-white/55">Dau {tzs4(t.stake)}</span>
              <span className={t.settled?(t.payout?"text-[#7be4a8]":"text-[#ff8a7a]"):"text-white"}>{t.settled?tzs4(t.payout??0):`Inawezekana ${tzs4(Math.floor(t.stake*t.odds))}`}</span>
            </div>
            {!t.settled && min>=5 && <button type="button" onClick={()=>doCashout(t)}
              className="bc-btn mt-2 w-full rounded-full bg-[#1eb53a] py-2.5 text-[12px] font-black tabular-nums text-white">CASHOUT {tzs4(cashout(t))}</button>}
          </div>;})}
      </div>}
      {tab==="ndege" && <Aviator ctx={{hud,game,setMsg} as PhoneCtx} onHist={(h)=>{const l=[h,...hist].slice(0,60);setHist(l);save("bongobet-hist",l);}} />}
      {tab==="historia" && <div className="space-y-1.5">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          {[[tzs4(hud.char12.bet.staked),"Dau zote"],[tzs4(hud.char12.bet.won),"Umeshinda"],[tzs4(hud.char12.bet.biggest),"Kubwa zaidi"]].map(([v,k])=>(
            <div key={k} className="rounded-xl bg-black/40 py-2"><span className="block truncate text-[11px] font-black tabular-nums text-white">{v}</span>
            <span className="text-[8px] font-black uppercase tracking-widest text-white/45">{k}</span></div>))}
        </div>
        {!hist.length && <p className="py-6 text-center text-[11px] font-bold text-white/50">Bado hakuna historia.</p>}
        {hist.map((h,i)=>(
          <div key={i} className="flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-3 py-2.5">
            <span className={`flex h-7 w-7 items-center justify-center rounded-full ${h.payout>h.stake?"bg-[#1eb53a]/25 text-[#7be4a8]":"bg-[#c2202e]/25 text-[#ff8a7a]"}`}><Ico n={h.payout>h.stake?"trophy":"x"} size={13}/></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-[11.5px] font-extrabold text-white">{h.what}</span>
            <span className="text-[9px] font-bold text-white/45">{new Date(h.t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})} · dau {tzs4(h.stake)}</span></span>
            <span className={`text-[12px] font-black tabular-nums ${h.payout?"text-[#7be4a8]":"text-white/40"}`}>{h.payout?`+${tzs4(h.payout)}`:"—"}</span>
          </div>))}
      </div>}
      </div>
      {tab==="mpira" && slip.length>0 && (
        <div className="border-t border-[#f5a623]/40 bg-[#0d1f15] p-3">
          <div className="mb-1.5 flex flex-wrap gap-1">
            {slip.map(l=><button key={l.fid} type="button" aria-label={`Ondoa ${l.label}`} onClick={()=>setSlip(slip.filter(x=>x!==l))}
              className="bc-btn flex items-center gap-1 rounded-full bg-[#f5a623]/20 px-2 py-1 text-[9px] font-black text-[#ffce7a]">{l.label} @{l.odds.toFixed(2)} <Ico n="x" size={9}/></button>)}
          </div>
          <Stake stake={stake} setStake={setStake} cash={cash} />
          <button type="button" onClick={place} disabled={stake<100||stake>cash}
            className="bc-btn mt-2 w-full rounded-full bg-[#f5a623] py-3 text-[13px] font-black text-black disabled:opacity-40">
            WEKA TIKETI {slip.length} · @{combined.toFixed(2)} → {tzs4(Math.floor(Math.min(stake,cash)*combined))}
          </button>
        </div>)}
    </div>
  );
}
function Stake({stake,setStake,cash}:{stake:number;setStake:(n:number)=>void;cash:number}){
  return <div>
    <div className="flex items-center gap-1.5">
      <span className="text-[9px] font-black uppercase tracking-widest text-white/55">Dau TZS</span>
      <input aria-label="Kiasi cha dau" inputMode="numeric" value={stake||""}
        onChange={(e)=>setStake(Math.max(0,Math.floor(Number(e.target.value.replace(/\D/g,""))||0)))}
        className="min-w-0 flex-1 rounded-xl bg-black/50 px-3 py-2 text-right text-[15px] font-black tabular-nums text-white ring-1 ring-white/15 outline-none focus:ring-[#f5a623]"/>
      <button type="button" onClick={()=>setStake(cash)} className="bc-btn rounded-full border border-[#f5a623]/70 px-3 py-2 text-[10px] font-black text-[#ffce7a]">YOTE</button>
    </div>
    <div className="mt-1.5 flex gap-1.5">
      {[1000,5000,20000,100000,500000].map(n=>(
        <button key={n} type="button" aria-label={`Dau ${tzs4(n)}`} onClick={()=>setStake(Math.min(n,cash))}
          className="bc-btn flex-1 rounded-full bg-white/8 py-1.5 text-[10px] font-black tabular-nums text-white">{n>=1000?`${n/1000}k`:n}</button>))}
    </div>
    {stake>cash && <p className="mt-1 text-center text-[9.5px] font-black text-[#ff8a7a]">Mfukoni una {tzs4(cash)} tu</p>}
  </div>;
}
function Aviator({ctx,onHist}:{ctx:PhoneCtx;onHist:(h:Hist)=>void}){
  const {hud,game,setMsg}=ctx;
  const [stake,setStake]=useState(5000);
  const [mult,setMult]=useState(1);
  const [phase,setPhase]=useState<"idle"|"fly"|"crash"|"out">("idle");
  const [auto,setAuto]=useState(0);
  const [past,setPast]=useState<number[]>(()=>load("bongobet-crashes",[]));
  const crashAt=useRef(1); const placed=useRef(0); const done=useRef(false);
  const finish=(payout:number,label:string,crash:number)=>{
    if(done.current) return; done.current=true;
    game()?.betSettle13(placed.current,payout,label);
    onHist({t:Date.now(),what:`Aviator ${label}`,stake:placed.current,payout});
    const p=[crash,...past].slice(0,18); setPast(p); save("bongobet-crashes",p);
  };
  const fly=()=>{
    const st=Math.min(Math.floor(stake)||0,hud.cash);
    const r=game()?.betPlace13(st); if(!r?.ok){setMsg(r?.msg??"");return;}
    placed.current=st; done.current=false;
    const x=Math.random();
    crashAt.current=x<0.03?1:Math.min(250,0.97/(1-x));
    setMult(1); setPhase("fly");
  };
  useEffect(()=>{
    if(phase!=="fly") return;
    const t0=performance.now();
    const iv=setInterval(()=>{
      const m=Math.exp((performance.now()-t0)/2400);
      if(auto>1 && m>=auto && auto<crashAt.current){ clearInterval(iv); setMult(auto); setPhase("out");
        finish(Math.floor(placed.current*auto),`auto x${auto.toFixed(2)}`,crashAt.current); }
      else if(m>=crashAt.current){ clearInterval(iv); setMult(crashAt.current); setPhase("crash");
        finish(0,`imeanguka x${crashAt.current.toFixed(2)}`,crashAt.current); }
      else setMult(m);
    },50);
    return ()=>clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[phase]);
  const cashOut=()=>{ if(phase!=="fly")return; setPhase("out");
    finish(Math.floor(placed.current*mult),`umetoka x${mult.toFixed(2)}`,crashAt.current); };
  return <div>
    <div className="mb-2 flex gap-1 overflow-hidden">
      {past.map((p,i)=><span key={i} className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black tabular-nums ${p>=10?"bg-[#c22e9e]/30 text-[#ff9ad9]":p>=2?"bg-[#124a9e]/40 text-[#8fc0ff]":"bg-white/10 text-white/60"}`}>{p.toFixed(2)}x</span>)}
    </div>
    <div className="relative h-44 overflow-hidden rounded-2xl" style={{background:"radial-gradient(120% 140% at 0% 100%, #3a0d2e 0%, #160a24 45%, #071018 100%)"}}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d={`M0 100 Q 45 98 ${Math.min(92,(mult-1)*34+8)} ${Math.max(8,96-(mult-1)*30)}`} fill="none" stroke={phase==="crash"?"#ff3b30":"#ff2a5e"} strokeWidth="1.6"/>
      </svg>
      <span className="absolute text-white transition-transform duration-75"
        style={{left:"4%",bottom:"6%",transform:`translate(${Math.min(230,(mult-1)*92)}px,${-Math.min(118,(mult-1)*52)}px) rotate(${phase==="crash"?38:-14}deg)`}}>
        <Ico n="plane" size={36} /></span>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-[42px] font-black tabular-nums leading-none ${phase==="crash"?"text-[#ff3b30]":phase==="out"?"text-[#7be4a8]":"text-white"}`}>{mult.toFixed(2)}x</span>
        <span className="mt-1 text-[9px] font-black uppercase tracking-[0.3em] text-white/55">
          {phase==="crash"?"Imeanguka":phase==="out"?"Umetoka salama":phase==="fly"?"Inapanda…":"Aviator · BongoBet"}</span>
      </div>
    </div>
    <div className="mt-2.5"><Stake stake={stake} setStake={setStake} cash={hud.cash}/></div>
    <div className="mt-2 flex items-center gap-1.5">
      <span className="text-[9px] font-black uppercase tracking-widest text-white/55">Auto cashout</span>
      {[0,1.5,2,3,5,10].map(n=>(
        <button key={n} type="button" aria-label={n?`Auto cashout x${n}`:"Auto cashout imezimwa"} onClick={()=>setAuto(n)}
          className={`bc-btn flex-1 rounded-full py-1.5 text-[10px] font-black tabular-nums ${auto===n?"bg-white text-black":"border border-white/20 text-white/80"}`}>{n?`x${n}`:"Off"}</button>))}
    </div>
    {phase==="fly"
      ? <button type="button" onClick={cashOut} className="bc-btn mt-2.5 w-full rounded-full bg-[#1eb53a] py-3.5 text-[15px] font-black tabular-nums text-white">CASHOUT {tzs4(Math.floor(placed.current*mult))}</button>
      : <button type="button" onClick={fly} disabled={stake<100||stake>hud.cash} className="bc-btn mt-2.5 w-full rounded-full bg-[#f5a623] py-3.5 text-[14px] font-black text-black disabled:opacity-40">RUSHA NDEGE · {tzs4(Math.min(stake,hud.cash))}</button>}
    <p className="px-1 py-2 text-center text-[9px] font-bold text-white/40">3% huanguka mara moja · dau lolote mfuko wako unaoruhusu · 18+</p>
  </div>;
}
