// BONGO CITY — Stage 5 data: crews, turf, planned heists, and Chapter 2.
// "Mji ni Wetu?" — Kifaru is gone (a cell or a boat, depending on what you
// chose), and a city with no rhino does not stay peaceful. Tembo keeps the
// old boys together, Pili runs the docks, Richi's Posta Kings want downtown
// paved, and Neema is opening a shop with her name on it while you learn
// what holding a city actually costs. Original story, original people.
import type { Line4, Mission4 } from "./story";

// ---------------- crews ----------------
export interface Gang5 {
  id: string; name: string; sw: string; color: string; dark: string;
  leader: string; blurb: string; fighter: string;
}
export const GANGS: Record<string, Gang5> = {
  kariakoo: {
    id: "kariakoo", name: "Wana wa Kariakoo", sw: "Watu wa soko — wewe", color: "#fcd116", dark: "#6e5a06",
    leader: "Baraka Mrema", fighter: "kariakoo",
    blurb: "Porters, boda boys, stall guards and one bajaj driver with a loud horn. You do not collect 'security money' — the market pays you because the market is safe.",
  },
  kifaru: {
    id: "kifaru", name: "Vijana wa Kifaru", sw: "Warithi wa kifaru", color: "#ff5040", dark: "#5c1410",
    leader: "Tembo", fighter: "kifaru",
    blurb: "Kifaru is gone but his Friday collection boys never got the memo. Tembo pays them from a betting-shop safe and tells them the rhino is coming back.",
  },
  bandari: {
    id: "bandari", name: "Bandari Crew", sw: "Watu wa gati", color: "#2ee6c8", dark: "#0a4a42",
    leader: "Pili wa Bandari", fighter: "bandari",
    blurb: "Dockers, crane men and night-shift guards. Pili decides which containers move and which ones get lost. They respect strength and they keep receipts.",
  },
  posta: {
    id: "posta", name: "Wafalme wa Posta", sw: "Matajiri wa mjini kati", color: "#c99aff", dark: "#3a2466",
    leader: "Richi Mtui", fighter: "posta",
    blurb: "Betting money, rooftop parties and gold chains with their own security. Richi thinks Kariakoo is a car park that has not been paved yet.",
  },
};

// ---------------- turf ----------------
// Rectangles tile the district so the city map reads like a real turf map.
// (cx, cz) is the corner the crews actually stand on.
export interface Turf5 {
  id: string; name: string; sw: string; cx: number; cz: number;
  x0: number; x1: number; z0: number; z1: number;
  owner: string; income: number; strength: number; blurb: string;
}
export const TURFS: Turf5[] = [
  { id: "kariakoo", name: "Kariakoo — Soko Kuu", sw: "Nyumbani", cx: 30, cz: 30, x0: -2, x1: 68, z0: -2, z1: 68, owner: "kariakoo", income: 42000, strength: 3, blurb: "The market itself. Mama Nia's pilau, Neema's cloth, and every trader who watched you refuse to pay on a Friday." },
  { id: "upanga", name: "Upanga", sw: "Maduka ya kubeti", cx: 30, cz: -60, x0: -2, x1: 68, z0: -178, z1: -2, owner: "kifaru", income: 38000, strength: 3, blurb: "Kifaru Betting and the garden square. Tembo's boys still do the rounds here out of habit and spite." },
  { id: "posta", name: "Posta Mpya", sw: "Minara na pesa", cx: -90, cz: -90, x0: -178, x1: -2, z0: -178, z1: -2, owner: "posta", income: 56000, strength: 4, blurb: "Towers, banks and Richi's rooftop. The richest corner in the city and the hardest to hold." },
  { id: "bandari", name: "Bandari", sw: "Gati na makontena", cx: 95, cz: 150, x0: 68, x1: 135, z0: 92, z1: 182, owner: "bandari", income: 52000, strength: 4, blurb: "Cranes, containers and night money. Pili's crew works the docks the way the tide works the beach." },
  { id: "pwani", name: "Pwani — Boulevard", sw: "Baa, hoteli, Neema", cx: 107, cz: 30, x0: 68, x1: 135, z0: -2, z1: 92, owner: "bandari", income: 46000, strength: 3, blurb: "The coast road: Bar ya Pwani, the hotel, and the shop with Neema's name going up in lights." },
  { id: "mwananyamala", name: "Mwananyamala", sw: "Ghala na nyumba", cx: -60, cz: 120, x0: -178, x1: 68, z0: 68, z1: 182, owner: "kifaru", income: 30000, strength: 2, blurb: "Warehouses and family streets. Quiet money, and Mzee Komba sells after dark two roads over." },
  { id: "bustani", name: "Bustani ya Magharibi", sw: "Bustani na hospitali", cx: -90, cz: 30, x0: -178, x1: -2, z0: -2, z1: 68, owner: "posta", income: 32000, strength: 2, blurb: "The park and the hospital streets. Richi's boys tax the boda stendi and call it rent." },
  { id: "daraja", name: "Daraja la Bahari", sw: "Daraja na kisiwa", cx: 107, cz: -60, x0: 68, x1: 235, z0: -178, z1: -2, owner: "kifaru", income: 40000, strength: 3, blurb: "The bridge toll that nobody official collects, plus the lighthouse island. Whoever holds the bridge holds the getaway." },
];
export const turfById = (id: string): Turf5 => TURFS.find((t) => t.id === id) ?? TURFS[0] as Turf5;

// ---------------- planned heists ----------------
export interface Heist5 {
  id: string; name: string; sw: string; loc: string; drop: string;
  loot: number; hold: number; waves: number; heat: number; cooldown: number;
  blurb: string; camLabel: string; vaultLabel: string;
}
export const HEISTS: Heist5[] = [
  {
    id: "benki", name: "Benki ya Bongo — Hazina", sw: "Chumba cha hazina, usiku", loc: "bank", drop: "warehouse",
    loot: 6800000, hold: 20, waves: 3, heat: 430, cooldown: 60,
    blurb: "The real vault, not the counter. Payroll for the whole port sits in there on Thursday nights, and Amina's shift pattern is not the secret she thinks it is.",
    camLabel: "Cut the bank cameras", vaultLabel: "Hold the vault hall while the bags fill",
  },
  {
    id: "kontena", name: "Kontena la Bandari", sw: "Mzigo usioandikwa", loc: "port", drop: "saluYard",
    loot: 4400000, hold: 16, waves: 3, heat: 360, cooldown: 48,
    blurb: "A container that does not exist, full of phones that do not exist either. Pili's people will notice. So will the harbour polisi.",
    camLabel: "Blind the harbour cameras", vaultLabel: "Empty the container into the bags",
  },
  {
    id: "betting", name: "Kifaru Betting — Makao", sw: "Pesa za Ijumaa za Tembo", loc: "betting", drop: "hq",
    loot: 3600000, hold: 15, waves: 2, heat: 320, cooldown: 40,
    blurb: "Tembo keeps the old collection money in the betting HQ safe. It was the traders' money first. Mama Nia calls this one 'a refund with noise'.",
    camLabel: "Kill the betting-shop alarm", vaultLabel: "Crack the HQ safe",
  },
  {
    id: "hoteli", name: "Hoteli ya Bahari — Sefo", sw: "Harusi ya matajiri", loc: "hotel", drop: "warehouse",
    loot: 5200000, hold: 18, waves: 3, heat: 400, cooldown: 54,
    blurb: "A wedding weekend: gold, watches and envelope money in the manager's safe. Richi is a guest. He will take it personally, which Salu counts as a bonus.",
    camLabel: "Loop the hotel cameras", vaultLabel: "Open the manager's safe",
  },
];
export interface CrewPick { id: string; name: string; role: string; cut: number; skill: number; note: string }
export const HEIST_CREW: Record<string, CrewPick[]> = {
  driver: [
    { id: "zawadi", name: "Zawadi 'Zee'", role: "Dereva", cut: 12, skill: 5, note: "Her GT, her roads. The polisi lose a star just watching her leave." },
    { id: "manka", name: "Manka", role: "Dereva", cut: 8, skill: 4, note: "Boulevard rival, steady hands, a clean sports car with no history." },
    { id: "deo", name: "Deo", role: "Dereva", cut: 5, skill: 3, note: "Your brother. Cheap, loyal, and he brings a sedan he swears is fast." },
  ],
  tech: [
    { id: "amina", name: "Amina (ndani)", role: "Mtaalamu", cut: 14, skill: 5, note: "Shift patterns, camera blind spots, vault timing. The vault opens fast and quiet." },
    { id: "salu", name: "Salu wa Ujanja", role: "Mtaalamu", cut: 10, skill: 4, note: "His cousin installed half the alarms in this city. Probably. Mostly." },
    { id: "juma", name: "Juma wa Simu", role: "Mtaalamu", cut: 6, skill: 3, note: "Repairs phones in Kariakoo, watches heist videos at night. Slow hands, small cut." },
  ],
  gunman: [
    { id: "pili", name: "Pili wa Bandari", role: "Mpiganaji", cut: 12, skill: 5, note: "Dock-crew calm with a rifle. Doors stay held while she is on them." },
    { id: "tembojr", name: "Tembo Jr", role: "Mpiganaji", cut: 7, skill: 4, note: "No relation, he insists. Big, loud, and genuinely good in a doorway." },
    { id: "wana", name: "Wana wako", role: "Mpiganaji", cut: 4, skill: 3, note: "Your own Kariakoo boys. They would follow you anywhere; the cut stays in the market." },
  ],
};

// ---------------- black market & payoffs ----------------
export const DEALER_ITEMS = [
  { id: "plates", icon: "🪪", name: "Namba za uongo", en: "Ghost plates", price: 220000, note: "Swap plates mid-chase from the phone: two stars forget your car." },
  { id: "kit", icon: "🩹", name: "Dawa za haraka", en: "Field kit", price: 60000, note: "Stitch yourself up anywhere. +60 afya, no hospital questions." },
  { id: "armor2", icon: "🦺", name: "Kizibao cha jeshi", en: "Army plate carrier", price: 320000, note: "Full armour, Komba's own old stock. He checks the straps himself." },
  { id: "ammo", icon: "📦", name: "Sanduku la risasi", en: "Ammo crate", price: 260000, note: "Every gun you own, refilled deep. No receipt, no small talk." },
];

// ---------------- Chapter 2 ----------------
const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });
const C2 = (n: number) => `Chapter 2 · ${n} of 9`;

export const MISSIONS2: Mission4[] = [
  {
    id: "ramani", title: "Ramani ya Mji", sub: C2(1), giver: "deo", marker: "hq",
    letter: "D", color: "#3ddc8e", reward: 150000, rep: 8,
    brief: { en: "Deo has drawn the city on Mama Nia's tablecloth. Four colours, and only one of them is yours.", sw: "Deo amechora mji kwenye kitambaa cha meza cha Mama Nia. Rangi nne, na moja tu ni yako." },
    steps: [
      { k: "scene", scene: {
        title: "RAMANI YA MJI", sub: "Chapter 2 — Mji ni Wetu?", cast: ["deo", "mama"], loc: "hq",
        lines: [
          ln("deo", "Yellow is us. Kariakoo. Red is Tembo — Kifaru's boys never went home, they just changed who pays them.", "Njano ni sisi. Kariakoo. Nyekundu ni Tembo — vijana wa Kifaru hawakuenda nyumbani, walibadili tu anayewalipa.", { pose: "point", shot: "wide" }),
          ln("deo", "Green-blue is Pili at the port. Purple is Richi and his Posta Kings, who wear gold chains to a knife fight.", "Kijani-bluu ni Pili bandarini. Zambarau ni Richi na Wafalme wake wa Posta, wanaovaa minyororo ya dhahabu kwenye mapigano ya visu.", { pose: "point" }),
          ln("baraka", "We saved the market so three other people could tax it?", "Tuliokoa soko ili watu wengine watatu waweze kulitisha kodi?", { pose: "talk", shot: "ots" }),
          ln("mama", "A city with no rhino does not become peaceful, mtoto. It becomes available. The traders are asking one question: is Baraka a wall, or was he weather?", "Mji usio na kifaru hauwi wa amani, mtoto. Unakuwa wazi. Wafanyabiashara wanauliza swali moja: Baraka ni ukuta, au alikuwa hali ya hewa?", { pose: "point", shot: "close" }),
          { choice: { id: "ramani", who: "mama", prompt: { en: "\"Well? Wall or weather?\"", sw: "\"Basi? Ukuta au hali ya hewa?\"" }, options: [
            { id: "wall", en: "\"A wall. Kariakoo pays nobody but itself.\"", sw: "\"Ukuta. Kariakoo hailipi mtu yeyote ila yenyewe.\"", flag: "ch2Wall", rep: 6, reply: [
              ln("mama", "Then eat first. Walls in this family do not skip pilau.", "Basi kula kwanza. Kuta katika familia hii haziruki pilau.", { pose: "laugh" })] },
            { id: "king", en: "\"Neither. The whole map, Mama. All of it.\"", sw: "\"Hakuna. Ramani yote, Mama. Yote kabisa.\"", flag: "ch2King", rep: 4, reply: [
              ln("deo", "ALL of it?! Brother, I drew that map as a warning, not a shopping list!", "YOTE kabisa?! Ndugu, nilichora ramani hiyo kama onyo, si orodha ya manunuzi!", { pose: "laugh", shot: "close" })] },
          ] } },
          ln("deo", "Bad timing for speeches — Tembo's boys are at the market gate right now, collecting 'arrears'.", "Muda mbaya wa hotuba — vijana wa Tembo wako langoni mwa soko sasa hivi, wanakusanya 'madeni'.", { pose: "angry", shot: "low" }),
        ] } },
      { k: "do", join: "deo", crew: 1, toast: "🚩 Wana wa Kariakoo: mtu wako wa kwanza anajiunga — your first crew member follows you" },
      { k: "turf", turf: "kariakoo", defend: true, label: { en: "Hold Kariakoo — break the collection", sw: "Shika Kariakoo — vunja makusanyo" }, cp: true },
      { k: "scene", scene: {
        cast: ["deo", "mama", "neema"], loc: "hq", mood: "sunset",
        lines: [
          ln("neema", "I heard it from the cloth stalls. 'The wall held.' You have a nickname with architecture now.", "Nimesikia kutoka maduka ya nguo. 'Ukuta umeshikilia.' Sasa una jina la utani lenye usanifu.", { pose: "laugh", shot: "ots" }),
          ln("baraka", "Deo drew me a map, Neema. Eight corners. I only want the ones that keep your shop safe.", "Deo amenichorea ramani, Neema. Kona nane. Nataka tu zile zinazolinda duka lako.", { pose: "talk" }),
          ln("neema", "That is how it starts, mbebaji. 'Only the safe ones.' Then the map is all yellow and I am married to a flag.", "Hivyo ndivyo inavyoanza, mbebaji. 'Zile salama tu.' Halafu ramani yote ni njano na nimeolewa na bendera.", { shot: "close" }),
          ln("mama", "She is not wrong and neither are you. Hold the market, Baraka. Let the city come to you — it will.", "Hajakosea na wewe pia hujakosea. Shika soko, Baraka. Uache mji ukujie — utakuja.", { pose: "point", shot: "dolly" }),
        ] } },
      { k: "do", love: ["neema", 5], sms: ["deo", "Ramani iko kwenye simu yako sasa — Mitaa 🚩 Kona nane, rangi nne. Chagua vita vyako, ndugu."] },
    ],
    unlocks: "The turf map is open: eight corners, four crews, territory income, and your own Wana wa Kariakoo who follow and fight beside you.",
  },
  {
    id: "duka", title: "Jina Lake Kwenye Taa", sub: C2(2), giver: "neema", marker: "neemaBoulevard",
    letter: "♥", color: "#ff7ab0", reward: 120000, rep: 8,
    brief: { en: "NEEMA opens on the boulevard this week. Richi's Posta Kings have sent a 'congratulations' invoice.", sw: "NEEMA inafunguliwa pwani wiki hii. Wafalme wa Posta wa Richi wametuma ankara ya 'hongera'." },
    steps: [
      { k: "scene", scene: {
        title: "JINA LAKE KWENYE TAA", sub: "Her name, earned", cast: ["neema"], loc: "neemaBoulevard", mood: "sunset",
        lines: [
          ln("neema", "Look at it. Six letters and a light bill I will complain about forever. NEEMA. No mall, no Kifaru, no corner begged for.", "Litazame. Herufi sita na bili ya umeme nitakayolalamikia milele. NEEMA. Hakuna mall, hakuna Kifaru, hakuna kona iliyoombwa.", { pose: "point", shot: "wide" }),
          ln("baraka", "I told him your name would go up because you earned it. I did not know it would be this beautiful.", "Nilimwambia jina lako litapanda kwa sababu umelichuma. Sikujua lingekuwa zuri hivi.", { act: "hands", shot: "two" }),
          ln("neema", "Do not make me cry in front of my own sign... Baraka. Richi's boys came this morning. 'Boulevard protection.' Two hundred thousand a month, or the glass learns a lesson.", "Usinifanye nilie mbele ya bango langu... Baraka. Vijana wa Richi walikuja asubuhi. 'Ulinzi wa pwani.' Laki mbili kwa mwezi, au kioo kitajifunza somo.", { pose: "sad", shot: "close" }),
          { choice: { id: "duka", who: "neema", prompt: { en: "She is watching what kind of man the map is making.", sw: "Anaangalia ramani inakufanya mtu wa aina gani." }, options: [
            { id: "together", en: "\"We answer together. Your shop, your call — I am the shoulders.\"", sw: "\"Tunajibu pamoja. Duka lako, uamuzi wako — mimi ni mabega.\"", flag: "neemaPartner", love: ["neema", 12], reply: [
              ln("neema", "Then my call is: nobody taxes NEEMA. Go and be shoulders, Baraka. Come back un-bled-on.", "Basi uamuzi wangu ni: hakuna anayetisha kodi NEEMA. Nenda uwe mabega, Baraka. Rudi bila damu.", { act: "kiss", shot: "close" })] },
            { id: "war", en: "\"Pwani becomes ours tonight. Problem solved permanently.\"", sw: "\"Pwani inakuwa yetu usiku huu. Tatizo limetatuliwa kabisa.\"", flag: "neemaWar", love: ["neema", 4], rep: 5, reply: [
              ln("neema", "There it is. The flag talking. ...Fine. But you are opening this shop with me on Friday, flag or no flag.", "Hiyo hapo. Bendera inazungumza. ...Sawa. Lakini utafungua duka hili nami Ijumaa, bendera au la.", { pose: "talk" })] },
          ] } },
        ] } },
      { k: "fight", loc: "neemaBoulevard", n: 5, guns: true, gang: "posta", waves: 1, label: { en: "The Posta Kings come for the glass", sw: "Wafalme wa Posta wanakuja kwa kioo" }, cp: true },
      { k: "scene", scene: {
        cast: ["richi", "neema"], loc: "neemaBoulevard", mood: "night",
        lines: [
          ln("richi", "Baraka Mrema. You broke five of my boys over a dress shop. Do you know what downtown calls that? Romance with a body count.", "Baraka Mrema. Umevunja vijana wangu watano kwa ajili ya duka la gauni. Unajua mjini kati inaita hilo nini? Mapenzi yenye maiti.", { act: "walkin", shot: "low" }),
          ln("neema", "It is not a dress shop, Richi. It is a label. And your invoice is in the bin where your taste lives.", "Si duka la gauni, Richi. Ni lebo. Na ankara yako iko kwenye takataka mahali ladha yako inapoishi.", { pose: "angry", shot: "ots" }),
          ln("richi", "Hah! She has teeth. Keep the boulevard warm for me, lovebirds. Posta does not forget an unpaid bill.", "Hah! Ana meno. Niwekeeni pwani moto, wapenzi. Posta haisahau bili isiyolipwa.", { pose: "laugh", shot: "dolly" }),
        ] } },
      { k: "do", join: "neema" },
      { k: "goto", loc: "seawall", r: 6, label: { en: "Dafu at the seawall, like the first inspection", sw: "Dafu ukutani mwa bahari, kama ukaguzi wa kwanza" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "seawall", mood: "night",
        lines: [
          ln("neema", "Friday we cut the ribbon. My aunt, Mama, the whole market. I need you there in a shirt I made, not a war you won.", "Ijumaa tunakata utepe. Shangazi yangu, Mama, soko zima. Nakuhitaji hapo kwenye shati nililotengeneza, si vita ulivyoshinda.", { act: "hands", shot: "two" }),
          ln("baraka", "I will be there before the ribbon is. That is a promise the map does not get to vote on.", "Nitakuwa hapo kabla ya utepe. Hiyo ni ahadi ambayo ramani haipigi kura.", { act: "kiss", shot: "orbit" }),
        ] } },
      { k: "do", leave: "neema", love: ["neema", 14], sms: ["richi", "Bili bado iko wazi, mfalme wa soko. 👑 — R"] },
    ],
    unlocks: "NEEMA is open on the boulevard — and Richi Mtui now knows exactly whose glass he cannot touch.",
  },
  {
    id: "komba", title: "Mzee wa Giza", sub: C2(3), giver: "salu", marker: "saluYard",
    letter: "S", color: "#38b6d8", reward: 100000, rep: 6,
    brief: { en: "Salu admits there are things even his back room does not stock. For those, there is Mzee Komba — after dark, cash only.", sw: "Salu anakiri kuna vitu hata chumba chake cha nyuma hakiweki. Kwa hivyo, kuna Mzee Komba — baada ya giza, pesa taslimu tu." },
    steps: [
      { k: "scene", scene: {
        title: "MZEE WA GIZA", sub: "What Salu won't sell", cast: ["salu"], loc: "saluYard", mood: "night", time: 20.6,
        lines: [
          ln("salu", "Shujaa, my back room is a family business. Pistols, yes. But long rifles? Grenades? I have a reputation to protect and a cousin to invent.", "Shujaa, chumba changu cha nyuma ni biashara ya familia. Bastola, ndiyo. Lakini rifeli ndefu? Maguruneti? Nina sifa ya kulinda na binamu wa kubuni.", { pose: "talk", shot: "ots" }),
          ln("baraka", "Who sells the serious metal, Salu?", "Nani anauza chuma kizito, Salu?", { pose: "talk" }),
          ln("salu", "Mzee Komba. Ex-army storeman, warehouse in Mwananyamala, opens when the street lights give up. Do not haggle, do not joke, and for God's sake do not mention my cousin.", "Mzee Komba. Mhifadhi wa zamani wa jeshi, ghala Mwananyamala, anafungua taa za barabarani zinapokata tamaa. Usibembeleze, usitanie, na kwa ajili ya Mungu usimtaje binamu yangu.", { pose: "point", shot: "close" }),
        ] } },
      { k: "goto", loc: "warehouse", r: 6, label: { en: "Mzee Komba's warehouse, after dark", sw: "Ghala la Mzee Komba, baada ya giza" }, cp: true },
      { k: "scene", scene: {
        cast: ["komba"], loc: "warehouse", mood: "night",
        lines: [
          ln("komba", "You walk like a porter and stand like a soldier. Salu sent you, which means you are either rich or in trouble.", "Unatembea kama mbebaji na unasimama kama mwanajeshi. Salu amekutuma, maana yake wewe ni tajiri au uko matatani.", { pose: "guard", shot: "low" }),
          ln("baraka", "Three crews want my market, mzee. I would rather answer them from far away.", "Vikundi vitatu vinataka soko langu, mzee. Ningependelea kuwajibu kutoka mbali.", { pose: "greet" }),
          ln("komba", "Hm. Honest. The long rifle teaches patience; the grenade teaches everybody else. Ghost plates, field kits, army armour — I keep a clean shop for dirty times.", "Hm. Mwaminifu. Rifeli ndefu inafundisha subira; guruneti inawafundisha wengine wote. Namba za uongo, dawa, kizibao cha jeshi — naweka duka safi kwa nyakati chafu.", { pose: "point", shot: "close" }),
          ln("komba", "Take these on the house, and hear an old man: a sniper is a promise you make once. Do not waste it on pride.", "Chukua hizi bure, na msikilize mzee: snaipa ni ahadi unayoitoa mara moja. Usiipoteze kwa kiburi.", { pose: "pay" }),
        ] } },
      { k: "do", weapon: "grenade", ammo: 6, flag: "metKomba", toast: "💣 Maguruneti — throw with FIRE. Komba's shop opens every night." },
      { k: "fight", loc: "warehouse", n: 4, guns: true, gang: "kifaru", label: { en: "Tembo's boys followed you — teach them distance", sw: "Vijana wa Tembo wamekufuata — wafundishe umbali" }, cp: true },
      { k: "scene", scene: {
        cast: ["komba"], loc: "warehouse", mood: "night",
        lines: [
          ln("komba", "Loud, but alive. Come back with cash and I will sell you the long rifle. Come back with police and I was never here.", "Kelele, lakini hai. Rudi na pesa taslimu nitakuuzia rifeli ndefu. Rudi na polisi na sikuwahi kuwa hapa.", { shot: "dolly" }),
        ] } },
    ],
    unlocks: "Mzee Komba's night market is open: sniper rifle, grenades, panga and rungu, ghost plates, field kits and army armour.",
  },
  {
    id: "pili", title: "Malkia wa Gati", sub: C2(4), giver: "deo", marker: "port",
    letter: "P", color: "#2ee6c8", reward: 220000, rep: 10,
    brief: { en: "Pili runs the docks and has asked for you by name. At the port, an invitation and an ambush use the same envelope.", sw: "Pili anaendesha gati na amekuomba kwa jina. Bandarini, mwaliko na uvamizi hutumia bahasha moja." },
    steps: [
      { k: "scene", scene: {
        title: "MALKIA WA GATI", sub: "The queen of the docks", cast: ["pili", "deo"], loc: "port", mood: "sunset",
        lines: [
          ln("pili", "Baraka Mrema. My cranes watched you fight Tembo in this yard. You bleed politely. I respect that.", "Baraka Mrema. Kreni zangu zilikuona ukipigana na Tembo uwanjani hapa. Unatoa damu kwa adabu. Naheshimu hilo.", { act: "walkin", shot: "wide" }),
          ln("baraka", "Pili wa Bandari. Deo says containers ask your permission.", "Pili wa Bandari. Deo anasema makontena yanaomba ruhusa yako.", { pose: "greet" }),
          ln("pili", "Tembo wants my docks for his collections. Richi wants them for his imports. You want your market left alone. Two of those three can be true, if you are clever.", "Tembo anataka gati yangu kwa makusanyo yake. Richi anaitaka kwa uagizaji wake. Wewe unataka soko lako liachwe. Mbili kati ya tatu zinaweza kuwa kweli, ukiwa mwerevu.", { pose: "point", shot: "ots" }),
          { choice: { id: "pili", who: "pili", prompt: { en: "\"Alliance, or do we let the map decide?\"", sw: "\"Muungano, au tunaiacha ramani iamue?\"" }, options: [
            { id: "ally", en: "\"Alliance. Your docks, my market, Tembo's problem.\"", sw: "\"Muungano. Gati yako, soko langu, tatizo la Tembo.\"", flag: "piliAlly", rep: 8, reply: [
              ln("pili", "Clever porter. Then prove it: Tembo's boys are shaking down my night shift right now. Bleed politely for me.", "Mbebaji mwerevu. Basi thibitisha: vijana wa Tembo wanawanyang'anya wafanyakazi wangu wa usiku sasa hivi. Toa damu kwa adabu kwa ajili yangu.", { act: "handshake", shot: "close" })] },
            { id: "war", en: "\"The docks feed the market, Pili. The map decides.\"", sw: "\"Gati inalisha soko, Pili. Ramani inaamua.\"", flag: "piliWar", rep: 5, reply: [
              ln("pili", "Honest, at least. Come and take my cranes then, wall. They are heavier than they look.", "Mwaminifu, angalau. Njoo uchukue kreni zangu basi, ukuta. Ni nzito kuliko zinavyoonekana.", { pose: "angry", shot: "close" })] },
          ] } },
        ] } },
      { k: "fight", when: "piliAlly", loc: "port", n: 6, guns: true, gang: "kifaru", waves: 1, label: { en: "Clear Tembo's boys off Pili's night shift", sw: "Ondoa vijana wa Tembo kwa wafanyakazi wa Pili" }, cp: true },
      { k: "turf", unless: "piliAlly", turf: "bandari", label: { en: "Take the Bandari docks", sw: "Chukua gati la Bandari" }, cp: true },
      { k: "scene", scene: {
        cast: ["pili", "deo"], loc: "port", mood: "night",
        lines: [
          ln("pili", "The yard is quiet and my shift goes home paid. Whatever colour the map says, Baraka, the docks owe you one real favour.", "Uwanja ni mtulivu na wafanyakazi wangu wanaenda nyumbani wamelipwa. Rangi yoyote ramani inayosema, Baraka, gati inakudai fadhili moja ya kweli.", { pose: "talk", shot: "two" }),
          ln("deo", "A favour from Pili wa Bandari! Brother, that is better than money. Money does not own cranes.", "Fadhili kutoka Pili wa Bandari! Ndugu, hiyo ni bora kuliko pesa. Pesa haina kreni.", { pose: "laugh" }),
          ln("pili", "Spend it well. And tell Neema her blue dress reached the docks. Every woman on the night shift wants one.", "Itumie vizuri. Na mwambie Neema gauni lake la bluu limefika gatini. Kila mwanamke wa zamu ya usiku anataka moja.", { shot: "dolly" }),
        ] } },
      { k: "do", sms: ["pili", "Gati inakudai fadhili, Baraka. Nitakumbuka. — Pili"] },
    ],
    unlocks: "The docks respect you. Pili will ride on planned heists — for a cut, because respect is not rent.",
  },
  {
    id: "mpango2", title: "Bodi ya Mpango", sub: C2(5), giver: "salu", marker: "saluYard",
    letter: "S", color: "#38b6d8", reward: 200000, rep: 10,
    brief: { en: "Tembo's betting safe is full of the traders' Friday money. Salu has a planning board, a crew list, and far too much confidence.", sw: "Sefo ya kubeti ya Tembo imejaa pesa za Ijumaa za wafanyabiashara. Salu ana bodi ya mpango, orodha ya timu, na ujasiri mwingi mno." },
    steps: [
      { k: "scene", scene: {
        title: "BODI YA MPANGO", sub: "A refund, with noise", cast: ["salu", "zawadi", "deo"], loc: "saluYard",
        lines: [
          ln("salu", "Behold! The board! Targets, approaches, crew cuts — driver, tech, gunman. We are professionals now, shujaa. I even bought string.", "Tazama! Bodi! Malengo, njia, sehemu za timu — dereva, mtaalamu, mpiganaji. Sasa sisi ni wataalamu, shujaa. Hata nimenunua uzi.", { pose: "celebrate", shot: "wide" }),
          ln("zawadi", "He pinned my photo under 'driver, expensive'. I am keeping the photo and the percentage.", "Amebandika picha yangu chini ya 'dereva, ghali'. Ninabaki na picha na asilimia.", { pose: "laugh", shot: "ots" }),
          ln("baraka", "First target is Tembo's betting HQ. That safe is the traders' money. We take it clean and Kariakoo sees most of it again.", "Lengo la kwanza ni makao ya kubeti ya Tembo. Sefo hiyo ni pesa za wafanyabiashara. Tunaichukua safi na Kariakoo inaona nyingi tena.", { pose: "point" }),
          { choice: { id: "bodi", who: "salu", prompt: { en: "\"Quiet or loud, boss? The board demands drama.\"", sw: "\"Kimya au kelele, bosi? Bodi inadai tamthilia.\"" }, options: [
            { id: "quiet", en: "\"Quiet. Cameras first, nobody heroic.\"", sw: "\"Kimya. Kamera kwanza, hakuna shujaa.\"", flag: "heistQuiet", love: ["neema", 5], reply: [
              ln("deo", "Quiet! I will whisper the whole getaway. Zawadi, can a GT whisper?", "Kimya! Nitanong'ona uokaji wote. Zawadi, GT inaweza kunong'ona?", { pose: "laugh" })] },
            { id: "loud", en: "\"Loud. Let Tembo hear his Fridays leaving.\"", sw: "\"Kelele. Mwache Tembo asikie Ijumaa zake zikiondoka.\"", flag: "heistLoud", rep: 6, reply: [
              ln("zawadi", "Finally, a plan with an engine in it. I will keep her warm.", "Hatimaye, mpango wenye injini ndani yake. Nitaimweka moto.", { pose: "celebrate" })] },
          ] } },
          ln("salu", "Crew is set for this one: Zawadi drives, I sweet-talk the alarm, Pili holds the door. After tonight, the board is yours — bank vault, port container, hotel safe.", "Timu imewekwa kwa hii: Zawadi anaendesha, mimi nabembeleza kengele, Pili anashika mlango. Baada ya usiku huu, bodi ni yako — hazina ya benki, kontena, sefo ya hoteli.", { pose: "point", shot: "dolly" }),
        ] } },
      { k: "heist5", heistId: "betting", label: { en: "The betting HQ heist", sw: "Wizi wa makao ya kubeti" }, cp: true },
      { k: "scene", scene: {
        cast: ["mama", "salu", "deo"], loc: "hq", mood: "sunset",
        lines: [
          ln("mama", "The fruit women found envelopes under their stalls this morning. 'Friday money, returned.' You are becoming a story people tell their children, mtoto. Be careful which kind.", "Wanawake wa matunda wamepata bahasha chini ya maduka yao asubuhi. 'Pesa za Ijumaa, zimerejeshwa.' Unakuwa hadithi watu wanawaambia watoto wao, mtoto. Kuwa mwangalifu aina gani.", { pose: "point", shot: "two" }),
          ln("salu", "The board works! String and all! Bank vault next, shujaa — pick your crew, pick your cuts, and try not to hire my cousin.", "Bodi inafanya kazi! Uzi na vyote! Hazina ya benki inayofuata, shujaa — chagua timu yako, chagua sehemu, na jaribu usimwajiri binamu yangu.", { pose: "celebrate" }),
        ] } },
    ],
    unlocks: "Salu's planning board is yours: four multi-phase heists, quiet or loud, with a driver, a tech and a gunman who all take their cut.",
  },
  {
    id: "kweka", title: "Faili Zito", sub: C2(6), giver: "lema", marker: "station",
    letter: "L", color: "#8ab4ff", reward: 180000, rep: 8,
    brief: { en: "Inspector Lema's file on you is getting heavy. Sergeant Kweka sells lighter files — and Lema wants to watch him do it.", sw: "Faili la Inspekta Lema kukuhusu linazidi kuwa zito. Sajini Kweka anauza mafaili mepesi — na Lema anataka kumtazama akifanya." },
    steps: [
      { k: "scene", scene: {
        title: "FAILI ZITO", sub: "The heavy file", cast: ["lema"], loc: "station",
        lines: [
          ln("lema", "Turf wars, a betting safe, grenades in Mwananyamala. Your file needs its own shelf now, Baraka.", "Vita vya mitaa, sefo ya kubeti, maguruneti Mwananyamala. Faili lako linahitaji rafu yake sasa, Baraka.", { pose: "guard", shot: "ots" }),
          ln("baraka", "And yet I am drinking your station chai instead of wearing your handcuffs.", "Na bado nakunywa chai ya kituo chako badala ya kuvaa pingu zako.", { pose: "talk" }),
          ln("lema", "Because Sergeant Kweka is worse. He sells forgotten files and quiet weeks to every crew in the city. Tembo pays him. Richi pays him. I need him taking money where I can see it.", "Kwa sababu Sajini Kweka ni mbaya zaidi. Anauza mafaili yaliyosahaulika na wiki tulivu kwa kila kikundi mjini. Tembo anamlipa. Richi anamlipa. Namhitaji akichukua pesa mahali ninapoweza kuona.", { pose: "point", shot: "close" }),
          { choice: { id: "kweka", who: "lema", prompt: { en: "\"You would be the buyer. Once.\"", sw: "\"Wewe ungekuwa mnunuzi. Mara moja.\"" }, options: [
            { id: "help", en: "\"Once. Then my shelf gets lighter too.\"", sw: "\"Mara moja. Halafu rafu yangu pia inakuwa nyepesi.\"", flag: "lemaDeal", rep: 6, reply: [
              ln("lema", "Deal. Do not enjoy it, Baraka. Men who enjoy Kweka become his.", "Mkataba. Usifurahie, Baraka. Wanaume wanaomfurahia Kweka wanakuwa wake.", { pose: "talk" })] },
            { id: "own", en: "\"I will meet him. What I buy is my business.\"", sw: "\"Nitakutana naye. Ninachonunua ni biashara yangu.\"", flag: "kwekaOwn", rep: 3, reply: [
              ln("lema", "There is the rhino in you, mtoto wa soko. I will be watching either way.", "Huyo hapo kifaru ndani yako, mtoto wa soko. Nitakuwa nikitazama vyovyote.", { pose: "angry" })] },
          ] } },
        ] } },
      { k: "goto", loc: "garden", r: 6, label: { en: "Sergeant Kweka, garden square, no uniform", sw: "Sajini Kweka, bustanini, bila sare" }, cp: true },
      { k: "scene", scene: {
        cast: ["kweka"], loc: "garden", mood: "sunset",
        lines: [
          ln("kweka", "Baraka Mrema. The wall of Kariakoo. Walls attract files, my friend, and files attract me.", "Baraka Mrema. Ukuta wa Kariakoo. Kuta zinavuta mafaili, rafiki yangu, na mafaili yananivuta mimi.", { pose: "talk", shot: "ots" }),
          ln("kweka", "Here is my shop: a star disappears for a price, a week goes quiet for a bigger one. Roadblocks forget your road. The helicopter drinks tea. Business, not friendship.", "Hiki ndicho duka langu: nyota inapotea kwa bei, wiki inakuwa tulivu kwa bei kubwa zaidi. VizUIZI vinasahau barabara yako. Helikopta inakunywa chai. Biashara, si urafiki.", { pose: "point", shot: "close" }),
          ln("baraka", "And Tembo? Richi? Am I bidding against my own war?", "Na Tembo? Richi? Je, nashindania vita vyangu mwenyewe?", { pose: "talk" }),
          ln("kweka", "You are bidding against your file. Take my number. When the sirens sing, Simu Pesa sings louder.", "Unashindania faili lako. Chukua namba yangu. King'ora kinapoimba, Simu Pesa inaimba kwa sauti kubwa zaidi.", { pose: "pay", shot: "two" }),
        ] } },
      { k: "do", flag: "metKweka", heat: 260, toast: "★ Polisi! Tembo alikuwa anatazama — the meeting was watched. Lose them, or pay Kweka from the phone." },
      { k: "escape", label: { en: "Lose the polisi — or bribe Kweka from the phone", sw: "Wapoteze polisi — au mlipe Kweka kwa simu" }, cp: true },
      { k: "scene", scene: {
        cast: ["lema"], loc: "station", mood: "night",
        lines: [
          ln("lema", "I have Kweka's voice, his prices, and his number. That is a rope, Baraka. Whether I pull it depends on what your map does next.", "Nina sauti ya Kweka, bei zake, na namba yake. Huo ni kamba, Baraka. Kama nitaivuta inategemea ramani yako inafanya nini baadaye.", { pose: "guard", shot: "two" }),
          ln("baraka", "You protect this city your way, Inspector. I am learning mine.", "Unalinda mji huu kwa njia yako, Inspekta. Mimi najifunza yangu.", { shot: "dolly" }),
        ] } },
    ],
    unlocks: "Sergeant Kweka is in your phone: bribes that erase stars mid-chase, and a weekly payoff that makes the whole city look the other way.",
  },
  {
    id: "moyo2", title: "Pete au Ramani", sub: C2(7), giver: "neema", marker: "neemaBoulevard",
    letter: "♥", color: "#ff7ab0", reward: 0, rep: 6,
    brief: { en: "The ribbon is cut, the shop is full, and Neema has one question that is not about cloth.", sw: "Utepe umekatwa, duka limejaa, na Neema ana swali moja lisilohusu nguo." },
    steps: [
      { k: "scene", scene: {
        title: "PETE AU RAMANI", sub: "A ring, or a map", cast: ["neema", "mama", "deo"], loc: "neemaBoulevard", mood: "sunset", time: 18.1,
        lines: [
          ln("mama", "NEEMA, in lights, and my pilau at the opening. Your father is bragging to the whole of heaven, mtoto.", "NEEMA, kwenye taa, na pilau yangu kwenye ufunguzi. Baba yako anajisifu kwa mbingu yote, mtoto.", { pose: "celebrate", shot: "wide" }),
          ln("deo", "I cried. The bajaj cried. We are not discussing it.", "Nililia. Bajaj ililia. Hatujadili hilo.", { pose: "laugh" }),
          ln("neema", "Baraka. Come with me. The shop can sell itself for one evening — I want the seawall and the truth, in that order.", "Baraka. Njoo nami. Duka linaweza kuuza lenyewe kwa jioni moja — nataka ukuta wa bahari na ukweli, kwa mpangilio huo.", { act: "hands", shot: "two" }),
        ] } },
      { k: "do", join: "neema", time: 18.3 },
      { k: "goto", loc: "restaurant", r: 7, label: { en: "Chips mayai first. Some traditions are load-bearing", sw: "Chips mayai kwanza. Mila zingine zinabeba nyumba" }, cp: true },
      { k: "goto", loc: "island", r: 9, label: { en: "The bridge at dusk, the lighthouse, just you two", sw: "Daraja jioni, taa, ninyi wawili tu" }, cp: true },
      { k: "scene", scene: {
        cast: ["neema"], loc: "island", mood: "night", time: 19.8,
        lines: [
          ln("neema", "From here the whole map is just lights. Yellow, red, purple — it all looks the same colour, Baraka. Ours.", "Kutoka hapa ramani yote ni taa tu. Njano, nyekundu, zambarau — yote yanaonekana rangi moja, Baraka. Yetu.", { act: "walk", shot: "wide" }),
          ln("neema", "I am not asking you to stop. I know what the market needs and I know what you are. I am asking where I stand when the map is finished.", "Sikuombi uache. Najua soko linahitaji nini na najua wewe ni nani. Nauliza nitasimama wapi ramani ikimalizika.", { shot: "close" }),
          { choice: { id: "pete", who: "neema", prompt: { en: "The lighthouse turns. She is waiting properly this time.", sw: "Taa inazunguka. Anasubiri ipasavyo safari hii." }, options: [
            { id: "ring", en: "\"Here. With this. I carried it longer than the blue kitenge.\"", sw: "\"Hapa. Na hii. Nimeibeba muda mrefu kuliko kitenge cha bluu.\"", flag: "neemaEngaged", love: ["neema", 20], reply: [
              ln("neema", "Baraka Mrema, you proposed with a market metaphor and it WORKED. Yes. Yes, mbebaji. Mama is going to feed the whole street.", "Baraka Mrema, umeposa kwa mfano wa soko na IMEFANYA KAZI. Ndiyo. Ndiyo, mbebaji. Mama atalisha mtaa mzima.", { act: "kiss", shot: "orbit" })] },
            { id: "promise", en: "\"Beside me, above the map. When it is safe, I ask properly.\"", sw: "\"Kando yangu, juu ya ramani. Ikawa salama, nitauliza ipasavyo.\"", flag: "neemaPromised", love: ["neema", 12], reply: [
              ln("neema", "Then make it safe fast, wall. I have a dress to design and it is not for a customer.", "Basi ifanye salama haraka, ukuta. Nina gauni la kubuni na si la mteja.", { act: "hug", shot: "close" })] },
          ] } },
          ln("baraka", "Whatever the crews do next, they do it knowing whose hand I am holding.", "Chochote vikundi vitakachofanya baadaye, vitafanya vikijua mkono wa nani nimeshika.", { act: "hands", shot: "dolly" }),
        ] } },
      { k: "goto", loc: "neemaHome", r: 7, label: { en: "Take Neema home — her aunt is already at the window", sw: "Mpeleke Neema nyumbani — shangazi tayari yuko dirishani" }, cp: true },
      { k: "do", leave: "neema", love: ["neema", 10], sms: ["mama", "SHANGAZI AMEONA TENA. Soko zima lina maoni na mimi nina menyu. ❤️😭"] },
    ],
    unlocks: "Neema said yes to the future — ring or promise, the market is already planning the menu.",
  },
  {
    id: "kivuli", title: "Kivuli cha Kifaru", sub: C2(8), giver: "deo", marker: "hq",
    letter: "D", color: "#ff5040", reward: 300000, rep: 12,
    brief: { en: "Tembo has stopped collecting and started conquering. Upanga first — then he comes for the market itself.", sw: "Tembo ameacha kukusanya na ameanza kuteka. Upanga kwanza — halafu anakuja kwa soko lenyewe." },
    steps: [
      { k: "scene", scene: {
        title: "KIVULI CHA KIFARU", sub: "The rhino's shadow", cast: ["deo", "salu", "pili"], loc: "hq", mood: "night", time: 21.0,
        lines: [
          ln("deo", "Tembo paid Kweka for a quiet week and spent it hiring. Upanga is full of red, and the betting HQ has a new safe and old grudges.", "Tembo amemlipa Kweka kwa wiki tulivu na ameimaliza kwa kuajiri. Upanga imejaa nyekundu, na makao ya kubeti yana sefo mpya na chuki za zamani.", { pose: "point", shot: "wide" }),
          ln("pili", "My docks heard the same. He is not collecting any more, Baraka. He is rehearsing for Kariakoo.", "Gati yangu imesikia vivyo hivyo. Hakusanyi tena, Baraka. Anafanya mazoezi kwa ajili ya Kariakoo.", { pose: "talk", shot: "ots" }),
          ln("salu", "Also — small thing, tiny thing — somebody has been phoning Tembo with advice. A voice with a rhino's patience. From very far away, or very locked up.", "Pia — kitu kidogo, kidogo sana — mtu amekuwa akimpigia Tembo simu na ushauri. Sauti yenye subira ya kifaru. Kutoka mbali sana, au imefungiwa sana.", { pose: "talk", shot: "close" }),
          ln("baraka", "Then we do not wait for the rehearsal to finish. Upanga tonight, all of us, and Tembo learns the map has a wall in it.", "Basi hatusubiri mazoezi yamalizike. Upanga usiku huu, sisi sote, na Tembo anajifunza ramani ina ukuta ndani yake.", { pose: "angry", shot: "low" }),
        ] } },
      { k: "do", join: "deo", armor: 60 },
      { k: "turf", turf: "upanga", label: { en: "Take Upanga from Tembo's boys", sw: "Chukua Upanga kutoka vijana wa Tembo" }, cp: true },
      { k: "scene", scene: {
        cast: ["tembo", "deo"], loc: "garden", mood: "night",
        lines: [
          ln("tembo", "You think colours on a tablecloth make you Kifaru? He built this city with thirty years. You have had a season.", "Unafikiri rangi kwenye kitambaa zinakufanya Kifaru? Alijenga mji huu kwa miaka thelathini. Wewe umekuwa na msimu.", { act: "walkin", shot: "low" }),
          ln("baraka", "I am not Kifaru, Tembo. That is the whole point. The market pays itself now. Your Fridays are finished.", "Mimi si Kifaru, Tembo. Hiyo ndiyo maana yote. Soko linajilipa sasa. Ijumaa zako zimekwisha.", { pose: "angry", shot: "ots" }),
          ln("tembo", "One Friday left, porter. I will bring everything he left me, and we will see what your wall is made of.", "Ijumaa moja imebaki, mbebaji. Nitaleta kila kitu alichoniachia, na tutaona ukuta wako umetengenezwa na nini.", { shot: "dolly" }),
        ] } },
      { k: "do", sms: ["lema", "Ijumaa itakuwa na kelele, Baraka. Watu wangu watakuwa karibu. Usinifanye nichague."] },
    ],
    unlocks: "Upanga is yellow and Tembo has named the day. Stock up at Komba's, arm your Wana, and keep Neema's Friday safe.",
  },
  {
    id: "ijumaa", title: "Ijumaa ya Mwisho", sub: "Chapter 2 · Finale", giver: "mama", marker: "hq",
    letter: "M", color: "#fcd116", reward: 600000, rep: 20,
    brief: { en: "Tembo brings everything Kifaru left him to the market gate. The whole city is watching which colour Kariakoo wakes up.", sw: "Tembo analeta kila kitu Kifaru alichomwachia langoni mwa soko. Mji mzima unatazama Kariakoo itaamka rangi gani." },
    steps: [
      { k: "scene", scene: {
        title: "IJUMAA YA MWISHO", sub: "The last Friday", cast: ["mama", "neema", "deo", "pili", "zawadi"], loc: "hq", mood: "sunset", time: 17.8,
        lines: [
          ln("mama", "Thirty years of Fridays, mtoto. I have fed every one of them. Today the market eats standing up.", "Miaka thelathini ya Ijumaa, mtoto. Nimelisha kila moja. Leo soko linakula likisimama.", { pose: "point", shot: "wide" }),
          ln("pili", "Docks are closed today. My night shift is here instead — a favour, spent properly.", "Gati imefungwa leo. Wafanyakazi wangu wa usiku wako hapa badala yake — fadhili, imetumika ipasavyo.", { pose: "guard" }),
          ln("zawadi", "The boulevard is blocked with my cars, Baraka. Tembo's getaway is a traffic jam with a fan club.", "Pwani imezuiwa na magari yangu, Baraka. Uokaji wa Tembo ni msongamano wenye klabu ya mashabiki.", { pose: "laugh" }),
          ln("neema", "Come back to me, wall. Not the flag, not the map. You.", "Rudi kwangu, ukuta. Si bendera, si ramani. Wewe.", { act: "kiss", shot: "close" }),
          ln("deo", "They are at the gate, brother. All of them. Mwanza, do not embarrass us now.", "Wako langoni, ndugu. Wote. Mwanza, usituaibishe sasa.", { pose: "angry", shot: "low" }),
        ] } },
      { k: "do", join: "deo", armor: 100, heal: true },
      { k: "fight", loc: "kariakoo", n: 6, guns: true, gang: "kifaru", waves: 2, label: { en: "The market gate — everything Kifaru left him", sw: "Lango la soko — kila kitu Kifaru alichomwachia" }, cp: true },
      { k: "fight", loc: "kariakoo", n: 1, guns: false, gang: "kifaru", boss: true, label: { en: "TEMBO — the last Friday", sw: "TEMBO — Ijumaa ya mwisho" }, cp: true },
      { k: "scene", when: "kifaruArrested", scene: {
        cast: ["tembo", "lema", "deo"], loc: "kariakoo", mood: "night",
        lines: [
          ln("tembo", "He phones from remand and still thinks the city is his diary. Tell him... tell him the porter kept it better.", "Anapiga simu kutoka mahabusu na bado anafikiri mji ni shajara yake. Mwambie... mwambie mbebaji ameutunza bora.", { pose: "sad", shot: "low" }),
          ln("lema", "Tembo, you are under arrest. Baraka — the file stays heavy, but tonight the market sleeps. Do not make me regret the shelf.", "Tembo, umekamatwa. Baraka — faili linabaki zito, lakini usiku huu soko linalala. Usinifanye nijutie rafu.", { act: "walkin", shot: "wide" }),
        ] } },
      { k: "scene", unless: "kifaruArrested", scene: {
        cast: ["tembo", "deo"], loc: "kariakoo", mood: "night",
        lines: [
          ln("tembo", "His boat is still out there, porter. He phones me orders from the water like the sea is his office.", "Mashua yake bado iko huko, mbebaji. Ananipigia amri kutoka majini kama bahari ni ofisi yake.", { pose: "sad", shot: "low" }),
          ln("baraka", "Then phone him back, Tembo. Tell the sea the market is closed to rhinos. Permanently.", "Basi mpigie tena, Tembo. Iambie bahari soko limefungwa kwa vifaru. Kabisa.", { pose: "angry", shot: "ots" }),
        ] } },
      { k: "scene", scene: {
        title: "KARIAKOO", sub: "Chapter 2 complete", cast: ["mama", "neema", "deo", "salu", "pili", "zawadi", "raha"], loc: "hq", mood: "night", time: 20.2,
        lines: [
          ln("raha", "KARIAKOO! The gate held, the pilau is free, and I am playing until the cranes dance!", "KARIAKOO! Lango limeshikilia, pilau ni bure, na napiga mpaka kreni zicheze!", { pose: "dance", shot: "wide" }),
          ln("salu", "For the record: the board, the string, the cousin — mostly real — and one very loud refund. Salu accepts applause.", "Kwa kumbukumbu: bodi, uzi, binamu — wa kweli mara nyingi — na marejesho moja yenye kelele. Salu anapokea makofi.", { pose: "celebrate" }),
          ln("pili", "The docks and the market, Baraka. Richi is watching from his rooftop and doing arithmetic he does not enjoy.", "Gati na soko, Baraka. Richi anatazama kutoka paa lake na anafanya hesabu asizozifurahia.", { pose: "laugh" }),
          ln("mama", "You came here with one bag, mtoto. Now the map has your colour and my table has your family. Eat.", "Ulikuja hapa na mkoba mmoja, mtoto. Sasa ramani ina rangi yako na meza yangu ina familia yako. Kula.", { pose: "talk", shot: "two" }),
          { choice: { id: "ijumaa", who: "neema", prompt: { en: "Neema takes your hand. \"And tomorrow, wall?\"", sw: "Neema anashika mkono wako. \"Na kesho, ukuta?\"" }, options: [
            { id: "home", en: "\"Tomorrow we build. The map can wait its turn.\"", sw: "\"Kesho tunajenga. Ramani inaweza kusubiri zamu yake.\"", flag: "ch2Home", love: ["neema", 15], reply: [
              ln("neema", "That is the man I said yes to. Dance with me, mbebaji.", "Huyo ndiye mtu niliyemkubalia. Cheza nami, mbebaji.", { act: "dance", shot: "orbit" })] },
            { id: "city", en: "\"Tomorrow, Posta. Richi's arithmetic needs help.\"", sw: "\"Kesho, Posta. Hesabu za Richi zinahitaji msaada.\"", flag: "ch2City", rep: 8, reply: [
              ln("neema", "The flag again... Fine. But you dance first, and I choose the shirt.", "Bendera tena... Sawa. Lakini unacheza kwanza, na mimi nachagua shati.", { act: "dance", shot: "orbit" })] },
          ] } },
          ln("baraka", "Karibu Bongo City. Ours, this time.", "Karibu Bongo City. Yetu, safari hii.", { act: "kiss", shot: "dolly" }),
        ] } },
      { k: "do", love: ["neema", 12], flag: "chapter2", sms: ["richi", "Hesabu zangu zimebadilika, mfalme wa soko. Posta bado ni yangu. Bado. 👑"] },
    ],
    unlocks: "Chapter 2 complete. The turf war, heist board, night market and Kweka's phone number all stay open — Richi's Posta is still purple, if you want it.",
  },
];
