// BONGO CITY — Stage 8 data: Barabara Kuu, the bigger map.
// The coast was only the beginning. One highway now runs from Ubungo
// through Kibaha, Msolwa village, Morogoro under the Uluguru, Mikumi's
// safari gate, Dodoma the capital, Arusha under Meru, and all the way
// home to Mwanza on Lake Victoria — with Ukerewe island a ferry ride
// out. Every town, road, animal, race, job and line here is original;
// the places are inspired by real Tanzanian towns and named with love,
// but the streets, businesses and people are ours.
import type { Line4, Mission4, Race4 } from "./story";

export interface Town8 {
  id: string; name: string; sub: string; icon: string; cx: number; cz: number;
  color: string; blurb: string; streets: string[]; density: number; tall: number;
}
export const TOWNS8: Town8[] = [
  { id: "kibaha", name: "Kibaha", sub: "Mji wa mananasi · pineapple town", icon: "🍍", cx: -380, cz: -40,
    color: "#e8b13a", density: 0.72, tall: 0.7,
    streets: ["Barabara ya Morogoro", "Mtaa wa Tumbi", "Mtaa wa Maili Moja", "Mtaa wa Picha ya Ndege", "Mtaa wa Visiga"],
    blurb: "The first real stop out of Dar: pineapple farms, the weighbridge every lorry driver respects, Tumbi hospital and a bus stand that never quite sleeps." },
  { id: "morogoro", name: "Morogoro", sub: "Chini ya Uluguru · under the mountains", icon: "⛰️", cx: -760, cz: -60,
    color: "#3ddc8e", density: 0.92, tall: 0.95,
    streets: ["Barabara ya Kuu", "Mtaa wa Soko Kuu", "Mtaa wa Reli", "Mtaa wa Msamvu", "Mtaa wa Kihonda"],
    blurb: "Green town in the Uluguru's shadow. Soko Kuu sells everything the farms bring down, the old railway station still rules the south side, and the mountain viewpoint is worth the drive alone." },
  { id: "dodoma", name: "Dodoma", sub: "Mji mkuu · the capital", icon: "🏛️", cx: -1160, cz: -140,
    color: "#f0c75e", density: 1, tall: 1.25,
    streets: ["Barabara ya Bunge", "Mtaa wa Nyerere", "Mtaa wa Uhindini", "Mtaa wa Area D", "Mtaa wa Zabibu"],
    blurb: "The capital: Bunge with its dome, ministry offices, Nyerere Square, red earth and the vineyards that make Tanzania's wine. Everyone here has a meeting in twenty minutes." },
  { id: "arusha", name: "Arusha", sub: "Mlango wa safari · under Mount Meru", icon: "🦒", cx: -960, cz: -580,
    color: "#7be4c8", density: 0.96, tall: 1.05,
    streets: ["Barabara ya Saa", "Mtaa wa Soko la Maasai", "Mtaa wa Sekei", "Mtaa wa Njiro", "Barabara ya Moshi"],
    blurb: "Clock Tower roundabout, safari jeeps at every corner, coffee farms, the Maasai market — and Mount Meru watching it all, with Kilimanjaro white on the eastern horizon." },
  { id: "mwanza", name: "Mwanza", sub: "Mwanza Mwanza · rock city on the lake", icon: "🌅", cx: -1520, cz: -380,
    color: "#38b6d8", density: 1, tall: 1.1,
    streets: ["Barabara ya Ziwa", "Mtaa wa Kenyatta", "Mtaa wa Kirumba", "Mtaa wa Capri Point", "Mtaa wa Mwaloni"],
    blurb: "Baraka's home. Granite boulders balanced like somebody stacked them for fun, Bismarck Rock in the lake, the fish market at dawn, and a ferry out to Ukerewe." },
];
export const town8 = (id: string) => TOWNS8.find((t) => t.id === id) as Town8;

/** Regions you can discover, collect in and fast-travel between. */
export interface Region8 { id: string; name: string; icon: string; cx: number; cz: number; r: number; sub: string }
export const REGIONS8: Region8[] = [
  { id: "dar", name: "Bongo City", icon: "🌆", cx: 0, cz: 0, r: 230, sub: "Kariakoo · Posta · Pwani · Kigamboni" },
  { id: "kibaha", name: "Kibaha", icon: "🍍", cx: -380, cz: -40, r: 165, sub: "Mananasi, mizani na Tumbi" },
  { id: "msolwa", name: "Kijiji cha Msolwa", icon: "🌽", cx: -570, cz: 160, r: 145, sub: "Mashamba, shule na kisima" },
  { id: "morogoro", name: "Morogoro", icon: "⛰️", cx: -760, cz: -60, r: 185, sub: "Uluguru, Soko Kuu na reli" },
  { id: "mikumi", name: "Mikumi — Safari", icon: "🦁", cx: -800, cz: 340, r: 235, sub: "Twiga, tembo, simba na bwawa" },
  { id: "dodoma", name: "Dodoma", icon: "🏛️", cx: -1160, cz: -140, r: 195, sub: "Bunge, zabibu na udongo mwekundu" },
  { id: "arusha", name: "Arusha", icon: "🦒", cx: -960, cz: -580, r: 195, sub: "Saa ya mnara, Meru na kahawa" },
  { id: "mwanza", name: "Mwanza", icon: "🌅", cx: -1520, cz: -400, r: 205, sub: "Ziwa Victoria na miamba" },
  { id: "ukerewe", name: "Ukerewe", icon: "🏝️", cx: -1540, cz: -625, r: 95, sub: "Kisiwa cha ziwani" },
];

/** The real road network. Highways are drivable end to end, GPS routes
 *  over them, and lorries, buses and daladala actually run them. */
export interface Highway8 { id: string; name: string; pts: [number, number][]; dirt?: boolean; width?: number }
export const HIGHWAYS8: Highway8[] = [
  { id: "a7", name: "Barabara Kuu — Dar · Morogoro · Dodoma · Mwanza", width: 13, pts: [
    [-150, 0], [-230, -10], [-310, -28], [-380, -40], [-470, -48], [-580, -54], [-675, -58],
    [-760, -60], [-880, -86], [-1005, -114], [-1160, -140], [-1285, -192], [-1395, -272],
    [-1470, -342], [-1520, -380]] },
  { id: "north", name: "Barabara ya Kaskazini — Dodoma · Arusha", width: 12, pts: [
    [-1160, -140], [-1122, -282], [-1052, -432], [-992, -532], [-960, -580]] },
  { id: "lakes", name: "Barabara ya Ziwa — Arusha · Mwanza", width: 12, pts: [
    [-960, -580], [-1085, -542], [-1225, -472], [-1365, -422], [-1465, -396], [-1520, -380]] },
  { id: "mikumi", name: "Barabara ya Mikumi", width: 11, pts: [
    [-760, -60], [-752, 55], [-758, 150], [-760, 238]] },
  { id: "msolwa", name: "Barabara ya Msolwa", width: 8.5, dirt: true, pts: [
    [-580, -54], [-576, 38], [-570, 118], [-570, 160]] },
  { id: "mwanzaPort", name: "Barabara ya Bandari, Mwanza", width: 11, pts: [[-1520, -380], [-1520, -464]] },
  { id: "arushaAir", name: "Barabara ya Uwanja, Arusha", width: 10, pts: [[-960, -580], [-870, -598], [-800, -610]] },
  { id: "dodomaAir", name: "Barabara ya Uwanja, Dodoma", width: 10, pts: [[-1160, -140], [-1160, -30], [-1160, 34]] },
  { id: "mwanzaAir", name: "Barabara ya Uwanja, Mwanza", width: 10, pts: [[-1395, -272], [-1360, -318], [-1340, -348]] },
  { id: "safariTrack", name: "Njia ya Safari", width: 7.5, dirt: true, pts: [
    [-760, 238], [-772, 292], [-800, 330], [-858, 362], [-920, 352], [-952, 300], [-930, 252],
    [-862, 236], [-800, 258], [-760, 292], [-706, 330], [-662, 318], [-640, 268], [-690, 240], [-760, 238]] },
];

/** Places the story, jobs and markers use. Spread into the game's LOCS. */
export interface Loc8 { x: number; z: number; h: number; name: string }
export const LOCS8: Record<string, Loc8> = {};
for (const t of TOWNS8) {
  LOCS8[t.id] = { x: t.cx + 9, z: t.cz + 9, h: -Math.PI / 2, name: `${t.name} — ${t.streets[0]}` };
  LOCS8[`${t.id}Market`] = { x: t.cx + 30, z: t.cz + 8.5, h: 0, name: `Soko la ${t.name}` };
  LOCS8[`${t.id}Bus`] = { x: t.cx + 122, z: t.cz - 15, h: Math.PI / 2, name: `Kituo cha Basi · ${t.name}` };
  LOCS8[`${t.id}Petrol`] = { x: t.cx - 122, z: t.cz + 15, h: Math.PI / 2, name: `Petroli ya ${t.name}` };
  LOCS8[`${t.id}Race`] = { x: t.cx - 60, z: t.cz + 42, h: Math.PI, name: `${t.name} — mwanzo wa mbio` };
  LOCS8[`${t.id}Police`] = { x: t.cx - 88, z: t.cz - 11, h: 0, name: `Kituo cha Polisi · ${t.name}` };
  LOCS8[`${t.id}Hospital`] = { x: t.cx - 88, z: t.cz + 11, h: Math.PI, name: `Hospitali ya ${t.name}` };
}
Object.assign(LOCS8, {
  ubungo: { x: -192, z: 17, h: -Math.PI / 2, name: "Ubungo — Kituo Kikuu cha Basi" },
  darPetrol8: { x: -232, z: 4, h: Math.PI / 2, name: "Petroli ya Barabara Kuu" },
  weighbridge: { x: -472, z: -38, h: -Math.PI / 2, name: "Mizani ya Kibaha — weighbridge" },
  pineapple: { x: -380, z: 62, h: 0, name: "Mashamba ya Mananasi, Kibaha" },
  msolwa: { x: -570, z: 152, h: 0, name: "Kijiji cha Msolwa" },
  msolwaSchool: { x: -612, z: 138, h: Math.PI / 2, name: "Shule ya Msingi Msolwa" },
  msolwaFarm: { x: -512, z: 196, h: 0, name: "Shamba la Mahindi la Bibi Tatu" },
  msolwaWell: { x: -556, z: 172, h: 0, name: "Kisima cha Msolwa" },
  railway: { x: -760, z: 36, h: 0, name: "Kituo cha Reli · Morogoro" },
  uluguru: { x: -688, z: 58, h: 2.6, name: "Kilele cha Kuona Uluguru — viewpoint" },
  mikumiGate: { x: -760, z: 232, h: 0, name: "Lango la Mikumi — safari gate" },
  mikumiLodge: { x: -858, z: 348, h: -1.2, name: "Lodji ya Tembo — Mikumi lodge" },
  waterhole: { x: -796, z: 316, h: 0.6, name: "Bwawa la Mikumi — the waterhole" },
  rangerPost: { x: -736, z: 246, h: 0, name: "Kituo cha Walinzi — ranger post" },
  bunge: { x: -1160, z: -238, h: Math.PI, name: "Bunge la Tanzania — Parliament" },
  nyerere: { x: -1160, z: -140, h: 0, name: "Viwanja vya Nyerere — Nyerere Square" },
  vineyard: { x: -990, z: -96, h: -Math.PI / 2, name: "Mashamba ya Zabibu — Dodoma vineyards" },
  dodomaAir: { x: -1160, z: 26, h: Math.PI / 2, name: "Uwanja wa Ndege · Dodoma" },
  clockTower: { x: -948, z: -568, h: -2.4, name: "Mnara wa Saa — Arusha Clock Tower" },
  coffee: { x: -800, z: -522, h: -Math.PI / 2, name: "Mashamba ya Kahawa — Arusha coffee" },
  arushaAir: { x: -792, z: -602, h: Math.PI / 2, name: "Uwanja wa Ndege · Arusha" },
  meruView: { x: -960, z: -668, h: Math.PI, name: "Kilele cha Meru — Mount Meru viewpoint" },
  mwanzaPort: { x: -1520, z: -458, h: Math.PI, name: "Bandari ya Mwanza — lake port" },
  fishMwanza: { x: -1472, z: -438, h: Math.PI, name: "Soko la Samaki · Mwaloni, Mwanza" },
  bismarck: { x: -1462, z: -452, h: 2.8, name: "Jiwe la Bismarck — Bismarck Rock" },
  mremaHome: { x: -1432, z: -316, h: Math.PI, name: "Nyumbani kwa Mama Mrema" },
  mwanzaAir: { x: -1340, z: -340, h: Math.PI / 2, name: "Uwanja wa Ndege · Mwanza" },
  ukerewe: { x: -1540, z: -600, h: Math.PI, name: "Nansio · Ukerewe" },
  ukerewePier: { x: -1540, z: -576, h: Math.PI, name: "Gati la Ukerewe" },
  roadStop1: { x: -580, z: -42, h: 0, name: "Mama Lishe wa Barabarani · Chalinze" },
  roadStop2: { x: -1005, z: -102, h: 0, name: "Kituo cha Malori · Kongwa" },
  roadStop3: { x: -1225, z: -460, h: 0, name: "Chai na Mandazi · Karatu Road" },
  petrolChalinze: { x: -584, z: -68, h: Math.PI / 2, name: "Petroli ya Chalinze" },
  petrolKongwa: { x: -1008, z: -128, h: Math.PI / 2, name: "Petroli ya Kongwa" },
  petrolKaratu: { x: -1228, z: -486, h: Math.PI / 2, name: "Petroli ya Karatu" },
  petrolMikumi: { x: -736, z: 214, h: Math.PI / 2, name: "Petroli ya Mikumi" },
} as Record<string, Loc8>);

/** Fast travel: real terminals, real fares, real time passing. */
export interface TravelStop8 { id: string; name: string; loc: string; region: string }
export const BUS_STOPS8: TravelStop8[] = [
  { id: "ubungo", name: "Ubungo · Bongo City", loc: "ubungo", region: "dar" },
  ...TOWNS8.map((t) => ({ id: `${t.id}Bus`, name: `Kituo cha Basi · ${t.name}`, loc: `${t.id}Bus`, region: t.id })),
  { id: "mikumiGate", name: "Lango la Mikumi", loc: "mikumiGate", region: "mikumi" },
  { id: "msolwa", name: "Msolwa (daladala)", loc: "msolwa", region: "msolwa" },
];
export const AIR_STOPS8: TravelStop8[] = [
  { id: "airstrip", name: "Kigamboni · Bongo City", loc: "airstrip", region: "dar" },
  { id: "dodomaAir", name: "Dodoma", loc: "dodomaAir", region: "dodoma" },
  { id: "arushaAir", name: "Arusha", loc: "arushaAir", region: "arusha" },
  { id: "mwanzaAir", name: "Mwanza", loc: "mwanzaAir", region: "mwanza" },
];
export const LAKE_FERRY8: TravelStop8[] = [
  { id: "mwanzaPort", name: "Bandari ya Mwanza", loc: "mwanzaPort", region: "mwanza" },
  { id: "ukerewePier", name: "Ukerewe · Nansio", loc: "ukerewePier", region: "ukerewe" },
];

// ---------------- races: a circuit per town, plus the highway itself ----------------
const circuit = (t: Town8): [number, number][] => [
  [t.cx + 60, t.cz + 42], [t.cx + 60, t.cz - 42], [t.cx - 60, t.cz - 42], [t.cx - 60, t.cz + 42]];
export const RACES8: Race4[] = [
  { id: "kibahaRun", name: "Kibaha Pineapple Run", sw: "Mbio za mananasi", start: "kibahaRace", laps: 2,
    points: circuit(town8("kibaha")), rivals: 4, skill: 0.86, prize: 500000, entry: 30000, carKind: "hatch",
    blurb: "Two laps of the pineapple town while the lorry drivers at the weighbridge bet on the corners." },
  { id: "uluguruGP", name: "Uluguru Grand Prix", sw: "Chini ya milima", start: "morogoroRace", laps: 2,
    points: circuit(town8("morogoro")), rivals: 5, skill: 0.9, prize: 800000, entry: 50000, carKind: "sports",
    blurb: "Morogoro at full chat with the Uluguru filling the windscreen. Soko Kuu provides the crowd and the mangoes." },
  { id: "capitalNight", name: "Capital at Night", sw: "Mji mkuu usiku", start: "dodomaRace", laps: 2, night: true,
    points: circuit(town8("dodoma")), rivals: 5, skill: 0.93, prize: 1200000, entry: 80000, carKind: "sports",
    blurb: "Bunge lit up, ministry cars asleep, red dust in the headlights. The capital races politely and loses loudly." },
  { id: "clockTowerRun", name: "Clock Tower Run", sw: "Mzunguko wa Saa", start: "arushaRace", laps: 2,
    points: [[-900, -538], [-900, -622], [-960, -622], [-1020, -622], [-1020, -538], [-960, -538]],
    rivals: 5, skill: 0.92, prize: 1100000, entry: 70000, carKind: "suv",
    blurb: "Safari SUVs around Arusha, past the Clock Tower, with Meru judging your braking points." },
  { id: "lakeCircuit", name: "Mwanza Lake Circuit", sw: "Mzunguko wa Ziwa", start: "mwanzaRace", laps: 2,
    points: [[-1460, -338], [-1460, -422], [-1520, -422], [-1520, -456], [-1520, -422], [-1580, -422], [-1580, -338]],
    rivals: 5, skill: 0.94, prize: 1400000, entry: 90000, carKind: "sports",
    blurb: "Down to the port, along the lake, back up through the boulders. Baraka learned to drive on these corners." },
  { id: "barabaraKuu", name: "Barabara Kuu — Ubungo to Morogoro", sw: "Barabara kuu nzima", start: "ubungo", laps: 1,
    points: [[-310, -28], [-380, -40], [-470, -48], [-580, -54], [-675, -58], [-760, -60]],
    rivals: 5, skill: 0.9, prize: 2000000, entry: 120000, carKind: "sports",
    blurb: "The real highway, Kibaha and all: lorries, the weighbridge, roadside chai stands going past like they owe you money." },
  { id: "bodaMsolwa", name: "Msolwa Boda Dust", sw: "Vumbi la Msolwa", start: "msolwa", laps: 2,
    points: [[-512, 150], [-512, 200], [-570, 214], [-628, 196], [-628, 140], [-570, 126]],
    rivals: 4, skill: 0.87, prize: 350000, entry: 15000, carKind: "boda",
    blurb: "Dirt roads, maize fields, goats with no respect for racing lines. The village turns out with drums." },
];

// ---------------- side jobs in every district ----------------
export interface Job8 { id: string; region: string; icon: string; label: string; sw: string; pay: number; stops: string[]; blurb: string }
export const JOBS8: Job8[] = [
  { id: "pineappleRun", region: "kibaha", icon: "🍍", label: "Pineapple convoy to Ubungo", sw: "Mananasi kwenda Ubungo", pay: 260000,
    stops: ["pineapple", "weighbridge", "ubungo"], blurb: "Load at the farms, clear the weighbridge honestly, and get Kibaha's pineapples to Dar before the market wakes." },
  { id: "tumbiTaxi", region: "kibaha", icon: "🚕", label: "Tumbi hospital taxi", sw: "Teksi ya Tumbi", pay: 90000,
    stops: ["kibahaHospital", "kibahaMarket", "kibahaBus"], blurb: "A nurse finishing nights, a mother with twins, and Kibaha's shortest shortcuts." },
  { id: "maizeMill", region: "msolwa", icon: "🌽", label: "Maize to the mill", sw: "Mahindi ya kusaga", pay: 110000,
    stops: ["msolwaFarm", "msolwa", "kibahaMarket"], blurb: "Bibi Tatu's harvest goes to the mill, and half the village has added one small bag of their own." },
  { id: "schoolBooks", region: "msolwa", icon: "📚", label: "Books for Msolwa school", sw: "Vitabu vya shule", pay: 80000,
    stops: ["kibahaBus", "msolwaSchool"], blurb: "Boxes of books off the Dar bus, down the dirt road, into a classroom that has been waiting a term." },
  { id: "sokoKuu", region: "morogoro", icon: "🧺", label: "Soko Kuu produce run", sw: "Mazao ya Soko Kuu", pay: 150000,
    stops: ["uluguru", "morogoroMarket", "railway"], blurb: "Mountain vegetables down to Soko Kuu, then the crates that catch the train." },
  { id: "railParcels", region: "morogoro", icon: "🚂", label: "Railway parcels", sw: "Vifurushi vya reli", pay: 130000,
    stops: ["railway", "morogoroHospital", "morogoroMarket"], blurb: "The station master trusts exactly three people with the parcels. Today you are number three." },
  { id: "lodgeSupplies", region: "mikumi", icon: "🦒", label: "Lodge supplies", sw: "Vifaa vya lodji", pay: 220000,
    stops: ["morogoroMarket", "mikumiGate", "mikumiLodge"], blurb: "Rice, gas bottles and one birthday cake, delivered through giraffe country without disturbing either." },
  { id: "rangerPatrol", region: "mikumi", icon: "🛡️", label: "Ranger patrol — snare sweep", sw: "Doria ya walinzi", pay: 240000,
    stops: ["rangerPost", "waterhole", "mikumiLodge", "rangerPost"], blurb: "Drive Ranger Sifa's sweep: check the waterhole, the lodge track and the fence line. Animals keep the right of way." },
  { id: "wineRun", region: "dodoma", icon: "🍇", label: "Dodoma wine to the capital", sw: "Mvinyo wa Dodoma", pay: 280000,
    stops: ["vineyard", "dodomaMarket", "bunge"], blurb: "Tumaini's best crates, from red-earth vines to a Bunge reception that will pretend not to be excited." },
  { id: "ministryCourier", region: "dodoma", icon: "🏛️", label: "Ministry courier", sw: "Mbebaji wa wizara", pay: 170000,
    stops: ["bunge", "dodomaAir", "nyerere"], blurb: "Sealed files, three signatures, and traffic that parts for nobody — not even you." },
  { id: "coffeeRun", region: "arusha", icon: "☕", label: "Arusha coffee export", sw: "Kahawa ya Arusha", pay: 300000,
    stops: ["coffee", "arushaMarket", "arushaAir"], blurb: "Sacks of Meru coffee to the airstrip. Elia says the beans can smell a careless driver." },
  { id: "safariPrep", region: "arusha", icon: "🚙", label: "Safari jeeps ready", sw: "Kuandaa magari ya safari", pay: 180000,
    stops: ["clockTower", "arushaPetrol", "arushaBus"], blurb: "Fuel, tyres, picnic boxes and six tourists who packed for the wrong continent." },
  { id: "fishDawn", region: "mwanza", icon: "🐟", label: "Mwaloni fish at dawn", sw: "Samaki wa Mwaloni", pay: 240000,
    stops: ["fishMwanza", "mwanzaMarket", "mwanzaAir"], blurb: "Nile perch off the boats, through the market, onto the morning flight. Ice is not optional." },
  { id: "lakeTaxi", region: "mwanza", icon: "⛴️", label: "Ferry passengers", sw: "Abiria wa feri", pay: 120000,
    stops: ["mwanzaPort", "mremaHome", "mwanzaBus"], blurb: "Ukerewe aunties with baskets, one goat with a ticket, and everybody knows your mother." },
  { id: "ukereweCassava", region: "ukerewe", icon: "🏝️", label: "Ukerewe cassava", sw: "Mihogo ya Ukerewe", pay: 150000,
    stops: ["ukerewe", "ukerewePier"], blurb: "Island cassava down to the ferry before she sails. The island sets its own timetable." },
];

// ---------------- collectibles: road markers in every region ----------------
export interface Collect8 { id: string; region: string; x: number; z: number; name: string }
export const COLLECT8: Collect8[] = [
  ["kibaha", -380, 62, "Mananasi ya kwanza"], ["kibaha", -472, -34, "Mizani"], ["kibaha", -292, -82, "Maili Moja"], ["kibaha", -468, 8, "Picha ya Ndege"],
  ["msolwa", -556, 172, "Kisima"], ["msolwa", -512, 196, "Shamba la Bibi"], ["msolwa", -612, 132, "Shule"], ["msolwa", -640, 210, "Mbuyu wa Msolwa"],
  ["morogoro", -688, 58, "Kilele cha Uluguru"], ["morogoro", -760, 40, "Reli"], ["morogoro", -848, -124, "Kihonda"], ["morogoro", -672, -140, "Msamvu"],
  ["mikumi", -760, 232, "Lango"], ["mikumi", -796, 316, "Bwawa"], ["mikumi", -920, 352, "Mbuyu mkubwa"], ["mikumi", -662, 318, "Uwanja wa nyumbu"],
  ["dodoma", -1160, -238, "Bunge"], ["dodoma", -990, -96, "Zabibu"], ["dodoma", -1248, -76, "Jiwe la Dodoma"], ["dodoma", -1160, 34, "Uwanja wa ndege"],
  ["arusha", -960, -580, "Mnara wa Saa"], ["arusha", -800, -522, "Kahawa"], ["arusha", -960, -668, "Meru"], ["arusha", -1064, -640, "Njiro"],
  ["mwanza", -1462, -452, "Jiwe la Bismarck"], ["mwanza", -1520, -458, "Bandari"], ["mwanza", -1608, -316, "Miamba"], ["mwanza", -1432, -316, "Nyumbani"],
  ["ukerewe", -1540, -600, "Nansio"], ["ukerewe", -1496, -656, "Pwani ya kaskazini"], ["ukerewe", -1588, -640, "Mashamba"], ["ukerewe", -1540, -576, "Gati"],
  ["dar", -192, 17, "Ubungo"], ["dar", -580, -42, "Chalinze"], ["dar", -1005, -102, "Kongwa"], ["dar", -1225, -460, "Karatu Road"],
].map(([region, x, z, name], i) => ({ id: `road${i}`, region: region as string, x: x as number, z: z as number, name: name as string }));

export const SPECIES8: Record<string, { name: string; sw: string; icon: string; note: string }> = {
  giraffe: { name: "Giraffe", sw: "Twiga", icon: "🦒", note: "Browses the acacia tops and watches you back, politely." },
  zebra: { name: "Zebra", sw: "Pundamilia", icon: "🦓", note: "Stripes in motion. The herd startles, then pretends it didn't." },
  elephant: { name: "Elephant", sw: "Tembo", icon: "🐘", note: "Ears out means give her the road. She has earned it." },
  lion: { name: "Lion", sw: "Simba", icon: "🦁", note: "Asleep in the shade, because being the king is tiring." },
  buffalo: { name: "Buffalo", sw: "Nyati", icon: "🐃", note: "Stares like you owe the whole herd money." },
  gazelle: { name: "Gazelle", sw: "Swala", icon: "🦌", note: "Pronks away at the first loud engine." },
  hippo: { name: "Hippo", sw: "Kiboko", icon: "🦛", note: "Two eyes and a yawn in the waterhole." },
  ostrich: { name: "Ostrich", sw: "Mbuni", icon: "🪶", note: "All legs and confidence." },
};

const ln = (who: string, en: string, sw: string, extra: Partial<Line4> = {}): Line4 => ({ who, en, sw, ...extra });
const C5 = (n: number) => `Chapter 5 · Barabara Kuu — ${n} of 9`;
const choice = (id: string, who: string, promptEn: string, promptSw: string,
  a: [string, string, string, string, string, string], b: [string, string, string, string, string, string],
  ea: object = {}, eb: object = {}) => ({ choice: { id, who, prompt: { en: promptEn, sw: promptSw }, options: [
    { id: a[0], en: a[1], sw: a[2], flag: a[3], ...ea, reply: [ln(who, a[4], a[5], { pose: "talk" })] },
    { id: b[0], en: b[1], sw: b[2], flag: b[3], ...eb, reply: [ln(who, b[4], b[5], { pose: "talk" })] },
  ] } });

// Chapter 5 — Barabara Kuu, the highway home. Neema's label goes
// national, Richi tries to buy the roadside itself, and Baraka finally
// drives the whole country back to the mother he promised he wouldn't
// return to empty-handed.
export const MISSIONS5: Mission4[] = [
  { id: "ubungo", title: "Ubungo, Asubuhi", sub: C5(1), giver: "neema", marker: "ubungo", letter: "N", color: "#ff7ab0", reward: 300000, rep: 6,
    brief: { en: "Neema has buyers in five towns and one driver she trusts.", sw: "Neema ana wanunuzi miji mitano na dereva mmoja anayemwamini." },
    steps: [
      { k: "scene", scene: { title: "BARABARA KUU", sub: "Chapter 5 — The Highway Home", cast: ["neema", "deo", "mama"], loc: "ubungo", mood: "day", lines: [
        ln("neema", "Kibaha, Morogoro, Dodoma, Arusha, Mwanza. NEEMA is not a Kariakoo label any more, mbebaji. It is a country.", "Kibaha, Morogoro, Dodoma, Arusha, Mwanza. NEEMA si lebo ya Kariakoo tena, mbebaji. Ni nchi nzima.", { shot: "wide", pose: "point" }),
        ln("deo", "I packed snacks for six days and courage for two. We are sharing both.", "Nimebeba vitafunwa vya siku sita na ujasiri wa siku mbili. Tunagawana vyote.", { pose: "laugh" }),
        ln("mama", "And at the end of this road is your mother, mtoto. Do not drive past Mwanza like it is a petrol station.", "Na mwisho wa barabara hii ni mama yako, mtoto. Usipite Mwanza kama ni kituo cha petroli.", { act: "hug", shot: "two" }),
        choice("roadPromise", "neema", "\"What are we really driving toward, Baraka?\"", "\"Tunakwenda wapi hasa, Baraka?\"",
          ["home", "\"Home. With full hands, like I promised her.\"", "\"Nyumbani. Mikono imejaa, kama nilivyomwahidi.\"", "roadHome", "Then I will sew something worthy of that doorstep.", "Basi nitashona kitu kinachostahili mlango huo."],
          ["empire", "\"Every town Richi hasn't bought yet.\"", "\"Kila mji ambao Richi hajanunua bado.\"", "roadEmpire", "He has been buying roadside plots all month. So drive fast, but drive kind.", "Amekuwa akinunua viwanja vya barabarani mwezi mzima. Endesha haraka, lakini kwa upole."], { love: ["neema", 10] }, { rep: 6 }),
      ] } },
      { k: "getCar", loc: "ubungo", carKind: "suv", carColor: 0x0e6e6e, label: { en: "Take the safari SUV — the highway is waiting", sw: "Chukua SUV ya safari" }, cp: true },
      { k: "do", join: "neema" },
      { k: "goto", loc: "kibaha", vehicle: true, r: 14, label: { en: "Drive the Barabara Kuu to Kibaha — lorries, daladala and all", sw: "Endesha mpaka Kibaha" } },
      { k: "scene", scene: { cast: ["neema", "deo"], loc: "kibahaMarket", lines: [
        ln("deo", "Pineapples! Baraka, the whole town smells like dessert.", "Mananasi! Baraka, mji mzima unanukia kama tamu.", { pose: "dance", shot: "wide" }),
        ln("neema", "First buyer, first town. If the kitenge sells here, it sells anywhere.", "Mnunuzi wa kwanza, mji wa kwanza. Kitenge kikiuza hapa, kinauza popote.", { pose: "talk", shot: "two" }) ] } },
      { k: "interact", loc: "kibahaMarket", seconds: 3, label: { en: "Deliver Neema's first Kibaha order", sw: "Wasilisha oda ya kwanza" } },
      { k: "do", flag: "ch5Kibaha", toast: "🍍 Kibaha iko wazi — farms, weighbridge, Tumbi, bus stand" },
    ], unlocks: "The Barabara Kuu is open end to end. Buses run from Ubungo to every town." },

  { id: "mizani", title: "Mizani ya Kibaha", sub: C5(2), giver: "deo", marker: "kibahaMarket", letter: "D", color: "#3ddc8e", reward: 450000, rep: 8,
    brief: { en: "Somebody is taxing the pineapple lorries twice. Deo knows the smell.", sw: "Mtu anatoza malori ya mananasi mara mbili." },
    steps: [
      { k: "scene", scene: { cast: ["deo"], loc: "kibahaMarket", lines: [
        ln("deo", "The weighbridge boys have new jackets, ndugu. Richi jackets. Every pineapple lorry pays his 'road fee' now.", "Vijana wa mizani wana jaketi mpya, ndugu. Jaketi za Richi. Kila lori la mananasi linalipa 'ada ya barabara' yake sasa.", { pose: "angry", shot: "close" }),
        ln("baraka", "Then we load a lorry and let them try to tax us.", "Basi tunapakia lori na kuwaacha wajaribu kututoza.", { pose: "talk" }) ] } },
      { k: "goto", loc: "pineapple", r: 12, label: { en: "Load pineapples at the farms south of Kibaha", sw: "Pakia mananasi mashambani" }, cp: true },
      { k: "interact", loc: "pineapple", seconds: 3, label: { en: "Crates on, ropes tight", sw: "Makreti tayari" } },
      { k: "goto", loc: "weighbridge", r: 12, label: { en: "Take the load through the weighbridge", sw: "Pitisha mzigo mizanini" } },
      { k: "fight", loc: "weighbridge", n: 4, guns: false, gang: "thugs", label: { en: "Richi's 'road fee' collectors disagree with you", sw: "Watoza ada wa Richi" } },
      { k: "scene", scene: { cast: ["deo", "neema"], loc: "weighbridge", mood: "sunset", lines: [
        ln("deo", "The lorry drivers are honking for you, ndugu! That is a national anthem out here.", "Madereva wa malori wanakupigia honi, ndugu! Hiyo ni wimbo wa taifa huku.", { pose: "dance", shot: "wide" }),
        choice("weighbridge", "neema", "The drivers want to know who runs the road now.", "Madereva wanataka kujua nani anaendesha barabara sasa.",
          ["drivers", "\"Nobody taxes a pineapple twice. The road is yours.\"", "\"Hakuna anayetoza nanasi mara mbili. Barabara ni yenu.\"", "roadDrivers", "That is why they will carry NEEMA crates for free, you know.", "Ndiyo maana watabeba makreti ya NEEMA bure, unajua."],
          ["kariakoo", "\"Kariakoo keeps this road honest — for a fair price.\"", "\"Kariakoo itailinda barabara hii — kwa bei ya haki.\"", "roadKariakoo", "A fair price, Baraka. I will be checking your arithmetic.", "Bei ya haki, Baraka. Nitakagua hesabu zako."], { love: ["neema", 8], rep: 4 }, { cash: 250000 }) ] } },
    ], unlocks: "Roadside stops and petrol stations trust you now. Msolwa village is down the dirt road." },

  { id: "msolwaHarvest", title: "Mavuno ya Msolwa", sub: C5(3), giver: "mama", marker: "msolwa", letter: "M", color: "#ffb35e", reward: 400000, rep: 8,
    brief: { en: "Mama Nia's cousin, a maize harvest, and a village that feeds strangers first.", sw: "Binamu wa Mama Nia na mavuno ya mahindi." },
    steps: [
      { k: "scene", scene: { cast: ["mama", "neema"], loc: "msolwa", lines: [
        ln("mama", "Msolwa! I was born two fields from here. Bibi Tatu still cooks like the whole road is coming to dinner.", "Msolwa! Nilizaliwa mashamba mawili kutoka hapa. Bibi Tatu bado anapika kama barabara nzima inakuja kula.", { shot: "wide", pose: "wave" }),
        ln("neema", "Maize, bananas, goats with opinions… Baraka, this is a print. This whole village is a print.", "Mahindi, ndizi, mbuzi wenye maoni… Baraka, hii ni nakshi. Kijiji hiki chote ni nakshi.", { pose: "talk", shot: "two" }) ] } },
      { k: "goto", loc: "msolwaFarm", r: 10, label: { en: "Help Bibi Tatu bring in the maize", sw: "Saidia kuvuna mahindi" }, cp: true },
      { k: "interact", loc: "msolwaFarm", seconds: 4, label: { en: "Sacks filled, goats unimpressed", sw: "Magunia yamejaa" } },
      { k: "goto", loc: "msolwaSchool", r: 10, label: { en: "Drop the school's share at Msolwa primary", sw: "Peleka sehemu ya shule" } },
      { k: "race", race: "bodaMsolwa", must: 3, label: { en: "The village boda boys challenge the city man", sw: "Boda wa kijijini wanakupa changamoto" } },
      { k: "scene", scene: { cast: ["mama", "neema"], loc: "msolwaWell", mood: "sunset", lines: [
        ln("mama", "You see? The country is not empty between the towns, mtoto. It is where everybody actually lives.", "Unaona? Nchi si tupu kati ya miji, mtoto. Ndiko watu wanaoishi hasa.", { act: "hug", shot: "two" }),
        ln("neema", "Msolwa print. Maize gold on well-water blue. Your mother gets the first bolt.", "Nakshi ya Msolwa. Dhahabu ya mahindi juu ya bluu ya kisima. Mama yako atapata kitambaa cha kwanza.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", flag: "ch5Msolwa", love: ["neema", 8] },
    ], unlocks: "Msolwa village jobs and the boda dust race stay open." },

  { id: "uluguru", title: "Chini ya Uluguru", sub: C5(4), giver: "neema", marker: "morogoroMarket", letter: "N", color: "#3ddc8e", reward: 550000, rep: 9,
    brief: { en: "Soko Kuu, the railway, and Richi's surveyors on the viewpoint.", sw: "Soko Kuu, reli, na wapimaji wa Richi." },
    steps: [
      { k: "scene", scene: { cast: ["neema"], loc: "morogoroMarket", lines: [
        ln("neema", "Morogoro green is a different green, Baraka. Mountain green. I want it before Richi paves the viewpoint into a car park.", "Kijani cha Morogoro ni kijani kingine, Baraka. Kijani cha milima. Nakihitaji kabla Richi hajafanya kilele maegesho.", { shot: "wide", pose: "point" }) ] } },
      { k: "interact", loc: "morogoroMarket", seconds: 3, label: { en: "Open the NEEMA stall at Soko Kuu", sw: "Fungua banda la NEEMA" }, cp: true },
      { k: "goto", loc: "railway", r: 12, label: { en: "Collect the cloth bales off the train", sw: "Chukua mizigo ya reli" } },
      { k: "goto", loc: "uluguru", r: 12, label: { en: "Drive up to the Uluguru viewpoint", sw: "Panda kilele cha Uluguru" } },
      { k: "fight", loc: "uluguru", n: 4, guns: true, gang: "posta", label: { en: "Richi's survey crew protects its flags", sw: "Wapimaji wa Richi" } },
      { k: "scene", scene: { cast: ["neema"], loc: "uluguru", mood: "sunset", lines: [
        ln("neema", "Look at it. The whole town in the mountain's lap, and he wanted parking spaces.", "Itazame. Mji mzima mapajani mwa mlima, naye alitaka maegesho.", { shot: "orbit", pose: "wave" }),
        choice("viewpoint", "neema", "\"What do we do with a view like this?\"", "\"Tunafanya nini na mandhari kama hii?\"",
          ["people", "\"Leave it to the people who climb it.\"", "\"Iwaachie watu wanaopanda.\"", "viewPeople", "Good. Some things NEEMA only borrows for a print.", "Vizuri. Vitu vingine NEEMA huviazima tu kwa nakshi."],
          ["stall", "\"A chai stall and Neema cloth at the top. Honest money.\"", "\"Banda la chai na nguo za Neema kileleni. Pesa za haki.\"", "viewStall", "Honest money with that view? Mbebaji, you are learning.", "Pesa za haki na mandhari hiyo? Mbebaji, unajifunza."], { love: ["neema", 10] }, { cash: 200000, rep: 4 }) ] } },
    ], unlocks: "Morogoro's market, railway and viewpoint are yours to revisit. Mikumi is south." },

  { id: "mikumiSimba", title: "Simba wa Mikumi", sub: C5(5), giver: "sifa", marker: "mikumiGate", letter: "🦁", color: "#e8b13a", reward: 700000, rep: 12,
    brief: { en: "Ranger Sifa, a camera, and animals who did not ask for any of this.", sw: "Mlinzi Sifa, kamera, na wanyama." },
    steps: [
      { k: "scene", scene: { cast: ["sifa", "neema"], loc: "mikumiGate", lines: [
        ln("sifa", "Rules of Mikumi, city man. The animals have the road, the camera is your only weapon, and if an elephant flaps her ears, you reverse like your life is a gift.", "Sheria za Mikumi, mtu wa mjini. Wanyama wana barabara, kamera ndiyo silaha yako pekee, na tembo akipiga masikio, unarudi nyuma kama maisha yako ni zawadi.", { shot: "two", pose: "point" }),
        ln("neema", "Twiga, tembo, simba. Photograph them well, mbebaji — this collection walks on four legs.", "Twiga, tembo, simba. Wapige picha vizuri, mbebaji — mkusanyiko huu unatembea kwa miguu minne.", { pose: "talk" }) ] } },
      { k: "photo8", n: 4, loc: "waterhole", label: { en: "Photograph 4 different species — gold button near an animal", sw: "Piga picha aina 4 za wanyama" }, cp: true },
      { k: "goto", loc: "rangerPost", r: 12, label: { en: "Bring Sifa the photos — and the snare wire you spotted", sw: "Mletee Sifa picha" } },
      { k: "scene", scene: { cast: ["sifa"], loc: "rangerPost", lines: [
        ln("sifa", "Snares by the lodge track. Poachers, and somebody in a city jacket pays them. Ride with me, Baraka — we cut wire first, then we talk.", "Mitego karibu na njia ya lodji. Majangili, na mtu mwenye jaketi la mjini anawalipa. Panda nami, Baraka — tunakata waya kwanza.", { pose: "angry", shot: "close" }) ] } },
      { k: "interact", loc: "mikumiLodge", seconds: 4, label: { en: "Cut the snares along the lodge track", sw: "Kata mitego" } },
      { k: "fight", loc: "mikumiLodge", n: 3, guns: false, gang: "thugs", label: { en: "The wire's owners object — fists only, Sifa is watching", sw: "Wenye mitego wanapinga" } },
      { k: "scene", scene: { cast: ["sifa", "neema"], loc: "waterhole", mood: "sunset", lines: [
        ln("sifa", "The giraffes will drink in peace tonight. You may run tours here, city man. My animals have voted.", "Twiga watakunywa kwa amani usiku huu. Unaweza kuendesha ziara hapa, mtu wa mjini. Wanyama wangu wamepiga kura.", { pose: "talk", shot: "wide" }),
        ln("neema", "Sunset, hippos, and you smell of dust and good decisions. Keep going, mbebaji.", "Machweo, viboko, na unanukia vumbi na maamuzi mazuri. Endelea, mbebaji.", { act: "hug", shot: "orbit" }) ] } },
      { k: "do", flag: "ch5Mikumi", love: ["neema", 8], toast: "🦁 Ziara za safari ziko wazi — tours pay per species photographed" },
    ], unlocks: "Safari tours and the photo album are open at the Mikumi gate." },

  { id: "bunge", title: "Bunge na Zabibu", sub: C5(6), giver: "tumaini", marker: "nyerere", letter: "T", color: "#f0c75e", reward: 750000, rep: 12,
    brief: { en: "The capital, a vineyard, and Richi in a suit this time.", sw: "Mji mkuu, mashamba ya zabibu, na Richi kwa suti." },
    steps: [
      { k: "scene", scene: { cast: ["tumaini", "neema"], loc: "nyerere", lines: [
        ln("tumaini", "Dodoma! Red earth, big sky, and my vines make the only argument Parliament ever agrees on.", "Dodoma! Udongo mwekundu, anga kubwa, na mizabibu yangu ndiyo hoja pekee Bunge hukubaliana.", { shot: "wide", pose: "wave" }),
        ln("neema", "Richi is here too. A suit, a tender, and a plan to own every roadside stop from Ubungo to Mwanza.", "Richi yuko hapa pia. Suti, zabuni, na mpango wa kumiliki kila kituo cha barabarani kutoka Ubungo mpaka Mwanza.", { pose: "angry", shot: "close" }) ] } },
      { k: "goto", loc: "vineyard", r: 12, label: { en: "Load Tumaini's wine at the vineyards", sw: "Pakia mvinyo wa Tumaini" }, cp: true },
      { k: "interact", loc: "vineyard", seconds: 3, label: { en: "Crates padded — Dodoma wine travels like royalty", sw: "Makreti yamefungwa vizuri" } },
      { k: "goto", loc: "bunge", vehicle: true, r: 14, label: { en: "Deliver to Bunge before the reception", sw: "Wasilisha Bungeni" } },
      { k: "scene", scene: { cast: ["richi", "neema", "tumaini"], loc: "bunge", lines: [
        ln("richi", "Baraka! Still delivering things. I am buying the road the things travel on. One tender, five towns, no more little chai stalls in my way.", "Baraka! Bado unawasilisha vitu. Mimi nanunua barabara ambayo vitu vinasafiria. Zabuni moja, miji mitano, hakuna vibanda vya chai njiani mwangu.", { shot: "close", pose: "point" }),
        ln("tumaini", "Those chai stalls fed your surveyors, Richi. Dodoma remembers who pours the tea.", "Vibanda hivyo vilawalisha wapimaji wako, Richi. Dodoma inakumbuka anayemimina chai.", { pose: "angry" }),
        choice("bungeTender", "neema", "The tender closes in Arusha. Everyone is listening.", "Zabuni inafungwa Arusha. Kila mtu anasikiliza.",
          ["coop", "\"Then the roadside bids together. Every stall, one cooperative.\"", "\"Basi barabara itazabuni pamoja. Kila kibanda, ushirika mmoja.\"", "roadCoop", "A cooperative from Ubungo to Mwanza. Mbebaji, that is a collection too.", "Ushirika kutoka Ubungo mpaka Mwanza. Mbebaji, huo nao ni mkusanyiko."],
          ["outbid", "\"Kariakoo outbids him. We hold the road ourselves.\"", "\"Kariakoo itamzidi. Tunaishika barabara wenyewe.\"", "roadOutbid", "Keys, not chains. I keep saying it because it keeps mattering.", "Funguo, si minyororo. Nasema hivyo kwa sababu bado ina maana."], { love: ["neema", 12], rep: 6 }, { rep: 8 }) ] } },
      { k: "race", race: "capitalNight", must: 3, label: { en: "The capital's night racers want a word", sw: "Wakimbiaji wa usiku wa mji mkuu" } },
    ], unlocks: "Dodoma's Bunge, vineyards, airstrip and night race stay open." },

  { id: "meru", title: "Saa ya Arusha", sub: C5(7), giver: "elia", marker: "clockTower", letter: "E", color: "#7be4c8", reward: 800000, rep: 12,
    brief: { en: "Clock Tower, coffee, safari jeeps — and the tender's last signature.", sw: "Mnara wa Saa, kahawa, na sahihi ya mwisho." },
    steps: [
      { k: "scene", scene: { cast: ["elia", "neema"], loc: "clockTower", lines: [
        ln("elia", "Arusha! Halfway to everywhere, and Meru checks your watch for you. Richi's people are buying signatures at the airstrip, Baraka.", "Arusha! Nusu ya njia kwenda popote, na Meru inakagua saa yako. Watu wa Richi wananunua sahihi uwanjani, Baraka.", { shot: "wide", pose: "point" }),
        ln("neema", "Then we collect honest ones faster. Coffee first — Elia's growers sign nothing without coffee.", "Basi tunakusanya za haki haraka zaidi. Kahawa kwanza — wakulima wa Elia hawasaini chochote bila kahawa.", { pose: "talk", shot: "two" }) ] } },
      { k: "goto", loc: "coffee", r: 12, label: { en: "The coffee growers under Meru", sw: "Wakulima wa kahawa" }, cp: true },
      { k: "interact", loc: "coffee", seconds: 3, label: { en: "Signatures, sacks and very strong coffee", sw: "Sahihi na kahawa kali" } },
      { k: "goto", loc: "arushaAir", r: 14, label: { en: "Beat Richi's crew to the airstrip office", sw: "Watangulie watu wa Richi uwanjani" } },
      { k: "fight", loc: "arushaAir", n: 5, guns: true, gang: "posta", label: { en: "Richi's signature buyers, armed and late", sw: "Wanunuzi wa sahihi wa Richi" } },
      { k: "race", race: "clockTowerRun", must: 3, label: { en: "Elia settles Arusha bragging rights properly", sw: "Mbio za Mnara wa Saa" } },
      { k: "scene", scene: { cast: ["elia", "neema"], loc: "meruView", mood: "sunset", lines: [
        ln("elia", "Meru in front, Kilimanjaro behind you, and Richi's tender missing its last page. Drive home, Baraka. Mwanza is waiting.", "Meru mbele, Kilimanjaro nyuma yako, na zabuni ya Richi inakosa ukurasa wake wa mwisho. Endesha nyumbani, Baraka. Mwanza inasubiri.", { shot: "orbit", pose: "wave" }) ] } },
      { k: "do", flag: "ch5Arusha", love: ["neema", 8] },
    ], unlocks: "Arusha's coffee, airstrip and Clock Tower race stay open. The lake road calls." },

  { id: "nyumbani", title: "Nyumbani — Mwanza", sub: C5(8), giver: "mrema", marker: "mwanzaBus", letter: "🌅", color: "#38b6d8", reward: 900000, rep: 14,
    brief: { en: "The road ends at a doorstep in Mwanza, and a promise comes due.", sw: "Barabara inaishia mlangoni Mwanza." },
    steps: [
      { k: "scene", scene: { cast: ["neema", "deo"], loc: "mwanzaBus", lines: [
        ln("deo", "Mwanza, ndugu. I can see the lake. I can also see you rehearsing what to say to your mother.", "Mwanza, ndugu. Naona ziwa. Nakuona pia ukifanya mazoezi ya kumwambia mama yako.", { pose: "laugh", shot: "wide" }),
        ln("neema", "Hands full, mbebaji. Msolwa cloth, Dodoma wine, Arusha coffee — and me. Walk slowly. She has waited long enough to enjoy this.", "Mikono imejaa, mbebaji. Kitambaa cha Msolwa, mvinyo wa Dodoma, kahawa ya Arusha — na mimi. Tembea pole pole.", { act: "hug", shot: "two" }) ] } },
      { k: "goto", loc: "mremaHome", r: 10, label: { en: "Home. Mama Mrema's doorstep", sw: "Nyumbani. Mlango wa Mama Mrema" }, cp: true },
      { k: "scene", scene: { cast: ["mrema", "neema", "deo"], loc: "mremaHome", mood: "sunset", lines: [
        ln("mrema", "Baraka Mrema. You left with one bag and a cracked phone. Look at you now — and look at who you brought me.", "Baraka Mrema. Uliondoka na begi moja na simu iliyopasuka. Jitazame sasa — na mtazame uliyeniletea.", { act: "hug", shot: "close" }),
        ln("neema", "Shikamoo, Mama. He carried my whole country in one SUV and never dropped a crate.", "Shikamoo, Mama. Amebeba nchi yangu nzima kwenye SUV moja na hakudondosha kreti hata moja.", { pose: "talk", shot: "two" }),
        ln("mrema", "Marahaba, mtoto wangu. Eat first — the lake fish is ready. Then you will tell me about this Richi, and I will tell you what Mwanza does to men who buy roads.", "Marahaba, mtoto wangu. Kuleni kwanza — samaki wa ziwani tayari. Halafu utaniambia kuhusu Richi huyu, nami nitakuambia Mwanza inawafanya nini wanaonunua barabara.", { pose: "laugh" }),
        choice("mamaPromise", "mrema", "\"And the wedding, Baraka? A mother may ask.\"", "\"Na harusi, Baraka? Mama anaweza kuuliza.\"",
          ["lake", "\"Bongoyo for the vows, Mwanza for the feast. Both waters.\"", "\"Bongoyo kwa viapo, Mwanza kwa karamu. Maji yote mawili.\"", "weddingBothWaters", "Both waters. Your father would have danced at that answer.", "Maji yote mawili. Baba yako angecheza kwa jibu hilo."],
          ["soon", "\"Soon, Mama. The road just had to come first.\"", "\"Hivi karibuni, Mama. Barabara ilibidi ianze.\"", "weddingSoon", "Soon is a word young men hide in. I will be sewing anyway.", "Hivi karibuni ni neno vijana hujificha ndani yake. Nitashona hata hivyo."], { love: ["neema", 16] }, { love: ["neema", 6] }) ] } },
      { k: "goto", loc: "fishMwanza", r: 12, label: { en: "Dawn at Mwaloni fish market with Mama", sw: "Alfajiri Soko la Mwaloni" } },
      { k: "interact", loc: "fishMwanza", seconds: 3, label: { en: "Every fishwife in Mwanza signs the cooperative book", sw: "Wavuvi wote wanasaini" } },
      { k: "do", flag: "ch5Mwanza", toast: "🌅 Mwanza iko wazi — lake, boulders, ferry to Ukerewe" },
    ], unlocks: "Mwanza and the Ukerewe ferry are open. Mama Mrema's door is always open." },

  { id: "jiweLaBismarck", title: "Jiwe la Bismarck", sub: "Chapter 5 · Finale", giver: "neema", marker: "mwanzaPort", letter: "N", color: "#fcd116", reward: 1800000, rep: 20,
    brief: { en: "Ukerewe at dawn, Richi at the port, and the whole road deciding.", sw: "Ukerewe alfajiri, Richi bandarini, barabara nzima inaamua." },
    steps: [
      { k: "scene", scene: { cast: ["neema", "mrema"], loc: "mwanzaPort", lines: [
        ln("mrema", "The island signs last, mtoto. Ukerewe has never let Dar es Salaam decide anything for it.", "Kisiwa kinasaini mwisho, mtoto. Ukerewe haijawahi kuiruhusu Dar kuamua chochote kwa ajili yake.", { shot: "two", pose: "point" }),
        ln("neema", "Ferry over, signatures, ferry back. Richi lands at the port at sunset with his tender and his jackets.", "Feri kwenda, sahihi, feri kurudi. Richi anatua bandarini machweo na zabuni yake na jaketi zake.", { pose: "talk" }) ] } },
      { k: "goto", loc: "ukerewe", r: 14, label: { en: "Cross to Ukerewe — the lake ferry from Mwanza port", sw: "Vuka kwenda Ukerewe kwa feri" }, cp: true },
      { k: "interact", loc: "ukerewe", seconds: 3, label: { en: "Nansio signs. The island has opinions and cassava", sw: "Nansio inasaini" } },
      { k: "goto", loc: "mwanzaPort", r: 14, label: { en: "Back to Mwanza port before Richi's sunset landing", sw: "Rudi bandarini Mwanza" } },
      { k: "fight", loc: "mwanzaPort", n: 6, guns: true, gang: "posta", waves: 1, label: { en: "Richi's jackets try to take the signature book", sw: "Jaketi za Richi zinataka kitabu cha sahihi" } },
      { k: "scene", scene: { cast: ["richi", "neema", "mrema", "deo"], loc: "bismarck", mood: "sunset", lines: [
        ln("richi", "A cooperative? Chai stalls and fishwives and one driver? Baraka, that is not a company.", "Ushirika? Vibanda vya chai na wavuvi na dereva mmoja? Baraka, hiyo si kampuni.", { shot: "close", pose: "angry" }),
        ln("mrema", "No, mtoto wa watu. It is a country. The tender board counted the signatures an hour ago.", "Hapana, mtoto wa watu. Ni nchi. Bodi ya zabuni ilihesabu sahihi saa moja iliyopita.", { pose: "point", shot: "two" }),
        choice("roadFinal", "neema", "The sun is going into the lake. Everyone is waiting.", "Jua linazama ziwani. Kila mtu anasubiri.",
          ["coop", "\"The road earns for the people who feed it. Ubungo to Ukerewe.\"", "\"Barabara inachuma kwa watu wanaoisha. Ubungo mpaka Ukerewe.\"", "roadCoopWins", "Then NEEMA rides free forever, and so does every pineapple in Kibaha.", "Basi NEEMA inasafiri bure milele, na kila nanasi la Kibaha pia."],
          ["keys", "\"Cooperative keys, Kariakoo bookings. Everyone eats.\"", "\"Funguo za ushirika, oda za Kariakoo. Kila mtu anakula.\"", "roadShares", "Keys, not chains — and this time you said it first.", "Funguo, si minyororo — na safari hii umesema kwanza."], { love: ["neema", 16], rep: 8 }, { cash: 400000, rep: 8 }) ] } },
      { k: "scene", scene: { cast: ["neema", "mrema", "deo", "mama"], loc: "bismarck", mood: "sunset", lines: [
        ln("deo", "Kariakoo to Mwanza, ndugu! The bajaj would never have survived it, but we did!", "Kariakoo mpaka Mwanza, ndugu! Bajaj isingeweza, lakini sisi tumeweza!", { pose: "dance", shot: "wide" }),
        ln("mama", "Two mothers, one road, and a wedding with two waters. Eat, all of you. The lake provides.", "Mama wawili, barabara moja, na harusi yenye maji mawili. Kuleni, nyote. Ziwa linatoa.", { act: "hug", shot: "two" }),
        ln("neema", "Barabara kuu, Baraka. You drove the whole country home.", "Barabara kuu, Baraka. Umeendesha nchi nzima nyumbani.", { act: "kiss", shot: "orbit" }) ] } },
      { k: "do", flag: "chapter5", love: ["neema", 12], sms: ["mrema", "Mtoto, nyumba iko wazi siku zote. Lete Neema tena — na usisahau samaki. 🌅"] },
    ], unlocks: "Chapter 5 complete. Five towns, a village, a safari, a lake island and the whole highway stay open." },
];
