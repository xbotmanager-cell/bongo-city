// BONGO CITY — Stage 7 data: Water & Air.
// The Indian Ocean opens: Bongoyo, Mbudya and Fungu Yasini, Mzee Juma's
// fishers, Captain Zuhura's airstrip, and Chapter 4 "Bahari na Anga" —
// Richi wants to buy an island the way he tried to buy a garage, and
// Neema is building a beach collection and a wedding at the same time.
// Every boat, fish, price, race and line here is original.
import type { Line4, Mission4 } from "./story";

// ---------------- craft you can rent, then own ----------------
export interface CraftDef7 {
  id: string; name: string; sw: string; icon: string; kind: "boat" | "air";
  price: number; rent: number; top: number; note: string;
}
export const CRAFTS7: CraftDef7[] = [
  { id: "dhow", name: "Jahazi la Juma", sw: "Jahazi la tanga", icon: "⛵", kind: "boat", price: 2800000, rent: 25000, top: 11,
    note: "A lateen-sail dhow with a small engine for calm days. Slow, honest, and the fishers nod at you." },
  { id: "fishing", name: "Mashua ya Uvuvi", sw: "Boti ya wavuvi", icon: "🎣", kind: "boat", price: 4600000, rent: 45000, top: 15,
    note: "Nets, crates, a fish hold and room for Deo to be seasick in. Fishing from her finds bigger fish." },
  { id: "speedboat", name: "Simba wa Bahari", sw: "Boti ya kasi", icon: "🚤", kind: "boat", price: 9200000, rent: 120000, top: 30,
    note: "Twin outboards and no patience. Zawadi has already asked to race it. Twice." },
  { id: "plane", name: "Pwani Cub", sw: "Ndege ndogo", icon: "🛩️", kind: "air", price: 28000000, rent: 250000, top: 62,
    note: "A four-seat prop plane Zuhura rebuilt herself. She takes off from the south strip and forgives beginners." },
  { id: "airliner", name: "Ndege ya Abiria", sw: "Ndege kubwa ya abiria", icon: "✈️", kind: "air", price: 240000000, rent: 1800000, top: 95,
    note: "A full passenger airliner in Bongo colours. She needs the whole strip, a gentle hand, and she rewards both." },
  { id: "heli", name: "Kipepeo", sw: "Helikopta", icon: "🚁", kind: "air", price: 46000000, rent: 400000, top: 44,
    note: "Rescue colours, a winch, and the only way to land on Mbudya's pad or a Posta rooftop." },
];
export const craftDef7 = (id: string) => CRAFTS7.find((c) => c.id === id) ?? CRAFTS7[0] as CraftDef7;

// ---------------- what lives in the water ----------------
export interface Fish7 {
  id: string; name: string; en: string; icon: string; kg: [number, number];
  priceKg: number; rarity: number; deep: boolean; fight: number;
}
export const FISH7: Fish7[] = [
  { id: "dagaa", name: "Dagaa", en: "Sardines", icon: "🐟", kg: [0.4, 1.2], priceKg: 6000, rarity: 30, deep: false, fight: 0.5 },
  { id: "changu", name: "Changu", en: "Emperor", icon: "🐠", kg: [0.8, 2.6], priceKg: 14000, rarity: 22, deep: false, fight: 0.8 },
  { id: "kolekole", name: "Kolekole", en: "Trevally", icon: "🐟", kg: [1.2, 4.5], priceKg: 16000, rarity: 16, deep: false, fight: 1.2 },
  { id: "kaa", name: "Kaa wa Miamba", en: "Reef crab", icon: "🦀", kg: [0.5, 1.4], priceKg: 22000, rarity: 10, deep: false, fight: 0.6 },
  { id: "pweza", name: "Pweza", en: "Octopus", icon: "🐙", kg: [0.7, 2.2], priceKg: 20000, rarity: 9, deep: true, fight: 1.0 },
  { id: "tasi", name: "Tasi", en: "Rabbitfish", icon: "🐡", kg: [0.6, 1.8], priceKg: 12000, rarity: 14, deep: false, fight: 0.7 },
  { id: "nguru", name: "Nguru", en: "Kingfish", icon: "🐟", kg: [3, 11], priceKg: 21000, rarity: 7, deep: true, fight: 1.7 },
  { id: "jodari", name: "Jodari", en: "Yellowfin tuna", icon: "🐟", kg: [6, 24], priceKg: 26000, rarity: 3.5, deep: true, fight: 2.3 },
  { id: "kamba", name: "Kamba Wakubwa", en: "Tiger prawns", icon: "🦐", kg: [0.8, 2.4], priceKg: 34000, rarity: 5, deep: true, fight: 0.8 },
];
export const fishById7 = (id: string) => FISH7.find((f) => f.id === id) ?? FISH7[0] as Fish7;

// ---------------- ferry ----------------
export const FERRY_STOPS7 = [
  { id: "pwani", name: "Gati la Pwani", sub: "Bongo City ferry terminal", fare: 0 },
  { id: "bongoyo", name: "Bongoyo", sub: "Beach houses, volleyball, samaki wa kuchoma", fare: 15000 },
  { id: "mbudya", name: "Mbudya", sub: "Helipad, reef, quiet sand", fare: 20000 },
];

// ---------------- boat races ----------------
export interface BoatRace7 {
  id: string; name: string; sw: string; start: string; points: [number, number][];
  rivals: number; skill: number; prize: number; entry: number; need?: string; blurb: string;
}
export const BOAT_RACES7: BoatRace7[] = [
  { id: "pwaniSprint", name: "Pwani Sprint", sw: "Mbio za pwani", start: "marina",
    points: [[175, -10], [215, -120], [255, -150], [235, -40], [190, 40], [168, 14]],
    rivals: 3, skill: 0.86, prize: 500000, entry: 40000,
    blurb: "Out past the lighthouse and home along the beach. Juma times it with a fish scale and opinions." },
  { id: "visiwa", name: "Visiwa Vitatu", sw: "Visiwa vitatu, moyo mmoja", start: "marina",
    points: [[240, -140], [300, -240], [390, -190], [430, -60], [455, 60], [390, 150], [300, 170], [215, 110], [168, 14]],
    rivals: 4, skill: 0.92, prize: 1400000, entry: 90000, need: "pwaniSprint",
    blurb: "Around Bongoyo and Mbudya in one long breath. Waves are not obstacles here, they are the track." },
  { id: "funguDash", name: "Fungu Dash", sw: "Kukimbia mchanga", start: "fishMarket",
    points: [[200, 130], [260, 185], [330, 275], [355, 205], [290, 165], [215, 175], [175, 110]],
    rivals: 4, skill: 0.95, prize: 1100000, entry: 70000, need: "pwaniSprint",
    blurb: "Shallow sandbar slalom at Fungu Yasini. Ground her once and the whole fish market will hear about it." },
];

const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });
const C4 = (n: number) => `Chapter 4 · Bahari na Anga — ${n} of 9`;
const choice = (id: string, who: string, promptEn: string, promptSw: string,
  a: [string, string, string, string, string, string], b: [string, string, string, string, string, string],
  ea: object = {}, eb: object = {}) => ({ choice: { id, who, prompt: { en: promptEn, sw: promptSw }, options: [
    { id: a[0], en: a[1], sw: a[2], flag: a[3], ...ea, reply: [ln(who, a[4], a[5], { pose: "talk" })] },
    { id: b[0], en: b[1], sw: b[2], flag: b[3], ...eb, reply: [ln(who, b[4], b[5], { pose: "talk" })] },
  ] } });

export const MISSIONS4: Mission4[] = [
  { id: "mzeeBahari", title: "Mzee wa Bahari", sub: C4(1), giver: "juma", marker: "fishMarket", letter: "J", color: "#2ee6c8", reward: 200000, rep: 5,
    brief: { en: "Mzee Juma has watched you stare at the sea long enough.", sw: "Mzee Juma amekuona ukiitazama bahari muda wa kutosha." },
    steps: [
      { k: "scene", scene: { title: "BAHARI NA ANGA", sub: "Chapter 4 — Sea and Sky", cast: ["juma", "deo"], loc: "fishMarket", lines: [
        ln("juma", "The market boy who owns streets and fears water. Baraka, the sea is the only landlord Kariakoo never beat.", "Kijana wa soko anayemiliki mitaa na kuogopa maji. Baraka, bahari ndiye mwenye nyumba pekee Kariakoo haikuwahi kumshinda.", { shot: "wide", pose: "point" }),
        ln("deo", "Mzee, I can swim. Bajaj cannot, but I can. Mostly.", "Mzee, mimi najua kuogelea. Bajaj haijui, lakini mimi najua. Mara nyingi.", { pose: "laugh" }),
        ln("juma", "There is an oyster bed past the pier, and fish that respect patience. Swim. Dive. Then feed somebody.", "Kuna chaza baada ya gati, na samaki wanaoheshimu uvumilivu. Ogelea. Zama. Halafu mlishie mtu.", { shot: "two", pose: "talk" }),
        choice("seaFirst", "juma", "\"What does the sea owe you, Baraka?\"", "\"Bahari inakudai nini, Baraka?\"",
          ["nothing", "\"Nothing. I came to learn it.\"", "\"Hakuna. Nimekuja kuijifunza.\"", "seaHumble", "Then it may feed your grandchildren. Go, the tide is kind today.", "Basi inaweza kuwalisha wajukuu zako. Nenda, wimbi ni jema leo."],
          ["road", "\"A road nobody can tax.\"", "\"Barabara ambayo hakuna anayeweza kuitoza.\"", "seaRoad", "Ha! Richi said the same about Bongoyo. Watch that road, boy.", "Ha! Richi alisema hivyo hivyo kuhusu Bongoyo. Iangalie barabara hiyo, kijana."], { love: ["neema", 4] }, { rep: 4 }),
      ] } },
      { k: "dive", loc: "oysterBed", r: 12, label: { en: "Swim out and dive to the oyster bed (hold ZAMA / C)", sw: "Ogelea na uzame kwenye chaza" }, cp: true },
      { k: "fish", n: 1, loc: "fishMarket", label: { en: "Catch a fish — the pier, the beach, anywhere the water is close", sw: "Vua samaki mmoja" } },
      { k: "scene", scene: { cast: ["juma", "neema"], loc: "fishMarket", mood: "sunset", lines: [
        ln("juma", "He swims, he dives, he fishes. Neema, your man is becoming coastal.", "Anaogelea, anazama, anavua. Neema, mtu wako anakuwa wa pwani.", { shot: "ots", pose: "laugh" }),
        ln("neema", "Good. My next collection is the beach itself, and I need a boat, mbebaji.", "Vizuri. Mkusanyiko wangu unaofuata ni pwani yenyewe, na nahitaji boti, mbebaji.", { act: "hug", shot: "two" }) ] } },
      { k: "do", flag: "ch4Sea", toast: "🌊 Kuogelea, kuzama na uvuvi ni vyako — pearls and wrecks are down there" },
    ], unlocks: "Swimming, diving with a breath meter, fishing and the fish market are open." },

  { id: "jahazi", title: "Jahazi la Kwanza", sub: C4(2), giver: "juma", marker: "marina", letter: "J", color: "#2ee6c8", reward: 350000, rep: 6,
    brief: { en: "A dhow, a sail, and Bongoyo on the horizon.", sw: "Jahazi, tanga, na Bongoyo kwenye upeo." },
    steps: [
      { k: "scene", scene: { cast: ["juma"], loc: "marina", lines: [
        ln("juma", "She is older than the boulevard and younger than me. Engine when you must, sail when you can.", "Yeye ni mkubwa kuliko barabara ya pwani na mdogo kuliko mimi. Injini ukilazimika, tanga ukiweza.", { shot: "wide", pose: "point" }),
        ln("baraka", "And Bongoyo?", "Na Bongoyo?", { pose: "talk" }),
        ln("juma", "Bongoyo will judge how you dock. Everyone does, the first time.", "Bongoyo itahukumu jinsi unavyotia nanga. Kila mtu hufanya hivyo, mara ya kwanza.", { pose: "laugh" }) ] } },
      { k: "craft", loc: "marina", carKind: "dhow", label: { en: "Board the dhow at the marina pier", sw: "Panda jahazi gatini" }, cp: true },
      { k: "goto", loc: "bongoyoPier", craft: "boat", r: 16, label: { en: "Sail to Bongoyo — around the lighthouse, mind the shallows", sw: "Safiri Bongoyo" } },
      { k: "scene", scene: { cast: ["juma", "neema"], loc: "bongoyoBeach", lines: [
        ln("neema", "Volleyball, grilled fish, houses with their doors open. Baraka, this is a collection. This is also a wedding.", "Mpira wa wavu, samaki wa kuchoma, nyumba zenye milango wazi. Baraka, hii ni mkusanyiko. Hii pia ni harusi.", { shot: "orbit", pose: "wave" }),
        ln("juma", "Tell that to Richi's surveyors. They measured our beach last week like it was already a car park.", "Waambie wapimaji wa Richi. Walipima pwani yetu wiki iliyopita kama tayari ilikuwa maegesho.", { pose: "angry", shot: "close" }),
        choice("bongoyoPromise", "neema", "Neema is watching the survey flags flutter.", "Neema anaangalia bendera za upimaji zikipepea.",
          ["people", "\"The island stays its people's. We'll prove it earns that way.\"", "\"Kisiwa kinabaki cha watu wake. Tutathibitisha kinachuma hivyo.\"", "islandPeople", "Then I will sew the cooperative's first order myself.", "Basi nitashona oda ya kwanza ya ushirika mwenyewe."],
          ["ours", "\"If anyone builds here, Kariakoo holds the keys.\"", "\"Mtu akijenga hapa, Kariakoo itashika funguo.\"", "islandOurs", "Keys, not chains, Baraka. Remember the difference.", "Funguo, si minyororo, Baraka. Kumbuka tofauti."], { love: ["neema", 10] }, { rep: 5 }),
      ] } },
      { k: "goto", loc: "marina", craft: "boat", r: 18, label: { en: "Bring the dhow home to Pwani", sw: "Rudisha jahazi Pwani" } },
    ], unlocks: "Boats can be rented and bought at the marina. Bongoyo's beach houses are open." },

  { id: "feriYaWatu", title: "Feri ya Watu", sub: C4(3), giver: "neema", marker: "ferryTerminal", letter: "N", color: "#ff7ab0", reward: 300000, rep: 6,
    brief: { en: "Neema insists on the ferry, like everyone else.", sw: "Neema anasisitiza feri, kama kila mtu." },
    steps: [
      { k: "scene", scene: { cast: ["neema", "deo"], loc: "ferryTerminal", lines: [
        ln("neema", "No speedboat, no showing off. The ferry, with the aunties and the fish crates. This is how the island lives.", "Hakuna boti ya kasi, hakuna majivuno. Feri, na mashangazi na kreti za samaki. Hivi ndivyo kisiwa kinavyoishi.", { shot: "two", pose: "point" }),
        ln("deo", "I bought three tickets and two dafu. The third ticket is for my dignity.", "Nimenunua tiketi tatu na dafu mbili. Tiketi ya tatu ni ya heshima yangu.", { pose: "laugh" }) ] } },
      { k: "do", join: "neema" },
      { k: "ferry", dest: "mbudya", loc: "ferryTerminal", label: { en: "Buy tickets and ride the ferry to Mbudya (waiting at the terminal is fine)", sw: "Nunua tiketi, panda feri kwenda Mbudya" }, cp: true },
      { k: "scene", scene: { cast: ["neema"], loc: "mbudyaBeach", mood: "sunset", lines: [
        ln("neema", "Look at that blue. That is the dress, Baraka. The sea sewed it first.", "Angalia bluu hiyo. Hilo ndilo gauni, Baraka. Bahari ililishona kwanza.", { shot: "close", pose: "talk" }),
        choice("mbudyaBlue", "neema", "She holds kitenge against the sunset.", "Anashika kitenge dhidi ya machweo.",
          ["wedding", "\"Sew it for the wedding. Here, where the blue lives.\"", "\"Lishone kwa harusi. Hapa, bluu inakoishi.\"", "weddingIsland", "Mbebaji wangu. The aunties will need a whole ferry.", "Mbebaji wangu. Mashangazi watahitaji feri nzima."],
          ["shop", "\"Sew it for the shop first. We earn the wedding.\"", "\"Lishone kwa duka kwanza. Tunachuma harusi.\"", "weddingEarn", "Practical and romantic. Who taught you that? Me. It was me.", "Vitendo na mapenzi. Nani alikufundisha? Mimi. Nilikuwa mimi."], { love: ["neema", 14] }, { love: ["neema", 8], cash: 150000 }),
        ln("baraka", "Twende nyumbani, mpenzi.", "Twende nyumbani, mpenzi.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", leave: "neema", love: ["neema", 6] },
    ], unlocks: "The ferry runs Pwani–Bongoyo–Mbudya on a real timetable. Island dates are open." },

  { id: "kontenaBahari", title: "Kontena Lililozama", sub: C4(4), giver: "pili", marker: "port", letter: "P", color: "#2ee6c8", reward: 650000, rep: 9,
    brief: { en: "A container went overboard. Three crews want what's inside.", sw: "Kontena limezama. Makundi matatu yanataka kilicho ndani." },
    steps: [
      { k: "scene", scene: { cast: ["pili"], loc: "port", mood: "night", lines: [
        ln("pili", "Officially it was empty. Officially I am a foreman. Dive the wreck south of the reef, Baraka, and be first.", "Kiofisi lilikuwa tupu. Kiofisi mimi ni mkuu wa gati. Zama kwenye mabaki kusini mwa miamba, Baraka, na uwe wa kwanza.", { shot: "ots", pose: "point" }) ] } },
      { k: "craft", loc: "marina", carKind: "fishing", label: { en: "Take a boat from the marina", sw: "Chukua boti marinani" }, cp: true },
      { k: "goto", loc: "wreck", craft: "boat", r: 18, label: { en: "Reach the sunken wreck — then get out and swim", sw: "Fika mabaki yaliyozama" } },
      { k: "dive", loc: "wreck", r: 12, label: { en: "Dive to the container. Breath is money down there.", sw: "Zama kwenye kontena" }, cp: true },
      { k: "goto", loc: "fungu", r: 20, label: { en: "The other crews are waiting at Fungu Yasini", sw: "Makundi mengine yanasubiri Fungu" } },
      { k: "fight", loc: "fungu", n: 4, guns: true, gang: "bandari", label: { en: "Settle salvage rights, Kariakoo style", sw: "Maliza haki za uokoaji" } },
      { k: "scene", scene: { cast: ["pili"], loc: "fungu", lines: [
        ln("pili", "Machinery, cloth, and one crate with Richi's resort logo. He is shipping the island away before he buys it.", "Mashine, nguo, na kreti moja yenye nembo ya hoteli ya Richi. Anasafirisha kisiwa kabla hajakinunua.", { shot: "close", pose: "angry" }) ] } },
      { k: "do", flag: "richiResort", cash: 200000 },
    ], unlocks: "Sunken treasure is real: four wrecks, twelve pearls, and sharks with no manners." },

  { id: "mbioBahari", title: "Mbio za Bahari", sub: C4(5), giver: "zawadi", marker: "marina", letter: "Z", color: "#ff5040", reward: 700000, rep: 9,
    brief: { en: "Zawadi has discovered water has no speed limit.", sw: "Zawadi amegundua maji hayana kikomo cha kasi." },
    steps: [
      { k: "scene", scene: { cast: ["zawadi", "juma"], loc: "marina", lines: [
        ln("zawadi", "Twin outboards, Baraka. No daladala, no roadblocks. I may never forgive roads.", "Injini mbili, Baraka. Hakuna daladala, hakuna vizuizi. Huenda nisizisamehe barabara kamwe.", { shot: "wide", pose: "wave" }),
        ln("juma", "The sea charges interest on arrogance, racer. Usually in waves.", "Bahari hutoza riba kwa kiburi, mwanambio. Mara nyingi kwa mawimbi.", { pose: "laugh" }) ] } },
      { k: "boatRace", race: "pwaniSprint", must: 3, cp: true },
      { k: "scene", scene: { cast: ["zawadi"], loc: "marina", mood: "sunset", lines: [
        ln("zawadi", "Podium on water. Visiwa Vitatu is next — three islands, and Richi's resort boat is entered.", "Jukwaa majini. Visiwa Vitatu ni inayofuata — visiwa vitatu, na boti ya hoteli ya Richi imesajiliwa.", { pose: "point", shot: "ots" }) ] } },
    ], unlocks: "Boat racing is open: Pwani Sprint, Visiwa Vitatu and the Fungu Dash." },

  { id: "mbawa", title: "Mbawa za Zuhura", sub: C4(6), giver: "zuhura", marker: "airstrip", letter: "✈", color: "#8ab4ff", reward: 600000, rep: 9,
    brief: { en: "Captain Zuhura does not give lessons. She gives verdicts.", sw: "Kapteni Zuhura hatoi masomo. Anatoa hukumu." },
    steps: [
      { k: "scene", scene: { title: "ANGA", sub: "The sky over Kigamboni", cast: ["zuhura", "deo"], loc: "airstrip", lines: [
        ln("zuhura", "You hold streets, corners, a garage and half a sea. The sky does not care, Baraka. Show me hands, not reputation.", "Unashika mitaa, kona, gereji na nusu ya bahari. Anga halijali, Baraka. Nionyeshe mikono, si heshima.", { shot: "wide", pose: "guard" }),
        ln("deo", "I will watch from the ground. The bajaj and I have an agreement with gravity.", "Nitaangalia kutoka ardhini. Bajaj na mimi tuna mkataba na mvuto.", { pose: "laugh" }),
        ln("zuhura", "Full throttle, let her climb, rings over the coast, then land like you are returning a borrowed egg.", "Mafuta yote, mwache apande, pete juu ya pwani, halafu tua kama unarudisha yai la kukopa.", { shot: "two", pose: "point" }) ] } },
      { k: "craft", loc: "airstrip", carKind: "plane", label: { en: "Board the Pwani Cub", sw: "Panda Pwani Cub" }, cp: true },
      { k: "rings", n: 4, loc: "airstrip", label: { en: "Take off and fly through Zuhura's rings", sw: "Ruka na upite pete za Zuhura" } },
      { k: "land", loc: "airstrip", r: 46, label: { en: "Land back on the strip — gentle", sw: "Tua tena uwanjani — pole pole" }, cp: true },
      { k: "scene", scene: { cast: ["zuhura"], loc: "airstrip", lines: [
        ln("zuhura", "Verdict: pilot. A careful one, which is the only kind that gets old.", "Hukumu: rubani. Mwangalifu, ambaye ndiye pekee anayezeeka.", { act: "handshake", shot: "two" }) ] } },
      { k: "do", flag: "pilot", toast: "🛩️ Rubani — the strip, the plane and the sky are open" },
    ], unlocks: "The airstrip is open: plane, helicopter, parachutes and aerial rings." },

  { id: "uokoaji", title: "Uokoaji wa Fungu", sub: C4(7), giver: "zuhura", marker: "airstrip", letter: "✈", color: "#8ab4ff", reward: 800000, rep: 12,
    brief: { en: "Fishers stranded on the sandbar, weather closing in.", sw: "Wavuvi wamekwama mchangani, hali ya hewa inafunga." },
    steps: [
      { k: "scene", scene: { cast: ["zuhura", "juma"], loc: "airstrip", mood: "rain", lines: [
        ln("juma", "My nephews, Baraka. Their engine died at Fungu and the tide is eating the sandbar.", "Wapwa wangu, Baraka. Injini yao imekufa Fungu na wimbi linakula mchanga.", { shot: "close", pose: "angry" }),
        ln("zuhura", "Kipepeo is fuelled. Wind will push you — fly the helicopter you have, not the one you wish for.", "Kipepeo ina mafuta. Upepo utakusukuma — rusha helikopta uliyonayo, si unayoitamani.", { pose: "point", shot: "ots" }) ] } },
      { k: "craft", loc: "helipad", carKind: "heli", label: { en: "Take the helicopter", sw: "Chukua helikopta" }, cp: true },
      { k: "land", loc: "fungu", r: 34, timer: 480, label: { en: "Land on Fungu Yasini and pick them up", sw: "Tua Fungu Yasini uwachukue" } },
      { k: "interact", loc: "fungu", seconds: 3, label: { en: "Load the fishers — nets, crates and all", sw: "Wapakia wavuvi" } },
      { k: "land", loc: "helipad", r: 34, timer: 480, label: { en: "Bring them home to the helipad", sw: "Walete nyumbani" }, cp: true },
      { k: "scene", scene: { cast: ["juma", "mama"], loc: "airstrip", lines: [
        ln("mama", "First you fed the market, now you fetch its sons from the sea. Eat. Heroes eat double.", "Kwanza ulilisha soko, sasa unawaleta wanawe kutoka baharini. Kula. Mashujaa hula mara mbili.", { act: "hug", shot: "two" }),
        ln("juma", "The cooperative heard, Baraka. Bongoyo is listening to you now.", "Ushirika umesikia, Baraka. Bongoyo inakusikiliza sasa.", { pose: "talk", shot: "close" }) ] } },
      { k: "do", flag: "rescuer", heal: true },
    ], unlocks: "Helicopter rescue work and rooftop landings are open. Weather is a real co-pilot." },

  { id: "mwavuli", title: "Kuruka na Mwavuli", sub: C4(8), giver: "neema", marker: "airstrip", letter: "N", color: "#ff7ab0", reward: 650000, rep: 9,
    brief: { en: "Neema wants the photograph no resort can buy.", sw: "Neema anataka picha ambayo hakuna hoteli inayoweza kununua." },
    steps: [
      { k: "scene", scene: { cast: ["neema", "zuhura"], loc: "airstrip", lines: [
        ln("neema", "The cooperative needs a poster. Not a resort render — you, falling out of the sky over our beach, kitenge parachute.", "Ushirika unahitaji bango. Si mchoro wa hoteli — wewe, ukianguka kutoka angani juu ya pwani yetu, mwavuli wa kitenge.", { shot: "two", pose: "wave" }),
        ln("zuhura", "Climb high, jump clean, open early. The poster is not worth a funeral.", "Panda juu, ruka safi, fungua mapema. Bango halistahili mazishi.", { pose: "guard" }),
        choice("jumpWords", "neema", "She is checking your harness like a hem.", "Anakagua mkanda wako kama pindo.",
          ["promise", "\"I'll land where you can see me. Promise.\"", "\"Nitua unaponiona. Ahadi.\"", "jumpPromise", "You had better. I have already sewn the dress.", "Lazima. Tayari nimeshona gauni."],
          ["joke", "\"If I miss, Deo inherits the garage.\"", "\"Nikikosa, Deo atarithi gereji.\"", "jumpJoke", "Then land perfectly. Zawadi would never forgive either of us.", "Basi tua kikamilifu. Zawadi hatatusamehe kamwe."], { love: ["neema", 12] }, { love: ["neema", 6], rep: 4 }),
      ] } },
      { k: "do", flag: "chuteGiven", toast: "🪂 Mwavuli wa kitenge — jump from the plane with E, open with JUMP" },
      { k: "craft", loc: "airstrip", carKind: "plane", label: { en: "Board the plane and climb over Bongoyo", sw: "Panda ndege, panda juu ya Bongoyo" }, cp: true },
      { k: "chute", loc: "bongoyoBeach", r: 60, label: { en: "Parachute onto Bongoyo beach (E to jump, JUMP to open)", sw: "Ruka na mwavuli Bongoyo" } },
      { k: "scene", scene: { cast: ["neema", "deo"], loc: "bongoyoBeach", mood: "sunset", lines: [
        ln("deo", "THE WHOLE ISLAND SAW THAT! The poster is already famous and it does not exist yet!", "KISIWA CHOTE KIMEONA! Bango tayari ni maarufu na bado halipo!", { pose: "celebrate", shot: "wide" }),
        ln("neema", "You fell out of the sky and landed in my life. Again. Stop making it a habit, mbebaji.", "Umeanguka kutoka angani na kutua maishani mwangu. Tena. Acha kuifanya tabia, mbebaji.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", love: ["neema", 8] },
    ], unlocks: "Parachuting is open anywhere the sky is. The cooperative poster is everywhere." },

  { id: "dhorubaBongoyo", title: "Dhoruba ya Bongoyo", sub: "Chapter 4 · Finale", giver: "mama", marker: "ferryTerminal", letter: "M", color: "#fcd116", reward: 1600000, rep: 18,
    brief: { en: "Richi's survey, a real storm, and an island deciding.", sw: "Upimaji wa Richi, dhoruba ya kweli, na kisiwa kinachoamua." },
    steps: [
      { k: "scene", scene: { title: "DHORUBA YA BONGOYO", sub: "Chapter 4 Finale", cast: ["mama", "neema", "juma", "zuhura"], loc: "ferryTerminal", mood: "storm", lines: [
        ln("mama", "Richi's men are on Bongoyo with papers and guards, and the storm is closing the sea behind them.", "Watu wa Richi wako Bongoyo na karatasi na walinzi, na dhoruba inafunga bahari nyuma yao.", { shot: "wide", pose: "angry" }),
        ln("juma", "The ferry cannot sail. Your boat can, if your hands remember what I taught them.", "Feri haiwezi kusafiri. Boti yako inaweza, mikono yako ikikumbuka nilichofundisha.", { pose: "point", shot: "ots" }),
        ln("zuhura", "Or fly. Wind like this respects only the careful. Choose your weather, pilot.", "Au ruka. Upepo kama huu unaheshimu waangalifu tu. Chagua hali yako, rubani.", { pose: "guard" }),
        ln("neema", "Bring my island home, Baraka. Then I am marrying you where everyone can see why.", "Lete kisiwa changu nyumbani, Baraka. Halafu nitakuoa kila mtu aone kwa nini.", { act: "hug", shot: "close" }) ] } },
      { k: "goto", loc: "bongoyoBeach", r: 26, timer: 600, label: { en: "Cross the storm to Bongoyo — boat or wings, your call", sw: "Vuka dhoruba kwenda Bongoyo" }, cp: true },
      { k: "fight", loc: "bongoyoVillage", n: 5, guns: true, gang: "posta", waves: 1, label: { en: "Richi's guards hold the village", sw: "Walinzi wa Richi wanashika kijiji" }, cp: true },
      { k: "scene", scene: { cast: ["richi", "juma", "neema"], loc: "bongoyoVillage", lines: [
        ln("richi", "A market, a garage, and now weather itself works for you. What are you, Baraka?", "Soko, gereji, na sasa hali ya hewa yenyewe inakufanyia kazi. Wewe ni nini, Baraka?", { shot: "ots", pose: "laugh" }),
        ln("juma", "He is the man who came in the storm. The island has voted, Richi. The cooperative holds the beach.", "Yeye ni mtu aliyekuja kwenye dhoruba. Kisiwa kimepiga kura, Richi. Ushirika unashika pwani.", { pose: "point", shot: "close" }),
        choice("islandFinal", "neema", "The storm is breaking. Everyone is waiting.", "Dhoruba inavunjika. Kila mtu anasubiri.",
          ["coop", "\"The beach earns for its people. Weddings included.\"", "\"Pwani inachuma kwa watu wake. Harusi zikiwemo.\"", "coopWins", "Then book the ferry, mbebaji. The aunties are coming in blue.", "Basi weka feri, mbebaji. Mashangazi wanakuja kwa bluu."],
          ["share", "\"Cooperative keys, Kariakoo bookings. Everyone eats.\"", "\"Funguo za ushirika, oda za Kariakoo. Kila mtu anakula.\"", "coopShares", "Infrastructure with a heart. Richi was right about one thing.", "Miundombinu yenye moyo. Richi alikuwa sahihi kwa jambo moja."], { love: ["neema", 16] }, { rep: 8, cash: 300000 }),
      ] } },
      { k: "do", weather: "clear", time: 18.1 },
      { k: "scene", scene: { cast: ["neema", "deo", "mama"], loc: "bongoyoBeach", mood: "sunset", lines: [
        ln("deo", "Volleyball, samaki, sunset, and nobody's resort! Kariakoo on tour, ndugu!", "Mpira, samaki, machweo, na si hoteli ya mtu! Kariakoo kwenye ziara, ndugu!", { pose: "dance", shot: "wide" }),
        ln("mama", "Eat first. Then we plan a wedding the sea itself will attend.", "Kuleni kwanza. Halafu tunapanga harusi ambayo bahari yenyewe itahudhuria.", { act: "hug", shot: "two" }),
        ln("neema", "Bahari na anga, Baraka. Sea and sky, and you brought both home.", "Bahari na anga, Baraka. Na umevileta vyote nyumbani.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", flag: "chapter4", love: ["neema", 12], sms: ["juma", "Ushirika umeandika jina lako kwenye gati, kijana. Boti yako ina nyumbani Bongoyo sasa. ⛵"] },
    ], unlocks: "Chapter 4 complete. The sea, the islands, the ferry, the sky and Bongoyo's cooperative stay open." },
];
