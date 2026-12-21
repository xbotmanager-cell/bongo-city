// BONGO CITY saves — on the device, where they belong.
//
// This file replaces the Muse space's server actions with a local
// implementation of exactly the same five functions (loadSave, listSaves,
// writeSave, restoreBackup, clearSave), so App.tsx never noticed the move.
// The Zod schema below is the server's schema verbatim: it stays the judge
// of what a valid save is, and because every stage added its fields with
// defaults, a Stage 1 save still loads in 1.2 — including one exported
// from the web version and imported here.
//
// Storage: Capacitor Filesystem (app-private Data directory) in the
// Android app, localStorage when the same build runs in a plain browser.
// Either way a slot is one JSON file per copy:
//
//   saves/slot-1.json          saves/slot-1.backup.json
//
// Writes are atomic-ish on purpose: the new save goes to a temp file
// first and is renamed over the old one, because Android can kill a
// backgrounded app mid-write and a torn JSON file is exactly what the
// backup system exists to survive. Better not to need it. Manual saves,
// imports and deletes still copy the outgoing game into the backup first,
// and a damaged main copy still falls back to that backup on load.
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { z } from "zod";

const saveSchema = z.object({
  x: z.number(), z: z.number(), heading: z.number(),
  cash: z.number().int().min(0), health: z.number().min(0).max(100),
  timeOfDay: z.number().min(0).max(24),
  quality: z.enum(["low","medium","high","ultra"]),
  sensitivity: z.number().min(0.3).max(2.5),
  sound: z.boolean(),
  pickups: z.array(z.number().int()).max(200),
  distanceKm: z.number().min(0),
  // Stage 2 wanted-related stats; defaults keep Stage 1 saves loading
  busted: z.number().int().min(0).default(0),
  wasted: z.number().int().min(0).default(0),
  carjacks: z.number().int().min(0).default(0),
  finesPaid: z.number().int().min(0).default(0),
  // Stage 3: bank account, hunger, shopping bag, wardrobe, places entered
  bank: z.number().int().min(0).default(0),
  hunger: z.number().min(0).max(100).default(82),
  inventory: z.array(z.object({ id: z.string().max(40), n: z.number().int().min(0).max(99) })).max(80).default([]),
  outfit: z.string().max(40).default("street"),
  wardrobe: z.array(z.string().max(40)).max(40).default(["street"]),
  visited: z.array(z.number().int()).max(600).default([]),
  itemsBought: z.number().int().min(0).default(0),
  mealsEaten: z.number().int().min(0).default(0),
  // Stage 3 voices: English speech, Swahili subtitles by default
  subtitles: z.enum(["sw", "en", "off"]).default("off"),
  voices: z.boolean().default(true),
  // Stage 4: the whole story — progress, choices, love, guns, races, phone
  s4: z.object({
    mission: z.number().int().min(0).max(60).default(0),
    done: z.array(z.string().max(40)).max(60).default([]),
    flags: z.array(z.string().max(60)).max(200).default([]),
    love: z.record(z.string().max(30), z.number().min(0).max(100)).default({}),
    met: z.array(z.string().max(30)).max(40).default(["deo", "mama"]),
    dates: z.number().int().min(0).default(0),
    lastDate: z.record(z.string().max(30), z.number()).default({}),
    girlfriend: z.string().max(30).default(""),
    weapons: z.record(z.string().max(20), z.object({
      mag: z.number().int().min(0).max(500), reserve: z.number().int().min(0).max(5000),
    })).default({}),
    weapon: z.string().max(20).default("fists"),
    armor: z.number().min(0).max(100).default(0),
    races: z.record(z.string().max(30), z.object({
      wins: z.number().int().min(0), best: z.number().min(0),
    })).default({}),
    rep: z.number().min(0).default(0),
    robberies: z.number().int().min(0).default(0),
    heists: z.number().int().min(0).default(0),
    jobs: z.number().int().min(0).default(0),
    downs: z.number().int().min(0).default(0),
    shots: z.number().int().min(0).default(0),
    clock: z.number().min(0).default(0),
    cooldowns: z.record(z.string().max(60), z.number()).default({}),
    msgs: z.array(z.object({
      from: z.string().max(30), text: z.string().max(400), t: z.number(), read: z.boolean(),
    })).max(40).default([]),
  }).default({
    mission: 0, done: [], flags: [], love: {}, met: ["deo", "mama"], dates: 0, lastDate: {},
    girlfriend: "", weapons: {}, weapon: "fists", armor: 0, races: {}, rep: 0,
    robberies: 0, heists: 0, jobs: 0, downs: 0, shots: 0, clock: 0, cooldowns: {}, msgs: [],
  }),
  // Stage 5: turf, crew, planned heists, Kweka, the night market.
  // Defaults keep every Stage 1-4 save loading exactly as it was.
  s5: z.object({
    turf: z.record(z.string().max(30), z.string().max(30)).default({}),
    pot: z.number().int().min(0).default(0),
    lastIncome: z.number().min(0).default(0),
    incomeTotal: z.number().int().min(0).default(0),
    warsWon: z.number().int().min(0).default(0),
    warsLost: z.number().int().min(0).default(0),
    defenses: z.number().int().min(0).default(0),
    crew: z.number().int().min(0).max(3).default(0),
    crewArmed: z.number().int().min(0).max(2).default(0),
    crewFollowing: z.boolean().default(true),
    heistsDone: z.array(z.string().max(30)).max(20).default([]),
    heistsCount: z.number().int().min(0).default(0),
    heistEarned: z.number().int().min(0).default(0),
    bribes: z.number().int().min(0).default(0),
    payoffUntil: z.number().min(0).default(0),
    plates: z.number().int().min(0).max(99).default(0),
    kits: z.number().int().min(0).max(99).default(0),
    grenades: z.number().int().min(0).default(0),
    snipes: z.number().int().min(0).default(0),
    dealerSpent: z.number().int().min(0).default(0),
  }).default({
    turf: {}, pot: 0, lastIncome: 0, incomeTotal: 0, warsWon: 0, warsLost: 0, defenses: 0,
    crew: 0, crewArmed: 0, crewFollowing: true, heistsDone: [], heistsCount: 0, heistEarned: 0,
    bribes: 0, payoffUntil: 0, plates: 0, kits: 0, grenades: 0, snipes: 0, dealerSpent: 0,
  }),
  // Stage 6: owned cars with every customization, petrol, radio, camera.
  s6: z.object({
    cars: z.array(z.object({
      id: z.string().max(40), kind: z.string().max(20), name: z.string().max(60),
      garage: z.string().max(20), stored: z.boolean(), insured: z.boolean(),
      x: z.number(), z: z.number(), heading: z.number(),
      fuel: z.number().min(0).max(100), damage: z.number().min(0).max(1),
      paint: z.string().max(20), finish: z.string().max(20), rims: z.string().max(20),
      spoiler: z.string().max(20), neon: z.string().max(20),
      engine: z.number().int().min(0).max(3), brakes: z.number().int().min(0).max(3),
      tyres: z.number().int().min(0).max(3), armour: z.number().int().min(0).max(3),
    })).max(8).default([]),
    jerry: z.number().int().min(0).max(4).default(1),
    radio: z.number().int().min(0).max(10).default(0), radioOn: z.boolean().default(true),
    camera: z.string().max(20).default("chase"),
    fuelBought: z.number().int().min(0).default(0), repairs: z.number().int().min(0).default(0),
    deliveries: z.number().int().min(0).default(0), claims: z.number().int().min(0).default(0),
    customSpent: z.number().int().min(0).default(0), jobs6: z.number().int().min(0).default(0),
    sirenJobs: z.number().int().min(0).default(0),
  }).default({
    cars: [], jerry: 1, radio: 0, radioOn: true, camera: "chase", fuelBought: 0, repairs: 0,
    deliveries: 0, claims: 0, customSpent: 0, jobs6: 0, sirenJobs: 0,
  }),
  // Stage 7: owned boats and aircraft wherever you left them, the fish
  // in the crate, pearls, treasure and rings, licences and records.
  s7: z.object({
    craft: z.array(z.object({
      id: z.string().max(20), x: z.number(), z: z.number(), y: z.number().min(-2).max(200),
      heading: z.number(), fuel: z.number().min(0).max(100), damage: z.number().min(0).max(1),
    })).max(6).default([]),
    found: z.array(z.string().max(30)).max(80).default([]),
    fish: z.array(z.object({ id: z.string().max(20), kg: z.number().min(0).max(60) })).max(40).default([]),
    fishCaught: z.number().int().min(0).default(0), fishEarned: z.number().int().min(0).default(0),
    bestFish: z.number().min(0).default(0), ferryTrips: z.number().int().min(0).default(0),
    flights: z.number().int().min(0).default(0), landings: z.number().int().min(0).default(0),
    jumps: z.number().int().min(0).default(0), dives: z.number().int().min(0).default(0),
    treasures: z.number().int().min(0).default(0), rescues: z.number().int().min(0).default(0),
    chutes: z.number().int().min(0).max(9).default(1),
    races7: z.record(z.string().max(30), z.object({
      wins: z.number().int().min(0), best: z.number().min(0),
    })).default({}),
    rentPaid: z.number().int().min(0).default(0),
  }).default({
    craft: [], found: [], fish: [], fishCaught: 0, fishEarned: 0, bestFish: 0,
    ferryTrips: 0, flights: 0, landings: 0, jumps: 0, dives: 0, treasures: 0,
    rescues: 0, chutes: 1, races7: {}, rentPaid: 0,
  }),

  // Stage 8: regions discovered, road markers, the safari photo album,
  // tours, regional work and every bus, plane and lake-ferry trip.
  s8: z.object({
    discovered: z.array(z.string().max(30)).max(20).default(["dar"]),
    markers: z.array(z.string().max(30)).max(80).default([]),
    photos: z.record(z.string().max(20), z.number().int().min(0)).default({}),
    tours: z.number().int().min(0).default(0), tourEarned: z.number().int().min(0).default(0),
    jobs8: z.number().int().min(0).default(0),
    busTrips: z.number().int().min(0).default(0), airTrips: z.number().int().min(0).default(0),
    lakeFerry: z.number().int().min(0).default(0), travelSpent: z.number().int().min(0).default(0),
  }).default({
    discovered: ["dar"], markers: [], photos: {}, tours: 0, tourEarned: 0,
    jobs8: 0, busTrips: 0, airTrips: 0, lakeFerry: 0, travelSpent: 0,
  }),
  // Stage 9: houses with every piece of furniture where you put it,
  // businesses and their tills, career ranks, needs, the look, Neema
  // and the wedding, the pets. Defaults keep Stage 1-8 saves loading.
  s9: z.object({
    homes: z.array(z.object({
      id: z.string().max(30),
      placed: z.array(z.object({
        slot: z.string().max(20), item: z.string().max(30), rot: z.number().int().min(0).max(3),
      })).max(24).default([]),
    })).max(12).default([]),
    storage: z.array(z.object({ id: z.string().max(30), n: z.number().int().min(0).max(99) })).max(40).default([]),
    familyHome: z.string().max(30).default(""),
    biz: z.array(z.object({
      id: z.string().max(30), level: z.number().int().min(1).max(5), staff: z.number().int().min(0).max(8),
      till: z.number().min(0), condition: z.number().min(0).max(100), earned: z.number().min(0),
      promo: z.number().min(0).default(0),
    })).max(12).default([]),
    lastBiz: z.number().min(0).default(0),
    careers: z.record(z.string().max(20), z.object({
      shifts: z.number().int().min(0), earned: z.number().min(0),
    })).default({}),
    energy: z.number().min(0).max(100).default(86),
    hygiene: z.number().min(0).max(100).default(82),
    fitness: z.number().min(0).max(100).default(34),
    hair: z.string().max(20).default("short"), beard: z.string().max(20).default("full"),
    dye: z.string().max(20).default("black"),
    tattoos: z.record(z.string().max(10), z.string().max(20)).default({}),
    ring: z.string().max(20).default(""), engaged: z.boolean().default(false),
    married: z.boolean().default(false), weddingVenue: z.string().max(20).default(""),
    happiness: z.number().min(0).max(100).default(0),
    familyEvents: z.number().int().min(0).default(0), lastFamily: z.number().min(0).default(0),
    pets: z.array(z.object({
      id: z.string().max(20), name: z.string().max(30),
      hunger: z.number().min(0).max(100), happy: z.number().min(0).max(100), following: z.boolean(),
    })).max(3).default([]),
    petFood: z.number().int().min(0).max(99).default(2),
    gymSessions: z.number().int().min(0).default(0), sleeps: z.number().int().min(0).default(0),
    showers: z.number().int().min(0).default(0), mealsHome: z.number().int().min(0).default(0),
    proposals: z.number().int().min(0).default(0),
  }).default({
    homes: [], storage: [], familyHome: "", biz: [], lastBiz: 0, careers: {},
    energy: 86, hygiene: 82, fitness: 34, hair: "short", beard: "full", dye: "black", tattoos: {},
    ring: "", engaged: false, married: false, weddingVenue: "", happiness: 0, familyEvents: 0, lastFamily: 0,
    pets: [], petFood: 2, gymSessions: 0, sleeps: 0, showers: 0, mealsHome: 0, proposals: 0,
  }),
  // Stage 10 (1.0): trophies you've been shown, the photo album count,
  // the tutorial, epilogue events and how long you've lived here.
  // Defaults keep every Stage 1-9 save loading exactly as it was.
  s10: z.object({
    seen: z.array(z.string().max(40)).max(120).default([]),
    photosTaken: z.number().int().min(0).default(0),
    tutorialDone: z.boolean().default(false),
    epilogue: z.array(z.string().max(40)).max(40).default([]),
    epilogueRuns: z.number().int().min(0).default(0),
    creditsSeen: z.boolean().default(false),
    playSeconds: z.number().min(0).default(0),
    hundredToast: z.boolean().default(false),
  }).default({
    seen: [], photosTaken: 0, tutorialDone: false, epilogue: [], epilogueRuns: 0,
    creditsSeen: false, playSeconds: 0, hundredToast: false,
  }),
  // Stage 10 settings completeness. All optional-with-defaults so an
  // older save simply inherits the sensible 1.0 defaults.
  // 1.2: four playable lives + the real economy. Defaults keep every
  // older save loading; balances migrate in-game, never deleted.
  s12: z.object({
    char: z.string().max(20).default("baraka"),
    unlocked: z.array(z.string().max(20)).max(8).default(["baraka"]),
    wallets: z.record(z.string().max(20), z.object({
      cash: z.number().int().min(0), bank: z.number().int().min(0),
      x: z.number(), z: z.number(), heading: z.number(),
    })).default({}),
    loan: z.number().int().min(0).default(0),
    capital: z.number().int().min(0).default(0),
    inflation: z.number().min(1).max(1.5).default(1),
    econMigrated: z.boolean().default(false),
    millionToast: z.boolean().default(false),
    hangouts: z.number().int().min(0).default(0),
    switches: z.number().int().min(0).default(0),
    friendship: z.record(z.string().max(20), z.number().int().min(0)).default({}),
    // the club you own, BongoBet's ledger, witness clips, your notes
    club: z.object({
      owned: z.boolean().default(false), name: z.string().max(40).default("Klabu ya Pwani"),
      level: z.number().int().min(1).max(5).default(1), staff: z.number().int().min(0).max(12).default(3),
      dj: z.number().int().min(0).max(3).default(0), fee: z.number().int().min(0).default(10000),
      till: z.number().min(0).default(0), hype: z.number().min(0).max(100).default(34),
      nights: z.number().int().min(0).default(0), earned: z.number().min(0).default(0),
      lastGuests: z.number().int().min(0).default(0), lastNet: z.number().default(0), party: z.number().min(0).default(0),
    }).default({ owned: false, name: "Klabu ya Pwani", level: 1, staff: 3, dj: 0, fee: 10000,
      till: 0, hype: 34, nights: 0, earned: 0, lastGuests: 0, lastNet: 0, party: 0 }),
    bet: z.object({
      staked: z.number().min(0).default(0), won: z.number().min(0).default(0),
      lost: z.number().min(0).default(0), bets: z.number().int().min(0).default(0),
      day: z.number().int().default(-1), dayStaked: z.number().min(0).default(0),
      biggest: z.number().min(0).default(0),
    }).default({ staked: 0, won: 0, lost: 0, bets: 0, day: -1, dayStaked: 0, biggest: 0 }),
    feed: z.array(z.object({
      t: z.number(), what: z.string().max(120), place: z.string().max(80),
      stars: z.number().int().min(0).max(5), who: z.string().max(40),
    })).max(24).default([]),
    notes: z.array(z.string().max(400)).max(40).default([]),
    phones: z.record(z.string().max(20), z.number().int().min(0).max(3)).default({}),
  }).default({
    char: "baraka", unlocked: ["baraka"], wallets: {}, loan: 0, capital: 0,
    inflation: 1, econMigrated: false, millionToast: false,
    hangouts: 0, switches: 0, friendship: {},
    club: { owned: false, name: "Klabu ya Pwani", level: 1, staff: 3, dj: 0, fee: 10000,
      till: 0, hype: 34, nights: 0, earned: 0, lastGuests: 0, lastNet: 0, party: 0 },
    bet: { staked: 0, won: 0, lost: 0, bets: 0, day: -1, dayStaked: 0, biggest: 0 },
    feed: [], notes: [], phones: {},
  }),
  difficulty: z.enum(["mpole", "kawaida", "shujaa"]).default("kawaida"),
  fpsMeter: z.boolean().default(false),
  dynamicRes: z.boolean().default(true),
  sfxVol: z.number().min(0).max(1).default(0.9),
  musicVol: z.number().min(0).max(1).default(0.8),
  voiceVol: z.number().min(0).max(1).default(0.95),
  subtitleSize: z.enum(["s", "m", "l"]).default("m"),
  reduceShake: z.boolean().default(false),
  reduceFlash: z.boolean().default(false),
  aimAssist: z.enum(["off", "normal", "strong"]).default("normal"),
  toggleSprint: z.boolean().default(false),
  autoCamera: z.boolean().default(true),
  keyMap: z.record(z.string().max(12), z.string().max(12)).default({}),
});
export type SaveData = z.infer<typeof saveSchema>;

// ---------------------------------------------------------------------
// One stored copy: the save JSON plus when it was written, mirroring the
// old database row (data + updated_at) so the slots screen can keep
// telling the truth about dates.
type StoredRow = { data: string; updatedAt: string };

const mainName = (slot: number) => `saves/slot-${slot}.json`;
const backupName = (slot: number) => `saves/slot-${slot}.backup.json`;
const checkSlot = (n: number | undefined) => {
  const slot = n ?? 1;
  if (![1, 2, 3].includes(slot)) throw new Error(`Nafasi ${slot} haipo — zipo 1 hadi 3 tu`);
  return slot;
};

// --- the two backends -------------------------------------------------
type Backend = {
  read(name: string): Promise<string | null>;
  writeAtomic(name: string, body: string): Promise<void>;
  remove(name: string): Promise<void>;
};

const nativeBackend: Backend = {
  async read(name) {
    try {
      const r = await Filesystem.readFile({ path: name, directory: Directory.Data, encoding: Encoding.UTF8 });
      return typeof r.data === "string" ? r.data : null;
    } catch { return null; } // not there yet — a fresh install, or a deleted slot
  },
  async writeAtomic(name, body) {
    const tmp = `${name}.tmp`;
    await Filesystem.writeFile({ path: tmp, directory: Directory.Data, data: body, encoding: Encoding.UTF8, recursive: true });
    try {
      await Filesystem.rename({ from: tmp, to: name, directory: Directory.Data });
    } catch {
      // Some Android filesystems refuse to rename over an existing file.
      // The temp copy is complete on disk by now, so clearing the old
      // one and renaming again still never leaves a half-written save.
      await Filesystem.deleteFile({ path: name, directory: Directory.Data }).catch(() => undefined);
      await Filesystem.rename({ from: tmp, to: name, directory: Directory.Data });
    }
  },
  async remove(name) {
    await Filesystem.deleteFile({ path: name, directory: Directory.Data }).catch(() => undefined);
  },
};

const webBackend: Backend = {
  async read(name) {
    try { return localStorage.getItem(`bongo-save:${name}`); } catch { return null; }
  },
  async writeAtomic(name, body) {
    // setItem itself is atomic; the temp key keeps the same shape as the
    // native path and proves the full body fits before the old save goes.
    localStorage.setItem(`bongo-save:${name}.tmp`, body);
    localStorage.setItem(`bongo-save:${name}`, body);
    localStorage.removeItem(`bongo-save:${name}.tmp`);
  },
  async remove(name) {
    try { localStorage.removeItem(`bongo-save:${name}`); } catch { /* already gone */ }
  },
};

const backend: Backend = Capacitor.isNativePlatform() ? nativeBackend : webBackend;

// Autosave, a manual save and a lifecycle save can all fire within the
// same second. One queue means they land in order instead of racing
// temp files against each other.
let queue: Promise<unknown> = Promise.resolve();
function serialized<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
}

async function readRow(name: string): Promise<StoredRow | null> {
  const body = await backend.read(name);
  if (body == null) return null;
  try {
    const row = JSON.parse(body) as Partial<StoredRow>;
    if (typeof row.data === "string") return { data: row.data, updatedAt: row.updatedAt ?? new Date(0).toISOString() };
  } catch { /* fall through: present but unreadable */ }
  // The file exists but isn't a row. Keep it as a damaged row rather than
  // pretending the slot is empty — the slots screen says so, and loading
  // falls back to the backup.
  return { data: body, updatedAt: new Date(0).toISOString() };
}
const writeRow = (name: string, row: StoredRow) => backend.writeAtomic(name, JSON.stringify(row));

function parseSave(row: StoredRow | null): SaveData | null {
  if (!row) return null;
  try {
    const p = saveSchema.safeParse(JSON.parse(row.data));
    return p.success ? p.data : null;
  } catch { return null; }
}

// ---------------------------------------------------------------------
// The five functions, same names, same shapes, same behaviour as the
// server actions they replace.
export const api = {
  /** Loads a save slot (1-3), falling back to that slot's backup if the main copy is damaged. */
  loadSave(args: { slot?: number }) {
    return serialized(async () => {
      const slot = checkSlot(args.slot);
      const row = await readRow(mainName(slot));
      const backup = await readRow(backupName(slot));
      const main = parseSave(row);
      if (main) return { save: main as SaveData | null, updatedAt: row?.updatedAt ?? null, recovered: false, hasBackup: !!backup };
      const rescued = parseSave(backup);
      if (rescued) return { save: rescued as SaveData | null, updatedAt: backup?.updatedAt ?? null, recovered: true, hasBackup: true };
      return { save: null as SaveData | null, updatedAt: null as string | null, recovered: false, hasBackup: !!backup };
    });
  },

  /** Summarises all three save slots for the slots screen. */
  listSaves(_args: Record<string, never> = {}) {
    void _args;
    return serialized(async () => ({
      slots: await Promise.all([1, 2, 3].map(async (slot) => {
        const row = await readRow(mainName(slot));
        const backup = await readRow(backupName(slot));
        const save = parseSave(row);
        return {
          slot, empty: !row, damaged: !!row && !save, hasBackup: !!backup,
          updatedAt: row?.updatedAt ?? null,
          missions: save?.s4.done.length ?? 0, cash: save?.cash ?? 0, bank: save?.bank ?? 0,
          distanceKm: save?.distanceKm ?? 0,
          married: save?.s9.married ?? false, engaged: save?.s9.engaged ?? false,
          ending: (save?.s4.flags ?? []).some((f) => f.startsWith("ending")),
          homes: save?.s9.homes.length ?? 0, biz: save?.s9.biz.length ?? 0,
          regions: save?.s8.discovered.length ?? 0, playSeconds: save?.s10.playSeconds ?? 0,
          timeOfDay: save?.timeOfDay ?? 0, x: save?.x ?? 0, z: save?.z ?? 0,
        };
      })),
    }));
  },

  /** Saves progress into a slot (1-3); manual saves and imports first copy the old version into that slot's backup. The schema validates (and fills stage defaults) before anything touches disk, so an invalid import never disturbs the slot. */
  writeSave(args: { save: SaveData; slot?: number; manual?: boolean }) {
    return serialized(async () => {
      const slot = checkSlot(args.slot);
      const save = saveSchema.parse(args.save); // throws on an invalid import — the caller reports it
      if (args.manual) {
        const old = await readRow(mainName(slot));
        if (old) await writeRow(backupName(slot), old);
      }
      await writeRow(mainName(slot), { data: JSON.stringify(save), updatedAt: new Date().toISOString() });
      return { ok: true };
    });
  },

  /** Restores a save slot from its backup copy, keeping the current version as the new backup so nothing is lost either way. */
  restoreBackup(args: { slot: number }) {
    return serialized(async () => {
      const slot = checkSlot(args.slot);
      const backup = await readRow(backupName(slot));
      if (!backup) return { ok: false, msg: "Hakuna nakala ya ziada kwa nafasi hii bado" };
      const current = await readRow(mainName(slot));
      if (current) await writeRow(backupName(slot), current);
      await writeRow(mainName(slot), { data: backup.data, updatedAt: new Date().toISOString() });
      return { ok: true, msg: "Nakala ya ziada imerudishwa — toleo lililokuwepo limehifadhiwa pia" };
    });
  },

  /** Deletes one save slot so a new game starts fresh there; the old game moves into the slot's backup first. */
  clearSave(args: { slot?: number } = {}) {
    return serialized(async () => {
      const slot = checkSlot(args.slot);
      const old = await readRow(mainName(slot));
      if (old) await writeRow(backupName(slot), old);
      await backend.remove(mainName(slot));
      return { ok: true };
    });
  },
};

// The client was written against the space SDK's typed actions; keeping
// this little helper means `ApiResponse<typeof api, "loadSave">` still
// resolves to exactly what the local function returns.
export type ApiResponse<T, K extends keyof T> =
  T[K] extends (...args: never[]) => Promise<infer R> ? R : never;
