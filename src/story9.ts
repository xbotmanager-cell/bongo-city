// BONGO CITY — Stage 9 data: Maisha, the life Baraka built.
// Houses in every region, businesses that earn while he sleeps, honest
// careers with ranks, a body that needs food, sleep, soap and iron, a
// barber who knows everyone's business, dogs who adopt their people —
// and Chapter 6, "Urithi", where the road, the market and Neema all
// ask Baraka the same question: what is all of this FOR?
// Everything here is original; prices are TZS and deliberately kind,
// because this is a game about coming home, not a mortgage simulator.
import type { Line4, Mission4 } from "./story";

// ---------------- properties ----------------
export interface Property9 {
  id: string; name: string; sub: string; region: string; icon: string;
  x: number; z: number; h: number; price: number; tier: 1 | 2 | 3;
  wall: number; roof: number; trim: number; blurb: string;
}
export const PROPERTIES9: Property9[] = [
  { id: "kariakooFlat", name: "Nyumba ya Kariakoo", sub: "Livingstone · juu ya soko", region: "dar", icon: "🌆",
    x: -34, z: 128, h: Math.PI, price: 1800000, tier: 1, wall: 0xe8dcc2, roof: 0x8a4a34, trim: 0x0e7c86,
    blurb: "One bright room over the market roar. Mama Nia's pilau is ninety seconds away and the daladala conductors are your alarm clock." },
  { id: "msasaniBeach", name: "Nyumba ya Pwani — Msasani", sub: "Msasani peninsula · miguu mchangani", region: "dar", icon: "🏖️",
    x: 78, z: -248, h: Math.PI / 2, price: 6500000, tier: 3, wall: 0xf4f0e4, roof: 0x5c7a8a, trim: 0x38b6d8,
    blurb: "White walls, a makuti roof and the Indian Ocean doing all the decorating. The house Baraka sketched on the back of a bus ticket." },
  { id: "kigamboni", name: "Nyumba ya Kigamboni", sub: "Kusini · karibu na feri", region: "dar", icon: "🌴",
    x: 96, z: 282, h: Math.PI / 2, price: 2600000, tier: 2, wall: 0xf0e2c8, roof: 0xa0522d, trim: 0x16a34a,
    blurb: "South of the harbour where the city exhales. Mango tree, sea breeze, and the airstrip close enough to hear your own plane." },
  { id: "kibahaCottage", name: "Nyumba ya Mananasi — Kibaha", sub: "Kibaha · mashamba ya mananasi", region: "kibaha", icon: "🍍",
    x: -326, z: 84, h: 0, price: 1200000, tier: 1, wall: 0xeed9a8, roof: 0x7a5c34, trim: 0xe8b13a,
    blurb: "A pineapple-farm cottage that smells like dessert all year. The weighbridge boys still honk when they pass." },
  { id: "msolwaHome", name: "Nyumba ya Kijijini — Msolwa", sub: "Msolwa · karibu na kisima", region: "msolwa", icon: "🌽",
    x: -522, z: 118, h: Math.PI / 2, price: 800000, tier: 2, wall: 0xd9c4a0, roof: 0x8a6a42, trim: 0xc2202e,
    blurb: "Bibi Tatu found it for you, which means the whole village already knows your business. Maize gold, well-water blue, goats with opinions." },
  { id: "uluguruView", name: "Nyumba ya Uluguru — Morogoro", sub: "Morogoro · chini ya milima", region: "morogoro", icon: "⛰️",
    x: -692, z: 96, h: -0.6, price: 2200000, tier: 2, wall: 0xe6e2d2, roof: 0x41543e, trim: 0x3ddc8e,
    blurb: "Mountain green through every window. Neema says the light here sews better than any lamp in Dar." },
  { id: "dodomaFlat", name: "Nyumba ya Mji Mkuu — Dodoma", sub: "Area D · udongo mwekundu", region: "dodoma", icon: "🏛️",
    x: -1086, z: -226, h: Math.PI, price: 2400000, tier: 2, wall: 0xf0dfc8, roof: 0x8a4a34, trim: 0xf0c75e,
    blurb: "Red earth, big sky, Bunge down the road. Tumaini leaves wine on the step and pretends it was the wind." },
  { id: "arushaCoffee", name: "Nyumba ya Kahawa — Arusha", sub: "Njiro · chini ya Meru", region: "arusha", icon: "🦒",
    x: -884, z: -508, h: Math.PI, price: 3400000, tier: 3, wall: 0xece4d4, roof: 0x4a3a2a, trim: 0x7be4c8,
    blurb: "Coffee bushes to the fence, Meru filling the north window, Kilimanjaro white on clear mornings. Elia calls it showing off." },
  { id: "mwanzaLake", name: "Nyumba ya Ziwani — Mwanza", sub: "Capri Point · karibu na Mama", region: "mwanza", icon: "🌅",
    x: -1448, z: -272, h: Math.PI, price: 4200000, tier: 3, wall: 0xf2e8d8, roof: 0x2e5a6e, trim: 0x38b6d8,
    blurb: "Granite boulders in the garden, Bismarck Rock across the water, and Mama Mrema close enough to inspect your cooking. Home, properly." },
  { id: "ukereweCottage", name: "Nyumba ya Kisiwani — Ukerewe", sub: "Nansio · samaki na utulivu", region: "ukerewe", icon: "🏝️",
    x: -1496, z: -652, h: -Math.PI / 2, price: 1500000, tier: 1, wall: 0xe8e0cc, roof: 0x6e7a5c, trim: 0x2ee6c8,
    blurb: "The island that never let Dar decide anything. Cassava, lake fish, and a ferry timetable set by the water itself." },
];
export const property9 = (id: string) => PROPERTIES9.find((p) => p.id === id);

// ---------------- furniture ----------------
export interface Furniture9 {
  id: string; name: string; en: string; icon: string; price: number;
  kind: string;            // which slots accept it
  color: number; color2: number; blurb: string;
}
export const FURNITURE9: Furniture9[] = [
  { id: "bedSingle", name: "Kitanda cha Mtu Mmoja", en: "Single bed, honest mattress", icon: "🛏️", price: 180000, kind: "bed", color: 0x7a5c3a, color2: 0x38b6d8, blurb: "Mbao wa mninga, godoro la kweli." },
  { id: "bedKing", name: "Kitanda cha Kifalme", en: "King bed, kitenge headboard", icon: "👑", price: 950000, kind: "bed", color: 0x4a3421, color2: 0xc22e5c, blurb: "Neema alichagua kitambaa. Kila mtu anajua." },
  { id: "sofa2", name: "Sofa ya Wawili", en: "Two-seat sofa", icon: "🛋️", price: 320000, kind: "sofa", color: 0x0e7c86, color2: 0xfcd116, blurb: "Teal, kama jaketi lako la kwanza." },
  { id: "sofaL", name: "Sofa Kubwa ya Familia", en: "Big family sofa", icon: "🛋️", price: 780000, kind: "sofa", color: 0x8a4a34, color2: 0xe8b13a, blurb: "Inakaa watu watano na maoni yao yote." },
  { id: "tv32", name: "Televisheni 32\"", en: "TV — football and news", icon: "📺", price: 420000, kind: "tv", color: 0x14161a, color2: 0x38b6d8, blurb: "Mpira, habari, na Bongo Flava." },
  { id: "tv65", name: "Televisheni 65\" ya Ukutani", en: "65\" wall TV", icon: "🎬", price: 1600000, kind: "tv", color: 0x0c0e12, color2: 0x2ee6c8, blurb: "Uwanja mzima sebuleni kwako." },
  { id: "tableWood", name: "Meza ya Chakula", en: "Dining table and stools", icon: "🍽️", price: 240000, kind: "table", color: 0x7a5c3a, color2: 0x1d4ed8, blurb: "Viti vya plastiki vya bluu, kama nyumbani." },
  { id: "tableBig", name: "Meza ya Karamu", en: "Feast table for eight", icon: "🍛", price: 620000, kind: "table", color: 0x5c4028, color2: 0xc2202e, blurb: "Pilau ya Ijumaa inahitaji nafasi." },
  { id: "rugKanga", name: "Zulia la Kanga", en: "Kanga-pattern rug", icon: "🧶", price: 90000, kind: "rug", color: 0xc22e5c, color2: 0xfcd116, blurb: "Methali chini ya miguu yako." },
  { id: "rugMaasai", name: "Zulia la Kimasai", en: "Maasai red rug", icon: "🔴", price: 140000, kind: "rug", color: 0xa01822, color2: 0x1c1e22, blurb: "Nyekundu ya Arusha, ujasiri wa kweli." },
  { id: "artTinga", name: "Mchoro wa Tinga Tinga", en: "Tinga Tinga painting", icon: "🦒", price: 260000, kind: "art", color: 0xe8842c, color2: 0x16a34a, blurb: "Twiga na jua, rangi zinazopiga kelele kwa furaha." },
  { id: "artDhow", name: "Mchoro wa Jahazi", en: "Dhow at sunset painting", icon: "⛵", price: 340000, kind: "art", color: 0xf0985e, color2: 0x0c4a6e, blurb: "Bahari ya Bongoyo, kila jioni." },
  { id: "artMap", name: "Ramani ya Barabara Kuu", en: "The highway, framed", icon: "🗺️", price: 180000, kind: "art", color: 0x8a7a54, color2: 0xfcd116, blurb: "Ubungo mpaka Ukerewe, na kila kituo cha chai." },
  { id: "shelf", name: "Rafu ya Vitabu na Vikombe", en: "Shelf of books and trophies", icon: "📚", price: 200000, kind: "shelf", color: 0x6e5234, color2: 0xe8c25e, blurb: "Vitabu, vikombe vya mbio, na picha za safari." },
  { id: "plant", name: "Mmea wa Ndani", en: "A plant Neema will keep alive", icon: "🪴", price: 60000, kind: "plant", color: 0x2e7a3e, color2: 0xa0522d, blurb: "Wewe utasahau kumwagilia. Neema hatasahau." },
  { id: "desk", name: "Dawati la Kazi", en: "Work desk and laptop", icon: "💻", price: 380000, kind: "desk", color: 0x4a4238, color2: 0x8ab4ff, blurb: "Hesabu za ushirika, oda za NEEMA, chai." },
  { id: "sewing", name: "Cherehani ya Neema", en: "Neema's sewing corner", icon: "🧵", price: 520000, kind: "desk", color: 0xf0ece2, color2: 0xc22e5c, blurb: "Cherehani, vitenge, na mipango mikubwa." },
  { id: "weights", name: "Vyuma vya Nyumbani", en: "Home weights bench", icon: "🏋️", price: 300000, kind: "gym", color: 0x23272e, color2: 0xc2202e, blurb: "Chuma kidogo nyumbani, visingizio hakuna." },
  { id: "petBed", name: "Kitanda cha Mbwa/Paka", en: "A proper pet bed", icon: "🐾", price: 70000, kind: "pet", color: 0x38b6d8, color2: 0xf4f0e4, blurb: "Mfalme wa nyumba anahitaji kiti cha enzi." },
  { id: "fridge", name: "Friji Kubwa", en: "Big fridge, always full", icon: "🧊", price: 700000, kind: "kitchen", color: 0xd8dde2, color2: 0x38b6d8, blurb: "Samaki wa ziwa, mananasi, na pilau ya jana." },
  { id: "cooker", name: "Jiko la Kisasa", en: "Modern cooker", icon: "🍳", price: 560000, kind: "kitchen", color: 0x2c3138, color2: 0xe8842c, blurb: "Mama Nia angekubali. Labda." },
  { id: "lamp", name: "Taa ya Kamba", en: "Woven basket lamp", icon: "💡", price: 80000, kind: "plant", color: 0xc9a86a, color2: 0xffd9a0, blurb: "Mwanga wa joto wa jioni." },
];
export const furniture9 = (id: string) => FURNITURE9.find((f) => f.id === id);

// ---------------- businesses ----------------
export interface Business9 {
  id: string; name: string; sub: string; icon: string; loc: string; dx: number; dz: number;
  price: number; base: number;            // TZS per game hour at level 1, no staff
  staffNames: string[]; upgradeNames: string[]; blurb: string; color: string;
}
export const BUSINESSES9: Business9[] = [
  { id: "duka", name: "Duka la Kariakoo — Baraka & Co.", sub: "Kariakoo · kila kitu, bei za haki", icon: "🏪", loc: "kariakoo", dx: 7, dz: 6,
    price: 2500000, base: 26000, color: "#1eb53a",
    staffNames: ["Fatuma (keshia)", "Kelvin (ghala)", "Aisha (mauzo)", "Mzee Juma (ulinzi)"],
    upgradeNames: ["Rafu mpya na friji", "Simu Pesa na vocha", "Ghala la pili", "Duka kubwa la ghorofa mbili"],
    blurb: "The shop that wouldn't sell to Kifaru now sells everything else — at prices Mama Nia personally audits." },
  { id: "daladala", name: "Daladala za Baraka", sub: "Stendi · Posta! Posta! Mwisho!", icon: "🚌", loc: "daladalaStendi", dx: 8, dz: -4,
    price: 4800000, base: 42000, color: "#38b6d8",
    staffNames: ["Deo (meneja wa njia)", "Sefu (dereva)", "Manka (dereva)", "Doto (konda mkuu)"],
    upgradeNames: ["Daladala mbili zaidi", "Njia ya Ubungo", "Gereji ya stendi", "Kampuni ya mabasi ya mikoani"],
    blurb: "Kifaru's old routes, run by the conductors he used to squeeze. Deo manages; the bajaj is honorary chairman." },
  { id: "farm", name: "Shamba la Msolwa", sub: "Msolwa · mahindi, ndizi, mbuzi", icon: "🌽", loc: "msolwaFarm", dx: 8, dz: 4,
    price: 1400000, base: 15000, color: "#e8b13a",
    staffNames: ["Bibi Tatu (mshauri mkuu)", "Ally wa shamba", "Rehema (mboga)", "Hamisi (mbuzi)"],
    upgradeNames: ["Mfumo wa umwagiliaji", "Ghala la nafaka", "Trekta ndogo", "Ushirika wa wakulima wa Msolwa"],
    blurb: "Maize, bananas and goats with opinions. The school gets its share first, the way Bibi Tatu insists." },
  { id: "hotel", name: "Hoteli ya Pwani — Nyumba ya Wageni", sub: "Pwani · wageni na bahari", icon: "🛎️", loc: "hotel", dx: 8, dz: 6,
    price: 9000000, base: 65000, color: "#f0c75e",
    staffNames: ["Zuhura (mapokezi)", "Neema wa hoteli (vyumba)", "Mpishi Rajabu", "Captain Juma (ziara za boti)"],
    upgradeNames: ["Vyumba vya baharini", "Mgahawa wa samaki", "Bwawa la kuogelea", "Ziara za Bongoyo kila siku"],
    blurb: "Guests wake to the ocean and Mama-grade pilau. Every room has a NEEMA kitenge throw, obviously." },
  { id: "garage", name: "Gereji ya Mwananyamala", sub: "Fundi · magari yote yanapona", icon: "🔧", loc: "repair", dx: 7, dz: 5,
    price: 3200000, base: 34000, color: "#ff8a3d",
    staffNames: ["Fundi Mkuu Salim", "Zawadi (mshauri wa rangi)", "Kijana wa matairi", "Bibi wa chai ya gereji"],
    upgradeNames: ["Lifti ya magari", "Chumba cha rangi", "Duka la vipuri", "Huduma ya barabara kuu 24/7"],
    blurb: "Daladala, bajaj, Simba GT — if it has wheels, Salim's crew can resurrect it. Zawadi pretends not to approve." },
  { id: "coffee", name: "Kahawa ya Meru — Arusha", sub: "Arusha · kahawa ya milimani", icon: "☕", loc: "coffee", dx: 9, dz: 5,
    price: 3800000, base: 38000, color: "#7be4c8",
    staffNames: ["Elia (mkulima mkuu)", "Grace (kukaanga)", "Moses (mizigo)", "Anna (mauzo ya nje)"],
    upgradeNames: ["Mashine ya kukaanga", "Ghala la kahawa", "Chapa ya 'Meru Asubuhi'", "Mkataba wa kuuza nje"],
    blurb: "Elia's growers, your trucks, coffee that signs nothing without tasting itself first." },
  { id: "fish", name: "Ushirika wa Samaki — Mwaloni", sub: "Mwanza · samaki wa alfajiri", icon: "🐟", loc: "fishMwanza", dx: 8, dz: -5,
    price: 3000000, base: 32000, color: "#38b6d8",
    staffNames: ["Mama Mrema (mwenyekiti)", "Wavuvi wa Mwaloni", "Baraka wa barafu", "Sifa wa mizani"],
    upgradeNames: ["Mashine ya barafu", "Lori la friji", "Boti mbili za ushirika", "Soko la samaki la kisasa"],
    blurb: "Every fishwife in Mwanza signed the book. Your mother chairs the meetings and nobody argues twice." },
  { id: "lodge", name: "Lodji ya Tembo — Mikumi", sub: "Mikumi · safari na nyota", icon: "🦒", loc: "mikumiLodge", dx: 9, dz: 5,
    price: 7500000, base: 58000, color: "#7be495",
    staffNames: ["Ranger Sifa (mshauri)", "Mpishi wa lodji", "Waongoza safari wawili", "Mlinzi wa usiku"],
    upgradeNames: ["Mahema ya kifahari", "Magari ya safari mapya", "Kituo cha walinzi kusaidiwa", "Shule ya waongoza safari"],
    blurb: "Sifa's animals voted, remember. Guests pay for giraffes at dawn; part of every ticket funds the ranger post." },
];
export const business9 = (id: string) => BUSINESSES9.find((b) => b.id === id);

// ---------------- careers ----------------
export interface Career9 {
  id: string; name: string; sub: string; icon: string; loc: string; dx: number; dz: number;
  outfit: string; color: string; blurb: string;
  ranks: string[];               // 5
  shifts: { label: string; sw: string; pay: number; stops: string[]; stopText: string[] }[];
}
export const CAREERS9: Career9[] = [
  { id: "police", name: "Polisi — Jeshi la Polisi", sub: "Kituo cha Polisi · doria za haki", icon: "🛡️", loc: "station", dx: 9, dz: 4,
    outfit: "police9", color: "#8ab4ff",
    blurb: "Inspector Lema signed your papers herself, with a look that says she'll be watching. Patrols, escorts, road safety — the badge Baraka never expected.",
    ranks: ["Konstebo", "Koplo", "Sajini", "Inspekta Msaidizi", "Inspekta"],
    shifts: [
      { label: "Doria ya Kariakoo — market patrol", sw: "Doria ya soko", pay: 120000, stops: ["station", "kariakoo", "daladalaStendi", "garden", "station"],
        stopText: ["Report for duty — Lema is watching", "Patrol Soko Kuu, greet Mama Nia properly", "Daladala standi — conductors behaving?", "Bustani ya Mjini, all quiet", "Back to the station, report filed"] },
      { label: "Usalama wa Barabara — road safety", sw: "Usalama wa barabarani", pay: 140000, stops: ["station", "boulevard", "bridge", "port", "station"],
        stopText: ["Report for duty", "Boulevard speed check — daladala diplomacy", "Bridge checkpoint", "Port gates, lorries in order", "Shift over, Lema almost smiles"] },
      { label: "Doria ya Usiku — night patrol", sw: "Doria ya usiku", pay: 170000, stops: ["station", "warehouse", "bar", "posta", "station"],
        stopText: ["Night shift begins", "Warehouse district, torches on", "Pwani bar — everyone home safe", "Posta Mpya, quiet streets", "Dawn at the station"] },
    ] },
  { id: "medic", name: "Mhudumu wa Afya — Hospitali", sub: "Hospitali ya Bongo · maisha kwanza", icon: "✚", loc: "hospital", dx: 9, dz: -4,
    outfit: "medic9", color: "#ff9ec4",
    blurb: "The nesi who patched you up for free now trains you. Ambulance calls, clinic rounds, and the whole city saying asante.",
    ranks: ["Msaidizi wa Afya", "Mhudumu", "Nesi Msaidizi", "Afisa wa Dharura", "Mkuu wa Dharura"],
    shifts: [
      { label: "Dharura — emergency calls", sw: "Simu za dharura", pay: 130000, stops: ["hospital", "kariakoo", "hospital", "boulevard", "hospital"],
        stopText: ["Shift begins — radio on", "Kariakoo call: a trader fainted in the heat", "Back to hospital, patient stable", "Boulevard: boda rider, broken wrist", "Shift over. Chai earned."] },
      { label: "Kliniki ya Mtaani — street clinic", sw: "Kliniki ya mtaani", pay: 110000, stops: ["hospital", "garden", "daladalaStendi", "warehouse", "hospital"],
        stopText: ["Load the clinic boxes", "Bustani: blood-pressure checks", "Stendi: drivers' health day", "Warehouse crews, tetanus shots", "Boxes empty, hearts full"] },
    ] },
  { id: "driver", name: "Dereva wa Mikoani — Barabara Kuu", sub: "Ubungo · mabasi na malori", icon: "🚌", loc: "ubungo", dx: 10, dz: 6,
    outfit: "driver9", color: "#fcd116",
    blurb: "The cooperative's own driver. Passengers, parcels and the long road that made you — now with a uniform and a pension.",
    ranks: ["Dereva Mwanafunzi", "Dereva", "Dereva Mkuu", "Meneja wa Njia", "Mkurugenzi wa Barabara"],
    shifts: [
      { label: "Njia ya Kibaha — Kibaha run", sw: "Ubungo mpaka Kibaha", pay: 180000, stops: ["ubungo", "kibahaBus", "kibahaMarket", "ubungo"],
        stopText: ["Passengers aboard at Ubungo", "Kibaha bus stand — pineapples loaded", "Parcels to the market", "Home to Ubungo, on time"] },
      { label: "Mizigo ya Morogoro — Morogoro freight", sw: "Mizigo ya Morogoro", pay: 260000, stops: ["ubungo", "roadStop1", "morogoroMarket", "ubungo"],
        stopText: ["Load cooperative freight", "Chalinze chai stop — the rules are the rules", "Soko Kuu delivery", "The long road home"] },
      { label: "Njia ya Mji — city routes", sw: "Njia za mjini", pay: 120000, stops: ["ubungo", "daladalaStendi", "posta", "boulevard", "ubungo"],
        stopText: ["First bus out of Ubungo", "Daladala standi transfer", "Posta Mpya", "Boulevard, sea air", "Depot. Deo inspects your parking."] },
    ] },
  { id: "farmer", name: "Mkulima — Msolwa na Kibaha", sub: "Msolwa · ardhi inakumbuka", icon: "🌱", loc: "msolwa", dx: 8, dz: 6,
    outfit: "farmer9", color: "#7be495",
    blurb: "Bibi Tatu is your teacher and the goats are your examiners. Maize, pineapples, irrigation — the country between the towns.",
    ranks: ["Msaidizi wa Shamba", "Mkulima", "Mkulima Mkuu", "Meneja wa Ushirika", "Mzee wa Ardhi"],
    shifts: [
      { label: "Mavuno — harvest day", sw: "Siku ya mavuno", pay: 100000, stops: ["msolwa", "msolwaFarm", "msolwaSchool", "msolwaWell", "msolwa"],
        stopText: ["Bibi Tatu assigns the fields", "Maize in, sacks filled", "The school's share, as always", "Water for the workers", "Goats approve. Probably."] },
      { label: "Mananasi ya Kibaha — pineapple day", sw: "Mananasi ya Kibaha", pay: 150000, stops: ["msolwa", "pineapple", "kibahaMarket", "msolwa"],
        stopText: ["Crates loaded at Msolwa", "Pineapple farms — the whole town smells like dessert", "Kibaha market delivery", "Home before the goats gossip"] },
    ] },
  { id: "ranger", name: "Mlinzi wa Hifadhi — Mikumi", sub: "Mikumi · wanyama wana barabara", icon: "🦁", loc: "rangerPost", dx: 8, dz: 4,
    outfit: "ranger9", color: "#3ddc8e",
    blurb: "Sifa doesn't give badges lightly. Snare sweeps, waterhole counts, tourist rescues — the animals voted for you once; keep earning it.",
    ranks: ["Mlinzi Mwanafunzi", "Mlinzi", "Mlinzi Mkuu", "Afisa wa Hifadhi", "Mhifadhi Mkuu"],
    shifts: [
      { label: "Doria ya Mitego — snare sweep", sw: "Kukata mitego", pay: 160000, stops: ["rangerPost", "mikumiLodge", "waterhole", "mikumiGate", "rangerPost"],
        stopText: ["Sifa briefs the patrol", "Lodge track — wire cut, tracks read", "Waterhole count: giraffes present and polite", "Gate log signed", "Sifa nods. High praise."] },
      { label: "Wageni na Wanyama — guests & animals", sw: "Wageni na wanyama", pay: 140000, stops: ["rangerPost", "mikumiGate", "waterhole", "mikumiLodge", "rangerPost"],
        stopText: ["Radio check", "Tourists briefed: animals have the road", "Hippos counted, tourists thrilled", "Lodge supplies checked", "Sunset report to Sifa"] },
    ] },
];
export const career9 = (id: string) => CAREERS9.find((c) => c.id === id);
export const RANK_XP9 = [0, 3, 7, 12, 20];   // shifts needed per rank

// ---------------- look: hair, beards, tattoos ----------------
export const HAIR9 = [
  { id: "short", name: "Fupi Safi", en: "Clean short cut", icon: "✂️", price: 8000 },
  { id: "fade", name: "Fade ya Kariakoo", en: "Sharp Kariakoo fade", icon: "💈", price: 15000 },
  { id: "afro", name: "Afro Kubwa", en: "Full afro", icon: "🪮", price: 20000 },
  { id: "dreads", name: "Rasta — Dreads", en: "Dreadlocks", icon: "🦁", price: 45000 },
  { id: "mohawk", name: "Mohawk ya Bongo Flava", en: "Bongo Flava mohawk", icon: "🎤", price: 25000 },
  { id: "bald", name: "Kipara Safi", en: "Clean shave", icon: "🪒", price: 6000 },
];
export const BEARD9 = [
  { id: "full", name: "Ndevu Kamili", en: "Full beard, shaped", price: 8000 },
  { id: "goatee", name: "Ndevu za Kidevu", en: "Goatee", price: 8000 },
  { id: "clean", name: "Safi Kabisa", en: "Clean shaven", price: 5000 },
];
export const DYE9 = [
  { id: "black", name: "Nyeusi Asilia", color: 0x14100c, price: 0 },
  { id: "brown", name: "Kahawia", color: 0x4a2c16, price: 18000 },
  { id: "gold", name: "Dhaba — Gold Tips", color: 0xc9a227, price: 35000 },
  { id: "teal", name: "Teal ya NEEMA", color: 0x0e7c86, price: 35000 },
  { id: "red", name: "Nyekundu ya Bongo", color: 0x8a1a22, price: 35000 },
];
export const TATTOOS9 = [
  { id: "kitenge", name: "Mstari wa Kitenge", en: "Kitenge band", icon: "🧵", price: 120000, blurb: "Neema's first print, around your arm forever." },
  { id: "simba", name: "Simba wa Mikumi", en: "Mikumi lion", icon: "🦁", price: 200000, blurb: "Sifa says the lion approves. The lion was asleep." },
  { id: "barabara", name: "Barabara Kuu", en: "The highway, Ubungo to Ukerewe", icon: "🛣️", price: 180000, blurb: "Every town a dot, every chai stop a star." },
  { id: "dhow", name: "Jahazi la Bongoyo", en: "Bongoyo dhow", icon: "⛵", price: 150000, blurb: "For the sea that taught you patience." },
  { id: "mama", name: "Moyo wa Mama", en: "Mama's heart", icon: "❤️", price: 100000, blurb: "Two mothers. One heart wasn't enough, so it's big." },
  { id: "kariakoo", name: "Kariakoo Milele", en: "Kariakoo forever", icon: "🌆", price: 140000, blurb: "Soko Kuu skyline and a daladala." },
];

// ---------------- pets ----------------
export const PETS9 = [
  { id: "dogSimba", kind: "dog", name: "Simba", breed: "Mbwa wa mtaani — street-smart mix", icon: "🐕", color: 0xc9a86a, color2: 0x6e5234, fee: 60000,
    blurb: "Followed Deo's bajaj for a week. The shelter says he chooses his people, and he's looking at you." },
  { id: "dogPwani", kind: "dog", name: "Pwani", breed: "Mbwa wa baharini — beach dog", icon: "🐶", color: 0xf0e2c8, color2: 0xe8842c, fee: 60000,
    blurb: "Found at Coco Beach guarding a fisherman's nets. Swims better than you. Sorry." },
  { id: "dogChuma", kind: "dog", name: "Chuma", breed: "Mbwa mkubwa — gentle giant", icon: "🦮", color: 0x3a3f46, color2: 0x14161a, fee: 90000,
    blurb: "Big as a daladala seat, scared of cats, devoted beyond reason." },
  { id: "catNeema", kind: "cat", name: "Zawadi", breed: "Paka wa Kariakoo", icon: "🐈", color: 0xe8842c, color2: 0xf4f0e4, fee: 40000,
    blurb: "Lived in the kitenge bolts. Neema has already named her, which tells you everything." },
  { id: "catZiwa", kind: "cat", name: "Ziwa", breed: "Paka wa Mwanza", icon: "🐱", color: 0x8a97a3, color2: 0x2c3138, fee: 40000,
    blurb: "A lake cat. Judges fish professionally, people as a hobby." },
  { id: "catUsiku", kind: "cat", name: "Usiku", breed: "Paka mweusi", icon: "🐈‍⬛", color: 0x1c1e22, color2: 0x0c0e12, fee: 40000,
    blurb: "Midnight with green eyes. The night market respects her." },
];
export const petDef9 = (id: string) => PETS9.find((p) => p.id === id);

// ---------------- love, concluded ----------------
export const RINGS9 = [
  { id: "silver", name: "Pete ya Fedha — Tanzanite", en: "Silver, one true tanzanite", icon: "💍", price: 450000, blurb: "Mined under Kilimanjaro, cut in Arusha. Small stone, whole country." },
  { id: "gold", name: "Pete ya Dhahabu — Tanzanite Kubwa", en: "Gold, big tanzanite", icon: "💎", price: 1400000, blurb: "The jeweller whistled. Neema will pretend not to." },
  { id: "neema", name: "Pete ya NEEMA — Iliyoundwa Maalum", en: "Custom: kitenge gold, two waters", icon: "👑", price: 3000000, blurb: "Gold woven like cloth, a tanzanite and a lake pearl. Bongoyo and Mwanza in one ring." },
];
export const PROPOSAL_SPOTS9 = [
  { id: "bongoyoPier", name: "Pwani ya Bongoyo — machweo", en: "Bongoyo beach at sunset", icon: "🏝️" },
  { id: "seawall", name: "Ukuta wa Bahari — mahali petu", en: "The seawall, where it started", icon: "🌊" },
  { id: "uluguru", name: "Kilele cha Uluguru", en: "The Uluguru viewpoint", icon: "⛰️" },
  { id: "bismarck", name: "Jiwe la Bismarck — Mwanza", en: "Bismarck Rock, home water", icon: "🌅" },
];
export const WEDDINGS9 = [
  { id: "bongoyo", name: "Harusi ya Bongoyo", en: "Vows on the island, feast under makuti", icon: "🏝️", loc: "bongoyoPier", price: 2500000,
    blurb: "The ferry brings everyone. Captain Juma cries first, denies it forever." },
  { id: "mwanza", name: "Harusi ya Ziwani — Mwanza", en: "Lake feast, Mama Mrema in command", icon: "🌅", loc: "bismarck", price: 2000000,
    blurb: "Bismarck Rock at sunset, fish from the cooperative, two mothers running everything." },
  { id: "kariakoo", name: "Harusi ya Kariakoo", en: "The whole market closes for you", icon: "🌆", loc: "kariakoo", price: 1500000,
    blurb: "Soko Kuu shuts its stalls for one afternoon. It has never happened. Mama Nia made one phone call." },
];
export const FAMILY_EVENTS9 = [
  { id: "pilau", name: "Pilau ya Ijumaa", en: "Friday pilau — both mothers", icon: "🍛", cost: 60000,
    blurb: "Mama Nia and Mama Mrema 'help' in your kitchen. You are allowed to carry things." },
  { id: "fashion", name: "Onesho la NEEMA", en: "Neema's home fashion show", icon: "🧵", cost: 120000,
    blurb: "The new collection, previewed in your living room. Deo models. It goes how you'd expect." },
  { id: "renovation", name: "Siku ya Kukarabati", en: "Renovation day together", icon: "🎨", cost: 200000,
    blurb: "Paint, kitenge curtains, and Neema's eye turning a house into a home." },
  { id: "dance", name: "Dansi ya Sebuleni", en: "Living-room dance night", icon: "🎶", cost: 30000,
    blurb: "Bongo Flava on the radio, furniture pushed back, the dog confused and delighted." },
  { id: "album", name: "Albamu ya Familia", en: "The family album", icon: "📸", cost: 40000,
    blurb: "Safari photos, the wedding, Mama's doorstep. Baraka's whole road, in one book." },
];

// ======================================================================
// CHAPTER 6 — URITHI, THE LEGACY (finale)
// Richi returns with foreign money and a debt trap for the cooperative.
// Baraka has houses, businesses, a road and a family now — which means
// he finally has something to lose, and something to leave behind.
// ======================================================================
const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });
const C6 = (n: number) => `Chapter 6 · Urithi — ${n} of 9`;
const choice = (id: string, who: string, promptEn: string, promptSw: string,
  a: [string, string, string, string, string, string], b: [string, string, string, string, string, string],
  ea: object = {}, eb: object = {}) => ({ choice: { id, who, prompt: { en: promptEn, sw: promptSw }, options: [
    { id: a[0], en: a[1], sw: a[2], flag: a[3], ...ea, reply: [ln(who, a[4], a[5], { pose: "talk" })] },
    { id: b[0], en: b[1], sw: b[2], flag: b[3], ...eb, reply: [ln(who, b[4], b[5], { pose: "talk" })] },
  ] } });

export const MISSIONS6: Mission4[] = [
  { id: "urithiMwanzo", title: "Barua ya Richi", sub: C6(1), giver: "neema", marker: "neemaShop", letter: "N", color: "#ff7ab0", reward: 400000, rep: 8,
    brief: { en: "A letter in a clean envelope. Richi learned new tricks abroad.", sw: "Barua kwenye bahasha safi. Richi amejifunza ujanja mpya." },
    steps: [
      { k: "scene", scene: { title: "URITHI", sub: "Chapter 6 — The Legacy", cast: ["neema", "deo", "mama"], loc: "neemaShop", mood: "day", lines: [
        ln("neema", "Richi is back, mbebaji. New suit, foreign partners, and a company called 'Corridor Holdings'. He is buying the cooperative's debts — every chai stall loan from Ubungo to Ukerewe.", "Richi amerudi, mbebaji. Suti mpya, washirika wa kigeni, na kampuni iitwayo 'Corridor Holdings'. Ananunua madeni ya ushirika — kila mkopo wa kibanda cha chai kutoka Ubungo mpaka Ukerewe.", { shot: "wide", pose: "angry" }),
        ln("deo", "He couldn't beat us on the road, so he's buying the paper under it! Ndugu, I hate paper. Paper never honks.", "Hakuweza kutushinda barabarani, kwa hiyo ananunua karatasi chini yake! Ndugu, nachukia karatasi. Karatasi haipigi honi kamwe.", { pose: "angry" }),
        ln("mama", "Then we do what this family always does. We feed people, we count honestly, and we do not panic before pilau.", "Basi tunafanya kile familia hii hufanya siku zote. Tunawalisha watu, tunahesabu kwa haki, na hatuogopi kabla ya pilau.", { act: "hug", shot: "two" }),
        choice("urithiPlan", "neema", "\"We have one season before the debts come due. How do we fight paper, Baraka?\"", "\"Tuna msimu mmoja kabla madeni hayajafika. Tunapiganaje na karatasi, Baraka?\"",
          ["build", "\"We build. Houses, businesses, real income in every town.\"", "\"Tunajenga. Nyumba, biashara, kipato cha kweli kila mji.\"", "urithiBuild", "A legacy, not a hustle. I have been waiting for you to say it like that.", "Urithi, si ujanja. Nimekuwa nikisubiri useme hivyo."],
          ["fight", "\"We find his money and we squeeze it first.\"", "\"Tunatafuta pesa zake na kuzibana kwanza.\"", "urithiFight", "Kariakoo rules, then. But build while you fight, mbebaji. Paper respects income.", "Sheria za Kariakoo, basi. Lakini jenga unapopigana, mbebaji. Karatasi inaheshimu kipato."], { love: ["neema", 12] }, { rep: 8 }) ] } },
      { k: "goto", loc: "bank", r: 10, label: { en: "Benki ya Bongo — how deep is the cooperative's debt?", sw: "Benki — deni ni kubwa kiasi gani?" }, cp: true },
      { k: "interact", loc: "bank", seconds: 3, label: { en: "The ledger, page by honest page", sw: "Kitabu cha hesabu" } },
      { k: "scene", scene: { cast: ["richi", "neema"], loc: "bank", lines: [
        ln("richi", "Baraka! The driver who became a landlord. My partners admire what you built. That's why the offer is generous: sell us the corridor, retire rich, let professionals run the road.", "Baraka! Dereva aliyekuwa mwenye nyumba. Washirika wangu wanavutiwa na ulichojenga. Ndiyo maana ofa ni nzuri: tuuzie barabara, staafu ukiwa tajiri, acha wataalamu waiendeshe.", { shot: "close", pose: "point" }),
        ln("neema", "The road has professionals, Richi. They pour chai at Chalinze and mend nets at Mwaloni.", "Barabara ina wataalamu, Richi. Wanamina chai Chalinze na kushona nyavu Mwaloni.", { pose: "angry", shot: "two" }),
        ln("richi", "One season, Baraka. Then the debts decide for you.", "Msimu mmoja, Baraka. Halafu madeni yataamua kwa ajili yako.", { pose: "point" }) ] } },
      { k: "do", flag: "ch6Start", toast: "🏠 Maisha yamefunguka — houses, businesses, careers and family across the country" },
    ], unlocks: "Chapter 6. Build the legacy: property, businesses and income in every region." },

  { id: "urithiNyumba", title: "Nyumba ya Kwanza", sub: C6(2), giver: "mama", marker: "mamaLishe", letter: "M", color: "#ffb35e", reward: 500000, rep: 8,
    brief: { en: "Mama Nia has opinions about curtains. All of them.", sw: "Mama Nia ana maoni kuhusu mapazia. Yote." },
    steps: [
      { k: "scene", scene: { cast: ["mama", "neema"], loc: "mamaLishe", lines: [
        ln("mama", "A man fighting for a road should own a door of his own, mtoto. Banks respect doors. Mothers respect curtains.", "Mtu anayepigania barabara anapaswa kuwa na mlango wake, mtoto. Benki zinaheshimu milango. Mama wanaheshimu mapazia.", { shot: "two", pose: "point" }),
        ln("neema", "Kariakoo, Msasani, Mwanza, Ukerewe — the cooperative found houses in every region. Choose with your heart, mbebaji, I'll choose the cloth.", "Kariakoo, Msasani, Mwanza, Ukerewe — ushirika umepata nyumba kila mkoa. Chagua kwa moyo, mbebaji, mimi nitachagua kitambaa.", { act: "hug", shot: "two" }) ] } },
      { k: "goto", loc: "kariakoo", r: 12, label: { en: "Walk the market — every trader knows the plan now", sw: "Tembea sokoni" }, cp: true },
      { k: "interact", loc: "kariakoo", seconds: 3, label: { en: "The traders pledge their season's savings", sw: "Wafanyabiashara wanaahidi" } },
      { k: "scene", scene: { cast: ["deo", "mama"], loc: "kariakoo", mood: "sunset", lines: [
        ln("deo", "Ninety-one stalls signed the savings book, ndugu! Even Salu. Salu signed twice, with two names, but still!", "Vibanda tisini na moja vimesaini kitabu cha akiba, ndugu! Hata Salu. Salu amesaini mara mbili, kwa majina mawili, lakini bado!", { pose: "dance", shot: "wide" }),
        ln("mama", "You see? You are not carrying this road alone anymore. That was always the point of you.", "Unaona? Hubebi barabara hii peke yako tena. Hiyo ndiyo ilikuwa maana yako siku zote.", { act: "hug", shot: "close" }) ] } },
      { k: "do", flag: "ch6Houses", toast: "🏠 Nyumba zinauzwa kila mkoa — gold house markers, furnish them your way" },
    ], unlocks: "Houses for sale in every region. Furniture shops deliver to your storage." },

  { id: "urithiBiashara", title: "Biashara za Kweli", sub: C6(3), giver: "deo", marker: "daladalaStendi", letter: "D", color: "#3ddc8e", reward: 600000, rep: 10,
    brief: { en: "Kifaru's old daladala routes are for sale. Deo has been rehearsing.", sw: "Njia za zamani za Kifaru zinauzwa. Deo amekuwa akifanya mazoezi." },
    steps: [
      { k: "scene", scene: { cast: ["deo"], loc: "daladalaStendi", lines: [
        ln("deo", "Ndugu. Kifaru's daladala company. The routes, the standi, the conductors he used to squeeze. Richi's people bid tomorrow. We bid today, with the traders' book behind us.", "Ndugu. Kampuni ya daladala ya Kifaru. Njia, stendi, makonda aliokuwa akiwabana. Watu wa Richi wanazabuni kesho. Sisi tunazabuni leo, kitabu cha wafanyabiashara nyuma yetu.", { shot: "close", pose: "point" }),
        ln("baraka", "You'd manage the routes, Deo. Properly. Salary, office, everything.", "Wewe utaendesha njia, Deo. Vizuri. Mshahara, ofisi, kila kitu.", { pose: "talk" }),
        ln("deo", "An office?! Ndugu, I will put a chair for the bajaj. Honorary chairman needs a chair.", "Ofisi?! Ndugu, nitaweka kiti cha bajaj. Mwenyekiti wa heshima anahitaji kiti.", { pose: "dance", shot: "wide" }) ] } },
      { k: "goto", loc: "posta", r: 12, label: { en: "Posta Mpya — the auction office", sw: "Ofisi ya mnada" }, cp: true },
      { k: "fight", loc: "posta", n: 4, guns: false, gang: "thugs", label: { en: "Richi's 'consultants' discourage other bidders", sw: "Washauri wa Richi" } },
      { k: "interact", loc: "posta", seconds: 3, label: { en: "Sign. The routes belong to the road now", sw: "Saini. Njia ni za barabara sasa" } },
      { k: "race", race: "barabaraKuu", must: 3, label: { en: "Deo celebrates the only way he knows — the long road", sw: "Mbio za barabara kuu" } },
      { k: "do", flag: "ch6Biz", toast: "🏪 Biashara zimefunguka — shop, daladala, farm, hotel, garage, coffee, fish, lodge" },
    ], unlocks: "Eight businesses can be yours, from the Kariakoo duka to the Mikumi lodge." },

  { id: "urithiKazi", title: "Kazi za Heshima", sub: C6(4), giver: "lema", marker: "station", letter: "L", color: "#8ab4ff", reward: 550000, rep: 12,
    brief: { en: "Inspector Lema has a file with your name on it. It's not that kind.", sw: "Inspekta Lema ana faili lenye jina lako. Si la aina hiyo." },
    steps: [
      { k: "scene", scene: { cast: ["lema", "neema"], loc: "station", lines: [
        ln("lema", "Baraka Mrema. Your file used to be thick for the wrong reasons. Lately it reads like a reference letter — the road, the cooperative, the snares at Mikumi. The city is hiring, and so is the hospital, the park, and your own cooperative.", "Baraka Mrema. Faili lako lilikuwa nene kwa sababu mbaya. Siku hizi linasomeka kama barua ya utambulisho — barabara, ushirika, mitego ya Mikumi. Mji unaajiri, na hospitali, hifadhi, na ushirika wako mwenyewe.", { shot: "close", pose: "point" }),
        choice("urithiBadge", "lema", "\"A badge, Baraka? Or do uniforms still make you run?\"", "\"Beji, Baraka? Au sare bado zinakukimbiza?\"",
          ["badge", "\"I'll earn it, Inspector. Watch me.\"", "\"Nitaistahili, Inspekta. Nitazame.\"", "urithiBadge", "I have been watching for years. That's why there's a file.", "Nimekuwa nikitazama kwa miaka. Ndiyo maana kuna faili."],
          ["road", "\"My uniform is the road. But I'll take the shifts.\"", "\"Sare yangu ni barabara. Lakini nitachukua zamu.\"", "urithiRoadJob", "Honest work either way. The file approves.", "Kazi ya haki vyovyote. Faili linakubali."], { rep: 10 }, { rep: 6, love: ["neema", 6] }) ] } },
      { k: "goto", loc: "hospital", r: 12, label: { en: "The hospital — the nesi remembers you", sw: "Hospitali" }, cp: true },
      { k: "interact", loc: "hospital", seconds: 3, label: { en: "Clinic boxes loaded for the street rounds", sw: "Masanduku ya kliniki" } },
      { k: "goto", loc: "garden", r: 12, label: { en: "Street clinic at Bustani ya Mjini", sw: "Kliniki ya mtaani" } },
      { k: "scene", scene: { cast: ["neema", "mama"], loc: "garden", mood: "sunset", lines: [
        ln("mama", "Look at him, Neema. The boy who arrived with a cracked phone, taking blood pressures in the garden.", "Mtazame, Neema. Kijana aliyefika na simu iliyopasuka, anapima presha bustanini.", { shot: "wide", pose: "laugh" }),
        ln("neema", "Careers suit you, mbebaji. All of them. The road made you many people.", "Kazi zinakufaa, mbebaji. Zote. Barabara imekufanya watu wengi.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", flag: "ch6Careers", toast: "🛡️ Kazi zimefunguka — police, medic, driver, farmer, ranger, with ranks" },
    ], unlocks: "Five careers with ranks and uniforms, from Konstebo to Mhifadhi Mkuu." },

  { id: "urithiMsolwa", title: "Ardhi Inakumbuka", sub: C6(5), giver: "mama", marker: "msolwa", letter: "M", color: "#7be495", reward: 650000, rep: 10,
    brief: { en: "Corridor Holdings wants Msolwa's fields for a warehouse. Bibi Tatu wants a word.", sw: "Corridor Holdings inataka mashamba ya Msolwa. Bibi Tatu anataka neno." },
    steps: [
      { k: "scene", scene: { cast: ["mama", "neema"], loc: "msolwa", lines: [
        ln("mama", "Surveyors in my village, mtoto. Flags in Bibi Tatu's maize. She has already moved three flags into the goat pen, which tells you her position.", "Wapimaji kijijini kwangu, mtoto. Bendera kwenye mahindi ya Bibi Tatu. Tayari amehamisha bendera tatu kwenye zizi la mbuzi, hiyo inakuambia msimamo wake.", { shot: "wide", pose: "angry" }) ] } },
      { k: "goto", loc: "msolwaFarm", r: 12, label: { en: "The maize fields — pull the survey flags", sw: "Mashambani — toa bendera" }, cp: true },
      { k: "interact", loc: "msolwaFarm", seconds: 4, label: { en: "Every flag out, every row respected", sw: "Bendera zote nje" } },
      { k: "fight", loc: "msolwaFarm", n: 4, guns: false, gang: "thugs", label: { en: "The survey crew's security objects to farming", sw: "Walinzi wa wapimaji" } },
      { k: "goto", loc: "msolwaSchool", r: 10, label: { en: "The village signs the land trust at the school", sw: "Kijiji kinasaini shuleni" } },
      { k: "scene", scene: { cast: ["mama", "neema", "deo"], loc: "msolwaWell", mood: "sunset", lines: [
        choice("urithiLand", "mama", "The trust needs a name, mtoto.", "Uaminifu unahitaji jina, mtoto.",
          ["bibi", "\"Bibi Tatu's Fields. It was always hers.\"", "\"Mashamba ya Bibi Tatu. Yalikuwa yake siku zote.\"", "landBibi", "She is crying into the pilau. Do not tell her I told you.", "Analia kwenye pilau. Usimwambie nimekuambia."],
          ["coop", "\"The Msolwa Cooperative — every family a share.\"", "\"Ushirika wa Msolwa — kila familia hisa.\"", "landCoop", "Shares and maize. The goats get a vote too, apparently.", "Hisa na mahindi. Mbuzi nao wana kura, inaonekana."], { love: ["neema", 8], rep: 6 }, { rep: 10 }) ] } },
      { k: "do", flag: "ch6Msolwa" },
    ], unlocks: "Msolwa's land is safe in trust. The farm and the village house are yours to build on." },

  { id: "urithiSimba", title: "Simba na Sifa", sub: C6(6), giver: "sifa", marker: "mikumiGate", letter: "🦁", color: "#3ddc8e", reward: 750000, rep: 12,
    brief: { en: "A private safari concession, fenced and foreign. Sifa is not amused.", sw: "Hifadhi ya binafsi yenye uzio. Sifa hafurahii." },
    steps: [
      { k: "scene", scene: { cast: ["sifa", "neema"], loc: "mikumiGate", lines: [
        ln("sifa", "Corridor Holdings wants a fenced concession, Baraka. Fences, in Mikumi. The elephants have walked this road longer than any company has existed.", "Corridor Holdings inataka eneo lenye uzio, Baraka. Uzio, Mikumi. Tembo wametembea barabara hii muda mrefu kuliko kampuni yoyote.", { shot: "close", pose: "angry" }),
        ln("neema", "Then we show the ministry what the park earns open — tours, photos, the lodge, the rangers. Paper against paper, with giraffes.", "Basi tunawaonyesha wizara hifadhi inachuma nini ikiwa wazi — ziara, picha, lodji, walinzi. Karatasi dhidi ya karatasi, na twiga.", { pose: "point", shot: "two" }) ] } },
      { k: "photo8", n: 5, loc: "waterhole", label: { en: "Photograph 5 species for the ministry report", sw: "Piga picha aina 5 kwa ripoti" }, cp: true },
      { k: "goto", loc: "rangerPost", r: 12, label: { en: "Sifa signs the report — the animals' evidence", sw: "Sifa anasaini ripoti" } },
      { k: "scene", scene: { cast: ["sifa", "neema"], loc: "waterhole", mood: "sunset", lines: [
        ln("sifa", "Giraffes, elephants, one very smug lion. The ministry cannot fence a photograph like this. You may run the lodge, city man. The animals voted again.", "Twiga, tembo, simba mmoja mwenye maringo. Wizara haiwezi kuweka uzio kwenye picha kama hii. Unaweza kuendesha lodji, mtu wa mjini. Wanyama wamepiga kura tena.", { shot: "orbit", pose: "talk" }) ] } },
      { k: "do", flag: "ch6Mikumi", toast: "🦒 Lodji ya Tembo inaweza kuwa yako — the lodge funds the rangers" },
    ], unlocks: "Mikumi stays open. The lodge and the ranger career are yours to earn." },

  { id: "urithiArusha", title: "Kahawa na Karatasi", sub: C6(7), giver: "elia", marker: "clockTower", letter: "E", color: "#7be4c8", reward: 800000, rep: 12,
    brief: { en: "The debt ledger's last page is in Arusha. So is Richi's lawyer.", sw: "Ukurasa wa mwisho wa deni uko Arusha. Na wakili wa Richi." },
    steps: [
      { k: "scene", scene: { cast: ["elia", "neema"], loc: "clockTower", lines: [
        ln("elia", "Baraka! The lawyer drinks my coffee every morning and buys signatures by lunch. The ledger's last page — the coffee growers' loans — is in his airstrip office.", "Baraka! Wakili anakunywa kahawa yangu kila asubuhi na kununua sahihi mchana. Ukurasa wa mwisho wa deni — mikopo ya wakulima wa kahawa — uko ofisini kwake uwanjani.", { shot: "wide", pose: "point" }) ] } },
      { k: "goto", loc: "coffee", r: 12, label: { en: "The growers under Meru — repay together or fall alone", sw: "Wakulima wa kahawa" }, cp: true },
      { k: "interact", loc: "coffee", seconds: 3, label: { en: "Every grower signs the repayment book", sw: "Kila mkulima anasaini" } },
      { k: "goto", loc: "arushaAir", r: 14, label: { en: "The airstrip office, before the lawyer's flight", sw: "Ofisi ya uwanja wa ndege" } },
      { k: "fight", loc: "arushaAir", n: 5, guns: true, gang: "posta", label: { en: "Corridor Holdings security, armed and billable", sw: "Walinzi wa Corridor Holdings" } },
      { k: "scene", scene: { cast: ["elia", "neema"], loc: "meruView", mood: "sunset", lines: [
        ln("elia", "The ledger is ours, the coffee is ours, and Meru is doing that thing with the light again. One page left in this story, Baraka — and it's in Mwanza.", "Kitabu ni chetu, kahawa ni yetu, na Meru inafanya ile kitu na mwanga tena. Ukurasa mmoja umebaki kwenye hadithi hii, Baraka — na uko Mwanza.", { shot: "orbit", pose: "wave" }),
        choice("urithiCoffee", "neema", "\"Dodoma votes tomorrow, Mwanza signs last. Are you ready to finish this?\"", "\"Dodoma inapiga kura kesho, Mwanza inasaini mwisho. Uko tayari kumaliza hii?\"",
          ["home", "\"I started on a bus with one bag. I'll finish at my mother's lake.\"", "\"Nilianza kwenye basi na begi moja. Nitamaliza ziwani kwa mama yangu.\"", "urithiHome", "Then drive, mbebaji. I'll sew the ending on the way.", "Basi endesha, mbebaji. Nitashona mwisho njiani."],
          ["rich", "\"Richi's offer is still on the table. I want to hear it once, properly.\"", "\"Ofa ya Richi bado iko mezani. Nataka kuisikia mara moja, vizuri.\"", "urithiTempted", "Hear it, then. A man should know the price of what he refuses.", "Isikie, basi. Mtu anapaswa kujua bei ya anachokataa."], { love: ["neema", 12] }, { rep: 6 }) ] } },
      { k: "do", flag: "ch6Arusha" },
    ], unlocks: "The coffee loans are safe. Dodoma decides, Mwanza signs." },

  { id: "urithiDodoma", title: "Kura ya Bunge", sub: C6(8), giver: "tumaini", marker: "nyerere", letter: "T", color: "#f0c75e", reward: 900000, rep: 14,
    brief: { en: "The capital votes on the corridor. Tumaini brings wine and witnesses.", sw: "Mji mkuu unapiga kura. Tumaini analeta mvinyo na mashahidi." },
    steps: [
      { k: "scene", scene: { cast: ["tumaini", "neema", "deo"], loc: "nyerere", lines: [
        ln("tumaini", "Dodoma, Baraka! The committee votes at sunset. Richi has consultants, charts, and a man who says 'synergy'. We have the ledger, the photos, and four hundred signatures that smell of chai.", "Dodoma, Baraka! Kamati inapiga kura machweo. Richi ana washauri, chati, na mtu anayesema 'synergy'. Sisi tuna kitabu, picha, na sahihi mia nne zinazonukia chai.", { shot: "wide", pose: "wave" }),
        ln("deo", "I also brought the daladala conductors, ndugu. Nobody out-talks a conductor. Nobody.", "Nimeleta makonda wa daladala pia, ndugu. Hakuna anayemzidi konda kwa maneno. Hakuna.", { pose: "dance" }) ] } },
      { k: "goto", loc: "vineyard", r: 12, label: { en: "Tumaini's vines — the witnesses gather", sw: "Mashamba ya zabibu" }, cp: true },
      { k: "goto", loc: "bunge", r: 14, label: { en: "Bunge, before the committee sits", sw: "Bungeni kabla ya kamati" } },
      { k: "scene", scene: { cast: ["richi", "neema", "tumaini"], loc: "bunge", lines: [
        ln("richi", "Last chance, Baraka. My partners pay the debts, you keep your houses, and you walk away with more money than Kariakoo sees in a year. Or you gamble a country on chai signatures.", "Nafasi ya mwisho, Baraka. Washirika wangu wanalipa madeni, unabaki na nyumba zako, na unaondoka na pesa nyingi kuliko Kariakoo inavyoona kwa mwaka. Au unacheza kamari na nchi kwa sahihi za chai.", { shot: "close", pose: "point" }),
        ln("tumaini", "Those signatures fed your consultants, Richi. Dodoma remembers who pours the tea. I said it last chapter and it's still true.", "Sahihi hizo zilawalisha washauri wako, Richi. Dodoma inakumbuka anayemina chai. Nilisema msimu uliopita na bado ni kweli.", { pose: "angry", shot: "two" }) ] } },
      { k: "race", race: "capitalNight", must: 3, label: { en: "The capital's racers carry the ledger copies to every ministry", sw: "Wakimbiaji wa mji mkuu" } },
      { k: "scene", scene: { cast: ["tumaini", "neema", "deo"], loc: "bunge", mood: "sunset", lines: [
        ln("tumaini", "The committee protects the corridor — IF Mwanza signs the trust tomorrow. One signature, Baraka. Your mother's lake decides everything, which is how Tanzania works.", "Kamati inalinda barabara — KAMA Mwanza itasaini uaminifu kesho. Sahihi moja, Baraka. Ziwa la mama yako linaamua kila kitu, ndivyo Tanzania inavyofanya kazi.", { shot: "orbit", pose: "wave" }) ] } },
      { k: "do", flag: "ch6Dodoma", sms: ["mrema", "Mtoto, ziwa linasubiri. Lete Neema, lete kitabu, na usisahau samaki. 🌅"] },
    ], unlocks: "Dodoma has voted. The finale waits at Bismarck Rock." },

  { id: "urithiMwisho", title: "Urithi — Jiwe la Mwisho", sub: "Chapter 6 · Finale ya Hadithi", giver: "neema", marker: "mremaHome", letter: "🌅", color: "#fcd116", reward: 2500000, rep: 25,
    brief: { en: "One signature at the lake. Sell, share, or hold — Baraka decides what it was all for.", sw: "Sahihi moja ziwani. Uza, gawana, au shika — Baraka anaamua." },
    steps: [
      { k: "scene", scene: { cast: ["mrema", "neema", "deo", "mama"], loc: "mremaHome", mood: "day", lines: [
        ln("mrema", "Baraka Mrema. You left with one bag. You came back with a road, a market, a woman who sews countries, and a book of debts you refused to let eat people. Eat first. Then decide.", "Baraka Mrema. Uliondoka na begi moja. Umerudi na barabara, soko, mwanamke anayeshona nchi, na kitabu cha madeni ulichokataa kukiwaacha kile watu. Kula kwanza. Halafu amua.", { act: "hug", shot: "close" }),
        ln("mama", "Two mothers cooked. Whatever you sign today, mtoto, you sign it fed.", "Mama wawili wamepika. Chochote utakachosaini leo, mtoto, unakisaini umeshiba.", { pose: "laugh", shot: "two" }),
        ln("deo", "The whole road is at the port, ndugu. Conductors, fishwives, rangers, Bibi Tatu brought a goat. The goat has a ribbon.", "Barabara nzima iko bandarini, ndugu. Makonda, wavuvi, walinzi, Bibi Tatu ameleta mbuzi. Mbuzi ana utepe.", { pose: "dance", shot: "wide" }) ] } },
      { k: "goto", loc: "fishMwanza", r: 12, label: { en: "Mwaloni at dawn — the fishwives sign first, as always", sw: "Mwaloni alfajiri" }, cp: true },
      { k: "interact", loc: "fishMwanza", seconds: 3, label: { en: "The book fills. The lake approves", sw: "Kitabu kinajaa" } },
      { k: "goto", loc: "mwanzaPort", r: 14, label: { en: "The port — Richi's last consultants", sw: "Bandarini" } },
      { k: "fight", loc: "mwanzaPort", n: 6, guns: true, gang: "posta", waves: 1, label: { en: "Corridor Holdings tries one last signature of its own", sw: "Corridor Holdings inajaribu mara ya mwisho" } },
      { k: "scene", scene: { cast: ["richi", "neema", "mrema", "mama", "deo"], loc: "bismarck", mood: "sunset", lines: [
        ln("richi", "Fine. No more consultants. Just the offer, Baraka, man to man, at your rock. My partners pay everything. You become rich enough to never carry anything again.", "Sawa. Hakuna washauri tena. Ofa tu, Baraka, mtu kwa mtu, kwenye jiwe lako. Washirika wangu wanalipa kila kitu. Unakuwa tajiri kiasi cha kutobeba chochote tena.", { shot: "close", pose: "point" }),
        ln("neema", "Keys or chains, mbebaji. I have asked you in every town in this country. The lake is listening now.", "Funguo au minyororo, mbebaji. Nimekuuliza kila mji wa nchi hii. Ziwa linasikiliza sasa.", { shot: "two", pose: "talk" }),
        { choice: { id: "urithiEnding", who: "neema",
          prompt: { en: "The sun is going into the lake. What is the legacy, Baraka?", sw: "Jua linazama ziwani. Urithi ni nini, Baraka?" },
          options: [
            { id: "coop", en: "\"The trust. The road belongs to the people who feed it — forever.\"", sw: "\"Uaminifu. Barabara ni ya watu wanaoisha — milele.\"", flag: "endingCoop", love: ["neema", 20], rep: 20,
              reply: [ln("neema", "Ubungo to Ukerewe, and nobody's name on the gate but everyone's. Mbebaji, you carried a country home and then you gave it back. That's the collection.", "Ubungo mpaka Ukerewe, na hakuna jina langoni ila la kila mtu. Mbebaji, umebeba nchi nyumbani halafu umeirudisha. Huo ndiyo mkusanyiko.", { act: "kiss", shot: "orbit" })] },
            { id: "empire", en: "\"Kariakoo holds the keys. Our people, our prices, our road.\"", sw: "\"Kariakoo inashika funguo. Watu wetu, bei zetu, barabara yetu.\"", flag: "endingEmpire", rep: 16, cash: 1500000,
              reply: [ln("neema", "Keys in Kariakoo hands, then — and I will be checking the prices, Baraka Mrema. Every single one.", "Funguo mikononi mwa Kariakoo, basi — na nitakagua bei, Baraka Mrema. Kila moja.", { pose: "talk", shot: "two" })] },
            { id: "sell", en: "\"Sell the corridor. We take the money and build our own life.\"", sw: "\"Uza barabara. Tunachukua pesa na kujenga maisha yetu.\"", flag: "endingSell", cash: 12000000,
              reply: [ln("neema", "...Then we build with it, Baraka. Houses, the label, the family. But the road will remember this sunset, and so will I.", "...Basi tunajenga nayo, Baraka. Nyumba, lebo, familia. Lakini barabara itakumbuka machweo haya, na mimi pia.", { pose: "talk", shot: "close" })] },
          ] } },
      ] } },
      { k: "scene", when: "endingCoop", scene: { cast: ["mrema", "mama", "deo", "neema", "sifa", "elia", "tumaini"], loc: "bismarck", mood: "sunset", lines: [
        ln("mrema", "The trust of the road, signed at my lake. Your father would have danced, mtoto. So will we.", "Uaminifu wa barabara, umesainiwa ziwani kwangu. Baba yako angecheza, mtoto. Na sisi pia.", { act: "hug", shot: "wide" }),
        ln("sifa", "The elephants keep their road. The rangers keep their post. City man, you may visit Mikumi forever.", "Tembo wanabaki na barabara yao. Walinzi wanabaki na kituo chao. Mtu wa mjini, unaweza kutembelea Mikumi milele.", { pose: "wave" }),
        ln("deo", "FREE CHAI AT CHALINZE FOREVER! I may have added a clause, ndugu. A small one!", "CHAI YA BURE CHALINZE MILELE! Huenda nimeongeza kipengele, ndugu. Kidogo tu!", { pose: "dance", shot: "wide" }) ] } },
      { k: "scene", when: "endingEmpire", scene: { cast: ["deo", "mama", "neema", "salu"], loc: "bismarck", mood: "sunset", lines: [
        ln("deo", "Kariakoo runs the corridor! Daladala, dukas, the whole road — ndugu, we are the traffic now!", "Kariakoo inaendesha barabara! Daladala, maduka, barabara nzima — ndugu, sisi ndiyo msongamano sasa!", { pose: "dance", shot: "wide" }),
        ln("mama", "Fair prices, mtoto. I know where you live. I know where all your houses are.", "Bei za haki, mtoto. Najua unakoishi. Najua nyumba zako zote zilipo.", { pose: "point", shot: "close" }) ] } },
      { k: "scene", when: "endingSell", scene: { cast: ["richi", "neema", "mrema"], loc: "bismarck", mood: "sunset", lines: [
        ln("richi", "A pleasure, Baraka. Corridor Holdings will take excellent care of... the assets.", "Ilikuwa furaha, Baraka. Corridor Holdings itatunza vizuri... mali.", { pose: "point", shot: "close" }),
        ln("mrema", "Money is a tool, mtoto. See that you build a house with it, not a wall.", "Pesa ni chombo, mtoto. Hakikisha unajenga nyumba nayo, si ukuta.", { act: "hug", shot: "two" }) ] } },
      { k: "scene", scene: { cast: ["neema", "mrema", "mama", "deo"], loc: "bismarck", mood: "sunset", lines: [
        ln("neema", "One bag, a cracked phone, and a promise. Look what the road made of you, Baraka Mrema.", "Begi moja, simu iliyopasuka, na ahadi. Tazama barabara imekufanya nini, Baraka Mrema.", { act: "hug", shot: "close" }),
        ln("mama", "Houses to furnish, businesses to run, a family to feed. The story ends, mtoto. The life doesn't.", "Nyumba za kupanga, biashara za kuendesha, familia ya kulisha. Hadithi inaisha, mtoto. Maisha hayaishi.", { shot: "wide", pose: "wave" }),
        ln("baraka", "Bongo City to Ukerewe. I came home with full hands.", "Bongo City mpaka Ukerewe. Nimerudi nyumbani mikono imejaa.", { shot: "orbit", pose: "wave" }) ] } },
      { k: "do", flag: "chapter6", love: ["neema", 10], sms: ["neema", "Mbebaji wangu. Hadithi imeisha, maisha yanaanza. Nyumbani ni wapi kwetu sasa? ❤️"] },
    ], unlocks: "Chapter 6 complete — the story's ending is yours. The country, the houses, the businesses and the family stay open forever." },
];

// ---------------- home layout: rooms and furniture slots ----------------
// One honest floor plan that grows with the tier: living room and kitchen
// to the west, a real bedroom with an ensuite to the east in bigger
// houses. Furniture goes into named slots the player chooses — placement
// that works with thumbs, and every choice shows in 3D immediately.
export const HOME_DIMS9: Record<number, { w: number; d: number; label: string }> = {
  1: { w: 11, d: 8.4, label: "Studio · sebule, jiko na bafu" },
  2: { w: 15, d: 10, label: "Nyumba ya familia · sebule, chumba, jiko, bafu" },
  3: { w: 19, d: 12, label: "Nyumba kubwa · sebule pana, chumba kikubwa, jiko la kisasa" },
};
export interface HomeSlot9 { id: string; kind: string; label: string; x: number; z: number; rot: number; room: string }
export function slotsFor9(tier: number): HomeSlot9[] {
  const { w, d } = HOME_DIMS9[tier] ?? HOME_DIMS9[1] as { w: number; d: number; label: string };
  const hw = w / 2, hd = d / 2;
  const div = tier >= 2 ? hw - 4.8 : hw;          // bedroom divider
  const liv = (div - hw) / 2 - 0.2;               // living-room centre x
  const s: HomeSlot9[] = [
    { id: "rug", kind: "rug", label: "Zulia la sebuleni", x: liv, z: 0.4, rot: 0, room: "Sebule" },
    { id: "sofa", kind: "sofa", label: "Sofa — inatazama televisheni", x: liv, z: 2.2, rot: Math.PI, room: "Sebule" },
    { id: "tv", kind: "tv", label: "Televisheni ukutani", x: liv, z: -hd + 0.55, rot: 0, room: "Sebule" },
    { id: "table", kind: "table", label: "Meza ya chakula", x: -hw + 2.2, z: hd - 2.0, rot: 0, room: "Sebule" },
    { id: "shelf", kind: "shelf", label: "Rafu ya vitabu na vikombe", x: -hw + 0.55, z: -0.4, rot: Math.PI / 2, room: "Sebule" },
    { id: "art1", kind: "art", label: "Mchoro — ukuta wa sebule", x: -hw + 2.6, z: -hd + 0.28, rot: 0, room: "Sebule" },
    { id: "plant1", kind: "plant", label: "Mmea au taa — kona ya sebule", x: div - 0.8, z: hd - 0.8, rot: 0, room: "Sebule" },
    { id: "pet", kind: "pet", label: "Kitanda cha mnyama", x: div - 0.9, z: tier >= 2 ? -hd + 1.0 : -0.9, rot: 0, room: "Sebule" },
    { id: "kitchen", kind: "kitchen", label: "Friji au jiko la kisasa", x: -hw + 0.8, z: -hd + 0.8, rot: Math.PI / 2, room: "Jikoni" },
    { id: "desk", kind: "desk", label: "Dawati au cherehani ya Neema", x: tier >= 2 ? div - 0.7 : -hw + 0.7, z: tier >= 2 ? -1.2 : 1.6, rot: tier >= 2 ? -Math.PI / 2 : Math.PI / 2, room: "Sebule" },
  ];
  if (tier >= 2) {
    s.push(
      { id: "bed", kind: "bed", label: "Kitanda — chumba cha kulala", x: hw - 2.2, z: hd - 1.7, rot: Math.PI, room: "Chumba cha Kulala" },
      { id: "art2", kind: "art", label: "Mchoro — chumbani", x: hw - 2.2, z: hd - 0.28, rot: Math.PI, room: "Chumba cha Kulala" },
      { id: "plant2", kind: "plant", label: "Mmea au taa — chumbani", x: div + 0.8, z: hd - 0.8, rot: 0, room: "Chumba cha Kulala" },
      { id: "gym", kind: "gym", label: "Vyuma vya nyumbani", x: div + 1.2, z: -0.6, rot: Math.PI / 2, room: "Chumba cha Kulala" },
      { id: "rug2", kind: "rug", label: "Zulia la chumbani", x: hw - 2.3, z: 0.6, rot: 0, room: "Chumba cha Kulala" },
    );
  } else {
    s.push(
      { id: "bed", kind: "bed", label: "Kitanda — kona ya kulala", x: hw - 1.7, z: hd - 1.5, rot: Math.PI, room: "Kona ya Kulala" },
      { id: "gym", kind: "gym", label: "Vyuma vya nyumbani", x: hw - 2.7, z: -0.2, rot: -Math.PI / 2, room: "Sebule" },
    );
  }
  if (tier >= 3) {
    s.push(
      { id: "art3", kind: "art", label: "Mchoro — ukuta wa mbele", x: liv + 3.4, z: hd - 0.28, rot: Math.PI, room: "Sebule" },
      { id: "shelf2", kind: "shelf", label: "Rafu ya pili", x: div - 0.55, z: 2.4, rot: -Math.PI / 2, room: "Sebule" },
      { id: "plant3", kind: "plant", label: "Mmea mkubwa — mlangoni", x: -hw + 0.8, z: hd - 0.8, rot: 0, room: "Sebule" },
    );
  }
  return s;
}
