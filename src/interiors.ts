// BONGO CITY — Stage 3 interiors
// Every building in the district can be entered. Interiors are generated
// from the building's own seed when the player walks in, so the same house
// always has the same rooms, furniture and family — and no two houses are
// alike. One interior exists at a time and it is disposed on the way out,
// which is what keeps this smooth on a low-end Android phone.
import * as THREE from "three";
import { cloneModel } from "./models";

export type BuildingKind =
  | "house" | "apartment" | "hotel" | "shop" | "clothes" | "supermarket"
  | "restaurant" | "bank" | "hospital" | "police";

export interface BuildingRec {
  id: number; kind: BuildingKind; name: string; shopType: string;
  x: number; z: number; w: number; d: number; h: number; style: string;
  doorX: number; doorZ: number; doorFace: number; // heading that walks you in
  friendly: boolean; zone: string; sign: string;
}

export interface FigureLike {
  group: THREE.Group; hips: THREE.Group; torso: THREE.Group; headG: THREE.Group;
  arms: { sh: THREE.Group; el: THREE.Group }[]; legs: { hip: THREE.Group; knee: THREE.Group }[];
  umbrella: THREE.Group; phone: THREE.Mesh; sc: number;
}
export interface InteriorCtx {
  makeFigure: (kind: "civ" | "police" | "driver") => FigureLike;
  quality: "low" | "medium" | "high" | "ultra";
}

export interface InCollider { x: number; z: number; hw: number; hd: number; y0: number; y1: number; wall?: boolean }
export interface Spot {
  kind: "shop" | "atm" | "teller" | "exit" | "bed" | "wardrobe" | "lift" | "treat" | "desk" | "register" | "chai" | "agent"
    // Stage 9: your own home
    | "sleep9" | "shower9" | "cook9" | "tv9" | "furnish9" | "neema9" | "pet9" | "gym9" | "family9";
  x: number; z: number; y: number; r: number; label: string; shopType?: string; title?: string; seller?: string;
}
export interface RoomRect { name: string; x: number; z: number; hw: number; hd: number; y: number; kind: string }
export interface InNpc {
  fig: FigureLike; name: string; role: string; child: boolean; elder: boolean;
  x: number; z: number; y: number; heading: number; speed: number; phase: number; blend: number;
  activity: string; anchor: Anchor | null; state: "do" | "walk" | "react" | "flee" | "call" | "greet" | "sleep" | "stand" | "queue";
  timer: number; actT: number; seed: number; bubble: THREE.Sprite; bubbleT: number;
  path: { x: number; z: number; y: number }[]; homeRoom: string; asleep: boolean; staff: boolean;
  nextAct: string; nextAnchor: Anchor | null;
}
export interface Anchor { kind: string; x: number; z: number; y: number; heading: number; room: string; taken: boolean; bedY?: number }
export interface InteriorInstance {
  group: THREE.Group; colliders: InCollider[]; rooms: RoomRect[]; anchors: Anchor[];
  spawn: { x: number; z: number; y: number; heading: number };
  npcs: InNpc[]; spots: Spot[]; name: string; sub: string;
  restricted: { x: number; z: number; hw: number; hd: number; label: string } | null;
  surfaces: { x: number; z: number; hw: number; hd: number; y: number }[];
  ramps: { x: number; z: number; hw: number; hd: number; y0: number; y1: number; axis: "x" | "z"; dir: number }[];
  navNodes: { x: number; z: number; y: number }[];
  update: (dt: number, t: number, px: number, pz: number, py: number, hooks: LifeHooks) => void;
  dispose: () => void;
  familyName: string; openLabel: string;
  life: LifeState; tower: TowerBuild | null; rec: BuildingRec; floor: number; floors: number;
  counter: { x: number; z: number } | null;
  /** Where the ceiling lights are. The game lights the nearest two with a
   *  fixed pool of point lights that exists from the first frame, so the
   *  light count never changes and no shader ever recompiles at a door. */
  lamps: { x: number; y: number; z: number; color: number; power: number }[];
}
export interface LifeState {
  friendly: boolean; alert: number; stage: number; called: boolean; greeted: boolean;
  restrictedT: number; closed: boolean; alarmT: number; seenT: number; quietT: number;
}

// ---------- seeded rng ----------
export function mulberry(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rng = () => number;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pickR = <T,>(r: Rng, arr: T[]): T => arr[Math.floor(r() * arr.length)] ?? arr[0] as T;
const ri = (r: Rng, a: number, b: number) => a + r() * (b - a);

// ======================================================================
// THE ECONOMY — real TZS prices, Kariakoo to the supermarket
// ======================================================================
export interface OutfitDef {
  id: string; top: number; front: number; bottom: number; shoes: number; sole: number;
  kanga: number; cap: number; kofia: boolean; shades: boolean; chain: boolean;
}
export const OUTFITS: Record<string, OutfitDef> = {
  street: { id: "street", top: 0x0e6e6e, front: 0xf2efe6, bottom: 0x23272e, shoes: 0xf4f4f2, sole: 0xc2202e, kanga: -1, cap: -1, kofia: false, shades: true, chain: true },
  bongo: { id: "bongo", top: 0xc2202e, front: 0x14161a, bottom: 0x2c3a52, shoes: 0xf4f4f2, sole: 0x14161a, kanga: -1, cap: 0xc2202e, kofia: false, shades: true, chain: true },
  kitenge: { id: "kitenge", top: 0xc22e5c, front: 0xf5d76e, bottom: 0x1c1e22, shoes: 0x6b4a2f, sole: 0x3a2a18, kanga: 0, cap: -1, kofia: false, shades: false, chain: true },
  kitenge2: { id: "kitenge2", top: 0x0e7c86, front: 0xf0ece2, bottom: 0x23272e, shoes: 0xf4f4f2, sole: 0x0e7c86, kanga: 1, cap: -1, kofia: true, shades: false, chain: false },
  kanzu: { id: "kanzu", top: 0xf4f0e4, front: 0xf4f0e4, bottom: 0xe8e2d2, shoes: 0x6b4a2f, sole: 0x3a2a18, kanga: -1, cap: -1, kofia: true, shades: false, chain: false },
  suit: { id: "suit", top: 0x1b2432, front: 0xf6f8fa, bottom: 0x161d29, shoes: 0x14100c, sole: 0x0c0a08, kanga: -1, cap: -1, kofia: false, shades: true, chain: false },
  denim: { id: "denim", top: 0x2c4a72, front: 0xe8e0d0, bottom: 0x24405e, shoes: 0xd96a2c, sole: 0xf4f4f2, kanga: -1, cap: 0x23272e, kofia: false, shades: false, chain: true },
  sport: { id: "sport", top: 0x16a34a, front: 0xfcd116, bottom: 0x14161a, shoes: 0x38b6d8, sole: 0xf4f4f2, kanga: -1, cap: -1, kofia: false, shades: false, chain: false },
  gold: { id: "gold", top: 0x14161a, front: 0xe8c25e, bottom: 0x1c1e22, shoes: 0xe8c25e, sole: 0x14161a, kanga: -1, cap: 0x14161a, kofia: false, shades: true, chain: true },
  pwani: { id: "pwani", top: 0x38b6d8, front: 0xffffff, bottom: 0xe8dcc2, shoes: 0xf4f4f2, sole: 0x38b6d8, kanga: -1, cap: -1, kofia: false, shades: true, chain: true },
  hoodie: { id: "hoodie", top: 0x5b2d8e, front: 0x4a2575, bottom: 0x23272e, shoes: 0xf4f4f2, sole: 0x5b2d8e, kanga: -1, cap: 0x5b2d8e, kofia: false, shades: false, chain: true },
  safari: { id: "safari", top: 0xb3a06e, front: 0xa08c5c, bottom: 0x6e6248, shoes: 0x4a3421, sole: 0x2c1e12, kanga: -1, cap: 0xb3a06e, kofia: false, shades: true, chain: false },
  // Stage 9 wardrobe: the wedding, the careers, the country
  wedding9: { id: "wedding9", top: 0x1c2432, front: 0xf6f8fa, bottom: 0x161d29, shoes: 0x14100c, sole: 0x0c0a08, kanga: 0, cap: -1, kofia: false, shades: false, chain: true },
  shuka9: { id: "shuka9", top: 0xa01822, front: 0x1c1e22, bottom: 0x7c1420, shoes: 0x6b4a2f, sole: 0x3a2a18, kanga: -1, cap: -1, kofia: false, shades: false, chain: true },
  agbada9: { id: "agbada9", top: 0x312e81, front: 0xe8c25e, bottom: 0x27235e, shoes: 0x14100c, sole: 0x0c0a08, kanga: -1, cap: -1, kofia: true, shades: true, chain: true },
  gym9o: { id: "gym9o", top: 0x23272e, front: 0xc2202e, bottom: 0x14161a, shoes: 0xc2202e, sole: 0xf4f4f2, kanga: -1, cap: 0x14161a, kofia: false, shades: false, chain: false },
  police9: { id: "police9", top: 0xb3a06e, front: 0xa08c5c, bottom: 0x2e3a2a, shoes: 0x14100c, sole: 0x0c0a08, kanga: -1, cap: 0x2e3a2a, kofia: false, shades: true, chain: false },
  medic9: { id: "medic9", top: 0x0e7c86, front: 0xf4f8fa, bottom: 0x0c5a62, shoes: 0xf4f4f2, sole: 0x0e7c86, kanga: -1, cap: -1, kofia: false, shades: false, chain: false },
  driver9: { id: "driver9", top: 0xf0ece2, front: 0x1d4ed8, bottom: 0x23272e, shoes: 0x14100c, sole: 0x0c0a08, kanga: -1, cap: 0x1d4ed8, kofia: false, shades: true, chain: false },
  farmer9: { id: "farmer9", top: 0x7a8a4a, front: 0xe8dcc2, bottom: 0x5c5344, shoes: 0x4a3421, sole: 0x2c1e12, kanga: -1, cap: 0xe8b13a, kofia: false, shades: false, chain: false },
  ranger9: { id: "ranger9", top: 0x4a5c3e, front: 0x3e4f34, bottom: 0x3a4632, shoes: 0x4a3421, sole: 0x2c1e12, kanga: -1, cap: 0x4a5c3e, kofia: false, shades: true, chain: false },
  lake9: { id: "lake9", top: 0x38b6d8, front: 0xf0985e, bottom: 0xe8dcc2, shoes: 0x6b4a2f, sole: 0x3a2a18, kanga: 2, cap: -1, kofia: false, shades: true, chain: true },
};

export interface Item {
  id: string; name: string; en: string; price: number; icon: string;
  kind: "food" | "drink" | "meal" | "clothes" | "other" | "service";
  health?: number; stamina?: number; hunger?: number; note?: string; outfit?: string;
}
const I = (id: string, name: string, en: string, price: number, icon: string, kind: Item["kind"], extra: Partial<Item> = {}): Item =>
  ({ id, name, en, price, icon, kind, ...extra });

export const ITEMS: Record<string, Item> = {};
function def(...items: Item[]) { for (const it of items) ITEMS[it.id] = it; }
def(
  // street food & drink
  I("chips", "Chips Mayai", "Chip omelette, kachumbari on top", 4000, "🍳", "meal", { hunger: 46, health: 12 }),
  I("chips_plain", "Chips Kavu", "Plain chips with chilli", 2500, "🍟", "food", { hunger: 30, health: 6 }),
  I("mishkaki", "Mishkaki", "Charcoal beef skewers", 3000, "🍢", "food", { hunger: 28, health: 10 }),
  I("nyama_choma", "Nyama Choma", "Grilled goat, ugali and kachumbari", 14000, "🍖", "meal", { hunger: 85, health: 30, stamina: 20 }),
  I("wali_nyama", "Wali Nyama", "Rice and beef stew", 7000, "🍛", "meal", { hunger: 68, health: 18 }),
  I("ugali_samaki", "Ugali Samaki", "Ugali with lake fish", 9000, "🐟", "meal", { hunger: 74, health: 22 }),
  I("pilau", "Pilau ya Ijumaa", "Spiced pilau, the real one", 8000, "🍚", "meal", { hunger: 70, health: 18, stamina: 10 }),
  I("supu", "Supu ya Kuku", "Chicken soup with lime", 6000, "🍲", "meal", { hunger: 44, health: 34 }),
  I("maharage", "Wali Maharage", "Rice and beans, mama lishe style", 3500, "🫘", "meal", { hunger: 58, health: 12 }),
  I("mandazi", "Mandazi (4)", "Four fresh mandazi", 2000, "🍩", "food", { hunger: 24, health: 5 }),
  I("sambusa", "Sambusa (3)", "Beef sambusa, still hot", 2500, "🥟", "food", { hunger: 26, health: 7 }),
  I("mkate", "Mkate wa Kusukuma", "Chapati and eggs", 3000, "🫓", "food", { hunger: 34, health: 8 }),
  I("kuku", "Kuku wa Kuchoma", "Half grilled chicken", 12000, "🍗", "meal", { hunger: 80, health: 26 }),
  I("pizza", "Pizza ya Bongo", "Chicken, peppers, extra cheese", 18000, "🍕", "meal", { hunger: 90, health: 20 }),
  I("burger", "Bongo Burger", "Double beef, chips included", 13000, "🍔", "meal", { hunger: 78, health: 16 }),
  I("matunda", "Matunda Freshi", "Mango, pineapple, watermelon", 3000, "🥭", "food", { hunger: 20, health: 16, stamina: 12 }),
  I("ndizi", "Ndizi za Kuchoma", "Roasted bananas", 1500, "🍌", "food", { hunger: 18, health: 8 }),
  I("karanga", "Karanga", "Roasted groundnuts", 1000, "🥜", "food", { hunger: 10, stamina: 8 }),
  I("maji", "Maji Baridi", "Cold bottled water", 1000, "💧", "drink", { hunger: 4, health: 6, stamina: 18 }),
  I("soda", "Soda Baridi", "Ice-cold soda", 1500, "🥤", "drink", { hunger: 8, stamina: 22 }),
  I("juisi", "Juisi ya Matunda", "Fresh passion juice", 3500, "🧃", "drink", { hunger: 14, health: 12, stamina: 16 }),
  I("kahawa", "Kahawa ya Kilimanjaro", "Kilimanjaro coffee", 4000, "☕", "drink", { stamina: 55, health: 4 }),
  I("chai", "Chai ya Maziwa", "Milky spiced tea", 1500, "🍵", "drink", { hunger: 10, stamina: 26, health: 6 }),
  I("mtindi", "Mtindi", "Cultured milk", 2500, "🥛", "drink", { hunger: 16, health: 14 }),
  I("dafu", "Dafu", "Young coconut, opened for you", 2000, "🥥", "drink", { hunger: 12, health: 12, stamina: 20 }),
  I("energy", "Kinywaji cha Nguvu", "Energy drink — usilale!", 3500, "⚡", "drink", { stamina: 100, health: -2 }),
  // supermarket / general
  I("mkate2", "Mkate wa Duka", "Sliced bread loaf", 2800, "🍞", "food", { hunger: 36, health: 6 }),
  I("mayai", "Mayai (tray)", "Tray of eggs", 11000, "🥚", "other", { note: "For the house" }),
  I("mchele", "Mchele Kilo 5", "5kg Mbeya rice", 16000, "🌾", "other", { note: "For the house" }),
  I("biskuti", "Biskuti", "Tea biscuits", 2000, "🍪", "food", { hunger: 14, stamina: 6 }),
  I("chokoleti", "Chokoleti", "Chocolate bar", 3000, "🍫", "food", { hunger: 12, stamina: 24 }),
  I("icecream", "Aiskrimu", "Vanilla ice cream", 3500, "🍦", "food", { hunger: 14, health: 8, stamina: 10 }),
  I("sabuni", "Sabuni na Dawa ya Meno", "Soap and toothpaste", 4500, "🧼", "other", {}),
  I("tochi", "Tochi", "Torch for power cuts", 12000, "🔦", "other", { note: "Tanesco-proof" }),
  I("mwavuli", "Mwavuli", "Umbrella", 9000, "☂️", "other", { note: "Mvua ikinyesha" }),
  // pharmacy
  I("dawa", "Dawa za Maumivu", "Painkillers", 5000, "💊", "other", { health: 30, note: "Use from your bag" }),
  I("firstaid", "Vifaa vya Huduma ya Kwanza", "First aid kit", 18000, "🩹", "other", { health: 70, note: "Use from your bag" }),
  I("vitamini", "Vitamini", "Vitamins", 9000, "🍊", "other", { health: 18, stamina: 30, note: "Use from your bag" }),
  // phone / electronics
  I("vocha2", "Vocha ya Simu 2,000", "Airtime top-up", 2000, "📱", "other", { note: "Salio limeongezeka" }),
  I("vocha5", "Vocha ya Simu 5,000", "Airtime + data bundle", 5000, "📶", "other", { note: "Bando la wiki" }),
  I("earphones", "Earphones", "Bass-heavy earphones", 15000, "🎧", "other", {}),
  I("chaja", "Chaja ya Haraka", "Fast charger", 12000, "🔌", "other", {}),
  I("powerbank", "Power Bank", "20,000mAh power bank", 45000, "🔋", "other", {}),
  I("simu", "Simu Mpya", "New smartphone, 128GB", 420000, "📲", "other", { note: "Kamera kali sana" }),
  // tools / garage
  I("spana", "Spana na Vifaa", "Spanner set", 28000, "🔧", "other", {}),
  I("jeki", "Jeki ya Gari", "Car jack", 65000, "🛠️", "other", {}),
  I("mafuta", "Mafuta ya Injini", "Engine oil 4L", 55000, "🛢️", "other", {}),
  I("tairi", "Tairi Mpya", "New tyre, fitted", 145000, "🛞", "other", {}),
  I("betri", "Betri ya Gari", "Car battery", 185000, "⚙️", "other", {}),
  // cloth & market goods
  I("kanga", "Kanga", "Kanga with a proverb", 12000, "🧣", "other", { note: "\"Subira huvuta heri\"" }),
  I("kitenge_f", "Kitenge (mita 6)", "Six metres of kitenge", 28000, "🧵", "other", {}),
  I("viatu", "Viatu vya Ngozi", "Leather sandals, Maasai style", 18000, "🩴", "other", {}),
  I("mkoba", "Mkoba wa Kusuka", "Woven basket bag", 15000, "🧺", "other", {}),
  I("viungo", "Viungo vya Pilau", "Pilau spice mix", 4000, "🌶️", "other", {}),
  I("asali", "Asali ya Tabora", "Tabora honey", 14000, "🍯", "food", { hunger: 16, health: 20 }),
  I("kahawa_bean", "Kahawa (kilo)", "Kilimanjaro beans, 1kg", 22000, "🫘", "other", {}),
  I("saa", "Saa ya Mkononi", "Wrist watch, gold-look", 85000, "⌚", "other", {}),
  I("miwani", "Miwani ya Jua", "Sunglasses", 20000, "🕶️", "other", {}),
  // services
  I("kunyoa", "Kunyoa + Ndevu", "Haircut and beard trim", 6000, "💈", "service", { stamina: 30, note: "Safi sana!" }),
  I("kusuka", "Mtindo Mpya", "New style, saluni ya kisasa", 12000, "✂️", "service", { stamina: 40, health: 6 }),
  I("kuosha_gari", "Kuoshwa Gari", "Full car wash", 10000, "🚿", "service", {}),
  // outfits
  I("out_bongo", "Bongo Street", "Red jacket, cap, shades", 45000, "🧢", "clothes", { outfit: "bongo" }),
  I("out_kitenge", "Shati la Kitenge", "Kitenge shirt, Kariakoo cut", 38000, "👕", "clothes", { outfit: "kitenge" }),
  I("out_kitenge2", "Kitenge + Kofia", "Teal kitenge with kofia", 52000, "👔", "clothes", { outfit: "kitenge2" }),
  I("out_kanzu", "Kanzu Nyeupe", "White kanzu and kofia", 68000, "🤍", "clothes", { outfit: "kanzu" }),
  I("out_suit", "Suti ya Ofisini", "Tailored navy suit", 285000, "🤵", "clothes", { outfit: "suit" }),
  I("out_denim", "Denim Kamili", "Denim jacket and jeans", 72000, "👖", "clothes", { outfit: "denim" }),
  I("out_sport", "Jezi ya Taifa", "Green and gold football kit", 35000, "⚽", "clothes", { outfit: "sport" }),
  I("out_gold", "Mfalme wa Usiku", "Black and gold, night king", 165000, "👑", "clothes", { outfit: "gold" }),
  I("out_pwani", "Pwani Freshi", "Coastal sky blue and white", 48000, "🌊", "clothes", { outfit: "pwani" }),
  I("out_hoodie", "Hoodie ya Zambarau", "Purple hoodie and cap", 55000, "🧥", "clothes", { outfit: "hoodie" }),
  I("out_safari", "Safari Khaki", "Safari khaki and boots", 88000, "🦁", "clothes", { outfit: "safari" }),
  I("out_wedding9", "Suti ya Harusi — NEEMA", "Wedding suit, kitenge waistcoat", 650000, "🤵🏾", "clothes", { outfit: "wedding9" }),
  I("out_shuka9", "Shuka ya Kimasai", "Maasai red shuka", 75000, "🔴", "clothes", { outfit: "shuka9" }),
  I("out_agbada9", "Agbada ya Dhahabu", "Indigo and gold agbada", 320000, "👑", "clothes", { outfit: "agbada9" }),
  I("out_gym9o", "Mavazi ya Chuma Gym", "Gym kit", 45000, "🏋️", "clothes", { outfit: "gym9o" }),
  I("out_lake9", "Mwanza Machweo", "Lake sunset kitenge", 68000, "🌅", "clothes", { outfit: "lake9" }),
);

export const CATALOG: Record<string, string[]> = {
  "stall-food": ["chips", "chips_plain", "mishkaki", "sambusa", "mandazi", "ndizi", "karanga", "soda", "maji", "chai", "dafu"],
  "stall-fruit": ["matunda", "ndizi", "dafu", "juisi", "asali", "viungo", "karanga", "maji"],
  "stall-cloth": ["kanga", "kitenge_f", "viatu", "mkoba", "miwani", "saa", "out_kitenge", "out_sport", "out_bongo"],
  "stall-phone": ["vocha2", "vocha5", "earphones", "chaja", "powerbank", "miwani", "saa"],
  "stall-goods": ["tochi", "mwavuli", "sabuni", "spana", "kanga", "mkoba", "kahawa_bean", "asali"],
  general: ["maji", "soda", "biskuti", "chokoleti", "mkate2", "sabuni", "tochi", "vocha2", "karanga", "mandazi", "mwavuli"],
  pharmacy: ["dawa", "firstaid", "vitamini", "sabuni", "maji"],
  phone: ["vocha2", "vocha5", "earphones", "chaja", "powerbank", "simu", "miwani"],
  salon: ["kunyoa", "kusuka"],
  tools: ["spana", "jeki", "mafuta", "tairi", "betri", "tochi", "kuosha_gari"],
  supermarket: ["mkate2", "mayai", "mchele", "maji", "soda", "juisi", "mtindi", "biskuti", "chokoleti", "icecream",
    "matunda", "asali", "kahawa_bean", "viungo", "sabuni", "energy", "chips_plain", "sambusa", "tochi", "mwavuli", "dawa"],
  chips: ["chips", "chips_plain", "mishkaki", "kuku", "soda", "maji", "juisi", "chai"],
  mama: ["wali_nyama", "maharage", "ugali_samaki", "pilau", "supu", "mkate", "chai", "soda", "maji"],
  choma: ["nyama_choma", "kuku", "mishkaki", "chips", "soda", "juisi", "dafu", "maji"],
  cafe: ["kahawa", "chai", "mandazi", "mkate", "juisi", "icecream", "chokoleti", "biskuti"],
  bar: ["mishkaki", "nyama_choma", "chips", "soda", "juisi", "energy", "dafu"],
  fastfood: ["burger", "pizza", "chips_plain", "kuku", "soda", "icecream", "juisi"],
  clothes: ["out_bongo", "out_kitenge", "out_kitenge2", "out_kanzu", "out_denim", "out_sport", "out_pwani",
    "out_hoodie", "out_safari", "out_gold", "out_suit", "out_wedding9", "out_shuka9", "out_agbada9", "out_gym9o", "out_lake9",
    "kanga", "kitenge_f", "viatu", "miwani", "saa"],
};
export const SHOP_LINES: Record<string, { greet: string[]; buy: string[]; broke: string[] }> = {
  stall: {
    greet: ["Karibu sana rafiki! Bei nafuu leo!", "Mambo! Angalia, vyote freshi!", "Karibu dukani kwangu, usiogope bei!"],
    buy: ["Asante sana! Karibu tena!", "Umechagua vizuri, rafiki!", "Hiyo ni safi kabisa, asante!"],
    broke: ["Aisee, pesa haitoshi rafiki…", "Lete pesa za kutosha kwanza!", "Hmm, hiyo bei haijafika."],
  },
  shop: {
    greet: ["Karibu dukani. Nikusaidie nini?", "Habari yako, karibu sana.", "Karibu! Kila kitu kipo hapa."],
    buy: ["Asante kwa kununua.", "Karibu tena wakati wowote.", "Siku njema, rafiki."],
    broke: ["Samahani, pesa haitoshi.", "Kadi au simu pesa? Pesa taslimu haitoshi.", "Pole, hiyo haiwezekani leo."],
  },
  restaurant: {
    greet: ["Karibu! Chakula kiko tayari, moto kabisa!", "Kaa chini rafiki, unakula nini leo?", "Mama lishe yuko hapa, karibu!"],
    buy: ["Mlo mwema! Kula pole pole.", "Asante! Chakula chetu ni bora mjini.", "Karibu tena, tutakupikia freshi."],
    broke: ["Aisee… pesa haitoshi kwa hiyo.", "Chagua kitu kidogo kwanza, rafiki.", "Pole sana, bei ni hiyo."],
  },
  clothes: {
    greet: ["Karibu! Hapa ndipo pa kupendeza.", "Mambo ya fashion ni hapa, karibu!", "Angalia vitenge hivi — safi sana!"],
    buy: ["Utapendeza sana! Asante!", "Hiyo imekukaa vizuri kabisa.", "Sasa wewe ni mtu wa mjini!"],
    broke: ["Hiyo ni ya bei kidogo, rafiki…", "Pesa haitoshi, lakini karibu kuangalia.", "Rudi ukiwa na pesa, tutakushonea."],
  },
  bank: {
    greet: ["Karibu Benki ya Bongo. Nikuhudumie vipi?", "Habari yako, karibu benki.", "Karibu sana. Akaunti yako iko salama."],
    buy: ["Imekamilika. Asante kwa kutuamini.", "Tayari. Siku njema!", "Akaunti yako imesasishwa."],
    broke: ["Samahani, salio halitoshi.", "Hakuna pesa za kutosha kwenye akaunti.", "Pole, jaribu kiasi kidogo."],
  },
};

// ======================================================================
// textures (all painted in code, cached)
// ======================================================================
const texCache = new Map<string, THREE.Texture>();
let inTexScale11 = 1, inTexAniso11 = 4;
export function setInteriorTextureBudget11(scale: number, aniso: number) { inTexScale11 = scale; inTexAniso11 = aniso; }
export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = Math.max(16, Math.round(w * inTexScale11)); cv.height = Math.max(16, Math.round(h * inTexScale11));
  const c = cv.getContext("2d");
  if (c) { c.scale(cv.width / w, cv.height / h); draw(c, w, h); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = inTexAniso11;
  return t;
}
function cached(key: string, make: () => THREE.Texture): THREE.Texture {
  const hit = texCache.get(key); if (hit) return hit;
  const t = make(); texCache.set(key, t); return t;
}
function speckle(c: CanvasRenderingContext2D, w: number, h: number, n: number, r: Rng, alpha = 0.08) {
  for (let i = 0; i < n; i++) {
    const g = Math.floor(r() * 255);
    c.fillStyle = `rgba(${g},${g},${g},${alpha})`;
    c.fillRect(r() * w, r() * h, 2, 2);
  }
}

export const KANGA_SETS: [string, string, string][] = [
  ["#c22e5c", "#f5d76e", "#0e7c86"], ["#0e7c86", "#f0ece2", "#e8842c"],
  ["#e8b13a", "#7c2d12", "#14532d"], ["#312e81", "#f5d76e", "#c22e5c"],
  ["#14532d", "#fcd116", "#f0ece2"], ["#c2502e", "#fde68a", "#312e81"],
  ["#86198f", "#fae8ff", "#e8b13a"], ["#0369a1", "#fcd116", "#c22e5c"],
];
export function kangaTex(i: number): THREE.Texture {
  return cached(`kanga${i}`, () => {
    const [bg, fg, ac] = KANGA_SETS[Math.abs(i) % KANGA_SETS.length] as [string, string, string];
    const r = mulberry(7000 + i * 131);
    return canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      // border bands like a real kanga
      c.fillStyle = ac; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26);
      c.fillRect(0, 0, 26, h); c.fillRect(w - 26, 0, 26, h);
      c.fillStyle = fg;
      for (let x = 13; x < w; x += 26) { c.beginPath(); c.arc(x, 13, 6, 0, 7); c.fill(); c.beginPath(); c.arc(x, h - 13, 6, 0, 7); c.fill(); }
      for (let y = 13; y < h; y += 26) { c.beginPath(); c.arc(13, y, 6, 0, 7); c.fill(); c.beginPath(); c.arc(w - 13, y, 6, 0, 7); c.fill(); }
      // central medallion + scattered motifs
      c.strokeStyle = fg; c.lineWidth = 4;
      c.beginPath(); c.arc(w / 2, h / 2, 62, 0, 7); c.stroke();
      c.fillStyle = ac; c.beginPath(); c.arc(w / 2, h / 2, 54, 0, 7); c.fill();
      c.fillStyle = fg;
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        c.save(); c.translate(w / 2 + Math.cos(a) * 38, h / 2 + Math.sin(a) * 38); c.rotate(a);
        c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, 7); c.fill(); c.restore();
      }
      c.beginPath(); c.arc(w / 2, h / 2, 15, 0, 7); c.fill();
      for (let k = 0; k < 46; k++) {
        const x = 34 + r() * (w - 68), y = 34 + r() * (h - 68);
        if (Math.hypot(x - w / 2, y - h / 2) < 72) continue;
        c.fillStyle = k % 2 ? fg : ac;
        c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill();
        c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fillStyle = bg; c.fill();
      }
    });
  });
}

function floorTex(kind: string): THREE.Texture {
  return cached(`floor-${kind}`, () => {
    const r = mulberry(kind.length * 977 + 13);
    const t = canvasTex(256, 256, (c, w, h) => {
      if (kind === "wood") {
        c.fillStyle = "#8a6544"; c.fillRect(0, 0, w, h);
        for (let y = 0; y < 6; y++) {
          c.fillStyle = ["#966f4a", "#7e5c3c", "#a07852", "#8a6544"][y % 4] as string;
          c.fillRect(0, y * 43, w, 41);
          c.strokeStyle = "rgba(60,40,22,0.35)"; c.lineWidth = 1.4;
          for (let k = 0; k < 7; k++) {
            c.beginPath(); c.moveTo(0, y * 43 + 4 + k * 6);
            c.bezierCurveTo(70, y * 43 + 2 + k * 6, 180, y * 43 + 8 + k * 6, w, y * 43 + 4 + k * 6); c.stroke();
          }
          c.fillStyle = "rgba(40,26,14,0.8)"; c.fillRect(0, y * 43 + 41, w, 2);
          c.fillRect(((y * 97) % 200) + 20, y * 43, 2, 41);
        }
      } else if (kind === "terrazzo") {
        c.fillStyle = "#c9c2b2"; c.fillRect(0, 0, w, h);
        const cols = ["#8a7a5f", "#5c5344", "#e8e2d2", "#a08c6e", "#3d3830", "#c2502e"];
        for (let i = 0; i < 900; i++) {
          c.fillStyle = cols[Math.floor(r() * cols.length)] as string;
          c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, 7); c.fill();
        }
        c.strokeStyle = "rgba(90,82,68,0.6)"; c.lineWidth = 3;
        c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h);
        c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
      } else if (kind === "concrete") {
        c.fillStyle = "#a9a49a"; c.fillRect(0, 0, w, h);
        speckle(c, w, h, 3000, r, 0.1);
        for (let i = 0; i < 14; i++) {
          c.fillStyle = `rgba(90,84,74,${0.08 + r() * 0.14})`;
          c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 40, 10 + r() * 26, r() * 3, 0, 7); c.fill();
        }
        c.strokeStyle = "rgba(80,75,66,0.55)"; c.lineWidth = 2.5; c.strokeRect(0, 0, w, h);
      } else if (kind === "shop") {
        c.fillStyle = "#d8dde0"; c.fillRect(0, 0, w, h);
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          if ((x + y) % 2 === 0) { c.fillStyle = "#c2ccd2"; c.fillRect(x * 64, y * 64, 64, 64); }
          c.fillStyle = "rgba(255,255,255,0.5)";
          c.beginPath(); c.moveTo(x * 64, y * 64 + 64); c.lineTo(x * 64 + 26, y * 64);
          c.lineTo(x * 64 + 42, y * 64); c.lineTo(x * 64 + 16, y * 64 + 64); c.fill();
        }
        c.strokeStyle = "rgba(120,132,140,0.8)"; c.lineWidth = 2;
        for (let i = 0; i <= 4; i++) {
          c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke();
          c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke();
        }
      } else if (kind === "marble" || kind === "marble-dark") {
        const dark = kind === "marble-dark";
        c.fillStyle = dark ? "#2a2e33" : "#eef0f2"; c.fillRect(0, 0, w, h);
        for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
          const ox = x * 128, oy = y * 128;
          c.fillStyle = dark ? (x + y) % 2 ? "#23272c" : "#2f343b" : (x + y) % 2 ? "#e4e8ec" : "#f4f6f8";
          c.fillRect(ox, oy, 128, 128);
          // veining — long drifting strokes with fine branches
          for (let v = 0; v < 7; v++) {
            const grey = dark ? 190 + r() * 60 : 110 + r() * 70;
            c.strokeStyle = `rgba(${grey},${grey + 4},${grey + 10},${0.25 + r() * 0.5})`;
            c.lineWidth = 0.6 + r() * 1.8;
            let px = ox + r() * 128, py = oy;
            c.beginPath(); c.moveTo(px, py);
            while (py < oy + 128) {
              px += (r() - 0.5) * 34; py += 8 + r() * 16;
              c.lineTo(px, py);
              if (r() < 0.4) { c.moveTo(px, py); c.lineTo(px + (r() - 0.5) * 46, py + 10 + r() * 22); c.moveTo(px, py); }
            }
            c.stroke();
          }
          if (!dark && r() < 0.8) { // a thread of gold in the stone
            c.strokeStyle = "rgba(196,158,84,0.5)"; c.lineWidth = 1.1;
            let px = ox, py = oy + r() * 128;
            c.beginPath(); c.moveTo(px, py);
            while (px < ox + 128) { px += 10 + r() * 18; py += (r() - 0.5) * 26; c.lineTo(px, py); }
            c.stroke();
          }
          c.strokeStyle = dark ? "rgba(10,12,14,0.9)" : "rgba(150,158,166,0.9)"; c.lineWidth = 2.5;
          c.strokeRect(ox, oy, 128, 128);
          c.fillStyle = "rgba(255,255,255,0.10)"; // polished sheen
          c.beginPath(); c.moveTo(ox, oy + 128); c.lineTo(ox + 44, oy); c.lineTo(ox + 74, oy); c.lineTo(ox + 30, oy + 128); c.fill();
        }
      } else if (kind.startsWith("carpet")) {
        const base = { "carpet-teal": "#1d4a4a", "carpet-wine": "#5c2430", "carpet-sand": "#b09a74", "carpet-navy": "#24344e" }[kind] ?? "#4a4238";
        c.fillStyle = base; c.fillRect(0, 0, w, h);
        // pile — thousands of tiny strokes in slightly varied shades
        for (let i = 0; i < 5200; i++) {
          c.fillStyle = r() < 0.5 ? "rgba(255,240,214,0.10)" : "rgba(8,6,4,0.14)";
          c.fillRect(r() * w, r() * h, 2.2, 1.1);
        }
        // woven medallion pattern, worn soft
        c.strokeStyle = "rgba(232,194,94,0.34)"; c.lineWidth = 2;
        for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
          const cx = x * 128 + 64, cy = y * 128 + 64;
          c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4);
          c.strokeRect(-38, -38, 76, 76); c.strokeRect(-24, -24, 48, 48);
          c.restore();
          c.beginPath(); c.arc(cx, cy, 12, 0, 7); c.stroke();
          c.fillStyle = "rgba(232,194,94,0.3)";
          for (let k = 0; k < 8; k++) {
            const a = k / 8 * Math.PI * 2;
            c.beginPath(); c.arc(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 3.4, 0, 7); c.fill();
          }
        }
      } else if (kind === "parquet") {
        c.fillStyle = "#6e4f30"; c.fillRect(0, 0, w, h);
        const tones = ["#7e5c3c", "#966f4a", "#5c4230", "#a07852"];
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          c.save(); c.translate(x * 32 + 16, y * 32 + 16);
          c.rotate((x + y) % 2 ? 0 : Math.PI / 2);
          for (let k = 0; k < 4; k++) {
            c.fillStyle = tones[Math.floor(r() * 4)] as string;
            c.fillRect(-16, -16 + k * 8, 32, 7.2);
          }
          c.restore();
        }
        c.strokeStyle = "rgba(40,26,14,0.55)"; c.lineWidth = 1.6;
        for (let i = 0; i <= 8; i++) {
          c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke();
          c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke();
        }
      } else { // tiles in a colour
        const base = { "tiles-cream": "#e6dcc4", "tiles-mint": "#bcd8c8", "tiles-blue": "#b4cce0", "tiles-rose": "#e0c2b4" }[kind] ?? "#e6dcc4";
        c.fillStyle = base; c.fillRect(0, 0, w, h);
        speckle(c, w, h, 700, r, 0.05);
        c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 1;
        c.strokeStyle = "rgba(110,100,84,0.75)"; c.lineWidth = 3;
        for (let i = 0; i <= 4; i++) {
          c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke();
          c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke();
        }
        c.fillStyle = "rgba(90,80,64,0.5)";
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
          c.save(); c.translate(x * 64 + 32, y * 64 + 32); c.rotate(Math.PI / 4);
          c.fillRect(-6, -6, 12, 12); c.restore();
        }
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}

function wallTex(color: string, trim: string): THREE.Texture {
  return cached(`wall-${color}-${trim}`, () => {
    const seed = color.length * 313 + color.charCodeAt(1) * 7 + color.charCodeAt(3) * 29 + trim.charCodeAt(2) * 3;
    const r = mulberry(seed);
    const t = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = color; c.fillRect(0, 0, w, h);
      // every house paints differently: plain plaster, stripes, damask
      // diamonds, a two-tone dado, stencilled arches or a kanga band
      const style = seed % 6;
      if (style === 1) { // tone-on-tone stripes
        for (let x = 0; x < w; x += 32) {
          c.fillStyle = "rgba(255,255,255,0.13)"; c.fillRect(x, 0, 16, h);
          c.fillStyle = "rgba(60,48,30,0.07)"; c.fillRect(x + 16, 0, 2, h);
        }
      } else if (style === 2) { // damask diamonds
        c.strokeStyle = "rgba(255,255,255,0.20)"; c.lineWidth = 1.6;
        c.fillStyle = "rgba(80,64,38,0.16)";
        for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
          const cx = x * 64 + (y % 2 ? 32 : 0), cy = y * 56 + 18;
          c.save(); c.translate(cx, cy); c.rotate(Math.PI / 4);
          c.strokeRect(-15, -15, 30, 30); c.strokeRect(-8, -8, 16, 16);
          c.restore();
          c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.fill();
        }
      } else if (style === 3) { // two-tone with a chair rail
        c.fillStyle = trim; c.globalAlpha = 0.5; c.fillRect(0, h * 0.62, w, h * 0.38); c.globalAlpha = 1;
        c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect(0, h * 0.62 - 4, w, 5);
        c.fillStyle = "rgba(0,0,0,0.14)"; c.fillRect(0, h * 0.62 + 1, w, 3);
        for (let x = 8; x < w; x += 42) { // wall panels below the rail
          c.strokeStyle = "rgba(255,255,255,0.28)"; c.lineWidth = 2;
          c.strokeRect(x, h * 0.68, 30, h * 0.2);
        }
      } else if (style === 4) { // stencilled arches, very coastal
        c.strokeStyle = "rgba(255,255,255,0.26)"; c.lineWidth = 3;
        for (let x = 0; x < 4; x++) {
          const cx = x * 72 + 36;
          c.beginPath();
          c.moveTo(cx - 26, h * 0.9); c.lineTo(cx - 26, h * 0.34);
          c.arc(cx, h * 0.34, 26, Math.PI, 0);
          c.lineTo(cx + 26, h * 0.9); c.stroke();
          c.beginPath();
          c.moveTo(cx - 18, h * 0.9); c.lineTo(cx - 18, h * 0.38);
          c.arc(cx, h * 0.38, 18, Math.PI, 0);
          c.lineTo(cx + 18, h * 0.9); c.stroke();
        }
      } else if (style === 5) { // painted kanga band along the top
        c.fillStyle = trim; c.fillRect(0, 10, w, 30);
        c.fillStyle = "rgba(255,246,224,0.92)";
        for (let x = 0; x < w; x += 26) {
          c.save(); c.translate(x + 13, 25); c.rotate(Math.PI / 4);
          c.fillRect(-6, -6, 12, 12); c.restore();
          c.beginPath(); c.arc(x + 13, 25, 2.6, 0, 7); c.fillStyle = trim; c.fill();
          c.fillStyle = "rgba(255,246,224,0.92)";
        }
        c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(0, 40, w, 3);
      }
      speckle(c, w, h, 1400, r, 0.04);
      // gentle plaster patches
      for (let i = 0; i < 10; i++) {
        c.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`;
        c.beginPath(); c.ellipse(r() * w, r() * h, 24 + r() * 60, 16 + r() * 40, r() * 3, 0, 7); c.fill();
      }
      c.fillStyle = trim; c.fillRect(0, h - 26, w, 26);          // skirting
      c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(0, h - 30, w, 4);
      c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(0, 0, w, 7);
    });
    t.wrapS = THREE.RepeatWrapping;
    return t;
  });
}

function goodsTex(kind: string, seed: number): THREE.Texture {
  return cached(`goods-${kind}-${seed % 5}`, () => {
    const r = mulberry(seed * 7919 + kind.length * 31);
    const palettes: Record<string, string[]> = {
      food: ["#c2202e", "#e8b13a", "#16a34a", "#0e7c86", "#f0ece2", "#d96a2c", "#312e81"],
      drinks: ["#c2202e", "#0e7cb8", "#16a34a", "#e8842c", "#38b6d8", "#f5d76e"],
      pharmacy: ["#f2f4f6", "#bfe3ea", "#0e7c86", "#e8f2e4", "#c2202e", "#f5d76e"],
      phone: ["#14161a", "#232a33", "#0e7c86", "#c2202e", "#f0ece2", "#312e81"],
      tools: ["#3a3f44", "#e86a1e", "#c2202e", "#f5c518", "#23272e", "#707880"],
      cloth: ["#c22e5c", "#e8b13a", "#0e7c86", "#86198f", "#14532d", "#c2502e", "#0369a1"],
      general: ["#c2202e", "#e8b13a", "#16a34a", "#f0ece2", "#0e7c86", "#d96a2c", "#5b2d8e"],
    };
    const pal = palettes[kind] ?? palettes.general as string[];
    return canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = "#4a4238"; c.fillRect(0, 0, w, h);
      const rows = 5;
      for (let row = 0; row < rows; row++) {
        const y0 = row * (h / rows), rh = h / rows;
        c.fillStyle = "#332d26"; c.fillRect(0, y0, w, rh);
        let x = 6;
        while (x < w - 18) {
          const bw = 20 + r() * 38, bh = rh * (0.62 + r() * 0.3);
          const col = pal[Math.floor(r() * pal.length)] as string;
          const by = y0 + rh - 9 - bh;
          if (kind === "drinks" && r() < 0.75) { // bottles
            const n = Math.max(2, Math.floor(bw / 15));
            for (let k = 0; k < n; k++) {
              const bx = x + k * 15 + 2;
              c.fillStyle = col;
              c.beginPath(); c.roundRect(bx, by + 12, 12, bh - 12, 4); c.fill();
              c.fillRect(bx + 3.5, by, 5, 14);
              c.fillStyle = "rgba(255,255,255,0.92)"; c.fillRect(bx + 1, by + bh * 0.42, 10, bh * 0.26);
              c.fillStyle = "rgba(255,255,255,0.45)"; c.fillRect(bx + 2, by + 14, 3, bh - 18);
            }
          } else if (kind === "cloth") { // folded fabric bolts
            for (let k = 0; k < 4; k++) {
              c.fillStyle = pal[Math.floor(r() * pal.length)] as string;
              c.beginPath(); c.roundRect(x, by + k * (bh / 4), bw, bh / 4 - 3, 5); c.fill();
              c.fillStyle = "rgba(255,255,255,0.55)";
              for (let d = 0; d < 6; d++) { c.beginPath(); c.arc(x + 8 + d * (bw - 14) / 5, by + k * (bh / 4) + bh / 8, 3, 0, 7); c.fill(); }
            }
          } else { // boxes, tins, packets
            c.fillStyle = col; c.fillRect(x, by, bw, bh);
            c.fillStyle = "rgba(255,255,255,0.92)";
            c.fillRect(x + 3, by + bh * 0.14, bw - 6, bh * 0.3);
            c.fillStyle = "rgba(20,24,30,0.85)";
            c.fillRect(x + 6, by + bh * 0.2, bw - 12, 4);
            c.fillRect(x + 6, by + bh * 0.3, (bw - 12) * 0.65, 3.5);
            c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x, by, 5, bh);
            c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x + bw - 5, by, 5, bh);
            if (r() < 0.4) { c.fillStyle = "#f5d76e"; c.beginPath(); c.arc(x + bw / 2, by + bh * 0.68, Math.min(11, bw * 0.26), 0, 7); c.fill(); }
          }
          x += bw + 4 + r() * 7;
        }
        // shelf board + price tags
        c.fillStyle = "#7a6a54"; c.fillRect(0, y0 + rh - 9, w, 9);
        c.fillStyle = "#9a8870"; c.fillRect(0, y0 + rh - 9, w, 3);
        for (let tx = 22; tx < w; tx += 62 + r() * 40) {
          c.fillStyle = "#f7f2df"; c.fillRect(tx, y0 + rh - 24, 30, 15);
          c.fillStyle = "#17202a"; c.font = "800 11px Archivo, Arial"; c.textAlign = "center";
          c.fillText(`${(1 + Math.floor(r() * 24)) * 500}`, tx + 15, y0 + rh - 13);
        }
      }
    });
  });
}

export function signTexture(text: string, bg: string, fg: string, sub = ""): THREE.Texture {
  return cached(`sign-${text}-${bg}`, () => canvasTex(1024, sub ? 192 : 144, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    let size = sub ? 82 : 88; c.font = `900 ${size}px Archivo, Arial, sans-serif`;
    while (c.measureText(text).width > w - 70 && size > 24) { size -= 5; c.font = `900 ${size}px Archivo, Arial, sans-serif`; }
    c.fillText(text, w / 2, sub ? h * 0.4 : h / 2);
    if (sub) {
      c.font = "800 34px Archivo, Arial, sans-serif"; c.globalAlpha = 0.85;
      c.fillText(sub, w / 2, h * 0.78);
    }
  }));
}

function posterTex(i: number): THREE.Texture {
  return cached(`poster${i % 8}`, () => {
    const kinds = [
      ["#c2202e", "#ffffff", "BONGO FC", "USHINDI NI WETU"],
      ["#14532d", "#fcd116", "PWANI UNITED", "BAHARI YETU, TIMU YETU"],
      ["#0c4a6e", "#bae6fd", "ZANZIBAR", "TEMBELEA PWANI"],
      ["#e8b13a", "#3a2408", "SIMU PESA", "TUMA PESA HARAKA"],
      ["#312e81", "#f5d76e", "SAFARI", "SERENGETI INAKUSUBIRI"],
      ["#0e7c86", "#ffffff", "KARIBU", "BONGO CITY"],
      ["#7c2d12", "#fed7aa", "KAHAWA", "KILIMANJARO ASILI"],
      ["#86198f", "#fae8ff", "VITENGE", "KARIAKOO FASHION"],
    ];
    const [bg, fg, big, small] = kinds[Math.abs(i) % kinds.length] as [string, string, string, string];
    const r = mulberry(i * 4441 + 7);
    return canvasTex(256, 340, (c, w, h) => {
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      // simple painted scene: sun, hills, acacia
      const g = c.createLinearGradient(0, 0, 0, h * 0.66);
      g.addColorStop(0, "rgba(255,220,170,0.95)"); g.addColorStop(1, "rgba(240,140,80,0.9)");
      c.fillStyle = g; c.fillRect(14, 14, w - 28, h * 0.6);
      c.fillStyle = "#fff3cf"; c.beginPath(); c.arc(w * (0.3 + r() * 0.4), h * 0.3, 34, 0, 7); c.fill();
      c.fillStyle = "rgba(60,40,60,0.85)";
      c.beginPath(); c.moveTo(14, h * 0.62);
      c.lineTo(70, h * 0.42); c.lineTo(130, h * 0.56); c.lineTo(190, h * 0.4); c.lineTo(w - 14, h * 0.58);
      c.lineTo(w - 14, h * 0.62); c.fill();
      c.fillStyle = "#241a12";
      c.fillRect(w * 0.68, h * 0.34, 7, h * 0.28);
      c.beginPath(); c.ellipse(w * 0.7, h * 0.32, 58, 13, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(w * 0.62, h * 0.27, 34, 9, -0.15, 0, 7); c.fill();
      c.fillStyle = fg; c.textAlign = "center";
      let size = 46; c.font = `900 ${size}px Archivo, Arial`;
      while (c.measureText(big).width > w - 30 && size > 18) { size -= 3; c.font = `900 ${size}px Archivo, Arial`; }
      c.fillText(big, w / 2, h * 0.78);
      c.font = "800 17px Archivo, Arial"; c.globalAlpha = 0.88;
      c.fillText(small, w / 2, h * 0.78 + 34);
    });
  });
}

function photoTex(seed: number): THREE.Texture {
  return cached(`photo${seed % 6}`, () => {
    const r = mulberry(seed * 1237 + 5);
    return canvasTex(256, 192, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#bfe0f2"); g.addColorStop(0.62, "#e8dcc0"); g.addColorStop(1, "#9a8a6a");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(70,110,70,0.8)";
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(r() * w, h * 0.5, 18 + r() * 22, 0, 7); c.fill(); }
      const n = 3 + Math.floor(r() * 4);
      const cols = ["#c22e5c", "#0e7c86", "#e8b13a", "#312e81", "#c2202e", "#f0ece2", "#14532d"];
      for (let i = 0; i < n; i++) {
        const x = w / 2 + (i - (n - 1) / 2) * 34, tall = i % 3 === 2 ? 0.68 : 1;
        const top = h * (1 - 0.58 * tall);
        c.fillStyle = cols[Math.floor(r() * cols.length)] as string;
        c.beginPath(); c.roundRect(x - 13, top + 16, 26, h - top - 10, 8); c.fill();
        c.fillStyle = "#5c3a20"; c.beginPath(); c.arc(x, top + 8, 10, 0, 7); c.fill();
        c.fillStyle = "#14100c"; c.beginPath(); c.arc(x, top + 4, 10.5, Math.PI, 0); c.fill();
      }
      c.fillStyle = "rgba(255,240,210,0.22)"; c.fillRect(0, 0, w, h);
    });
  });
}

function menuTex(title: string, rows: [string, string][]): THREE.Texture {
  return cached(`menu-${title}`, () => canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = "#1d2422"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#c9a86a"; c.lineWidth = 6; c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = "#f5d76e"; c.textAlign = "center";
    let size = 54; c.font = `900 ${size}px Archivo, Arial`;
    while (c.measureText(title).width > w - 60 && size > 22) { size -= 4; c.font = `900 ${size}px Archivo, Arial`; }
    c.fillText(title, w / 2, 82);
    c.fillStyle = "#c9a86a"; c.fillRect(60, 108, w - 120, 3);
    c.font = "800 21px Archivo, Arial"; c.fillStyle = "rgba(245,215,110,0.8)";
    c.fillText("— MENYU YA LEO —", w / 2, 142);
    rows.forEach(([name, price], i) => {
      const y = 196 + i * 52;
      c.fillStyle = "#f2efe2"; c.textAlign = "left"; c.font = "800 27px Archivo, Arial";
      c.fillText(name, 44, y);
      c.fillStyle = "rgba(242,239,226,0.4)";
      for (let x = 48 + c.measureText(name).width + 12; x < w - 140; x += 12) c.fillRect(x, y - 4, 5, 2.5);
      c.fillStyle = "#f5d76e"; c.textAlign = "right"; c.font = "900 27px Archivo, Arial";
      c.fillText(price, w - 44, y);
    });
  }));
}

// a television that actually shows something: news, football, bongo flava
class TvScreen {
  tex: THREE.Texture; private cv: HTMLCanvasElement; private c: CanvasRenderingContext2D | null;
  private t = 0; channel: number; on = true;
  constructor(channel: number) {
    this.channel = channel % 3;
    this.cv = document.createElement("canvas"); this.cv.width = 256; this.cv.height = 144;
    this.c = this.cv.getContext("2d");
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.draw(0);
  }
  update(dt: number, t: number) {
    this.t += dt;
    if (this.t < 0.12) return;
    this.t = 0; this.draw(t);
  }
  private draw(t: number) {
    const c = this.c; if (!c) return;
    const w = 256, h = 144;
    if (!this.on) {
      c.fillStyle = "#0a0e12"; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(160,190,210,0.13)";
      c.beginPath(); c.moveTo(30, h); c.lineTo(110, 0); c.lineTo(150, 0); c.lineTo(70, h); c.fill();
      this.tex.needsUpdate = true; return;
    }
    if (this.channel === 0) { // football
      c.fillStyle = "#2e7a3a"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) if (i % 2) { c.fillStyle = "#358544"; c.fillRect(i * 32, 0, 32, h); }
      c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
      c.beginPath(); c.arc(w / 2, h / 2, 30, 0, 7); c.stroke();
      c.strokeRect(0, 34, 42, 76); c.strokeRect(w - 42, 34, 42, 76);
      const r = mulberry(42);
      for (let i = 0; i < 16; i++) {
        const bx = r() * w, by = 14 + r() * (h - 28);
        const x = bx + Math.sin(t * 0.7 + i * 2.4) * 26, y = by + Math.cos(t * 0.55 + i * 1.7) * 10;
        c.fillStyle = i % 2 ? "#c2202e" : "#14532d";
        c.beginPath(); c.roundRect(x - 3.5, y - 3, 7, 11, 3); c.fill();
        c.fillStyle = "#5c3a20"; c.beginPath(); c.arc(x, y - 6.5, 3.4, 0, 7); c.fill();
      }
      const bx = w / 2 + Math.sin(t * 0.45) * 78, by = h / 2 + Math.cos(t * 0.8) * 34;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(bx, by, 3.6, 0, 7); c.fill();
      c.fillStyle = "rgba(8,12,16,0.88)"; c.beginPath(); c.roundRect(8, 8, 132, 24, 5); c.fill();
      c.fillStyle = "#fff"; c.font = "900 15px Archivo, Arial"; c.textAlign = "left";
      c.fillText(`BONGO 2-1 PWANI`, 16, 25);
      c.fillStyle = "#f5d76e"; c.fillText(`${62 + Math.floor(t / 4) % 28}'`, 112, 25);
    } else if (this.channel === 1) { // news
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#123a7a"); g.addColorStop(1, "#0c2246");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = "rgba(80,160,230,0.35)";
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(196, 62, 18 + i * 13, 0, 7); c.strokeStyle = "rgba(120,190,250,0.5)"; c.lineWidth = 2; c.stroke(); }
      // presenter
      c.fillStyle = "#1b2432"; c.beginPath(); c.roundRect(58, 74, 74, 60, 16); c.fill();
      c.fillStyle = "#f6f8fa"; c.beginPath(); c.moveTo(82, 76); c.lineTo(108, 76); c.lineTo(95, 112); c.fill();
      c.fillStyle = "#c2202e"; c.beginPath(); c.moveTo(91, 78); c.lineTo(99, 78); c.lineTo(97, 112); c.lineTo(93, 112); c.fill();
      c.fillStyle = "#5c3a20"; c.beginPath(); c.arc(95, 54 + Math.sin(t * 2.2) * 1.6, 19, 0, 7); c.fill();
      c.fillStyle = "#14100c"; c.beginPath(); c.arc(95, 47, 19.5, Math.PI * 1.02, -0.06); c.fill();
      c.fillStyle = "rgba(10,16,24,0.92)"; c.fillRect(0, h - 34, w, 34);
      c.fillStyle = "#c2202e"; c.fillRect(0, h - 34, 66, 34);
      c.fillStyle = "#fff"; c.font = "900 16px Archivo, Arial"; c.textAlign = "center";
      c.fillText("HABARI", 33, h - 12);
      const stories = ["SOKO LA KARIAKOO LAFUNGULIWA UPYA", "MVUA KUBWA YATARAJIWA PWANI", "BONGO FC YASHINDA TENA", "DARAJA LA BAHARI LAKAMILIKA", "DALADALA MPYA ZAFIKA MJINI"];
      c.textAlign = "left"; c.font = "800 14px Archivo, Arial";
      const s = stories[Math.floor(t / 7) % stories.length] as string;
      c.fillText(s, 76 - (t % 7) * 8, h - 12);
    } else { // music video
      const hue = (t * 26) % 360;
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `hsl(${hue},72%,26%)`); g.addColorStop(1, `hsl(${(hue + 90) % 360},80%,14%)`);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 22; i++) {
        const bh = 12 + Math.abs(Math.sin(t * 4.4 + i * 0.9)) * 62;
        c.fillStyle = `hsla(${(hue + i * 9) % 360},90%,64%,0.85)`;
        c.beginPath(); c.roundRect(8 + i * 11, h - bh - 8, 7, bh, 3); c.fill();
      }
      // singer silhouette with mic
      const bob = Math.sin(t * 4.4) * 4;
      c.fillStyle = "rgba(10,8,16,0.94)";
      c.beginPath(); c.arc(w / 2, 46 + bob, 17, 0, 7); c.fill();
      c.beginPath(); c.roundRect(w / 2 - 24, 62 + bob, 48, 66, 14); c.fill();
      c.strokeStyle = "rgba(10,8,16,0.94)"; c.lineWidth = 10; c.lineCap = "round";
      c.beginPath(); c.moveTo(w / 2 + 20, 74 + bob); c.lineTo(w / 2 + 44, 52 + Math.sin(t * 2.2) * 12); c.stroke();
      c.beginPath(); c.moveTo(w / 2 - 20, 74 + bob); c.lineTo(w / 2 - 40, 96); c.stroke();
      c.fillStyle = "#f5d76e"; c.font = "900 17px Archivo, Arial"; c.textAlign = "left";
      c.fillText("BONGO FLAVA", 12, 24);
      c.fillStyle = "rgba(255,255,255,0.85)"; c.font = "800 12px Archivo, Arial";
      c.fillText("Mfalme wa Pwani — \"Karibu Nyumbani\"", 12, 42);
    }
    this.tex.needsUpdate = true;
  }
}

// ======================================================================
// the builder: walls with swinging doors, floors, furniture, anchors
// ======================================================================
const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function mMat(color: number, rough = 0.88, metal = 0): THREE.MeshStandardMaterial {
  const key = `${color}|${rough}|${metal}`;
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); matCache.set(key, m); }
  return m;
}
// One material per distinct look, for the whole session. Interiors used to
// mint hundreds of one-off materials (every curtain, leaf and window pane),
// and each new material is work for the GPU at the door; shared ones are
// also what let the static furniture merge into a handful of draw calls.
const stdCache = new Map<string, THREE.MeshStandardMaterial>();
const basicCache = new Map<string, THREE.MeshBasicMaterial>();
function matKey(opts: object): string {
  return Object.entries(opts as Record<string, unknown>).sort(([a], [b]) => a < b ? -1 : 1)
    .map(([k, v]) => `${k}=${v instanceof THREE.Texture ? v.uuid : String(v)}`).join("|");
}
function stdMat(opts: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const key = matKey(opts);
  let m = stdCache.get(key);
  if (!m) {
    const clean = Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined));
    m = new THREE.MeshStandardMaterial(clean); stdCache.set(key, m);
  }
  return m;
}
function basicMat(opts: THREE.MeshBasicMaterialParameters): THREE.MeshBasicMaterial {
  const key = matKey(opts);
  let m = basicCache.get(key);
  if (!m) { m = new THREE.MeshBasicMaterial(opts); basicCache.set(key, m); }
  return m;
}
function texMat(tex: THREE.Texture, rough = 0.9): THREE.MeshStandardMaterial {
  return stdMat({ map: tex, roughness: rough });
}
// Texture clones with a repeat, quantised and cached. A tower floor used to
// clone its wallpaper once per wall segment — over a hundred separate GPU
// texture uploads with mipmaps, all landing in the first frame indoors.
const repeatCache = new Map<string, THREE.Texture>();
function repeatTex(tex: THREE.Texture, rx: number, ry = 1, oy = 0): THREE.Texture {
  const qx = Math.max(0.25, Math.round(rx * 4) / 4);
  const qy = Math.max(0.25, Math.round(ry * 4) / 4);
  const qo = Math.round(oy * 20) / 20;
  const key = `${tex.uuid}|${qx}|${qy}|${qo}`;
  let t = repeatCache.get(key);
  if (!t) {
    t = tex.clone(); t.needsUpdate = true;
    t.repeat.set(qx, qy); t.offset.y = qo;
    repeatCache.set(key, t);
  }
  return t;
}
/** Mark a subtree as animated (doors, fans, people…) so the static merge
 *  leaves it alone. */
function dyn<T extends THREE.Object3D>(o: T): T { o.userData.bcDyn = true; return o; }

export interface Palette {
  wall: string; wall2: string; trim: string; floor: string; sofa: number;
  wood: number; curtain: number; rug: number; accent: number; kitchen: number;
}
const PALETTES: Palette[] = [
  { wall: "#f0e6d2", wall2: "#d9e6da", trim: "#8a7a5f", floor: "tiles-cream", sofa: 0x7a4a3a, wood: 0x6e4f30, curtain: 0, rug: 3, accent: 0xc2502e, kitchen: 0x2e8b84 },
  { wall: "#dcebe2", wall2: "#f2e3c8", trim: "#5f7a6a", floor: "terrazzo", sofa: 0x2e5a6e, wood: 0x5c4230, curtain: 1, rug: 4, accent: 0x0e7c86, kitchen: 0xe8e2d2 },
  { wall: "#f4e2d4", wall2: "#e6d9ec", trim: "#9a7a68", floor: "tiles-rose", sofa: 0x5b2d8e, wood: 0x74563a, curtain: 2, rug: 0, accent: 0xc22e5c, kitchen: 0xc9a86a },
  { wall: "#e8ecf0", wall2: "#f0e6d2", trim: "#6a7682", floor: "wood", sofa: 0x334155, wood: 0x4a3a2c, curtain: 5, rug: 1, accent: 0x0369a1, kitchen: 0x232a33 },
  { wall: "#f6ecd4", wall2: "#d4e4ee", trim: "#a08c5c", floor: "tiles-blue", sofa: 0xb35a2e, wood: 0x6e4f30, curtain: 4, rug: 2, accent: 0xe8b13a, kitchen: 0x14532d },
  { wall: "#e2d8c8", wall2: "#cfe0d4", trim: "#7a6a54", floor: "concrete", sofa: 0x4a5a3a, wood: 0x5c4630, curtain: 6, rug: 5, accent: 0x16a34a, kitchen: 0xb9bcbe },
  { wall: "#f2f0ea", wall2: "#e4d9c8", trim: "#3d3830", floor: "wood", sofa: 0x1c1e22, wood: 0x3a2e22, curtain: 7, rug: 6, accent: 0xe8c25e, kitchen: 0xf2f4f6 },
  { wall: "#dfe9e4", wall2: "#f4e8d8", trim: "#6a7a72", floor: "tiles-mint", sofa: 0xc22e5c, wood: 0x6e4f30, curtain: 3, rug: 7, accent: 0x86198f, kitchen: 0x0e7c86 },
  { wall: "#ece7de", wall2: "#d8cfc0", trim: "#8a7a5f", floor: "marble", sofa: 0x2c3238, wood: 0x4a3a2c, curtain: 1, rug: 6, accent: 0xc9a86a, kitchen: 0x1c1e22 },
  { wall: "#e6ded2", wall2: "#cfd8d2", trim: "#5c5344", floor: "parquet", sofa: 0x5c2430, wood: 0x3a2e22, curtain: 4, rug: 0, accent: 0x7a1d24, kitchen: 0xe8e2d2 },
  { wall: "#d4e0e6", wall2: "#ece2d2", trim: "#4a5a6a", floor: "carpet-navy", sofa: 0xc9a86a, wood: 0x5c4230, curtain: 5, rug: 2, accent: 0x24344e, kitchen: 0xf2f4f6 },
  { wall: "#f2e8da", wall2: "#e0d2c2", trim: "#9a7a5a", floor: "carpet-sand", sofa: 0x1d4a4a, wood: 0x6e4f30, curtain: 0, rug: 3, accent: 0xb35a2e, kitchen: 0x2e8b84 },
  { wall: "#e2ece8", wall2: "#f0e2d0", trim: "#3d5a52", floor: "carpet-teal", sofa: 0xe8e2d2, wood: 0x74563a, curtain: 2, rug: 5, accent: 0x0e7c86, kitchen: 0x232a33 },
  { wall: "#efe4e0", wall2: "#dcc8c4", trim: "#7a5a54", floor: "carpet-wine", sofa: 0x3d3830, wood: 0x4a3a2c, curtain: 7, rug: 1, accent: 0xc22e5c, kitchen: 0xc9a86a },
  { wall: "#e8e6e2", wall2: "#d2d6da", trim: "#2c3238", floor: "marble-dark", sofa: 0xb9bcbe, wood: 0x23272e, curtain: 6, rug: 4, accent: 0xe8c25e, kitchen: 0xf2f4f6 },
];

type Updater = (dt: number, t: number, px: number, pz: number, py: number) => void;

const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
const UNIT_PLANE = new THREE.PlaneGeometry(1, 1);
const cylCache = new Map<string, THREE.CylinderGeometry>();
function unitCyl(ratio: number, seg: number): THREE.CylinderGeometry {
  const q = Math.round(ratio * 20) / 20;
  const key = `${q}|${seg}`;
  let g = cylCache.get(key);
  if (!g) { g = new THREE.CylinderGeometry(q, 1, 1, seg); cylCache.set(key, g); }
  return g;
}

class B {
  group = new THREE.Group();
  root: THREE.Group;
  colliders: InCollider[] = [];
  anchors: Anchor[] = [];
  spots: Spot[] = [];
  rooms: RoomRect[] = [];
  floors: InteriorInstance["surfaces"] = [];
  ramps: InteriorInstance["ramps"] = [];
  navNodes: { x: number; z: number; y: number }[] = [];
  updaters: Updater[] = [];
  lamps: InteriorInstance["lamps"] = [];
  navEdges = new Map<string, boolean>();
  wallCols: InCollider[] | null = null;
  geos: THREE.BufferGeometry[] = [];
  tvs: TvScreen[] = [];
  tod: number;
  constructor(public r: Rng, public ctx: InteriorCtx, public pal: Palette, tod: number) { this.tod = tod; this.root = this.group; }

  geo<T extends THREE.BufferGeometry>(g: T): T { this.geos.push(g); return g; }
  // Boxes, planes and cylinders share unit geometry and carry their size in
  // the mesh scale. Building a tower floor used to construct (and later
  // upload) well over a thousand one-off geometries before the door opened.
  box(parent: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material | THREE.Material[],
    x: number, y: number, z: number, rotY = 0, shadow = true): THREE.Mesh {
    const m = new THREE.Mesh(UNIT_BOX, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z); m.rotation.y = rotY;
    m.castShadow = shadow && this.ctx.quality !== "low"; m.receiveShadow = true;
    parent.add(m); return m;
  }
  cyl(parent: THREE.Object3D, r0: number, r1: number, h: number, mat: THREE.Material,
    x: number, y: number, z: number, seg = 12): THREE.Mesh {
    const m = new THREE.Mesh(unitCyl(r1 > 0 ? r0 / r1 : 1, seg), mat);
    m.scale.set(r1, h, r1);
    m.position.set(x, y, z);
    m.castShadow = this.ctx.quality !== "low"; m.receiveShadow = true;
    parent.add(m); return m;
  }
  plane(parent: THREE.Object3D, w: number, h: number, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
    const m = new THREE.Mesh(UNIT_PLANE, mat);
    m.scale.set(w, h, 1);
    m.position.set(x, y, z); m.receiveShadow = true;
    parent.add(m); return m;
  }
  sub(x: number, z: number, y: number, rot: number): THREE.Group {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
    this.group.add(g); return g;
  }
  static tx(x: number, z: number, rot: number, lx: number, lz: number) {
    return { x: x + lx * Math.cos(rot) + lz * Math.sin(rot), z: z - lx * Math.sin(rot) + lz * Math.cos(rot) };
  }
  col(x: number, z: number, hw: number, hd: number, y = 0, wall = false) {
    this.colliders.push({ x, z, hw, hd, y0: y - 0.4, y1: y + 2.5, wall });
  }
  colAt(x: number, z: number, rot: number, lx: number, lz: number, hw: number, hd: number, y = 0) {
    const p = B.tx(x, z, rot, lx, lz);
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const shrink = c > 0.99 || s > 0.99 ? 1 : 0.82;
    this.col(p.x, p.z, (hw * c + hd * s) * shrink, (hw * s + hd * c) * shrink, y);
  }
  anchor(kind: string, x: number, z: number, y: number, heading: number, room: string, bedY?: number): Anchor {
    const a: Anchor = { kind, x, z, y, heading, room, taken: false, bedY };
    this.anchors.push(a); return a;
  }
  anchorAt(kind: string, x: number, z: number, rot: number, lx: number, lz: number, y: number, localHeading: number, room: string, bedY?: number) {
    const p = B.tx(x, z, rot, lx, lz);
    return this.anchor(kind, p.x, p.z, y, rot + localHeading, room, bedY);
  }

  floor(name: string, kind: string, cx: number, cz: number, w: number, d: number, y: number, tex: string) {
    const t = repeatTex(floorTex(tex), Math.max(1, w / 3.2), Math.max(1, d / 3.2));
    const rough = tex === "shop" || tex.startsWith("marble") ? 0.18
      : tex.startsWith("carpet") ? 1 : tex === "wood" || tex === "parquet" ? 0.55 : 0.7;
    const m = this.plane(this.group, w, d, texMat(t, rough), cx, y + 0.02, cz);
    m.rotation.x = -Math.PI / 2;
    if (y > 0.2) { // slab edge so the upper floor has thickness
      this.box(this.group, w, 0.22, d, mMat(0xcfc8b8, 0.95), cx, y - 0.11, cz, 0, false);
    }
    this.rooms.push({ name, x: cx, z: cz, hw: w / 2, hd: d / 2, y, kind });
    this.floors.push({ x: cx, z: cz, hw: w / 2, hd: d / 2, y });
    this.navNodes.push({ x: cx, z: cz, y });
  }

  /** Axis-aligned wall with door gaps. Gaps: distance from start + width. */
  wall(x0: number, z0: number, x1: number, z1: number, y: number, height: number,
    color: string, gaps: { at: number; w: number; door?: boolean; open?: number }[] = [], thick = 0.18) {
    const horizontal = Math.abs(z1 - z0) < 0.01;
    const len = horizontal ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
    const dir = horizontal ? Math.sign(x1 - x0) || 1 : Math.sign(z1 - z0) || 1;
    const tex = wallTex(color, this.pal.trim);
    const sorted = [...gaps].sort((a, b) => a.at - b.at);
    const segments: [number, number][] = [];
    let cursor = 0;
    for (const g of sorted) {
      if (g.at - g.w / 2 > cursor) segments.push([cursor, g.at - g.w / 2]);
      cursor = Math.max(cursor, g.at + g.w / 2);
    }
    if (cursor < len) segments.push([cursor, len]);
    const pos = (s: number) => horizontal ? { x: x0 + dir * s, z: z0 } : { x: x0, z: z0 + dir * s };
    for (const [a, b2] of segments) {
      const sl = b2 - a; if (sl < 0.04) continue;
      const mid = pos((a + b2) / 2);
      const t = repeatTex(tex, sl / 2.7);
      const mat = texMat(t, 0.94);
      const plain = mMat(0xd8d2c4, 0.95);
      const mats = horizontal ? [plain, plain, plain, plain, mat, mat] : [mat, mat, plain, plain, plain, plain];
      this.box(this.group, horizontal ? sl : thick, height, horizontal ? thick : sl, mats,
        mid.x, y + height / 2, mid.z, 0, false);
      this.colliders.push({
        x: mid.x, z: mid.z, hw: horizontal ? sl / 2 : thick / 2 + 0.02, hd: horizontal ? thick / 2 + 0.02 : sl / 2,
        y0: y - 0.4, y1: y + height, wall: true,
      });
    }
    for (const g of sorted) {
      const mid = pos(g.at);
      const doorH = 2.18;
      if (height > doorH + 0.05) { // lintel above the doorway
        const t = repeatTex(tex, g.w / 2.7, 1, -doorH / height);
        this.box(this.group, horizontal ? g.w : thick, height - doorH, horizontal ? thick : g.w,
          texMat(t, 0.94), mid.x, y + doorH + (height - doorH) / 2, mid.z, 0, false);
      }
      // frame trim
      const trimM = mMat(this.pal.wood, 0.7);
      for (const s of [-1, 1]) {
        const p = pos(g.at + s * (g.w / 2 + 0.03));
        this.box(this.group, horizontal ? 0.09 : thick + 0.1, doorH, horizontal ? thick + 0.1 : 0.09,
          trimM, p.x, y + doorH / 2, p.z, 0, false);
      }
      this.box(this.group, horizontal ? g.w + 0.15 : thick + 0.1, 0.09, horizontal ? thick + 0.1 : g.w + 0.15,
        trimM, mid.x, y + doorH + 0.02, mid.z, 0, false);
      this.navNodes.push({ x: mid.x, z: mid.z, y });
      if (g.door) this.swingDoor(mid.x, mid.z, y, horizontal, dir, g.w, g.open ?? 0);
    }
  }

  /** A real door slab that swings open when somebody walks up to it. */
  swingDoor(x: number, z: number, y: number, horizontal: boolean, dir: number, w: number, openAmt = 0) {
    const hinge = dyn(new THREE.Group());
    const hw = w / 2 - 0.03;
    hinge.position.set(horizontal ? x - dir * hw : x, y, horizontal ? z : z - dir * hw);
    this.group.add(hinge);
    const woodTex = cached("doorwood", () => canvasTex(128, 256, (c, cw, ch) => {
      c.fillStyle = "#7a5a3a"; c.fillRect(0, 0, cw, ch);
      const r = mulberry(99);
      for (let i = 0; i < 40; i++) {
        c.strokeStyle = `rgba(60,40,22,${0.15 + r() * 0.25})`; c.lineWidth = 1.5;
        c.beginPath(); const gx = r() * cw; c.moveTo(gx, 0); c.bezierCurveTo(gx + 6, 80, gx - 6, 170, gx + 3, ch); c.stroke();
      }
      c.strokeStyle = "rgba(46,30,16,0.9)"; c.lineWidth = 5;
      c.strokeRect(14, 16, cw - 28, 96); c.strokeRect(14, 130, cw - 28, 108);
      c.strokeStyle = "rgba(200,165,120,0.5)"; c.lineWidth = 2;
      c.strokeRect(19, 21, cw - 38, 86); c.strokeRect(19, 135, cw - 38, 98);
    }));
    const slab = this.box(hinge, horizontal ? w - 0.06 : 0.06, 2.12, horizontal ? 0.06 : w - 0.06,
      texMat(woodTex, 0.72), horizontal ? dir * hw : 0, 1.07, horizontal ? 0 : dir * hw);
    void slab;
    const knob = new THREE.Mesh(this.geo(new THREE.SphereGeometry(0.045, 10, 8)),
      mMat(0xd8b25e, 0.3, 0.85));
    knob.position.set(horizontal ? dir * (w - 0.18) : 0.09, 1.02, horizontal ? 0.09 : dir * (w - 0.18));
    hinge.add(knob);
    let angle = openAmt * 1.5;
    const swing = (this.r() < 0.5 ? 1 : -1) * (horizontal ? dir : -dir);
    this.updaters.push((dt, _t, px, pz, py) => {
      const near = Math.abs(py - y) < 1.6 && Math.hypot(px - x, pz - z) < 1.9;
      const target = near ? 1.72 : openAmt * 1.5;
      angle = lerp(angle, target, 1 - Math.exp(-dt * (near ? 7 : 2.2)));
      hinge.rotation.y = angle * swing;
    });
  }

  /** Window with curtains; the pane follows the time of day. */
  window(x: number, z: number, y: number, rot: number, w = 1.5, h = 1.4, curtain = true) {
    const g = this.sub(x, z, y, rot);
    const frameM = mMat(0xf2f0ea, 0.6);
    this.box(g, w + 0.14, h + 0.14, 0.09, frameM, 0, 1.65, 0.02, 0, false);
    const paneM = stdMat({ color: 0xbfe0f2, emissive: 0x9fc8e8, emissiveIntensity: 0.85, roughness: 0.15 });
    const pane = this.plane(g, w, h, paneM, 0, 1.65, 0.075);
    void pane;
    // painted view: rooftops, palms, sky handled by emissive tint
    const viewTex = cached("windowview", () => canvasTex(256, 224, (c, cw, ch) => {
      c.clearRect(0, 0, cw, ch);
      const r = mulberry(31);
      c.fillStyle = "rgba(70,90,110,0.9)";
      let x2 = 0;
      while (x2 < cw) { const bw = 22 + r() * 40, bh = 40 + r() * 80; c.fillRect(x2, ch - bh, bw, bh); x2 += bw + 3; }
      c.fillStyle = "rgba(255,220,150,0.95)";
      for (let i = 0; i < 60; i++) c.fillRect(r() * cw, ch * 0.55 + r() * ch * 0.42, 4, 5);
      c.strokeStyle = "rgba(30,50,36,0.95)"; c.lineWidth = 5; c.lineCap = "round";
      for (const px of [40, 214]) {
        c.beginPath(); c.moveTo(px, ch); c.quadraticCurveTo(px + 8, ch * 0.6, px + 16, ch * 0.34); c.stroke();
        c.lineWidth = 3.5;
        for (let k = 0; k < 7; k++) {
          const a = -0.3 - k * 0.42;
          c.beginPath(); c.moveTo(px + 16, ch * 0.34);
          c.quadraticCurveTo(px + 16 + Math.cos(a) * 34, ch * 0.34 + Math.sin(a) * 30 - 12,
            px + 16 + Math.cos(a) * 56, ch * 0.34 + Math.sin(a) * 30 + 14); c.stroke();
        }
        c.lineWidth = 5;
      }
    }));
    const view = this.plane(g, w, h, basicMat({ map: viewTex, transparent: true }), 0, 1.65, 0.085);
    view.receiveShadow = false;
    this.box(g, 0.06, h, 0.05, frameM, 0, 1.65, 0.1, 0, false);
    this.box(g, w, 0.06, 0.05, frameM, 0, 1.65, 0.1, 0, false);
    this.box(g, w + 0.24, 0.07, 0.2, frameM, 0, 1.65 - h / 2 - 0.1, 0.08, 0, false);
    if (curtain) {
      const rod = this.cyl(g, 0.022, 0.022, w + 0.5, mMat(0x8a7a5f, 0.4, 0.7), 0, 1.65 + h / 2 + 0.16, 0.18, 8);
      rod.rotation.z = Math.PI / 2;
      const cm = stdMat({ map: kangaTex(this.pal.curtain), roughness: 0.95, side: THREE.DoubleSide });
      for (const s of [-1, 1]) {
        const geo = this.geo(new THREE.PlaneGeometry(0.46, h + 0.42, 8, 1));
        const pos = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) + 0.23) * 22) * 0.055);
        geo.computeVertexNormals();
        const cur = new THREE.Mesh(geo, cm);
        cur.position.set(s * (w / 2 - 0.1), 1.62, 0.19);
        cur.castShadow = this.ctx.quality === "high" || this.ctx.quality === "ultra";
        g.add(cur);
      }
    }
    this.updaters.push(() => {
      const tod = this.tod;
      const day = clamp(Math.sin(((tod - 6) / 12) * Math.PI) * 2.2, 0, 1);
      const dusk = clamp(1 - Math.abs(Math.sin(((tod - 6) / 12) * Math.PI)) * 3, 0, 1);
      paneM.emissive.setRGB(
        lerp(0.05, 0.62, day) + dusk * 0.35,
        lerp(0.09, 0.78, day) + dusk * 0.1,
        lerp(0.2, 0.92, day) - dusk * 0.12);
      paneM.emissiveIntensity = 0.55 + day * 0.7;
    });
  }

  rug(x: number, z: number, y: number, w: number, d: number, kanga = this.pal.rug, rot = 0) {
    const m = this.plane(this.group, w, d, texMat(kangaTex(kanga), 1), x, y + 0.045, z);
    m.rotation.x = -Math.PI / 2; m.rotation.z = rot;
    return m;
  }
  ceilingFan(x: number, z: number, y: number, speed = 7) {
    const g = this.sub(x, z, y, 0);
    this.cyl(g, 0.025, 0.025, 0.5, mMat(0x3a3f44, 0.5, 0.6), 0, 2.95, 0, 6);
    const hub = this.cyl(g, 0.14, 0.16, 0.14, mMat(0xe8e4da, 0.5), 0, 2.68, 0, 14);
    const blades = dyn(new THREE.Group()); blades.position.y = 2.68; g.add(blades);
    for (let i = 0; i < 3; i++) {
      const bl = this.box(blades, 1.15, 0.02, 0.2, mMat(0xd8d2c4, 0.6), 0.68, 0, 0, 0, false);
      bl.rotation.x = 0.14;
      const holder = new THREE.Group(); holder.rotation.y = i * Math.PI * 2 / 3;
      blades.add(holder); holder.add(bl);
    }
    void hub;
    let a = this.r() * 6;
    this.updaters.push((dt) => { a += dt * speed; blades.rotation.y = a; });
  }
  lamp(x: number, z: number, y: number, warm = 0xffd9a0, power = 14, shade = true) {
    const g = this.sub(x, z, y, 0);
    if (shade) {
      this.cyl(g, 0.015, 0.015, 0.55, mMat(0x2c2c2c, 0.6), 0, 2.95, 0, 5);
      const sh = new THREE.Mesh(this.geo(new THREE.ConeGeometry(0.3, 0.3, 16, 1, true)),
        stdMat({ color: 0xf0e2c8, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffc98a, emissiveIntensity: 0.25 }));
      sh.position.y = 2.62; g.add(sh);
      const bulb = new THREE.Mesh(this.geo(new THREE.SphereGeometry(0.07, 10, 8)),
        stdMat({ color: 0xfff2d8, emissive: 0xffd9a0, emissiveIntensity: 2.4 }));
      bulb.position.y = 2.52; g.add(bulb);
    }
    // No PointLight here. A tower floor has seventeen lamps, and adding
    // seventeen lights at the door made Three.js recompile every shader in
    // the game and then shade every pixel seventeen times — that was the
    // freeze. The game keeps two point lights alive from the first frame
    // and moves them to whichever lamps are nearest you.
    this.lamps.push({ x, y: y + 2.4, z, color: warm, power });
  }
  plant(x: number, z: number, y: number, s = 1) {
    const g = this.sub(x, z, y, this.r() * 6.28);
    const realPlant = cloneModel("fur-pottedplant", { height: 1.05 * s, receive: true });
    if (realPlant) { g.add(realPlant); this.col(x, z, 0.2 * s, 0.2 * s, y); return; }
    this.cyl(g, 0.2 * s, 0.15 * s, 0.34 * s, mMat(0xb35a2e, 0.9), 0, 0.17 * s, 0, 12);
    this.cyl(g, 0.18 * s, 0.18 * s, 0.05, mMat(0x3a2a1a, 1), 0, 0.34 * s, 0, 12);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + this.r();
      const leaf = this.plane(g, 0.16 * s, 0.85 * s,
        stdMat({ color: i % 2 ? 0x2e6b34 : 0x3d8440, roughness: 0.9, side: THREE.DoubleSide }),
        Math.sin(a) * 0.14 * s, 0.72 * s, Math.cos(a) * 0.14 * s);
      leaf.rotation.y = a; leaf.rotation.x = -0.42 - this.r() * 0.3;
    }
    this.col(x, z, 0.2 * s, 0.2 * s, y);
  }
  poster(x: number, z: number, y: number, rot: number, i: number, w = 0.85) {
    const g = this.sub(x, z, y, rot);
    this.box(g, w + 0.07, w * 1.33 + 0.07, 0.04, mMat(0x2c241c, 0.7), 0, 1.75, 0.01, 0, false);
    this.plane(g, w, w * 1.33, texMat(posterTex(i), 0.85), 0, 1.75, 0.04);
  }
  photo(x: number, z: number, y: number, rot: number, seed: number, w = 0.72) {
    const g = this.sub(x, z, y, rot);
    this.box(g, w + 0.09, w * 0.75 + 0.09, 0.045, mMat(0xc9a86a, 0.4, 0.5), 0, 1.8, 0.01, 0, false);
    this.plane(g, w, w * 0.75, texMat(photoTex(seed), 0.6), 0, 1.8, 0.045);
  }
  clock(x: number, z: number, y: number, rot: number) {
    const g = this.sub(x, z, y, rot);
    const face = cached("wallclock", () => canvasTex(160, 160, (c) => {
      c.fillStyle = "#f6f1e2"; c.beginPath(); c.arc(80, 80, 76, 0, 7); c.fill();
      c.strokeStyle = "#2c241c"; c.lineWidth = 8; c.beginPath(); c.arc(80, 80, 72, 0, 7); c.stroke();
      c.fillStyle = "#2c241c"; c.font = "900 20px Archivo, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
      for (let i = 1; i <= 12; i++) {
        const a = i * Math.PI / 6;
        c.fillText(String(i), 80 + Math.sin(a) * 56, 80 - Math.cos(a) * 56);
      }
      c.fillStyle = "#c2202e"; c.font = "800 12px Archivo, Arial"; c.fillText("BONGO", 80, 104);
    }));
    const disc = new THREE.Mesh(this.geo(new THREE.CircleGeometry(0.24, 24)), texMat(face, 0.6));
    disc.position.set(0, 2.15, 0.05); g.add(disc);
    const hour = dyn(new THREE.Group()); hour.position.set(0, 2.15, 0.07); g.add(hour);
    this.box(hour, 0.025, 0.12, 0.01, mMat(0x14161a, 0.6), 0, 0.05, 0, 0, false);
    const min = dyn(new THREE.Group()); min.position.set(0, 2.15, 0.08); g.add(min);
    this.box(min, 0.018, 0.18, 0.01, mMat(0x14161a, 0.6), 0, 0.08, 0, 0, false);
    this.updaters.push(() => {
      hour.rotation.z = -(this.tod % 12) / 12 * Math.PI * 2;
      min.rotation.z = -(this.tod % 1) * Math.PI * 2;
    });
  }

  // ---------- furniture ----------
  sofa(x: number, z: number, y: number, rot: number, room: string, seats = 3, color = this.pal.sofa) {
    const g = this.sub(x, z, y, rot);
    const w = seats * 0.72 + 0.5;
    const fab = mMat(color, 0.98);
    const fab2 = mMat(new THREE.Color(color).multiplyScalar(1.14).getHex(), 0.98);
    const realSofa = cloneModel("fur-loungesofa", { fit: [w, 0.95, 0.98], paint: color, receive: true });
    if (realSofa) g.add(realSofa);
    else {
      this.box(g, w, 0.34, 0.94, fab, 0, 0.3, 0);
      this.box(g, w, 0.72, 0.24, fab, 0, 0.72, -0.36);
      for (const s of [-1, 1]) {
        this.box(g, 0.26, 0.34, 0.98, fab, s * (w / 2 - 0.13), 0.62, 0);
        this.cyl(g, 0.05, 0.04, 0.14, mMat(0x2c241c, 0.8), s * (w / 2 - 0.2), 0.07, 0.38, 6);
        this.cyl(g, 0.05, 0.04, 0.14, mMat(0x2c241c, 0.8), s * (w / 2 - 0.2), 0.07, -0.38, 6);
      }
    }
    for (let i = 0; i < seats; i++) {
      const sx = (i - (seats - 1) / 2) * 0.72;
      if (!realSofa) {
        const cushion = this.box(g, 0.66, 0.17, 0.66, fab2, sx, 0.53, 0.08);
        cushion.rotation.x = 0.04;
        const back = this.box(g, 0.66, 0.5, 0.16, fab2, sx, 0.82, -0.24);
        back.rotation.x = -0.14;
      }
      if (this.r() < 0.75) { // kanga cushion — every Tanzanian sofa has them
        const p = this.box(g, 0.4, 0.4, 0.13, texMat(kangaTex(Math.floor(this.r() * 8)), 1),
          sx + (this.r() - 0.5) * 0.2, 0.78, -0.1);
        p.rotation.x = -0.22; p.rotation.z = (this.r() - 0.5) * 0.3;
      }
      this.anchorAt("sofa", x, z, rot, sx, 0.1, y, 0, room, 0.52);
    }
    if (this.r() < 0.6) { // kanga thrown over the back
      const throwM = this.plane(g, 0.9, 1.1,
        stdMat({ map: kangaTex(Math.floor(this.r() * 8)), roughness: 1, side: THREE.DoubleSide }),
        (this.r() - 0.5) * (w - 1.2), 0.92, -0.3);
      throwM.rotation.x = -0.5;
    }
    this.colAt(x, z, rot, 0, -0.05, w / 2, 0.46, y);
    return g;
  }
  armchair(x: number, z: number, y: number, rot: number, room: string, color?: number) {
    return this.sofa(x, z, y, rot, room, 1, color ?? this.pal.sofa);
  }
  coffeeTable(x: number, z: number, y: number, rot: number) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.62);
    this.box(g, 1.25, 0.07, 0.66, wood, 0, 0.44, 0);
    this.box(g, 1.1, 0.04, 0.54, wood, 0, 0.14, 0);
    for (const sx of [-0.56, 0.56]) for (const sz of [-0.27, 0.27])
      this.box(g, 0.07, 0.44, 0.07, wood, sx, 0.22, sz);
    // chai cups, remote, magazine
    for (let i = 0; i < 2 + Math.floor(this.r() * 2); i++) {
      this.cyl(g, 0.045, 0.035, 0.08, mMat(pickR(this.r, [0xf2f4f6, 0xc22e5c, 0x0e7c86, 0xe8b13a]), 0.4),
        (this.r() - 0.5) * 0.9, 0.52, (this.r() - 0.5) * 0.4, 10);
    }
    this.box(g, 0.06, 0.025, 0.18, mMat(0x14161a, 0.5), 0.34, 0.49, 0.1, this.r());
    const mag = this.box(g, 0.24, 0.015, 0.32, texMat(posterTex(Math.floor(this.r() * 8)), 0.8), -0.32, 0.485, -0.05, this.r() * 0.6);
    void mag;
    this.colAt(x, z, rot, 0, 0, 0.62, 0.33, y);
  }
  tvUnit(x: number, z: number, y: number, rot: number, on = true, size = 1.35) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.6);
    this.box(g, size + 0.4, 0.46, 0.42, wood, 0, 0.26, 0);
    this.box(g, size + 0.3, 0.05, 0.36, mMat(0x2c241c, 0.7), 0, 0.51, 0);
    for (const s of [-1, 1]) {
      this.box(g, (size + 0.4) / 2 - 0.12, 0.32, 0.03, mMat(new THREE.Color(this.pal.wood).multiplyScalar(0.82).getHex(), 0.65),
        s * (size + 0.4) / 4, 0.26, 0.215, 0, false);
      this.box(g, 0.16, 0.03, 0.03, mMat(0xc9d2d8, 0.3, 0.8), s * 0.14, 0.26, 0.24, 0, false);
    }
    const screen = new TvScreen(Math.floor(this.r() * 3));
    screen.on = on;
    this.tvs.push(screen);
    this.box(g, size, size * 0.58, 0.07, mMat(0x0c0e12, 0.35), 0, 0.56 + size * 0.29, -0.02);
    const disp = this.plane(g, size - 0.07, size * 0.58 - 0.07,
      basicMat({ map: screen.tex }), 0, 0.56 + size * 0.29, 0.025);
    disp.receiveShadow = false;
    this.box(g, 0.5, 0.04, 0.26, mMat(0x14161a, 0.5), 0, 0.55, 0.02);
    // decoder + speakers + a doily, obviously
    this.box(g, 0.3, 0.06, 0.22, mMat(0x1c2026, 0.5), -size / 2 + 0.1, 0.57, 0.04);
    const led = this.box(g, 0.03, 0.015, 0.01,
      stdMat({ color: 0x2ee66b, emissive: 0x2ee66b, emissiveIntensity: 2 }),
      -size / 2 + 0.02, 0.57, 0.16, 0, false);
    void led;
    for (const s of [-1, 1]) if (this.r() < 0.8) {
      this.box(g, 0.2, 0.52, 0.24, mMat(0x17191c, 0.7), s * (size / 2 + 0.32), 0.26, 0);
      const cone = new THREE.Mesh(this.geo(new THREE.CircleGeometry(0.075, 14)), mMat(0x3a3f44, 0.6));
      cone.position.set(s * (size / 2 + 0.32), 0.34, 0.125); g.add(cone);
      const cone2 = new THREE.Mesh(this.geo(new THREE.CircleGeometry(0.04, 12)), mMat(0x565e66, 0.6));
      cone2.position.set(s * (size / 2 + 0.32), 0.13, 0.125); g.add(cone2);
    }
    this.updaters.push((dt, t) => screen.update(dt, t));
    this.colAt(x, z, rot, 0, 0, (size + 0.5) / 2, 0.24, y);
    return screen;
  }
  diningSet(x: number, z: number, y: number, rot: number, room: string, seats = 4, food = true) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.6);
    const w = seats > 4 ? 1.9 : 1.35;
    this.box(g, w, 0.07, 0.98, wood, 0, 0.75, 0);
    const cloth = this.box(g, w + 0.1, 0.03, 1.08, texMat(kangaTex(this.pal.curtain + 2), 1), 0, 0.8, 0);
    void cloth;
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      this.box(g, 0.08, 0.74, 0.08, wood, sx * (w / 2 - 0.1), 0.37, sz * 0.4);
    const spots: [number, number, number][] = [];
    const per = Math.ceil(seats / 2);
    for (let i = 0; i < per; i++) {
      const sx = per === 1 ? 0 : (i / (per - 1) - 0.5) * (w - 0.6);
      spots.push([sx, 0.78, Math.PI]);
      if (spots.length < seats) spots.push([sx, -0.78, 0]);
    }
    for (const [sx, sz, face] of spots) {
      this.chairAt(g, sx, sz, face + (this.r() - 0.5) * 0.24);
      this.anchorAt("dining", x, z, rot, sx, sz, y, face, room, 0.47);
      if (food) {
        const px = sx, pz = sz > 0 ? 0.32 : -0.32;
        this.cyl(g, 0.14, 0.1, 0.03, mMat(0xf2f4f6, 0.35), px, 0.83, pz, 14);
        const meal = new THREE.Mesh(this.geo(new THREE.SphereGeometry(0.105, 12, 8)),
          mMat(pickR(this.r, [0xf2ead2, 0xe8dcc0, 0xd9b978]), 0.95));
        meal.scale.y = 0.42; meal.position.set(px - 0.02, 0.86, pz); g.add(meal);
        const stew = new THREE.Mesh(this.geo(new THREE.SphereGeometry(0.07, 10, 8)), mMat(0x7a3a1e, 0.7));
        stew.scale.y = 0.4; stew.position.set(px + 0.07, 0.855, pz + 0.03); g.add(stew);
        this.cyl(g, 0.035, 0.03, 0.1, mMat(0xbfe0f2, 0.15), px + 0.2, 0.87, pz, 8);
      }
    }
    if (food) { // sufuria in the middle, soda bottles
      this.cyl(g, 0.17, 0.15, 0.16, mMat(0xb9c2c8, 0.3, 0.85), 0, 0.9, 0, 16);
      this.cyl(g, 0.175, 0.175, 0.03, mMat(0x9aa4ac, 0.3, 0.85), 0.22, 0.83, 0.12, 16);
      for (let i = 0; i < 3; i++) {
        const bx = (this.r() - 0.5) * (w - 0.5), bz = (this.r() - 0.5) * 0.4;
        this.cyl(g, 0.04, 0.045, 0.24, mMat(pickR(this.r, [0xc2202e, 0x16a34a, 0xe8842c]), 0.25), bx, 0.94, bz, 10);
        this.cyl(g, 0.016, 0.03, 0.08, mMat(0x2c3a3a, 0.3), bx, 1.09, bz, 8);
      }
    }
    this.colAt(x, z, rot, 0, 0, w / 2 + 0.05, 0.52, y);
    return g;
  }
  chairAt(parent: THREE.Object3D, x: number, z: number, rot: number, plastic = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
    if (plastic) {
      const col = mMat(pickR(this.r, [0x1d4ed8, 0xc2202e, 0x16a34a, 0xf2f4f6]), 0.55);
      this.box(g, 0.46, 0.05, 0.44, col, 0, 0.46, 0);
      const back = this.box(g, 0.46, 0.52, 0.05, col, 0, 0.78, -0.22);
      back.rotation.x = -0.1;
      for (const sx of [-0.2, 0.2]) for (const sz of [-0.19, 0.19])
        this.cyl(g, 0.028, 0.024, 0.46, col, sx, 0.23, sz, 6);
      return g;
    }
    const realChair = cloneModel("fur-chair", { fit: [0.46, 0.98, 0.46], receive: true });
    if (realChair) { g.add(realChair); return g; }
    const wood = mMat(this.pal.wood, 0.65);
    this.box(g, 0.45, 0.06, 0.43, wood, 0, 0.47, 0);
    this.box(g, 0.42, 0.05, 0.4, mMat(this.pal.sofa, 0.98), 0, 0.52, 0);
    for (const sx of [-0.19, 0.19]) {
      this.box(g, 0.05, 0.98, 0.05, wood, sx, 0.49, -0.19);
      this.box(g, 0.05, 0.47, 0.05, wood, sx, 0.235, 0.19);
    }
    this.box(g, 0.43, 0.13, 0.04, wood, 0, 0.92, -0.19);
    this.box(g, 0.43, 0.1, 0.035, wood, 0, 0.72, -0.19);
    return g;
  }
  bed(x: number, z: number, y: number, rot: number, room: string, double = true, kid = false) {
    const g = this.sub(x, z, y, rot);
    const w = double ? 1.6 : 1.0, len = kid ? 1.8 : 2.12;
    const wood = mMat(this.pal.wood, 0.65);
    const realBed = cloneModel("fur-beddouble", { fit: [w + 0.06, 0.85, len + 0.06], receive: true });
    if (realBed) g.add(realBed);
    else {
      this.box(g, w, 0.26, len, wood, 0, 0.22, 0);
      this.box(g, w + 0.08, 0.95, 0.1, wood, 0, 0.62, -len / 2 - 0.02);
      this.box(g, w + 0.08, 0.5, 0.08, wood, 0, 0.38, len / 2 + 0.02);
      for (let i = 0; i < 5; i++)
        this.box(g, 0.07, 0.6, 0.05, wood, (i / 4 - 0.5) * (w - 0.2), 0.78, -len / 2 - 0.02, 0, false);
    }
    const sheetC = pickR(this.r, [0xf2efe2, 0xdce8ee, 0xf4e2d4, 0xd9e6da]);
    if (!realBed) this.box(g, w - 0.06, 0.2, len - 0.06, mMat(sheetC, 0.98), 0, 0.45, 0);
    // blanket, folded back a little differently in every house
    const kangaI = Math.floor(this.r() * 8);
    const blank = this.box(g, w - 0.02, 0.11, len * 0.72,
      this.r() < 0.7 ? texMat(kangaTex(kangaI), 1) : mMat(pickR(this.r, [0x2e5a6e, 0x7a3a3a, 0x4a5a3a, 0x5b2d8e]), 1),
      0, 0.58, len * 0.12);
    blank.rotation.x = 0.015;
    this.box(g, w - 0.02, 0.16, 0.22, mMat(sheetC, 0.98), 0, 0.6, -len * 0.22);
    const pillows = double ? [-w / 4, w / 4] : [0];
    for (const px of pillows) {
      const p = this.box(g, 0.62, 0.15, 0.4, mMat(0xf6f2e6, 0.98), px, 0.6, -len / 2 + 0.32);
      p.rotation.x = -0.18; p.rotation.y = (this.r() - 0.5) * 0.14;
      this.anchorAt("bed", x, z, rot, px, -len / 2 + 0.42, y, 0, room, 0.56);
    }
    if (this.r() < 0.72) { // mosquito net, tied up or down
      const down = this.r() < 0.45;
      const netM = stdMat({
        color: 0xffffff, transparent: true, opacity: down ? 0.2 : 0.34,
        roughness: 1, side: THREE.DoubleSide, depthWrite: false,
      });
      for (const sx of [-1, 1]) for (const sz of [-1, 1])
        this.cyl(g, 0.02, 0.02, 1.9, wood, sx * (w / 2 - 0.04), 1.2, sz * (len / 2 - 0.04), 6);
      if (down) {
        const net = this.box(g, w + 0.06, 1.55, len + 0.06, netM, 0, 1.35, 0, 0, false);
        net.castShadow = false;
      } else {
        const net = this.box(g, w * 0.7, 0.34, 0.5, netM, 0, 2.05, -len / 2 + 0.3, 0, false);
        net.castShadow = false;
      }
    }
    this.colAt(x, z, rot, 0, 0, w / 2 + 0.04, len / 2 + 0.05, y);
    return g;
  }
  mattress(x: number, z: number, y: number, rot: number, room: string) {
    const g = this.sub(x, z, y, rot);
    this.box(g, 0.95, 0.16, 1.85, mMat(0xd8cfbc, 0.98), 0, 0.1, 0);
    this.box(g, 0.97, 0.09, 1.3, texMat(kangaTex(Math.floor(this.r() * 8)), 1), 0, 0.2, 0.2);
    const p = this.box(g, 0.55, 0.13, 0.36, mMat(0xf6f2e6, 0.98), 0, 0.22, -0.72);
    p.rotation.x = -0.12;
    this.anchorAt("bed", x, z, rot, 0, -0.62, y, 0, room, 0.2);
    this.colAt(x, z, rot, 0, 0, 0.48, 0.92, y);
  }
  wardrobe(x: number, z: number, y: number, rot: number, w = 1.5) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.62);
    this.box(g, w, 2.15, 0.58, wood, 0, 1.08, 0);
    const doors = Math.max(2, Math.round(w / 0.55));
    for (let i = 0; i < doors; i++) {
      const dx = (i / (doors - 1 || 1) - 0.5) * (w - w / doors);
      const open = this.r() < 0.16;
      const hinge = new THREE.Group();
      hinge.position.set(dx - w / doors / 2 + 0.03, 0, 0.3);
      hinge.rotation.y = open ? -0.85 : 0;
      g.add(hinge);
      this.box(hinge, w / doors - 0.06, 1.95, 0.04,
        mMat(new THREE.Color(this.pal.wood).multiplyScalar(1.12).getHex(), 0.6), w / doors / 2 - 0.03, 1.06, 0);
      this.box(hinge, w / doors - 0.2, 0.8, 0.02, mMat(new THREE.Color(this.pal.wood).multiplyScalar(0.88).getHex(), 0.65),
        w / doors / 2 - 0.03, 1.5, 0.03, 0, false);
      this.cyl(hinge, 0.018, 0.018, 0.16, mMat(0xd8b25e, 0.3, 0.85), w / doors - 0.12, 1.05, 0.06, 6);
      if (open) { // clothes inside
        for (let k = 0; k < 5; k++)
          this.box(g, 0.07, 0.85, 0.36, texMat(kangaTex(Math.floor(this.r() * 8)), 1),
            dx - 0.16 + k * 0.085, 1.45, 0.05, 0, false);
      }
    }
    // suitcase and boxes on top, as it should be
    if (this.r() < 0.8) {
      this.box(g, 0.66, 0.22, 0.46, mMat(pickR(this.r, [0x2c3a52, 0x7a3a3a, 0x23272e]), 0.8), -w / 4, 2.27, 0, (this.r() - 0.5) * 0.2);
      this.box(g, 0.5, 0.3, 0.4, mMat(0xb99a72, 0.95), w / 4, 2.31, 0, (this.r() - 0.5) * 0.3);
    }
    this.colAt(x, z, rot, 0, 0, w / 2, 0.3, y);
  }
  dresser(x: number, z: number, y: number, rot: number, room: string) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.62);
    this.box(g, 1.15, 0.82, 0.46, wood, 0, 0.43, 0);
    for (let i = 0; i < 3; i++) {
      this.box(g, 1.0, 0.2, 0.03, mMat(new THREE.Color(this.pal.wood).multiplyScalar(1.1).getHex(), 0.6), 0, 0.2 + i * 0.26, 0.24, 0, false);
      this.box(g, 0.2, 0.03, 0.03, mMat(0xd8b25e, 0.3, 0.85), 0, 0.2 + i * 0.26, 0.27, 0, false);
    }
    // mirror
    this.box(g, 0.72, 0.95, 0.05, wood, 0, 1.42, -0.16);
    const mir = this.plane(g, 0.62, 0.85,
      stdMat({ color: 0xc8dde8, roughness: 0.06, metalness: 0.9 }), 0, 1.42, -0.13);
    void mir;
    for (let i = 0; i < 5; i++) // lotion, perfume, comb
      this.cyl(g, 0.035, 0.04, 0.1 + this.r() * 0.1, mMat(pickR(this.r, [0xc22e5c, 0xe8b13a, 0xf2f4f6, 0x0e7c86]), 0.4),
        -0.45 + i * 0.2 + (this.r() - 0.5) * 0.06, 0.92, 0.1, 8);
    this.chairAt(g, 0, 0.62, Math.PI);
    this.anchorAt("dresser", x, z, rot, 0, 0.62, y, Math.PI, room, 0.47);
    this.colAt(x, z, rot, 0, 0, 0.58, 0.24, y);
  }
  desk(x: number, z: number, y: number, rot: number, room: string, computer = false) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.62);
    this.box(g, 1.25, 0.06, 0.65, wood, 0, 0.75, 0);
    this.box(g, 0.42, 0.68, 0.58, wood, -0.38, 0.38, 0);
    for (const sz of [-0.26, 0.26]) this.box(g, 0.06, 0.74, 0.06, wood, 0.56, 0.37, sz);
    for (let i = 0; i < 3; i++) this.box(g, 0.34, 0.16, 0.03, mMat(0x2c241c, 0.7), -0.38, 0.2 + i * 0.22, 0.3, 0, false);
    if (computer) {
      this.box(g, 0.56, 0.36, 0.04, mMat(0x14161a, 0.4), 0.05, 1.06, -0.14);
      const scrTex = cached("pcscreen", () => canvasTex(256, 160, (c, w, h) => {
        c.fillStyle = "#0e2a3a"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#f2f6f8"; c.fillRect(18, 16, 150, 128);
        c.fillStyle = "#123a7a"; c.fillRect(18, 16, 150, 20);
        c.fillStyle = "#5a646e";
        for (let i = 0; i < 9; i++) c.fillRect(28, 48 + i * 11, 60 + (i * 37) % 70, 5);
        c.fillStyle = "#16a34a"; c.beginPath(); c.roundRect(182, 20, 60, 44, 6); c.fill();
        c.fillStyle = "#fff"; c.font = "900 15px Archivo, Arial"; c.textAlign = "center";
        c.fillText("SIMU", 212, 40); c.fillText("PESA", 212, 57);
        c.fillStyle = "#e8b13a"; c.beginPath(); c.roundRect(182, 74, 60, 44, 6); c.fill();
        c.fillStyle = "#3a2408"; c.fillText("BENKI", 212, 100);
      }));
      this.plane(g, 0.52, 0.32, basicMat({ map: scrTex }), 0.05, 1.06, -0.115);
      this.box(g, 0.08, 0.12, 0.08, mMat(0x14161a, 0.5), 0.05, 0.84, -0.14);
      this.box(g, 0.44, 0.025, 0.16, mMat(0x23272e, 0.6), 0.05, 0.8, 0.08);
      this.box(g, 0.07, 0.03, 0.11, mMat(0x23272e, 0.6), 0.38, 0.8, 0.08);
    } else {
      // exercise books, pen, ruler — homework in progress
      for (let i = 0; i < 3; i++)
        this.box(g, 0.24, 0.02, 0.32, mMat(pickR(this.r, [0x2e6fc2, 0xc2202e, 0xe8b13a, 0x16a34a]), 0.8),
          -0.4 + i * 0.03, 0.79 + i * 0.022, 0.02, (this.r() - 0.5) * 0.3);
      this.box(g, 0.3, 0.012, 0.4, mMat(0xf6f2e6, 0.9), 0.12, 0.79, 0.05, 0.08);
      this.box(g, 0.015, 0.015, 0.16, mMat(0x1d4ed8, 0.5), 0.3, 0.8, 0.1, 0.7);
    }
    this.chairAt(g, 0.05, 0.66, Math.PI);
    this.anchorAt(computer ? "computer" : "desk", x, z, rot, 0.05, 0.66, y, Math.PI, room, 0.47);
    this.colAt(x, z, rot, 0, 0, 0.63, 0.33, y);
  }
  bookshelf(x: number, z: number, y: number, rot: number, w = 1.1) {
    const g = this.sub(x, z, y, rot);
    const wood = mMat(this.pal.wood, 0.65);
    for (const s of [-1, 1]) this.box(g, 0.05, 1.9, 0.32, wood, s * (w / 2 - 0.025), 0.95, 0);
    for (let sh = 0; sh < 5; sh++) {
      const sy = 0.08 + sh * 0.45;
      this.box(g, w, 0.045, 0.32, wood, 0, sy, 0);
      if (sh === 4) continue;
      let bx = -w / 2 + 0.09;
      while (bx < w / 2 - 0.12) {
        if (this.r() < 0.12) { bx += 0.12; continue; }
        const bw = 0.03 + this.r() * 0.035, bh = 0.26 + this.r() * 0.1;
        const book = this.box(g, bw, bh, 0.2,
          mMat(pickR(this.r, [0xc2202e, 0x2e6fc2, 0xe8b13a, 0x14532d, 0x5b2d8e, 0xe8e0d0, 0x0e7c86, 0x7c2d12]), 0.85),
          bx + bw / 2, sy + 0.025 + bh / 2, 0, 0, false);
        if (this.r() < 0.08) book.rotation.z = 0.22;
        bx += bw + 0.006;
      }
    }
    this.colAt(x, z, rot, 0, 0, w / 2, 0.17, y);
  }
}

// ---------- kitchen & bathroom ----------
function steam(b: B, x: number, y: number, z: number, scale = 1) {
  const N = 22;
  const pos = new Float32Array(N * 3);
  const parts = Array.from({ length: N }, () => ({ t: Math.random(), a: Math.random() * 6.28 }));
  const geo = b.geo(new THREE.BufferGeometry());
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const tex = cached("steam", () => canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,0.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    map: tex, size: 0.34 * scale, transparent: true, opacity: 0.5, depthWrite: false,
  }));
  pts.frustumCulled = false;
  b.group.add(pts);
  b.updaters.push((dt) => {
    parts.forEach((p, i) => {
      p.t += dt * 0.55; if (p.t > 1) p.t -= 1;
      pos[i * 3] = x + Math.sin(p.a + p.t * 5) * 0.09 * p.t * scale;
      pos[i * 3 + 1] = y + p.t * 0.85 * scale;
      pos[i * 3 + 2] = z + Math.cos(p.a + p.t * 4) * 0.09 * p.t * scale;
    });
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });
}

function kitchenRun(b: B, x: number, z: number, y: number, rot: number, room: string, len: number, big = false) {
  const g = b.sub(x, z, y, rot);
  const cab = mMat(b.pal.kitchen, 0.6);
  const topM = mMat(0x3a3f44, 0.32);
  b.box(g, len, 0.86, 0.62, cab, 0, 0.45, 0);
  b.box(g, len + 0.06, 0.06, 0.68, topM, 0, 0.91, 0);
  // tiled splashback
  const splash = cached("splash", () => canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = "#dcebe6"; c.fillRect(0, 0, w, h);
    const r = mulberry(17);
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 8; xx++) {
      c.fillStyle = ["#bcd8cc", "#e6f0ea", "#8fb8a8", "#d4e6dc"][Math.floor(r() * 4)] as string;
      c.fillRect(xx * 32 + 2, yy * 32 + 2, 28, 28);
      c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(xx * 32 + 2, yy * 32 + 2, 28, 7);
    }
  }));
  const st = splash.clone(); st.needsUpdate = true; st.wrapS = THREE.RepeatWrapping; st.repeat.set(len / 1.6, 1);
  b.plane(g, len, 0.78, texMat(st, 0.25), 0, 1.32, -0.3);
  const units = Math.max(3, Math.round(len / 0.85));
  for (let i = 0; i < units; i++) {
    const ux = (i / (units - 1 || 1) - 0.5) * (len - len / units);
    b.box(g, len / units - 0.07, 0.66, 0.03,
      mMat(new THREE.Color(b.pal.kitchen).multiplyScalar(1.12).getHex(), 0.58), ux, 0.44, 0.325, 0, false);
    b.box(g, 0.2, 0.028, 0.03, mMat(0xc9d2d8, 0.3, 0.85), ux, 0.72, 0.36, 0, false);
  }
  // gas hob with sufuria bubbling away
  const hobX = -len / 2 + 0.75;
  b.box(g, 0.86, 0.05, 0.58, mMat(0x23272e, 0.4), hobX, 0.96, 0);
  for (const [bx, bz, br] of [[-0.2, -0.14, 0.13], [0.2, -0.14, 0.1], [-0.2, 0.15, 0.1], [0.2, 0.15, 0.14]] as const) {
    b.cyl(g, br, br, 0.025, mMat(0x14161a, 0.7), hobX + bx, 0.995, bz, 16);
  }
  const flame = dyn(new THREE.Mesh(b.geo(new THREE.ConeGeometry(0.13, 0.09, 14, 1, true)),
    basicMat({ color: 0x3a8ce8, transparent: true, opacity: 0.75, side: THREE.DoubleSide })));
  flame.position.set(hobX - 0.2, 1.03, -0.14); g.add(flame);
  b.updaters.push((_dt, t) => { flame.scale.y = 0.85 + Math.sin(t * 23) * 0.2; });
  b.cyl(g, 0.19, 0.16, 0.2, mMat(0xb9c2c8, 0.28, 0.88), hobX - 0.2, 1.12, -0.14, 18);
  b.cyl(g, 0.175, 0.175, 0.03, mMat(0xc9602e, 0.55), hobX - 0.2, 1.215, -0.14, 18); // the stew
  for (const s of [-1, 1]) {
    const hd = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI)), mMat(0x2c2c2c, 0.6));
    hd.position.set(hobX - 0.2 + s * 0.19, 1.16, -0.14); hd.rotation.z = s * Math.PI / 2; g.add(hd);
  }
  const wp = B.tx(x, z, rot, hobX - 0.2, -0.14);
  steam(b, wp.x, y + 1.28, wp.z, big ? 1.5 : 1);
  b.cyl(g, 0.13, 0.11, 0.15, mMat(0x9aa4ac, 0.3, 0.88), hobX + 0.22, 1.09, 0.15, 16);
  b.cyl(g, 0.135, 0.135, 0.03, mMat(0xb9c2c8, 0.3, 0.88), hobX + 0.22, 1.18, 0.15, 16);
  // kettle
  const kettle = b.cyl(g, 0.09, 0.12, 0.22, mMat(0xd8dde2, 0.25, 0.9), hobX + 0.62, 1.05, -0.12, 14);
  void kettle;
  // sink with dishes
  const sinkX = len / 2 - 0.7;
  b.box(g, 0.8, 0.06, 0.5, mMat(0x9aa4ac, 0.3, 0.85), sinkX, 0.93, 0);
  b.box(g, 0.68, 0.16, 0.4, mMat(0x6a747c, 0.35, 0.8), sinkX, 0.86, 0);
  const tap = b.cyl(g, 0.022, 0.022, 0.3, mMat(0xc9d2d8, 0.25, 0.9), sinkX, 1.1, -0.24, 8);
  void tap;
  const spout = b.cyl(g, 0.018, 0.018, 0.26, mMat(0xc9d2d8, 0.25, 0.9), sinkX, 1.24, -0.12, 8);
  spout.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const plate = b.cyl(g, 0.13, 0.09, 0.025, mMat(0xf2f4f6, 0.35),
      sinkX + (b.r() - 0.5) * 0.3, 0.95 + i * 0.028, (b.r() - 0.5) * 0.16, 14);
    plate.rotation.x = (b.r() - 0.5) * 0.3;
  }
  b.cyl(g, 0.16, 0.13, 0.24, mMat(0x1d6fb8, 0.6), sinkX - 0.62, 1.06, 0.08, 12); // water bucket
  // chopping board with tomatoes and onions
  const boardX = (hobX + sinkX) / 2;
  b.box(g, 0.46, 0.03, 0.32, mMat(0xc9a878, 0.85), boardX, 0.96, 0.06, 0.1);
  for (let i = 0; i < 6; i++) {
    const veg = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.045, 10, 8)),
      mMat(pickR(b.r, [0xd63c2e, 0xd63c2e, 0xe8dcc0, 0x7ab648, 0xe8842c]), 0.6));
    veg.position.set(boardX + (b.r() - 0.5) * 0.6, 1.0, 0.06 + (b.r() - 0.5) * 0.3);
    g.add(veg);
  }
  // wall cupboards + open shelf of jars
  b.box(g, len * 0.46, 0.78, 0.36, cab, -len * 0.22, 2.2, -0.14);
  for (let i = 0; i < 3; i++)
    b.box(g, len * 0.14, 0.68, 0.03, mMat(new THREE.Color(b.pal.kitchen).multiplyScalar(1.12).getHex(), 0.58),
      -len * 0.22 + (i - 1) * len * 0.15, 2.2, 0.05, 0, false);
  b.box(g, len * 0.4, 0.05, 0.3, mMat(b.pal.wood, 0.65), len * 0.26, 1.95, -0.16);
  for (let i = 0; i < 7; i++) {
    const jx = len * 0.26 - len * 0.17 + i * (len * 0.34 / 6);
    b.cyl(g, 0.06, 0.065, 0.16 + b.r() * 0.08,
      mMat(pickR(b.r, [0xe8b13a, 0xc2502e, 0x7ab648, 0xf0ece2, 0x8a5c34, 0xd63c2e]), 0.4), jx, 2.07, -0.16, 10);
    b.cyl(g, 0.065, 0.065, 0.03, mMat(0xc2202e, 0.5), jx, 2.18, -0.16, 10);
  }
  b.anchorAt("stove", x, z, rot, hobX - 0.1, 0.78, y, Math.PI, room);
  b.anchorAt("sink", x, z, rot, sinkX, 0.78, y, Math.PI, room);
  b.anchorAt("counter", x, z, rot, boardX, 0.78, y, Math.PI, room);
  b.colAt(x, z, rot, 0, 0, len / 2, 0.33, y);
  return g;
}

function fridge(b: B, x: number, z: number, y: number, rot: number, drinks = false) {
  const g = b.sub(x, z, y, rot);
  if (drinks) {
    b.box(g, 1.15, 2.05, 0.7, mMat(0xc2202e, 0.45), 0, 1.03, 0);
    b.box(g, 1.15, 0.3, 0.72, mMat(0xf2f4f6, 0.4), 0, 1.92, 0);
    const brand = b.plane(g, 1.0, 0.24, texMat(signTexture("SODA BARIDI", "#c2202e", "#ffffff"), 0.4), 0, 1.92, 0.37);
    void brand;
    const inner = b.plane(g, 0.98, 1.55, texMat(goodsTex("drinks", 3), 0.4), 0, 0.98, 0.33);
    void inner;
    const glass = b.plane(g, 1.02, 1.6,
      stdMat({ color: 0xc8e4f0, transparent: true, opacity: 0.22, roughness: 0.06 }), 0, 0.98, 0.365);
    void glass;
    b.box(g, 0.05, 1.6, 0.05, mMat(0x2c2c2c, 0.5), 0.55, 0.98, 0.36);
    { const wp = B.tx(x, z, rot, 0, 0.7); b.lamps.push({ x: wp.x, y: y + 1.2, z: wp.z, color: 0xbfe4ff, power: 4 }); }
  } else {
    const body = mMat(pickR(b.r, [0xd8dde2, 0xf2f4f6, 0xb9c2c8]), 0.35, 0.35);
    const realFridge = cloneModel("fur-kitchenfridge", { fit: [0.8, 1.88, 0.7], receive: true });
    if (realFridge) g.add(realFridge); else b.box(g, 0.78, 1.86, 0.68, body, 0, 0.95, 0);
    b.box(g, 0.78, 0.03, 0.02, mMat(0x6a747c, 0.5), 0, 1.32, 0.35, 0, false);
    for (const hy of [1.22, 1.42]) b.cyl(g, 0.018, 0.018, 0.3, mMat(0x8a949c, 0.3, 0.85), 0.33, hy, 0.38, 6);
    // magnets, a child's drawing, shopping list
    const drawing = cached("kiddrawing", () => canvasTex(128, 160, (c, w, h) => {
      c.fillStyle = "#fdfaf0"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#e8b13a"; c.lineWidth = 5;
      c.beginPath(); c.arc(102, 28, 15, 0, 7); c.stroke();
      for (let i = 0; i < 8; i++) { const a = i * 0.79; c.beginPath(); c.moveTo(102 + Math.cos(a) * 19, 28 + Math.sin(a) * 19); c.lineTo(102 + Math.cos(a) * 27, 28 + Math.sin(a) * 27); c.stroke(); }
      c.strokeStyle = "#c2202e"; c.lineWidth = 4;
      c.strokeRect(26, 76, 56, 48);
      c.beginPath(); c.moveTo(20, 76); c.lineTo(54, 48); c.lineTo(88, 76); c.stroke();
      c.strokeStyle = "#1d4ed8"; c.strokeRect(46, 96, 16, 28);
      c.strokeStyle = "#16a34a"; c.lineWidth = 3;
      for (const px of [96, 112]) {
        c.beginPath(); c.arc(px, 92, 7, 0, 7); c.stroke();
        c.beginPath(); c.moveTo(px, 99); c.lineTo(px, 118); c.moveTo(px - 9, 108); c.lineTo(px + 9, 104);
        c.moveTo(px, 118); c.lineTo(px - 8, 136); c.moveTo(px, 118); c.lineTo(px + 8, 136); c.stroke();
      }
      c.fillStyle = "#5a646e"; c.font = "800 13px Archivo, Arial"; c.fillText("NYUMBA YETU", 12, 152);
    }));
    const dr = b.plane(g, 0.26, 0.33, texMat(drawing, 0.9), -0.14, 1.6, 0.35);
    dr.rotation.z = 0.05;
    for (let i = 0; i < 6; i++) {
      const mag = new THREE.Mesh(b.geo(new THREE.CircleGeometry(0.022, 10)),
        mMat(pickR(b.r, [0xc2202e, 0xe8b13a, 0x16a34a, 0x1d4ed8]), 0.4));
      mag.position.set(-0.3 + b.r() * 0.6, 0.7 + b.r() * 1.0, 0.35); g.add(mag);
    }
  }
  b.colAt(x, z, rot, 0, 0, drinks ? 0.58 : 0.4, 0.36, y);
  return g;
}

function bathroomSet(b: B, x: number, z: number, y: number, rot: number, room: string) {
  const g = b.sub(x, z, y, rot);
  const porc = mMat(0xf4f7f8, 0.22);
  // toilet
  b.box(g, 0.44, 0.52, 0.18, porc, -0.85, 0.72, -0.62);
  b.cyl(g, 0.2, 0.13, 0.4, porc, -0.85, 0.2, -0.32, 14);
  const seat = b.cyl(g, 0.22, 0.22, 0.07, porc, -0.85, 0.44, -0.3, 16);
  seat.scale.z *= 1.25;
  b.cyl(g, 0.07, 0.07, 0.12, mMat(0xf6f2e6, 0.9), -0.45, 0.72, -0.6, 10).rotation.z = Math.PI / 2;
  // basin + mirror
  b.cyl(g, 0.09, 0.13, 0.72, porc, 0.05, 0.36, -0.58, 12);
  const basin = b.cyl(g, 0.3, 0.2, 0.16, porc, 0.05, 0.8, -0.55, 16);
  basin.scale.z *= 0.82;
  b.cyl(g, 0.02, 0.02, 0.18, mMat(0xc9d2d8, 0.25, 0.9), 0.05, 0.95, -0.72, 6);
  b.box(g, 0.56, 0.78, 0.04, mMat(0x8a949c, 0.4, 0.6), 0.05, 1.62, -0.76, 0, false);
  b.plane(g, 0.48, 0.7, stdMat({ color: 0xc8dde8, roughness: 0.06, metalness: 0.9 }), 0.05, 1.62, -0.735);
  b.anchorAt("basin", x, z, rot, 0.05, -0.05, y, Math.PI, room);
  // shower corner: head, curtain, bucket and jug (the real Bongo way)
  b.cyl(g, 0.018, 0.018, 1.1, mMat(0xc9d2d8, 0.25, 0.9), 0.95, 1.85, -0.74, 6);
  const head = b.cyl(g, 0.03, 0.11, 0.1, mMat(0xc9d2d8, 0.25, 0.9), 0.95, 2.36, -0.58, 12);
  head.rotation.x = 0.3;
  const arm = b.cyl(g, 0.016, 0.016, 0.34, mMat(0xc9d2d8, 0.25, 0.9), 0.95, 2.4, -0.66, 6);
  arm.rotation.x = Math.PI / 2;
  b.cyl(g, 0.05, 0.05, 0.04, mMat(0x2c3a44, 0.5), 0.95, 1.25, -0.72, 10).rotation.x = Math.PI / 2;
  const rod = b.cyl(g, 0.018, 0.018, 1.5, mMat(0xc9d2d8, 0.3, 0.85), 0.95, 2.2, 0.05, 6);
  rod.rotation.z = Math.PI / 2;
  const curGeo = b.geo(new THREE.PlaneGeometry(0.85, 1.95, 12, 1));
  const cp = curGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin((cp.getX(i) + 0.4) * 16) * 0.07);
  curGeo.computeVertexNormals();
  const curtain = new THREE.Mesh(curGeo, stdMat({
    map: kangaTex(b.pal.curtain + 3), roughness: 0.7, side: THREE.DoubleSide,
  }));
  curtain.position.set(0.62, 1.2, 0.05); curtain.castShadow = (b.ctx.quality === "high" || b.ctx.quality === "ultra");
  g.add(curtain);
  b.cyl(g, 0.19, 0.15, 0.3, mMat(0x1d6fb8, 0.6), 1.15, 0.15, -0.35, 14);   // ndoo
  b.cyl(g, 0.17, 0.17, 0.03, mMat(0x6ab4d8, 0.15), 1.15, 0.29, -0.35, 14); // water
  b.cyl(g, 0.07, 0.055, 0.11, mMat(0xe8b13a, 0.6), 0.82, 0.06, -0.2, 10);  // kopo
  b.box(g, 0.5, 0.05, 0.24, mMat(0x8a949c, 0.4), -0.3, 1.5, -0.72, 0, false);
  for (let i = 0; i < 4; i++)
    b.cyl(g, 0.04, 0.045, 0.14 + b.r() * 0.08, mMat(pickR(b.r, [0xc22e5c, 0xf2f4f6, 0x0e7c86, 0xe8b13a]), 0.4),
      -0.46 + i * 0.12, 1.6, -0.72, 8);
  const towel = b.plane(g, 0.44, 0.85,
    stdMat({ color: pickR(b.r, [0x38b6d8, 0xf2f4f6, 0xe8b13a, 0xc22e5c]), roughness: 1, side: THREE.DoubleSide }),
    -0.85, 1.35, -0.74);
  void towel;
  b.anchorAt("shower", x, z, rot, 0.95, -0.42, y, Math.PI, room);
  b.colAt(x, z, rot, -0.85, -0.45, 0.24, 0.34, y);
  b.colAt(x, z, rot, 0.05, -0.58, 0.28, 0.22, y);
  return g;
}

// ---------- commercial ----------
function shelfUnit(b: B, x: number, z: number, y: number, rot: number, len: number, kind: string, room: string, bothSides = false) {
  const g = b.sub(x, z, y, rot);
  const frame = mMat(0x3d454e, 0.5, 0.4);
  b.box(g, len, 2.1, bothSides ? 0.72 : 0.44, frame, 0, 1.05, 0);
  const seed = Math.floor(b.r() * 100);
  const front = b.plane(g, len - 0.06, 1.98, texMat(goodsTex(kind, seed), 0.75), 0, 1.06, (bothSides ? 0.365 : 0.225));
  void front;
  if (bothSides) {
    const back = b.plane(g, len - 0.06, 1.98, texMat(goodsTex(kind, seed + 2), 0.75), 0, 1.06, -0.365);
    back.rotation.y = Math.PI;
    b.anchorAt("shelf", x, z, rot, (b.r() - 0.5) * len * 0.7, -1.0, y, 0, room);
  }
  b.box(g, len + 0.06, 0.07, (bothSides ? 0.78 : 0.5), mMat(0x232a33, 0.5), 0, 2.14, 0);
  b.anchorAt("shelf", x, z, rot, (b.r() - 0.5) * len * 0.7, 1.0, y, Math.PI, room);
  b.anchorAt("shelf", x, z, rot, (b.r() - 0.5) * len * 0.7, 1.05, y, Math.PI, room);
  b.colAt(x, z, rot, 0, 0, len / 2, bothSides ? 0.38 : 0.24, y);
  return g;
}

function counterUnit(b: B, x: number, z: number, y: number, rot: number, len: number, room: string,
  opts: { glass?: boolean; color?: number; till?: boolean; display?: string } = {}) {
  const g = b.sub(x, z, y, rot);
  const body = mMat(opts.color ?? 0x4a4238, 0.6);
  b.box(g, len, 1.02, 0.72, body, 0, 0.51, 0);
  b.box(g, len + 0.12, 0.07, 0.84, mMat(0x2c2c2c, 0.3), 0, 1.06, 0);
  b.box(g, len - 0.2, 0.1, 0.04, mMat(0xe8c25e, 0.4, 0.6), 0, 0.92, 0.37, 0, false);
  if (opts.display) {
    const disp = b.plane(g, len * 0.72, 0.62, texMat(goodsTex(opts.display, 7), 0.5), -len * 0.08, 0.52, 0.365);
    void disp;
    b.plane(g, len * 0.72, 0.62,
      stdMat({ color: 0xc8e4f0, transparent: true, opacity: 0.18, roughness: 0.06 }),
      -len * 0.08, 0.52, 0.38);
  }
  if (opts.glass) { // bank / pharmacy security glass
    const pane = b.plane(g, len, 1.05,
      stdMat({ color: 0xbfe0ea, transparent: true, opacity: 0.26, roughness: 0.05, side: THREE.DoubleSide }),
      0, 1.66, 0.1);
    pane.castShadow = false;
    for (let i = 0; i <= Math.round(len / 1.4); i++)
      b.box(g, 0.07, 1.1, 0.07, mMat(0x8a949c, 0.35, 0.8), -len / 2 + i * (len / Math.round(len / 1.4)), 1.66, 0.1);
    b.box(g, len, 0.08, 0.1, mMat(0x8a949c, 0.35, 0.8), 0, 2.22, 0.1);
    // speaking holes + tray
    for (let i = 0; i < Math.round(len / 1.4); i++) {
      const cx = -len / 2 + (i + 0.5) * (len / Math.round(len / 1.4));
      b.box(g, 0.5, 0.04, 0.3, mMat(0x6a747c, 0.4, 0.7), cx, 1.12, 0.1);
    }
  }
  if (opts.till !== false) {
    const tx = len / 2 - 0.55;
    b.box(g, 0.46, 0.16, 0.42, mMat(0x23272e, 0.5), tx, 1.17, -0.05);
    const scr = b.box(g, 0.4, 0.3, 0.04, mMat(0x14161a, 0.4), tx, 1.42, -0.16);
    scr.rotation.x = -0.16;
    const tillTex = cached("till", () => canvasTex(192, 144, (c, w, h) => {
      c.fillStyle = "#0d2b1e"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#3ddc8e"; c.font = "900 19px Archivo, Arial"; c.textAlign = "left";
      c.fillText("BONGO POS", 12, 28);
      c.font = "800 15px Archivo, Arial"; c.fillStyle = "#bfe8d2";
      const rows = ["Chips mayai   4,000", "Soda baridi   1,500", "Vocha         2,000", "Maji          1,000"];
      rows.forEach((s, i) => c.fillText(s, 12, 56 + i * 20));
      c.fillStyle = "#f5d76e"; c.font = "900 19px Archivo, Arial";
      c.fillText("JUMLA  TZS 8,500", 12, h - 12);
    }));
    const disp = b.plane(g, 0.36, 0.26, basicMat({ map: tillTex }), tx, 1.42, -0.135);
    disp.rotation.x = -0.16;
    // card machine + receipt spike + sweet jar
    b.box(g, 0.12, 0.05, 0.2, mMat(0x14161a, 0.5), tx - 0.42, 1.13, 0.16, 0.3);
    b.cyl(g, 0.09, 0.09, 0.2, stdMat({ color: 0xd8e8ee, transparent: true, opacity: 0.4, roughness: 0.1 }),
      -len / 2 + 0.3, 1.2, 0.12, 12);
    for (let i = 0; i < 9; i++) {
      const sweet = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.028, 8, 6)),
        mMat(pickR(b.r, [0xc22e5c, 0xe8b13a, 0x16a34a, 0x38b6d8]), 0.4));
      sweet.position.set(-len / 2 + 0.3 + (b.r() - 0.5) * 0.1, 1.13 + b.r() * 0.12, 0.12 + (b.r() - 0.5) * 0.1);
      g.add(sweet);
    }
  }
  b.anchorAt("till", x, z, rot, len / 2 - 0.55, -0.95, y, 0, room);
  b.anchorAt("counter-front", x, z, rot, 0.2, 1.15, y, Math.PI, room);
  b.colAt(x, z, rot, 0, 0, len / 2, 0.42, y);
  return g;
}

function clothesRack(b: B, x: number, z: number, y: number, rot: number, len: number, room: string) {
  const g = b.sub(x, z, y, rot);
  const chrome = mMat(0xc9d2d8, 0.22, 0.9);
  for (const s of [-1, 1]) {
    b.cyl(g, 0.025, 0.025, 1.72, chrome, s * (len / 2 - 0.06), 0.86, 0, 8);
    b.box(g, 0.06, 0.05, 0.62, chrome, s * (len / 2 - 0.06), 0.04, 0);
  }
  const rail = b.cyl(g, 0.022, 0.022, len, chrome, 0, 1.72, 0, 8);
  rail.rotation.z = Math.PI / 2;
  const n = Math.floor(len / 0.17);
  for (let i = 0; i < n; i++) {
    const cx = -len / 2 + 0.18 + i * (len - 0.36) / Math.max(1, n - 1);
    const kanga = b.r() < 0.55;
    const mat = kanga ? texMat(kangaTex(Math.floor(b.r() * 8)), 1)
      : mMat(pickR(b.r, [0xc2202e, 0x1d4ed8, 0xf0ece2, 0x23272e, 0x16a34a, 0xe8b13a, 0x5b2d8e, 0x38b6d8]), 0.98);
    const long = b.r() < 0.4;
    const shirt = new THREE.Group(); shirt.position.set(cx, 1.7, (b.r() - 0.5) * 0.06);
    shirt.rotation.y = (b.r() - 0.5) * 0.22; g.add(shirt);
    b.box(shirt, 0.44, long ? 1.15 : 0.72, 0.07, mat, 0, long ? -0.66 : -0.45, 0, 0, false);
    for (const s of [-1, 1]) {
      const sleeve = b.box(shirt, 0.2, 0.34, 0.07, mat, s * 0.28, -0.22, 0, 0, false);
      sleeve.rotation.z = s * 0.5;
    }
    const hook = b.cyl(shirt, 0.008, 0.008, 0.14, chrome, 0, 0.02, 0, 5);
    void hook;
  }
  b.anchorAt("rack", x, z, rot, (b.r() - 0.5) * len * 0.6, 0.95, y, Math.PI, room);
  b.colAt(x, z, rot, 0, 0, len / 2, 0.3, y);
  return g;
}

function mannequin(b: B, x: number, z: number, y: number, rot: number) {
  const g = b.sub(x, z, y, rot);
  b.cyl(g, 0.26, 0.3, 0.05, mMat(0x2c2c2c, 0.5), 0, 0.03, 0, 16);
  b.cyl(g, 0.025, 0.025, 0.85, mMat(0xc9d2d8, 0.3, 0.85), 0, 0.47, 0, 8);
  const torso = new THREE.Mesh(b.geo(new THREE.CapsuleGeometry(0.21, 0.4, 6, 14)),
    texMat(kangaTex(Math.floor(b.r() * 8)), 1));
  torso.scale.set(1.1, 1, 0.74); torso.position.y = 1.24; torso.castShadow = true; g.add(torso);
  b.cyl(g, 0.05, 0.06, 0.12, mMat(0xd8cfbc, 0.7), 0, 1.66, 0, 10);
  const skirt = new THREE.Mesh(b.geo(new THREE.CylinderGeometry(0.2, 0.36, 0.72, 16, 1, true)),
    stdMat({ map: kangaTex(Math.floor(b.r() * 8)), roughness: 1, side: THREE.DoubleSide }));
  skirt.position.y = 0.82; g.add(skirt);
  b.col(x, z, 0.3, 0.3, y);
}

export function atmMachine(b: B | null, parent: THREE.Object3D, x: number, z: number, y: number, rot: number) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; parent.add(g);
  const box = (w: number, h: number, d: number, mat: THREE.Material, bx: number, by: number, bz: number) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (b) b.geos.push(geo);
    const m = new THREE.Mesh(geo, mat); m.position.set(bx, by, bz);
    m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  box(0.86, 1.72, 0.62, mMat(0x14532d, 0.45, 0.2), 0, 0.86, 0);
  box(0.9, 0.34, 0.66, mMat(0x0d3b22, 0.45), 0, 1.86, 0);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.3),
    stdMat({ map: signTexture("ATM · BENKI YA BONGO", "#14532d", "#f5d76e"), emissive: 0xffffff, emissiveMap: signTexture("ATM · BENKI YA BONGO", "#14532d", "#f5d76e"), emissiveIntensity: 0.55 }));
  head.position.set(0, 1.86, 0.34); g.add(head);
  const scrTex = cached("atmscreen", () => canvasTex(256, 200, (c, w, h) => {
    c.fillStyle = "#0a2e1a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#14532d"; c.fillRect(0, 0, w, 46);
    c.fillStyle = "#f5d76e"; c.font = "900 22px Archivo, Arial"; c.textAlign = "center";
    c.fillText("BENKI YA BONGO", w / 2, 30);
    c.fillStyle = "#e6f4ec"; c.font = "800 19px Archivo, Arial";
    c.fillText("Karibu! Ingiza kadi yako", w / 2, 82);
    c.font = "700 15px Archivo, Arial"; c.fillStyle = "#9fd4b8";
    c.fillText("Welcome — please insert your card", w / 2, 108);
    const opts = ["Kutoa pesa", "Kuweka pesa", "Salio", "Simu pesa"];
    opts.forEach((o, i) => {
      const bx = i % 2 ? w - 118 : 14, by = 126 + Math.floor(i / 2) * 36;
      c.fillStyle = "rgba(61,220,142,0.18)"; c.beginPath(); c.roundRect(bx, by, 104, 30, 7); c.fill();
      c.strokeStyle = "#3ddc8e"; c.lineWidth = 2; c.stroke();
      c.fillStyle = "#d8f3e2"; c.font = "800 15px Archivo, Arial";
      c.fillText(o, bx + 52, by + 20);
    });
  }));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), basicMat({ map: scrTex }));
  scr.position.set(-0.06, 1.34, 0.325); scr.rotation.x = -0.1; g.add(scr);
  box(0.6, 0.5, 0.04, mMat(0x14161a, 0.4), -0.06, 1.34, 0.31);
  // keypad, card slot with green light, cash slot
  const pad = box(0.3, 0.04, 0.22, mMat(0x2c3238, 0.5), -0.06, 0.98, 0.36);
  pad.rotation.x = 0.4;
  box(0.2, 0.035, 0.03, mMat(0x14161a, 0.5), 0.28, 1.28, 0.325);
  const ledM = stdMat({ color: 0x2ee66b, emissive: 0x2ee66b, emissiveIntensity: 2.4 });
  box(0.2, 0.02, 0.02, ledM, 0.28, 1.325, 0.33);
  box(0.44, 0.09, 0.04, mMat(0x14161a, 0.5), -0.02, 0.78, 0.32);
  box(0.3, 0.03, 0.03, mMat(0x0a0c0e, 0.6), 0.24, 1.05, 0.325);
  if (b) b.colAt(x, z, rot, 0, 0, 0.45, 0.33, y);
  return g;
}

function benchSeats(b: B, x: number, z: number, y: number, rot: number, room: string, n = 4, color = 0x2c4a72) {
  const g = b.sub(x, z, y, rot);
  const w = n * 0.58;
  b.box(g, w, 0.09, 0.12, mMat(0x8a949c, 0.35, 0.8), 0, 0.4, -0.1);
  for (const s of [-1, 1]) {
    b.box(g, 0.08, 0.4, 0.5, mMat(0x6a747c, 0.4, 0.7), s * (w / 2 - 0.2), 0.2, 0);
  }
  for (let i = 0; i < n; i++) {
    const sx = (i - (n - 1) / 2) * 0.58;
    const seat = b.box(g, 0.52, 0.07, 0.48, mMat(color, 0.55), sx, 0.47, 0.02);
    seat.rotation.x = 0.06;
    const back = b.box(g, 0.52, 0.56, 0.07, mMat(color, 0.55), sx, 0.82, -0.24);
    back.rotation.x = -0.12;
    b.anchorAt("bench", x, z, rot, sx, 0.05, y, 0, room, 0.48);
  }
  b.colAt(x, z, rot, 0, -0.05, w / 2, 0.28, y);
}

function hospitalBed(b: B, x: number, z: number, y: number, rot: number, room: string) {
  const g = b.sub(x, z, y, rot);
  const frame = mMat(0xc9d2d8, 0.3, 0.8);
  b.box(g, 0.95, 0.12, 2.1, frame, 0, 0.62, 0);
  for (const sx of [-0.42, 0.42]) for (const sz of [-0.95, 0.95]) {
    b.cyl(g, 0.03, 0.03, 0.56, frame, sx, 0.3, sz, 6);
    const wheel = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.07, 10, 8)), mMat(0x23272e, 0.7));
    wheel.position.set(sx, 0.07, sz); g.add(wheel);
  }
  for (const sz of [-1.08, 1.08]) {
    b.box(g, 0.95, 0.5, 0.05, mMat(0xdce6ec, 0.5), 0, 0.85, sz);
  }
  b.box(g, 0.9, 0.16, 2.05, mMat(0xf2f6f8, 0.95), 0, 0.76, 0);
  const raised = b.box(g, 0.9, 0.14, 0.8, mMat(0xf2f6f8, 0.95), 0, 0.92, -0.68);
  raised.rotation.x = -0.42;
  b.box(g, 0.92, 0.08, 1.35, mMat(pickR(b.r, [0x0e7c86, 0x2e8b84, 0xbcd8e0]), 1), 0, 0.86, 0.3);
  const p = b.box(g, 0.6, 0.13, 0.38, mMat(0xffffff, 0.95), 0, 1.06, -0.86);
  p.rotation.x = -0.42;
  // IV stand with bag
  if (b.r() < 0.75) {
    b.cyl(g, 0.02, 0.02, 2.0, frame, 0.68, 1.0, -0.8, 6);
    b.cyl(g, 0.24, 0.26, 0.04, frame, 0.68, 0.03, -0.8, 12);
    const bag = b.box(g, 0.16, 0.26, 0.05,
      stdMat({ color: 0xd8ecf4, transparent: true, opacity: 0.75, roughness: 0.2 }),
      0.68, 1.82, -0.68, 0, false);
    void bag;
    const tube = b.cyl(g, 0.006, 0.006, 0.85, mMat(0xd8e8ee, 0.4), 0.55, 1.3, -0.7, 4);
    tube.rotation.z = 0.3;
  }
  b.anchorAt("bed", x, z, rot, 0, -0.72, y, 0, room, 0.9);
  b.colAt(x, z, rot, 0, 0, 0.5, 1.08, y);
}

function cellBars(b: B, x0: number, z0: number, x1: number, z1: number, y: number) {
  const horizontal = Math.abs(z1 - z0) < 0.01;
  const len = horizontal ? Math.abs(x1 - x0) : Math.abs(z1 - z0);
  const steel = mMat(0x4a525a, 0.4, 0.8);
  const n = Math.floor(len / 0.16);
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    b.cyl(b.group, 0.022, 0.022, 2.5, steel, lerp(x0, x1, s), y + 1.25, lerp(z0, z1, s), 6);
  }
  for (const hy of [0.25, 1.25, 2.42]) {
    const rail = b.cyl(b.group, 0.03, 0.03, len, steel, (x0 + x1) / 2, y + hy, (z0 + z1) / 2, 6);
    rail.rotation.z = horizontal ? Math.PI / 2 : 0;
    if (!horizontal) rail.rotation.x = Math.PI / 2;
  }
  b.colliders.push({
    x: (x0 + x1) / 2, z: (z0 + z1) / 2,
    hw: horizontal ? len / 2 : 0.08, hd: horizontal ? 0.08 : len / 2,
    y0: y - 0.4, y1: y + 2.6, wall: true,
  });
}

function staircase(b: B, x: number, z: number, rot: number, rise: number, run = 4.4, w = 1.15) {
  const g = b.sub(x, z, 0, rot);
  const steps = 14;
  const tread = run / steps;
  for (let i = 0; i < steps; i++) {
    const sy = (i + 1) / steps * rise;
    b.box(g, w, 0.09, tread + 0.06, mMat(i % 2 ? 0xcfc8b8 : 0xbfb6a2, 0.9),
      0, sy - 0.045, -run / 2 + (i + 0.5) * tread);
    b.box(g, w, sy - 0.09 > 0.02 ? Math.min(sy - 0.09, rise / steps + 0.3) : 0.05, 0.05, mMat(0xa89c86, 0.95),
      0, sy - 0.09 - Math.min(sy - 0.09, rise / steps + 0.3) / 2, -run / 2 + i * tread + 0.03, 0, false);
  }
  // stringer + handrail with balusters
  for (const s of [-1, 1]) {
    const rail = b.cyl(g, 0.035, 0.035, Math.hypot(run, rise) + 0.3, mMat(b.pal.wood, 0.55),
      s * (w / 2 + 0.04), rise / 2 + 0.95, 0, 8);
    rail.rotation.x = Math.PI / 2 - Math.atan2(rise, run);
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      b.cyl(g, 0.018, 0.018, 0.92, mMat(0x3d454e, 0.45, 0.6),
        s * (w / 2 + 0.04), t * rise + 0.46, -run / 2 + t * run, 5);
    }
  }
  // ramp surface in world coords (rot is a multiple of 90°)
  const axis: "x" | "z" = Math.abs(Math.sin(rot)) > 0.5 ? "x" : "z";
  const dir = axis === "z" ? Math.cos(rot) : Math.sin(rot);
  b.ramps.push({
    x, z, hw: axis === "z" ? w / 2 + 0.1 : run / 2, hd: axis === "z" ? run / 2 : w / 2 + 0.1,
    y0: 0, y1: rise, axis, dir: Math.sign(dir) || 1,
  });
  const bot = B.tx(x, z, rot, 0, -run / 2 - 0.5);
  const top = B.tx(x, z, rot, 0, run / 2 + 0.5);
  b.navNodes.push({ x: bot.x, z: bot.z, y: 0 }, { x, z, y: rise / 2 }, { x: top.x, z: top.z, y: rise });
  return { bot, top };
}

function balconyRail(b: B, x0: number, z0: number, x1: number, z1: number, y: number) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(2, Math.floor(len / 0.22));
  for (let i = 0; i <= n; i++)
    b.cyl(b.group, 0.02, 0.02, 1.02, mMat(0x3d454e, 0.45, 0.6), lerp(x0, x1, i / n), y + 0.51, lerp(z0, z1, i / n), 5);
  const horizontal = Math.abs(z1 - z0) < 0.01;
  b.box(b.group, horizontal ? len : 0.09, 0.07, horizontal ? 0.09 : len, mMat(b.pal.wood, 0.6),
    (x0 + x1) / 2, y + 1.05, (z0 + z1) / 2);
  b.colliders.push({
    x: (x0 + x1) / 2, z: (z0 + z1) / 2,
    hw: horizontal ? len / 2 : 0.07, hd: horizontal ? 0.07 : len / 2,
    y0: y - 0.3, y1: y + 1.2, wall: true,
  });
}

// ======================================================================
// families — who actually lives here
// ======================================================================
const SURNAMES = ["Mwalimu", "Juma", "Massawe", "Kileo", "Mushi", "Lyimo", "Mwakasege", "Nyerere", "Sanga",
  "Mrema", "Komba", "Msigwa", "Chacha", "Mavunde", "Kapinga", "Mwakalebela", "Nkya", "Mabula", "Kweka",
  "Mfinanga", "Lema", "Mhina", "Kisanga", "Mwalongo", "Nassoro", "Mwakalinga", "Shemdoe", "Mlay", "Kavishe"];
const MALE = ["Juma", "Baraka", "Emmanuel", "Godfrey", "Frank", "Deo", "Ally", "Hamisi", "Rajabu", "Kelvin",
  "Bright", "Elias", "Mussa", "Peter", "John", "Salim", "Omary", "Gift", "Hassan", "Daudi"];
const FEMALE = ["Amina", "Neema", "Zawadi", "Rehema", "Grace", "Fatuma", "Happiness", "Mwajuma", "Anna",
  "Glory", "Upendo", "Sauda", "Mwanaidi", "Consolata", "Veronica", "Halima", "Jamila", "Lightness", "Mariam", "Tabu"];
const KIDS = ["Zawadi", "Baraka", "Imani", "Furaha", "Amani", "Tumaini", "Rehema", "Jabari", "Nia", "Sifa",
  "Bakari", "Zuri", "Kito", "Mosi", "Pendo", "Jengo"];

export interface Member { name: string; role: string; child: boolean; elder: boolean; female: boolean }
function makeFamily(r: Rng, big = false): { surname: string; members: Member[] } {
  const surname = pickR(r, SURNAMES);
  const members: Member[] = [];
  const mamaFirst = r() < 0.3;
  const add = (name: string, role: string, child = false, elder = false, female = false) =>
    members.push({ name, role, child, elder, female });
  if (r() < 0.14) { // bibi living with grandchildren
    add(`Bibi ${pickR(r, FEMALE)}`, "bibi", false, true, true);
    const kids = 1 + Math.floor(r() * 3);
    for (let i = 0; i < kids; i++) add(pickR(r, KIDS), "child", true, false, r() < 0.5);
    if (r() < 0.5) add(pickR(r, FEMALE), "mama", false, false, true);
    return { surname, members };
  }
  if (r() < 0.12) { // young couple, no kids yet
    add(pickR(r, MALE), "baba"); add(pickR(r, FEMALE), "mama", false, false, true);
    if (r() < 0.4) add(pickR(r, MALE), "roommate");
    return { surname, members };
  }
  if (mamaFirst) add(pickR(r, FEMALE), "mama", false, false, true);
  else { add(pickR(r, MALE), "baba"); add(pickR(r, FEMALE), "mama", false, false, true); }
  const kids = big ? 2 + Math.floor(r() * 3) : Math.floor(r() * 4);
  for (let i = 0; i < kids; i++) add(pickR(r, KIDS), "child", true, false, r() < 0.5);
  if (r() < 0.34) add(r() < 0.6 ? `Bibi ${pickR(r, FEMALE)}` : `Babu ${pickR(r, MALE)}`, "bibi", false, true, r() < 0.6);
  if (r() < 0.22) add(pickR(r, r() < 0.5 ? FEMALE : MALE), "roommate", false, false, r() < 0.5);
  return { surname, members: members.slice(0, 7) };
}

// ---------- room furnishing ----------
type Rect = { x0: number; z0: number; x1: number; z1: number };
const rw = (r: Rect) => r.x1 - r.x0;
const rd = (r: Rect) => r.z1 - r.z0;
const rcx = (r: Rect) => (r.x0 + r.x1) / 2;
const rcz = (r: Rect) => (r.z0 + r.z1) / 2;

function furnishLiving(b: B, R: Rect, y: number, room: string, tvWall: "n" | "s" | "e" | "w", tvOn: boolean) {
  const w = rw(R), d = rd(R);
  const alongX = tvWall === "n" || tvWall === "s";
  const rot = tvWall === "n" ? 0 : tvWall === "s" ? Math.PI : tvWall === "w" ? Math.PI / 2 : -Math.PI / 2;
  // local frame: TV at -z end, sofa facing it
  const cx = rcx(R), cz = rcz(R);
  const depth = alongX ? d : w;
  const width = alongX ? w : d;
  const at = (lx: number, lz: number) => B.tx(cx, cz, rot, lx, lz);
  const tvP = at(0, -depth / 2 + 0.42);
  b.tvUnit(tvP.x, tvP.z, y, rot, tvOn, width > 6 ? 1.55 : 1.25);
  const sofaZ = Math.min(depth / 2 - 0.75, 1.9);
  const sofaP = at(0, sofaZ);
  b.sofa(sofaP.x, sofaP.z, y, rot + Math.PI, room, width > 5.4 ? 3 : 2);
  const rugP = at(0, (sofaZ - depth / 2) / 2 + 0.3);
  b.rug(rugP.x, rugP.z, y, alongX ? Math.min(width - 1.4, 4.4) : Math.min(depth - 1.2, 3.4),
    alongX ? Math.min(depth - 1.2, 3.4) : Math.min(width - 1.4, 4.4));
  const ctP = at(0, sofaZ - 1.05);
  b.coffeeTable(ctP.x, ctP.z, y, rot);
  // armchairs angled in
  for (const s of [-1, 1]) {
    if (width < 4.6 && s > 0) continue;
    const p = at(s * (width / 2 - 0.85), sofaZ - 1.15);
    b.armchair(p.x, p.z, y, rot + Math.PI - s * 0.62, room, b.r() < 0.4 ? b.pal.accent : undefined);
  }
  // mkeka mat where the kids play + a ball and toy daladala
  const mk = at(-width / 2 + 1.15, -depth / 2 + 1.5);
  const mat = b.plane(b.group, 1.7, 1.15,
    texMat(cached("mkeka", () => canvasTex(256, 176, (c, cw, ch) => {
      c.fillStyle = "#d9c08a"; c.fillRect(0, 0, cw, ch);
      const cols = ["#c2202e", "#14532d", "#e8b13a", "#312e81"];
      for (let i = 0; i < 22; i++) {
        c.fillStyle = i % 5 === 2 ? cols[Math.floor(i / 5) % 4] as string : (i % 2 ? "#cbb27c" : "#e2cc9a");
        c.fillRect(0, i * 8, cw, 7);
      }
      c.strokeStyle = "rgba(90,70,40,0.5)"; c.lineWidth = 1;
      for (let x = 0; x < cw; x += 7) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, ch); c.stroke(); }
    })), 1), mk.x, y + 0.05, mk.z);
  mat.rotation.x = -Math.PI / 2; mat.rotation.z = rot;
  b.anchor("play", mk.x - 0.4, mk.z, y, rot + Math.PI / 2, room);
  b.anchor("play", mk.x + 0.45, mk.z + 0.2, y, rot - Math.PI / 2, room);
  const ball = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.16, 14, 10)),
    texMat(cached("football", () => canvasTex(128, 64, (c, cw, ch) => {
      c.fillStyle = "#f4f4f2"; c.fillRect(0, 0, cw, ch);
      c.fillStyle = "#14161a";
      for (let i = 0; i < 10; i++) { c.beginPath(); c.arc((i * 37) % cw, 12 + (i * 23) % 44, 8, 0, 7); c.fill(); }
    })), 0.7));
  const bp = at(width / 2 - 1.2, -depth / 2 + 1.1);
  ball.position.set(bp.x, y + 0.16, bp.z); ball.castShadow = true; b.group.add(ball);
  b.anchor("stand", cx + (b.r() - 0.5) * 2, cz + (b.r() - 0.5) * 2, y, b.r() * 6.28, room);
  // wall dressing on the TV wall and a side wall
  const postP = at(-width / 2 + 1.0, -depth / 2 + 0.14);
  b.poster(postP.x, postP.z, y, rot, Math.floor(b.r() * 8), 0.78);
  const phoP = at(width / 2 - 1.05, -depth / 2 + 0.14);
  b.photo(phoP.x, phoP.z, y, rot, Math.floor(b.r() * 100));
  const clkP = at(width / 2 - 0.14, -0.4);
  b.clock(clkP.x, clkP.z, y, rot - Math.PI / 2);
  if (b.r() < 0.7) { const p = at(width / 2 - 0.5, -depth / 2 + 0.55); b.plant(p.x, p.z, y, 1.15); }
  if (b.r() < 0.55 && width > 5) {
    const p = at(-width / 2 + 0.3, depth / 2 - 0.9);
    b.bookshelf(p.x, p.z, y, rot + Math.PI / 2, 1.0);
  }
  b.ceilingFan(cx, cz, y, 6.5 + b.r() * 3);
  b.lamp(cx + (alongX ? width * 0.28 : 0), cz + (alongX ? 0 : width * 0.28), y, 0xffd9a0, 13);
}

function furnishBedroom(b: B, R: Rect, y: number, room: string, opts: { kids?: boolean; double?: boolean; desk?: boolean; extraBed?: boolean }) {
  const w = rw(R), d = rd(R);
  // bed headboard on the north wall if it fits, else west
  const bedW = opts.double ? 1.6 : 1.0;
  if (d >= 3.1) {
    b.bed(R.x0 + bedW / 2 + 0.35 + b.r() * Math.max(0, w - bedW - 1.6) * 0.4, R.z0 + 1.22, y, 0, room, !!opts.double, !!opts.kids);
    if (opts.extraBed && w > 3.4) b.bed(R.x1 - 0.72, R.z0 + 1.1, y, 0, room, false, true);
    else if (opts.extraBed) b.mattress(R.x1 - 0.62, R.z1 - 1.05, y, Math.PI, room);
  } else {
    b.bed(R.x0 + 1.22, rcz(R), y, Math.PI / 2, room, !!opts.double, !!opts.kids);
    if (opts.extraBed) b.mattress(rcx(R) + 0.6, R.z1 - 0.62, y, -Math.PI / 2, room);
  }
  b.rug(rcx(R), rcz(R) + 0.3, y, Math.min(w - 1.2, 2.6), Math.min(d - 1.4, 1.9), b.pal.rug + 2);
  if (w > 2.9) b.wardrobe(R.x1 - 0.42, rcz(R) - 0.2, y, -Math.PI / 2, Math.min(1.7, d - 1.2));
  if (opts.desk && w > 3.2) b.desk(R.x0 + 0.85, R.z1 - 0.5, y, Math.PI, room);
  else if (!opts.kids && w > 3.4) b.dresser(R.x0 + 0.85, R.z1 - 0.4, y, Math.PI, room);
  // bedside stool with phone charging, glass of water
  const g = b.sub(R.x0 + 0.35, R.z0 + 0.4, y, 0);
  b.box(g, 0.42, 0.46, 0.36, mMat(b.pal.wood, 0.65), 0, 0.23, 0);
  b.box(g, 0.08, 0.02, 0.16, mMat(0x14161a, 0.4), 0.05, 0.48, 0.02, 0.4);
  b.cyl(g, 0.04, 0.035, 0.11, mMat(0xbfe0f2, 0.15), -0.1, 0.52, -0.05, 8);
  if (opts.kids) {
    b.poster(rcx(R) + w * 0.22, R.z0 + 0.14, y, 0, Math.floor(b.r() * 2), 0.7); // football poster
    // school bags by the door
    for (let i = 0; i < 2; i++) {
      const bag = b.box(b.group, 0.34, 0.44, 0.2, mMat(pickR(b.r, [0xc2202e, 0x2e6fc2, 0x5b2d8e]), 0.9),
        R.x1 - 0.4 - i * 0.42, y + 0.22, R.z1 - 0.32, b.r() * 0.5);
      void bag;
    }
  } else if (b.r() < 0.8) {
    b.photo(rcx(R), R.z0 + 0.14, y, 0, Math.floor(b.r() * 100), 0.66);
  }
  b.anchor("stand", rcx(R), rcz(R), y, b.r() * 6.28, room);
  b.lamp(rcx(R), rcz(R), y, 0xffd2a0, 9);
  if (b.r() < 0.65) b.ceilingFan(rcx(R), rcz(R) - 0.4, y, 5.5);
}

function furnishKitchen(b: B, R: Rect, y: number, room: string, dining = true) {
  const w = rw(R), d = rd(R);
  const len = Math.min(w - 0.6, 4.6);
  kitchenRun(b, rcx(R) - (w - len) * 0.18, R.z0 + 0.45, y, 0, room, len);
  fridge(b, R.x1 - 0.55, R.z0 + 0.52, y, 0);
  // gas cylinder, water jerry cans, charcoal stove backup
  const g = b.sub(R.x0 + 0.42, R.z0 + 0.5, y, 0);
  b.cyl(g, 0.17, 0.17, 0.52, mMat(0x2e6fc2, 0.5, 0.3), 0, 0.26, 0, 14);
  b.cyl(g, 0.06, 0.06, 0.1, mMat(0x8a949c, 0.4, 0.7), 0, 0.57, 0, 8);
  for (let i = 0; i < 3; i++) {
    const can = b.box(b.group, 0.3, 0.42, 0.2, mMat(pickR(b.r, [0xe8b13a, 0x1d6fb8, 0xf0ece2]), 0.65),
      R.x0 + 0.35 + i * 0.36, y + 0.21, R.z1 - 0.3, (b.r() - 0.5) * 0.3);
    void can;
  }
  // dish rack / kabati with plates
  const rack = b.sub(R.x1 - 0.3, rcz(R) + 0.4, y, -Math.PI / 2);
  for (let sh = 0; sh < 3; sh++) {
    b.box(rack, 1.0, 0.04, 0.34, mMat(b.pal.wood, 0.7), 0, 0.35 + sh * 0.42, 0);
    for (let i = 0; i < 6; i++) {
      const plate = b.cyl(rack, 0.13, 0.13, 0.02, mMat(i % 2 ? 0xf2f4f6 : 0xbfe0ea, 0.35),
        -0.4 + i * 0.16, 0.5 + sh * 0.42, 0, 14);
      plate.rotation.x = Math.PI / 2 - 0.18;
    }
  }
  for (const s of [-0.48, 0.48]) b.box(rack, 0.05, 1.35, 0.34, mMat(b.pal.wood, 0.7), s, 0.68, 0);
  b.col(R.x1 - 0.3, rcz(R) + 0.4, 0.2, 0.55, y);
  if (dining && d > 3.4) {
    b.diningSet(rcx(R) - 0.2, R.z1 - 1.35, y, 0, room, b.r() < 0.5 ? 6 : 4);
  } else {
    b.anchor("stand", rcx(R), rcz(R) + 0.6, y, 0, room);
  }
  b.lamp(rcx(R), rcz(R), y, 0xffe4c0, 11);
  // calendar from the bank, obviously
  const cal = cached("calendar", () => canvasTex(160, 220, (c, cw, ch) => {
    c.fillStyle = "#fdfaf0"; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#14532d"; c.fillRect(0, 0, cw, 52);
    c.fillStyle = "#f5d76e"; c.font = "900 19px Archivo, Arial"; c.textAlign = "center";
    c.fillText("BENKI YA BONGO", cw / 2, 24);
    c.fillStyle = "#fff"; c.font = "800 15px Archivo, Arial"; c.fillText("DESEMBA 2026", cw / 2, 44);
    c.fillStyle = "#2c3238"; c.font = "800 13px Archivo, Arial";
    for (let i = 0; i < 31; i++) {
      const x = 16 + (i % 7) * 21, yy = 76 + Math.floor(i / 7) * 26;
      if (i % 7 === 6) c.fillStyle = "#c2202e"; else c.fillStyle = "#2c3238";
      c.fillText(String(i + 1), x, yy);
    }
    c.strokeStyle = "#c2202e"; c.lineWidth = 2.5;
    c.beginPath(); c.arc(16 + 5 * 21, 76 + 2 * 26 - 4, 11, 0, 7); c.stroke();
  }));
  const calM = b.plane(b.group, 0.42, 0.58, texMat(cal, 0.9), R.x0 + 0.14, y + 1.75, rcz(R));
  calM.rotation.y = Math.PI / 2;
}

// ======================================================================
// HOUSES — every single one, each with its own family
// ======================================================================
function houseLayout(b: B, rec: BuildingRec, family: { surname: string; members: Member[] }, tvOn: boolean) {
  const r = b.r;
  const twoStorey = rec.h >= 8.5 && rec.w >= 11 && r() < 0.62;
  const W = clamp(rec.w, 9.5, 16), D = clamp(rec.d, 9, 13.5);
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  const wallH = twoStorey ? 3.0 : 2.85;
  const doorX = (r() < 0.5 ? -1 : 1) * W * ri(r, 0.12, 0.3);
  const kids = family.members.filter((m) => m.child).length;
  const adults = family.members.length - kids;

  // exterior shell (ground floor)
  b.wall(x0, z1, x1, z1, 0, wallH, b.pal.wall, [{ at: doorX - x0, w: 1.15, door: true, open: 0.12 }], 0.24);
  b.wall(x1, z0, x0, z0, 0, wallH, b.pal.wall, twoStorey ? [] : [{ at: W * 0.5, w: 1.0, door: true }], 0.24);
  b.wall(x0, z0, x0, z1, 0, wallH, b.pal.wall, [], 0.24);
  b.wall(x1, z1, x1, z0, 0, wallH, b.pal.wall, [], 0.24);
  // front windows either side of the door
  for (const wx of [x0 + W * 0.2, x0 + W * 0.8]) {
    if (Math.abs(wx - doorX) < 1.6) continue;
    b.window(wx, z1 - 0.16, 0, Math.PI, 1.6, 1.45);
  }
  // porch slab + karibu mat just inside
  const mat = b.plane(b.group, 1.3, 0.8,
    texMat(cached("karibumat", () => canvasTex(256, 160, (c, cw, ch) => {
      c.fillStyle = "#7a3a2e"; c.fillRect(0, 0, cw, ch);
      c.strokeStyle = "#e8c25e"; c.lineWidth = 6; c.strokeRect(10, 10, cw - 20, ch - 20);
      c.fillStyle = "#f5d76e"; c.font = "900 52px Archivo, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("KARIBU", cw / 2, ch / 2);
    })), 1), doorX, 0.055, z1 - 0.75);
  mat.rotation.x = -Math.PI / 2;
  // shoes by the door — you know a family lives here
  for (let i = 0; i < 3 + Math.floor(r() * 4); i++) {
    const sx = doorX + 1.0 + i * 0.34, sz = z1 - 0.42 + (r() - 0.5) * 0.2;
    if (sx > x1 - 0.4) break;
    for (const o of [-0.08, 0.08])
      b.box(b.group, 0.11, 0.07, 0.29, mMat(pickR(r, [0x23272e, 0xc2202e, 0xf4f4f2, 0x38b6d8, 0x6b4a2f]), 0.8),
        sx + o, 0.06, sz, (r() - 0.5) * 0.4);
  }

  if (!twoStorey) {
    const livD = clamp(D * ri(r, 0.38, 0.46), 3.6, 5.2);
    const zL = z1 - livD;
    const corrW = 1.5;
    const corrX = clamp(doorX * 0.55 + (r() - 0.5) * 1.6, x0 + 3.4, x1 - 3.4);
    const lx1 = corrX - corrW / 2, rx0 = corrX + corrW / 2;
    const backD = zL - z0;
    // left: kitchen (front) + bedroom (back); right: bedroom, bathroom, bedroom/study
    const kitD = clamp(backD * 0.52, 2.8, 4.4);
    const zK = zL - kitD;
    const bedRD = clamp(backD * 0.42, 2.6, 3.6);
    const zB1 = zL - bedRD;
    const bathD = 2.2;
    const zBath = zB1 - bathD;
    const hasThird = zBath - z0 > 2.2;

    b.floor("Sebule · Living room", "living", 0, (zL + z1) / 2, W, livD, 0, b.pal.floor);
    b.floor("Korido · Corridor", "corridor", corrX, (z0 + zL) / 2, corrW, backD, 0, b.pal.floor);
    b.floor("Jiko · Kitchen", "kitchen", (x0 + lx1) / 2, (zK + zL) / 2, lx1 - x0, kitD, 0, "tiles-cream");
    b.floor("Chumba cha kulala · Bedroom", "bedroom", (x0 + lx1) / 2, (z0 + zK) / 2, lx1 - x0, zK - z0, 0, b.pal.floor);
    b.floor("Chumba kikuu · Main bedroom", "bedroom", (rx0 + x1) / 2, (zB1 + zL) / 2, x1 - rx0, bedRD, 0, b.pal.floor);
    b.floor("Bafu · Bathroom", "bathroom", (rx0 + x1) / 2, (zBath + zB1) / 2, x1 - rx0, bathD, 0, "tiles-blue");
    if (hasThird) b.floor(kids > 1 ? "Chumba cha watoto · Kids' room" : "Chumba cha wageni · Guest room",
      "bedroom", (rx0 + x1) / 2, (z0 + zBath) / 2, x1 - rx0, zBath - z0, 0, b.pal.floor);

    // partitions
    b.wall(x0, zL, x1, zL, 0, wallH, b.pal.wall, [
      { at: corrX - x0, w: 1.5 },                                   // open arch to corridor
      ...(r() < 0.55 ? [{ at: (x0 + lx1) / 2 - x0 + 1.2, w: 1.3 }] : []), // kitchen hatch arch
    ]);
    b.wall(lx1, zL, lx1, z0, 0, wallH, b.pal.wall2, [
      { at: zL - (zK + zL) / 2 + 0.6, w: 1.0, door: true, open: 0.7 },
      { at: zL - (z0 + zK) / 2, w: 0.98, door: true, open: r() * 0.4 },
    ]);
    b.wall(rx0, z0, rx0, zL, 0, wallH, b.pal.wall2, [
      { at: (zB1 + zL) / 2 - z0, w: 0.98, door: true, open: r() * 0.35 },
      { at: (zBath + zB1) / 2 - z0, w: 0.92, door: true, open: 0.15 },
      ...(hasThird ? [{ at: (z0 + zBath) / 2 - z0, w: 0.98, door: true, open: r() * 0.6 }] : []),
    ]);
    b.wall(x0, zK, lx1, zK, 0, wallH, b.pal.wall2);
    b.wall(rx0, zB1, x1, zB1, 0, wallH, b.pal.wall2);
    if (hasThird) b.wall(rx0, zBath, x1, zBath, 0, wallH, b.pal.wall2);

    // windows in every room
    b.window(x0 + 0.16, (zK + zL) / 2, 0, Math.PI / 2, 1.3, 1.2);
    b.window((x0 + lx1) / 2, z0 + 0.16, 0, 0, 1.4, 1.3);
    b.window(x1 - 0.16, (zB1 + zL) / 2, 0, -Math.PI / 2, 1.4, 1.3);
    b.window(x1 - 0.16, (zBath + zB1) / 2, 0, -Math.PI / 2, 0.8, 0.7, false);
    if (hasThird) b.window((rx0 + x1) / 2, z0 + 0.16, 0, 0, 1.3, 1.25);
    b.window(x0 + 0.16, (zL + z1) / 2, 0, Math.PI / 2, 1.5, 1.4);

    furnishLiving(b, { x0, z0: zL, x1, z1 }, 0, "living", r() < 0.5 ? "w" : "e", tvOn);
    furnishKitchen(b, { x0, z0: zK, x1: lx1, z1: zL }, 0, "kitchen", kitD > 3.3);
    if (kitD <= 3.3) { // dining in the living room corner instead
      b.diningSet(x1 - 1.5, zL + 1.25, 0, 0, "living", 4);
    }
    furnishBedroom(b, { x0: rx0, z0: zB1, x1, z1: zL }, 0, "bedroom-main", { double: adults > 1 });
    furnishBedroom(b, { x0, z0, x1: lx1, z1: zK }, 0, "bedroom-2",
      { kids: kids > 0, double: false, desk: kids > 0, extraBed: kids > 1 || adults > 2 });
    if (hasThird) furnishBedroom(b, { x0: rx0, z0, x1, z1: zBath }, 0, "bedroom-3",
      { kids: kids > 2, double: kids <= 2, desk: r() < 0.6, extraBed: kids > 2 });
    bathroomSet(b, (rx0 + x1) / 2, zBath + 0.95, 0, 0, "bathroom");
    b.lamp(corrX, (z0 + zL) / 2, 0, 0xffd9a0, 8);
    // corridor family photos
    b.photo(lx1 + 0.14, zL - 1.2, 0, Math.PI / 2, Math.floor(r() * 100), 0.6);
    b.photo(rx0 - 0.14, zL - 2.6, 0, -Math.PI / 2, Math.floor(r() * 100), 0.55);
    return { W, D, doorX, z1, twoStorey: false };
  }

  // ---- two-storey house with real stairs and a balcony ----
  const zB = z0 + 3.1;                 // back strip: stairs, bathroom, store
  const splitX = clamp((r() - 0.5) * 2.4, x0 + 5, x1 - 5);
  b.floor("Sebule · Living room", "living", (x0 + splitX) / 2, (zB + z1) / 2, splitX - x0, z1 - zB, 0, b.pal.floor);
  b.floor("Jiko na chakula · Kitchen & dining", "kitchen", (splitX + x1) / 2, (zB + z1) / 2, x1 - splitX, z1 - zB, 0, "tiles-cream");
  b.floor("Korido · Hall", "corridor", 0, (z0 + zB) / 2, W, zB - z0, 0, b.pal.floor);
  b.wall(x0, zB, x1, zB, 0, wallH, b.pal.wall, [
    { at: (x0 + splitX) / 2 + 1.4 - x0, w: 1.4 },
    { at: (splitX + x1) / 2 - x0, w: 1.05, door: true, open: 0.6 },
  ]);
  b.wall(splitX, zB, splitX, z1, 0, wallH, b.pal.wall, [{ at: (z1 - zB) * 0.42, w: 1.9 }]);
  // bathroom under the stairs end + store
  const bathX0 = x1 - 3.0;
  b.floor("Bafu · Bathroom", "bathroom", (bathX0 + x1) / 2, (z0 + zB) / 2, x1 - bathX0, zB - z0, 0, "tiles-blue");
  b.wall(bathX0, z0, bathX0, zB, 0, wallH, b.pal.wall2, [{ at: (zB - z0) / 2, w: 0.92, door: true, open: 0.1 }]);
  bathroomSet(b, (bathX0 + x1) / 2, z0 + 0.95, 0, 0, "bathroom");
  // stairs along the back wall, rising west → east
  const stairRun = 4.6, rise = 3.0;
  const stairX = x0 + 0.7 + stairRun / 2;
  staircase(b, stairX, z0 + 0.85, Math.PI / 2, rise, stairRun, 1.15);
  // store cupboard + bicycle in the hall (very Dar)
  b.wardrobe(x0 + 0.5, zB - 0.45, 0, Math.PI, 1.2);
  {
    const g = b.sub(bathX0 - 1.3, zB - 0.5, 0, 0.12);
    const frame = mMat(0x2e6fc2, 0.4, 0.5);
    for (const wx of [-0.52, 0.52]) {
      const wheel = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.34, 0.025, 8, 22)), mMat(0x1c1e22, 0.8));
      wheel.position.set(wx, 0.34, 0); g.add(wheel);
      for (let i = 0; i < 6; i++) {
        const spoke = b.cyl(g, 0.006, 0.006, 0.66, mMat(0xc9d2d8, 0.4, 0.8), wx, 0.34, 0, 4);
        spoke.rotation.z = i * Math.PI / 6;
      }
    }
    const tube = (x: number, y: number, len: number, rz: number) => {
      const t = b.cyl(g, 0.022, 0.022, len, frame, x, y, 0, 6); t.rotation.z = rz; return t;
    };
    tube(0, 0.72, 0.95, Math.PI / 2 - 0.08);
    tube(-0.3, 0.55, 0.7, 0.6); tube(0.28, 0.55, 0.72, -0.55); tube(-0.44, 0.62, 0.55, 0.25);
    b.box(g, 0.26, 0.07, 0.16, mMat(0x2c241c, 0.8), -0.42, 0.92, 0);
    const bars = b.cyl(g, 0.018, 0.018, 0.5, mMat(0xc9d2d8, 0.3, 0.85), 0.5, 0.98, 0, 6);
    bars.rotation.x = Math.PI / 2;
  }
  b.window(x0 + 0.16, (zB + z1) / 2, 0, Math.PI / 2, 1.6, 1.45);
  b.window(x1 - 0.16, (zB + z1) / 2 - 1, 0, -Math.PI / 2, 1.4, 1.3);
  furnishLiving(b, { x0, z0: zB, x1: splitX, z1 }, 0, "living", "w", tvOn);
  {
    const KR: Rect = { x0: splitX, z0: zB, x1, z1 };
    kitchenRun(b, rcx(KR), zB + 0.45, 0, 0, "kitchen", Math.min(rw(KR) - 0.6, 4.8), true);
    fridge(b, x1 - 0.55, zB + 0.52, 0, 0);
    b.diningSet(rcx(KR), z1 - 1.7, 0, 0, "kitchen", 6);
    b.lamp(rcx(KR), rcz(KR), 0, 0xffe4c0, 12);
    b.ceilingFan(rcx(KR), z1 - 1.7, 0, 6);
  }
  b.lamp(0, (z0 + zB) / 2 + 0.6, 0, 0xffd9a0, 8);

  // ---- upper floor (hidden while you're downstairs) ----
  const upper = new THREE.Group(); upper.userData.bcScope = true;
  b.root.add(upper);
  const groundGroup = b.group;
  b.group = upper;
  const Y = rise;
  const uH = 2.75;
  b.wall(x0, z1, x1, z1, Y, uH, b.pal.wall, [{ at: W * 0.72, w: 1.1, door: true, open: 0.5 }], 0.24);
  b.wall(x1, z0, x0, z0, Y, uH, b.pal.wall, [], 0.24);
  b.wall(x0, z0, x0, z1, Y, uH, b.pal.wall, [], 0.24);
  b.wall(x1, z1, x1, z0, Y, uH, b.pal.wall, [], 0.24);
  const landZ = z0 + 2.6;
  // landing covers the back strip except the stairwell hole
  b.floor("Ghorofani · Landing", "corridor", (stairX + stairRun / 2 + x1) / 2, (z0 + landZ) / 2,
    x1 - (stairX + stairRun / 2) + 0.4, landZ - z0, Y, b.pal.floor);
  b.floor("Ghorofani · Landing", "corridor", (x0 + x1) / 2, z0 + 2.15, W, 0.95, Y, b.pal.floor);
  balconyRail(b, x0 + 0.3, z0 + 1.62, stairX + stairRun / 2 - 0.2, z0 + 1.62, Y);
  const bedSplit = clamp((r() - 0.5) * 2, x0 + 4.4, x1 - 4.4);
  const bath2X = x1 - 2.9;
  b.floor("Chumba kikuu · Main bedroom", "bedroom", (x0 + bedSplit) / 2, (landZ + z1) / 2, bedSplit - x0, z1 - landZ, Y, b.pal.floor);
  b.floor(kids > 0 ? "Chumba cha watoto · Kids' room" : "Chumba cha wageni · Guest room", "bedroom",
    (bedSplit + bath2X) / 2, (landZ + z1) / 2, bath2X - bedSplit, z1 - landZ, Y, b.pal.floor);
  b.floor("Bafu la juu · Upstairs bathroom", "bathroom", (bath2X + x1) / 2, (landZ + z1) / 2, x1 - bath2X, z1 - landZ, Y, "tiles-blue");
  b.wall(x0, landZ, x1, landZ, Y, uH, b.pal.wall2, [
    { at: (x0 + bedSplit) / 2 - x0, w: 0.98, door: true, open: r() * 0.4 },
    { at: (bedSplit + bath2X) / 2 - x0, w: 0.98, door: true, open: 0.5 },
    { at: (bath2X + x1) / 2 - x0, w: 0.92, door: true, open: 0.1 },
  ]);
  b.wall(bedSplit, landZ, bedSplit, z1, Y, uH, b.pal.wall2);
  b.wall(bath2X, landZ, bath2X, z1, Y, uH, b.pal.wall2);
  b.window(x0 + W * 0.22, z1 - 0.16, Y, Math.PI, 1.6, 1.4);
  b.window(x0 + 0.16, (landZ + z1) / 2, Y, Math.PI / 2, 1.4, 1.3);
  b.window(x1 - 0.16, (landZ + z1) / 2, Y, -Math.PI / 2, 0.9, 0.8, false);
  b.window((x0 + x1) / 2, z0 + 0.16, Y, 0, 1.3, 1.2);
  furnishBedroom(b, { x0, z0: landZ, x1: bedSplit, z1 }, Y, "bedroom-main", { double: adults > 1, desk: r() < 0.4 });
  furnishBedroom(b, { x0: bedSplit, z0: landZ, x1: bath2X, z1 }, Y, "bedroom-2",
    { kids: kids > 0, double: kids === 0, desk: true, extraBed: kids > 1 || adults > 2 });
  bathroomSet(b, (bath2X + x1) / 2, landZ + 0.95, Y, 0, "bathroom-2");
  // balcony off the kids'/guest room front — chairs, plants, washing line
  const balX = x0 + W * 0.72;
  b.floor("Roshani · Balcony", "balcony", balX, z1 + 0.95, 3.6, 1.9, Y, "terrazzo");
  balconyRail(b, balX - 1.8, z1 + 1.9, balX + 1.8, z1 + 1.9, Y);
  balconyRail(b, balX - 1.8, z1, balX - 1.8, z1 + 1.9, Y);
  balconyRail(b, balX + 1.8, z1, balX + 1.8, z1 + 1.9, Y);
  b.chairAt(b.group, balX - 0.9, z1 + 1.15, 0.3, true).position.y = Y;
  b.chairAt(b.group, balX + 0.1, z1 + 1.25, -0.2, true).position.y = Y;
  b.anchor("balcony", balX - 0.9, z1 + 1.15, Y, 0.3, "balcony", 0.47);
  b.anchor("balcony", balX + 0.1, z1 + 1.25, Y, -0.2, "balcony", 0.47);
  b.plant(balX + 1.35, z1 + 0.5, Y, 0.95);
  b.plant(balX - 1.45, z1 + 0.45, Y, 0.8);
  { // washing line with kanga drying in the coastal breeze
    const line = b.cyl(b.group, 0.008, 0.008, 3.2, mMat(0x8a949c, 0.6), balX, Y + 2.15, z1 + 1.55, 4);
    line.rotation.z = Math.PI / 2;
    for (let i = 0; i < 4; i++) {
      const clothGeo = b.geo(new THREE.PlaneGeometry(0.68, 0.85, 8, 6));
      const cloth = dyn(new THREE.Mesh(clothGeo, stdMat({
        map: kangaTex(Math.floor(r() * 8)), roughness: 1, side: THREE.DoubleSide,
      })));
      cloth.position.set(balX - 1.25 + i * 0.82, Y + 1.72, z1 + 1.55);
      b.group.add(cloth);
      const base = (clothGeo.attributes.position as THREE.BufferAttribute).array.slice();
      b.updaters.push((_dt, t) => {
        const pos = clothGeo.attributes.position as THREE.BufferAttribute;
        for (let k = 0; k < pos.count; k++) {
          const bx = base[k * 3] as number, by = base[k * 3 + 1] as number;
          const hang = (0.425 - by) / 0.85;
          pos.setZ(k, Math.sin(t * 2.6 + bx * 6 + i * 2) * 0.13 * hang + Math.sin(t * 1.3 + i) * 0.08 * hang);
        }
        pos.needsUpdate = true;
      });
    }
  }
  b.lamp(0, (z0 + landZ) / 2 + 0.4, Y, 0xffd9a0, 8);
  b.group = groundGroup;
  b.updaters.push((_dt, _t, _px, _pz, py) => { upper.visible = py > 1.35; });
  upper.visible = false;
  return { W, D, doorX, z1, twoStorey: true };
}

// ======================================================================
// TOWERS — apartment blocks, hotels, Posta offices
// Real stairs you can climb, a working elevator you stand inside, and a
// different floor of homes / rooms / offices behind every landing door.
// Only the floor you're on exists as geometry, so a 14-storey tower costs
// the phone no more than a single house.
// ======================================================================
export interface TowerInfo {
  floors: number; floor: number; kind: string; name: string;
  lift: { x: number; z: number; rot: number; doors: THREE.Group; carY: number; indicator: (n: number) => void };
  stairTop: { x: number; z: number } | null; stairBot: { x: number; z: number } | null;
  rooftop: boolean;
}

function liftShaft(b: B, x: number, z: number, rot: number, floor: number, floors: number, label: string) {
  const g = b.sub(x, z, 0, rot);
  const steel = mMat(0x9aa4ac, 0.32, 0.85);
  const dark = mMat(0x232a33, 0.5, 0.4);
  // shaft shell: sides and back, open at the front where the doors are
  b.box(g, 0.14, 3.0, 1.9, dark, -1.02, 1.5, -0.55);
  b.box(g, 0.14, 3.0, 1.9, dark, 1.02, 1.5, -0.55);
  b.box(g, 2.18, 3.0, 0.14, dark, 0, 1.5, -1.5);
  b.box(g, 2.18, 0.55, 0.16, steel, 0, 2.78, 0.42);          // header above doors
  for (const s of [-1, 1]) b.box(g, 0.3, 3.0, 0.16, steel, s * 0.94, 1.5, 0.42);
  // the car itself: floor, walls, mirror, handrail, ceiling light, panel
  const car = dyn(new THREE.Group()); g.add(car);
  const carFloor = b.plane(car, 1.9, 1.85, mMat(0x3a3f44, 0.6), 0, 0.04, -0.55);
  carFloor.rotation.x = -Math.PI / 2;
  const panelTex = cached("liftwall", () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = "#b9c2c8"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      const grad = c.createLinearGradient(i * 52, 0, i * 52 + 52, 0);
      grad.addColorStop(0, "#9aa4ac"); grad.addColorStop(0.5, "#d4dbe0"); grad.addColorStop(1, "#8a949c");
      c.fillStyle = grad; c.fillRect(i * 52 + 2, 0, 48, h);
    }
    c.fillStyle = "rgba(40,48,56,0.85)"; c.fillRect(0, h - 26, w, 26);
  }));
  const wallM = texMat(panelTex, 0.35);
  const back = b.plane(car, 1.9, 2.5, wallM, 0, 1.25, -1.42);
  void back;
  for (const s of [-1, 1]) {
    const side = b.plane(car, 1.85, 2.5, wallM, s * 0.94, 1.25, -0.55);
    side.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
  const mirror = b.plane(car, 1.1, 1.3,
    stdMat({ color: 0xc8dde8, roughness: 0.05, metalness: 0.92 }), 0, 1.55, -1.4);
  void mirror;
  b.box(car, 1.9, 0.08, 1.9, mMat(0xe8ecee, 0.5), 0, 2.54, -0.55);
  const lightPanel = b.box(car, 1.1, 0.04, 0.7,
    stdMat({ color: 0xffffff, emissive: 0xfff2d8, emissiveIntensity: 1.8 }), 0, 2.49, -0.55, 0, false);
  void lightPanel;
  { const wp = B.tx(x, z, rot, 0, -0.4); b.lamps.push({ x: wp.x, y: 2.3, z: wp.z, color: 0xfff0d8, power: 8 }); }
  for (const s of [-1, 1]) {
    const rail = b.cyl(car, 0.025, 0.025, 1.6, steel, s * 0.86, 0.95, -0.55, 8);
    rail.rotation.x = Math.PI / 2;
  }
  // button panel with a button per floor
  const panel = b.box(car, 0.26, 1.15, 0.05, dark, 0.88, 1.25, 0.12);
  panel.rotation.y = -Math.PI / 2;
  const btnTex = canvasTex(96, 420, (c, w, h) => {
    c.fillStyle = "#1c222a"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#f5d76e"; c.font = "900 17px Archivo, Arial"; c.textAlign = "center";
    c.fillText("LIFTI", w / 2, 24);
    const n = Math.min(floors, 14);
    for (let i = 0; i < n; i++) {
      const y = 52 + i * ((h - 70) / Math.max(1, n - 1 || 1));
      const fl = floors - i;
      c.fillStyle = fl === floor ? "#3ddc8e" : "#39434e";
      c.beginPath(); c.arc(w / 2, y, 15, 0, 7); c.fill();
      c.strokeStyle = "#c9d2d8"; c.lineWidth = 2; c.stroke();
      c.fillStyle = fl === floor ? "#06281a" : "#e6edf2";
      c.font = "900 16px Archivo, Arial";
      c.fillText(fl === 0 ? "G" : String(fl), w / 2, y + 6);
    }
  });
  const btns = b.plane(car, 0.24, 1.05, basicMat({ map: btnTex }), 0.845, 1.25, 0.12);
  btns.rotation.y = -Math.PI / 2;
  // sliding doors
  const doors = dyn(new THREE.Group()); g.add(doors);
  const doorM = stdMat({ color: 0xb9c2c8, roughness: 0.28, metalness: 0.85 });
  const makeLiftDoor = (sx: number) => {
    const d = new THREE.Group();
    d.position.set(sx * 0.4, 1.21, 0.42); doors.add(d);
    b.box(d, 0.8, 2.42, 0.07, doorM, 0, 0, 0);
    b.box(d, 0.06, 2.42, 0.02, mMat(0x14532d, 0.5), -sx * 0.34, 0, 0.045, 0, false);
    return d;
  };
  const dl = makeLiftDoor(-1);
  const dr2 = makeLiftDoor(1);
  // floor indicator above the doors, redrawn as the car moves
  const indCv = document.createElement("canvas"); indCv.width = 256; indCv.height = 72;
  const indC = indCv.getContext("2d");
  const indTex = new THREE.CanvasTexture(indCv);
  indTex.colorSpace = THREE.SRGBColorSpace;
  const indicator = (n: number, arrow = "") => {
    if (!indC) return;
    indC.fillStyle = "#0c1014"; indC.fillRect(0, 0, 256, 72);
    indC.fillStyle = "#ff5040"; indC.font = "900 46px Archivo, Arial"; indC.textAlign = "center"; indC.textBaseline = "middle";
    indC.fillText(`${arrow} ${n === 0 ? "G" : n}`, 128, 38);
    indC.fillStyle = "rgba(245,215,110,0.9)"; indC.font = "800 15px Archivo, Arial"; indC.textAlign = "left";
    indC.fillText(label.slice(0, 14), 10, 38);
    indTex.needsUpdate = true;
  };
  indicator(floor);
  const ind = b.plane(g, 1.05, 0.3, basicMat({ map: indTex }), 0, 2.78, 0.51);
  ind.receiveShadow = false;
  // call button plate beside the doors
  b.box(g, 0.16, 0.42, 0.05, dark, 1.28, 1.25, 0.42);
  const callM = stdMat({ color: 0x2ee66b, emissive: 0x2ee66b, emissiveIntensity: 0.7 });
  const callBtn = new THREE.Mesh(b.geo(new THREE.CircleGeometry(0.055, 14)), callM);
  callBtn.position.set(1.28, 1.36, 0.455); g.add(callBtn);
  const callBtn2 = new THREE.Mesh(b.geo(new THREE.CircleGeometry(0.055, 14)), mMat(0x39434e, 0.5));
  callBtn2.position.set(1.28, 1.16, 0.455); g.add(callBtn2);
  b.updaters.push((_dt, t) => { callM.emissiveIntensity = 0.7 + Math.sin(t * 3) * 0.5; });
  // colliders: shaft sides/back; the doorway is handled by the lift state
  b.colAt(x, z, rot, -1.02, -0.55, 0.09, 0.98, 0);
  b.colAt(x, z, rot, 1.02, -0.55, 0.09, 0.98, 0);
  b.colAt(x, z, rot, 0, -1.5, 1.1, 0.09, 0);
  b.colAt(x, z, rot, -0.94, 0.42, 0.17, 0.1, 0);
  b.colAt(x, z, rot, 0.94, 0.42, 0.17, 0.1, 0);
  const doorCollider: InCollider = { x: 0, z: 0, hw: 0, hd: 0, y0: -1, y1: 2.6, wall: true };
  {
    const p = B.tx(x, z, rot, 0, 0.42);
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    doorCollider.x = p.x; doorCollider.z = p.z;
    doorCollider.hw = 0.8 * c + 0.08 * s; doorCollider.hd = 0.8 * s + 0.08 * c;
  }
  b.colliders.push(doorCollider);
  return { group: g, car, dl, dr: dr2, indicator, doorCollider, x, z, rot };
}
export type LiftRig = ReturnType<typeof liftShaft>;

/** One apartment / hotel room / office inside a tower floor. */
function towerUnit(b: B, R: Rect, kind: string, room: string, tvOn: boolean, doorSide: "n" | "s") {
  const w = rw(R), d = rd(R);
  const flip = doorSide === "s" ? 1 : -1;
  void flip;
  if (kind === "office") {
    // open office: desk rows, meeting table, whiteboard, water cooler
    const rows = Math.max(1, Math.floor((d - 2.4) / 2.2));
    for (let i = 0; i < rows; i++) {
      const zz = R.z0 + 1.6 + i * 2.2;
      for (let k = 0; k < Math.max(2, Math.floor((w - 1.6) / 1.7)); k++) {
        const xx = R.x0 + 1.3 + k * 1.7;
        if (xx > R.x1 - 0.9) break;
        b.desk(xx, zz, 0, 0, room, true);
      }
    }
    const mt = b.sub(rcx(R), R.z1 - 1.1, 0, 0);
    b.box(mt, 2.4, 0.07, 1.1, mMat(0x4a3a2c, 0.5), 0, 0.76, 0);
    for (const sx of [-1.05, 1.05]) b.box(mt, 0.1, 0.74, 0.9, mMat(0x2c241c, 0.6), sx, 0.37, 0);
    for (let i = 0; i < 6; i++) {
      const sx = (i % 3 - 1) * 0.8, sz = i < 3 ? 0.85 : -0.85;
      b.chairAt(mt, sx, sz, sz > 0 ? Math.PI : 0);
      b.anchor("meeting", rcx(R) + sx, R.z1 - 1.1 + sz, 0, sz > 0 ? Math.PI : 0, room, 0.47);
    }
    b.col(rcx(R), R.z1 - 1.1, 1.25, 0.6, 0);
    const wb = cached("whiteboard", () => canvasTex(512, 300, (c, cw, ch) => {
      c.fillStyle = "#f6f9fa"; c.fillRect(0, 0, cw, ch);
      c.strokeStyle = "#8a949c"; c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10);
      c.fillStyle = "#123a7a"; c.font = "900 34px Archivo, Arial"; c.textAlign = "left";
      c.fillText("MPANGO WA WIKI", 28, 52);
      c.font = "700 24px Archivo, Arial"; c.fillStyle = "#2c3238";
      const lines = ["✓ Ripoti ya Kariakoo", "✓ Bajeti ya daladala", "○ Mkutano — Ijumaa 10:00", "○ Wateja wapya 40", "○ Chai na mandazi!"];
      lines.forEach((s, i) => c.fillText(s, 32, 102 + i * 38));
      c.strokeStyle = "#c2202e"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(330, 250); c.lineTo(370, 210); c.lineTo(400, 228); c.lineTo(470, 130); c.stroke();
      c.fillStyle = "#c2202e"; c.font = "900 22px Archivo, Arial"; c.fillText("MAUZO ↑", 380, 110);
    }));
    const wbm = b.plane(b.group, 2.2, 1.3, texMat(wb, 0.35), rcx(R), 1.8, R.z1 - 0.14);
    wbm.rotation.y = Math.PI;
    // water cooler + filing cabinets + plant
    const wc = b.sub(R.x0 + 0.5, R.z1 - 0.5, 0, 0);
    b.box(wc, 0.36, 0.95, 0.36, mMat(0xe8ecee, 0.5), 0, 0.48, 0);
    b.cyl(wc, 0.15, 0.17, 0.42, stdMat({ color: 0x6ab4d8, transparent: true, opacity: 0.7, roughness: 0.15 }), 0, 1.18, 0, 14);
    b.anchor("stand", R.x0 + 1.1, R.z1 - 0.7, 0, -Math.PI / 2, room);
    for (let i = 0; i < 3; i++) {
      const fc = b.sub(R.x1 - 0.35, R.z0 + 0.8 + i * 0.62, 0, -Math.PI / 2);
      b.box(fc, 0.55, 1.35, 0.5, mMat(0x8a949c, 0.45, 0.5), 0, 0.68, 0);
      for (let drw = 0; drw < 4; drw++) {
        b.box(fc, 0.47, 0.26, 0.03, mMat(0x9aa4ac, 0.45, 0.5), 0, 0.22 + drw * 0.32, 0.26, 0, false);
        b.box(fc, 0.18, 0.03, 0.03, mMat(0x3d454e, 0.5), 0, 0.22 + drw * 0.32, 0.29, 0, false);
      }
    }
    b.plant(R.x1 - 0.55, R.z1 - 0.55, 0, 1.2);
    b.lamp(rcx(R), rcz(R), 0, 0xeaf2ff, 12, false);
    return;
  }
  if (kind === "hotel") {
    // hotel room: big bed, TV, desk, ensuite, balcony door feel
    b.rug(rcx(R), rcz(R), 0, Math.min(w - 1.4, 3.6), Math.min(d - 1.6, 3), b.pal.rug + 1);
    b.bed(rcx(R) - w * 0.18, R.z0 + 1.35, 0, 0, room, true);
    b.tvUnit(rcx(R) - w * 0.18, R.z1 - 0.45, 0, Math.PI, tvOn, 1.3);
    b.desk(R.x1 - 0.85, R.z1 - 0.55, 0, Math.PI, room, b.r() < 0.6);
    b.wardrobe(R.x0 + 0.45, R.z1 - 1.1, 0, Math.PI / 2, 1.3);
    b.armchair(R.x1 - 0.9, rcz(R) - 0.4, 0, -Math.PI / 2 + 0.4, room);
    b.photo(rcx(R) - w * 0.18, R.z0 + 0.14, 0, 0, Math.floor(b.r() * 100), 0.9);
    // ensuite in the corner
    const eW = 2.2, eD = 2.3;
    const ex0 = R.x1 - eW, ez0 = R.z0;
    b.floor("Bafu · Ensuite", "bathroom", (ex0 + R.x1) / 2, ez0 + eD / 2, eW, eD, 0, "tiles-blue");
    b.wall(ex0, ez0, ex0, ez0 + eD, 0, 2.85, b.pal.wall2, [{ at: eD * 0.72, w: 0.9, door: true, open: 0.2 }]);
    b.wall(ex0, ez0 + eD, R.x1, ez0 + eD, 0, 2.85, b.pal.wall2);
    bathroomSet(b, (ex0 + R.x1) / 2, ez0 + 0.95, 0, 0, `${room}-bath`);
    // suitcase open on the rack, towels
    const sc = b.sub(R.x0 + 0.7, rcz(R) + 0.6, 0, 0.3);
    b.box(sc, 0.72, 0.16, 0.52, mMat(0x2c3a52, 0.8), 0, 0.5, 0);
    const lid = b.box(sc, 0.72, 0.1, 0.52, mMat(0x24304a, 0.8), 0, 0.72, -0.3);
    lid.rotation.x = -1.15;
    b.box(sc, 0.62, 0.1, 0.42, texMat(kangaTex(2), 1), 0, 0.6, 0);
    for (const sx of [-0.3, 0.3]) b.box(sc, 0.05, 0.44, 0.05, mMat(0x8a949c, 0.4, 0.7), sx, 0.22, 0.2);
    b.lamp(rcx(R), rcz(R), 0, 0xffd9a0, 10);
    b.anchor("stand", rcx(R) + 0.8, rcz(R), 0, 0, room);
    return;
  }
  // apartment unit: living + kitchenette, bedroom, bathroom
  const bedW = clamp(w * 0.42, 2.9, 4.2);
  const bx0 = R.x1 - bedW;
  const bathD = 2.2;
  b.floor("Chumba cha kulala", "bedroom", (bx0 + R.x1) / 2, (R.z0 + bathD + R.z1) / 2, bedW, d - bathD, 0, b.pal.floor);
  b.floor("Bafu", "bathroom", (bx0 + R.x1) / 2, R.z0 + bathD / 2, bedW, bathD, 0, "tiles-blue");
  b.wall(bx0, R.z0, bx0, R.z1, 0, 2.85, b.pal.wall2, [
    { at: d * 0.68, w: 0.98, door: true, open: b.r() * 0.5 },
    { at: bathD / 2, w: 0.9, door: true, open: 0.12 },
  ]);
  b.wall(bx0, R.z0 + bathD, R.x1, R.z0 + bathD, 0, 2.85, b.pal.wall2);
  furnishBedroom(b, { x0: bx0, z0: R.z0 + bathD, x1: R.x1, z1: R.z1 }, 0, `${room}-bed`,
    { double: b.r() < 0.7, kids: b.r() < 0.35, desk: b.r() < 0.5, extraBed: b.r() < 0.4 });
  bathroomSet(b, (bx0 + R.x1) / 2, R.z0 + 0.95, 0, 0, `${room}-bath`);
  const LR: Rect = { x0: R.x0, z0: R.z0, x1: bx0, z1: R.z1 };
  // kitchenette along the back, living in front of it
  kitchenRun(b, rcx(LR) - 0.3, R.z0 + 0.45, 0, 0, `${room}-kitchen`, Math.min(rw(LR) - 1.2, 3.4));
  fridge(b, bx0 - 0.55, R.z0 + 0.52, 0, 0);
  furnishLiving(b, { x0: R.x0, z0: R.z0 + 1.7, x1: bx0, z1: R.z1 }, 0, room, "w", tvOn);
  if (rw(LR) > 4.6) b.diningSet(bx0 - 1.15, R.z0 + 2.2, 0, 0, `${room}-kitchen`, 4);
}

export interface TowerBuild {
  doorX: number; z1: number; W: number; D: number;
  lift: LiftRig; floors: number; floor: number;
  stairUp: { x: number; z: number } | null; stairDown: { x: number; z: number } | null;
  units: { room: string; name: string; doorX: number; doorZ: number }[];
  rooftop: boolean;
}

function towerFloor(b: B, rec: BuildingRec, floor: number, floors: number, tvOn: boolean): TowerBuild {
  const r = b.r;
  const kind = rec.kind === "hotel" ? "hotel" : rec.shopType === "office" ? "office" : "apartment";
  const W = clamp(rec.w + 5, 15, 21), D = kind === "office" ? 13.5 : 14.5;
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  const H = 3.0;
  const isGround = floor === 0;
  const isRoof = floor > floors;
  const corrZ0 = -1.15, corrZ1 = 1.15;             // central corridor
  const liftX = x1 - 1.7;
  const stairX0 = x0 + 0.2, stairW = 3.4;          // stairwell at the west end
  const units: TowerBuild["units"] = [];

  if (isRoof) {
    // ---- rooftop: water tanks, washing lines, chairs, the whole city ----
    b.floor("Paa · Rooftop", "rooftop", 0, 0, W, D, 0, "concrete");
    const par = 1.05;
    b.wall(x0, z1, x1, z1, 0, par, "#cfc8b8", [], 0.24);
    b.wall(x1, z0, x0, z0, 0, par, "#cfc8b8", [], 0.24);
    b.wall(x0, z0, x0, z1, 0, par, "#cfc8b8", [], 0.24);
    b.wall(x1, z1, x1, z0, 0, par, "#cfc8b8", [], 0.24);
    // stair bulkhead + lift overrun
    b.box(b.group, stairW, 2.5, 3.4, mMat(0xd8d2c4, 0.95), stairX0 + stairW / 2, 1.25, 0);
    b.box(b.group, stairW + 0.3, 0.18, 3.7, mMat(0x8a857c, 0.95), stairX0 + stairW / 2, 2.6, 0);
    const bulkDoor = b.box(b.group, 0.08, 2.1, 1.05, mMat(0x3d5a6e, 0.6, 0.3), stairX0 + stairW + 0.02, 1.05, 0);
    void bulkDoor;
    b.col(stairX0 + stairW / 2 - 0.2, 0, stairW / 2 - 0.2, 1.7, 0, true);
    const lift = liftShaft(b, liftX, 0, -Math.PI / 2, floor, floors, rec.name);
    b.box(b.group, 2.6, 0.5, 2.6, mMat(0x8a857c, 0.95), liftX, 3.25, 0);
    for (let i = 0; i < 4; i++) { // black water tanks, very Dar
      const tx = x0 + 4.6 + i * 2.1, tz = z0 + 1.4;
      b.cyl(b.group, 0.85, 0.9, 1.7, mMat(0x1c1e20, 0.65), tx, 0.85, tz, 18);
      b.cyl(b.group, 0.3, 0.3, 0.14, mMat(0x2c2e30, 0.65), tx, 1.78, tz, 12);
      b.col(tx, tz, 0.9, 0.9, 0);
    }
    for (let i = 0; i < 3; i++) { // AC units humming
      const ax = x1 - 4.4 + i * 1.5;
      b.box(b.group, 1.1, 0.8, 0.5, mMat(0xd8d8d2, 0.6), ax, 0.42, z0 + 0.9);
      const fan = dyn(new THREE.Mesh(b.geo(new THREE.CircleGeometry(0.3, 18)), mMat(0x3d454e, 0.6)));
      fan.position.set(ax, 0.42, z0 + 1.16); b.group.add(fan);
      b.updaters.push((_dt, t) => { fan.rotation.z = t * 9; });
      b.col(ax, z0 + 0.9, 0.58, 0.28, 0);
    }
    // washing lines across the roof
    for (let li = 0; li < 3; li++) {
      const lz = -1.5 + li * 2.4;
      for (const px of [x0 + 4.4, x1 - 3.6]) b.cyl(b.group, 0.035, 0.045, 2.3, mMat(0x6a747c, 0.5, 0.6), px, 1.15, lz, 6);
      const line = b.cyl(b.group, 0.008, 0.008, W - 8, mMat(0x8a949c, 0.6), (x0 + 4.4 + x1 - 3.6) / 2, 2.26, lz, 4);
      line.rotation.z = Math.PI / 2;
      const n = 6 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) {
        const cw = 0.7 + r() * 0.5, ch = 0.8 + r() * 0.6;
        const geo = b.geo(new THREE.PlaneGeometry(cw, ch, 8, 6));
        const cloth = dyn(new THREE.Mesh(geo, stdMat({
          map: r() < 0.7 ? kangaTex(Math.floor(r() * 8)) : undefined,
          color: r() < 0.7 ? 0xffffff : pickR(r, [0xf2f4f6, 0x38b6d8, 0xe8b13a]),
          roughness: 1, side: THREE.DoubleSide,
        })));
        cloth.position.set(x0 + 5.2 + i * ((W - 9.6) / Math.max(1, n - 1)), 2.26 - ch / 2, lz);
        cloth.castShadow = (b.ctx.quality === "high" || b.ctx.quality === "ultra");
        b.group.add(cloth);
        const base = (geo.attributes.position as THREE.BufferAttribute).array.slice();
        const ph = r() * 9;
        b.updaters.push((_dt, t) => {
          const pos = geo.attributes.position as THREE.BufferAttribute;
          for (let k = 0; k < pos.count; k++) {
            const bx = base[k * 3] as number, by = base[k * 3 + 1] as number;
            const hang = (ch / 2 - by) / ch;
            pos.setZ(k, (Math.sin(t * 3.1 + bx * 5 + ph) * 0.16 + Math.sin(t * 1.4 + ph) * 0.12) * hang);
          }
          pos.needsUpdate = true;
        });
      }
    }
    // chairs, a table, potted plants, satellite dishes
    b.diningSet(x0 + 6.4, z1 - 2.2, 0, 0.2, "rooftop", 4, true);
    for (let i = 0; i < 4; i++) b.plant(x0 + 4 + i * 3.4 + r(), z1 - 0.7, 0, 1 + r() * 0.4);
    for (let i = 0; i < 3; i++) {
      const dx = x1 - 2.2 - i * 1.4, dz = z1 - 1.2;
      b.cyl(b.group, 0.03, 0.04, 1.1, mMat(0x6a747c, 0.5, 0.6), dx, 0.55, dz, 6);
      const dish = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, 0.7)),
        stdMat({ color: 0xd8dde2, roughness: 0.5, side: THREE.DoubleSide }));
      dish.position.set(dx, 1.25, dz); dish.rotation.x = 2.2; dish.rotation.y = r() * 2;
      b.group.add(dish);
    }
    b.anchor("balcony", x0 + 6.4, z1 - 3.4, 0, 0, "rooftop");
    b.anchor("stand", 0, z1 - 1.2, 0, 0, "rooftop");
    b.anchor("stand", x1 - 5, 2.5, 0, Math.PI, "rooftop");
    return {
      doorX: stairX0 + stairW + 0.8, z1: 0.8, W, D, lift, floors, floor,
      stairUp: null, stairDown: { x: stairX0 + stairW + 0.7, z: 0 }, units, rooftop: true,
    };
  }

  // ---- shell ----
  const doorX = isGround ? 1.2 : 0;
  b.wall(x0, z1, x1, z1, 0, H, b.pal.wall,
    isGround ? [{ at: doorX - x0, w: 2.4 }] : [], 0.26);
  b.wall(x1, z0, x0, z0, 0, H, b.pal.wall, [], 0.26);
  b.wall(x0, z0, x0, z1, 0, H, b.pal.wall, [], 0.26);
  b.wall(x1, z1, x1, z0, 0, H, b.pal.wall, [], 0.26);
  if (isGround) { // glass entrance doors that slide for you
    const g = b.sub(doorX, z1, 0, 0);
    b.box(g, 2.7, 0.5, 0.3, mMat(0x232a33, 0.5), 0, 2.75, 0);
    const glassM = stdMat({ color: 0x9fc8d8, transparent: true, opacity: 0.32, roughness: 0.06, side: THREE.DoubleSide });
    const makeGlass = (sx: number) => {
      const d = dyn(new THREE.Group()); d.position.set(sx * 0.6, 1.25, 0); g.add(d);
      b.box(d, 1.18, 2.5, 0.06, glassM, 0, 0, 0, 0, false);
      b.box(d, 1.18, 0.14, 0.09, mMat(0x8a949c, 0.35, 0.8), 0, -0.2, 0, 0, false);
      return d;
    };
    const dl = makeGlass(-1);
    const dr2 = makeGlass(1);
    let open = 0;
    b.updaters.push((dt, _t, px, pz) => {
      const near = Math.hypot(px - doorX, pz - z1) < 2.6;
      open = lerp(open, near ? 1 : 0, 1 - Math.exp(-dt * 6));
      dl.position.x = -0.6 - open * 1.05;
      dr2.position.x = 0.6 + open * 1.05;
    });
  }

  // ---- stairwell (west end): two flights with a half landing ----
  const sX0 = stairX0, sX1 = stairX0 + stairW;
  b.floor("Ngazi · Stairwell", "stairs", (sX0 + sX1) / 2, 0, stairW, 5.6, 0, "terrazzo");
  b.wall(sX1, -2.8, sX1, 2.8, 0, H, b.pal.wall2, [{ at: 2.8, w: 1.15, door: true, open: 0.25 }]);
  b.wall(sX0, -2.8, sX1, -2.8, 0, H, b.pal.wall2);
  b.wall(sX0, 2.8, sX1, 2.8, 0, H, b.pal.wall2);
  let stairUp: TowerBuild["stairUp"] = null;
  let stairDown: TowerBuild["stairDown"] = null;
  {
    // flight up: from the corridor level toward the back, ending at a
    // landing that carries you to the next floor
    const run = 4.6;
    if (floor < floors || floor === floors) {
      staircase(b, sX0 + 0.95, 0.2, Math.PI, 3.0, run, 1.3);
      stairUp = { x: sX0 + 0.95, z: 0.2 - run / 2 + 0.4 };
      // landing slab at the top
      b.box(b.group, 1.5, 0.18, 1.1, mMat(0xcfc8b8, 0.95), sX0 + 0.95, 2.95, -2.35);
      b.floors.push({ x: sX0 + 0.95, z: -2.35, hw: 0.75, hd: 0.55, y: 3.0 });
    }
    if (floor > 0) {
      // the flight you came up, dropping away on the other side
      const g = b.sub(sX1 - 0.95, 0.2, 0, 0);
      for (let i = 0; i < 7; i++) {
        b.box(g, 1.3, 0.09, 0.36, mMat(0xbfb6a2, 0.9), 0, -0.2 - i * 0.21, 1.9 - i * 0.34);
      }
      b.box(g, 1.5, 0.1, 2.6, mMat(0x2c3238, 0.95), 0, -1.9, 0.4, 0, false);
      balconyRail(b, sX1 - 1.62, -1.2, sX1 - 1.62, 2.2, 0);
      stairDown = { x: sX1 - 0.95, z: 2.35 };
    }
    // floor number painted big on the stairwell wall
    const numTex = canvasTex(200, 240, (c, cw, ch) => {
      c.fillStyle = "#14532d"; c.fillRect(0, 0, cw, ch);
      c.fillStyle = "#f5d76e"; c.font = "900 130px Archivo, Arial"; c.textAlign = "center";
      c.fillText(floor === 0 ? "G" : String(floor), cw / 2, 150);
      c.fillStyle = "#e6f4ec"; c.font = "800 24px Archivo, Arial";
      c.fillText(floor === 0 ? "CHINI" : "GHOROFA", cw / 2, 205);
    });
    const num = b.plane(b.group, 0.95, 1.15, texMat(numTex, 0.8), sX0 + 0.16, 1.8, 0.2);
    num.rotation.y = Math.PI / 2;
    b.window(sX0 + 0.16, -1.8, 0, Math.PI / 2, 1.0, 1.6, false);
    b.lamp((sX0 + sX1) / 2, 0, 0, 0xeaf2ff, 7);
  }

  // ---- elevator (east end of the corridor) ----
  const lift = liftShaft(b, liftX, 0, -Math.PI / 2, floor, floors, rec.name);

  // ---- corridor / lobby ----
  if (isGround) {
    b.floor(kind === "hotel" ? "Mapokezi · Hotel lobby" : kind === "office" ? "Mapokezi · Lobby" : "Ukumbi · Lobby",
      "lobby", (sX1 + x1) / 2, (corrZ0 + z1) / 2, x1 - sX1, z1 - corrZ0, 0, kind === "hotel" ? "wood" : "shop");
    b.floor("Korido · Corridor", "corridor", (sX1 + x1) / 2, 0, x1 - sX1, corrZ1 - corrZ0, 0, "shop");
  } else {
    b.floor(`Korido · Floor ${floor} corridor`, "corridor", (sX1 + x1) / 2, 0, x1 - sX1, corrZ1 - corrZ0, 0,
      kind === "hotel" ? "wood" : "terrazzo");
    // corridor runner carpet
    const runner = b.plane(b.group, x1 - sX1 - 2.4, 1.5, texMat(kangaTex(b.pal.rug + 4), 1), (sX1 + x1) / 2 - 0.4, 0.05, 0);
    runner.rotation.x = -Math.PI / 2;
  }
  for (let i = 0; i < 3; i++) b.lamp(sX1 + 2.4 + i * ((x1 - sX1 - 4) / 2), 0, 0, 0xfff0d8, 9, false);

  // ---- units on both sides of the corridor ----
  const unitX0 = sX1 + 0.1, unitX1 = liftX - 1.5;
  const perSide = kind === "office" ? 2 : kind === "hotel" ? 3 : 3;
  const unitW = (unitX1 - unitX0) / perSide;
  const sides: { z0: number; z1: number; doorZ: number; tag: string }[] = [
    { z0: z0, z1: corrZ0, doorZ: corrZ0, tag: "A" },
    ...(isGround ? [] : [{ z0: corrZ1, z1, doorZ: corrZ1, tag: "B" }]),
  ];
  for (const side of sides) {
    const gaps: { at: number; w: number; door?: boolean; open?: number }[] = [];
    for (let i = 0; i < perSide; i++) {
      const ux0 = unitX0 + i * unitW, ux1 = ux0 + unitW;
      const dX = ux0 + unitW * 0.24;
      gaps.push({ at: dX - x0, w: 1.05, door: true, open: r() < 0.3 ? 0.55 : 0.04 });
      const num = floor * 10 + i + 1 + (side.tag === "B" ? 5 : 0);
      const room = `${kind}-${side.tag}${i}`;
      const name = kind === "hotel" ? `Chumba ${100 + num}` : kind === "office"
        ? pickR(r, ["Bongo Logistics", "Simu Pesa HQ", "Kariakoo Trading", "Pwani Insurance", "Mlimani Legal", "Safari Freight", "Bongo Media", "Kilimanjaro Coffee Co."])
        : `Nyumba ${num} · Familia ya ${pickR(r, SURNAMES)}`;
      units.push({ room, name, doorX: dX, doorZ: side.doorZ });
      b.floor(name, kind, (ux0 + ux1) / 2, (side.z0 + side.z1) / 2, unitW, side.z1 - side.z0, 0,
        kind === "office" ? "shop" : b.pal.floor);
      if (i > 0) b.wall(ux0, side.z0, ux0, side.z1, 0, H, b.pal.wall2);
      // door number plate
      const plateTex = canvasTex(160, 90, (c, cw, ch) => {
        c.fillStyle = kind === "hotel" ? "#2c241c" : "#14532d"; c.fillRect(0, 0, cw, ch);
        c.strokeStyle = "#e8c25e"; c.lineWidth = 4; c.strokeRect(5, 5, cw - 10, ch - 10);
        c.fillStyle = "#f5d76e"; c.font = "900 44px Archivo, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(kind === "hotel" ? String(100 + num) : kind === "office" ? `OFISI ${num}` : String(num), cw / 2, ch / 2);
      });
      const plate = b.plane(b.group, 0.42, 0.24, texMat(plateTex, 0.5),
        dX + 0.85, 1.95, side.doorZ + (side.tag === "A" ? 0.14 : -0.14));
      if (side.tag === "B") plate.rotation.y = Math.PI;
      // windows on the outside wall
      const wz = side.tag === "A" ? z0 + 0.16 : z1 - 0.16;
      const wrot = side.tag === "A" ? 0 : Math.PI;
      b.window(ux0 + unitW * 0.3, wz, 0, wrot, 1.5, 1.5, kind !== "office");
      b.window(ux0 + unitW * 0.76, wz, 0, wrot, 1.5, 1.5, kind !== "office");
      towerUnit(b, { x0: ux0 + 0.1, z0: side.z0 + 0.1, x1: ux1 - 0.1, z1: side.z1 - 0.1 },
        kind, room, tvOn, side.tag === "A" ? "s" : "n");
    }
    b.wall(x0, side.doorZ, x1, side.doorZ, 0, H, side.tag === "A" ? b.pal.wall : b.pal.wall, gaps);
  }
  if (isGround) {
    // lobby furnishing: reception, seating, mailboxes, notice board, plants
    const rec2 = kind === "hotel";
    counterUnit(b, sX1 + 3.4, corrZ1 + 1.5, 0, Math.PI, 3.6, "lobby",
      { color: rec2 ? 0x3a2a1c : 0x2c3a44, till: rec2 });
    const sign = b.plane(b.group, 4.6, 0.85,
      stdMat({
        map: signTexture(rec.name.toUpperCase(), rec2 ? "#2c241c" : "#123a7a", "#f5d76e",
          rec2 ? "KARIBU · RECEPTION" : kind === "office" ? "MAPOKEZI · RECEPTION" : "KARIBU NYUMBANI"),
        emissive: 0xffffff, emissiveIntensity: 0.35,
        emissiveMap: signTexture(rec.name.toUpperCase(), rec2 ? "#2c241c" : "#123a7a", "#f5d76e",
          rec2 ? "KARIBU · RECEPTION" : kind === "office" ? "MAPOKEZI · RECEPTION" : "KARIBU NYUMBANI"),
      }), sX1 + 3.4, 2.5, corrZ1 + 0.16);
    void sign;
    b.sofa(x1 - 3.4, z1 - 1.2, 0, Math.PI, "lobby", 3, rec2 ? 0x5c2e2e : 0x334155);
    b.armchair(x1 - 5.6, z1 - 2.4, 0, Math.PI + 0.7, "lobby");
    b.armchair(x1 - 1.4, z1 - 2.4, 0, Math.PI - 0.7, "lobby");
    b.coffeeTable(x1 - 3.4, z1 - 2.3, 0, 0);
    b.rug(x1 - 3.4, z1 - 2.1, 0, 4.4, 3.0, b.pal.rug);
    b.plant(doorX - 2.2, z1 - 0.8, 0, 1.4);
    b.plant(doorX + 2.2, z1 - 0.8, 0, 1.4);
    b.tvUnit(sX1 + 0.45, z1 - 2.2, 0, Math.PI / 2, true, 1.2);
    // mailboxes + notice board
    const mb = b.sub(x1 - 0.32, corrZ1 + 1.6, 0, -Math.PI / 2);
    b.box(mb, 2.2, 1.5, 0.32, mMat(0x6a747c, 0.45, 0.6), 0, 1.15, 0);
    for (let ry = 0; ry < 4; ry++) for (let cx2 = 0; cx2 < 6; cx2++) {
      b.box(mb, 0.3, 0.3, 0.03, mMat(0x8a949c, 0.4, 0.7), -0.92 + cx2 * 0.37, 0.62 + ry * 0.36, 0.17, 0, false);
      b.box(mb, 0.2, 0.03, 0.02, mMat(0x2c3238, 0.6), -0.92 + cx2 * 0.37, 0.7 + ry * 0.36, 0.19, 0, false);
    }
    const notice = cached("noticeboard", () => canvasTex(384, 256, (c, cw, ch) => {
      c.fillStyle = "#8a6a4a"; c.fillRect(0, 0, cw, ch);
      c.fillStyle = "#c9a878"; c.fillRect(12, 12, cw - 24, ch - 24);
      const r2 = mulberry(8);
      const notes = ["MKUTANO WA WAKAZI", "MAJI: JUMATATU", "DALADALA MPYA", "USAFI WA NGAZI", "KODI — TAREHE 5", "MBWA AMEPOTEA", "CHIPS MAYAI ↓", "LIFTI INAFANYA KAZI"];
      notes.forEach((s, i) => {
        const x = 26 + (i % 4) * 90, y = 28 + Math.floor(i / 4) * 112;
        c.save(); c.translate(x + 40, y + 48); c.rotate((r2() - 0.5) * 0.14);
        c.fillStyle = i % 3 === 0 ? "#f5d76e" : "#fdfaf0"; c.fillRect(-40, -48, 80, 96);
        c.fillStyle = "#c2202e"; c.beginPath(); c.arc(0, -42, 5, 0, 7); c.fill();
        c.fillStyle = "#2c3238"; c.font = "900 11px Archivo, Arial"; c.textAlign = "center";
        s.split(" ").forEach((word, k) => c.fillText(word, 0, -18 + k * 15));
        c.fillStyle = "rgba(90,100,110,0.7)";
        for (let k = 0; k < 4; k++) c.fillRect(-30, 18 + k * 9, 60 - k * 7, 3.5);
        c.restore();
      });
    }));
    const nb = b.plane(b.group, 1.7, 1.15, texMat(notice, 0.9), sX1 + 0.16, 1.75, corrZ1 + 3.4);
    nb.rotation.y = Math.PI / 2;
    b.clock(sX1 + 3.4, corrZ1 + 0.16, 0, 0);
    b.anchor("reception", sX1 + 3.4, corrZ1 + 0.75, 0, 0, "lobby");
    b.anchor("stand", doorX + 1.6, z1 - 2.4, 0, Math.PI, "lobby");
    b.ceilingFan((sX1 + x1) / 2, (corrZ1 + z1) / 2, 0, 5);
    b.lamp((sX1 + x1) / 2, z1 - 2.4, 0, 0xffd9a0, 13);
    if (kind === "hotel") {
      // luggage trolley + breakfast corner
      const tr = b.sub(doorX + 3.4, z1 - 1.0, 0, 0.4);
      b.box(tr, 1.0, 0.08, 0.6, mMat(0x7a1d24, 0.8), 0, 0.22, 0);
      for (const sx of [-0.46, 0.46]) {
        b.cyl(tr, 0.025, 0.025, 1.7, mMat(0xd8b25e, 0.3, 0.85), sx, 1.05, 0, 8);
        const wheel = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.1, 10, 8)), mMat(0x23272e, 0.7));
        wheel.position.set(sx, 0.1, 0.24); tr.add(wheel);
      }
      const top = b.cyl(tr, 0.025, 0.025, 1.0, mMat(0xd8b25e, 0.3, 0.85), 0, 1.92, 0, 8);
      top.rotation.z = Math.PI / 2;
      b.box(tr, 0.7, 0.5, 0.3, mMat(0x2c3a52, 0.8), -0.1, 0.52, 0, 0.1);
      b.box(tr, 0.55, 0.4, 0.26, mMat(0x7a3a3a, 0.8), 0.12, 0.98, 0.05, -0.15);
      b.diningSet(sX1 + 2.2, z1 - 1.6, 0, 0, "lobby", 4, true);
    }
  } else {
    // upper corridor life: plants, a chair, washing by a door, shoes
    b.plant(liftX - 2.2, corrZ1 - 0.4, 0, 1.0);
    b.chairAt(b.group, sX1 + 1.0, corrZ0 + 0.45, 0.4, true);
    b.anchor("stand", (sX1 + liftX) / 2, 0, 0, Math.PI / 2, "corridor");
    b.anchor("stand", sX1 + 2.0, 0.4, 0, -Math.PI / 2, "corridor");
    for (const u of units) {
      for (let i = 0; i < 2 + Math.floor(r() * 3); i++) {
        b.box(b.group, 0.11, 0.07, 0.29, mMat(pickR(r, [0x23272e, 0xc2202e, 0xf4f4f2, 0x38b6d8]), 0.8),
          u.doorX + 0.85 + i * 0.26, 0.06, u.doorZ + (u.doorZ < 0 ? 0.32 : -0.32), (r() - 0.5) * 0.5);
      }
    }
  }
  return { doorX, z1, W, D, lift, floors, floor, stairUp, stairDown, units, rooftop: false };
}

// ======================================================================
// SHOPS, SUPERMARKET, RESTAURANTS, BANK, HOSPITAL, POLICE
// ======================================================================
function shell(b: B, W: number, D: number, H: number, doorX: number, doorW = 1.6, glassFront = true) {
  const x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  b.wall(x0, z1, x1, z1, 0, H, b.pal.wall, [{ at: doorX - x0, w: doorW, door: !glassFront, open: 0.3 }], 0.26);
  b.wall(x1, z0, x0, z0, 0, H, b.pal.wall, [], 0.26);
  b.wall(x0, z0, x0, z1, 0, H, b.pal.wall, [], 0.26);
  b.wall(x1, z1, x1, z0, 0, H, b.pal.wall, [], 0.26);
  if (glassFront) {
    // shopfront glazing either side of the sliding doors
    const glassM = stdMat({ color: 0x9fc8d8, transparent: true, opacity: 0.3, roughness: 0.06, side: THREE.DoubleSide });
    for (const [gx0, gx1] of [[x0 + 0.3, doorX - doorW / 2 - 0.2], [doorX + doorW / 2 + 0.2, x1 - 0.3]] as const) {
      if (gx1 - gx0 < 0.8) continue;
      const g = b.plane(b.group, gx1 - gx0, 2.2, glassM, (gx0 + gx1) / 2, 1.35, z1 - 0.1);
      g.rotation.y = Math.PI;
      const n = Math.max(1, Math.round((gx1 - gx0) / 1.5));
      for (let i = 0; i <= n; i++)
        b.box(b.group, 0.09, 2.4, 0.12, mMat(0x2c3238, 0.5, 0.5), gx0 + i * (gx1 - gx0) / n, 1.2, z1 - 0.1);
      b.box(b.group, gx1 - gx0, 0.12, 0.14, mMat(0x2c3238, 0.5, 0.5), (gx0 + gx1) / 2, 2.5, z1 - 0.1);
      b.box(b.group, gx1 - gx0, 0.24, 0.2, mMat(0x3d454e, 0.6), (gx0 + gx1) / 2, 0.12, z1 - 0.1);
    }
    const g = b.sub(doorX, z1, 0, 0);
    const makeGlass = (sx: number) => {
      const d = dyn(new THREE.Group()); d.position.set(sx * doorW / 4, 1.21, 0); g.add(d);
      b.box(d, doorW / 2, 2.42, 0.06, glassM, 0, 0, 0, 0, false);
      b.box(d, doorW / 2, 0.16, 0.09, mMat(0x8a949c, 0.35, 0.8), 0, -0.25, 0, 0, false);
      return d;
    };
    const dl = makeGlass(-1);
    const dr2 = makeGlass(1);
    let open = 0;
    b.updaters.push((dt, _t, px, pz) => {
      const near = Math.hypot(px - doorX, pz - z1) < 2.8;
      open = lerp(open, near ? 1 : 0, 1 - Math.exp(-dt * 6));
      dl.position.x = -doorW / 4 - open * doorW * 0.46;
      dr2.position.x = doorW / 4 + open * doorW * 0.46;
    });
  }
  return { x0, x1, z0, z1 };
}

function shopLayout(b: B, rec: BuildingRec) {
  const r = b.r;
  const type = rec.shopType || "general";
  const W = clamp(rec.w + 2, 10, 15), D = 10.5;
  const doorX = -W * 0.22;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.1, doorX, 1.9, true);
  b.floor(rec.name, "shop", 0, 0, W, D, 0, "shop");
  const goods = type === "pharmacy" ? "pharmacy" : type === "phone" ? "phone" : type === "tools" ? "tools" : "general";
  // back wall of shelves, side shelves, a gondola in the middle
  shelfUnit(b, 0, z0 + 0.42, 0, 0, W - 1.4, goods, "shop");
  shelfUnit(b, x0 + 0.42, -0.4, 0, Math.PI / 2, D - 3.4, goods, "shop");
  shelfUnit(b, x1 - 0.42, -0.9, 0, -Math.PI / 2, D - 4.4, type === "general" ? "food" : goods, "shop");
  if (W > 11.5) shelfUnit(b, 0.6, -1.2, 0, 0, 4.6, goods, "shop", true);
  // counter near the door with the shopkeeper behind it
  counterUnit(b, x1 - 2.2, z1 - 1.7, 0, Math.PI, 3.4, "shop",
    { glass: type === "pharmacy", display: goods, color: type === "pharmacy" ? 0xe8f0f2 : 0x4a4238 });
  if (type === "general" || type === "phone") fridge(b, x0 + 1.1, z1 - 0.7, 0, Math.PI, true);
  if (type === "tools") {
    // tyres stacked, oil drums, a workbench
    for (let i = 0; i < 3; i++) {
      const tyre = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.34, 0.15, 10, 22)), mMat(0x1c1e22, 0.9));
      tyre.rotation.x = Math.PI / 2; tyre.position.set(x0 + 1.3, 0.18 + i * 0.3, z1 - 1.2);
      tyre.castShadow = true; b.group.add(tyre);
    }
    b.col(x0 + 1.3, z1 - 1.2, 0.5, 0.5, 0);
    for (let i = 0; i < 2; i++) {
      b.cyl(b.group, 0.3, 0.3, 0.9, mMat(i ? 0x2e6fc2 : 0xc2502e, 0.55, 0.3), x0 + 2.4 + i * 0.72, 0.45, z1 - 0.7, 16);
      b.col(x0 + 2.4 + i * 0.72, z1 - 0.7, 0.32, 0.32, 0);
    }
  }
  if (type === "salon") {
    // barber chairs, mirrors, a waiting bench and the football on TV
    for (let i = 0; i < 3; i++) {
      const cx = x0 + 1.6 + i * 2.0;
      b.box(b.group, 0.95, 1.35, 0.06, mMat(0x2c241c, 0.6), cx, 1.75, z0 + 0.18);
      b.plane(b.group, 0.85, 1.25, stdMat({ color: 0xc8dde8, roughness: 0.05, metalness: 0.92 }), cx, 1.75, z0 + 0.22);
      const ch = b.sub(cx, z0 + 1.15, 0, Math.PI + (r() - 0.5) * 0.4);
      b.cyl(ch, 0.3, 0.34, 0.08, mMat(0x8a949c, 0.35, 0.8), 0, 0.05, 0, 16);
      b.cyl(ch, 0.05, 0.05, 0.4, mMat(0xc9d2d8, 0.3, 0.85), 0, 0.28, 0, 8);
      b.box(ch, 0.6, 0.14, 0.56, mMat(0x1c1e22, 0.75), 0, 0.55, 0);
      const back = b.box(ch, 0.58, 0.66, 0.12, mMat(0x1c1e22, 0.75), 0, 0.95, -0.28);
      back.rotation.x = -0.1;
      b.box(ch, 0.3, 0.14, 0.08, mMat(0x1c1e22, 0.75), 0, 1.42, -0.34);
      b.anchor("barber", cx, z0 + 1.15, 0, Math.PI, "shop", 0.6);
      b.anchor("barber-stand", cx + 0.62, z0 + 1.0, 0, -Math.PI / 2, "shop");
      b.col(cx, z0 + 1.15, 0.36, 0.36, 0);
    }
    benchSeats(b, x1 - 1.6, 0.4, 0, -Math.PI / 2, "shop", 4, 0x312e81);
    b.tvUnit(x1 - 0.5, z1 - 3.4, 0, -Math.PI / 2, true, 1.2);
  }
  // sign inside + posters + ceiling fans
  const sign = b.plane(b.group, Math.min(W - 2, 6.5), 0.95,
    stdMat({
      map: signTexture(rec.name, "#123a7a", "#ffffff", "KARIBU · BEI NAFUU"),
      emissive: 0xffffff, emissiveIntensity: 0.3,
      emissiveMap: signTexture(rec.name, "#123a7a", "#ffffff", "KARIBU · BEI NAFUU"),
    }), 0, 2.72, z0 + 0.2);
  void sign;
  b.poster(x0 + 0.16, z1 - 2.2, 0, Math.PI / 2, 3, 0.8);
  b.poster(x1 - 0.16, z1 - 3.6, 0, -Math.PI / 2, 5, 0.8);
  b.ceilingFan(-W / 4, 0, 0, 8);
  b.ceilingFan(W / 4, 0, 0, 7);
  b.lamp(0, -1.5, 0, 0xfff0d8, 13, false);
  b.lamp(0, 2.6, 0, 0xfff0d8, 11, false);
  // crates of stock by the door
  for (let i = 0; i < 4; i++) {
    const crate = b.box(b.group, 0.62, 0.36, 0.44, mMat(pickR(r, [0xc2202e, 0x1d6fb8, 0x16a34a, 0xe8b13a]), 0.7),
      doorX + 1.9 + (i % 2) * 0.7, 0.18 + Math.floor(i / 2) * 0.38, z1 - 0.6, (r() - 0.5) * 0.2);
    void crate;
  }
  b.col(doorX + 2.2, z1 - 0.6, 0.75, 0.3, 0);
  return { doorX, z1, W, D, counterX: x1 - 2.2, counterZ: z1 - 1.7 };
}

function clothesLayout(b: B, rec: BuildingRec) {
  const r = b.r;
  const W = clamp(rec.w + 3, 12, 16), D = 11.5;
  const doorX = 0;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.2, doorX, 2.2, true);
  b.floor(rec.name, "clothes", 0, 0, W, D, 0, "wood");
  // kanga wall — bolts of cloth floor to ceiling
  shelfUnit(b, 0, z0 + 0.42, 0, 0, W - 1.6, "cloth", "clothes");
  shelfUnit(b, x0 + 0.42, -1.2, 0, Math.PI / 2, D - 4.6, "cloth", "clothes");
  // racks in rows
  for (let i = 0; i < 3; i++) {
    clothesRack(b, -W / 4 + 0.4, -2.6 + i * 2.5, 0, 0, 4.6, "clothes");
  }
  clothesRack(b, x1 - 2.4, -1.4, 0, Math.PI / 2, 4.2, "clothes");
  // mannequins in the window
  mannequin(b, -2.6, z1 - 1.0, 0, Math.PI + 0.3);
  mannequin(b, 2.6, z1 - 1.0, 0, Math.PI - 0.25);
  mannequin(b, x1 - 1.2, 1.8, 0, -Math.PI / 2);
  // folded stacks table
  const t = b.sub(1.2, 2.6, 0, 0);
  b.box(t, 2.4, 0.08, 1.1, mMat(b.pal.wood, 0.6), 0, 0.82, 0);
  for (const sx of [-1.1, 1.1]) b.box(t, 0.08, 0.8, 0.95, mMat(0x2c241c, 0.7), sx, 0.4, 0);
  for (let i = 0; i < 6; i++) {
    const sx = -0.95 + (i % 3) * 0.95, sz = i < 3 ? -0.28 : 0.28;
    for (let k = 0; k < 4; k++)
      b.box(t, 0.62, 0.07, 0.42, texMat(kangaTex(Math.floor(r() * 8)), 1), sx, 0.9 + k * 0.075, sz, (r() - 0.5) * 0.12);
  }
  b.col(1.2, 2.6, 1.25, 0.6, 0);
  b.anchor("rack", 1.2, 3.9, 0, Math.PI, "clothes");
  // changing cubicles with kanga curtains + big mirror
  const chX = x1 - 1.6;
  for (let i = 0; i < 2; i++) {
    const cz = z1 - 1.3 - i * 1.9;
    b.wall(chX - 0.9, cz - 0.9, chX + 0.9, cz - 0.9, 0, 2.4, b.pal.wall2);
    b.wall(chX - 0.9, cz - 0.9, chX - 0.9, cz + 0.9, 0, 2.4, b.pal.wall2, [{ at: 0.9, w: 0.95 }]);
    const rod = b.cyl(b.group, 0.018, 0.018, 1.1, mMat(0xc9d2d8, 0.3, 0.85), chX - 0.9, 2.25, cz, 6);
    rod.rotation.x = Math.PI / 2;
    const curGeo = b.geo(new THREE.PlaneGeometry(0.75, 2.05, 10, 1));
    const cp = curGeo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < cp.count; k++) cp.setZ(k, Math.sin((cp.getX(k) + 0.4) * 18) * 0.07);
    curGeo.computeVertexNormals();
    const cur = new THREE.Mesh(curGeo, stdMat({
      map: kangaTex(i * 3 + 1), roughness: 1, side: THREE.DoubleSide,
    }));
    cur.position.set(chX - 0.9, 1.2, cz - 0.18); cur.rotation.y = Math.PI / 2;
    b.group.add(cur);
    b.plane(b.group, 0.7, 1.7, stdMat({ color: 0xc8dde8, roughness: 0.05, metalness: 0.92 }),
      chX + 0.82, 1.35, cz).rotation.y = -Math.PI / 2;
    b.chairAt(b.group, chX + 0.4, cz + 0.55, -0.6);
    if (i === 0) b.anchor("changing", chX + 0.1, cz, 0, -Math.PI / 2, "clothes");
  }
  counterUnit(b, x0 + 2.3, z1 - 1.6, 0, Math.PI, 3.2, "clothes", { color: 0x3a2a1c });
  // sewing corner: fundi with a machine
  const sw = b.sub(x0 + 1.3, z0 + 1.7, 0, Math.PI / 2);
  b.box(sw, 1.2, 0.06, 0.6, mMat(b.pal.wood, 0.65), 0, 0.76, 0);
  for (const sx of [-0.54, 0.54]) b.box(sw, 0.06, 0.74, 0.5, mMat(0x2c3238, 0.6), sx, 0.37, 0);
  b.box(sw, 0.44, 0.3, 0.2, mMat(0x1c2a26, 0.45, 0.3), 0, 0.95, -0.05);
  b.box(sw, 0.1, 0.34, 0.16, mMat(0x1c2a26, 0.45, 0.3), -0.2, 0.92, -0.05);
  const wheel = dyn(new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.11, 0.02, 8, 18)), mMat(0xc9d2d8, 0.3, 0.85)));
  wheel.position.set(0.26, 0.98, -0.05); wheel.rotation.y = Math.PI / 2; sw.add(wheel);
  b.updaters.push((_dt, t) => { wheel.rotation.x = t * 7; });
  b.plane(sw, 0.8, 0.6, texMat(kangaTex(4), 1), 0, 0.8, 0.16).rotation.x = -Math.PI / 2;
  b.chairAt(sw, 0, 0.68, Math.PI);
  b.anchor("sewing", x0 + 1.98, z0 + 1.7, 0, -Math.PI / 2, "clothes", 0.47);
  b.col(x0 + 1.3, z0 + 1.7, 0.35, 0.65, 0);
  const sign = b.plane(b.group, Math.min(W - 2, 7), 1.0,
    stdMat({
      map: signTexture(rec.name, "#86198f", "#fae8ff", "VITENGE · KANGA · MITINDO MIPYA"),
      emissive: 0xffffff, emissiveIntensity: 0.32,
      emissiveMap: signTexture(rec.name, "#86198f", "#fae8ff", "VITENGE · KANGA · MITINDO MIPYA"),
    }), 0, 2.82, z0 + 0.2);
  void sign;
  b.ceilingFan(0, 0, 0, 7);
  b.lamp(-W / 4, 0, 0, 0xfff0d8, 12, false);
  b.lamp(W / 4, 0, 0, 0xfff0d8, 12, false);
  return { doorX, z1, W, D, counterX: x0 + 2.3, counterZ: z1 - 1.6 };
}

function supermarketLayout(b: B, rec: BuildingRec) {
  const r = b.r;
  const W = 19, D = 14;
  const doorX = -3.5;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.4, doorX, 2.6, true);
  b.floor(rec.name, "supermarket", 0, 0, W, D, 0, "shop");
  // aisles with hanging signs
  const aisleNames = [["MCHELE & UNGA", "food"], ["VINYWAJI", "drinks"], ["BISKUTI & CHOKOLETI", "food"],
    ["SABUNI & USAFI", "general"], ["VIUNGO", "food"]] as const;
  const aisles = 4;
  for (let i = 0; i < aisles; i++) {
    const ax = x0 + 3.4 + i * 3.5;
    const [label, goods] = aisleNames[i % aisleNames.length] as readonly [string, string];
    shelfUnit(b, ax, -1.6, 0, Math.PI / 2, 8.4, goods, "supermarket", true);
    const sign = b.plane(b.group, 2.6, 0.55,
      stdMat({
        map: signTexture(`${i + 1}  ${label}`, "#b91c1c", "#ffffff"),
        emissive: 0xffffff, emissiveIntensity: 0.4, side: THREE.DoubleSide,
        emissiveMap: signTexture(`${i + 1}  ${label}`, "#b91c1c", "#ffffff"),
      }), ax + 1.75, 2.85, -1.6);
    sign.rotation.y = Math.PI / 2;
    for (const s of [-1, 1]) b.cyl(b.group, 0.012, 0.012, 0.5, mMat(0x6a747c, 0.6), ax + 1.75, 3.3, -1.6 + s * 1.1, 4);
  }
  shelfUnit(b, 0, z0 + 0.42, 0, 0, W - 2, "food", "supermarket");
  // fresh produce along the east wall
  const prod = b.sub(x1 - 1.1, -1.6, 0, -Math.PI / 2);
  b.box(prod, 8.4, 0.85, 1.1, mMat(0x2c4a34, 0.7), 0, 0.43, 0);
  const slope = b.box(prod, 8.4, 0.08, 1.25, mMat(0x3d5f46, 0.7), 0, 0.95, 0);
  slope.rotation.x = 0.28;
  const fruits = [0xe8842c, 0xd63c2e, 0x7ab648, 0xf2c94c, 0xc22e5c, 0x2e8b84, 0xf0e0b8, 0xe86a1e];
  for (let bin = 0; bin < 8; bin++) {
    const bx = -3.7 + bin * 1.06;
    b.box(prod, 0.05, 0.5, 1.2, mMat(0x243a2a, 0.8), bx - 0.53, 1.0, 0, 0, false);
    for (let i = 0; i < 22; i++) {
      const f = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.085 + r() * 0.035, 10, 8)),
        mMat(fruits[bin % fruits.length] as number, 0.55));
      const lz = (r() - 0.5) * 0.95;
      f.position.set(bx + (r() - 0.5) * 0.85, 1.06 - lz * 0.28 + r() * 0.12, lz);
      f.castShadow = (b.ctx.quality === "high" || b.ctx.quality === "ultra");
      prod.add(f);
    }
    const tag = b.plane(prod, 0.4, 0.24, mMat(0xf7f2df, 0.9), bx, 1.42, -0.5);
    tag.rotation.x = -0.2;
  }
  b.col(x1 - 1.1, -1.6, 0.62, 4.25, 0);
  b.anchor("shelf", x1 - 2.4, -3.4, 0, Math.PI / 2, "supermarket");
  b.anchor("shelf", x1 - 2.4, 0.6, 0, Math.PI / 2, "supermarket");
  const fresh = b.plane(b.group, 4.2, 0.7,
    stdMat({
      map: signTexture("MATUNDA & MBOGA FRESHI", "#14532d", "#ffffff"),
      emissive: 0xffffff, emissiveIntensity: 0.4, emissiveMap: signTexture("MATUNDA & MBOGA FRESHI", "#14532d", "#ffffff"),
    }), x1 - 0.2, 2.9, -1.6);
  fresh.rotation.y = -Math.PI / 2;
  // fridges, bakery, tills with queues
  for (let i = 0; i < 3; i++) fridge(b, x0 + 0.75, -4.4 + i * 1.35, 0, Math.PI / 2, true);
  const bakery = b.sub(x0 + 1.0, 2.2, 0, Math.PI / 2);
  b.box(bakery, 3.4, 1.05, 0.8, mMat(0x6e4f30, 0.65), 0, 0.53, 0);
  const bglass = b.plane(bakery, 3.2, 0.62,
    stdMat({ color: 0xc8e4f0, transparent: true, opacity: 0.2, roughness: 0.06 }), 0, 0.78, 0.42);
  void bglass;
  for (let i = 0; i < 16; i++) {
    const loaf = new THREE.Mesh(b.geo(new THREE.CapsuleGeometry(0.09, 0.2, 4, 10)),
      mMat(pickR(r, [0xd9a86a, 0xc9904e, 0xe8c088]), 0.9));
    loaf.rotation.z = Math.PI / 2;
    loaf.position.set(-1.5 + (i % 8) * 0.42, 0.68 + Math.floor(i / 8) * 0.3, 0.12);
    bakery.add(loaf);
  }
  b.col(x0 + 1.0, 2.2, 0.45, 1.75, 0);
  const tills: number[] = [];
  for (let i = 0; i < 3; i++) {
    const tx = 1.5 + i * 3.6;
    tills.push(tx);
    const g = b.sub(tx, z1 - 2.2, 0, 0);
    b.box(g, 0.85, 0.92, 2.6, mMat(0xb9c2c8, 0.45, 0.4), 0, 0.46, 0);
    const belt = b.box(g, 0.7, 0.05, 1.9, mMat(0x23272e, 0.85), 0, 0.95, -0.2);
    void belt;
    b.box(g, 0.7, 0.5, 0.6, mMat(0x8a949c, 0.45, 0.5), 0, 1.15, 1.05);
    const scr = b.box(g, 0.44, 0.32, 0.04, mMat(0x14161a, 0.4), 0.1, 1.62, 1.0);
    scr.rotation.x = -0.2; scr.rotation.y = 0.5;
    // shopping on the belt
    for (let k = 0; k < 5; k++)
      b.box(g, 0.16 + r() * 0.12, 0.2 + r() * 0.16, 0.14,
        mMat(pickR(r, [0xc2202e, 0xe8b13a, 0x16a34a, 0xf0ece2, 0x0e7c86]), 0.8),
        (r() - 0.5) * 0.4, 1.08, -0.9 + k * 0.42, r() * 0.6);
    const numSign = b.plane(g, 0.6, 0.6,
      stdMat({
        map: signTexture(String(i + 1), i === 2 ? "#3d454e" : "#16a34a", "#ffffff"),
        emissive: 0xffffff, emissiveIntensity: 0.5, side: THREE.DoubleSide,
        emissiveMap: signTexture(String(i + 1), i === 2 ? "#3d454e" : "#16a34a", "#ffffff"),
      }), 0, 2.6, 1.0);
    void numSign;
    b.cyl(g, 0.02, 0.02, 1.1, mMat(0x6a747c, 0.5, 0.6), 0, 1.95, 1.0, 6);
    b.col(tx, z1 - 2.2, 0.48, 1.35, 0);
    if (i < 2) {
      b.anchor("till", tx + 0.85, z1 - 1.3, 0, -Math.PI / 2, "supermarket");
      b.anchor("queue", tx - 0.85, z1 - 2.6, 0, 0, "supermarket");
      b.anchor("queue", tx - 0.85, z1 - 3.7, 0, 0, "supermarket");
    }
  }
  // trolleys by the door
  for (let i = 0; i < 4; i++) {
    const g = b.sub(doorX - 2.6 + i * 0.55, z1 - 0.9, 0, 0.06 * i);
    const wire = mMat(0x9aa4ac, 0.4, 0.8);
    b.box(g, 0.58, 0.05, 0.9, wire, 0, 0.55, 0, 0, false);
    for (let k = 0; k < 6; k++) {
      b.cyl(g, 0.012, 0.012, 0.42, wire, -0.29, 0.76, -0.42 + k * 0.17, 4);
      b.cyl(g, 0.012, 0.012, 0.42, wire, 0.29, 0.76, -0.42 + k * 0.17, 4);
    }
    b.box(g, 0.62, 0.05, 0.06, mMat(0xc2202e, 0.6), 0, 1.02, 0.5);
    for (const sx of [-0.26, 0.26]) for (const sz of [-0.4, 0.4]) {
      const w2 = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.07, 8, 6)), mMat(0x23272e, 0.8));
      w2.position.set(sx, 0.07, sz); g.add(w2);
      b.cyl(g, 0.015, 0.015, 0.42, wire, sx, 0.32, sz, 4);
    }
  }
  b.col(doorX - 1.8, z1 - 0.9, 1.2, 0.5, 0);
  const sign = b.plane(b.group, 8, 1.1,
    stdMat({
      map: signTexture("BONGO SUPERMARKET", "#b91c1c", "#ffffff", "BEI ZA KARIAKOO · UBORA WA POSTA"),
      emissive: 0xffffff, emissiveIntensity: 0.38,
      emissiveMap: signTexture("BONGO SUPERMARKET", "#b91c1c", "#ffffff", "BEI ZA KARIAKOO · UBORA WA POSTA"),
    }), 0, 3.0, z0 + 0.2);
  void sign;
  for (let i = 0; i < 4; i++) b.lamp(x0 + 3 + i * 4.4, 0, 0, 0xf2f6ff, 12, false);
  return { doorX, z1, W, D, counterX: tills[0] as number, counterZ: z1 - 2.2, tills };
}

function restaurantLayout(b: B, rec: BuildingRec) {
  const r = b.r;
  const type = rec.shopType || "mama";
  const W = clamp(rec.w + 2.5, 11, 16), D = 11.5;
  const doorX = -W * 0.26;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.1, doorX, 1.9, true);
  b.floor(rec.name, "restaurant", 0, 0, W, D, 0, type === "cafe" ? "wood" : "tiles-cream");
  const kitZ = z0 + 3.3;
  // open kitchen behind a serving counter — you can watch the chips fry
  b.wall(x0, kitZ, x0 + W * 0.32, kitZ, 0, 3.1, b.pal.wall2, [{ at: W * 0.14, w: 1.05, door: true, open: 0.4 }]);
  b.wall(x1 - W * 0.14, kitZ, x1, kitZ, 0, 3.1, b.pal.wall2);
  kitchenRun(b, 0.4, z0 + 0.5, 0, 0, "kitchen", Math.min(W - 3, 7.5), true);
  fridge(b, x1 - 0.6, z0 + 0.6, 0, 0, true);
  // charcoal grill with mishkaki for choma / chips places
  if (type === "choma" || type === "chips" || type === "bar") {
    const g = b.sub(x0 + 1.5, z0 + 1.6, 0, 0.2);
    b.box(g, 1.7, 0.75, 0.8, mMat(0x3d3a36, 0.9), 0, 0.38, 0);
    const coals = b.box(g, 1.55, 0.1, 0.66,
      stdMat({ color: 0x2c1a12, emissive: 0xff5a14, emissiveIntensity: 0.85, roughness: 1 }), 0, 0.8, 0);
    b.updaters.push((_dt, t) => {
      (coals.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7 + Math.sin(t * 3.2) * 0.25 + Math.sin(t * 11) * 0.1;
    });
    for (let i = 0; i < 9; i++) {
      const sk = b.cyl(g, 0.008, 0.008, 0.62, mMat(0xc9a878, 0.8), -0.7 + i * 0.17, 0.92, 0, 4);
      sk.rotation.x = Math.PI / 2;
      for (let k = 0; k < 4; k++)
        b.box(g, 0.09, 0.08, 0.09, mMat(k % 2 ? 0x6e3a1e : 0x8a4a26, 0.7), -0.7 + i * 0.17, 0.92, -0.18 + k * 0.12, r() * 0.6, false);
    }
    steam(b, x0 + 1.5, 1.05, z0 + 1.6, 1.6);
    b.anchor("grill", x0 + 1.5, z0 + 2.5, 0, Math.PI, "kitchen");
    b.col(x0 + 1.5, z0 + 1.6, 0.9, 0.45, 0);
  }
  // serving counter with food on display
  const counterX = 0.6;
  counterUnit(b, counterX, kitZ, 0, 0, W * 0.52, "restaurant", { color: 0x5c4230, till: true });
  {
    const g = b.sub(counterX - W * 0.14, kitZ, 0, 0);
    for (let i = 0; i < 4; i++) {
      b.cyl(g, 0.24, 0.2, 0.16, mMat(0xb9c2c8, 0.3, 0.85), -0.9 + i * 0.6, 1.18, 0.05, 16);
      b.cyl(g, 0.22, 0.22, 0.04, mMat(pickR(r, [0xf2ead2, 0xc9602e, 0x7a3a1e, 0xe8dcc0]), 0.8), -0.9 + i * 0.6, 1.27, 0.05, 16);
    }
    const sneeze = b.plane(g, 2.6, 0.55,
      stdMat({ color: 0xc8e4f0, transparent: true, opacity: 0.18, roughness: 0.06, side: THREE.DoubleSide }),
      0, 1.45, 0.34);
    sneeze.rotation.x = -0.18;
  }
  // menu board
  const menus: Record<string, [string, [string, string][]]> = {
    chips: ["CHIPS MAYAI", [["Chips Mayai", "4,000"], ["Chips Kavu", "2,500"], ["Mishkaki", "3,000"], ["Kuku wa Kuchoma", "12,000"], ["Soda Baridi", "1,500"], ["Chai ya Maziwa", "1,500"], ["Juisi Freshi", "3,500"]]],
    mama: ["MAMA LISHE", [["Wali Nyama", "7,000"], ["Wali Maharage", "3,500"], ["Ugali Samaki", "9,000"], ["Pilau ya Ijumaa", "8,000"], ["Supu ya Kuku", "6,000"], ["Chapati na Mayai", "3,000"], ["Chai", "1,500"]]],
    choma: ["NYAMA CHOMA", [["Nyama Choma", "14,000"], ["Kuku Mzima", "12,000"], ["Mishkaki (5)", "3,000"], ["Chips Mayai", "4,000"], ["Dafu", "2,000"], ["Soda", "1,500"], ["Juisi", "3,500"]]],
    cafe: ["KAHAWA NA CHAI", [["Kahawa ya Kilimanjaro", "4,000"], ["Chai ya Maziwa", "1,500"], ["Mandazi", "2,000"], ["Chapati", "3,000"], ["Juisi ya Matunda", "3,500"], ["Aiskrimu", "3,500"], ["Biskuti", "2,000"]]],
    bar: ["BAR YA PWANI", [["Mishkaki", "3,000"], ["Nyama Choma", "14,000"], ["Chips Mayai", "4,000"], ["Dafu", "2,000"], ["Soda Baridi", "1,500"], ["Juisi", "3,500"], ["Nguvu", "3,500"]]],
    fastfood: ["BONGO BURGER", [["Bongo Burger", "13,000"], ["Pizza ya Bongo", "18,000"], ["Kuku wa Kuchoma", "12,000"], ["Chips", "2,500"], ["Aiskrimu", "3,500"], ["Soda", "1,500"]]],
  };
  const [menuTitle, rows] = menus[type] ?? menus.mama as [string, [string, string][]];
  const menu = b.plane(b.group, 1.7, 2.1, texMat(menuTex(menuTitle, rows), 0.8), x1 - 1.5, 1.85, kitZ + 0.16);
  void menu;
  // tables: plastic chairs for mama lishe, nicer for cafe
  const tables: [number, number][] = [];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
    const tx = x0 + 2.2 + i * ((W - 4.4) / 2) + (r() - 0.5) * 0.5;
    const tz = kitZ + 2.0 + k * 3.0;
    if (tz > z1 - 1.2) continue;
    if (Math.abs(tx - doorX) < 1.6 && tz > z1 - 2.6) continue;
    tables.push([tx, tz]);
    if (type === "cafe" || type === "fastfood") {
      b.diningSet(tx, tz, 0, (r() - 0.5) * 0.3, "restaurant", 4, r() < 0.6);
    } else {
      const g = b.sub(tx, tz, 0, (r() - 0.5) * 0.4);
      b.box(g, 1.15, 0.06, 1.15, mMat(pickR(r, [0x1d6fb8, 0xc2202e, 0xf2f4f6]), 0.55), 0, 0.74, 0);
      for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5])
        b.cyl(g, 0.03, 0.03, 0.72, mMat(0x8a949c, 0.5, 0.6), sx, 0.37, sz, 6);
      for (let s = 0; s < 4; s++) {
        const a = s * Math.PI / 2 + 0.2;
        const cx = Math.sin(a) * 0.92, cz = Math.cos(a) * 0.92;
        b.chairAt(g, cx, cz, a + Math.PI, true);
        const wp = B.tx(tx, tz, 0, cx, cz);
        b.anchor("dining", wp.x, wp.z, 0, a + Math.PI, "restaurant", 0.47);
        if (r() < 0.65) {
          b.cyl(g, 0.14, 0.1, 0.03, mMat(0xf2f4f6, 0.35), Math.sin(a) * 0.36, 0.79, Math.cos(a) * 0.36, 12);
          const meal = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.1, 10, 8)), mMat(0xe8c96a, 0.9));
          meal.scale.y = 0.45; meal.position.set(Math.sin(a) * 0.36, 0.82, Math.cos(a) * 0.36); g.add(meal);
        }
      }
      b.cyl(g, 0.04, 0.045, 0.24, mMat(0xc2202e, 0.3), 0.1, 0.9, -0.08, 8);
      b.col(tx, tz, 0.6, 0.6, 0);
    }
  }
  b.tvUnit(x1 - 0.5, kitZ + 2.6, 0, -Math.PI / 2, true, 1.25);
  b.poster(x0 + 0.16, kitZ + 2.4, 0, Math.PI / 2, 0, 0.85);
  b.poster(x0 + 0.16, z1 - 1.6, 0, Math.PI / 2, 6, 0.8);
  b.ceilingFan(-W / 4, (kitZ + z1) / 2, 0, 8.5);
  b.ceilingFan(W / 4, (kitZ + z1) / 2, 0, 7.5);
  b.lamp(0, (kitZ + z1) / 2, 0, 0xffd9a0, 13);
  b.lamp(0, z0 + 1.6, 0, 0xfff0d8, 10, false);
  b.anchor("serve", counterX + 1.2, kitZ + 1.2, 0, Math.PI, "restaurant");
  return { doorX, z1, W, D, counterX, counterZ: kitZ };
}

function bankLayout(b: B, _rec: BuildingRec) {
  const r = b.r;
  const W = 16.5, D = 12;
  const doorX = -3.2;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.5, doorX, 2.4, true);
  b.floor("Benki ya Bongo · Banking hall", "bank", 0, (z0 + 4.2 + z1) / 2, W, z1 - z0 - 4.2, 0, "shop");
  b.floor("Ofisi za ndani · Staff area", "office", 0, z0 + 2.1, W, 4.2, 0, "terrazzo");
  const counterZ = z0 + 4.2;
  // teller counter with security glass, four windows
  counterUnit(b, 0.6, counterZ, 0, 0, 9.5, "bank", { glass: true, color: 0x1d3a2a, till: false });
  const tellers: number[] = [];
  for (let i = 0; i < 4; i++) {
    const tx = 0.6 - 3.6 + i * 2.4;
    tellers.push(tx);
    const plate = b.plane(b.group, 0.62, 0.3,
      stdMat({
        map: signTexture(`DIRISHA ${i + 1}`, "#14532d", "#f5d76e"),
        emissive: 0xffffff, emissiveIntensity: 0.45, emissiveMap: signTexture(`DIRISHA ${i + 1}`, "#14532d", "#f5d76e"),
      }), tx, 2.5, counterZ + 0.16);
    void plate;
    // teller desk + computer behind the glass
    b.desk(tx, counterZ - 1.15, 0, 0, "bank", true);
    b.anchor("queue", tx, counterZ + 1.25, 0, Math.PI, "bank");
    if (i < 3) b.anchor("queue", tx + 0.15, counterZ + 2.4, 0, Math.PI, "bank");
  }
  // queue ropes
  for (let i = 0; i < 5; i++) {
    const px = -3.6 + i * 2.2;
    b.cyl(b.group, 0.16, 0.18, 0.05, mMat(0x8a949c, 0.35, 0.8), px, 0.03, counterZ + 3.3, 12);
    b.cyl(b.group, 0.025, 0.025, 0.95, mMat(0xc9d2d8, 0.3, 0.85), px, 0.5, counterZ + 3.3, 8);
    const ball = new THREE.Mesh(b.geo(new THREE.SphereGeometry(0.06, 10, 8)), mMat(0xd8b25e, 0.3, 0.85));
    ball.position.set(px, 1.0, counterZ + 3.3); b.group.add(ball);
    if (i < 4) {
      const ropeGeo = b.geo(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8, 8));
      const rp = ropeGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < rp.count; k++) {
        const yy = rp.getY(k);
        rp.setZ(k, rp.getZ(k) - Math.cos(yy / 2.2 * Math.PI) * 0.0);
        rp.setX(k, rp.getX(k));
        void yy;
      }
      const rope = new THREE.Mesh(ropeGeo, mMat(0x14532d, 0.9));
      rope.rotation.z = Math.PI / 2;
      rope.position.set(px + 1.1, 0.9, counterZ + 3.3);
      rope.scale.y = 1; b.group.add(rope);
    }
  }
  // ATMs inside the hall + a mobile-money agent desk
  atmMachine(b, b.group, x0 + 0.75, z1 - 2.4, 0, Math.PI / 2);
  atmMachine(b, b.group, x0 + 0.75, z1 - 4.1, 0, Math.PI / 2);
  b.anchor("queue", x0 + 2.0, z1 - 2.4, 0, -Math.PI / 2, "bank");
  // waiting seats, plants, big clock, rates board
  benchSeats(b, x1 - 2.6, z1 - 1.3, 0, Math.PI, "bank", 5, 0x14532d);
  benchSeats(b, x1 - 0.7, z1 - 3.6, 0, -Math.PI / 2, "bank", 4, 0x14532d);
  b.plant(doorX - 2.4, z1 - 0.8, 0, 1.5);
  b.plant(x1 - 0.8, counterZ + 1.2, 0, 1.3);
  const rates = cached("rates", () => canvasTex(512, 320, (c, cw, ch) => {
    c.fillStyle = "#0a1f14"; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#f5d76e"; c.font = "900 34px Archivo, Arial"; c.textAlign = "left";
    c.fillText("VIWANGO VYA LEO", 24, 48);
    c.font = "800 20px Archivo, Arial"; c.fillStyle = "#9fd4b8";
    c.fillText("Today's rates · Benki ya Bongo", 24, 80);
    const rows: [string, string, string][] = [
      ["USD", "2,512", "2,578"], ["EUR", "2,710", "2,789"], ["GBP", "3,184", "3,271"],
      ["KES", "19.4", "20.1"], ["Simu Pesa", "Bure", "1.5%"], ["Akiba", "6.5%", "—"],
    ];
    rows.forEach(([a, buy, sell], i) => {
      const y = 128 + i * 32;
      c.fillStyle = i % 2 ? "rgba(61,220,142,0.08)" : "transparent";
      c.fillRect(14, y - 24, cw - 28, 30);
      c.fillStyle = "#e6f4ec"; c.font = "900 24px Archivo, Arial"; c.fillText(a, 28, y);
      c.fillStyle = "#3ddc8e"; c.textAlign = "right"; c.fillText(buy, 330, y);
      c.fillStyle = "#f5d76e"; c.fillText(sell, 470, y);
      c.textAlign = "left";
    });
  }));
  const rb = b.plane(b.group, 2.6, 1.62, basicMat({ map: rates }), x1 - 0.18, 2.1, 0.4);
  rb.rotation.y = -Math.PI / 2;
  const sign = b.plane(b.group, 7.5, 1.05,
    stdMat({
      map: signTexture("BENKI YA BONGO", "#14532d", "#f5d76e", "PESA YAKO, USALAMA WETU"),
      emissive: 0xffffff, emissiveIntensity: 0.4,
      emissiveMap: signTexture("BENKI YA BONGO", "#14532d", "#f5d76e", "PESA YAKO, USALAMA WETU"),
    }), 0, 3.05, z0 + 0.2);
  void sign;
  b.clock(x1 - 0.18, z1 - 2.2, 0, -Math.PI / 2);
  // the vault: a great round door at the back (Stage 5 knows about this)
  const vx = x1 - 2.0;
  b.box(b.group, 3.4, 3.2, 0.5, mMat(0x6a747c, 0.5, 0.6), vx, 1.6, z0 + 0.35);
  const vault = new THREE.Mesh(b.geo(new THREE.CylinderGeometry(1.15, 1.15, 0.32, 28)),
    mMat(0x9aa4ac, 0.28, 0.9));
  vault.rotation.x = Math.PI / 2; vault.position.set(vx, 1.5, z0 + 0.68); b.group.add(vault);
  const rim = new THREE.Mesh(b.geo(new THREE.TorusGeometry(1.15, 0.07, 10, 32)), mMat(0x6a747c, 0.35, 0.85));
  rim.position.set(vx, 1.5, z0 + 0.82); b.group.add(rim);
  const wheel = new THREE.Group(); wheel.position.set(vx, 1.5, z0 + 0.92); b.group.add(wheel);
  const wheelRim = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.42, 0.04, 8, 24)), mMat(0xd8b25e, 0.3, 0.85));
  wheel.add(wheelRim);
  for (let i = 0; i < 5; i++) {
    const spoke = b.cyl(wheel, 0.028, 0.028, 0.84, mMat(0xd8b25e, 0.3, 0.85), 0, 0, 0, 6);
    spoke.rotation.z = i * Math.PI / 5;
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    b.cyl(b.group, 0.06, 0.06, 0.14, mMat(0x3d454e, 0.4, 0.8),
      vx + Math.cos(a) * 0.98, 1.5 + Math.sin(a) * 0.98, z0 + 0.86, 8).rotation.x = Math.PI / 2;
  }
  b.col(vx, z0 + 0.5, 1.7, 0.4, 0, true);
  // manager's office behind glass
  b.wall(x0 + 4.2, z0, x0 + 4.2, counterZ, 0, 3.0, b.pal.wall2, [{ at: 3.2, w: 1.0, door: true, open: 0.2 }]);
  b.desk(x0 + 2.1, z0 + 1.4, 0, 0, "bank-office", true);
  b.armchair(x0 + 1.2, z0 + 3.2, 0, 0.6, "bank-office", 0x1d3a2a);
  b.armchair(x0 + 3.1, z0 + 3.2, 0, -0.6, "bank-office", 0x1d3a2a);
  b.bookshelf(x0 + 0.35, z0 + 1.6, 0, Math.PI / 2, 1.4);
  b.plant(x0 + 3.7, z0 + 0.6, 0, 1.2);
  // security guard post by the door
  b.anchor("guard", doorX + 2.0, z1 - 1.1, 0, Math.PI + 0.4, "bank");
  b.anchor("stand", 0, z1 - 2.6, 0, 0, "bank");
  b.lamp(0, 1.5, 0, 0xf2f6ff, 14, false);
  b.lamp(0, z0 + 2, 0, 0xf2f6ff, 10, false);
  b.ceilingFan(0, 2.6, 0, 5);
  void r;
  return {
    doorX, z1, W, D, counterX: tellers[1] as number, counterZ,
    restricted: { x: 0, z: (z0 + counterZ - 0.6) / 2, hw: W / 2, hd: (counterZ - 0.6 - z0) / 2, label: "behind the bank counter" },
  };
}

function hospitalLayout(b: B, rec: BuildingRec) {
  const W = 18, D = 13;
  const doorX = -4;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.3, doorX, 2.6, true);
  b.floor("Mapokezi · Reception & waiting", "hospital", (x0 + 1) / 2, 0, 1 - x0 + 0.0, D, 0, "shop");
  b.floor("Wodi · Ward", "ward", (1 + x1) / 2, (z0 + 1.4) / 2, x1 - 1, 1.4 - z0, 0, "tiles-blue");
  b.floor("Chumba cha daktari · Consultation", "consult", (1 + x1) / 2, (1.4 + z1) / 2, x1 - 1, z1 - 1.4, 0, "shop");
  b.wall(1, z0, 1, z1, 0, 3.3, b.pal.wall2, [
    { at: 2.6, w: 1.5, door: true, open: 0.7 },
    { at: D - 2.6, w: 1.2, door: true, open: 0.3 },
  ]);
  b.wall(1, 1.4, x1, 1.4, 0, 3.3, b.pal.wall2, [{ at: 2.0, w: 1.1, door: true, open: 0.4 }]);
  // reception counter + triage
  counterUnit(b, x0 + 3.2, z0 + 1.6, 0, 0, 4.2, "hospital", { color: 0x0e7c86, till: false });
  const sign = b.plane(b.group, 6.5, 0.95,
    stdMat({
      map: signTexture("HOSPITALI YA BONGO", "#f2f4f6", "#b91c1c", "DHARURA · EMERGENCY · 24 SAA"),
      emissive: 0xffffff, emissiveIntensity: 0.35,
      emissiveMap: signTexture("HOSPITALI YA BONGO", "#f2f4f6", "#b91c1c", "DHARURA · EMERGENCY · 24 SAA"),
    }), x0 + 3.2, 2.85, z0 + 0.2);
  void sign;
  const crossM = stdMat({ color: 0xd92323, emissive: 0xd92323, emissiveIntensity: 0.6 });
  b.box(b.group, 0.22, 0.75, 0.08, crossM, doorX, 2.95, z1 - 0.2, 0, false);
  b.box(b.group, 0.75, 0.22, 0.08, crossM, doorX, 2.95, z1 - 0.2, 0, false);
  benchSeats(b, x0 + 2.6, z1 - 1.4, 0, Math.PI, "hospital", 5, 0x0e7c86);
  benchSeats(b, x0 + 0.7, 0.6, 0, Math.PI / 2, "hospital", 5, 0x0e7c86);
  benchSeats(b, -1.2, z1 - 1.4, 0, Math.PI, "hospital", 4, 0x0e7c86);
  b.tvUnit(0.5, z1 - 3.2, 0, -Math.PI / 2, true, 1.15);
  // wheelchair + stretcher
  {
    const g = b.sub(doorX + 2.4, z1 - 1.2, 0, 0.5);
    for (const s of [-0.3, 0.3]) {
      const wheel = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.31, 0.025, 8, 22)), mMat(0x2c3238, 0.6));
      wheel.position.set(s, 0.31, -0.08); wheel.rotation.y = Math.PI / 2; g.add(wheel);
      const small = new THREE.Mesh(b.geo(new THREE.TorusGeometry(0.1, 0.02, 8, 16)), mMat(0x2c3238, 0.6));
      small.position.set(s, 0.1, 0.34); small.rotation.y = Math.PI / 2; g.add(small);
    }
    b.box(g, 0.5, 0.07, 0.5, mMat(0x232a33, 0.85), 0, 0.5, 0);
    b.box(g, 0.5, 0.55, 0.07, mMat(0x232a33, 0.85), 0, 0.82, -0.26);
  }
  // ward: beds in two rows with curtains between
  for (let i = 0; i < 4; i++) {
    hospitalBed(b, 3.2 + i * 1.75, z0 + 1.45, 0, 0, "ward");
    if (i < 3) {
      const cx = 3.2 + i * 1.75 + 0.88;
      const rod = b.cyl(b.group, 0.016, 0.016, 2.2, mMat(0xc9d2d8, 0.3, 0.85), cx, 2.35, z0 + 1.45, 6);
      rod.rotation.x = Math.PI / 2;
      const geo = b.geo(new THREE.PlaneGeometry(1.5, 1.95, 12, 1));
      const cp = geo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < cp.count; k++) cp.setZ(k, Math.sin((cp.getX(k) + 0.7) * 14) * 0.06);
      geo.computeVertexNormals();
      const cur = new THREE.Mesh(geo, stdMat({
        color: 0xbfe0d8, roughness: 1, side: THREE.DoubleSide,
      }));
      cur.position.set(cx, 1.38, z0 + 1.1); cur.rotation.y = Math.PI / 2;
      b.group.add(cur);
    }
  }
  for (let i = 0; i < 3; i++) hospitalBed(b, 3.6 + i * 1.9, 0.2, 0, Math.PI, "ward");
  b.anchor("nurse", 5.2, z0 + 3.2, 0, Math.PI, "ward");
  b.anchor("nurse", 7.4, -0.6, 0, 0, "ward");
  // consultation: desk, examination couch, chart, sink
  b.desk(3.4, z1 - 1.2, 0, Math.PI, "consult", true);
  b.chairAt(b.group, 3.4, z1 - 2.6, 0);
  b.anchor("patient-chair", 3.4, z1 - 2.6, 0, 0, "consult", 0.47);
  hospitalBed(b, x1 - 1.4, z1 - 2.2, 0, Math.PI / 2, "consult");
  const chart = cached("eyechart", () => canvasTex(200, 280, (c, cw, ch) => {
    c.fillStyle = "#fdfdf8"; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#14161a"; c.textAlign = "center";
    const rows = ["E", "F P", "T O Z", "L P E D", "P E C F D", "E D F C Z P"];
    rows.forEach((s, i) => {
      c.font = `900 ${64 - i * 9}px Archivo, Arial`;
      c.fillText(s, cw / 2, 62 + i * 40);
    });
    c.fillStyle = "#c2202e"; c.fillRect(10, ch - 16, cw - 20, 5);
  }));
  const ch = b.plane(b.group, 0.62, 0.88, texMat(chart, 0.85), 5.6, 1.9, z1 - 0.16);
  ch.rotation.y = Math.PI;
  shelfUnit(b, x1 - 0.42, 3.4, 0, -Math.PI / 2, 2.6, "pharmacy", "consult");
  b.poster(x0 + 0.16, z1 - 2.6, 0, Math.PI / 2, 2, 0.8);
  b.clock(0.84, -1.5, 0, -Math.PI / 2);
  b.lamp(x0 + 4, 0, 0, 0xf2f8ff, 14, false);
  b.lamp((1 + x1) / 2, (z0 + 1.4) / 2, 0, 0xf2f8ff, 12, false);
  b.lamp((1 + x1) / 2, (1.4 + z1) / 2, 0, 0xf2f8ff, 11, false);
  b.ceilingFan(x0 + 4, 1.5, 0, 6);
  void rec;
  return { doorX, z1, W, D, counterX: x0 + 3.2, counterZ: z0 + 1.6 };
}

function policeLayout(b: B, rec: BuildingRec) {
  const W = 17, D = 12.5;
  const doorX = -3.6;
  const { x0, x1, z0, z1 } = shell(b, W, D, 3.3, doorX, 2.2, true);
  b.floor("Kituo cha Polisi · Front desk", "police", (x0 + 2) / 2, 0, 2 - x0, D, 0, "terrazzo");
  b.floor("Mahabusu · Cells", "cells", (2 + x1) / 2, (z0 + 0.6) / 2, x1 - 2, 0.6 - z0, 0, "concrete");
  b.floor("Ofisi · Offices", "police-office", (2 + x1) / 2, (0.6 + z1) / 2, x1 - 2, z1 - 0.6, 0, "terrazzo");
  b.wall(2, z0, 2, z1, 0, 3.3, b.pal.wall2, [
    { at: 2.4, w: 1.15, door: true, open: 0.15 },
    { at: D - 2.4, w: 1.15, door: true, open: 0.4 },
  ]);
  b.wall(2, 0.6, x1, 0.6, 0, 3.3, b.pal.wall2, [{ at: 1.6, w: 1.1, door: true, open: 0.2 }]);
  // front desk, high counter, occurrence book, radio
  counterUnit(b, x0 + 3.4, z0 + 2.0, 0, 0, 5.0, "police", { color: 0x2c3a52, till: false });
  {
    const g = b.sub(x0 + 3.4, z0 + 2.0, 0, 0);
    b.box(g, 0.62, 0.09, 0.46, mMat(0x7a1d24, 0.8), -0.8, 1.14, 0.05, 0.12);  // occurrence book
    b.box(g, 0.56, 0.03, 0.4, mMat(0xf6f2e6, 0.9), -0.8, 1.2, 0.05, 0.12);
    b.box(g, 0.34, 0.18, 0.26, mMat(0x1c222a, 0.6), 0.9, 1.19, -0.08);        // radio set
    const led = b.box(g, 0.04, 0.04, 0.02,
      stdMat({ color: 0xff3524, emissive: 0xff3524, emissiveIntensity: 2 }),
      0.78, 1.24, 0.06, 0, false);
    b.updaters.push((_dt, t) => {
      (led.material as THREE.MeshStandardMaterial).emissiveIntensity = Math.sin(t * 4) > 0 ? 2.4 : 0.2;
    });
    const aerial = b.cyl(g, 0.006, 0.01, 1.1, mMat(0x3d454e, 0.5), 1.05, 1.8, -0.16, 4);
    aerial.rotation.z = 0.12;
  }
  const sign = b.plane(b.group, 6.8, 0.95,
    stdMat({
      map: signTexture("KITUO CHA POLISI", "#123a7a", "#ffffff", "BONGO CITY · HUDUMA KWA WANANCHI · 999"),
      emissive: 0xffffff, emissiveIntensity: 0.35,
      emissiveMap: signTexture("KITUO CHA POLISI", "#123a7a", "#ffffff", "BONGO CITY · HUDUMA KWA WANANCHI · 999"),
    }), x0 + 3.4, 2.85, z0 + 0.2);
  void sign;
  // Tanzania flag + portrait + wanted posters
  {
    const pole = b.cyl(b.group, 0.025, 0.035, 2.6, mMat(0xc9d2d8, 0.35, 0.8), x0 + 0.7, 1.3, z0 + 0.7, 8);
    void pole;
    const flagTex = cached("tzflag", () => canvasTex(288, 192, (c, cw, ch) => {
      c.fillStyle = "#1eb53a"; c.fillRect(0, 0, cw, ch);
      c.fillStyle = "#00a3dd"; c.beginPath(); c.moveTo(cw, 0); c.lineTo(cw, ch); c.lineTo(0, ch); c.fill();
      c.strokeStyle = "#fcd116"; c.lineWidth = 46;
      c.beginPath(); c.moveTo(-8, ch + 8); c.lineTo(cw + 8, -8); c.stroke();
      c.strokeStyle = "#111418"; c.lineWidth = 30;
      c.beginPath(); c.moveTo(-8, ch + 8); c.lineTo(cw + 8, -8); c.stroke();
    }));
    const flagGeo = b.geo(new THREE.PlaneGeometry(1.25, 0.84, 10, 4));
    const flag = dyn(new THREE.Mesh(flagGeo, stdMat({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 })));
    flag.position.set(x0 + 1.36, 2.15, z0 + 0.7);
    b.group.add(flag);
    const base = (flagGeo.attributes.position as THREE.BufferAttribute).array.slice();
    b.updaters.push((_dt, t) => {
      const pos = flagGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pos.count; k++) {
        const bx = base[k * 3] as number;
        pos.setZ(k, Math.sin(t * 2.2 + bx * 4.5) * 0.07 * (bx + 0.62));
      }
      pos.needsUpdate = true;
    });
  }
  const wanted = cached("wanted", () => canvasTex(384, 256, (c, cw, ch) => {
    c.fillStyle = "#d8cfbc"; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#2c3238"; c.font = "900 26px Archivo, Arial"; c.textAlign = "center";
    c.fillText("WANATAFUTWA · WANTED", cw / 2, 36);
    const names = ["\"MWEWE\"", "\"CHUI\"", "\"KIFARU\""];
    names.forEach((n, i) => {
      const x = 24 + i * 122;
      c.fillStyle = "#fdfaf0"; c.fillRect(x, 54, 106, 178);
      c.fillStyle = "#8a949c"; c.fillRect(x + 10, 66, 86, 96);
      c.fillStyle = "#5c3a20"; c.beginPath(); c.arc(x + 53, 104, 24, 0, 7); c.fill();
      c.fillStyle = "#14100c"; c.beginPath(); c.arc(x + 53, 96, 25, Math.PI, 0); c.fill();
      c.fillStyle = ["#23272e", "#7a1d24", "#1d3a2a"][i] as string;
      c.beginPath(); c.roundRect(x + 22, 128, 62, 40, 8); c.fill();
      c.fillStyle = "#c2202e"; c.font = "900 17px Archivo, Arial";
      c.fillText(n, x + 53, 190);
      c.fillStyle = "#2c3238"; c.font = "800 12px Archivo, Arial";
      c.fillText("ZAWADI TZS 500,000", x + 53, 214);
    });
  }));
  const wp = b.plane(b.group, 1.9, 1.27, texMat(wanted, 0.9), x0 + 0.16, 1.85, 1.2);
  wp.rotation.y = Math.PI / 2;
  benchSeats(b, x0 + 0.7, z1 - 2.2, 0, Math.PI / 2, "police", 5, 0x2c3a52);
  benchSeats(b, -0.6, z1 - 0.75, 0, Math.PI, "police", 4, 0x2c3a52);
  b.desk(0.4, z0 + 1.3, 0, 0, "police", true);
  b.clock(x0 + 3.4, z0 + 0.16, 0, 0);
  // cells: three, with benches, blankets and a bucket
  for (let i = 0; i < 3; i++) {
    const cx0 = 2.4 + i * ((x1 - 2.6) / 3), cx1 = cx0 + (x1 - 2.6) / 3 - 0.15;
    cellBars(b, cx0, 0.2, cx1, 0.2, 0);
    if (i > 0) b.wall(cx0 - 0.08, z0, cx0 - 0.08, 0.2, 0, 3.0, "#b9b2a2");
    // cell door with a heavy lock
    b.box(b.group, 0.16, 0.22, 0.1, mMat(0x3d454e, 0.4, 0.8), cx0 + 0.55, 1.15, 0.2);
    const bench = b.box(b.group, cx1 - cx0 - 0.5, 0.14, 0.75, mMat(0x9a938a, 0.95), (cx0 + cx1) / 2, 0.42, z0 + 0.55);
    void bench;
    b.box(b.group, cx1 - cx0 - 0.7, 0.42, 0.6, mMat(0x8a8478, 0.95), (cx0 + cx1) / 2, 0.21, z0 + 0.55);
    b.box(b.group, 1.1, 0.09, 0.66, texMat(kangaTex(i + 2), 1), cx0 + 0.85, 0.53, z0 + 0.55, 0.06);
    b.anchor("cell-bed", cx0 + 0.85, z0 + 0.55, 0, Math.PI / 2, "cells", 0.52);
    b.anchor("cell-sit", cx1 - 0.6, z0 + 0.62, 0, 0, "cells", 0.5);
    b.anchor("cell-stand", (cx0 + cx1) / 2, -0.5, 0, 0, "cells");
    b.cyl(b.group, 0.16, 0.13, 0.28, mMat(0x3d5a6e, 0.7), cx1 - 0.35, 0.14, z0 + 0.4, 12);
    b.col((cx0 + cx1) / 2, z0 + 0.55, (cx1 - cx0) / 2 - 0.2, 0.4, 0);
    const num = b.plane(b.group, 0.5, 0.3, texMat(signTexture(`SEL ${i + 1}`, "#2c3238", "#f5d76e"), 0.7),
      (cx0 + cx1) / 2, 2.7, 0.28);
    void num;
  }
  // offices: desks, evidence shelf, map of the district on the wall
  for (let i = 0; i < 3; i++) b.desk(3.6 + i * 2.2, z1 - 1.3, 0, Math.PI, "police-office", true);
  b.desk(x1 - 1.6, 2.4, 0, -Math.PI / 2, "police-office", true);
  const mapTex = cached("districtmap", () => canvasTex(512, 384, (c, cw, ch) => {
    c.fillStyle = "#e8e2d2"; c.fillRect(0, 0, cw, ch);
    c.fillStyle = "#14586e"; c.fillRect(cw * 0.78, 0, cw * 0.22, ch);
    c.fillStyle = "#cbb483"; c.fillRect(cw * 0.75, 0, 14, ch);
    c.strokeStyle = "#9aa4ac"; c.lineWidth = 7;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40 + i * 82, 0); c.lineTo(40 + i * 82, ch); c.stroke(); }
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 30 + i * 66); c.lineTo(cw * 0.78, 30 + i * 66); c.stroke(); }
    c.fillStyle = "#6e5a36"; c.fillRect(196, 160, 62, 62);
    c.fillStyle = "#2c3238"; c.font = "900 17px Archivo, Arial"; c.textAlign = "center";
    c.fillText("KARIAKOO", 227, 195);
    c.fillText("POSTA", 90, 80); c.fillText("UPANGA", 270, 70);
    c.fillText("PWANI", 372, 200); c.fillText("BANDARI", 360, 340);
    c.fillStyle = "#c2202e";
    const r2 = mulberry(4);
    for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(40 + r2() * 330, 30 + r2() * 330, 6, 0, 7); c.fill(); }
    c.fillStyle = "#123a7a"; c.font = "900 22px Archivo, Arial"; c.textAlign = "left";
    c.fillText("BONGO CITY — RAMANI YA DORIA", 16, 28);
  }));
  const mp = b.plane(b.group, 2.7, 2.0, texMat(mapTex, 0.85), 5.4, 1.9, 0.76);
  void mp;
  shelfUnit(b, x1 - 0.42, z1 - 2.0, 0, -Math.PI / 2, 2.4, "general", "police-office");
  b.bookshelf(2.5, z1 - 1.2, 0, Math.PI / 2, 1.6);
  b.lamp(x0 + 4, 0.5, 0, 0xf2f6ff, 13, false);
  b.lamp((2 + x1) / 2, (0.6 + z1) / 2, 0, 0xf2f6ff, 11, false);
  b.lamp((2 + x1) / 2, z0 + 2.4, 0, 0xd8e4f0, 8, false);
  b.ceilingFan(x0 + 4, 1.5, 0, 6);
  b.anchor("guard", doorX + 2.2, z1 - 1.2, 0, Math.PI + 0.3, "police");
  void rec;
  return {
    doorX, z1, W, D, counterX: x0 + 3.4, counterZ: z0 + 2.0,
    restricted: { x: (2 + x1) / 2, z: 0, hw: (x1 - 2) / 2, hd: D / 2, label: "the cells and offices" },
  };
}

// ======================================================================
// INTERIOR LIFE — routines, poses, navigation, reactions
// ======================================================================
export interface Line { sw: string; en: string }
const L = (sw: string, en: string): Line => ({ sw, en });
export const IN_LINES = {
  greetFriendly: [
    L("Karibu sana nyumbani!", "You are very welcome in our home!"),
    L("Mambo vipi, rafiki? Kaa chini!", "How are you, my friend? Sit down!"),
    L("Karibu, chai iko tayari!", "Welcome, the tea is ready!"),
    L("Aisee, umefika! Karibu sana.", "Hey, you made it! Come in, come in."),
  ],
  surprised: [
    L("Wewe ni nani?!", "Who are you?!"),
    L("Jamani! Unafanya nini hapa?", "Goodness! What are you doing in here?"),
    L("Hii ni nyumba ya watu, bwana!", "This is somebody's home, mister!"),
    L("Umeingiaje hapa?", "How did you get in here?"),
  ],
  warn: [
    L("Toka sasa hivi, au napiga simu polisi!", "Get out right now, or I am calling the police!"),
    L("Nimesema toka! Usinijaribu!", "I said leave! Do not test me!"),
    L("Mama, lete simu yangu haraka!", "Mama, bring my phone, quickly!"),
  ],
  scream: [
    L("MWIZI! MWIZI NYUMBANI!", "Thief! There is a thief in the house!"),
    L("Msaada! Mtu ameimgia ndani!", "Help! Someone has broken in!"),
    L("Polisi! Piga simu polisi!", "Police! Call the police!"),
  ],
  sleepWake: [
    L("Nini hicho...? Nani yuko hapo?", "What was that...? Who is there?"),
    L("Baba, umesikia hiyo sauti?", "Baba, did you hear that noise?"),
  ],
  shopGreet: [
    L("Karibu dukani! Nikusaidie nini?", "Welcome to the shop! How can I help you?"),
    L("Karibu sana, kila kitu kipo!", "Welcome, we have everything here!"),
    L("Mambo! Angalia pole pole.", "Hello! Take your time and look around."),
  ],
  bankGreet: [
    L("Karibu Benki ya Bongo. Nikuhudumie vipi?", "Welcome to Bongo Bank. How may I serve you?"),
    L("Habari yako, karibu benki.", "Good day, welcome to the bank."),
  ],
  guardWarn: [
    L("Simama! Hapo ni kwa wafanyakazi tu!", "Stop! That area is for staff only!"),
    L("Rudi nyuma, tafadhali!", "Step back, please!"),
    L("Unataka nini huko ndani?", "What do you want back there?"),
  ],
  nurse: [
    L("Karibu hospitali. Unaumwa nini?", "Welcome to the hospital. What is troubling you?"),
    L("Kaa pale, daktari atakuita.", "Sit over there, the doctor will call you."),
  ],
  officer: [
    L("Karibu kituoni. Una shida gani?", "Welcome to the station. What is your problem?"),
    L("Simama pale, eleza pole pole.", "Stand there and explain slowly."),
  ],
  reception: [
    L("Karibu sana! Nikusaidie nini?", "You are very welcome! How can I help?"),
    L("Habari yako, karibu.", "Good day to you, welcome."),
  ],
  cooking: [L("Pilau inakolea leo…", "The pilau is coming along nicely today…"), L("Chumvi kidogo tu.", "Just a little salt."), L("Watoto, chakula karibu!", "Children, food is almost ready!")],
  tv: [L("GOLI! Bongo FC!", "Goal! Bongo FC!"), L("Refa huyo jamani…", "That referee, honestly…"), L("Habari za leo zinasemaje?", "What is the news saying today?")],
  kids: [L("Mimi ni dereva wa daladala!", "I am the daladala driver!"), L("Hapana, mimi ndiye konda!", "No, I am the conductor!"), L("Tena! Tena!", "Again! Again!")],
  elder: [L("Zamani Kariakoo ilikuwa ndogo…", "In my day Kariakoo was small…"), L("Chai yangu iko wapi?", "Where is my tea?")],
  phone: [L("Ndiyo, niko nyumbani sasa.", "Yes, I am at home now."), L("Tuma kwa simu pesa, tafadhali.", "Send it by mobile money, please."), L("Kesho tutaonana Kariakoo.", "We will meet in Kariakoo tomorrow.")],
  shower: [L("♪ Maji baridi, maji safi ♪", "Cold water, clean water…"), L("Brrr! Maji ya baridi leo!", "Brrr! The water is cold today!")],
  work: [L("Ripoti hii lazima iishe leo.", "This report has to finish today."), L("Mkutano saa nne, usisahau.", "Meeting at ten, do not forget.")],
  queue: [L("Foleni ndefu leo jamani.", "The queue is long today."), L("Dirisha la pili linaenda haraka.", "Window two is moving faster.")],
  patient: [L("Daktari amesema nipumzike.", "The doctor said I should rest."), L("Nimeanza kupona, asante Mungu.", "I am getting better, thank God.")],
  cell: [L("Mimi sikufanya chochote!", "I did not do anything!"), L("Naomba maji, afande.", "Some water please, officer."), L("Familia yangu inakuja kesho.", "My family is coming tomorrow.")],
  alarm: [L("Kengele! Mtu ameingia!", "The alarm! Someone has broken in!")],
};

const bubbleCacheIn = new Map<string, THREE.Texture>();
export function bubbleTexture(text: string): THREE.Texture {
  const hit = bubbleCacheIn.get(text); if (hit) return hit;
  const tex = canvasTex(320, 84, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "rgba(252,250,244,0.97)";
    c.beginPath(); c.roundRect(6, 4, w - 12, 56, 16); c.fill();
    c.beginPath(); c.moveTo(w / 2 - 9, 58); c.lineTo(w / 2 + 9, 58); c.lineTo(w / 2, 80); c.fill();
    c.fillStyle = "#17202a"; c.textAlign = "center"; c.textBaseline = "middle";
    let size = 27; c.font = `800 ${size}px Archivo, Arial, sans-serif`;
    while (c.measureText(text).width > w - 36 && size > 13) { size -= 2; c.font = `800 ${size}px Archivo, Arial, sans-serif`; }
    c.fillText(text, w / 2, 33);
  });
  bubbleCacheIn.set(text, tex);
  return tex;
}
export function sayIn(n: InNpc, text: string, dur = 2.6) {
  const m = n.bubble.material as THREE.SpriteMaterial;
  m.map = bubbleTexture(text); m.opacity = 1; m.needsUpdate = true;
  n.bubble.visible = true; n.bubbleT = dur;
}

function uniform(fig: FigureLike, top: number, bottom: number) {
  const chest = fig.torso.children[0] as THREE.Mesh | undefined;
  if (chest) chest.material = mMat(top, 0.9);
  const pelvis = fig.hips.children[0] as THREE.Mesh | undefined;
  if (pelvis) pelvis.material = mMat(bottom, 0.9);
}

export interface NpcSpec {
  name: string; role: string; child?: boolean; elder?: boolean; female?: boolean;
  police?: boolean; uniform?: [number, number]; staff?: boolean;
  prefer: string[]; roomHint?: string;
}

function makeInNpc(b: B, spec: NpcSpec): InNpc {
  const fig = b.ctx.makeFigure(spec.police ? "police" : "civ");
  if (spec.uniform) uniform(fig, spec.uniform[0], spec.uniform[1]);
  dyn(fig.group);
  if (spec.child) fig.group.scale.multiplyScalar(0.68);
  fig.umbrella.visible = false;
  b.root.add(fig.group);
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 }));
  bubble.scale.set(2.3, 0.62, 1);
  bubble.position.y = spec.child ? 2.9 : 2.3;
  bubble.visible = false;
  fig.group.add(bubble);
  return {
    fig, name: spec.name, role: spec.role, child: !!spec.child, elder: !!spec.elder,
    x: 0, z: 0, y: 0, heading: 0, speed: 0, phase: b.r() * 6.28, blend: 0,
    activity: "stand", anchor: null, state: "do", timer: 0, actT: 18 + b.r() * 40,
    seed: b.r() * 100, bubble, bubbleT: 0, path: [], homeRoom: spec.roomHint ?? "",
    asleep: false, staff: !!spec.staff, nextAct: "", nextAnchor: null,
  };
}

const ACT_ANCHORS: Record<string, string[]> = {
  sleep: ["bed"], cook: ["stove"], wash: ["sink"], chop: ["counter"], eat: ["dining"],
  tv: ["sofa", "bench"], talk: ["stand", "sofa"], phone: ["stand", "sofa", "balcony"],
  play: ["play"], homework: ["desk"], shower: ["shower"], basin: ["basin"],
  dresser: ["dresser"], balcony: ["balcony", "stand"], sweep: ["stand"],
  work: ["computer", "desk"], till: ["till"], queue: ["queue"], browse: ["shelf", "rack"],
  guard: ["guard"], reception: ["reception"], nurse: ["nurse"], patient: ["bed", "bench"],
  cell: ["cell-bed", "cell-sit", "cell-stand"], sewing: ["sewing"], barber: ["barber-stand"],
  haircut: ["barber"], meeting: ["meeting"], stand: ["stand"], sit: ["sofa", "bench", "dining"],
  grill: ["grill"], serve: ["serve", "stand"], consult: ["computer"], changing: ["changing"],
};

function claimAnchor(b: B, activity: string, roomHint = ""): Anchor | null {
  const kinds = ACT_ANCHORS[activity] ?? ["stand"];
  let pool = b.anchors.filter((a) => !a.taken && kinds.includes(a.kind));
  if (roomHint) {
    const hinted = pool.filter((a) => a.room.startsWith(roomHint) || roomHint.startsWith(a.room));
    if (hinted.length) pool = hinted;
  }
  if (!pool.length) return null;
  const a = pool[Math.floor(b.r() * pool.length)] as Anchor;
  a.taken = true;
  return a;
}

function placeAtAnchor(n: InNpc, a: Anchor, activity: string) {
  n.anchor = a; n.activity = activity;
  n.x = a.x; n.z = a.z; n.y = a.y; n.heading = a.heading;
  n.asleep = activity === "sleep" || (activity === "patient" && a.kind === "bed") || (activity === "cell" && a.kind === "cell-bed");
  n.state = n.asleep ? "sleep" : "do";
  n.path = [];
}

// ---------- poses ----------
function resetPose(f: FigureLike) {
  f.group.rotation.set(0, f.group.rotation.y, 0);
  f.hips.position.y = 0.98; f.hips.rotation.set(0, 0, 0);
  f.torso.rotation.set(0, 0, 0); f.headG.rotation.set(0, 0, 0);
  for (const a of f.arms) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); }
  for (const l of f.legs) { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }
  f.phone.visible = false;
}
function sitPose(f: FigureLike, seatY: number, relax = 0) {
  f.hips.position.y = seatY + 0.14;
  f.legs.forEach((leg, i) => {
    leg.hip.rotation.x = -1.48 + relax * 0.12;
    leg.hip.rotation.z = (i === 0 ? -1 : 1) * (0.06 + relax * 0.1);
    leg.knee.rotation.x = 1.42 - relax * 0.25;
  });
  f.torso.rotation.x = -relax * 0.14;
}
function walkPose(f: FigureLike, phase: number, blend: number, hurry = 0) {
  const amp = (0.58 + hurry * 0.4) * blend;
  f.legs.forEach((leg, i) => {
    const ph = phase + (i === 0 ? 0 : Math.PI);
    leg.hip.rotation.x = Math.sin(ph) * amp;
    leg.knee.rotation.x = Math.max(0, -Math.sin(ph - 0.7)) * amp * 1.3 + 0.05 * blend;
  });
  f.arms.forEach((arm, i) => {
    const ph = phase + (i === 0 ? Math.PI : 0);
    arm.sh.rotation.x = Math.sin(ph) * amp * 0.8;
    arm.sh.rotation.z = (i === 0 ? -1 : 1) * 0.11;
    arm.el.rotation.x = -(0.3 + Math.max(0, Math.sin(ph)) * 0.45) * (0.3 + blend * 0.7);
  });
  f.hips.position.y = 0.98 + Math.abs(Math.cos(phase)) * 0.07 * blend - 0.02 * blend;
  f.hips.rotation.y = Math.sin(phase) * 0.09 * blend;
  f.torso.rotation.x = (0.07 + hurry * 0.18) * blend;
  f.torso.rotation.y = -Math.sin(phase) * 0.12 * blend;
}

export function poseNpc(n: InNpc, t: number) {
  const f = n.fig;
  const s = n.seed;
  const a0 = f.arms[0] as FigureLike["arms"][number];
  const a1 = f.arms[1] as FigureLike["arms"][number];
  if (n.state === "walk" || n.state === "flee") {
    resetPose(f);
    walkPose(f, n.phase, Math.max(n.blend, 0.4), n.state === "flee" ? 1 : 0);
    if (n.state === "flee") { a0.sh.rotation.z = -0.55; a1.sh.rotation.z = 0.55; f.headG.rotation.y = Math.sin(t * 6 + s) * 0.4; }
    if (n.elder) f.torso.rotation.x += 0.16;
    return;
  }
  resetPose(f);
  const act = n.state === "react" ? "react" : n.state === "call" ? "callpolice"
    : n.state === "greet" ? "greet" : n.activity;
  const seatY = n.anchor?.bedY ?? 0.47;
  const breathe = Math.sin(t * 1.7 + s) * 0.01;
  switch (act) {
    case "sleep": case "patient": case "cell": {
      if (n.asleep) {
        // lying in bed, breathing slowly, one arm over the blanket
        f.hips.position.y = 0.98;
        a0.sh.rotation.set(0.25, 0, -0.5); a0.el.rotation.x = -0.5;
        a1.sh.rotation.set(-0.15, 0, 0.35); a1.el.rotation.x = -1.1 + Math.sin(t * 0.9 + s) * 0.06;
        f.legs[0]!.hip.rotation.x = 0.06; f.legs[1]!.knee.rotation.x = 0.18;
        f.headG.rotation.z = 0.32; f.headG.rotation.y = 0.25;
        f.torso.rotation.x = Math.sin(t * 0.95 + s) * 0.025;
        return;
      }
      if (n.anchor?.kind === "cell-sit" || act === "patient") { sitPose(f, seatY, 0.5); f.torso.rotation.x = 0.18; f.headG.rotation.x = 0.24; a0.el.rotation.x = -0.9; a1.el.rotation.x = -0.9; return; }
      // standing at the bars, hands gripping them
      a0.sh.rotation.set(-1.15, 0, -0.4); a1.sh.rotation.set(-1.3, 0, 0.4);
      a0.el.rotation.x = -0.25; a1.el.rotation.x = -0.2;
      f.torso.rotation.x = 0.1; f.headG.rotation.y = Math.sin(t * 0.5 + s) * 0.2;
      return;
    }
    case "cook": case "grill": {
      f.torso.rotation.x = 0.16 + breathe;
      // right arm stirring the sufuria in circles
      a1.sh.rotation.x = -0.85 + Math.sin(t * 3.4 + s) * 0.14;
      a1.sh.rotation.z = 0.25 + Math.cos(t * 3.4 + s) * 0.16;
      a1.el.rotation.x = -0.55 + Math.cos(t * 3.4 + s) * 0.18;
      a0.sh.rotation.x = -0.7; a0.el.rotation.x = -0.35;
      f.headG.rotation.x = 0.32;
      f.hips.rotation.y = Math.sin(t * 1.7 + s) * 0.07;
      if (Math.sin(t * 0.4 + s) > 0.88) { a1.sh.rotation.x = -1.5; a1.el.rotation.x = -1.9; f.headG.rotation.x = 0.1; } // tasting
      return;
    }
    case "chop": case "wash": {
      f.torso.rotation.x = 0.2;
      a1.sh.rotation.x = -0.8 + Math.abs(Math.sin(t * (act === "chop" ? 7 : 3) + s)) * 0.22;
      a1.el.rotation.x = -0.5;
      a0.sh.rotation.x = -0.75; a0.el.rotation.x = -0.4 + Math.sin(t * 3 + s) * 0.12;
      f.headG.rotation.x = 0.36;
      return;
    }
    case "eat": {
      sitPose(f, seatY);
      f.torso.rotation.x = 0.14;
      const bite = Math.max(0, Math.sin(t * 1.5 + s));
      a1.sh.rotation.x = -0.75 - bite * 0.25;
      a1.el.rotation.x = -0.7 - bite * 1.35;
      a0.sh.rotation.x = -0.65; a0.el.rotation.x = -0.85;
      f.headG.rotation.x = 0.28 - bite * 0.16;
      f.headG.rotation.y = Math.sin(t * 0.6 + s) * 0.24;
      return;
    }
    case "tv": {
      sitPose(f, seatY, 1);
      a0.sh.rotation.set(-0.2, 0, -0.42); a0.el.rotation.x = -0.5;
      a1.sh.rotation.set(-0.35, 0, 0.3); a1.el.rotation.x = -1.0;
      f.headG.rotation.y = Math.sin(t * 0.35 + s) * 0.1;
      const cheer = Math.sin(t * 0.23 + s * 3);
      if (cheer > 0.93) { // GOLI!
        a0.sh.rotation.set(-2.8, 0, -0.3); a1.sh.rotation.set(-2.8, 0, 0.3);
        f.torso.rotation.x = -0.1 + Math.sin(t * 14) * 0.05;
        f.headG.rotation.x = -0.2;
      } else if (cheer < -0.9) { f.torso.rotation.x = 0.16; f.headG.rotation.x = 0.3; }
      return;
    }
    case "play": {
      // kids on the mkeka, cross-legged, driving toy daladala
      f.hips.position.y = 0.34;
      f.legs.forEach((leg, i) => {
        leg.hip.rotation.x = -1.35; leg.hip.rotation.z = (i === 0 ? -1 : 1) * 0.85;
        leg.knee.rotation.x = 1.9;
      });
      f.torso.rotation.x = 0.34 + Math.sin(t * 2.2 + s) * 0.1;
      a1.sh.rotation.x = -1.0 + Math.sin(t * 2.6 + s) * 0.35;
      a1.el.rotation.x = -0.3;
      a0.sh.rotation.x = -0.7 + Math.cos(t * 2.2 + s) * 0.2;
      f.headG.rotation.x = 0.3; f.headG.rotation.y = Math.sin(t * 1.1 + s) * 0.35;
      return;
    }
    case "homework": case "work": case "consult": case "sewing": {
      sitPose(f, seatY);
      f.torso.rotation.x = 0.22;
      f.headG.rotation.x = act === "work" || act === "consult" ? 0.12 : 0.38;
      const speed = act === "sewing" ? 2 : 9;
      a0.sh.rotation.x = -0.72; a1.sh.rotation.x = -0.72;
      a0.el.rotation.x = -0.75 + Math.sin(t * speed + s) * 0.09;
      a1.el.rotation.x = -0.75 + Math.cos(t * speed * 1.13 + s) * 0.09;
      if (act === "homework") { a1.el.rotation.x = -0.6 + Math.sin(t * 3.2 + s) * 0.14; a0.el.rotation.x = -0.95; }
      if (Math.sin(t * 0.3 + s) > 0.92) { f.torso.rotation.x = -0.08; a0.sh.rotation.set(-2.4, 0, -0.4); a1.sh.rotation.set(-2.4, 0, 0.4); } // stretch
      return;
    }
    case "shower": {
      f.torso.rotation.x = 0.08;
      const scrub = Math.sin(t * 5.5 + s);
      a1.sh.rotation.set(-1.6 + scrub * 0.3, 0, 0.5); a1.el.rotation.x = -1.7;
      a0.sh.rotation.set(-0.5, 0, -0.3); a0.el.rotation.x = -1.2 - scrub * 0.2;
      f.headG.rotation.x = -0.14; f.hips.rotation.y = Math.sin(t * 2.2 + s) * 0.16;
      return;
    }
    case "basin": {
      f.torso.rotation.x = 0.18;
      a1.sh.rotation.x = -0.6; a1.el.rotation.x = -2.1 + Math.sin(t * 11 + s) * 0.14; // brushing teeth
      a0.sh.rotation.x = -0.55; a0.el.rotation.x = -0.5;
      f.headG.rotation.x = 0.2;
      return;
    }
    case "dresser": {
      sitPose(f, seatY);
      a1.sh.rotation.set(-1.4 + Math.sin(t * 2.4 + s) * 0.2, 0, 0.35); a1.el.rotation.x = -1.6;
      a0.sh.rotation.set(-0.4, 0, -0.2); a0.el.rotation.x = -0.8;
      f.headG.rotation.y = Math.sin(t * 0.8 + s) * 0.3;
      return;
    }
    case "phone": case "callpolice": {
      const urgent = act === "callpolice";
      f.phone.visible = true;
      a1.sh.rotation.set(-0.25, 0, 0.58); a1.el.rotation.x = -2.4;
      a0.sh.rotation.x = Math.sin(t * (urgent ? 6 : 2.4) + s) * (urgent ? 0.55 : 0.3) - 0.3;
      a0.el.rotation.x = -0.8;
      f.headG.rotation.z = 0.13;
      f.headG.rotation.y = Math.sin(t * 1.4 + s) * 0.16;
      f.torso.rotation.x = urgent ? 0.14 : 0.04;
      f.hips.rotation.y = Math.sin(t * 0.9 + s) * 0.1;
      return;
    }
    case "talk": case "meeting": case "greet": {
      if (act === "meeting") sitPose(f, seatY);
      a0.sh.rotation.x = -0.55 + Math.sin(t * 3.1 + s) * 0.32;
      a0.el.rotation.x = -0.85 + Math.cos(t * 3.7 + s) * 0.35;
      a1.sh.rotation.x = -0.4 + Math.cos(t * 2.6 + s) * 0.3;
      a1.el.rotation.x = -0.65;
      f.headG.rotation.y = Math.sin(t * 0.9 + s) * 0.16;
      f.torso.rotation.x = 0.06 + Math.sin(t * 3.1 + s) * 0.035;
      if (act === "greet") { a1.sh.rotation.set(-2.6, 0, 0.45); a1.el.rotation.x = -0.4 + Math.sin(t * 9) * 0.35; }
      return;
    }
    case "react": {
      a0.sh.rotation.set(-0.9, 0, -0.7); a1.sh.rotation.set(-1.1, 0, 0.6);
      a0.el.rotation.x = -0.4 + Math.sin(t * 7 + s) * 0.2;
      a1.el.rotation.x = -0.3 + Math.cos(t * 7.6 + s) * 0.2;
      f.torso.rotation.x = -0.06;
      f.hips.position.y = 0.97 + Math.abs(Math.sin(t * 7 + s)) * 0.03;
      return;
    }
    case "sweep": {
      f.torso.rotation.x = 0.34;
      const sway = Math.sin(t * 2.6 + s);
      f.hips.rotation.y = sway * 0.28;
      a0.sh.rotation.x = -0.85; a0.el.rotation.x = -0.35;
      a1.sh.rotation.x = -0.55 + sway * 0.18; a1.el.rotation.x = -0.9;
      f.headG.rotation.x = 0.34;
      return;
    }
    case "till": case "reception": case "serve": {
      f.torso.rotation.x = 0.08;
      const scan = Math.sin(t * 1.8 + s);
      a1.sh.rotation.x = -0.8 + scan * 0.2; a1.el.rotation.x = -0.6 - Math.abs(scan) * 0.3;
      a0.sh.rotation.x = -0.6 - scan * 0.14; a0.el.rotation.x = -0.8;
      f.headG.rotation.x = 0.2;
      f.headG.rotation.y = Math.sin(t * 0.7 + s) * 0.22;
      return;
    }
    case "browse": {
      f.torso.rotation.x = 0.1;
      const reach = Math.sin(t * 0.55 + s * 2);
      a1.sh.rotation.x = reach > 0.4 ? -1.5 : -0.5;
      a1.el.rotation.x = reach > 0.4 ? -0.25 : -1.1;
      a0.sh.rotation.x = -0.35; a0.el.rotation.x = -1.2; // basket on arm
      f.headG.rotation.x = reach > 0.4 ? -0.12 : 0.26;
      f.headG.rotation.y = Math.sin(t * 0.8 + s) * 0.3;
      return;
    }
    case "queue": {
      f.hips.rotation.y = Math.sin(t * 0.4 + s) * 0.08;
      if (Math.sin(t * 0.31 + s * 2) > 0.2) { // phone out, of course
        f.phone.visible = true;
        a0.sh.rotation.x = -0.55; a0.el.rotation.x = -1.5;
        a1.sh.rotation.x = -0.55; a1.el.rotation.x = -1.55 + Math.sin(t * 8 + s) * 0.06;
        f.headG.rotation.x = 0.42;
      } else {
        a0.sh.rotation.z = -0.16; a1.sh.rotation.z = 0.16;
        a0.el.rotation.x = -0.35; a1.el.rotation.x = -0.35;
        f.headG.rotation.y = Math.sin(t * 0.5 + s) * 0.34;
      }
      return;
    }
    case "guard": {
      f.legs[0]!.hip.rotation.z = -0.14; f.legs[1]!.hip.rotation.z = 0.14;
      a0.sh.rotation.set(-0.42, 0, -0.28); a0.el.rotation.x = -1.95; // arms folded
      a1.sh.rotation.set(-0.42, 0, 0.28); a1.el.rotation.x = -1.95;
      f.headG.rotation.y = Math.sin(t * 0.42 + s) * 0.55;
      f.torso.rotation.x = -0.03;
      return;
    }
    case "nurse": {
      f.torso.rotation.x = 0.24;
      a1.sh.rotation.x = -0.95 + Math.sin(t * 2 + s) * 0.12; a1.el.rotation.x = -0.4;
      a0.sh.rotation.x = -0.6; a0.el.rotation.x = -1.3; // clipboard
      f.headG.rotation.x = 0.3;
      return;
    }
    case "barber": {
      f.torso.rotation.x = 0.14;
      a1.sh.rotation.x = -1.25 + Math.sin(t * 4.5 + s) * 0.16; a1.el.rotation.x = -0.5;
      a0.sh.rotation.x = -1.05; a0.el.rotation.x = -0.7;
      f.headG.rotation.x = 0.28;
      f.hips.rotation.y = Math.sin(t * 0.8 + s) * 0.2;
      return;
    }
    case "haircut": {
      sitPose(f, seatY, 0.6);
      f.headG.rotation.x = 0.12 + Math.sin(t * 0.6 + s) * 0.06;
      a0.el.rotation.x = -0.7; a1.el.rotation.x = -0.7;
      return;
    }
    case "balcony": {
      if (n.anchor?.bedY) { sitPose(f, seatY, 0.8); a1.sh.rotation.x = -0.4; a1.el.rotation.x = -1.6; f.headG.rotation.y = Math.sin(t * 0.3 + s) * 0.3; return; }
      f.torso.rotation.x = 0.18; // leaning on the rail, watching the city
      a0.sh.rotation.x = -0.95; a1.sh.rotation.x = -0.95;
      a0.el.rotation.x = -0.25; a1.el.rotation.x = -0.25;
      f.headG.rotation.y = Math.sin(t * 0.28 + s) * 0.4;
      return;
    }
    default: {
      if (n.anchor && ["sofa", "bench", "dining"].includes(n.anchor.kind)) { sitPose(f, seatY, 0.6); }
      a0.sh.rotation.x = Math.sin(t * 0.8 + s) * 0.07;
      a1.sh.rotation.x = -Math.sin(t * 0.8 + s) * 0.07;
      a0.sh.rotation.z = -0.12; a1.sh.rotation.z = 0.12;
      a0.el.rotation.x = -0.3; a1.el.rotation.x = -0.3;
      f.headG.rotation.y = Math.sin(t * 0.45 + s) * 0.24;
      f.hips.position.y += breathe;
      if (n.elder) f.torso.rotation.x += 0.14;
    }
  }
}

// ---------- navigation: room centres + doorways, line-of-sight edges ----------
function losClear(b: B, x0: number, z0: number, x1: number, z1: number, y: number): boolean {
  const d = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.max(2, Math.ceil(d / 0.45));
  b.wallCols ??= b.colliders.filter((c) => c.wall);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = lerp(x0, x1, t), z = lerp(z0, z1, t);
    for (const c of b.wallCols) {
      if (y + 1 < c.y0 || y + 0.2 > c.y1) continue;
      if (Math.abs(x - c.x) < c.hw + 0.22 && Math.abs(z - c.z) < c.hd + 0.22) return false;
    }
  }
  return true;
}
function findPath(b: B, sx: number, sz: number, sy: number, tx: number, tz: number, ty: number) {
  const nodes = [{ x: sx, z: sz, y: sy }, ...b.navNodes, { x: tx, z: tz, y: ty }];
  const goal = nodes.length - 1;
  const prev = new Array(nodes.length).fill(-1);
  const dist = new Array(nodes.length).fill(Infinity);
  dist[0] = 0;
  const open = [0];
  // Edges between real nav nodes never change, so they live on the builder
  // for the whole visit. Recomputing the graph for every resident who
  // decided to walk to the kitchen was a visible hitch on a tower floor.
  const edgeCache = new Map<string, boolean>();
  const canGo = (i: number, j: number) => {
    const key = i < j ? `${i}-${j}` : `${j}-${i}`;
    const store = i > 0 && j > 0 && i < goal && j < goal ? b.navEdges : edgeCache;
    const hit = store.get(key); if (hit !== undefined) return hit;
    const a = nodes[i] as { x: number; z: number; y: number };
    const c = nodes[j] as { x: number; z: number; y: number };
    const dy = Math.abs(a.y - c.y);
    const d = Math.hypot(a.x - c.x, a.z - c.z);
    // stair nodes sit partway up a flight, so a slope is fine; a cliff isn't
    const ok = d < 16 && dy <= Math.max(0.7, d * 0.85) && losClear(b, a.x, a.z, c.x, c.z, Math.min(a.y, c.y));
    store.set(key, ok);
    return ok;
  };
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if ((dist[open[i] as number] as number) < (dist[open[bi] as number] as number)) bi = i;
    const cur = open.splice(bi, 1)[0] as number;
    if (cur === goal) break;
    for (let j = 0; j < nodes.length; j++) {
      if (j === cur) continue;
      const a = nodes[cur] as { x: number; z: number; y: number };
      const c = nodes[j] as { x: number; z: number; y: number };
      const w = Math.hypot(a.x - c.x, a.z - c.z) + Math.abs(a.y - c.y) * 2;
      if ((dist[cur] as number) + w >= (dist[j] as number)) continue;
      if (!canGo(cur, j)) continue;
      dist[j] = (dist[cur] as number) + w; prev[j] = cur;
      if (!open.includes(j)) open.push(j);
    }
  }
  if (prev[goal] === -1 && goal !== 0) return [{ x: tx, z: tz, y: ty }];
  const path: { x: number; z: number; y: number }[] = [];
  let cur = goal;
  while (cur > 0) { path.unshift(nodes[cur] as { x: number; z: number; y: number }); cur = prev[cur] as number; }
  return path;
}

/** Work out which nav nodes can see each other, once, while the door
 *  overlay is still up — so the first resident who walks to the kitchen
 *  doesn't pay for the whole graph mid-frame. */
function warmNav(b: B) {
  const nodes = b.navNodes;
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const a = nodes[i] as { x: number; z: number; y: number };
    const c = nodes[j] as { x: number; z: number; y: number };
    const dy = Math.abs(a.y - c.y);
    const d = Math.hypot(a.x - c.x, a.z - c.z);
    b.navEdges.set(`${i + 1}-${j + 1}`,
      d < 16 && dy <= Math.max(0.7, d * 0.85) && losClear(b, a.x, a.z, c.x, c.z, Math.min(a.y, c.y)));
  }
}

export interface LifeHooks {
  tod: number;
  px: number; pz: number; py: number; pSpeed: number;
  speak: (line: Line, female: boolean, urgent: boolean) => void;
  toast: (msg: string) => void;
  callPolice: (severity: number, label: string) => void;
  alarm: (label: string) => void;
}

const CHATTER: Record<string, Line[]> = {
  cook: IN_LINES.cooking, tv: IN_LINES.tv, play: IN_LINES.kids, phone: IN_LINES.phone,
  shower: IN_LINES.shower, work: IN_LINES.work, queue: IN_LINES.queue,
  patient: IN_LINES.patient, cell: IN_LINES.cell, eat: IN_LINES.cooking,
};

export function updateInteriorLife(inst: InteriorInstance, b: B, dt: number, t: number, hooks: LifeHooks) {
  const life = inst.life;
  const rec = inst.rec;
  const night = hooks.tod < 5.6 || hooks.tod > 22.2;
  const homeKind = rec.kind === "house" || rec.kind === "apartment" || rec.kind === "hotel";
  const playerDist = (n: InNpc) => Math.hypot(n.x - hooks.px, n.z - hooks.pz) + Math.abs(n.y - hooks.py) * 2;
  const canSee = (n: InNpc) => {
    const d = Math.hypot(n.x - hooks.px, n.z - hooks.pz);
    if (d > 9 || Math.abs(n.y - hooks.py) > 1.6) return false;
    if (d < 1.6) return true;
    return losClear(b, n.x, n.z, hooks.px, hooks.pz, n.y);
  };

  // ---- restricted areas & break-ins ----
  if (inst.restricted && !life.called) {
    const r = inst.restricted;
    const inside = Math.abs(hooks.px - r.x) < r.hw && Math.abs(hooks.pz - r.z) < r.hd && hooks.py < 1.5;
    if (inside) {
      life.restrictedT += dt;
      if (life.restrictedT > 0.4 && life.stage < 1) {
        life.stage = 1;
        const guard = inst.npcs.find((n) => n.role === "guard" || n.role === "officer" || n.staff);
        if (guard) {
          const line = pickR(b.r, IN_LINES.guardWarn);
          sayIn(guard, line.sw, 3); hooks.speak(line, false, true);
          guard.state = "react"; guard.timer = 2.2;
          guard.heading = Math.atan2(hooks.px - guard.x, hooks.pz - guard.z);
        }
        hooks.toast(`You're ${r.label}. Get out before the alarm goes.`);
      }
      if (life.restrictedT > 5) {
        life.called = true;
        hooks.alarm(r.label);
        for (const n of inst.npcs) if (n.staff && !n.asleep) { n.state = "react"; n.timer = 3; }
      }
    } else {
      life.restrictedT = Math.max(0, life.restrictedT - dt * 1.5);
      if (life.restrictedT === 0) life.stage = Math.min(life.stage, 0);
    }
  }
  if (life.closed && !life.called) {
    life.alarmT += dt;
    if (life.alarmT > 6) { life.called = true; hooks.alarm("a closed shop"); }
  }

  // ---- how the household takes your visit ----
  if (homeKind && inst.floor <= inst.floors && !(inst.tower && inst.floor === 0)) { // lobbies are public
    const awake = inst.npcs.filter((n) => !n.asleep && !n.child);
    const witness = awake.find((n) => canSee(n));
    if (life.friendly) {
      if (witness && !life.greeted) {
        life.greeted = true;
        const line = pickR(b.r, IN_LINES.greetFriendly);
        sayIn(witness, line.sw, 3.2);
        hooks.speak(line, witness.role === "mama" || witness.role === "bibi", false);
        witness.state = "greet"; witness.timer = 2.6;
        witness.heading = Math.atan2(hooks.px - witness.x, hooks.pz - witness.z);
        hooks.toast(`${inst.familyName} — you're welcome here. Chai is on.`);
      }
    } else if (!life.called) {
      // sleeping people wake if you blunder about near them
      for (const n of inst.npcs) {
        if (!n.asleep) continue;
        const d = playerDist(n);
        const wakeR = hooks.pSpeed > 3.4 ? 5.5 : hooks.pSpeed > 1.2 ? 3.2 : 1.7;
        if (d < wakeR) {
          n.asleep = false; n.state = "react"; n.timer = 2.4; n.activity = "stand";
          if (n.anchor) { n.anchor.taken = false; }
          n.anchor = null;
          n.y = Math.round(n.y / 3) * 3;
          n.heading = Math.atan2(hooks.px - n.x, hooks.pz - n.z);
          const line = n.child ? L("Mama! Mamaaa!", "Mama! Mamaaa!") : pickR(b.r, IN_LINES.scream);
          sayIn(n, line.sw, 3.4);
          hooks.speak(line, n.role === "mama" || n.role === "bibi" || n.child, true);
          life.alert = Math.min(100, life.alert + (night ? 62 : 40));
          // the whole house wakes up
          for (const o of inst.npcs) if (o !== n && o.asleep && Math.hypot(o.x - n.x, o.z - n.z) < 9) {
            o.asleep = false; o.state = "react"; o.timer = 1.6 + Math.random(); o.activity = "stand";
            if (o.anchor) o.anchor.taken = false;
            o.anchor = null; o.y = Math.round(o.y / 3) * 3;
          }
          hooks.toast(night ? "You've woken the house. Run." : "Somebody's woken up and seen you.");
        }
      }
      if (witness) {
        life.seenT += dt; life.quietT = 0;
        const deep = hooks.pz < -1 || hooks.py > 1.5; // bedrooms / upstairs
        life.alert = Math.min(100, life.alert + dt * (night ? 26 : deep ? 13 : 7.5));
        if (life.alert > 12 && life.stage < 1) {
          life.stage = 1;
          const line = pickR(b.r, night ? IN_LINES.scream : IN_LINES.surprised);
          sayIn(witness, line.sw, 3);
          hooks.speak(line, witness.role === "mama" || witness.role === "bibi", night);
          witness.state = "react"; witness.timer = 2.4;
          witness.heading = Math.atan2(hooks.px - witness.x, hooks.pz - witness.z);
          hooks.toast(night ? "They've seen you. This is a burglary now." : "You've been noticed. Leave politely, or don't.");
        } else if (life.alert > 55 && life.stage < 2) {
          life.stage = 2;
          const line = pickR(b.r, IN_LINES.warn);
          sayIn(witness, line.sw, 3.2);
          hooks.speak(line, witness.role === "mama" || witness.role === "bibi", true);
          witness.state = "react"; witness.timer = 2.6;
          // children run to their mother, elders stay put and glare
          for (const n of inst.npcs) {
            if (n.child && !n.asleep && n.state !== "flee") {
              const mum = inst.npcs.find((o) => o.role === "mama" || o.role === "bibi") ?? witness;
              n.state = "flee";
              n.path = findPath(b, n.x, n.z, n.y, mum.x + 0.7, mum.z + 0.4, mum.y);
              if (n.anchor) n.anchor.taken = false;
              n.anchor = null;
              sayIn(n, "Mama!", 2);
            }
          }
        } else if (life.alert >= 100 && life.stage < 3) {
          life.stage = 3; life.called = true;
          witness.state = "call"; witness.timer = 4.5;
          const line = L("Polisi? Kuna mwizi nyumbani kwetu!", "Police? There is a thief in our house!");
          sayIn(witness, line.sw, 4);
          hooks.speak(line, witness.role === "mama" || witness.role === "bibi", true);
          hooks.callPolice(night ? 3 : 2, night ? "burglary" : "trespassing");
          for (const n of inst.npcs) {
            if (n !== witness && !n.asleep && !n.child && Math.random() < 0.7) {
              // some run for the door, some stand their ground
              const door = inst.spots.find((s) => s.kind === "exit");
              if (door && Math.random() < 0.6) {
                n.state = "flee";
                n.path = findPath(b, n.x, n.z, n.y, door.x + (Math.random() - 0.5) * 2, door.z - 1.2, 0);
                if (n.anchor) n.anchor.taken = false;
                n.anchor = null;
              } else { n.state = "react"; n.timer = 3.5; }
            }
          }
        }
      } else {
        life.quietT += dt;
        if (life.quietT > 6 && life.stage < 3) life.alert = Math.max(0, life.alert - dt * 3.5);
      }
    }
  } else if (!life.greeted && !life.closed) {
    // public places say hello properly
    const host = inst.npcs.find((n) => n.staff && !n.asleep && canSee(n));
    if (host && playerDist(host) < 7.5) {
      life.greeted = true;
      const lines = rec.kind === "bank" ? IN_LINES.bankGreet
        : rec.kind === "hospital" ? IN_LINES.nurse
        : rec.kind === "police" ? IN_LINES.officer
        : rec.kind === "hotel" || rec.kind === "apartment" ? IN_LINES.reception
        : IN_LINES.shopGreet;
      const line = pickR(b.r, lines);
      sayIn(host, line.sw, 3);
      hooks.speak(line, host.role === "nurse" || host.role === "teller" || host.role === "receptionist", false);
      host.state = "greet"; host.timer = 2.2;
      host.heading = Math.atan2(hooks.px - host.x, hooks.pz - host.z);
    }
  }

  // ---- each person ----
  for (const n of inst.npcs) {
    if (n.bubbleT > 0) {
      n.bubbleT -= dt;
      const m = n.bubble.material as THREE.SpriteMaterial;
      m.opacity = clamp(n.bubbleT / 0.4, 0, 1);
      if (n.bubbleT <= 0) n.bubble.visible = false;
    }
    if (n.timer > 0) {
      n.timer -= dt;
      if (n.timer <= 0 && (n.state === "react" || n.state === "greet" || n.state === "call")) {
        n.state = n.asleep ? "sleep" : "do";
        if (!n.anchor && n.state === "do") n.actT = 0.5;
      }
    }
    if (n.state === "sleep") {
      if (Math.random() < dt * 0.05 && n.bubbleT <= 0) sayIn(n, n.child ? "z z z" : "💤", 2.2);
    } else if (n.state === "do") {
      // ambient chatter, Swahili bubbles only — voices are for lines aimed at you
      const lines = CHATTER[n.activity];
      if (lines && n.bubbleT <= 0 && Math.random() < dt * 0.035 && playerDist(n) < 10) {
        sayIn(n, pickR(b.r, lines).sw, 2.8);
      }
      n.actT -= dt;
      if (n.actT <= 0) {
        n.actT = 22 + Math.random() * 45;
        const options = (n.fig as unknown as { _prefer?: string[] })._prefer ?? ["stand"];
        const next = options[Math.floor(Math.random() * options.length)] as string;
        if (next !== n.activity) {
          const a = claimAnchor(b, next, n.homeRoom);
          if (a) {
            if (n.anchor) n.anchor.taken = false;
            n.anchor = null;
            n.nextAct = next; n.nextAnchor = a;
            n.path = findPath(b, n.x, n.z, n.y, a.x, a.z, a.y);
            n.state = "walk";
          }
        }
      }
    } else if (n.state === "walk" || n.state === "flee") {
      const target = n.path[0];
      if (!target) {
        if (n.nextAnchor) { placeAtAnchor(n, n.nextAnchor, n.nextAct || "stand"); n.nextAnchor = null; }
        else n.state = "do";
        n.speed = 0;
      } else {
        const dx = target.x - n.x, dz = target.z - n.z;
        const d = Math.hypot(dx, dz);
        const want = n.state === "flee" ? 2.6 : n.child ? 1.5 : n.elder ? 0.75 : 1.15;
        n.speed = lerp(n.speed, want, dt * 5);
        if (d < 0.32) { n.path.shift(); }
        else {
          const wantHeading = Math.atan2(dx, dz);
          let diff = wantHeading - n.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          n.heading += clamp(diff, -dt * 7, dt * 7);
          n.x += dx / d * n.speed * dt;
          n.z += dz / d * n.speed * dt;
          n.y = lerp(n.y, target.y, clamp(dt * 3.2, 0, 1));
          n.phase += dt * (4.6 + n.speed * 2.6);
        }
      }
    }
    n.blend = clamp(n.blend + ((n.state === "walk" || n.state === "flee" ? 1 : 0) - n.blend) * dt * 6, 0, 1);
    // write the transform. Somebody three apartments away behind two walls
    // doesn't need drawing or posing — a figure is about thirty meshes,
    // and a tower floor has twenty-odd people on it. Their routines above
    // keep running either way, so they're mid-dinner when you reach them.
    const g = n.fig.group;
    g.visible = playerDist(n) < 16;
    if (!g.visible) continue;
    if (n.asleep && n.anchor) {
      const h = n.anchor.heading;
      const fx = Math.sin(h), fz = Math.cos(h);
      const scale = n.child ? 0.68 : 1;
      g.position.set(n.x + fx * 1.62 * scale, n.y + (n.anchor.bedY ?? 0.56) + 0.1, n.z + fz * 1.62 * scale);
      g.rotation.set(0, h, 0);
      g.rotateX(-Math.PI / 2 + 0.05);
      n.bubble.position.y = 0.4;
    } else {
      g.position.set(n.x, n.y, n.z);
      g.rotation.set(0, n.heading, 0);
      n.bubble.position.y = n.child ? 2.9 : 2.3;
    }
    poseNpc(n, t);
  }
}

// ======================================================================
// BUILDING AN INTERIOR — layout, people, routines, interaction spots
// ======================================================================

/** How many real floors a tower has, from its actual height. */
export function towerFloors(rec: BuildingRec): number {
  return clamp(Math.round(rec.h / 3.2) - 1, 3, 12);
}
export const isTower = (rec: BuildingRec) =>
  rec.kind === "apartment" || rec.kind === "hotel" || rec.shopType === "office";

/** Opening hours. Homes are never "open"; the hospital and police never close. */
export function openingHours(rec: BuildingRec): { open: number; close: number } | null {
  if (rec.kind === "house" || rec.kind === "apartment" || rec.kind === "hotel") return null;
  if (rec.kind === "hospital" || rec.kind === "police") return { open: 0, close: 24 };
  if (rec.kind === "bank") return { open: 8.5, close: 17.5 };
  if (rec.shopType === "office") return { open: 7.5, close: 18.5 };
  if (rec.shopType === "bar" || rec.shopType === "choma") return { open: 11, close: 26 }; // to 2am
  if (rec.kind === "restaurant") return { open: 6.5, close: 22.5 };
  if (rec.kind === "supermarket") return { open: 7, close: 22 };
  return { open: 8, close: 20.5 };
}
export function isOpen(rec: BuildingRec, tod: number): boolean {
  const h = openingHours(rec);
  if (!h) return true;
  const t = tod < h.open - 12 ? tod + 24 : tod;
  return t >= h.open && t < h.close;
}
const fmtHour = (h: number) => {
  const hh = Math.floor(h) % 24, mm = Math.round((h % 1) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

type Period = "deepNight" | "dawn" | "morning" | "midday" | "afternoon" | "evening" | "late";
function periodOf(tod: number): Period {
  if (tod < 5.2) return "deepNight";
  if (tod < 7.2) return "dawn";
  if (tod < 10.5) return "morning";
  if (tod < 14.5) return "midday";
  if (tod < 17.8) return "afternoon";
  if (tod < 21.6) return "evening";
  return "late";
}

/** What a person in this role is probably doing at this hour, best first. */
function routineFor(role: string, p: Period, r: Rng): string[] {
  const shuffle = (a: string[]) => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j] as string, out[i] as string];
    }
    return out;
  };
  if (role === "child") {
    if (p === "deepNight" || p === "late") return ["sleep"];
    if (p === "dawn") return shuffle(["sleep", "eat", "basin"]);
    if (p === "morning") return shuffle(["eat", "play", "tv"]);
    if (p === "midday") return shuffle(["play", "eat", "tv", "sleep"]);
    if (p === "afternoon") return shuffle(["play", "homework", "tv"]);
    return shuffle(["homework", "eat", "tv", "play"]);
  }
  if (role === "bibi") {
    if (p === "deepNight") return ["sleep"];
    if (p === "dawn") return shuffle(["cook", "tv", "balcony"]);
    if (p === "morning") return shuffle(["cook", "tv", "sweep", "balcony"]);
    if (p === "midday") return shuffle(["sleep", "tv", "eat", "balcony"]);
    if (p === "afternoon") return shuffle(["tv", "cook", "balcony", "phone"]);
    if (p === "evening") return shuffle(["tv", "eat", "talk"]);
    return ["sleep"];
  }
  if (role === "mama") {
    if (p === "deepNight") return ["sleep"];
    if (p === "dawn") return shuffle(["cook", "shower", "basin", "eat"]);
    if (p === "morning") return shuffle(["cook", "sweep", "wash", "dresser", "phone"]);
    if (p === "midday") return shuffle(["cook", "eat", "tv", "phone", "wash"]);
    if (p === "afternoon") return shuffle(["cook", "sweep", "tv", "balcony", "phone"]);
    if (p === "evening") return shuffle(["cook", "eat", "tv", "talk", "wash"]);
    return shuffle(["sleep", "tv"]);
  }
  // baba / roommate / guest
  if (p === "deepNight") return ["sleep"];
  if (p === "dawn") return shuffle(["sleep", "shower", "basin", "eat"]);
  if (p === "morning") return shuffle(["eat", "phone", "dresser", "balcony", "tv"]);
  if (p === "midday") return shuffle(["tv", "eat", "phone", "sleep", "balcony"]);
  if (p === "afternoon") return shuffle(["tv", "phone", "balcony", "talk", "homework"]);
  if (p === "evening") return shuffle(["tv", "eat", "talk", "phone", "shower"]);
  return shuffle(["sleep", "tv", "phone"]);
}

function addNpc(b: B, npcs: InNpc[], spec: NpcSpec): InNpc | null {
  const n = makeInNpc(b, spec);
  (n.fig as unknown as { _prefer?: string[] })._prefer = spec.prefer;
  for (const act of spec.prefer) {
    const a = claimAnchor(b, act, spec.roomHint ?? "");
    if (a) { placeAtAnchor(n, a, act); npcs.push(n); return n; }
  }
  const a = claimAnchor(b, "stand", spec.roomHint ?? "") ?? claimAnchor(b, "stand");
  if (a) { placeAtAnchor(n, a, "stand"); npcs.push(n); return n; }
  b.root.remove(n.fig.group);
  return null;
}

const personName = (r: Rng, female: boolean) =>
  `${pickR(r, female ? FEMALE : MALE)} ${pickR(r, SURNAMES)}`;

// ---------- merging the furniture ----------
// A tower floor is well over a thousand meshes: every book, bottle and
// chair leg its own draw call, which a phone GPU feels far more than the
// triangles themselves. Nothing static ever moves, so once the layout and
// the people exist, the still parts merge into one mesh per material.
// Anything animated carries a bcDyn tag and stays exactly as it was, and
// the hidden upper floor of a house merges inside its own group.
function mergeStatic(b: B) {
  const scopes: THREE.Object3D[] = [b.root];
  b.root.traverse((o) => { if (o !== b.root && o.userData.bcScope) scopes.push(o); });
  for (const scope of scopes) mergeScope(b, scope);
}
function mergeScope(b: B, scope: THREE.Object3D) {
  const statics: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => {
    for (const child of [...o.children]) {
      if (child.userData.bcDyn || child.userData.bcScope) continue;
      const mesh = child as THREE.Mesh;
      const mats = mesh.isMesh ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
      if (mesh.isMesh && mesh.visible && mesh.children.length === 0
        && !mats.some((m) => m.transparent)) statics.push(mesh);
      else walk(child);
    }
  };
  walk(scope);
  if (!statics.length) return;
  scope.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(scope.matrixWorld).invert();
  interface Bucket { pos: number[]; nor: number[]; uv: number[]; idx: number[] }
  const buckets = new Map<THREE.Material, Bucket>();
  const v = new THREE.Vector3();
  for (const mesh of statics) {
    const geo = mesh.geometry as THREE.BufferGeometry;
    const posA = geo.attributes.position as THREE.BufferAttribute | undefined;
    const norA = geo.attributes.normal as THREE.BufferAttribute | undefined;
    const uvA = geo.attributes.uv as THREE.BufferAttribute | undefined;
    if (!posA) continue;
    const m4 = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld);
    const nm = new THREE.Matrix3().getNormalMatrix(m4);
    const index = geo.index ? Array.from(geo.index.array) : Array.from({ length: posA.count }, (_, i) => i);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const parts = mats.length > 1 && geo.groups.length
      ? geo.groups.map((g) => ({ mat: mats[g.materialIndex ?? 0] as THREE.Material, idx: index.slice(g.start, g.start + g.count) }))
      : [{ mat: mats[0] as THREE.Material, idx: index }];
    for (const part of parts) {
      if (!part.idx.length) continue;
      let bucket = buckets.get(part.mat);
      if (!bucket) { bucket = { pos: [], nor: [], uv: [], idx: [] }; buckets.set(part.mat, bucket); }
      // only the vertices this part actually uses (a wall box has six faces
      // and two materials; neither bucket wants the other's corners)
      const remap = new Map<number, number>();
      for (const vi of part.idx) {
        let out = remap.get(vi);
        if (out === undefined) {
          out = bucket.pos.length / 3;
          remap.set(vi, out);
          v.fromBufferAttribute(posA, vi).applyMatrix4(m4);
          bucket.pos.push(v.x, v.y, v.z);
          if (norA) { v.fromBufferAttribute(norA, vi).applyMatrix3(nm).normalize(); bucket.nor.push(v.x, v.y, v.z); }
          else bucket.nor.push(0, 1, 0);
          bucket.uv.push(uvA ? uvA.getX(vi) : 0, uvA ? uvA.getY(vi) : 0);
        }
        bucket.idx.push(out);
      }
    }
    mesh.parent?.remove(mesh);
  }
  for (const [mat, bucket] of buckets) {
    const geo = b.geo(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(bucket.pos, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(bucket.nor, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(bucket.uv, 2));
    geo.setIndex(bucket.idx);
    geo.computeBoundingSphere();
    const merged = new THREE.Mesh(geo, mat);
    merged.receiveShadow = true;
    scope.add(merged);
  }
  // drop the now-empty furniture groups so matrix updates stay cheap
  const prune = (o: THREE.Object3D) => {
    for (const child of [...o.children]) {
      if (child.userData.bcDyn || child.userData.bcScope) continue;
      prune(child);
      if ((child as THREE.Group).isGroup && child.children.length === 0) o.remove(child);
    }
  };
  prune(scope);
}

/** The painted textures houses and towers share, as one small job each.
 *  The game runs these during idle time after the city loads, so the first
 *  door of the session isn't also painting every floor, wallpaper, kanga
 *  and poster before it can open. */
export function interiorTextureJobs(): (() => void)[] {
  const jobs: (() => void)[] = [];
  const floors = ["tiles-cream", "tiles-rose", "tiles-blue", "tiles-mint", "wood", "terrazzo",
    "concrete", "shop", "marble", "marble-dark", "parquet",
    "carpet-navy", "carpet-sand", "carpet-teal", "carpet-wine"];
  for (const f of floors) jobs.push(() => floorTex(f));
  for (const pal of PALETTES) {
    jobs.push(() => wallTex(pal.wall, pal.trim));
    jobs.push(() => wallTex(pal.wall2, pal.trim));
  }
  for (let i = 0; i < 8; i++) jobs.push(() => kangaTex(i));
  for (let i = 0; i < 8; i++) jobs.push(() => posterTex(i));
  for (let i = 0; i < 6; i++) jobs.push(() => photoTex(i));
  for (const k of ["food", "general", "drinks", "cloth"]) jobs.push(() => goodsTex(k, 0));
  return jobs;
}

export function buildInterior(
  rec: BuildingRec, ctx: InteriorCtx, tod: number, floor = 0, breakIn = false,
): InteriorInstance {
  // The building's own seed: same house, same rooms, same family, every visit.
  // The floor joins the seed so each tower floor differs from the last.
  const r = mulberry(rec.id * 2654435761 + floor * 7919 + 17);
  const pal = PALETTES[Math.floor(r() * PALETTES.length)] as Palette;
  const b = new B(r, ctx, pal, tod);
  const p = periodOf(tod);
  const closed = breakIn;
  const tvOn = p !== "deepNight" && r() < 0.85;
  const npcs: InNpc[] = [];
  const spots: Spot[] = [];
  let tower: TowerBuild | null = null;
  let restricted: InteriorInstance["restricted"] = null;
  let counter: { x: number; z: number } | null = null;
  let doorX = 0, z1 = 6;
  let name = rec.name, sub = "", familyName = rec.name;
  const floors = isTower(rec) ? towerFloors(rec) : 0;
  const qualityScale = ctx.quality === "low" ? 0.5 : ctx.quality === "medium" ? 0.75 : ctx.quality === "ultra" ? 1.1 : 0.95;

  if (isTower(rec)) {
    tower = towerFloor(b, rec, floor, floors, tvOn);
    doorX = tower.doorX; z1 = tower.z1;
    const kind = rec.kind === "hotel" ? "hotel" : rec.shopType === "office" ? "office" : "apartment";
    name = rec.name;
    sub = tower.rooftop ? `Paa · Rooftop, floor ${floors + 1} of ${floors + 1}`
      : floor === 0 ? `Ground floor · ${floors} floors above, lift and stairs`
      : `Floor ${floor} of ${floors} · ${tower.units.length} ${kind === "hotel" ? "rooms" : kind === "office" ? "offices" : "apartments"}`;
    familyName = rec.name;

    if (tower.rooftop) {
      if (p === "evening" || p === "afternoon" || p === "midday") {
        const n = 1 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++)
          addNpc(b, npcs, {
            name: personName(r, r() < 0.5), role: "roommate", roomHint: "rooftop",
            prefer: p === "evening" ? ["eat", "talk", "balcony", "phone"] : ["balcony", "talk", "phone"],
          });
      }
    } else {
      // lobby staff on the ground floor
      if (floor === 0) {
        addNpc(b, npcs, {
          name: personName(r, true), role: "receptionist", staff: true, female: true,
          uniform: kind === "hotel" ? [0x2c241c, 0x1c1e22] : [0x1d3a5a, 0x23272e],
          prefer: ["reception", "till", "stand"],
        });
        addNpc(b, npcs, {
          name: personName(r, false), role: "guard", staff: true, uniform: [0x232a33, 0x1c1e22],
          prefer: ["guard", "stand"],
        });
        const waiting = Math.floor(r() * 3 * qualityScale);
        for (let i = 0; i < waiting; i++)
          addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "guest", prefer: ["tv", "sit", "queue", "phone"] });
      }
      // every unit on this floor has its own people living or working in it
      for (const unit of tower.units) {
        if (kind === "office") {
          if (p === "deepNight" || p === "late") {
            if (r() < 0.3) addNpc(b, npcs, {
              name: personName(r, r() < 0.4), role: "cleaner", staff: true, uniform: [0x0e7c86, 0x23272e],
              roomHint: unit.room, prefer: ["sweep", "stand"],
            });
            continue;
          }
          const workers = 2 + Math.floor(r() * 3 * qualityScale);
          for (let i = 0; i < workers; i++)
            addNpc(b, npcs, {
              name: personName(r, r() < 0.45), role: "worker", roomHint: unit.room,
              prefer: p === "midday" && r() < 0.35 ? ["eat", "phone", "work"]
                : r() < 0.25 ? ["meeting", "talk", "work"] : ["work", "phone", "meeting"],
            });
        } else if (kind === "hotel") {
          if (r() < 0.22) continue; // an empty room, made up and waiting
          const guests = 1 + (r() < 0.55 ? 1 : 0);
          for (let i = 0; i < guests; i++)
            addNpc(b, npcs, {
              name: personName(r, r() < 0.5), role: i === 0 ? "baba" : "mama", roomHint: unit.room,
              prefer: routineFor(i === 0 ? "baba" : "mama", p, r).filter((a) => a !== "cook" && a !== "sweep"),
            });
          if (p === "morning" && r() < 0.4)
            addNpc(b, npcs, {
              name: personName(r, true), role: "cleaner", staff: true, uniform: [0x5b2d8e, 0x23272e],
              roomHint: unit.room, prefer: ["sweep", "wash", "stand"],
            });
        } else {
          const fam = makeFamily(r);
          const home = p === "morning" || p === "midday" ? fam.members.filter((m) => m.role !== "baba" || r() < 0.4) : fam.members;
          for (const m of home.slice(0, Math.max(2, Math.round(home.length * qualityScale))))
            addNpc(b, npcs, {
              name: m.name, role: m.role, child: m.child, elder: m.elder, female: m.female,
              roomHint: unit.room, prefer: routineFor(m.role, p, r),
            });
        }
      }
      // neighbours in the corridor: a chat by the lift, someone with shopping
      if (floor > 0 && p !== "deepNight" && r() < 0.8) {
        addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "roommate", roomHint: "corridor", prefer: ["talk", "phone", "stand"] });
        if (r() < 0.6) addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "roommate", roomHint: "corridor", prefer: ["talk", "stand"] });
      }
    }
    // lift + stairs spots; the ground floor also has the street door
    const lift = tower.lift;
    spots.push({
      kind: "lift", x: lift.x - 1.9, z: lift.z, y: 0, r: 2.4,
      label: `Lift · floor ${floor} of ${floors}`,
    });
    if (floor === 0) spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 2.0, label: "Leave the building" });
  } else if (rec.kind === "house") {
    const fam = makeFamily(r, rec.h > 9);
    const layout = houseLayout(b, rec, fam, tvOn);
    doorX = layout.doorX; z1 = layout.z1;
    familyName = `Familia ya ${fam.surname}`;
    name = rec.name;
    sub = `${familyName} · ${fam.members.length} ${fam.members.length === 1 ? "person" : "people"}${layout.twoStorey ? " · two storeys" : ""}${rec.friendly ? " · karibu, you're welcome here" : ""}`;
    // during the working day some of the family is out
    const home = fam.members.filter((m) => {
      if (p === "morning" || p === "midday") {
        if (m.role === "baba" && r() < 0.65) return false;
        if (m.role === "child" && p === "morning" && r() < 0.5) return false; // shuleni
        if (m.role === "roommate" && r() < 0.5) return false;
      }
      return true;
    });
    for (const m of (home.length ? home : fam.members.slice(0, 2)))
      addNpc(b, npcs, {
        name: m.name, role: m.role, child: m.child, elder: m.elder, female: m.female,
        prefer: routineFor(m.role, p, r),
      });
    spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 1.9, label: "Leave the house" });
    if (rec.friendly) {
      const stove = b.anchors.find((a) => a.kind === "stove");
      if (stove) spots.push({ kind: "chai", x: stove.x, z: stove.z, y: stove.y, r: 2.0, label: "Chai with the family" });
      const bed = [...b.anchors].reverse().find((a) => a.kind === "bed");
      if (bed) spots.push({ kind: "bed", x: bed.x, z: bed.z, y: bed.y, r: 2.0, label: "Sleep here till morning" });
    }
  } else if (rec.kind === "bank") {
    const layout = bankLayout(b, rec);
    doorX = layout.doorX; z1 = layout.z1; restricted = layout.restricted;
    counter = { x: layout.counterX, z: layout.counterZ };
    sub = "Banking hall · tellers, ATMs, the vault";
    if (!closed) {
      for (let i = 0; i < 4; i++)
        addNpc(b, npcs, {
          name: personName(r, i % 2 === 0), role: "teller", staff: true, female: i % 2 === 0,
          uniform: [0x14532d, 0x1c1e22], prefer: ["work", "till"],
        });
      addNpc(b, npcs, { name: personName(r, false), role: "guard", staff: true, uniform: [0x232a33, 0x1c1e22], prefer: ["guard"] });
      addNpc(b, npcs, { name: personName(r, false), role: "manager", staff: true, uniform: [0x1b2432, 0x161d29], roomHint: "bank-office", prefer: ["work", "phone"] });
      const customers = Math.round((p === "midday" ? 7 : 5) * qualityScale);
      for (let i = 0; i < customers; i++)
        addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "customer", prefer: ["queue", "sit", "phone"] });
    }
    spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 2.0, label: "Leave the bank" });
    if (!closed) {
      spots.push({ kind: "teller", x: layout.counterX, z: layout.counterZ + 1.2, y: 0, r: 2.2, label: "Teller · deposit & withdraw" });
      spots.push({ kind: "atm", x: -layout.W / 2 + 1.9, z: z1 - 3.2, y: 0, r: 2.0, label: "ATM · Benki ya Bongo" });
    }
  } else if (rec.kind === "hospital") {
    const layout = hospitalLayout(b, rec);
    doorX = layout.doorX; z1 = layout.z1;
    counter = { x: layout.counterX, z: layout.counterZ };
    sub = "Reception, ward and consultation · open all night";
    addNpc(b, npcs, { name: `Nesi ${pickR(r, FEMALE)}`, role: "nurse", staff: true, female: true, uniform: [0xf2f4f6, 0x0e7c86], prefer: ["till", "reception", "stand"] });
    addNpc(b, npcs, { name: `Dkt. ${pickR(r, SURNAMES)}`, role: "doctor", staff: true, uniform: [0xffffff, 0x2c3a52], roomHint: "consult", prefer: ["consult", "work"] });
    addNpc(b, npcs, { name: `Nesi ${pickR(r, FEMALE)}`, role: "nurse", staff: true, female: true, uniform: [0xf2f4f6, 0x0e7c86], prefer: ["nurse"] });
    addNpc(b, npcs, { name: `Nesi ${pickR(r, FEMALE)}`, role: "nurse", staff: true, female: true, uniform: [0xbfe0d8, 0x0e7c86], prefer: ["nurse", "stand"] });
    const patients = 3 + Math.floor(r() * 3);
    for (let i = 0; i < patients; i++)
      addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "patient", roomHint: "ward", prefer: ["patient"] });
    const waiting = p === "deepNight" ? 1 : 3 + Math.floor(r() * 3 * qualityScale);
    for (let i = 0; i < waiting; i++)
      addNpc(b, npcs, { name: personName(r, r() < 0.55), role: "customer", prefer: ["sit", "tv", "phone"] });
    spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 2.0, label: "Leave the hospital" });
    spots.push({ kind: "treat", x: layout.counterX, z: layout.counterZ + 1.4, y: 0, r: 2.3, label: "Reception · get treated (TZS 15,000)" });
  } else if (rec.kind === "police") {
    const layout = policeLayout(b, rec);
    doorX = layout.doorX; z1 = layout.z1; restricted = layout.restricted;
    counter = { x: layout.counterX, z: layout.counterZ };
    sub = "Front desk, cells and offices";
    addNpc(b, npcs, { name: `Afande ${pickR(r, SURNAMES)}`, role: "officer", staff: true, police: true, prefer: ["till", "stand"] });
    addNpc(b, npcs, { name: `Afande ${pickR(r, SURNAMES)}`, role: "guard", staff: true, police: true, prefer: ["guard"] });
    for (let i = 0; i < 3; i++)
      addNpc(b, npcs, { name: `Afande ${pickR(r, SURNAMES)}`, role: "officer", staff: true, police: true, roomHint: "police-office", prefer: ["work", "phone", "talk"] });
    const detainees = 2 + Math.floor(r() * 3);
    for (let i = 0; i < detainees; i++)
      addNpc(b, npcs, { name: personName(r, false), role: "detainee", prefer: p === "deepNight" || p === "late" ? ["cell"] : ["cell"] });
    if (p !== "deepNight")
      for (let i = 0; i < 2; i++)
        addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "customer", prefer: ["sit", "queue", "phone"] });
    spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 2.0, label: "Leave the station" });
    spots.push({ kind: "desk", x: layout.counterX, z: layout.counterZ + 1.4, y: 0, r: 2.3, label: "Front desk · settle your fines" });
  } else {
    // shops, clothes, supermarket, restaurants
    const layout = rec.kind === "clothes" ? clothesLayout(b, rec)
      : rec.kind === "supermarket" ? supermarketLayout(b, rec)
      : rec.kind === "restaurant" ? restaurantLayout(b, rec)
      : shopLayout(b, rec);
    doorX = layout.doorX; z1 = layout.z1;
    counter = { x: layout.counterX, z: layout.counterZ };
    const hours = openingHours(rec);
    sub = hours ? `Open ${fmtHour(hours.open)}–${fmtHour(hours.close)}` : "";
    if (!closed) {
      const keeperFemale = rec.kind === "restaurant" || rec.kind === "clothes" ? r() < 0.7 : r() < 0.4;
      addNpc(b, npcs, {
        name: personName(r, keeperFemale), role: "shopkeeper", staff: true, female: keeperFemale,
        prefer: rec.kind === "restaurant" ? ["serve", "till", "cook"] : ["till", "stand"],
      });
      if (rec.kind === "restaurant") {
        addNpc(b, npcs, { name: personName(r, r() < 0.6), role: "cook", staff: true, prefer: ["cook", "grill", "chop"] });
        if (r() < 0.7) addNpc(b, npcs, { name: personName(r, false), role: "cook", staff: true, prefer: ["grill", "cook", "wash"] });
        const diners = Math.round((p === "midday" || p === "evening" ? 7 : 4) * qualityScale);
        for (let i = 0; i < diners; i++)
          addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "customer", prefer: ["eat", "tv", "talk"] });
      } else if (rec.kind === "supermarket") {
        for (let i = 0; i < 2; i++)
          addNpc(b, npcs, { name: personName(r, true), role: "shopkeeper", staff: true, female: true, uniform: [0xb91c1c, 0x23272e], prefer: ["till"] });
        addNpc(b, npcs, { name: personName(r, false), role: "guard", staff: true, uniform: [0x232a33, 0x1c1e22], prefer: ["guard", "stand"] });
        const shoppers = Math.round(8 * qualityScale);
        for (let i = 0; i < shoppers; i++)
          addNpc(b, npcs, { name: personName(r, r() < 0.55), role: "customer", prefer: i < 3 ? ["queue", "browse"] : ["browse", "queue", "phone"] });
      } else if (rec.kind === "clothes") {
        addNpc(b, npcs, { name: `Fundi ${pickR(r, FEMALE)}`, role: "tailor", staff: true, female: true, prefer: ["sewing"] });
        const shoppers = Math.round(4 * qualityScale);
        for (let i = 0; i < shoppers; i++)
          addNpc(b, npcs, { name: personName(r, r() < 0.65), role: "customer", prefer: ["browse", "talk", "phone"] });
      } else if (rec.shopType === "salon") {
        addNpc(b, npcs, { name: `Fundi ${pickR(r, MALE)}`, role: "barber", staff: true, prefer: ["barber"] });
        addNpc(b, npcs, { name: personName(r, false), role: "customer", prefer: ["haircut"] });
        for (let i = 0; i < 3; i++)
          addNpc(b, npcs, { name: personName(r, false), role: "customer", prefer: ["sit", "tv", "talk"] });
      } else {
        const shoppers = Math.round(4 * qualityScale);
        for (let i = 0; i < shoppers; i++)
          addNpc(b, npcs, { name: personName(r, r() < 0.5), role: "customer", prefer: ["browse", "queue", "phone"] });
      }
    }
    spots.push({ kind: "exit", x: doorX, z: z1 - 0.9, y: 0, r: 2.0, label: "Leave" });
    if (closed) {
      // you forced the door after hours: the till is right there, and so is the alarm
      spots.push({ kind: "register", x: layout.counterX, z: layout.counterZ + 1.0, y: 0, r: 2.0, label: "The till · nobody's watching" });
    } else {
      const keeper = npcs.find((n) => n.staff);
      spots.push({
        kind: "shop", x: layout.counterX, z: layout.counterZ + 1.3, y: 0, r: 2.4,
        label: rec.kind === "restaurant" ? "Order food" : rec.kind === "clothes" ? "Buy clothes" : "Buy at the counter",
        shopType: rec.shopType, title: rec.name, seller: keeper?.name ?? "Muuzaji",
      });
      if (rec.kind === "clothes") {
        const ch = b.anchors.find((a) => a.kind === "changing");
        if (ch) spots.push({ kind: "wardrobe", x: ch.x, z: ch.z + 0.8, y: 0, r: 2.0, label: "Changing cubicle · your wardrobe" });
      }
      if (rec.shopType === "phone")
        spots.push({ kind: "agent", x: layout.counterX - 2.2, z: layout.counterZ + 1.3, y: 0, r: 1.8, label: "Simu Pesa agent · cash in / out" });
    }
  }

  mergeStatic(b);
  warmNav(b);
  const hours = openingHours(rec);
  const inst: InteriorInstance = {
    group: b.root, colliders: b.colliders, rooms: b.rooms, anchors: b.anchors,
    spawn: tower && floor > 0
      ? { x: doorX, z: 0, y: 0, heading: Math.PI / 2 }
      : { x: doorX, z: z1 - 1.5, y: 0, heading: Math.PI },
    npcs, spots, name, sub, restricted,
    surfaces: b.floors, ramps: b.ramps, navNodes: b.navNodes,
    familyName,
    openLabel: hours ? `${fmtHour(hours.open)}–${fmtHour(hours.close)}` : "",
    life: {
      friendly: rec.friendly && rec.kind === "house", alert: 0, stage: 0, called: false,
      greeted: false, restrictedT: 0, closed, alarmT: 0, seenT: 0, quietT: 0,
    },
    tower, rec, floor, floors, counter, lamps: b.lamps,
    update(dt, t, px, pz, py, hooks) {
      b.tod = hooks.tod;
      for (const u of b.updaters) u(dt, t, px, pz, py);
      updateInteriorLife(inst, b, dt, t, hooks);
    },
    dispose() {
      for (const g of b.geos) g.dispose();
      for (const tv of b.tvs) tv.tex.dispose();
      b.root.clear();
    },
  };
  return inst;
}

/** English voice lines paired with the Swahili shop dialogue. */
export const SHOP_LINES_EN: Record<string, { greet: string[]; buy: string[]; broke: string[] }> = {
  stall: {
    greet: ["Welcome, my friend! Good prices today!", "Hello! Look around, everything is fresh!", "Welcome to my stall, do not fear the price!"],
    buy: ["Thank you very much! Come again!", "You chose well, my friend!", "That one is the best, thank you!"],
    broke: ["Ah, the money is not enough, my friend…", "Bring enough money first!", "Hmm, that does not reach the price."],
  },
  shop: {
    greet: ["Welcome to the shop. How can I help you?", "Good day, you are very welcome.", "Welcome! We have everything here."],
    buy: ["Thank you for shopping with us.", "Come back any time.", "Have a good day, my friend."],
    broke: ["Sorry, the money is not enough.", "Card or mobile money? The cash is short.", "Sorry, that one is not possible today."],
  },
  restaurant: {
    greet: ["Welcome! The food is ready, and it is hot!", "Sit down, my friend. What are you eating today?", "Mama lishe is here, welcome!"],
    buy: ["Enjoy your meal! Eat slowly.", "Thank you! Our food is the best in town.", "Come again, we will cook it fresh for you."],
    broke: ["Ah… the money is not enough for that one.", "Choose something smaller first, my friend.", "I am sorry, the price is the price."],
  },
  clothes: {
    greet: ["Welcome! This is where you come to look good.", "Fashion lives here, welcome!", "Look at these vitenge — beautiful!"],
    buy: ["You will look wonderful! Thank you!", "That fits you perfectly.", "Now you are a person of the city!"],
    broke: ["That one is a little expensive, my friend…", "The money is short, but you are welcome to look.", "Come back with money and we will tailor it for you."],
  },
  bank: {
    greet: ["Welcome to Bongo Bank. How may I serve you?", "Good day, welcome to the bank.", "Welcome. Your account is safe with us."],
    buy: ["That is complete. Thank you for trusting us.", "All done. Have a good day!", "Your account has been updated."],
    broke: ["Sorry, the balance is not enough.", "There is not enough money in the account.", "Sorry, try a smaller amount."],
  },
};
export const HAGGLE_LINES: { ok: Line[]; no: Line[]; done: Line[] } = {
  ok: [
    { sw: "Sawa, kwa ajili yako tu — punguza kidogo.", en: "Alright, just for you — I will take a little off." },
    { sw: "Aisee, wewe ni mteja wangu. Haya, bei mpya.", en: "You are my customer, after all. Here, a new price." },
    { sw: "Basi usiniue! Punguza tena kidogo.", en: "Do not kill me, eh! A little less, then." },
  ],
  no: [
    { sw: "Hapana rafiki, hiyo ni hasara kwangu.", en: "No my friend, that is a loss for me." },
    { sw: "Bei ni hiyo, nimenunua kwa bei kubwa.", en: "The price is the price, I bought it expensive." },
    { sw: "Jaribu tena, labda tutaelewana.", en: "Try me again, maybe we will agree." },
  ],
  done: [
    { sw: "Mwisho kabisa! Zaidi ya hapo siwezi.", en: "That is the final price! I cannot go lower." },
    { sw: "Chukua au acha, rafiki yangu.", en: "Take it or leave it, my friend." },
  ],
};
