// BONGO CITY — Stage 6 data: Vehicles Deep.
// Zawadi's custom garage, petrol, ownership, original radio and Chapter 3.
// Every model name, station, song pattern and story line here is original.
import type { Line4, Mission4, Race4 } from "./story";

export const PAINTS = [
  ["simba", "Simba Red", "#c2202e", 0xc2202e], ["bahari", "Bahari Teal", "#0e7c86", 0x0e7c86],
  ["jua", "Jua Gold", "#e8b13a", 0xe8b13a], ["usiku", "Usiku Black", "#171a20", 0x171a20],
  ["kitenge", "Kitenge Pink", "#c22e5c", 0xc22e5c], ["posta", "Posta Violet", "#5b2d8e", 0x5b2d8e],
  ["pwani", "Pwani White", "#f0ece2", 0xf0ece2], ["kariakoo", "Kariakoo Green", "#15965a", 0x15965a],
  ["orange", "Daladala Orange", "#e06a1e", 0xe06a1e], ["blue", "Bandari Blue", "#2456a8", 0x2456a8],
] as const;
export const FINISHES = [
  { id: "gloss", name: "Gloss", sw: "Inang'aa", price: 0, rough: 0.3, clear: 0.9, metal: 0.15 },
  { id: "metallic", name: "Metallic", sw: "Chuma", price: 180000, rough: 0.2, clear: 1, metal: 0.65 },
  { id: "matte", name: "Matte", sw: "Bila mng'ao", price: 220000, rough: 0.88, clear: 0.02, metal: 0.05 },
  { id: "pearl", name: "Pearl", sw: "Lulu ya Pwani", price: 380000, rough: 0.14, clear: 1, metal: 0.35 },
];
export const RIMS = [
  { id: "stock", name: "Stock", price: 0, color: "#c9d2d8" },
  { id: "chrome", name: "Chrome Five", price: 240000, color: "#eef6ff" },
  { id: "gold", name: "Dhaba Gold", price: 420000, color: "#f5c518" },
  { id: "black", name: "Usiku Black", price: 300000, color: "#171a20" },
  { id: "teal", name: "Bahari Teal", price: 340000, color: "#2ee6c8" },
];
export const SPOILERS = [
  { id: "none", name: "Hakuna", price: 0 }, { id: "lip", name: "Street Lip", price: 160000 },
  { id: "gt", name: "Zawadi GT Wing", price: 480000 },
];
export const NEONS = [
  { id: "off", name: "Off", price: 0, color: "#000000" }, { id: "teal", name: "Bahari", price: 220000, color: "#16e0d0" },
  { id: "pink", name: "Kitenge", price: 220000, color: "#ff3d9a" }, { id: "gold", name: "Jua", price: 260000, color: "#ffc21e" },
  { id: "violet", name: "Posta", price: 260000, color: "#8b5cff" },
];
export const UPGRADES = [
  { id: "engine", icon: "⚙️", name: "Injini", en: "Engine", prices: [350000, 800000, 1600000], note: "+ acceleration and top speed" },
  { id: "brakes", icon: "🛑", name: "Breki", en: "Brakes", prices: [180000, 420000, 850000], note: "shorter, calmer stops" },
  { id: "tyres", icon: "🛞", name: "Matairi", en: "Tyres", prices: [200000, 480000, 950000], note: "+ grip, less rain slide" },
  { id: "armour", icon: "🛡️", name: "Chuma", en: "Armour", prices: [400000, 950000, 1900000], note: "crashes and bullets hurt less" },
] as const;
export const SHOWROOM = [
  { kind: "hatch", name: "Bongo Hatch", icon: "🚗", price: 1800000, note: "Nimble, cheap on petrol, Kariakoo approved." },
  { kind: "sedan", name: "Mlimani Sedan", icon: "🚘", price: 2600000, note: "The family car Neema keeps pointing at." },
  { kind: "pickup", name: "Safari Pickup", icon: "🛻", price: 3400000, note: "Cloth rolls, containers, bad roads — all fine." },
  { kind: "suv", name: "Kilimanjaro SUV", icon: "🚙", price: 4800000, note: "Posta presence without Richi's chain." },
  { kind: "sports", name: "Simba GT", icon: "🏎️", price: 7500000, note: "Zawadi's religion. Respect the throttle." },
  { kind: "boda", name: "Boda Boda", icon: "🏍️", price: 650000, note: "Fast through every gap the city leaves." },
  { kind: "bajaj", name: "Bajaj Taxi", icon: "🛺", price: 900000, note: "Deo will cry, then ask to borrow it." },
];
export interface Station6 { id: string; name: string; sw: string; host: string; tempo: number; scale: number[]; wave: OscillatorType; lines: { en: string; sw: string }[] }
export const RADIO: Station6[] = [
  { id: "bongo", name: "Bongo Flava 98.4", sw: "Sauti ya Kariakoo", host: "raha", tempo: 112, scale: [0, 3, 5, 7, 10, 7, 5, 3], wave: "triangle", lines: [
    { en: "DJ Raha here. Kariakoo, turn me up — the market is dancing and traffic can wait.", sw: "DJ Raha hapa. Kariakoo, nipandisheni sauti — soko linacheza na trafiki inaweza kusubiri." },
    { en: "Shout out to every bajaj driver who thinks indicators are decoration. We see you.", sw: "Saluti kwa kila dereva wa bajaj anayefikiri indiketa ni mapambo. Tunawaona." }] },
  { id: "singeli", name: "Singeli Express 101.1", sw: "Haraka sana", host: "raha", tempo: 148, scale: [0, 0, 7, 5, 0, 10, 7, 12], wave: "square", lines: [
    { en: "Singeli Express! If your daladala is not shaking, your driver is asleep.", sw: "Singeli Express! Daladala yako isipotikisika, dereva wako amelala." }] },
  { id: "coast", name: "Pwani Soul 92.7", sw: "Bahari na mapenzi", host: "neema", tempo: 82, scale: [0, 4, 7, 11, 9, 7, 4, 2], wave: "sine", lines: [
    { en: "Pwani Soul. For everyone driving home to somebody who waited.", sw: "Pwani Soul. Kwa kila anayeendesha nyumbani kwa mtu aliyesubiri." }] },
  { id: "talk", name: "Radio Mtaa Talk", sw: "Habari za mitaani", host: "salu", tempo: 96, scale: [0, 5, 3, 5], wave: "triangle", lines: [
    { en: "Traffic: Kariakoo is busy, Posta is expensive, and somebody is racing on the boulevard again. Probably Baraka.", sw: "Trafiki: Kariakoo ina shughuli, Posta ni ghali, na mtu anashindana pwani tena. Labda Baraka." },
    { en: "Petrol prices are up, but a jerry can in the boot is still cheaper than pride.", sw: "Bei za mafuta zimepanda, lakini dumu kwenye buti bado ni rahisi kuliko kiburi." },
    { en: "The fire crew asks drivers to move for sirens. Heroes need the road too.", sw: "Zimamoto wanawaomba madereva waondoke kwa king'ora. Mashujaa nao wanahitaji barabara." }] },
  { id: "hiphop", name: "Mtaa Hip-Hop 95.3", sw: "Beat za mtaani", host: "richi", tempo: 92, scale: [0, 3, 5, 7], wave: "triangle", lines: [
    { en: "Mtaa Hip-Hop. Real beats for real streets — no singing about money you don't have.", sw: "Mtaa Hip-Hop. Beat halisi kwa mitaa halisi." }] },
  { id: "yangu", name: "Redio Yangu", sw: "Nyimbo kutoka simu yako", host: "raha", tempo: 100, scale: [0], wave: "sine", lines: [
    { en: "Your own station. Add songs in Settings, Music.", sw: "Kituo chako mwenyewe. Ongeza nyimbo kwenye Mipangilio." }] },
  { id: "jazz", name: "Posta Night Jazz", sw: "Usiku wa minara", host: "amina", tempo: 76, scale: [0, 3, 7, 10, 8, 7, 3, 5], wave: "sine", lines: [
    { en: "Posta Night Jazz. The towers are asleep; the city is only pretending.", sw: "Posta Night Jazz. Minara imelala; mji unajifanya tu." }] },
];
export const RACES6: Race4[] = [
  { id: "customBoulevard", name: "Zawadi Customs Cup", sw: "Mbio za gari lako", start: "garage", laps: 1,
    points: [[60, 0], [107, 0], [107, -60], [107, -120], [60, -120], [60, -60], [60, 0], [68.8, 30]],
    rivals: 4, skill: 0.94, prize: 1200000, entry: 60000, carKind: "owned",
    blurb: "Your own build against Zawadi's regulars. Paint is free speed only in your heart; engine, tyres and brakes are real here." },
  { id: "neonPosta", name: "Neon Posta GP", sw: "Neon na minara", start: "posta", laps: 2, night: true,
    points: [[-60, -120], [-60, -60], [-120, -60], [-120, -120]], rivals: 5, skill: 0.98,
    prize: 1800000, entry: 100000, need: "customBoulevard", carKind: "owned",
    blurb: "Night towers, underglow, and Richi's driver pretending money is a driving style." },
  { id: "portSprint", name: "Bandari Fuel Run", sw: "Mbio za bandari", start: "port", laps: 1,
    points: [[107, 120], [60, 120], [60, 60], [107, 60], [107, 120], [115, 140]], rivals: 4, skill: 0.96,
    prize: 1500000, entry: 80000, need: "customBoulevard", carKind: "owned",
    blurb: "Containers, coast road and a fuel gauge that suddenly matters." },
];

const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });
const C3 = (n: number) => `Chapter 3 · Magari na Nyumbani — ${n} of 9`;
const choice = (id: string, who: string, promptEn: string, promptSw: string,
  a: [string, string, string, string, string, string], b: [string, string, string, string, string, string],
  ea: object = {}, eb: object = {}) => ({ choice: { id, who, prompt: { en: promptEn, sw: promptSw }, options: [
    { id: a[0], en: a[1], sw: a[2], flag: a[3], ...ea, reply: [ln(who, a[4], a[5], { pose: "talk" })] },
    { id: b[0], en: b[1], sw: b[2], flag: b[3], ...eb, reply: [ln(who, b[4], b[5], { pose: "talk" })] },
  ] } });

export const MISSIONS3: Mission4[] = [
  { id: "funguo", title: "Funguo za Kwanza", sub: C3(1), giver: "zawadi", marker: "garage", letter: "Z", color: "#ff5040", reward: 180000, rep: 5,
    brief: { en: "Zawadi has keys with your name on them.", sw: "Zawadi ana funguo zenye jina lako." },
    steps: [
      { k: "scene", scene: { title: "MAGARI NA NYUMBANI", sub: "Chapter 3 — Cars and Home", cast: ["zawadi", "deo"], loc: "garage", lines: [
        ln("zawadi", "A man who holds streets and borrows cars. Baraka, even your reputation is embarrassed.", "Mtu anayeshika mitaa na kukopa magari. Baraka, hata heshima yako ina aibu.", { shot: "wide", pose: "point" }),
        ln("deo", "My bajaj has feelings, Zee.", "Bajaj yangu ina hisia, Zee.", { pose: "laugh" }),
        ln("zawadi", "This hatch is yours if you treat it like a promise: petrol, repairs, insurance. Then we make it beautiful.", "Hatch hii ni yako ukiitendea kama ahadi: mafuta, matengenezo, bima. Halafu tunaifanya nzuri.", { act: "handshake", shot: "two" }),
        choice("firstCar", "zawadi", "\"What is a car to you?\"", "\"Gari ni nini kwako?\"",
          ["home", "\"A way home that nobody can take.\"", "\"Njia ya nyumbani ambayo hakuna anayeweza kuichukua.\"", "carHome", "Then Neema was right about you. Drive carefully; customize wildly.", "Basi Neema alikuwa sahihi kukuhusu. Endesha kwa uangalifu; pamba bila hofu."],
          ["weapon", "\"Speed. The map respects speed.\"", "\"Kasi. Ramani inaheshimu kasi.\"", "carSpeed", "The map respects brakes more. I will teach you both.", "Ramani inaheshimu breki zaidi. Nitakufundisha vyote."], { love: ["neema", 5] }, { rep: 4 }),
      ] } },
      { k: "do", flag: "ch3Car", toast: "🔑 Bongo Hatch yako — garage, petrol and insurance are real now" },
      { k: "goto", loc: "petrolKariakoo", vehicle: true, r: 8, label: { en: "Take your car to petrol (or any car — Zawadi is watching)", sw: "Peleka gari lako mafutani" }, cp: true },
      { k: "goto", loc: "garage", vehicle: true, r: 8, label: { en: "Bring it back to Zawadi Customs", sw: "Lirudishe Zawadi Customs" } },
      { k: "scene", scene: { cast: ["zawadi"], loc: "garage", lines: [
        ln("zawadi", "Paint, rims, neon, engine. The garage is open, and your choices stay on the car.", "Rangi, rims, neon, injini. Gereji iko wazi, na chaguo zako zinabaki garini.", { shot: "dolly", pose: "point" }),
        ln("baraka", "Karibu nyumbani, gari langu.", "Karibu nyumbani, gari langu.", { pose: "greet" }) ] } },
    ], unlocks: "Zawadi Customs, petrol stations, insurance, delivery and first-person driving (V) are open." },
  { id: "neemaGari", title: "Neema na Rangi", sub: C3(2), giver: "neema", marker: "neemaBoulevard", letter: "N", color: "#ff7ab0", reward: 220000, rep: 5,
    brief: { en: "Neema has opinions about the car. Strong ones.", sw: "Neema ana maoni kuhusu gari. Makali." },
    steps: [
      { k: "scene", scene: { cast: ["neema"], loc: "neemaBoulevard", mood: "sunset", lines: [
        ln("neema", "You bought a car before a sofa. I should be angry, but you kept the receipt like a wedding certificate.", "Umenunua gari kabla ya sofa. Ningekasirika, lakini umetunza risiti kama cheti cha harusi.", { shot: "two", pose: "laugh" }),
        ln("baraka", "Choose the colour with me. It should look like us.", "Chagua rangi nami. Ionekane kama sisi.", { pose: "talk" }),
        choice("carColour", "neema", "She is holding blue kitenge against the bonnet.", "Anashika kitenge cha bluu kwenye boneti.",
          ["hers", "\"Your blue. Always your blue.\"", "\"Bluu yako. Daima bluu yako.\"", "neemaBlueCar", "Mbebaji wangu. Then I am designing the interior too.", "Mbebaji wangu. Basi nitabuni na ndani pia."],
          ["ours", "\"Gold for Kariakoo, teal inside for you.\"", "\"Dhahabu kwa Kariakoo, teal ndani kwa ajili yako.\"", "neemaGoldCar", "A compromise with taste. Marriage may survive you.", "Maelewano yenye ladha. Ndoa inaweza kukuvumilia."], { love: ["neema", 12] }, { love: ["neema", 8], rep: 3 }),
      ] } },
      { k: "do", join: "neema" },
      { k: "goto", loc: "garage", vehicle: true, r: 8, label: { en: "Drive Neema to Zawadi Customs", sw: "Mpeleke Neema Zawadi Customs" }, cp: true },
      { k: "goto", loc: "seawall", vehicle: true, r: 8, label: { en: "First proper drive: the seawall", sw: "Safari ya kwanza: ukuta wa bahari" } },
      { k: "scene", scene: { cast: ["neema"], loc: "seawall", mood: "sunset", lines: [
        ln("neema", "Radio low, windows down, no police. This is the city I wanted us to have.", "Redio chini, madirisha wazi, hakuna polisi. Huu ndio mji niliotaka tuwe nao.", { act: "hug", shot: "orbit" }),
        ln("baraka", "Then we protect this version.", "Basi tunalinda toleo hili.", { act: "kiss", shot: "dolly" }) ] } },
      { k: "do", leave: "neema", love: ["neema", 8] },
    ], unlocks: "Radio stations are in every car — Q/Radio button, DJ Raha included." },
  { id: "mafuta", title: "Mafuta ya Bandari", sub: C3(3), giver: "pili", marker: "port", letter: "P", color: "#2ee6c8", reward: 420000, rep: 7,
    brief: { en: "A lorry, a dry depot and Tembo's tax.", sw: "Lori, depo kavu na kodi ya Tembo." },
    steps: [
      { k: "scene", scene: { cast: ["pili"], loc: "port", lines: [
        ln("pili", "Fuel for the hospital generator. Tembo's boys are taxing the road your turf was supposed to free.", "Mafuta ya jenereta ya hospitali. Vijana wa Tembo wanatoza barabara ambayo mtaa wako ulipaswa kuiacha huru.", { shot: "ots", pose: "point" }),
        ln("baraka", "Then the road remembers tonight.", "Basi barabara itakumbuka usiku huu.", { pose: "talk" }) ] } },
      { k: "getCar", loc: "port", carKind: "lorry", label: { en: "Get in the fuel lorry", sw: "Ingia lori la mafuta" }, cp: true },
      { k: "goto", loc: "warehouse", vehicle: true, r: 9, label: { en: "Drive the lorry toward the hospital route", sw: "Endesha lori kuelekea hospitali" } },
      { k: "fight", loc: "warehouse", n: 4, guns: true, gang: "kifaru", label: { en: "Break Tembo's road tax", sw: "Vunja kodi ya barabara ya Tembo" }, cp: true },
      { k: "goto", loc: "hospital", vehicle: true, r: 9, timer: 240, label: { en: "Deliver the fuel to Hospitali ya Bongo", sw: "Peleka mafuta Hospitali ya Bongo" } },
    ], unlocks: "Lorry and port haulage jobs are open." },
  { id: "ambulansi", title: "King'ora cha Mama", sub: C3(4), giver: "mama", marker: "hospital", letter: "M", color: "#ffb35e", reward: 300000, rep: 9,
    brief: { en: "The ambulance driver is sick. Mama Nia volunteered you.", sw: "Dereva wa ambulansi ni mgonjwa. Mama Nia amekujitolea." },
    steps: [
      { k: "scene", scene: { cast: ["mama"], loc: "hospital", lines: [
        ln("mama", "A boda boy is hurt at Kariakoo. Siren on, ego off. Bring him breathing.", "Kijana wa boda ameumia Kariakoo. King'ora wazi, kiburi kimezimwa. Mlete akihema.", { shot: "close", pose: "point" }) ] } },
      { k: "getCar", loc: "hospital", carKind: "ambulance", label: { en: "Take the ambulance — siren with L", sw: "Chukua ambulansi — king'ora L" }, cp: true },
      { k: "goto", loc: "kariakoo", vehicle: true, r: 8, timer: 180, label: { en: "Reach the injured boda rider", sw: "Mfikie mpanda boda aliyeumia" } },
      { k: "interact", loc: "kariakoo", seconds: 3, label: { en: "Load him gently", sw: "Mpakie kwa upole" } },
      { k: "goto", loc: "hospital", vehicle: true, r: 9, timer: 200, label: { en: "Back to hospital — siren helps", sw: "Rudi hospitali — king'ora kinasaidia" } },
    ], unlocks: "Ambulance shifts pay honest money and real heshima." },
  { id: "moto", title: "Moto Kariakoo", sub: C3(5), giver: "deo", marker: "fireStation", letter: "D", color: "#3ddc8e", reward: 460000, rep: 10,
    brief: { en: "Fire behind the stalls, and somebody paid for the spark.", sw: "Moto nyuma ya vibanda, na mtu amelipia cheche." },
    steps: [
      { k: "scene", scene: { cast: ["deo", "mama"], loc: "fireStation", mood: "night", lines: [
        ln("deo", "Brother, the fire crew needs a driver who knows Kariakoo gaps. That's us. Mostly you.", "Ndugu, zimamoto wanahitaji dereva anayejua mianya ya Kariakoo. Ni sisi. Zaidi wewe.", { shot: "wide", pose: "wave" }),
        ln("mama", "Save the stalls first. We will ask who bought petrol in a jerry can later.", "Okoa vibanda kwanza. Tutauliza nani alinunua mafuta kwenye dumu baadaye.", { pose: "angry" }) ] } },
      { k: "getCar", loc: "fireStation", carKind: "fire", label: { en: "Drive the fire truck", sw: "Endesha gari la zimamoto" }, cp: true },
      { k: "goto", loc: "kariakoo", vehicle: true, r: 9, timer: 190, label: { en: "Reach the market fire", sw: "Fika moto wa soko" } },
      { k: "interact", loc: "kariakoo", seconds: 6, label: { en: "Hold position — water on the stalls", sw: "Baki hapo — maji kwenye vibanda" } },
      { k: "fight", loc: "saluYard", n: 3, gang: "thugs", label: { en: "Catch the arson boys at Salu's yard", sw: "Wakamate vijana wa moto kwa Salu" }, cp: true },
      { k: "scene", scene: { cast: ["lema"], loc: "saluYard", mood: "night", lines: [
        ln("lema", "You saved a market and delivered suspects breathing. Careful, Baraka — people may call you civic.", "Umeokoa soko na kuleta watuhumiwa wakihema. Kuwa mwangalifu, Baraka — watu wanaweza kukuita raia mwema.", { shot: "ots", pose: "talk" }) ] } },
    ], unlocks: "Fire calls are open from Kazi za Mjini." },
  { id: "richiGari", title: "Gari la Richi", sub: C3(6), giver: "salu", marker: "towYard", letter: "S", color: "#38b6d8", reward: 520000, rep: 8,
    brief: { en: "Richi's GT is illegally parked. Salu found a tow truck.", sw: "GT ya Richi imeegeshwa vibaya. Salu amepata tow truck." },
    steps: [
      { k: "scene", scene: { cast: ["salu"], loc: "towYard", lines: [
        ln("salu", "Legally? Emotionally legal. Tow Richi's GT and Posta learns turf has consequences.", "Kisheria? Kihisia ni halali. Kokota GT ya Richi na Posta ijifunze mitaa ina matokeo.", { shot: "two", pose: "laugh" }),
        choice("richiCar", "salu", "\"Ransom, or public lesson?\"", "\"Fidia, au somo la hadharani?\"",
          ["lesson", "\"Park it at Kariakoo. Everyone sees.\"", "\"Iegeshe Kariakoo. Kila mtu aone.\"", "richiLesson", "Poetry with a winch. I love it.", "Ushairi wenye winchi. Naupenda."],
          ["ransom", "\"He pays the market fund. Quietly.\"", "\"Alipie mfuko wa soko. Kimya.\"", "richiPays", "Quiet money! Salu wa Ujanja approves.", "Pesa za kimya! Salu wa Ujanja anakubali."], { rep: 8 }, { cash: 250000 }) ] } },
      { k: "getCar", loc: "towYard", carKind: "tow", label: { en: "Take the tow truck", sw: "Chukua tow truck" }, cp: true },
      { k: "goto", loc: "postaHQ", vehicle: true, r: 8, label: { en: "Hook Richi's GT in Posta", sw: "Nasa GT ya Richi Posta" } },
      { k: "interact", loc: "postaHQ", seconds: 3, label: { en: "Winch it up", sw: "Iinue kwa winchi" } },
      { k: "goto", loc: "hq", vehicle: true, r: 9, timer: 240, label: { en: "Tow it to Makao before Posta wakes", sw: "Ikokote Makao kabla Posta haijaamka" } },
      { k: "fight", loc: "hq", n: 4, guns: true, gang: "posta", label: { en: "Posta came for the car", sw: "Posta wamekuja kuchukua gari" } },
    ], unlocks: "Tow jobs are open — stranded cars, bad parking, good money." },
  { id: "kontena6", title: "Forklift ya Pili", sub: C3(7), giver: "pili", marker: "port", letter: "P", color: "#2ee6c8", reward: 480000, rep: 7,
    brief: { en: "One container is Neema's cloth. Three are lies.", sw: "Kontena moja ni nguo za Neema. Matatu ni uongo." },
    steps: [
      { k: "scene", scene: { cast: ["pili", "neema"], loc: "port", mood: "night", lines: [
        ln("pili", "Forklift, night yard, no headlights if you can help it. Blue container is hers.", "Forklift, yadi ya usiku, bila taa kama unaweza. Kontena la bluu ni lake.", { shot: "wide", pose: "point" }),
        ln("neema", "That cloth is my next collection, Baraka. Lift it like you lifted my first rolls.", "Nguo hizo ni mkusanyiko wangu unaofuata, Baraka. Ziinue kama ulivyoinua rolls zangu za kwanza.", { shot: "close", pose: "talk" }) ] } },
      { k: "getCar", loc: "port", carKind: "forklift", label: { en: "Get on the forklift", sw: "Panda forklift" }, cp: true },
      { k: "goto", loc: "warehouse", vehicle: true, r: 8, timer: 260, label: { en: "Move Neema's container to the warehouse", sw: "Hamisha kontena la Neema ghalani" } },
      { k: "interact", loc: "warehouse", seconds: 4, label: { en: "Set it down gently", sw: "Lishushe kwa upole" } },
      { k: "fight", loc: "warehouse", n: 3, guns: true, gang: "bandari", label: { en: "The lies had guards", sw: "Uongo ulikuwa na walinzi" } },
    ], unlocks: "Port forklift shifts are open." },
  { id: "kombe", title: "Kombe la Zawadi", sub: C3(8), giver: "zawadi", marker: "garage", letter: "Z", color: "#ff5040", reward: 650000, rep: 10,
    brief: { en: "Your build, her cup, Neema in the crowd.", sw: "Gari lako, kombe lake, Neema kwenye umati." },
    steps: [
      { k: "scene", scene: { cast: ["zawadi", "neema"], loc: "garage", mood: "sunset", lines: [
        ln("zawadi", "Customs Cup. Your car, your upgrades, my regulars. No borrowed excuses.", "Kombe la Customs. Gari lako, maboresho yako, watu wangu. Hakuna visingizio vya kukopa.", { shot: "wide", pose: "point" }),
        ln("neema", "Win or lose, bring my blue home without smoke.", "Ushinde au ushindwe, lete bluu yangu nyumbani bila moshi.", { act: "hug", shot: "two" }) ] } },
      { k: "race", race: "customBoulevard", must: 3, cp: true },
      { k: "scene", scene: { cast: ["zawadi", "neema"], loc: "garage", mood: "night", lines: [
        ln("zawadi", "That car knows your hands now. Neon Posta is next, if you're brave.", "Gari hilo linajua mikono yako sasa. Neon Posta ni inayofuata, ukiwa shujaa.", { pose: "laugh", shot: "ots" }),
        ln("neema", "He is brave. He is also coming home for dinner.", "Ni shujaa. Pia anakuja nyumbani kwa chakula cha jioni.", { act: "kiss", shot: "dolly" }) ] } },
    ], unlocks: "The customized-car series is open: Customs Cup, Neon Posta, Bandari Fuel Run." },
  { id: "gerejiYaSisi", title: "Gereji ya Sisi", sub: "Chapter 3 · Finale", giver: "mama", marker: "hq", letter: "M", color: "#fcd116", reward: 1000000, rep: 16,
    brief: { en: "Richi wants the garage. Kariakoo answers with engines.", sw: "Richi anataka gereji. Kariakoo inajibu kwa injini." },
    steps: [
      { k: "scene", scene: { title: "GEREJI YA SISI", sub: "Chapter 3 Finale", cast: ["mama", "neema", "zawadi", "deo"], loc: "hq", lines: [
        ln("mama", "Richi bought the garage debt. If Zawadi falls, every boda boy pays Posta to move.", "Richi amenunua deni la gereji. Zawadi akianguka, kila kijana wa boda atalipa Posta ili asonge.", { shot: "wide", pose: "angry" }),
        ln("neema", "Our wedding fund can clear half. Do not look at me like that — home is people first.", "Mfuko wetu wa harusi unaweza kulipa nusu. Usinitazame hivyo — nyumbani ni watu kwanza.", { shot: "close", pose: "talk" }),
        choice("garageFund", "neema", "The ring, the shop, the garage — all on one table.", "Pete, duka, gereji — vyote mezani moja.",
          ["together", "\"Together. We rebuild the fund together too.\"", "\"Pamoja. Tutajenga mfuko tena pamoja pia.\"", "garageTogether", "That is the man I chose at the seawall.", "Huyo ndiye mtu niliyemchagua ukutani mwa bahari."],
          ["turf", "\"The turf pays. Our home stays ours.\"", "\"Mitaa ilipe. Nyumbani kwetu kubaki kwetu.\"", "garageTurf", "Then make the turf deserve the bill, Baraka.", "Basi ifanye mitaa istahili bili, Baraka."], { love: ["neema", 16] }, { rep: 6 }),
        ln("deo", "Engines ready! Bajaj, boda, daladala, your blue promise — Kariakoo convoy!", "Injini tayari! Bajaj, boda, daladala, ahadi yako ya bluu — msafara wa Kariakoo!", { pose: "wave", shot: "dolly" }) ] } },
      { k: "goto", loc: "garage", vehicle: true, r: 9, label: { en: "Lead the convoy to Zawadi Customs", sw: "Ongoza msafara Zawadi Customs" }, cp: true },
      { k: "fight", loc: "garage", n: 5, guns: true, gang: "posta", waves: 1, label: { en: "Defend the garage from Richi's collectors", sw: "Linda gereji dhidi ya wakusanyaji wa Richi" }, cp: true },
      { k: "goto", loc: "postaHQ", vehicle: true, r: 8, timer: 240, label: { en: "Deliver the cleared debt to Richi", sw: "Mpelekee Richi deni lililolipwa" } },
      { k: "scene", scene: { cast: ["richi", "neema"], loc: "postaHQ", mood: "night", lines: [
        ln("richi", "A market, a garage, a fiancée with a ledger. You are becoming infrastructure, Baraka.", "Soko, gereji, mchumba mwenye leja. Unakuwa miundombinu, Baraka.", { shot: "ots", pose: "laugh" }),
        ln("neema", "Infrastructure lasts longer than chains, Richi.", "Miundombinu hudumu zaidi ya minyororo, Richi.", { pose: "point", shot: "close" }),
        ln("baraka", "Twende nyumbani.", "Twende nyumbani.", { act: "hug", shot: "orbit" }) ] } },
      { k: "do", flag: "chapter3", love: ["neema", 12], sms: ["zawadi", "Gereji ni yetu, shujaa. Magari yako yana nyumbani sasa. Neon Posta iko wazi 🏁"] },
    ], unlocks: "Chapter 3 complete. The garage, your cars, radio, fuel and the city on wheels stay open." },
];
