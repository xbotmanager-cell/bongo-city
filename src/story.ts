// BONGO CITY — Stage 4 story data.
// Chapter 1: "Mgeni Mjini — The New Man". An original Tanzanian story:
// Baraka Mrema arrives in the city with one bag, Kariakoo takes him in,
// Neema changes his plans, and a man called Kifaru wants to buy the market
// out from under the people who built it. Every character, line and place
// here is original; the game is inspired by modern open-world crime games
// but copies nothing from any of them.
//
// Characters speak English out loud (the phone's own voices) with Swahili
// subtitles by default, exactly as Lupin asked in Stage 3.

export interface L { en: string; sw: string }
export interface Line4 {
  who: string; en: string; sw: string;
  pose?: string;          // speaker gesture
  act?: string;           // shared action: hug, kiss, handshake, walk, phone, sit, laugh, shove, gun, bag
  shot?: string;          // camera: wide, ots, close, two, low, orbit, dolly, profile
  dur?: number;
}
export interface ChoiceOpt {
  id: string; en: string; sw: string; hint?: string;
  flag?: string; love?: [string, number]; rep?: number; cash?: number; heat?: number;
  reply: Line4[];
}
export interface ChoiceLine {
  choice: { id: string; prompt: L; who: string; options: ChoiceOpt[] };
}
export type SceneLine = Line4 | ChoiceLine;
export interface Scene {
  title?: string; sub?: string;
  loc?: string;           // staging anchor (a LOCS key); defaults to the mission marker
  time?: number;          // set the clock for the scene
  cast: string[];         // who stands in the scene, player first is implicit
  mood?: "day" | "sunset" | "night" | "rain" | "storm";
  lines: SceneLine[];
}
export interface Step4 {
  k: string;              // scene | goto | getCar | pickup | fight | race | escape | rob | hold | chase | date | interact | do | lose
  loc?: string; r?: number;
  label?: L;
  scene?: Scene;
  timer?: number;         // seconds; running out fails the mission
  vehicle?: boolean;      // must arrive driving
  foot?: boolean;         // must arrive on foot
  carKind?: string;       // sports, bajaj, daladala, suv, sedan, pickup, boda
  carColor?: number;
  n?: number;             // enemies
  guns?: boolean;         // enemies carry guns
  gang?: string;          // kifaru | police | thugs
  waves?: number;
  boss?: boolean;
  race?: string; must?: number; bet?: number;
  seconds?: number; loot?: number; heat?: number; stars?: number;
  girl?: string; activity?: string;
  dest?: string;          // chase destination
  cp?: boolean;           // checkpoint: retry restarts here
  when?: string;          // only run if this flag is set
  unless?: string;        // skip if this flag is set
  // "do" effects
  cash?: number; rep?: number; weapon?: string; ammo?: number; armor?: number;
  join?: string; leave?: string; time?: number; weather?: string; flag?: string;
  love?: [string, number]; sms?: [string, string]; toast?: string; heal?: boolean;
  item?: string;
  turf?: string; defend?: boolean; heistId?: string; crew?: number;
  craft?: string;            // Stage 7: "boat" | "air" | "swim" — how you must arrive
}
export interface Mission4 {
  id: string; title: string; sub: string; giver: string; marker: string;
  letter: string; color: string; reward: number; rep: number;
  brief: L; steps: Step4[];
  unlocks?: string;
}

import { MISSIONS2 } from "./story5";
import { MISSIONS12 } from "./story12";
import { MISSIONS3, RACES6 } from "./story6";
import { MISSIONS4 } from "./story7";
import { MISSIONS5, RACES8 } from "./story8";
import { MISSIONS6 } from "./story9";

// ---------------- the cast ----------------
export interface CastMember {
  id: string; name: string; full: string; role: string; bio: string;
  female: boolean; top: number; bottom: number; skin: number; hair: number;
  kanga?: number; cap?: number; pitch: number; rate: number; color: string;
  home: string; phone: string;
}
export const CAST: Record<string, CastMember> = {
  baraka: {
    id: "baraka", name: "Baraka", full: "Baraka Mrema", role: "You",
    bio: "24, from Mwanza. Came to the city with one bag, a phone with a cracked screen, and a promise to his mother that he would not come home empty-handed.",
    female: false, top: 0x0e6e6e, bottom: 0x23272e, skin: 0x6b4226, hair: 0, pitch: 0.85, rate: 1.0,
    color: "#fcd116", home: "boulevard", phone: "—",
  },
  deo: {
    id: "deo", name: "Deo", full: "Deo 'Dullah' Kessy", role: "Best friend · bajaj driver",
    bio: "Your childhood friend from Mwanza, in the city three years ahead of you. Drives a green bajaj, knows every shortcut and every debt collector, and would fight a daladala for you.",
    female: false, top: 0xe8b13a, bottom: 0x2c3a52, skin: 0x4a2e1a, hair: 1, cap: 0x16a34a, pitch: 0.95, rate: 1.08,
    color: "#3ddc8e", home: "kariakoo", phone: "0712 445 901",
  },
  neema: {
    id: "neema", name: "Neema", full: "Neema Shayo", role: "Kitenge designer · the one",
    bio: "26, Kariakoo born and raised. She cuts kitenge at her aunt's stall by day and builds her own label, NEEMA, at night. She has a plan for her life — you were not in it, and then you were.",
    female: true, top: 0xc22e5c, bottom: 0x312e81, skin: 0x7a4e2c, hair: 5, kanga: 0, pitch: 1.22, rate: 1.0,
    color: "#ff7ab0", home: "neemaShop", phone: "0755 210 338",
  },
  omari: {
    id: "omari", name: "Omari", full: "Omari Mrema", role: "Cousin · Mwanza fisherman, company partner",
    bio: "31, Baraka's older cousin from Mwanza. The lake took his boat once and gave it back; the debts took longer. He arrived in Dar with a cold box, a plan for a legitimate cold-chain company, and a promise to pay every shilling in public.",
    female: false, top: 0x2e6fc2, bottom: 0x1c2a38, skin: 0x4a2e1a, hair: 0, pitch: 0.78, rate: 0.96,
    color: "#38b6d8", home: "fishMarket", phone: "0788 331 207",
  },
  mama: {
    id: "mama", name: "Mama Nia", full: "Mama Nia", role: "Mentor · mama lishe",
    bio: "58, has fed Kariakoo for thirty years from the same stall. Nobody in the market makes a big decision without eating her pilau first. She adopted you on your first day and has not stopped feeding you since.",
    female: true, top: 0x0e7c86, bottom: 0x14532d, skin: 0x5c3a20, hair: 2, kanga: 4, pitch: 1.05, rate: 0.94,
    color: "#ffb35e", home: "mamaLishe", phone: "0688 104 220",
  },
  kifaru: {
    id: "kifaru", name: "Kifaru", full: "Godfrey 'Kifaru' Mushi", role: "The rhino",
    bio: "Owns half the daladala on the Kariakoo routes, three betting shops, and a redevelopment company with a clean logo. He wants the market land for a mall, and he does not ask twice.",
    female: false, top: 0x1c1e22, bottom: 0x14161a, skin: 0x3d2716, hair: 0, pitch: 0.62, rate: 0.92,
    color: "#ff5040", home: "posta", phone: "Unknown",
  },
  tembo: {
    id: "tembo", name: "Tembo", full: "Tembo", role: "Kifaru's right hand",
    bio: "Kifaru's enforcer. Ex-boxer, quiet, patient, and the reason traders pay on Fridays.",
    female: false, top: 0x4a4238, bottom: 0x23272e, skin: 0x4a2e1a, hair: 0, pitch: 0.7, rate: 0.95,
    color: "#ff8a5e", home: "port", phone: "Unknown",
  },
  salu: {
    id: "salu", name: "Salu", full: "Salim 'Salu wa Ujanja'", role: "Fixer · comic relief",
    bio: "Sells everything: phones, tyres, wedding suits, information, and once, famously, a daladala he did not own. If Salu says a job is easy money, bring a helmet.",
    female: false, top: 0xc2202e, bottom: 0xf0ece2, skin: 0x6b4226, hair: 6, pitch: 1.05, rate: 1.14,
    color: "#38b6d8", home: "saluYard", phone: "0784 999 001",
  },
  lema: {
    id: "lema", name: "Insp. Lema", full: "Inspector Grace Lema", role: "Polisi · complicated",
    bio: "Grew up two streets from the market and now polices it. She knows Kifaru is dirty and cannot prove it. She is watching you, and she has not decided yet whether you are the problem or the evidence.",
    female: true, top: 0xb3a06e, bottom: 0x2e3a2a, skin: 0x5c3a20, hair: 4, pitch: 1.08, rate: 0.98,
    color: "#8ab4ff", home: "station", phone: "0713 000 112",
  },
  zawadi: {
    id: "zawadi", name: "Zawadi", full: "Zawadi 'Zee' Mhando", role: "Street racer",
    bio: "27, mechanic by day, undefeated on the boulevard by night. Her Simba GT has a name, a fan club and a waiting list of men who lost to her.",
    female: true, top: 0x23272e, bottom: 0xc2202e, skin: 0x6b4226, hair: 4, pitch: 1.15, rate: 1.06,
    color: "#ff5040", home: "raceBoulevard", phone: "0767 330 415",
  },
  amina: {
    id: "amina", name: "Amina", full: "Amina Said", role: "Benki ya Bongo",
    bio: "25, teller at Benki ya Bongo, studying finance at night. She remembers every customer, every deposit, and exactly which ones were lying.",
    female: true, top: 0xf0ece2, bottom: 0x1d3a6e, skin: 0x8a5c34, hair: 3, pitch: 1.28, rate: 0.97,
    color: "#7be4c8", home: "bank", phone: "0744 612 780",
  },
  raha: {
    id: "raha", name: "DJ Raha", full: "Raha Kimaro", role: "DJ · Bar ya Pwani",
    bio: "23, the coast's favourite DJ. Bongo flava, singeli, amapiano — she reads a crowd the way sailors read weather. Her Friday set is a civic event.",
    female: true, top: 0xe8b13a, bottom: 0x23272e, skin: 0x5c3a20, hair: 5, pitch: 1.32, rate: 1.1,
    color: "#c99aff", home: "bar", phone: "0719 808 808",
  },

  pili: {
    id: "pili", name: "Pili", full: "Pili wa Bandari", role: "Bandari Crew · mkuu wa gati",
    bio: "31, dock foreman's daughter who now decides which containers move at night and which ones get lost. She does not shout. The cranes listen anyway.",
    female: true, top: 0x0e7c86, bottom: 0x1c2128, skin: 0x4a2e1a, hair: 4, cap: 0xe86a1e, pitch: 1.1, rate: 0.97,
    color: "#2ee6c8", home: "port", phone: "0753 440 118",
  },
  richi: {
    id: "richi", name: "Richi", full: "Richard 'Richi' Mtui", role: "Wafalme wa Posta",
    bio: "29, downtown money: betting slips, rooftop parties, a gold chain with its own security. He thinks Kariakoo is a car park that has not been paved yet.",
    female: false, top: 0x3b2a6e, bottom: 0xf0ece2, skin: 0x6b4226, hair: 6, pitch: 0.92, rate: 1.05,
    color: "#c99aff", home: "posta", phone: "0788 777 001",
  },
  komba: {
    id: "komba", name: "Mzee Komba", full: "Mzee Komba", role: "Soko la giza · the night dealer",
    bio: "67, ex-army storeman. He sells what Salu is too cheerful to stock: long rifles, grenades, plates that do not exist. Cash only, after dark, no names.",
    female: false, top: 0x2e3a2a, bottom: 0x23272e, skin: 0x3d2716, hair: 2, pitch: 0.66, rate: 0.88,
    color: "#9ab86a", home: "warehouse", phone: "Hakuna simu",
  },
  kweka: {
    id: "kweka", name: "Sajini Kweka", full: "Sergeant Kweka", role: "Polisi · mfanyabiashara",
    bio: "44, twenty years in uniform and a side business in forgotten files. Inspector Lema wants him gone; he wants a house in Mbezi. Baraka is useful to both of them.",
    female: false, top: 0xb3a06e, bottom: 0x2e3a2a, skin: 0x5c3a20, hair: 0, pitch: 0.78, rate: 0.96,
    color: "#e8c86a", home: "station", phone: "0714 222 909",
  },
  juma: {
    id: "juma", name: "Mzee Juma", full: "Mzee Juma wa Bahari", role: "Wavuvi · mkuu wa gati",
    bio: "71, has fished these waters since the dhows outnumbered the daladala. He chairs the Bongoyo cooperative, reads weather like Mama Nia reads people, and has decided Baraka is worth teaching.",
    female: false, top: 0x14586e, bottom: 0x4a4238, skin: 0x3d2716, hair: 2, cap: 0xe3cf9f, pitch: 0.68, rate: 0.9,
    color: "#2ee6c8", home: "fishMarket", phone: "0688 700 314",
  },
  zuhura: {
    id: "zuhura", name: "Kapteni Zuhura", full: "Captain Zuhura Ali", role: "Rubani · the airstrip",
    bio: "38, ex-airline, now runs the Kigamboni strip, the rescue helicopter and the only flying school that matters. She rebuilt the Pwani Cub herself and gives verdicts, not lessons.",
    female: true, top: 0x1d3a6e, bottom: 0x23272e, skin: 0x5c3a20, hair: 4, cap: 0x1d3a6e, pitch: 1.02, rate: 0.97,
    color: "#8ab4ff", home: "airstrip", phone: "0755 900 747",
  },
  sifa: {
    id: "sifa", name: "Ranger Sifa", full: "Sifa Mwakalinga", role: "Mlinzi · Mikumi",
    bio: "31, senior ranger at Mikumi. Knows every giraffe by her spots and every snare line by smell. The animals have the road, the camera is your only weapon, and she enforces both.",
    female: true, top: 0x5c6b3a, bottom: 0x4a4238, skin: 0x4a2e1a, hair: 4, cap: 0x5c6b3a, pitch: 1.0, rate: 0.96,
    color: "#e8b13a", home: "rangerPost", phone: "0712 800 881",
  },
  mrema: {
    id: "mrema", name: "Mama Mrema", full: "Grace Mrema", role: "Mama · Mwanza",
    bio: "56, Baraka's mother, fishwife of Mwaloni and the reason the whole road exists. She kept his room, his plate and her opinion of men who buy roads, all ready for his return.",
    female: true, top: 0x14586e, bottom: 0xc22e5c, skin: 0x5c3a20, hair: 5, kanga: 3, pitch: 1.08, rate: 0.94,
    color: "#38b6d8", home: "mremaHome", phone: "0754 800 380",
  },
  elia: {
    id: "elia", name: "Elia", full: "Elia Mollel", role: "Kahawa na safari · Arusha",
    bio: "29, Meru coffee grower and safari fixer. Halfway to everywhere is his business model, and he says the beans can smell a careless driver.",
    female: false, top: 0x7a2e1e, bottom: 0x23272e, skin: 0x6b4226, hair: 0, pitch: 0.9, rate: 1.04,
    color: "#7be4c8", home: "clockTower", phone: "0688 800 580",
  },
  tumaini: {
    id: "tumaini", name: "Tumaini", full: "Tumaini Mnyawami", role: "Mvinyo · Dodoma",
    bio: "44, Dodoma vineyard keeper. Red earth, big sky, and the only argument Parliament ever agrees on, bottled by her family for three generations.",
    female: true, top: 0x5c1d3a, bottom: 0x2c3a52, skin: 0x4a2e1a, hair: 3, kanga: 5, pitch: 1.04, rate: 0.98,
    color: "#f0c75e", home: "vineyard", phone: "0715 800 140",
  },
};
export const GIRLS = ["neema", "zawadi", "amina", "raha"] as const;
export const GIRL_INFO: Record<string, {
  loves: string; gift: string[]; meet: string; emoji: string;
  flirt: L[]; dateGood: L[]; dateBad: L[]; jealous: L; neglect: L; call: L[];
}> = {
  neema: {
    loves: "Kitenge, pilau ya Ijumaa, sunsets at the seawall, honest men",
    gift: ["kitenge_f", "kanga", "chokoleti", "matunda", "mkoba"], meet: "neemaShop", emoji: "🧵",
    flirt: [
      { en: "You came all this way just to look at fabric? Or at me?", sw: "Umepita njia yote hii kuangalia vitenge? Au kuniangalia mimi?" },
      { en: "Hold this kitenge up. Yes. That colour was made for you, Baraka.", sw: "Shika kitenge hiki. Ndiyo. Rangi hiyo imetengenezwa kwa ajili yako, Baraka." },
      { en: "My aunt says you eat at Mama Nia's and stare at my stall. She counts, you know.", sw: "Shangazi yangu anasema unakula kwa Mama Nia na unaitazama duka langu. Anahesabu, ujue." },
    ],
    dateGood: [
      { en: "This is what I wanted. Not money. Just you, present.", sw: "Hiki ndicho nilichotaka. Si pesa. Wewe tu, ukiwepo." },
      { en: "When my label has its own shop, your name goes on the first chair.", sw: "Lebo yangu ikipata duka lake, jina lako litawekwa kwenye kiti cha kwanza." },
    ],
    dateBad: [{ en: "You keep checking your phone, Baraka. Who is more important than this?", sw: "Unaendelea kuangalia simu, Baraka. Nani ni muhimu zaidi ya hii?" }],
    jealous: { en: "Kariakoo talks, Baraka. A racer? A DJ? Decide who you are building with.", sw: "Kariakoo inazungumza, Baraka. Mbio za magari? DJ? Amua unajenga na nani." },
    neglect: { en: "Three days, no call. I am not a stall you visit when you are hungry.", sw: "Siku tatu, hakuna simu. Mimi si duka unalotembelea ukiwa na njaa." },
    call: [
      { en: "Baraka? I just finished the blue dress. Come and see it before anyone else.", sw: "Baraka? Nimemaliza gauni la bluu. Njoo ulione kabla ya mtu yeyote." },
      { en: "I miss your face. That is the whole message. Come to Kariakoo.", sw: "Nimekumbuka uso wako. Huo ndio ujumbe wote. Njoo Kariakoo." },
    ],
  },
  zawadi: {
    loves: "Petrol, night races, nyama choma, people who do not brake early",
    gift: ["spana", "earphones", "miwani", "energy", "chokoleti"], meet: "raceBoulevard", emoji: "🏁",
    flirt: [
      { en: "You drive like you are angry at the road. I like that.", sw: "Unaendesha kama umeikasirikia barabara. Napenda hivyo." },
      { en: "Beat me once and I will buy you choma. Lose, and you wash my car.", sw: "Nishinde mara moja nitakununulia choma. Ukishindwa, utaosha gari langu." },
      { en: "My GT does not like most men. She did not stall for you. Interesting.", sw: "GT yangu haiwapendi wanaume wengi. Haikuzima kwa ajili yako. Inashangaza." },
    ],
    dateGood: [
      { en: "Okay. You can keep up. That is rarer than you think.", sw: "Sawa. Unaweza kunifikia. Hilo ni adimu kuliko unavyofikiria." },
      { en: "Next time we take the bridge at sunrise. Just us and the engines.", sw: "Wakati ujao tutachukua daraja jua likichomoza. Sisi tu na injini." },
    ],
    dateBad: [{ en: "You drive like a daladala with a full load. Pole pole, bwana.", sw: "Unaendesha kama daladala iliyojaa. Pole pole, bwana." }],
    jealous: { en: "Heard about your kitenge girl. I do not share a podium, Baraka.", sw: "Nimesikia kuhusu msichana wako wa vitenge. Sigawanyi jukwaa, Baraka." },
    neglect: { en: "No call, no race. I raced Tembo's cousin instead. He cried.", sw: "Hakuna simu, hakuna mbio. Nilishindana na binamu wa Tembo badala yake. Alilia." },
    call: [
      { en: "Boulevard. Tonight. Bring money for the bet and a better excuse than last time.", sw: "Boulevard. Usiku huu. Lete pesa za dau na udhuru bora kuliko mara iliyopita." },
      { en: "I tuned the GT. She is faster and so am I. Come and lose beautifully.", sw: "Nimeitengeneza GT. Ni ya haraka zaidi na mimi pia. Njoo ushindwe kwa uzuri." },
    ],
  },
  amina: {
    loves: "Kahawa ya Kilimanjaro, books, quiet gardens, men with savings accounts",
    gift: ["kahawa_bean", "chokoleti", "kanga", "asali", "biskuti"], meet: "bank", emoji: "🏦",
    flirt: [
      { en: "You deposit small, often, and always look proud. That is attractive, actually.", sw: "Unaweka kidogo, mara nyingi, na daima unaonekana mwenye fahari. Hilo linavutia, kwa kweli." },
      { en: "Most men ask for my number. You asked about interest rates. I noticed.", sw: "Wanaume wengi huomba namba yangu. Wewe uliuliza kuhusu riba. Niliona." },
      { en: "I finish at four. The garden square is quiet then. Just information.", sw: "Namaliza saa kumi. Bustani ni tulivu wakati huo. Ni taarifa tu." },
    ],
    dateGood: [
      { en: "You listen properly. Do you know how rare that is in this city?", sw: "Unasikiliza ipasavyo. Unajua jinsi hilo lilivyo adimu mjini hapa?" },
      { en: "One day I will run my own branch. You are the first person I have told.", sw: "Siku moja nitaendesha tawi langu. Wewe ni mtu wa kwanza niliyemwambia." },
    ],
    dateBad: [{ en: "This is not a date, Baraka. This is you hiding from somebody.", sw: "Hii si miadi, Baraka. Hii ni wewe unajificha kutoka kwa mtu." }],
    jealous: { en: "I work in a bank. I see everything, including who you buy gifts for.", sw: "Nafanya kazi benki. Naona kila kitu, pamoja na unamnunulia nani zawadi." },
    neglect: { en: "Your account is active. You are not. Should I be worried?", sw: "Akaunti yako inafanya kazi. Wewe hufanyi. Niwe na wasiwasi?" },
    call: [
      { en: "Coffee? Real coffee, not that petrol Salu sells. I finish at four.", sw: "Kahawa? Kahawa ya kweli, si ile petroli Salu anayouza. Namaliza saa kumi." },
      { en: "I passed my finance exam. You are buying me pilau and I am allowing it.", sw: "Nimefaulu mtihani wangu wa fedha. Utanununulia pilau na ninakuruhusu." },
    ],
  },
  raha: {
    loves: "Singeli at 2am, dafu, dancing, men who can keep a beat",
    gift: ["earphones", "miwani", "chokoleti", "energy", "saa"], meet: "bar", emoji: "🎧",
    flirt: [
      { en: "You requested three songs and watched me for all three. Subtle, bwana.", sw: "Uliomba nyimbo tatu na ukanitazama zote tatu. Umakini, bwana." },
      { en: "Dance with me once and I will know everything about you.", sw: "Cheza nami mara moja na nitajua kila kitu kukuhusu." },
      { en: "My Friday set needs a hype man. You have the voice. And the shoulders.", sw: "Seti yangu ya Ijumaa inahitaji mtangazaji. Una sauti. Na mabega." },
    ],
    dateGood: [
      { en: "You can dance! Okay, Baraka Mrema, you may stay in my life.", sw: "Unaweza kucheza! Sawa, Baraka Mrema, unaweza kubaki maishani mwangu." },
      { en: "I made a playlist with your name on it. Do not make me delete it.", sw: "Nimetengeneza orodha ya nyimbo yenye jina lako. Usinifanye niifute." },
    ],
    dateBad: [{ en: "You stood like a traffic light all night. Red, red, red.", sw: "Ulisimama kama taa ya barabarani usiku wote. Nyekundu, nyekundu, nyekundu." }],
    jealous: { en: "The whole bar saw you with her. I play requests, Baraka, I do not share them.", sw: "Baa nzima ilikuona naye. Napiga maombi, Baraka, sigawanyi." },
    neglect: { en: "Two Fridays without you. The crowd asked. I lied for you. Once.", sw: "Ijumaa mbili bila wewe. Umati uliuliza. Nilikudanganyia. Mara moja." },
    call: [
      { en: "Tonight I am testing new singeli. Come and be my first victim.", sw: "Usiku huu najaribu singeli mpya. Njoo uwe muhanga wangu wa kwanza." },
      { en: "Beach, dafu, my speaker, your terrible dancing. Yes or yes?", sw: "Pwani, dafu, spika yangu, kucheza kwako kubaya. Ndiyo au ndiyo?" },
    ],
  },
};

// ---------------- weapons ----------------
export interface Weapon4 {
  id: string; name: string; sw: string; icon: string; price: number; ammoPrice: number;
  mag: number; dmg: number; rate: number; spread: number; range: number; auto: boolean;
  pellets: number; reload: number; note: string;
  kind?: "gun" | "melee" | "thrown"; black?: boolean; ammo?: string;
}
export const WEAPONS: Weapon4[] = [
  { id: "fists", name: "Mikono", sw: "Mikono mitupu", icon: "👊", price: 0, ammoPrice: 0, mag: 0, dmg: 0, rate: 0.4, spread: 0, range: 2.4, auto: false, pellets: 1, reload: 0, note: "Punch, punch, kick. The Kariakoo original." },
  { id: "pistol", name: "Bastola", sw: "Bastola ya 9mm", icon: "🔫", price: 650000, ammoPrice: 25000, mag: 15, dmg: 26, rate: 0.22, spread: 0.012, range: 55, auto: false, pellets: 1, reload: 1.1, ammo: "9mm", note: "Clean, quiet-ish, fits a jacket. Salu's best seller." },
  { id: "smg", name: "SMG", sw: "Bunduki ndogo ya haraka", icon: "💨", price: 1400000, ammoPrice: 45000, mag: 32, dmg: 17, rate: 0.075, spread: 0.035, range: 46, auto: true, pellets: 1, reload: 1.5, ammo: "9mm", note: "Sprays like a Kariakoo hose. Hold the trigger and pray." },
  { id: "rifle", name: "Rifeli", sw: "Rifeli ya kijeshi", icon: "🎯", price: 2400000, ammoPrice: 70000, mag: 30, dmg: 34, rate: 0.11, spread: 0.014, range: 85, auto: true, pellets: 1, reload: 1.8, ammo: "7.62mm", note: "Serious metal. The port guards pretend not to see it." },
  { id: "shotgun", name: "Shotigani", sw: "Shotigani ya pampu", icon: "💥", price: 1100000, ammoPrice: 40000, mag: 6, dmg: 13, rate: 0.85, spread: 0.07, range: 26, auto: false, pellets: 7, reload: 2.2, ammo: "12 gauge", note: "Seven arguments at once. Doors, crowds, bad decisions." },
  { id: "sniper", name: "Snaipa", sw: "Rifeli ndefu yenye darubini", icon: "🔭", price: 4500000, ammoPrice: 160000, mag: 5, dmg: 150, rate: 1.35, spread: 0.0012, range: 170, auto: false, pellets: 1, reload: 2.4, black: true, ammo: ".338", note: "One breath, one answer, three streets away. Tap LENGA once and the scope stays open." },
  { id: "revolver", name: "Tembo .357", sw: "Revolva nzito", icon: "🐘", price: 980000, ammoPrice: 55000, mag: 6, dmg: 62, rate: 0.55, spread: 0.006, range: 70, auto: false, pellets: 1, reload: 2.0, ammo: ".357 Magnum", note: "Six chambers, no arguments. Slow, loud, and it ends chases through engine blocks." },
  { id: "carbine", name: "Kabini Kimya", sw: "Kabini yenye kimya", icon: "🤫", price: 3100000, ammoPrice: 80000, mag: 25, dmg: 27, rate: 0.13, spread: 0.008, range: 78, auto: true, pellets: 1, reload: 1.6, black: true, ammo: "5.56mm subsonic", note: "Suppressed and accurate. The street hears a cough, it draws far less attention." },
  { id: "lmg", name: "Mvua ya Risasi", sw: "Bunduki nzito ya mkanda", icon: "🌧️", price: 5200000, ammoPrice: 180000, mag: 100, dmg: 30, rate: 0.09, spread: 0.045, range: 80, auto: true, pellets: 1, reload: 3.6, black: true, ammo: "7.62mm belt", note: "A hundred rounds of weather. You will not reload in a hurry, so don't start what you can't finish." },
  { id: "grenade", name: "Guruneti", sw: "Guruneti za mkono", icon: "💣", price: 350000, ammoPrice: 140000, mag: 8, dmg: 125, rate: 0.95, spread: 0, range: 34, auto: false, pellets: 1, reload: 0.6, kind: "thrown", black: true, note: "Lobbed, not aimed. Cars, roadblocks and bad corners stop being problems." },
  { id: "panga", name: "Panga", sw: "Panga la Kariakoo", icon: "🗡️", price: 80000, ammoPrice: 0, mag: 0, dmg: 34, rate: 0.42, spread: 0, range: 2.9, auto: false, pellets: 1, reload: 0, kind: "melee", note: "The market's oldest argument. Fast, quiet, and nobody phones polisi about a whoosh." },
  { id: "rungu", name: "Rungu", sw: "Rungu la mlinzi", icon: "🏏", price: 45000, ammoPrice: 0, mag: 0, dmg: 24, rate: 0.38, spread: 0, range: 2.7, auto: false, pellets: 1, reload: 0, kind: "melee", note: "A guard's club. People sit down and reconsider their evening." },
];
export const weaponById = (id: string): Weapon4 => WEAPONS.find((w) => w.id === id) ?? WEAPONS[0] as Weapon4;

// ---------------- races ----------------
// Checkpoints sit on real roads; the engine builds the route from them.
export interface Race4 {
  id: string; name: string; sw: string; start: string; laps: number;
  points: [number, number][]; rivals: number; skill: number; prize: number;
  entry: number; need?: string; carKind: string; night?: boolean; blurb: string;
}
const RACES4: Race4[] = [
  {
    id: "boulevard", name: "Boulevard Sprint", sw: "Mbio za Pwani", start: "raceBoulevard", laps: 1,
    points: [[107, 60], [107, 120], [107, 60], [107, 0], [107, -60], [60, -60], [60, 0], [107, 0]],
    rivals: 3, skill: 0.82, prize: 250000, entry: 20000, carKind: "sports",
    blurb: "Zawadi's home track: the whole coast, the bridge turn, and back. She has never lost it. Yet.",
  },
  {
    id: "kariakoo", name: "Kariakoo Circuit", sw: "Mzunguko wa Kariakoo", start: "kariakoo", laps: 2,
    points: [[60, 0], [60, 60], [0, 60], [0, 0]],
    rivals: 4, skill: 0.86, prize: 400000, entry: 30000, carKind: "hatch",
    blurb: "Two laps around the market while the traders bet on the corners. Bajaj are not obstacles, they are weather.",
  },
  {
    id: "bridge", name: "Lighthouse Run", sw: "Mbio za Taa", start: "bridge", laps: 1,
    points: [[150, -60], [200, -60], [205, -38], [200, -60], [150, -60], [107, -60], [107, -120], [60, -120], [60, -60], [107, -60]],
    rivals: 4, skill: 0.9, prize: 650000, entry: 50000, carKind: "sports", need: "boulevard",
    blurb: "Over the ocean bridge, around the lighthouse, and home before the polisi finish their chai.",
  },
  {
    id: "posta", name: "Posta Grand Prix", sw: "Grand Prix ya Posta", start: "posta", laps: 2,
    points: [[-60, -120], [-60, -60], [-120, -60], [-120, -120]],
    rivals: 5, skill: 0.93, prize: 900000, entry: 75000, carKind: "sports", need: "kariakoo", night: true,
    blurb: "Downtown towers, empty night streets, and Kifaru's own driver in a car that costs more than the market.",
  },
  {
    id: "boda", name: "Boda Boda Madness", sw: "Wazimu wa Boda", start: "bodaStendi", laps: 1,
    points: [[60, 60], [60, 120], [0, 120], [-60, 120], [-60, 60], [0, 60], [0, 0], [60, 0], [60, 60]],
    rivals: 5, skill: 0.88, prize: 350000, entry: 15000, carKind: "boda",
    blurb: "Six boda boda, one helmet between you, and the whole residential district as a racetrack.",
  },
  {
    id: "daladala", name: "Daladala Derby", sw: "Derby ya Daladala", start: "daladalaStendi", laps: 1,
    points: [[0, 60], [0, 120], [60, 120], [107, 120], [107, 60], [107, 0], [60, 0], [0, 0]],
    rivals: 3, skill: 0.84, prize: 300000, entry: 10000, carKind: "daladala", need: "boda",
    blurb: "Racing buses. Yes, really. The conductors hang out of the doors and shout the stops at 90 km/h.",
  },
];

export const RACES: Race4[] = [...RACES4, ...RACES6, ...RACES8];

// ---------------- Chapter 1 ----------------
const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });

const CHAPTER1: Mission4[] = [
  {
    id: "karibu", title: "Karibu Bongo City", sub: "Chapter 1 · 1 of 10", giver: "deo", marker: "busStop",
    letter: "D", color: "#3ddc8e", reward: 60000, rep: 4,
    brief: { en: "Deo is waiting at the boulevard bus stop. Your whole life is in one bag.", sw: "Deo anakusubiri kituoni pwani. Maisha yako yote yako kwenye mkoba mmoja." },
    steps: [
      { k: "scene", scene: {
        title: "KARIBU BONGO CITY", sub: "Chapter 1 — Mgeni Mjini", cast: ["deo"], mood: "day",
        lines: [
          ln("deo", "BARAKA! Eeeh, mwana wa Mwanza! Look at you — the bus spat you out and the city is already scared.", "BARAKA! Eeeh, mwana wa Mwanza! Tazama — basi limekutema na mji tayari unaogopa.", { act: "walkin", shot: "wide", pose: "wave" }),
          ln("baraka", "Deo. Three years and you still dress like a traffic light.", "Deo. Miaka mitatu na bado unavaa kama taa ya barabarani.", { shot: "ots", pose: "talk" }),
          ln("deo", "This shirt has seen money, brother. Come here. Come here!", "Shati hili limeona pesa, ndugu. Njoo hapa. Njoo hapa!", { act: "hug", shot: "two" }),
          ln("deo", "So. One bag. How much did Mwanza let you leave with?", "Basi. Mkoba mmoja. Mwanza ilikuruhusu uondoke na kiasi gani?", { pose: "talk" }),
          ln("baraka", "Enough for a week. If I do not eat like you.", "Ya kutosha wiki moja. Kama sili kama wewe.", { pose: "shrug" }),
          ln("deo", "A week is plenty. This city feeds anybody who is willing to move. First rule: Mama Nia. Nobody starts in Kariakoo without her pilau and her permission.", "Wiki inatosha kabisa. Mji huu unalisha yeyote aliye tayari kusonga. Kanuni ya kwanza: Mama Nia. Hakuna anayeanza Kariakoo bila pilau yake na ruhusa yake.", { pose: "point", shot: "close" }),
          { choice: { id: "arrival", who: "deo", prompt: { en: "What did you come here to become, Baraka?", sw: "Umekuja hapa kuwa nani, Baraka?" }, options: [
            { id: "rich", en: "\"Rich. Whatever it takes.\"", sw: "\"Tajiri. Kwa gharama yoyote.\"", flag: "wantsRich", rep: 2, reply: [
              ln("deo", "Whatever it takes. Ooh. The city heard that, brother. The city always collects.", "Kwa gharama yoyote. Ooh. Mji umesikia hilo, ndugu. Mji daima unakusanya.", { pose: "laugh" })] },
            { id: "home", en: "\"Someone my mother can point at.\"", sw: "\"Mtu ambaye mama yangu anaweza kumwonyesha.\"", flag: "wantsHome", rep: 2, reply: [
              ln("deo", "Then we do it properly. Mostly properly. Kariakoo properly.", "Basi tutafanya ipasavyo. Mara nyingi ipasavyo. Kariakoo ipasavyo.", { pose: "talk" })] },
          ] } },
          ln("deo", "You drive. My bajaj, your education. Kariakoo — follow the yellow line on your phone, and do not hit anything with a logo.", "Wewe unaendesha. Bajaj yangu, elimu yako. Kariakoo — fuata mstari wa njano kwenye simu, na usigonge chochote chenye nembo.", { pose: "point", shot: "dolly" }),
        ] } },
      { k: "getCar", loc: "busStop", carKind: "bajaj", carColor: 0x1e9e50, label: { en: "Get in Deo's bajaj", sw: "Ingia bajaj ya Deo" }, cp: true },
      { k: "do", join: "deo" },
      { k: "goto", loc: "kariakoo", vehicle: true, r: 7, label: { en: "Drive to Kariakoo market", sw: "Endesha kwenda soko la Kariakoo" } },
      { k: "goto", loc: "mamaLishe", foot: true, r: 4, label: { en: "Meet Mama Nia at her stall", sw: "Kutana na Mama Nia dukani kwake" }, cp: true },
      { k: "scene", scene: {
        cast: ["mama", "deo"], loc: "mamaLishe",
        lines: [
          ln("mama", "Deo Kessy. You owe me for two pilau and you bring me a stranger instead of money?", "Deo Kessy. Unanidai pilau mbili na unaniletea mgeni badala ya pesa?", { pose: "angry", shot: "ots" }),
          ln("deo", "Mama, this is Baraka. My brother from Mwanza. He has hands, he has a licence—", "Mama, huyu ni Baraka. Ndugu yangu kutoka Mwanza. Ana mikono, ana leseni—", { pose: "talk" }),
          ln("mama", "He has hungry eyes. Sit, mtoto. In this market we feed people before we judge them.", "Ana macho ya njaa. Kaa, mtoto. Sokoni hapa tunawalisha watu kabla ya kuwahukumu.", { act: "sit", shot: "two" }),
          ln("baraka", "Shikamoo, Mama. I can pay for the plate.", "Shikamoo, Mama. Ninaweza kulipia sahani.", { pose: "greet" }),
          ln("mama", "You can pay me in deliveries. Three regulars, food still hot, and my name stays good. That is the rent for belonging here.", "Unaweza kunilipa kwa kusafirisha. Wateja watatu wa kawaida, chakula bado moto, na jina langu libaki zuri. Hiyo ndiyo kodi ya kuwa wa hapa.", { pose: "point", shot: "close" }),
          ln("deo", "See? Adopted in one plate. It took me a month and a stomach ache.", "Unaona? Umechukuliwa kwa sahani moja. Mimi ilinichukua mwezi na maumivu ya tumbo.", { pose: "laugh" }),
        ] } },
      { k: "do", leave: "deo", heal: true, sms: ["deo", "Uko ndani, ndugu. Mama amekukubali — sasa wewe ni wa Kariakoo. Usiniangushe 😭"] },
      { k: "pickup", loc: "mamaLishe", label: { en: "Collect the pilau orders", sw: "Chukua oda za pilau" }, cp: true },
      { k: "goto", loc: "garden", r: 6, timer: 150, label: { en: "Deliver to the garden square — still hot", sw: "Peleka bustanini — bado moto" } },
      { k: "goto", loc: "bank", r: 7, timer: 150, label: { en: "Deliver to Benki ya Bongo", sw: "Peleka Benki ya Bongo" } },
      { k: "goto", loc: "posta", r: 7, timer: 170, label: { en: "Last plate: the Posta offices", sw: "Sahani ya mwisho: ofisi za Posta" } },
      { k: "goto", loc: "mamaLishe", foot: true, r: 4.5, label: { en: "Back to Mama Nia", sw: "Rudi kwa Mama Nia" }, cp: true },
      { k: "scene", scene: {
        cast: ["mama"], loc: "mamaLishe", mood: "sunset",
        lines: [
          ln("mama", "Hot plates, no complaints, and the bank girl asked your name. Not bad for a mgeni.", "Sahani moto, hakuna malalamiko, na msichana wa benki aliuliza jina lako. Si vibaya kwa mgeni.", { pose: "talk", shot: "two" }),
          ln("baraka", "The bank girl asked my name?", "Msichana wa benki aliuliza jina langu?", { pose: "talk" }),
          ln("mama", "Amina asks everybody's name. Do not build a wedding. Here — your share, and a room above the stall until you find your feet.", "Amina anauliza jina la kila mtu. Usijenge harusi. Chukua — sehemu yako, na chumba juu ya duka mpaka usimame.", { pose: "pay", shot: "close" }),
          ln("baraka", "Mama... I will not forget this.", "Mama... Sitasahau hili.", { pose: "greet" }),
          ln("mama", "Good. Kariakoo remembers everything, mtoto. Make sure it remembers you well.", "Vizuri. Kariakoo inakumbuka kila kitu, mtoto. Hakikisha inakukumbuka vizuri.", { shot: "dolly" }),
        ] } },
    ],
    unlocks: "Delivery jobs, taxi fares and the phone are open. Mama Nia has work whenever you need it.",
  },
  {
    id: "neema", title: "Kitenge na Moyo", sub: "Chapter 1 · 2 of 10", giver: "mama", marker: "mamaLishe",
    letter: "M", color: "#ffb35e", reward: 80000, rep: 5,
    brief: { en: "Mama Nia needs a bale of kitenge carried across the market. Simple job. Nothing in Kariakoo is simple.", sw: "Mama Nia anahitaji mzigo wa vitenge ubebwe sokoni. Kazi rahisi. Hakuna kilicho rahisi Kariakoo." },
    steps: [
      { k: "scene", scene: {
        title: "KITENGE NA MOYO", sub: "Cloth and heart", cast: ["mama"], loc: "mamaLishe",
        lines: [
          ln("mama", "Baraka. My friend's niece has a bale of kitenge at the cloth stalls and no one to carry it. You have shoulders. Go.", "Baraka. Mpwa wa rafiki yangu ana mzigo wa vitenge kwenye maduka ya nguo na hana wa kuubeba. Una mabega. Nenda.", { pose: "point" }),
          ln("baraka", "That is the whole job? Carry cloth?", "Hiyo ndiyo kazi yote? Kubeba nguo?", { pose: "shrug" }),
          ln("mama", "That is what I am telling you. What the market adds is between you and the market.", "Hicho ndicho ninachokwambia. Kinachoongezwa na soko ni kati yako na soko.", { pose: "laugh", shot: "close" }),
        ] } },
      { k: "goto", loc: "neemaShop", foot: true, r: 4, label: { en: "Find the kitenge stall", sw: "Tafuta duka la vitenge" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "neemaShop",
        lines: [
          ln("neema", "If you are here to bargain, the price is the price. If you are here to stare, that is also not free.", "Kama umekuja kubembeleza, bei ni bei. Kama umekuja kutazama, hilo pia si bure.", { pose: "sell", shot: "ots" }),
          ln("baraka", "Mama Nia sent me. For the bale. I am the shoulders.", "Mama Nia amenituma. Kwa mzigo. Mimi ndiye mabega.", { pose: "greet" }),
          ln("neema", "Hm. She described you well. Neema Shayo. This stall is my aunt's — the label on those dresses is mine.", "Hm. Alikuelezea vizuri. Neema Shayo. Duka hili ni la shangazi yangu — lebo kwenye gauni hizo ni yangu.", { act: "handshake", shot: "two" }),
          ln("baraka", "NEEMA. You named it after yourself?", "NEEMA. Umeipa jina lako mwenyewe?", { pose: "talk" }),
          ln("neema", "Who else was going to? One day this label has a shop on the boulevard, and Kariakoo girls will not have to beg a mall for a corner.", "Nani mwingine angefanya? Siku moja lebo hii itakuwa na duka pwani, na wasichana wa Kariakoo hawatahitaji kuomba kona kwenye mall.", { pose: "point", shot: "close" }),
          { choice: { id: "neema1", who: "neema", prompt: { en: "She is watching how you answer.", sw: "Anaangalia unavyojibu." }, options: [
            { id: "believe", en: "\"Then I am carrying cloth for a future landlord.\"", sw: "\"Basi ninabeba nguo kwa mwenye nyumba wa baadaye.\"", flag: "neemaBelieved", love: ["neema", 8], reply: [
              ln("neema", "Careful, Baraka. Men who believe me become a habit.", "Tahadhari, Baraka. Wanaume wanaoniamini huwa tabia.", { pose: "laugh", shot: "close" })] },
            { id: "joke", en: "\"Boulevard rent? You will need a richer porter.\"", sw: "\"Kodi ya pwani? Utahitaji mbebaji tajiri zaidi.\"", love: ["neema", 3], reply: [
              ln("neema", "I will make my own money, asante. You just carry.", "Nitatengeneza pesa yangu mwenyewe, asante. Wewe beba tu.", { pose: "talk" })] },
          ] } },
          ln("neema", "The bale goes to the tailor by the garden. Do not drop it, do not sell it, do not fall in love with the blue one. Everyone does.", "Mzigo unaenda kwa fundi karibu na bustani. Usiuangushe, usiuze, usiipende ile ya bluu. Kila mtu huipenda.", { pose: "pay" }),
        ] } },
      { k: "pickup", loc: "neemaShop", label: { en: "Lift the kitenge bale", sw: "Inua mzigo wa vitenge" }, cp: true },
      { k: "goto", loc: "garden", r: 6, label: { en: "Carry it to the tailor by the garden", sw: "Ubebe kwa fundi karibu na bustani" } },
      { k: "scene", scene: {
        cast: [], loc: "garden",
        lines: [
          ln("baraka", "Hey — HEY. That is not yours. That blue one has a name on it!", "Wewe — WEWE. Hiyo si yako. Ile ya bluu ina jina juu yake!", { pose: "point", shot: "wide" }),
        ] } },
      { k: "fight", loc: "garden", n: 2, gang: "thugs", label: { en: "Take the kitenge back", sw: "Rudisha vitenge" }, cp: true },
      { k: "goto", loc: "neemaShop", foot: true, r: 4.5, label: { en: "Return the blue kitenge to Neema", sw: "Rudisha kitenge cha bluu kwa Neema" } },
      { k: "scene", scene: {
        cast: ["neema"], loc: "neemaShop", mood: "sunset",
        lines: [
          ln("neema", "Your lip is bleeding and my blue kitenge is not even dusty. Explain.", "Mdomo wako unatoa damu na kitenge changu cha bluu hakina hata vumbi. Eleza.", { pose: "talk", shot: "ots" }),
          ln("baraka", "Two men thought it was theirs. We discussed it.", "Wanaume wawili walifikiri ni chao. Tulijadili.", { pose: "shrug" }),
          ln("neema", "You fought for cloth, Baraka.", "Ulipigania nguo, Baraka.", { shot: "close" }),
          ln("baraka", "I fought for the name on it. The cloth was just... present.", "Nilipigania jina lililo juu yake. Nguo ilikuwa tu... imewepo.", { pose: "talk" }),
          ln("neema", "Friday. After I close. You can buy me dafu at the seawall and tell me about Mwanza. That is not a date. It is an inspection.", "Ijumaa. Baada ya kufunga. Unaweza kuninunulia dafu ukutani mwa bahari na kuniambia kuhusu Mwanza. Hiyo si miadi. Ni ukaguzi.", { pose: "point", shot: "two" }),
          ln("baraka", "I will bring my best shirt to the inspection.", "Nitaleta shati langu bora kwenye ukaguzi.", { pose: "laugh" }),
          ln("neema", "Your best shirt is that one, isn't it? ...We will fix that too.", "Shati lako bora ni hilo, si ndiyo? ...Tutarekebisha hilo pia.", { pose: "laugh", shot: "dolly" }),
        ] } },
      { k: "do", love: ["neema", 14], sms: ["neema", "Hii ni namba yangu. Ijumaa, ukuta wa bahari, dafu. Usichelewe, mbebaji. — N"] },
    ],
    unlocks: "Neema is in your phone. Visit her stall, bring gifts, and do not keep her waiting.",
  },
  {
    id: "bei", title: "Bei ya Kariakoo", sub: "Chapter 1 · 3 of 10", giver: "mama", marker: "mamaLishe",
    letter: "M", color: "#ffb35e", reward: 120000, rep: 10,
    brief: { en: "Friday is collection day. Kifaru's boys are doing the rounds of the market, and Mama Nia has decided she is done paying.", sw: "Ijumaa ni siku ya kukusanya. Vijana wa Kifaru wanazunguka sokoni, na Mama Nia ameamua amemaliza kulipa." },
    steps: [
      { k: "scene", scene: {
        title: "BEI YA KARIAKOO", sub: "The price of the market", cast: ["mama", "deo"], loc: "mamaLishe",
        lines: [
          ln("deo", "They are at the fruit stalls already. Four of them. Tembo is not with them, thank God, but the tall one has a stick.", "Tayari wako kwenye maduka ya matunda. Wanne. Tembo hayuko nao, ashukuriwe Mungu, lakini yule mrefu ana fimbo.", { pose: "talk", shot: "wide" }),
          ln("baraka", "Who are they collecting for?", "Wanakusanya kwa ajili ya nani?", { pose: "talk" }),
          ln("mama", "Godfrey Mushi. The market calls him Kifaru — the rhino — because he does not turn. Daladala, betting shops, and now a company that wants this land for a mall with air conditioning and no mama lishe.", "Godfrey Mushi. Soko linamwita Kifaru kwa sababu hageuki. Daladala, maduka ya kubeti, na sasa kampuni inayotaka ardhi hii kwa mall yenye kiyoyozi na isiyo na mama lishe.", { pose: "angry", shot: "ots" }),
          ln("mama", "Every Friday his boys take 'security money'. Thirty years I have fed this market. Today my money stays in my apron.", "Kila Ijumaa vijana wake huchukua 'pesa ya ulinzi'. Miaka thelathini nimelisha soko hili. Leo pesa yangu inabaki kwenye aproni yangu.", { pose: "point", shot: "close" }),
          { choice: { id: "bei", who: "mama", prompt: { en: "The boys are coming down the aisle.", sw: "Vijana wanakuja kwenye njia." }, options: [
            { id: "stand", en: "\"Stand behind me, Mama.\"", sw: "\"Simama nyuma yangu, Mama.\"", flag: "stoodUp", rep: 6, reply: [
              ln("mama", "I will stand beside you, mtoto. I have a ladle and thirty years of practice.", "Nitasimama kando yako, mtoto. Nina mwiko na miaka thelathini ya mazoezi.", { pose: "fight" })] },
            { id: "talk", en: "\"Let me talk to them first.\"", sw: "\"Niruhusu niongee nao kwanza.\"", flag: "talkedFirst", rep: 3, reply: [
              ln("deo", "Talk? To Kifaru's boys? Brother, your Swahili is good but it is not that good.", "Kuongea? Na vijana wa Kifaru? Ndugu, Kiswahili chako ni kizuri lakini si kizuri hivyo.", { pose: "laugh" })] },
          ] } },
          ln("baraka", "Afternoon, gentlemen. This stall is closed for collections. Permanently.", "Mchana mwema, mabwana. Duka hili limefungwa kwa makusanyo. Kabisa.", { act: "shove", shot: "low" }),
        ] } },
      { k: "fight", loc: "mamaLishe", n: 4, gang: "kifaru", label: { en: "Defend Mama Nia's stall", sw: "Linda duka la Mama Nia" }, cp: true },
      { k: "scene", scene: {
        cast: ["mama", "deo", "neema"], loc: "mamaLishe",
        lines: [
          ln("deo", "THE WHOLE MARKET SAW THAT. Brother, the fruit women are already telling it with sound effects!", "SOKO ZIMA LIMEONA HILO. Ndugu, wanawake wa matunda tayari wanalisimulia kwa sauti!", { pose: "celebrate", shot: "wide" }),
          ln("neema", "You are bleeding again. Is this your whole personality?", "Unatoa damu tena. Hii ndiyo tabia yako yote?", { pose: "talk", shot: "ots" }),
          ln("baraka", "I also carry cloth. And I inspect well on Fridays.", "Pia ninabeba nguo. Na ninakaguliwa vizuri Ijumaa.", { pose: "laugh" }),
          ln("mama", "Listen to me, both of you. Kifaru does not lose a Friday and forget. He will come back with more than a stick. Baraka — you are family now, which means your trouble is ours. Do not make it bigger than we can carry.", "Nisikilizeni, nyote wawili. Kifaru hapotezi Ijumaa na kusahau. Atarudi na zaidi ya fimbo. Baraka — sasa wewe ni familia, maana yake shida yako ni yetu. Usiifanye kubwa kuliko tunavyoweza kubeba.", { pose: "point", shot: "close" }),
          ln("neema", "She is right. And you are still buying me that dafu.", "Yuko sahihi. Na bado utaninunulia dafu lile.", { pose: "talk", shot: "two" }),
        ] } },
      { k: "do", love: ["neema", 6], sms: ["salu", "Nimesikia umewapiga vijana wa Kifaru mchana peupe 😭 Mimi ni Salu. Tunahitaji kuongea, shujaa."] },
    ],
    unlocks: "Your reputation is real now — traders greet you differently, and Kifaru knows your name.",
  },
  {
    id: "pwani", title: "Usiku wa Pwani", sub: "Chapter 1 · 4 of 10", giver: "neema", marker: "neemaShop",
    letter: "♥", color: "#ff7ab0", reward: 0, rep: 4,
    brief: { en: "Friday evening. Neema's inspection: dafu at the seawall, and you in your best shirt.", sw: "Ijumaa jioni. Ukaguzi wa Neema: dafu ukutani mwa bahari, na wewe kwenye shati lako bora." },
    steps: [
      { k: "scene", scene: {
        title: "USIKU WA PWANI", sub: "An inspection, not a date", cast: ["neema"], loc: "neemaShop", mood: "sunset", time: 17.6,
        lines: [
          ln("neema", "You wore the shirt. The famous best shirt.", "Umevaa shati. Shati bora maarufu.", { pose: "talk", shot: "ots" }),
          ln("baraka", "I ironed it with a sufuria of hot water. That is commitment.", "Nililipiga pasi kwa sufuria ya maji moto. Huo ni uaminifu.", { pose: "talk" }),
          ln("neema", "That is a burn mark, Baraka. ...It suits you. Come on, the light will not wait for us.", "Hiyo ni alama ya kuungua, Baraka. ...Inakufaa. Twende, mwanga hautatusubiri.", { pose: "laugh", shot: "close" }),
        ] } },
      { k: "do", join: "neema", time: 17.7 },
      { k: "goto", loc: "restaurant", r: 7, label: { en: "Take Neema to eat first — nobody inspects hungry", sw: "Mchukue Neema kula kwanza — hakuna anayekagua akiwa na njaa" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "restaurant", mood: "sunset",
        lines: [
          ln("neema", "Chips mayai and kachumbari. You remembered what I order.", "Chips mayai na kachumbari. Umekumbuka ninachoagiza.", { act: "sit", shot: "two" }),
          ln("baraka", "I remember everything you say. It is a problem. Deo says I quote you in traffic.", "Nakumbuka kila unachosema. Ni tatizo. Deo anasema ninakunukuu kwenye trafiki.", { pose: "eat" }),
          { choice: { id: "date1", who: "neema", prompt: { en: "\"Tell me something true, Baraka.\"", sw: "\"Niambie kitu cha kweli, Baraka.\"" }, options: [
            { id: "mother", en: "\"I send my mother money before I eat. Every time.\"", sw: "\"Namtumia mama yangu pesa kabla sijala. Kila mara.\"", love: ["neema", 10], flag: "toldTruth", reply: [
              ln("neema", "Then she raised you properly, and this city has not ruined it yet.", "Basi alikulea ipasavyo, na mji huu bado haujaiharibu.", { shot: "close" })] },
            { id: "afraid", en: "\"Kifaru scares me. I just cannot show Mama.\"", sw: "\"Kifaru ananiogopesha. Siwezi tu kumwonyesha Mama.\"", love: ["neema", 12], flag: "toldTruth", reply: [
              ln("neema", "Good. Men who are not scared of him are either his, or dead. We will be clever instead.", "Vizuri. Wanaume wasiomwogopa ni wake, au wamekufa. Tutakuwa werevu badala yake.", { shot: "close" })] },
            { id: "joke", en: "\"I am secretly a millionaire.\"", sw: "\"Mimi ni milionea kwa siri.\"", love: ["neema", 2], reply: [
              ln("neema", "With that shirt? The sufuria gave you away, tajiri.", "Na shati hilo? Sufuria imekufichua, tajiri.", { pose: "laugh" })] },
          ] } },
        ] } },
      { k: "goto", loc: "seawall", r: 6, label: { en: "The seawall, before the light goes", sw: "Ukuta wa bahari, kabla mwanga haujaondoka" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "seawall", mood: "sunset", time: 18.35,
        lines: [
          ln("neema", "My father used to bring us here on Sundays. He said the sea is the only landlord in this city who does not raise the rent.", "Baba yangu alikuwa akituleta hapa Jumapili. Alisema bahari ndiye mwenye nyumba pekee mjini asiyepandisha kodi.", { act: "walk", shot: "wide" }),
          ln("baraka", "In Mwanza we have the lake. It is the same water, just with less ambition.", "Mwanza tuna ziwa. Ni maji yale yale, ila yenye tamaa ndogo.", { act: "walk", shot: "profile" }),
          ln("neema", "And you? How much ambition did you bring on that bus?", "Na wewe? Tamaa kiasi gani ulileta kwenye basi lile?", { shot: "ots" }),
          ln("baraka", "Enough to be dangerous. Not enough to be Kifaru. I am trying to stay in the middle, Neema.", "Ya kutosha kuwa hatari. Si ya kutosha kuwa Kifaru. Ninajaribu kubaki katikati, Neema.", { pose: "talk" }),
          ln("neema", "Then stay where I can see you. That is the deal. No disappearing, no lies, no bleeding on my cloth.", "Basi baki mahali ninapoweza kukuona. Huo ndio mkataba. Hakuna kutoweka, hakuna uongo, hakuna damu kwenye nguo zangu.", { act: "hands", shot: "close" }),
          ln("baraka", "Is the inspection finished?", "Ukaguzi umekwisha?", { shot: "two" }),
          ln("neema", "The inspection is finished. This part is not an inspection.", "Ukaguzi umekwisha. Sehemu hii si ukaguzi.", { act: "kiss", shot: "orbit" }),
        ] } },
      { k: "goto", loc: "neemaHome", r: 7, label: { en: "Take Neema home", sw: "Mpeleke Neema nyumbani" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "neemaHome", mood: "night", time: 20.4,
        lines: [
          ln("neema", "My aunt is watching from the window. She has already texted Mama Nia. By morning the whole market will have an opinion.", "Shangazi yangu anaangalia dirishani. Tayari amemtumia Mama Nia ujumbe. Kufikia asubuhi soko zima litakuwa na maoni.", { pose: "laugh", shot: "two" }),
          ln("baraka", "Let them. I have an opinion too.", "Waache. Mimi pia nina maoni.", { act: "hug" }),
          ln("neema", "Goodnight, mbebaji. Call me tomorrow. Not because you need something — just call.", "Usiku mwema, mbebaji. Nipigie kesho. Si kwa sababu unahitaji kitu — piga tu.", { shot: "dolly" }),
        ] } },
      { k: "do", leave: "neema", love: ["neema", 18], flag: "neemaGirlfriend", sms: ["deo", "SHANGAZI AMEONA. Soko zima linajua. Hongera ndugu, umekuwa mtu wa familia rasmi 😭❤️"] },
    ],
    unlocks: "Neema is your girlfriend. Dates, gifts, calls and rides together — and she notices when you disappear.",
  },
  {
    id: "mbio", title: "Mfalme wa Barabara", sub: "Chapter 1 · 5 of 10", giver: "deo", marker: "raceBoulevard",
    letter: "D", color: "#3ddc8e", reward: 180000, rep: 8,
    brief: { en: "Deo has bet money he does not have on your driving. Zawadi 'Zee' Mhando is waiting on the boulevard.", sw: "Deo ameweka dau la pesa asiyo nayo kwenye uendeshaji wako. Zawadi 'Zee' Mhando anasubiri pwani." },
    steps: [
      { k: "scene", scene: {
        title: "MFALME WA BARABARA", sub: "The queen of the boulevard", cast: ["deo", "zawadi"], loc: "raceBoulevard", mood: "night", time: 21.2,
        lines: [
          ln("deo", "Do not be angry. Be fast first, then angry. I may have told the boulevard that Mwanza produces drivers.", "Usikasirike. Kuwa wa haraka kwanza, halafu kasirika. Huenda nimeiambia pwani kwamba Mwanza inazalisha madereva.", { pose: "talk", shot: "wide" }),
          ln("zawadi", "So this is the market hero. You fight well, Baraka. Driving is different. The road does not care about your reputation.", "Basi huyu ndiye shujaa wa soko. Unapigana vizuri, Baraka. Kuendesha ni tofauti. Barabara haijali sifa yako.", { act: "walkin", shot: "low" }),
          ln("baraka", "And you are Zawadi. Deo says your car has a fan club.", "Na wewe ni Zawadi. Deo anasema gari lako lina klabu ya mashabiki.", { pose: "talk" }),
          ln("zawadi", "She has a waiting list. One lap of my coast, three others, and your friend's debt rides with you. Finish on the podium and he keeps his bajaj.", "Ana orodha ya kusubiri. Mzunguko mmoja wa pwani yangu, wengine watatu, na deni la rafiki yako linasafiri nawe. Maliza jukwaani na atabaki na bajaj yake.", { pose: "point", shot: "close" }),
          { choice: { id: "race1", who: "zawadi", prompt: { en: "\"Any last words for the crowd?\"", sw: "\"Maneno ya mwisho kwa umati?\"" }, options: [
            { id: "cocky", en: "\"Tell them to watch the blue car.\"", sw: "\"Waambie waliangalie gari la bluu.\"", rep: 4, love: ["zawadi", 6], reply: [
              ln("zawadi", "Confidence. I collect that from men at the finish line.", "Ujasiri. Ninakusanya hilo kutoka kwa wanaume mwishoni.", { pose: "laugh" })] },
            { id: "humble", en: "\"Tell them Deo owes me dinner either way.\"", sw: "\"Waambie Deo ananidai chakula cha jioni vyovyote.\"", love: ["zawadi", 4], reply: [
              ln("deo", "Dinner?! Brother, win first. We will negotiate the menu at the podium.", "Chakula?! Ndugu, shinda kwanza. Tutajadiliana menyu jukwaani.", { pose: "laugh" })] },
          ] } },
          ln("zawadi", "Engines. And Baraka — brake late, or do not bother.", "Injini. Na Baraka — funga breki kuchelewa, au usijisumbue.", { shot: "dolly" }),
        ] } },
      { k: "race", race: "boulevard", must: 3, bet: 60000, label: { en: "Boulevard Sprint — finish on the podium", sw: "Mbio za Pwani — maliza jukwaani" }, cp: true },
      { k: "scene", scene: {
        cast: ["zawadi", "deo"], loc: "raceBoulevard", mood: "night",
        lines: [
          ln("deo", "MY BAJAJ LIVES! Mwanza produces drivers, I told you all!", "BAJAJ YANGU INAISHI! Mwanza inazalisha madereva, niliwaambia nyote!", { pose: "celebrate", shot: "wide" }),
          ln("zawadi", "You brake late and you do not panic. That is... annoying. There are five more races in this city and I am in all of them.", "Unafunga breki kuchelewa na huingiwi na hofu. Hilo ni... la kukera. Kuna mbio tano zaidi mjini hapa na nimo zote.", { pose: "talk", shot: "ots" }),
          ln("baraka", "Is that a warning or an invitation?", "Hiyo ni onyo au mwaliko?", { pose: "talk" }),
          ln("zawadi", "In my world they are the same thing. My number is in your phone — Deo gave it to me, do not look so pleased.", "Katika ulimwengu wangu ni kitu kimoja. Namba yangu iko kwenye simu yako — Deo alinipa, usionekane umefurahi hivyo.", { shot: "close" }),
        ] } },
      { k: "do", sms: ["zawadi", "Zee. Mbio zote sita ziko wazi kwako sasa. Lete dau, leta ujasiri huo. 🏁"] },
    ],
    unlocks: "The street race series is open: six races, betting, and Zawadi in every one of them.",
  },
  {
    id: "bandari", title: "Mzigo wa Bandari", sub: "Chapter 1 · 6 of 10", giver: "salu", marker: "saluYard",
    letter: "S", color: "#38b6d8", reward: 300000, rep: 8,
    brief: { en: "Salu has a simple port job: one crate, one pickup, no questions. Salu's simple jobs have a reputation.", sw: "Salu ana kazi rahisi ya bandarini: sanduku moja, pikapu moja, hakuna maswali. Kazi rahisi za Salu zina sifa." },
    steps: [
      { k: "scene", scene: {
        title: "MZIGO WA BANDARI", sub: "Easy money, Salu said", cast: ["salu", "deo"], loc: "saluYard",
        lines: [
          ln("salu", "Baraka Mrema! The market's own rhino-hunter! Salim, but my friends and my creditors call me Salu.", "Baraka Mrema! Mwindaji wa kifaru wa soko mwenyewe! Salim, lakini marafiki zangu na wadai wangu huniita Salu.", { act: "handshake", shot: "wide" }),
          ln("baraka", "Deo says you once sold a daladala you did not own.", "Deo anasema mara moja uliuza daladala usiyokuwa yako.", { pose: "talk" }),
          ln("salu", "I sold the ROUTE. The bus was a bonus. Listen — one crate at the port, my pickup, a warehouse in Mwananyamala. Three hundred thousand for twenty minutes of driving.", "Niliuza NJIA. Basi lilikuwa bonasi. Sikiliza — sanduku moja bandarini, pikapu yangu, ghala Mwananyamala. Laki tatu kwa dakika ishirini za kuendesha.", { pose: "point", shot: "ots" }),
          ln("deo", "What is in the crate, Salu?", "Kuna nini sandukuni, Salu?", { pose: "talk" }),
          ln("salu", "Machine parts. Heavy machine parts that do not like questions. Brother, I am paying for driving, not curiosity.", "Vipuri vya mashine. Vipuri vizito visivyopenda maswali. Ndugu, ninalipia kuendesha, si udadisi.", { pose: "shrug", shot: "close" }),
          { choice: { id: "salu1", who: "salu", prompt: { en: "\"Are we in business?\"", sw: "\"Tuko kwenye biashara?\"" }, options: [
            { id: "yes", en: "\"Three hundred. And Deo gets a cut.\"", sw: "\"Laki tatu. Na Deo anapata sehemu.\"", flag: "saluJob", reply: [
              ln("salu", "Loyalty! Expensive, but beautiful. Keys are in the pickup.", "Uaminifu! Ghali, lakini mzuri. Funguo ziko kwenye pikapu.", { pose: "pay" })] },
            { id: "warn", en: "\"If this crate bites me, I am coming back here.\"", sw: "\"Sanduku hili likiniumia, nitarudi hapa.\"", flag: "saluJob", rep: 3, reply: [
              ln("salu", "Fair. I will keep the kettle on and the back door open.", "Sawa. Nitaweka birika likiwaka na mlango wa nyuma wazi.", { pose: "laugh" })] },
          ] } },
        ] } },
      { k: "getCar", loc: "saluYard", carKind: "pickup", carColor: 0x8a8f96, label: { en: "Take Salu's pickup", sw: "Chukua pikapu ya Salu" }, cp: true },
      { k: "goto", loc: "port", vehicle: true, r: 8, label: { en: "The port — bay four", sw: "Bandari — sehemu ya nne" } },
      { k: "interact", loc: "port", seconds: 3, label: { en: "Load the crate", sw: "Pakia sanduku" }, cp: true },
      { k: "goto", loc: "warehouse", vehicle: true, r: 8, timer: 240, label: { en: "Mwananyamala warehouse. Drive normally.", sw: "Ghala la Mwananyamala. Endesha kawaida." } },
      { k: "do", heat: 150, toast: "Polisi! Somebody phoned in the pickup" },
      { k: "escape", label: { en: "Lose the polisi — the crate cannot be searched", sw: "Wapoteze polisi — sanduku haliwezi kupekuliwa" }, cp: true },
      { k: "goto", loc: "warehouse", r: 7, label: { en: "Now the warehouse. Quietly.", sw: "Sasa ghala. Kimya kimya." } },
      { k: "scene", scene: {
        cast: ["tembo"], loc: "warehouse", mood: "night", time: 22.1,
        lines: [
          ln("tembo", "Baraka Mrema. That crate was bought with Kifaru's money, so whatever Salu told you, you are holding his property.", "Baraka Mrema. Sanduku hilo lilinunuliwa kwa pesa za Kifaru, kwa hiyo chochote Salu alichokwambia, unashika mali yake.", { act: "walkin", shot: "low" }),
          ln("baraka", "Machine parts, he said.", "Vipuri vya mashine, alisema.", { pose: "talk" }),
          ln("tembo", "Open it. Go on. I want to see your face learn something.", "Lifungue. Endelea. Nataka kuona uso wako ukijifunza kitu.", { pose: "point", shot: "close" }),
          ln("baraka", "...Guns. A whole crate of guns. Salu, you beautiful liar.", "...Bunduki. Sanduku zima la bunduki. Salu, mwongo mzuri wewe.", { act: "gun", shot: "ots" }),
          ln("tembo", "Walk away and Kifaru forgets the market. Stay, and my boys explain the new price of Kariakoo.", "Ondoka na Kifaru atasahau soko. Baki, na vijana wangu wataeleza bei mpya ya Kariakoo.", { pose: "angry" }),
          { choice: { id: "crate", who: "tembo", prompt: { en: "The crate is open. The boys are coming.", sw: "Sanduku liko wazi. Vijana wanakuja." }, options: [
            { id: "take", en: "\"Then I will need one of these.\"", sw: "\"Basi nitahitaji moja ya hizi.\"", flag: "tookGun", rep: 5, reply: [
              ln("tembo", "There he is. Kifaru said you would choose like a man of this city.", "Huyo hapo. Kifaru alisema utachagua kama mtu wa mji huu.", { pose: "talk" })] },
            { id: "refuse", en: "\"I am not becoming him. But I am not running either.\"", sw: "\"Sitakuwa yeye. Lakini sikimbii pia.\"", flag: "tookGun", rep: 8, love: ["neema", 4], reply: [
              ln("tembo", "Principle and a pistol. You will fit in here after all.", "Kanuni na bastola. Utafaa hapa baada ya yote.", { pose: "laugh" })] },
          ] } },
        ] } },
      { k: "do", weapon: "pistol", ammo: 90, armor: 50, toast: "🔫 Bastola — hold AIM, tap FIRE. R reloads." },
      { k: "fight", loc: "warehouse", n: 4, guns: true, gang: "kifaru", label: { en: "Survive the ambush — use cover", sw: "Pona uvamizi — tumia maficho" }, cp: true },
      { k: "scene", scene: {
        cast: ["salu"], loc: "warehouse", mood: "night",
        lines: [
          ln("salu", "Brother! You are alive! And the crate— the crate is also alive! What a night for everyone!", "Ndugu! Uko hai! Na sanduku— sanduku pia liko hai! Usiku gani kwa kila mtu!", { act: "walkin", pose: "celebrate", shot: "wide" }),
          ln("baraka", "Machine parts, Salu?", "Vipuri vya mashine, Salu?", { pose: "angry", shot: "ots" }),
          ln("salu", "Guns ARE machines. Technically I am the most honest man in this warehouse. Listen — Kifaru arms his boys from crates like this. Now you know, now you have one, and my back room is open to you. Pistols, SMGs, rifles, shotguns. Friend prices.", "Bunduki NI mashine. Kitaalamu mimi ndiye mtu mwaminifu zaidi ghalani hapa. Sikiliza — Kifaru huwapa vijana wake silaha kutoka masanduku kama haya. Sasa unajua, sasa una moja, na chumba changu cha nyuma kiko wazi kwako. Bastola, SMG, rifeli, shotigani. Bei za marafiki.", { pose: "point", shot: "close" }),
          ln("baraka", "Neema cannot hear about this night from anyone but me.", "Neema hawezi kusikia kuhusu usiku huu kutoka kwa mtu yeyote isipokuwa mimi.", { pose: "talk" }),
          ln("salu", "Then tell her fast, shujaa. This city has a mouth like a daladala door.", "Basi mwambie haraka, shujaa. Mji huu una mdomo kama mlango wa daladala.", { shot: "dolly" }),
        ] } },
      { k: "do", sms: ["lema", "Inspector Lema. Four of Kifaru's boys are in hospital and your name is in my notebook, Baraka. We will talk soon."] },
    ],
    unlocks: "Guns are yours, and Salu's back room sells more. Inspector Lema has your name in her notebook.",
  },
  {
    id: "ujanja", title: "Ujanja wa Salu", sub: "Chapter 1 · 7 of 10", giver: "salu", marker: "saluYard",
    letter: "S", color: "#38b6d8", reward: 250000, rep: 8,
    brief: { en: "Kifaru's betting shop holds a week of market collections. Salu has a plan with only four moving parts, which for Salu is restraint.", sw: "Duka la kubeti la Kifaru lina makusanyo ya wiki ya soko. Salu ana mpango wenye sehemu nne tu, ambacho kwa Salu ni kujizuia." },
    steps: [
      { k: "scene", scene: {
        title: "UJANJA WA SALU", sub: "Robbing the rhino", cast: ["salu", "deo"], loc: "saluYard",
        lines: [
          ln("salu", "Friday's collections sleep in Kifaru's betting shop until Monday. Mama Nia's money, the fruit women's money, everybody's money — in one till, guarded by one sleepy cousin.", "Makusanyo ya Ijumaa hulala kwenye duka la kubeti la Kifaru mpaka Jumatatu. Pesa za Mama Nia, pesa za wanawake wa matunda, pesa za kila mtu — kwenye droo moja, zikilindwa na binamu mmoja mwenye usingizi.", { pose: "point", shot: "wide" }),
          ln("deo", "You want us to rob Kifaru. Say the sentence properly so I can faint properly.", "Unataka tumwibie Kifaru. Sema sentensi ipasavyo ili nizimie ipasavyo.", { pose: "talk" }),
          ln("salu", "I want us to RETURN the market's money, minus a delivery fee. Baraka goes in with the pistol and a bag. Deo keeps a car warm. I supervise from a spiritual distance.", "Nataka TUREJESHE pesa za soko, ukitoa ada ya usafirishaji. Baraka anaingia na bastola na mkoba. Deo anaweka gari moto. Mimi nasimamia kutoka umbali wa kiroho.", { pose: "laugh", shot: "ots" }),
          { choice: { id: "rob1", who: "salu", prompt: { en: "\"Well, shujaa?\"", sw: "\"Basi, shujaa?\"" }, options: [
            { id: "return", en: "\"The traders get their money back. All of it we can.\"", sw: "\"Wafanyabiashara wanarudishiwa pesa zao. Zote tunazoweza.\"", flag: "robHood", rep: 8, reply: [
              ln("salu", "A robber with accounting. Kariakoo will write songs and I will sell them.", "Mwizi mwenye uhasibu. Kariakoo itaandika nyimbo na mimi nitaziuza.", { pose: "laugh" })] },
            { id: "keep", en: "\"We split it. I did not come here to be a charity.\"", sw: "\"Tunagawana. Sikuja hapa kuwa hisani.\"", flag: "robKeep", cash: 150000, reply: [
              ln("deo", "Baraka... sawa. But Mama does not hear that sentence from me.", "Baraka... sawa. Lakini Mama hasikii sentensi hiyo kutoka kwangu.", { pose: "sad" })] },
          ] } },
          ln("salu", "Mask up, bag open, voice low. And brother — the cousin sleeps, but the alarm does not.", "Vaa barakoa, mkoba wazi, sauti chini. Na ndugu — binamu hulala, lakini kengele hailali.", { shot: "close" }),
        ] } },
      { k: "getCar", loc: "saluYard", carKind: "sedan", carColor: 0x23272e, label: { en: "The getaway car — nothing memorable", sw: "Gari la kukimbia — lisilokumbukwa" }, cp: true },
      { k: "goto", loc: "betting", r: 8, label: { en: "Kifaru's betting shop", sw: "Duka la kubeti la Kifaru" } },
      { k: "rob", loc: "betting", seconds: 9, loot: 850000, heat: 210, label: { en: "Empty the till — hold the room", sw: "Maliza droo — shika chumba" }, cp: true },
      { k: "escape", label: { en: "Lose the polisi with the bag", sw: "Wapoteze polisi ukiwa na mkoba" }, cp: true },
      { k: "goto", loc: "saluYard", r: 7, label: { en: "Back to Salu's yard", sw: "Rudi kwa Salu" } },
      { k: "scene", scene: {
        cast: ["salu", "deo", "neema"], loc: "saluYard", mood: "night", time: 23.2,
        lines: [
          ln("salu", "EIGHT HUNDRED AND FIFTY— brother, we are— why is everyone looking at the gate?", "LAKI NANE NA ELFU HAMSINI— ndugu, sisi ni— kwa nini kila mtu anaangalia lango?", { pose: "celebrate", shot: "wide" }),
          ln("neema", "Because the whole city has a video, Salu. A masked man, Kifaru's shop, and a walk I would know anywhere.", "Kwa sababu mji wote una video, Salu. Mtu mwenye barakoa, duka la Kifaru, na mwendo ninaoujua popote.", { act: "walkin", shot: "low" }),
          ln("neema", "No disappearing. No lies. No bleeding on my cloth. Which part of our deal was unclear, Baraka?", "Hakuna kutoweka. Hakuna uongo. Hakuna damu kwenye nguo zangu. Sehemu gani ya mkataba wetu haikuwa wazi, Baraka?", { pose: "angry", shot: "close" }),
          { choice: { id: "lie", who: "neema", prompt: { en: "She already knows. This is about what you do with that.", sw: "Tayari anajua. Hii inahusu unachofanya na hilo." }, options: [
            { id: "truth", en: "\"It was me. It was the market's money, and I should have told you first.\"", sw: "\"Nilikuwa mimi. Zilikuwa pesa za soko, na nilipaswa kukuambia kwanza.\"", flag: "toldNeemaTruth", love: ["neema", 6], reply: [
              ln("neema", "...Thank you for not making me drag it out of you. I am still angry. But I am angry at my boyfriend, not at a stranger.", "...Asante kwa kutonifanya niitoe kwa nguvu. Bado nimekasirika. Lakini nimemkasirikia mpenzi wangu, si mgeni.", { shot: "close" })] },
            { id: "lie", en: "\"That video could be anyone, Neema.\"", sw: "\"Video hiyo inaweza kuwa mtu yeyote, Neema.\"", flag: "liedToNeema", love: ["neema", -14], reply: [
              ln("neema", "Anyone. With your walk, your shoulders, and Deo's car. Do not call me until you can tell the truth, Baraka.", "Mtu yeyote. Mwenye mwendo wako, mabega yako, na gari la Deo. Usinipigie mpaka uweze kusema ukweli, Baraka.", { pose: "sad", shot: "close" })] },
          ] } },
          ln("deo", "I will just... supervise from a spiritual distance. Like Salu taught me.", "Mimi nita... simamia kutoka umbali wa kiroho. Kama Salu alivyonifundisha.", { pose: "shrug" }),
        ] } },
      { k: "do", sms: ["kifaru", "You have my money and my attention, mtoto wa Mwanza. Come and discuss your future. — G.M."] },
    ],
    unlocks: "Robbing is open everywhere: stalls, shops, the supermarket, ATMs, and people who flash cash. Kifaru has texted you personally.",
  },
  {
    id: "moyo", title: "Moyo au Pesa", sub: "Chapter 1 · 8 of 10", giver: "neema", marker: "neemaShop",
    letter: "♥", color: "#ff7ab0", reward: 200000, rep: 10,
    brief: { en: "Neema's first fashion showcase is tonight at the hotel. Kifaru has chosen exactly tonight to make you an offer.", sw: "Onyesho la kwanza la mitindo la Neema ni usiku huu hotelini. Kifaru amechagua usiku huu hasa kukupa ofa." },
    steps: [
      { k: "scene", scene: {
        title: "MOYO AU PESA", sub: "Heart or money", cast: ["neema"], loc: "neemaShop",
        lines: [
          ln("neema", "Twelve dresses, one hotel hall, and every buyer in the city. If tonight works, NEEMA stops being a stall.", "Gauni kumi na mbili, ukumbi mmoja wa hoteli, na kila mnunuzi mjini. Usiku huu ukifanya kazi, NEEMA inaacha kuwa duka dogo.", { pose: "talk", shot: "ots" }),
          ln("baraka", "What do you need from me?", "Unahitaji nini kutoka kwangu?", { pose: "talk" }),
          ln("neema", "The dresses delivered by seven, you in a clean shirt by eight, and your phone off. Can the market's rhino-hunter do one evening of normal?", "Gauni zifikishwe kabla ya saa moja, wewe kwenye shati safi kabla ya saa mbili, na simu yako izimwe. Mwindaji wa kifaru wa soko anaweza kufanya jioni moja ya kawaida?", { shot: "close" }),
          ln("baraka", "Watch me. I am excellent at normal. I have been practising on Deo.", "Nitazame. Mimi ni bora kwa kawaida. Nimekuwa nikifanya mazoezi kwa Deo.", { pose: "laugh" }),
        ] } },
      { k: "pickup", loc: "neemaShop", label: { en: "Collect twelve dresses — carefully", sw: "Chukua gauni kumi na mbili — kwa uangalifu" }, cp: true },
      { k: "goto", loc: "hotel", r: 8, timer: 200, label: { en: "The hotel, before seven", sw: "Hoteli, kabla ya saa moja" } },
      { k: "scene", scene: {
        cast: ["kifaru", "tembo"], loc: "hotel", mood: "night", time: 19.4,
        lines: [
          ln("kifaru", "Baraka Mrema. Finally, without a mask. Sit. The hotel owes me money, so the chai is excellent.", "Baraka Mrema. Hatimaye, bila barakoa. Kaa. Hoteli inanidai pesa, kwa hiyo chai ni bora.", { act: "sit", shot: "low" }),
          ln("baraka", "You picked her night on purpose.", "Ulichagua usiku wake kwa makusudi.", { pose: "angry", shot: "ots" }),
          ln("kifaru", "I pick everything on purpose. Listen well. The mall is coming whether the market sings or burns. What I need is a face Kariakoo trusts, to tell them the new stalls are a blessing.", "Nachagua kila kitu kwa makusudi. Sikiliza vizuri. Mall inakuja soko liimbe au liungue. Ninachohitaji ni uso ambao Kariakoo inauamini, kuwaambia maduka mapya ni baraka.", { pose: "point", shot: "close" }),
          ln("kifaru", "Two million now. A shop in the mall for your Neema — boulevard side, her name in lights. You stop being a porter with a pistol, mtoto. You become a man of property.", "Milioni mbili sasa. Duka kwenye mall kwa Neema wako — upande wa pwani, jina lake kwenye taa. Unaacha kuwa mbebaji mwenye bastola, mtoto. Unakuwa mtu wa mali.", { pose: "pay" }),
          ln("tembo", "The showcase starts in twenty minutes. So does my patience.", "Onyesho linaanza baada ya dakika ishirini. Na subira yangu pia.", { pose: "guard" }),
          { choice: { id: "offer", who: "kifaru", prompt: { en: "Two million and her name in lights — bought with the market.", sw: "Milioni mbili na jina lake kwenye taa — vimenunuliwa kwa soko." }, options: [
            { id: "refuse", en: "\"Her name goes up in lights because she earned it. Keep your mall.\"", sw: "\"Jina lake litapanda kwenye taa kwa sababu amelichuma. Baki na mall yako.\"", flag: "refusedKifaru", rep: 12, love: ["neema", 10], reply: [
              ln("kifaru", "Pride. I buried better men than you under that word. Enjoy her little show — it is the last quiet night Kariakoo gets.", "Kiburi. Nimezika wanaume bora kuliko wewe chini ya neno hilo. Furahia onyesho lake dogo — huu ndio usiku wa mwisho wa utulivu Kariakoo itakaopata.", { pose: "angry", shot: "close" })] },
            { id: "pretend", en: "\"...Tell me about the shop.\"  (buy time, learn his plan)", sw: "\"...Niambie kuhusu duka.\"  (nunua muda, jifunze mpango wake)", flag: "playedKifaru", rep: 6, reply: [
              ln("kifaru", "Smart boy. The eviction money and the signed orders sit in my vault at Benki ya Bongo until the council votes. After that, nobody can stop the bulldozers. You will be rich before the dust settles.", "Mvulana mwerevu. Pesa za kufukuza na amri zilizosainiwa hukaa kwenye chumba changu cha hazina Benki ya Bongo mpaka baraza lipige kura. Baada ya hapo, hakuna anayeweza kuzuia tingatinga. Utakuwa tajiri kabla vumbi halijatua.", { pose: "talk", shot: "close" }),
              ln("baraka", "The vault. The orders. You have told me everything I needed, mzee.", "Chumba cha hazina. Amri. Umeniambia kila nilichohitaji, mzee.", { pose: "talk" })] },
          ] } },
        ] } },
      { k: "goto", loc: "hotel", foot: true, r: 5, label: { en: "Neema's showcase — clean shirt, phone off", sw: "Onyesho la Neema — shati safi, simu imezimwa" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema", "mama", "deo"], loc: "hotel", mood: "night", time: 21.6,
        lines: [
          ln("deo", "SOLD. The blue one, the green one, the one I cannot pronounce — SOLD. My sister-in-law is a genius!", "IMEUZWA. Ile ya bluu, ile ya kijani, ile nisiyoweza kuitamka — IMEUZWA. Wifi yangu ni mwerevu!", { pose: "celebrate", shot: "wide" }),
          ln("neema", "Three buyers want the label, Baraka. Three. I need a real shop and I need it soon, and I am terrified in the best way.", "Wanunuzi watatu wanataka lebo, Baraka. Watatu. Nahitaji duka la kweli na nalihitaji karibuni, na ninaogopa kwa njia bora.", { pose: "celebrate", shot: "ots" }),
          ln("baraka", "You will have it. Not his way. Ours.", "Utalipata. Si kwa njia yake. Kwa yetu.", { act: "hug" }),
          ln("mama", "Children. Kifaru's boys were seen at the market gates tonight, counting stalls. Whatever you are planning, plan it like family — together, and with food.", "Watoto. Vijana wa Kifaru walionekana malangoni mwa soko usiku huu, wakihesabu maduka. Chochote mnachopanga, kipangeni kama familia — pamoja, na kwa chakula.", { pose: "point", shot: "close" }),
          ln("baraka", "Then tomorrow we eat, Mama. And I tell you all about a vault.", "Basi kesho tunakula, Mama. Na nitawaambia nyote kuhusu chumba cha hazina.", { shot: "dolly" }),
        ] } },
      { k: "do", love: ["neema", 10], sms: ["amina", "Baraka, ni Amina kutoka benki. Kifaru amekuja mara tatu wiki hii kuangalia chumba chake cha hazina. Sijui kwa nini nakwambia. Kuwa mwangalifu."] },
    ],
    unlocks: "Amina has noticed Kifaru's vault. The crew is coming together — the heist is next.",
  },
  {
    id: "mpango", title: "Mpango — The Vault", sub: "Chapter 1 · 9 of 10", giver: "mama", marker: "mamaLishe",
    letter: "M", color: "#ffb35e", reward: 1500000, rep: 20,
    brief: { en: "The bank heist. Kifaru's vault holds the eviction money and the signed orders. Take both, and the bulldozers never come.", sw: "Wizi wa benki. Chumba cha hazina cha Kifaru kina pesa za kufukuza na amri zilizosainiwa. Chukua vyote, na tingatinga hazitakuja kamwe." },
    steps: [
      { k: "scene", scene: {
        title: "MPANGO", sub: "The plan, over pilau", cast: ["mama", "deo", "salu", "neema", "zawadi"], loc: "mamaLishe",
        lines: [
          ln("mama", "Eat first. Nobody plans a bank robbery on an empty stomach in my house.", "Kuleni kwanza. Hakuna anayepanga wizi wa benki akiwa na njaa nyumbani kwangu.", { act: "sit", shot: "wide" }),
          ln("baraka", "Benki ya Bongo. Kifaru's vault: the eviction cash and the signed council orders. Without the orders the mall dies in committee. Without the cash he cannot buy another vote.", "Benki ya Bongo. Chumba cha hazina cha Kifaru: pesa za kufukuza na amri za baraza zilizosainiwa. Bila amri mall inakufa kamatini. Bila pesa hawezi kununua kura nyingine.", { pose: "point", shot: "ots" }),
          ln("zawadi", "I drive the getaway. Boulevard, bridge, island road — nobody in this city catches me on that coast, and the polisi know it.", "Mimi naendesha gari la kukimbia. Pwani, daraja, barabara ya kisiwa — hakuna mjini anayenikamata pwani ile, na polisi wanajua.", { pose: "talk" }),
          ln("salu", "I have masks, bags, a jammer for the cameras and a cousin in the alarm company. The cousin is real this time. Mostly real.", "Nina barakoa, mikoba, kifaa cha kuzuia kamera na binamu kwenye kampuni ya kengele. Binamu ni wa kweli safari hii. Mara nyingi wa kweli.", { pose: "laugh" }),
          ln("deo", "And I am inside with Baraka. If we are doing the maddest thing in Kariakoo history, my brother does not do it alone.", "Na mimi niko ndani na Baraka. Kama tunafanya kitu cha wazimu zaidi katika historia ya Kariakoo, ndugu yangu hakifanyi peke yake.", { pose: "talk", shot: "two" }),
          ln("neema", "One condition. Nobody gets hurt who does not have to. We are stealing a market back, not becoming Kifaru with better clothes.", "Sharti moja. Hakuna anayeumia asiyelazimika. Tunaiba soko kulirudisha, si kuwa Kifaru mwenye nguo bora.", { pose: "point", shot: "close" }),
          { choice: { id: "heist", who: "mama", prompt: { en: "Mama Nia is looking at you over the pilau.", sw: "Mama Nia anakutazama juu ya pilau." }, options: [
            { id: "promise", en: "\"Nobody gets hurt who doesn't have to. You have my word.\"", sw: "\"Hakuna atakayeumia asiyelazimika. Una neno langu.\"", flag: "heistClean", love: ["neema", 8], rep: 6, reply: [
              ln("mama", "Then go with my blessing and my leftovers. Both are powerful.", "Basi nendeni na baraka yangu na mabaki yangu. Vyote vina nguvu.", { pose: "greet" })] },
            { id: "whatever", en: "\"We come home. That's the only promise I can make.\"", sw: "\"Tunarudi nyumbani. Hilo ndilo ahadi pekee ninayoweza kutoa.\"", flag: "heistHard", rep: 4, reply: [
              ln("neema", "Then come home, Baraka. I will be counting heads, starting with yours.", "Basi rudi nyumbani, Baraka. Nitakuwa nikihesabu vichwa, nikianza na chako.", { shot: "close" })] },
          ] } },
        ] } },
      { k: "do", weapon: "smg", ammo: 160, armor: 100, join: "deo", toast: "Salu's kit: SMG, armour, masks, bags" },
      { k: "getCar", loc: "kariakoo", carKind: "suv", carColor: 0x14161a, label: { en: "Zawadi's getaway SUV", sw: "SUV ya kukimbia ya Zawadi" }, cp: true },
      { k: "goto", loc: "bank", r: 9, label: { en: "Benki ya Bongo. Masks on.", sw: "Benki ya Bongo. Barakoa zivaliwe." } },
      { k: "rob", loc: "bank", seconds: 22, loot: 4000000, heat: 400, waves: 2, label: { en: "THE VAULT — hold the hall while Deo works", sw: "CHUMBA CHA HAZINA — shika ukumbi Deo akifanya kazi" }, cp: true },
      { k: "fight", loc: "bank", n: 5, guns: true, gang: "police", label: { en: "Fight to the car", sw: "Pigana mpaka garini" } },
      { k: "goto", loc: "island", r: 12, timer: 300, label: { en: "Zawadi's road: the bridge, the lighthouse island", sw: "Barabara ya Zawadi: daraja, kisiwa cha taa" }, cp: true },
      { k: "escape", label: { en: "Lose them completely", sw: "Wapoteze kabisa" } },
      { k: "scene", scene: {
        cast: ["deo", "zawadi", "salu"], loc: "island", mood: "night", time: 23.8,
        lines: [
          ln("deo", "THE ORDERS. Baraka, look — signatures, stamps, the whole dirty wedding. And four million shillings of eviction money!", "AMRI. Baraka, tazama — sahihi, mihuri, harusi nzima chafu. Na milioni nne za pesa za kufukuza!", { pose: "celebrate", shot: "wide" }),
          ln("zawadi", "I outran the whole city with a rhino's money in the back. Put that on my gravestone, but not soon.", "Nimeukimbia mji wote nikiwa na pesa za kifaru nyuma. Weka hilo kwenye jiwe langu la kaburi, lakini si karibuni.", { pose: "laugh" }),
          ln("salu", "Brother, we are legends. Poorly paid legends if you give it all back, but legends.", "Ndugu, sisi ni hadithi. Hadithi zinazolipwa vibaya ukirudisha yote, lakini hadithi.", { pose: "talk", shot: "ots" }),
          ln("baraka", "The traders get their market. The crew gets paid. And these orders go to the one polisi Kifaru cannot buy.", "Wafanyabiashara wanapata soko lao. Timu inalipwa. Na amri hizi zinaenda kwa polisi pekee Kifaru asiyeweza kumnunua.", { pose: "point", shot: "close" }),
          ln("deo", "Lema? You are handing evidence to the woman with your name in her notebook?", "Lema? Unampa ushahidi mwanamke mwenye jina lako kwenye daftari lake?", { pose: "talk" }),
          ln("baraka", "That is exactly why she will believe it.", "Hiyo ndiyo sababu hasa ataiamini.", { shot: "dolly" }),
        ] } },
      { k: "do", leave: "deo", sms: ["lema", "A package arrived at the station with no name on it. Baraka... thank you. Now stay alive until the council votes."] },
    ],
    unlocks: "The vault is empty and Lema has the orders. Kifaru has one move left, and he knows it.",
  },
  {
    id: "kifaru", title: "Kifaru", sub: "Chapter 1 · Finale", giver: "deo", marker: "mamaLishe",
    letter: "!", color: "#ff5040", reward: 2000000, rep: 30,
    brief: { en: "Kifaru has taken Deo to the port and given you one hour. Bring the orders, or the market burns with your brother in it.", sw: "Kifaru amemchukua Deo bandarini na kukupa saa moja. Lete amri, au soko litaungua na ndugu yako ndani yake." },
    steps: [
      { k: "scene", scene: {
        title: "KIFARU", sub: "The rhino does not turn", cast: ["mama", "neema"], loc: "mamaLishe", mood: "rain",
        lines: [
          ln("neema", "His bajaj is still running at the gate. Deo never leaves it running, Baraka. Never.", "Bajaj yake bado inawaka langoni. Deo haachi ikiwaka kamwe, Baraka. Kamwe.", { pose: "sad", shot: "wide" }),
          ln("baraka", "The text says the port. One hour. He wants the orders I already gave to Lema.", "Ujumbe unasema bandari. Saa moja. Anataka amri nilizokwisha mpa Lema.", { act: "phone", shot: "ots" }),
          ln("mama", "Then you go with empty hands and a full heart, and you bring my other son home. The market is stalls, mtoto. Deo is family.", "Basi unaenda na mikono mitupu na moyo uliojaa, na unamrudisha mwanangu mwingine nyumbani. Soko ni maduka, mtoto. Deo ni familia.", { pose: "point", shot: "close" }),
          ln("neema", "Come back to me. Both of you. That is not a request, mbebaji.", "Rudi kwangu. Nyote wawili. Hilo si ombi, mbebaji.", { act: "kiss", shot: "two" }),
        ] } },
      { k: "do", weather: "storm", weapon: "rifle", ammo: 180, armor: 100 },
      { k: "goto", loc: "port", r: 9, timer: 260, label: { en: "THE PORT. Now.", sw: "BANDARI. Sasa." }, cp: true },
      { k: "scene", scene: {
        cast: ["kifaru", "tembo", "deo"], loc: "port", mood: "storm", time: 22.6,
        lines: [
          ln("kifaru", "Empty hands. You rob my bank, you give my orders to the polisi, and you come to me with empty hands.", "Mikono mitupu. Unaiba benki yangu, unampa polisi amri zangu, na unakuja kwangu na mikono mitupu.", { act: "walkin", shot: "low" }),
          ln("deo", "Brother, do not listen to him, I am fine, Tembo only tied me to a container, it is basically a chair—", "Ndugu, usimsikilize, niko sawa, Tembo amenifunga tu kwenye kontena, kimsingi ni kiti—", { pose: "talk" }),
          ln("baraka", "Let him go, Godfrey. The council has the orders, Lema has your signatures, and the market is not for sale. You lost to a mama lishe and a porter. Live with it.", "Mwache aende, Godfrey. Baraza lina amri, Lema ana sahihi zako, na soko haliuzwi. Umeshindwa na mama lishe na mbebaji. Ishi na hilo.", { pose: "angry", shot: "ots" }),
          ln("kifaru", "I do not turn, mtoto. That is the whole point of a rhino. TEMBO — teach this city the price of Kariakoo!", "Sigeuki, mtoto. Hiyo ndiyo maana yote ya kifaru. TEMBO — ufundishe mji huu bei ya Kariakoo!", { pose: "point", shot: "close" }),
        ] } },
      { k: "fight", loc: "port", n: 6, guns: true, gang: "kifaru", waves: 2, label: { en: "Kifaru's boys — clear the port", sw: "Vijana wa Kifaru — safisha bandari" }, cp: true },
      { k: "fight", loc: "port", n: 1, guns: false, gang: "kifaru", boss: true, label: { en: "TEMBO", sw: "TEMBO" }, cp: true },
      { k: "scene", scene: {
        cast: ["kifaru", "deo", "lema"], loc: "port", mood: "storm",
        lines: [
          ln("kifaru", "Go on then. This is the part where the porter becomes the rhino. I have seen it a hundred times.", "Endelea basi. Hii ndiyo sehemu mbebaji anakuwa kifaru. Nimeiona mara mia.", { pose: "sad", shot: "low" }),
          { choice: { id: "kifaruEnd", who: "kifaru", prompt: { en: "Deo is free. Lema's sirens are close. Kifaru is on his knees.", sw: "Deo yuko huru. King'ora cha Lema kiko karibu. Kifaru yuko magotini." }, options: [
            { id: "lema", en: "\"You're Lema's now. Kariakoo gets to watch you in court.\"", sw: "\"Sasa wewe ni wa Lema. Kariakoo itakutazama mahakamani.\"", flag: "kifaruArrested", rep: 15, reply: [
              ln("lema", "Godfrey Mushi, you are under arrest for extortion, bribery and kidnapping. Baraka... I did not see you here. Do not make me regret that.", "Godfrey Mushi, umekamatwa kwa unyang'anyi, rushwa na utekaji. Baraka... Sikukuona hapa. Usinifanye nijutie hilo.", { act: "walkin", shot: "wide" })] },
            { id: "exile", en: "\"Leave my city tonight. If Kariakoo sees you again, I won't be the one who finds you.\"", sw: "\"Ondoka mjini kwangu usiku huu. Kariakoo ikikuona tena, sitakuwa nitakayekupata.\"", flag: "kifaruExiled", rep: 10, reply: [
              ln("kifaru", "Your city. Hah. The porter has a city now. ...Keep it better than I did, mtoto.", "Mji wako. Hah. Mbebaji ana mji sasa. ...Uutunze bora kuliko nilivyofanya, mtoto.", { pose: "sad", shot: "close" })] },
          ] } },
          ln("deo", "Can we go home now? Mama is going to feed us until we confess everything, and honestly, I am ready.", "Tunaweza kwenda nyumbani sasa? Mama atatulisha mpaka tukiri kila kitu, na kwa kweli, niko tayari.", { act: "hug" }),
        ] } },
      { k: "do", weather: "clear", join: "deo", heal: true },
      { k: "goto", loc: "mamaLishe", r: 7, label: { en: "Home. Kariakoo is waiting.", sw: "Nyumbani. Kariakoo inasubiri." }, cp: true },
      { k: "scene", scene: {
        title: "KARIAKOO", sub: "Chapter 1 complete", cast: ["mama", "neema", "deo", "salu", "zawadi", "raha"], loc: "mamaLishe", mood: "sunset", time: 18.2,
        lines: [
          ln("raha", "KARIAKOO, MAKE SOME NOISE! The market is ours, the pilau is free, and I am playing until the sun gives up!", "KARIAKOO, PIGENI KELELE! Soko ni letu, pilau ni bure, na napiga mpaka jua likate tamaa!", { pose: "dance", shot: "wide" }),
          ln("mama", "Thirty years I have fed this market. Tonight it feeds me. Baraka Mrema — you came here with one bag.", "Miaka thelathini nimelisha soko hili. Usiku huu linalisha mimi. Baraka Mrema — ulikuja hapa na mkoba mmoja.", { pose: "talk", shot: "ots" }),
          ln("neema", "And a terrible shirt. I have fixed the shirt. The shop opens next month — boulevard side, my name, earned.", "Na shati baya. Nimerekebisha shati. Duka linafunguliwa mwezi ujao — upande wa pwani, jina langu, limechumwa.", { pose: "laugh" }),
          ln("salu", "I would like it recorded that none of this happens without Salu. The crate, the masks, the cousin who was mostly real—", "Ningependa iandikwe kwamba hakuna lolote lingetokea bila Salu. Sanduku, barakoa, binamu aliyekuwa wa kweli mara nyingi—", { pose: "celebrate" }),
          ln("zawadi", "And the driving. Do not forget the driving, or I will race you home and win in front of your girlfriend.", "Na uendeshaji. Usisahau uendeshaji, au nitakushindanisha nyumbani na kushinda mbele ya mpenzi wako.", { pose: "laugh" }),
          ln("deo", "Brother. Look at it. We came from Mwanza with nothing and the whole market is dancing.", "Ndugu. Litazame. Tulitoka Mwanza bila chochote na soko zima linacheza.", { act: "hug", shot: "two" }),
          ln("neema", "Dance with me, mbebaji. The city can wait until tomorrow.", "Cheza nami, mbebaji. Mji unaweza kusubiri mpaka kesho.", { act: "dance", shot: "orbit" }),
          ln("baraka", "Karibu Bongo City.", "Karibu Bongo City.", { act: "kiss", shot: "dolly" }),
        ] } },
      { k: "do", leave: "deo", love: ["neema", 20], flag: "chapter1", sms: ["mama", "Mtoto, nyumba juu ya duka ni yako sasa. Na Neema ana funguo ya ziada. Usiniulize jinsi. ❤️"] },
    ],
    unlocks: "Chapter 1 complete. The market is yours to protect — races, dates, jobs, heists and the whole city stay open, and Chapter 2 will grow with the map.",
  },
];

/** Ch 1 (10) + Ch 2 (9) + Ch 3 (9) + Ch 4 (9) + Ch 5 "Barabara Kuu" (9, Stage 8). */
export const MISSIONS: Mission4[] = [...CHAPTER1, ...MISSIONS2, ...MISSIONS3, ...MISSIONS4, ...MISSIONS5, ...MISSIONS6, ...MISSIONS12];

// ---------------- side content text ----------------
export const DATE_ACTIVITIES = [
  { id: "restaurant", name: "Chakula cha jioni", en: "Dinner", icon: "🍖", loc: "restaurant", cost: 35000, love: 9, blurb: "Nyama choma, ugali, and actually talking" },
  { id: "beach", name: "Ukuta wa bahari", en: "Seawall at sunset", icon: "🌅", loc: "seawall", cost: 6000, love: 11, blurb: "Dafu, the dhows coming in, holding hands" },
  { id: "drive", name: "Mzunguko wa pwani", en: "Coastal drive", icon: "🚗", loc: "island", cost: 0, love: 8, blurb: "The bridge, the lighthouse, her playlist" },
  { id: "dance", name: "Bar ya Pwani", en: "Dancing", icon: "🎧", loc: "bar", cost: 20000, love: 10, blurb: "Singeli, bongo flava, no standing like a traffic light" },
  { id: "garden", name: "Bustani ya Mjini", en: "Garden coffee", icon: "☕", loc: "garden", cost: 12000, love: 8, blurb: "Kilimanjaro coffee under the trees" },
  { id: "race", name: "Angalia mbio", en: "Race night", icon: "🏁", loc: "raceBoulevard", cost: 0, love: 7, blurb: "Petrol, noise, and betting on Zawadi" },
  { id: "coco", name: "Pwani ya Coco", en: "Beach date", icon: "🏖️", loc: "cocoBeach", cost: 8000, love: 12, blurb: "Swimming, volleyball, dafu and sand in everything" },
  { id: "bongoyo", name: "Bongoyo kwa feri", en: "Bongoyo island day", icon: "⛴️", loc: "bongoyoBeach", cost: 30000, love: 16, blurb: "Ferry or your own boat, grilled fish, her blue" },
  { id: "mikumiDate", name: "Machweo ya Mikumi", en: "Mikumi waterhole at sunset", icon: "🦒", loc: "waterhole", cost: 40000, love: 17, blurb: "Giraffes drinking, hippos yawning, nobody in a hurry" },
  { id: "bismarckDate", name: "Jiwe la Bismarck", en: "Bismarck Rock, Mwanza", icon: "🌅", loc: "bismarck", cost: 15000, love: 16, blurb: "The sun going into Lake Victoria, home behind you" },
  { id: "sunsetFlight", name: "Ndege ya machweo", en: "Sunset at the strip", icon: "🛩️", loc: "airstrip", cost: 20000, love: 13, blurb: "Zuhura's strip at golden hour, the coast below" },
];
export const SMS_BANK: Record<string, string[]> = {
  deo: [
    "Ndugu, bajaj inahitaji betri mpya. Betri inahitaji pesa. Pesa inahitaji wewe. 😭",
    "Mama anauliza kama unakula. Nimemwambia ndiyo. Usinifanye mwongo.",
    "Nimeona gari lako la ndoto Posta. Nimepiga picha. Siku moja, ndugu.",
    "Daladala imenigonga tena. Mimi niko sawa, bajaj ina maoni.",
  ],
  salu: [
    "Shujaa! Nina simu, tairi, suti za harusi na habari. Habari ndiyo ghali zaidi.",
    "Chumba cha nyuma kimefunguliwa. Bei za marafiki, kama kawaida. 🔫",
    "Mtu aliuliza kuhusu wewe leo. Nilimuuzia earphones badala yake. Karibu.",
  ],
  mama: [
    "Mtoto, pilau ya Ijumaa iko tayari. Lete Neema. Lete njaa.",
    "Sikukulea ili uruke milo. Njoo ule.",
    "Soko linakusalimia. Wanawake wa matunda wanauliza lini harusi. Sijasema chochote. Bado.",
  ],
  lema: [
    "Baraka. Mji ni mtulivu wiki hii. Ninapenda hivyo. Usiibadilishe.",
    "Daftari langu lina ukurasa wako bado. Ni juu yako kama unakua au unapungua.",
  ],
  zawadi: ["Mbio usiku huu. Lete dau. 🏁", "GT imeuliza kuhusu wewe. Nimeimwambia umeoa soko."],
  amina: ["Salio lako linakua, Baraka. Nina fahari isiyo ya kitaalamu kabisa.", "Kahawa Ijumaa? Ninajua mahali pazuri."],
  raha: ["Ijumaa seti yangu. Jina lako liko mlangoni. 🎧", "Nimetengeneza wimbo wa soko. Wewe ni ubeti wa tatu."],
  pili: ["Gati iko tulivu usiku huu, Baraka. Ukihitaji kontena, unajua bei.", "Watu wako wamekuwa na heshima bandarini. Iendelee hivyo."],
  richi: ["Posta bado ni yangu, mfalme wa soko. Njoo tujadiliane kama watu wazima. 👑"],
  kweka: ["Faili lako linazidi kuwa zito. Njoo tuongee, kabla Lema hajaliona."],
  juma: ["Wimbi ni jema leo, kijana. Samaki wanakusubiri gatini. 🎣", "Dhoruba inakuja wiki hii. Funga boti yako vizuri."],
  zuhura: ["Rubani, anga liko safi. Pete ziko juu ya pwani ukitaka mazoezi. 🛩️", "Mafuta yamejaa, Kipepeo iko tayari. Usichelewe kwa uokoaji."],
  sifa: ["Twiga wako bwawani leo, mtu wa mjini. Kamera tu. 🦒", "Walinzi wamepata waya mpya karibu na lodji. Unakuja?"],
  mrema: ["Mtoto, samaki yuko tayari. Barabara ni ndefu lakini mama ni mama. 🌅", "Lete Neema. Nimeweka sahani yake."],
  elia: ["Kahawa imevunwa, Baraka. Meru inakusubiri. ☕", "Mbio za Mnara wa Saa Ijumaa. Usichelewe."],
  tumaini: ["Zabibu zimeiva, kijana. Dodoma inakusalimia. 🍇"],
  neema: ["Nimekukumbuka. Hiyo ndiyo sababu yote ya ujumbe huu. ❤️", "Gauni la bluu limeuzwa kwa bei kamili! Njoo tusherehekee, mbebaji."],
};
export const REP_TITLES: [number, string][] = [
  [0, "Mgeni — the new man"], [15, "Mtu wa Kariakoo"], [35, "Shujaa wa Soko"],
  [60, "Mfalme wa Barabara"], [90, "Mlinzi wa Bongo City"], [130, "Hadithi — a legend"],
];
export const repTitle = (r: number): string => {
  let t = REP_TITLES[0]?.[1] ?? "";
  for (const [n, s] of REP_TITLES) if (r >= n) t = s;
  return t;
};
