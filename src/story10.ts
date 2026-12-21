// BONGO CITY — Stage 10 data: the 1.0 finish. Post-story epilogue days,
// the remappable keyboard, and the credits. Everything here is original;
// the epilogue is what a man does with a country once nobody is trying
// to take it from him any more.

export const VERSION10 = "BONGO CITY 1.0";
export const VERSION_SUB10 = "Urithi umekamilika · Kariakoo hadi Mwanza";

// ---------------- epilogue: Siku za Uhuru ----------------
// Repeatable post-story events. Each one is a real drive with real stops
// over the GPS, a person waiting at the end of it, and an SMS afterwards
// — because in this country, finishing a favour always starts a
// conversation. `needs` keeps a couple of them honest: the family picnic
// wants a family, and the business rounds want businesses.
export interface Epilogue10 {
  id: string; icon: string; title: string; sub: string; blurb: string;
  pay: number; rep: number;
  stops: { loc: string; name: string }[];
  from: string; sms: string; needs?: "married" | "biz" | "turf";
  lockedWhy?: string;
}
export const EPILOGUE10: Epilogue10[] = [
  {
    id: "soko", icon: "🧺", title: "Siku ya Soko Kuu", sub: "Market day, Kariakoo",
    blurb: "Neema's stall is the anchor of the market now, which means market day is your problem too. Collect the kitenge bolts, walk the rows, and finish with pilau at Mama Nia's like a man with nowhere urgent to be.",
    pay: 180000, rep: 4, from: "neema",
    sms: "Umeona? Soko linaenda hata bila kupigana nalo 😌 Asante kwa leo, mbebaji.",
    stops: [
      { loc: "neemaShop", name: "Chukua vitenge — NEEMA, Kariakoo" },
      { loc: "kariakoo", name: "Tembea mistari ya Soko Kuu" },
      { loc: "clothes", name: "Lipeleke mzigo Kariakoo Fashion" },
      { loc: "mamaLishe", name: "Pilau kwa Mama Nia — umestahili" },
    ],
  },
  {
    id: "deo", icon: "🛺", title: "Mzunguko wa Deo", sub: "One more lap with Deo",
    blurb: "Deo still insists the bajaj is faster than anything Zawadi owns, and he wants witnesses. The stendi, the boulevard, the bridge, and the seawall at the end of it — the whole first day, driven slowly on purpose.",
    pay: 150000, rep: 4, from: "deo",
    sms: "Ndugu, bajaj ilishinda kimya kimya. Zawadi asisikie 😭 Kesho tena?",
    stops: [
      { loc: "bodaStendi", name: "Mkutane stendi — Deo anasubiri" },
      { loc: "daladalaStendi", name: "Salimia daladala stendi" },
      { loc: "bridge", name: "Daraja la Bahari — pole pole safari hii" },
      { loc: "island", name: "Kisiwa cha Taa" },
      { loc: "seawall", name: "Ukuta wa bahari — machweo" },
    ],
  },
  {
    id: "zawadi", icon: "🏁", title: "Heshima ya Zawadi", sub: "Zawadi's honour lap",
    blurb: "No betting, no police, no rival with a grudge. Zawadi wants one clean honour lap of the city she taught you to drive — Customs, the Sprint start, Posta, and back down the boulevard.",
    pay: 220000, rep: 5, from: "zawadi",
    sms: "Safi. Bado si mimi, lakini safi kweli 🏁 Gari lako lina heshima sasa.",
    stops: [
      { loc: "garage", name: "Zawadi Customs — kagua gari" },
      { loc: "raceBoulevard", name: "Boulevard Sprint — mwanzo" },
      { loc: "posta", name: "Posta Mpya" },
      { loc: "garden", name: "Bustani ya Mjini" },
      { loc: "boulevard", name: "Pwani — mwisho wa heshima" },
    ],
  },
  {
    id: "bahari", icon: "⛵", title: "Upepo wa Asubuhi", sub: "Morning wind, the coast",
    blurb: "Juma reads the wind before he reads anything else, and this morning he likes what it says. Marina to the fish market to Coco Beach, with tea where the ferry comes in.",
    pay: 200000, rep: 4, from: "juma",
    sms: "Upepo ulikuwa mzuri leo. Bahari inakujua sasa, mwanangu ⛵",
    stops: [
      { loc: "marina", name: "Marina ya Pwani — Mzee Juma" },
      { loc: "fishMarket", name: "Soko la Samaki" },
      { loc: "cocoBeach", name: "Pwani ya Coco" },
      { loc: "ferryTerminal", name: "Chai gatini — MV Bongoyo inaingia" },
    ],
  },
  {
    id: "msolwa", icon: "🌽", title: "Kijijini Tena", sub: "Back to Msolwa",
    blurb: "Bibi Tatu does not accept 'I was busy building an empire' as an excuse. The well, the school, her maize, and a boot full of whatever she decides you're taking home.",
    pay: 260000, rep: 6, from: "mama",
    sms: "Bibi Tatu amesema umekonda. Nimesema unakula pilau kila siku. Amenikataa 😌",
    stops: [
      { loc: "msolwa", name: "Kijiji cha Msolwa" },
      { loc: "msolwaWell", name: "Kisima cha Msolwa" },
      { loc: "msolwaSchool", name: "Shule ya Msingi Msolwa" },
      { loc: "msolwaFarm", name: "Shamba la Bibi Tatu" },
    ],
  },
  {
    id: "mikumi", icon: "🦁", title: "Walinda Mikumi", sub: "A ranger's round",
    blurb: "Ranger Sifa doesn't need you — she wants the poachers to see whose car does the rounds now. Gate, ranger post, the waterhole at its busiest, and the lodge for the report.",
    pay: 300000, rep: 7, from: "sifa",
    sms: "Wanyama walikuwa watulivu leo. Hiyo ni sifa yako na yangu 🦁 Asante.",
    stops: [
      { loc: "mikumiGate", name: "Lango la Mikumi" },
      { loc: "rangerPost", name: "Kituo cha Walinzi — Sifa" },
      { loc: "waterhole", name: "Bwawa la Mikumi" },
      { loc: "mikumiLodge", name: "Lodji ya Tembo — ripoti" },
    ],
  },
  {
    id: "kaskazini", icon: "🦒", title: "Barabara ya Kaskazini", sub: "The northern road",
    blurb: "Dodoma's vines, Arusha's clock, coffee under Meru, and the viewpoint where Kilimanjaro shows herself if the morning is honest. A long road, driven because you can.",
    pay: 420000, rep: 7, from: "deo",
    sms: "Umeiona Kilimanjaro?? Ndugu, tuma picha. Tuma picha sasa hivi 📸",
    stops: [
      { loc: "vineyard", name: "Mashamba ya Zabibu — Dodoma" },
      { loc: "bunge", name: "Bunge la Tanzania" },
      { loc: "clockTower", name: "Mnara wa Saa — Arusha" },
      { loc: "coffee", name: "Mashamba ya Kahawa" },
      { loc: "meruView", name: "Kilele cha Meru — Kilimanjaro mbali" },
    ],
  },
  {
    id: "nyumbani", icon: "🌅", title: "Kurudi Nyumbani", sub: "Going home, properly",
    blurb: "The whole point of the road, in the end. Mama's house first — always first — then the fish market at Mwaloni, the port, and Bismarck Rock while the lake does its evening trick.",
    pay: 350000, rep: 8, from: "mrema",
    sms: "Nyumba ilikuwa kimya bila wewe. Sasa ina harufu ya samaki na furaha ❤️",
    stops: [
      { loc: "mremaHome", name: "Nyumbani kwa Mama Mrema — kwanza kabisa" },
      { loc: "fishMwanza", name: "Soko la Samaki, Mwaloni" },
      { loc: "mwanzaPort", name: "Bandari ya Mwanza" },
      { loc: "bismarck", name: "Jiwe la Bismarck — machweo" },
    ],
  },
  {
    id: "familia", icon: "💒", title: "Siku ya Familia", sub: "Family day",
    blurb: "Neema packed the basket, the pets have opinions, and Bongoyo is exactly as blue as she promised it would be. The ferry, the beach, the village, and home before the light goes.",
    pay: 240000, rep: 6, from: "neema", needs: "married",
    lockedWhy: "Siku ya familia inahitaji familia — marry Neema first",
    sms: "Leo ilikuwa siku yangu ninayoipenda zaidi mwaka huu ❤️ Usibadilishe chochote.",
    stops: [
      { loc: "ferryTerminal", name: "Gati la Pwani — familia nzima" },
      { loc: "bongoyoBeach", name: "Pwani ya Bongoyo — pikniki" },
      { loc: "bongoyoVillage", name: "Kijiji cha Bongoyo" },
      { loc: "seawall", name: "Ukuta wa bahari — kurudi nyumbani" },
    ],
  },
  {
    id: "biashara", icon: "🏪", title: "Mzunguko wa Biashara", sub: "The owner's rounds",
    blurb: "An owner who never shows up becomes a rumour. The bank, the market, the port and the supermarket — shake hands, check the tills with your own eyes, and let staff see the name on the door walk in.",
    pay: 380000, rep: 6, from: "deo", needs: "biz",
    lockedWhy: "Nunua biashara kwanza — you need at least one business",
    sms: "Wafanyakazi wamesimama ulipoingia. Boss wa kweli sasa, ndugu 💼",
    stops: [
      { loc: "bank", name: "Benki ya Bongo — hesabu" },
      { loc: "kariakoo", name: "Soko Kuu — salamu za mmiliki" },
      { loc: "port", name: "Bandari" },
      { loc: "supermarket", name: "Supermarket — droo na watu" },
      { loc: "hotel", name: "Hoteli ya Bahari" },
    ],
  },
  {
    id: "mitaa", icon: "🚩", title: "Mitaa Imetulia", sub: "Quiet corners",
    blurb: "The corners you fought for are just corners now — kids, chai, somebody's radio. Walk them with the Wana and let everyone see that peace has a face, and it's yours.",
    pay: 280000, rep: 6, from: "deo", needs: "turf",
    lockedWhy: "Shika mitaa mitatu kwanza — hold at least three corners",
    sms: "Hakuna aliyekimbia leo, boss. Watu walisalimia tu. Imekuwa nyumbani 🚩",
    stops: [
      { loc: "hq", name: "Makao ya Wana wa Kariakoo" },
      { loc: "bodaStendi", name: "Boda Boda Stendi" },
      { loc: "warehouse", name: "Ghala la Mwananyamala" },
      { loc: "postaHQ", name: "Posta Mpya" },
      { loc: "hq", name: "Kurudi Makao — chai ya jioni" },
    ],
  },
  {
    id: "barabara", icon: "🛣️", title: "Barabara Kuu, Mara Moja Tena", sub: "The whole highway, once more",
    blurb: "Ubungo to Mwanza in one sitting, the way the story did it — Kibaha pineapples, Morogoro under the Uluguru, Dodoma red earth, and the lake at the end. The longest drive in the game, and the only one that's purely for you.",
    pay: 900000, rep: 12, from: "mrema",
    sms: "Barabara nzima, na umefika salama. Baba yako angekuwa na kiburi sana, mwanangu ❤️",
    stops: [
      { loc: "ubungo", name: "Ubungo — mwanzo wa barabara" },
      { loc: "kibaha", name: "Kibaha — mananasi" },
      { loc: "morogoro", name: "Morogoro — chini ya Uluguru" },
      { loc: "dodoma", name: "Dodoma — mji mkuu" },
      { loc: "arusha", name: "Arusha — chini ya Meru" },
      { loc: "mwanza", name: "Mwanza — Ziwa Victoria" },
      { loc: "bismarck", name: "Jiwe la Bismarck — mwisho wa barabara" },
    ],
  },
];
export const epilogue10 = (id: string) => EPILOGUE10.find((e) => e.id === id);

// ---------------- remappable keyboard ----------------
// `id` is the key the engine has always listened for. Remapping translates
// whatever you press into that key before the game ever sees it, so every
// system from swimming to the heist board honours the new binding.
export interface KeyAction10 { id: string; label: string; sw: string; note: string }
export const KEY_ACTIONS10: KeyAction10[] = [
  { id: "w", label: "Forward · gas", sw: "Mbele", note: "Walk, drive, throttle a boat" },
  { id: "s", label: "Back · brake", sw: "Nyuma", note: "Reverse, brake, swim back" },
  { id: "a", label: "Left", sw: "Kushoto", note: "Steer, wings, rudder" },
  { id: "d", label: "Right", sw: "Kulia", note: "Steer, wings, rudder" },
  { id: "e", label: "Use · doors · vehicles", sw: "Tumia", note: "Every door, car, boat and parachute jump" },
  { id: "t", label: "Story & people", sw: "Hadithi", note: "The gold button: missions, shops, boards" },
  { id: "q", label: "Fight · radio", sw: "Piga", note: "Punch on foot, next station in a car" },
  { id: " ", label: "Jump · handbrake · climb", sw: "Ruka", note: "Also rises in water and in the helicopter" },
  { id: "shift", label: "Sprint", sw: "Kimbia", note: "Run, swim fast" },
  { id: "c", label: "Crouch · dive · descend", sw: "Chuchumaa", note: "Cover on land, ZAMA in the sea" },
  { id: "k", label: "Aim", sw: "Lenga", note: "Right mouse works too" },
  { id: "j", label: "Fire · jerry can", sw: "Risasi", note: "Left mouse fires as well" },
  { id: "r", label: "Reload", sw: "Jaza", note: "" },
  { id: "g", label: "Grenade", sw: "Guruneti", note: "Mzee Komba sells them at night" },
  { id: "h", label: "Horn · field kit", sw: "Honi", note: "Horn in a vehicle, dawa on foot" },
  { id: "b", label: "Bribe Kweka", sw: "Hongo", note: "Stars, erased mid-chase" },
  { id: "v", label: "Camera", sw: "Kamera", note: "Chase, cockpit, hood" },
  { id: "l", label: "Siren", sw: "King'ora", note: "Ambulance and zimamoto" },
  { id: "x", label: "Parachute", sw: "Mwavuli", note: "Open Neema's kitenge chute" },
];
export const keyName10 = (k: string) =>
  k === " " ? "Space" : k === "shift" ? "Shift" : k === "control" ? "Ctrl" : k === "alt" ? "Alt"
    : k.startsWith("arrow") ? `Arrow ${k.slice(5)}` : k.length === 1 ? k.toUpperCase() : k;

// ---------------- credits ----------------
export const CREDITS10: { h: string; rows: [string, string][] }[] = [
  {
    h: "BONGO CITY",
    rows: [
      ["A game by", "Lupin — who asked for Tanzania, properly, and refused every fake door along the way"],
      ["Built with", "Musye, over one long night and ten stages"],
      ["Version", "1.0 — Urithi umekamilika"],
    ],
  },
  {
    h: "Watu wa Bongo City",
    rows: [
      ["Baraka Mrema", "You. One bag, a bus ticket, and a whole country to earn"],
      ["Neema", "Kitenge, ambition, and the best judgement in Kariakoo"],
      ["Deo", "Bajaj, loyalty, and terrible betting instincts"],
      ["Mama Mrema", "Mwanza. The reason the road goes home"],
      ["Zawadi", "Customs, the Boulevard Sprint, and nobody's second place"],
      ["Salu wa Ujanja", "String, cuts, destiny"],
      ["Mzee Juma & Captain Zuhura", "The sea and the sky, taught properly"],
      ["Ranger Sifa", "Mikumi, and photographs instead of hunting"],
      ["Sajini Kweka & Afande Lema", "Both sides of the same star"],
      ["Simba", "The dog who chooses his people"],
    ],
  },
  {
    h: "Hatua kumi · ten stages",
    rows: [
      ["1 · The District", "Kariakoo, daladala, bajaj, the boulevard and the lighthouse"],
      ["2 · The Living City", "People, traffic, polisi, weather"],
      ["3 · Enterable Places", "Every door opens. Families, lifts, haggling, the bank"],
      ["4 · Missions & Story", "Mgeni Mjini — cutscenes, mapenzi, guns, robbing, racing"],
      ["5 · Combat & Crime", "Mitaa, the Wana, heists, SWAT and the helicopter"],
      ["6 · Vehicles Deep", "Zawadi Customs, petrol, cockpits, Bongo Radio"],
      ["7 · Water & Air", "Swimming, dhows, MV Bongoyo, fishing, wings, a kitenge parachute"],
      ["8 · The Bigger Map", "Barabara Kuu: Kibaha to Mwanza, Mikumi, Ukerewe"],
      ["9 · Life Systems", "Houses, businesses, careers, the gym, a wedding, pets"],
      ["10 · 1.0", "Photo mode, trophies, the epilogue, and a game that keeps your saves safe"],
    ],
  },
  {
    h: "Sauti na sanaa",
    rows: [
      ["Voices", "English speech with Swahili subtitles — Lupin's call, because a robot pretending to be Swahili would have been an insult"],
      ["Music & sound", "Every note synthesized in the browser: Bongo Radio's five stations, engines, rain, the market"],
      ["Art", "Original loading paintings, and a Tanzania built from real downloaded 3D models"],
      ["Watu halisi", "Main cast: Microsoft Rocketbox realistic humans (MIT License, © 2020 Microsoft), with blinking, speaking faces. Crowds and every animation: Quaternius Universal Base Characters and Animation Library (CC0), dressed in kanga, kanzu and Kariakoo colours"],
      ["Muziki wa redio", "Real songs from OpenGameArt, each licence checked on its own page: Karibu Watu Wangu by Patrick de Arteaga (CC-BY 4.0, patrickdearteaga.com), Tribal by Of Far Different Nature (CC0), Jungle Jumpin' by Scott Elliott, Funky Dance by FunnyDude, Palm Tree Paradise Party by DavidKBD and Eric Matyas, Long Summer Nights by DavidKBD, Sunset Magic by Tausdei, New Hip Hop Beat and Lazy Saturday by vandalorum, Summer Vibe Jazz by migfus20 (all CC-BY 4.0 unless noted). Your imported songs stay on your device."],
      ["Models", "Realistic cars: Mint (CC0), wheels rebuilt so they steer. Houses, guns and the zebra: Quaternius (CC0); animals and props: Kenney (CC0); helicopter, boda boda and aeroplanes: their CC0 creators, recorded in the licences file"],
      ["Engine", "Three.js in the browser, tuned first for a low-end Android phone in landscape"],
    ],
  },
  {
    h: "Asante",
    rows: [
      ["Tanzania", "Kariakoo, Posta, Kibaha, Msolwa, Morogoro, Mikumi, Dodoma, Arusha, Mwanza and Ukerewe — inspired by real places, named with love, built as ours"],
      ["And you", "For driving the whole road. Karibu nyumbani, Baraka"],
    ],
  },
];
