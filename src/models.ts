// BONGO CITY — real 3D models, downloaded directly.
//
// Animals and props are Kenney CC0; houses are Quaternius Ultimate
// Textured Buildings (CC0) and the cars are Mint realistic cars (CC0,
// each licence checked on its own page, wheels rebuilt so they steer). The people changed
// after Lupin looked at the big-head mini characters and asked for tall
// real people with proper faces, hybrid style: the main cast are
// Microsoft Rocketbox humans (MIT, notice kept in
// hidden_files/models-licences.md) with facial blendshapes, and the
// crowds are Quaternius Universal Base Characters (CC0) dressed at
// runtime, both animated from Quaternius's Universal Animation Library
// (CC0). people.ts owns that whole story; this file just loads every
// GLB once, honestly, before the menu appears.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import m0 from "./assets/models/air-airliner.glb";
import m1 from "./assets/models/air-helicopter.glb";
import m2 from "./assets/models/air-smallplane.glb";
import m3 from "./assets/models/ani-animal-cat.glb";
import m4 from "./assets/models/ani-animal-cow.glb";
import m5 from "./assets/models/ani-animal-deer.glb";
import m6 from "./assets/models/ani-animal-dog.glb";
import m7 from "./assets/models/ani-animal-elephant.glb";
import m8 from "./assets/models/ani-animal-giraffe.glb";
import m9 from "./assets/models/ani-animal-lion.glb";
import m10 from "./assets/models/ani-animal-monkey.glb";
import m11 from "./assets/models/ani-animal-pig.glb";
import m12 from "./assets/models/ani-zebra.glb";
import m13 from "./assets/models/boat-boat-fishing-small.glb";
import m14 from "./assets/models/boat-boat-row-large.glb";
import m15 from "./assets/models/boat-boat-sail-a.glb";
import m16 from "./assets/models/boat-boat-speed-a.glb";
import m17 from "./assets/models/boat-ship-cargo-a.glb";
import m18 from "./assets/models/boat-ship-large.glb";
import m19 from "./assets/models/car-ambulance.glb";
import m20 from "./assets/models/car-delivery.glb";
import m21 from "./assets/models/car-firetruck.glb";
import m22 from "./assets/models/car-garbage-truck.glb";
import m23 from "./assets/models/car-tractor.glb";
import m24 from "./assets/models/car-truck.glb";
import m25 from "./assets/models/car-van.glb";
import m26 from "./assets/models/cast-amina.glb";
import m27 from "./assets/models/cast-baraka.glb";
import m28 from "./assets/models/cast-deo.glb";
import m29 from "./assets/models/cast-elia.glb";
import m30 from "./assets/models/cast-football.glb";
import m31 from "./assets/models/cast-hoodie.glb";
import m32 from "./assets/models/cast-juma.glb";
import m33 from "./assets/models/cast-kanzu.glb";
import m34 from "./assets/models/cast-kifaru.glb";
import m35 from "./assets/models/cast-komba.glb";
import m36 from "./assets/models/cast-kweka.glb";
import m37 from "./assets/models/cast-lema.glb";
import m38 from "./assets/models/cast-mama.glb";
import m39 from "./assets/models/cast-mrema.glb";
import m40 from "./assets/models/cast-neema.glb";
import m41 from "./assets/models/cast-omari.glb";
import m42 from "./assets/models/cast-pili.glb";
import m43 from "./assets/models/cast-raha.glb";
import m44 from "./assets/models/cast-richi.glb";
import m45 from "./assets/models/cast-salu.glb";
import m46 from "./assets/models/cast-shirt.glb";
import m47 from "./assets/models/cast-sifa.glb";
import m48 from "./assets/models/cast-tee.glb";
import m49 from "./assets/models/cast-tembo.glb";
import m50 from "./assets/models/cast-tumaini.glb";
import m51 from "./assets/models/cast-zawadi.glb";
import m52 from "./assets/models/cast-zuhura.glb";
import m53 from "./assets/models/food-bowl-soup.glb";
import m54 from "./assets/models/food-cup-coffee.glb";
import m55 from "./assets/models/fur-beddouble.glb";
import m56 from "./assets/models/fur-chair.glb";
import m57 from "./assets/models/fur-kitchenfridge.glb";
import m58 from "./assets/models/fur-loungesofa.glb";
import m59 from "./assets/models/fur-pottedplant.glb";
import m60 from "./assets/models/gun-assault.glb";
import m61 from "./assets/models/gun-bullpup.glb";
import m62 from "./assets/models/gun-carbine.glb";
import m63 from "./assets/models/gun-grenade-a.glb";
import m64 from "./assets/models/gun-pistol.glb";
import m65 from "./assets/models/gun-revolver.glb";
import m66 from "./assets/models/gun-shotgun.glb";
import m67 from "./assets/models/gun-smg.glb";
import m68 from "./assets/models/gun-sniper.glb";
import m69 from "./assets/models/ind-crane.glb";
import m70 from "./assets/models/ind-dish.glb";
import m71 from "./assets/models/ind-solar.glb";
import m72 from "./assets/models/ind-tank.glb";
import m73 from "./assets/models/ind-windmill.glb";
import m74 from "./assets/models/nat-flower-purple.glb";
import m75 from "./assets/models/nat-flower-red.glb";
import m76 from "./assets/models/nat-flowers.glb";
import m77 from "./assets/models/nat-mushrooms.glb";
import m78 from "./assets/models/nat-plant-bushlarge.glb";
import m79 from "./assets/models/nat-rock-largea.glb";
import m80 from "./assets/models/nat-tree-detailed.glb";
import m81 from "./assets/models/nat-tree-fat.glb";
import m82 from "./assets/models/nat-tree-oak.glb";
import m83 from "./assets/models/nat-tree-palm.glb";
import m84 from "./assets/models/nat-tree-palmbend.glb";
import m85 from "./assets/models/nat-tree-palmdetailedtall.glb";
import m86 from "./assets/models/nat-tree-palmshort.glb";
import m87 from "./assets/models/nat-tree-plateau.glb";
import m88 from "./assets/models/p-anims.glb";
import m89 from "./assets/models/p-hair-beard.glb";
import m90 from "./assets/models/p-hair-buns.glb";
import m91 from "./assets/models/p-hair-buzz.glb";
import m92 from "./assets/models/p-hair-long.glb";
import m93 from "./assets/models/p-hair-parted.glb";
import m94 from "./assets/models/p-quat-f.glb";
import m95 from "./assets/models/p-quat-m.glb";
import m96 from "./assets/models/prop-barrier.glb";
import m97 from "./assets/models/prop-basket.glb";
import m98 from "./assets/models/prop-bench.glb";
import m99 from "./assets/models/prop-billboard.glb";
import m100 from "./assets/models/prop-cart.glb";
import m101 from "./assets/models/prop-fountain.glb";
import m102 from "./assets/models/prop-obelisk.glb";
import m103 from "./assets/models/prop-pot.glb";
import m104 from "./assets/models/prop-shopcart.glb";
import m105 from "./assets/models/prop-speaker.glb";
import m106 from "./assets/models/prop-tent.glb";
import m107 from "./assets/models/prop-trashcan.glb";
import m108 from "./assets/models/prop-workbench.glb";
import m109 from "./assets/models/qb-1.glb";
import m110 from "./assets/models/qb-1gable.glb";
import m111 from "./assets/models/qb-1round.glb";
import m112 from "./assets/models/qb-2.glb";
import m113 from "./assets/models/qb-2b.glb";
import m114 from "./assets/models/qb-2balcony.glb";
import m115 from "./assets/models/qb-2center.glb";
import m116 from "./assets/models/qb-2columns.glb";
import m117 from "./assets/models/qb-2double.glb";
import m118 from "./assets/models/qb-2gable.glb";
import m119 from "./assets/models/qb-2round.glb";
import m120 from "./assets/models/qb-2side.glb";
import m121 from "./assets/models/qb-2slim.glb";
import m122 from "./assets/models/qb-2stairs.glb";
import m123 from "./assets/models/qb-2wide.glb";
import m124 from "./assets/models/qb-2wide2.glb";
import m125 from "./assets/models/qb-3balcony.glb";
import m126 from "./assets/models/qb-3slim.glb";
import m127 from "./assets/models/qb-3small.glb";
import m128 from "./assets/models/qb-4.glb";
import m129 from "./assets/models/qb-4center.glb";
import m130 from "./assets/models/qb-4wide.glb";
import m131 from "./assets/models/qb-4widroof.glb";
import m132 from "./assets/models/qb-6stack.glb";
import m133 from "./assets/models/rcar-hatch.glb";
import m134 from "./assets/models/rcar-luxury.glb";
import m135 from "./assets/models/rcar-minivan.glb";
import m136 from "./assets/models/rcar-pickup.glb";
import m137 from "./assets/models/rcar-police.glb";
import m138 from "./assets/models/rcar-sedan.glb";
import m139 from "./assets/models/rcar-sedan2.glb";
import m140 from "./assets/models/rcar-sport.glb";
import m141 from "./assets/models/rcar-suv.glb";
import m142 from "./assets/models/rcar-suv2.glb";
import m143 from "./assets/models/rcar-taxi.glb";
import m144 from "./assets/models/rcar-wagon.glb";
import m145 from "./assets/models/road-construction-cone.glb";
import m146 from "./assets/models/road-dumpster.glb";
import m147 from "./assets/models/road-light-curved.glb";
import m148 from "./assets/models/skate-halfpipe.glb";
import m149 from "./assets/models/skate-rail.glb";
import m150 from "./assets/models/skate-ramp.glb";
import m151 from "./assets/models/tool-hammer.glb";
import m152 from "./assets/models/tool-pickaxe.glb";
import m153 from "./assets/models/tool-shovel.glb";
import m154 from "./assets/models/train-bullet.glb";
import m155 from "./assets/models/train-city-b.glb";
import m156 from "./assets/models/train-city-c.glb";
import m157 from "./assets/models/train-track.glb";
import m158 from "./assets/models/veh-bicycle.glb";
import m159 from "./assets/models/veh-bus.glb";
import m160 from "./assets/models/veh-loader.glb";
import m161 from "./assets/models/veh-motorcycle.glb";
import m162 from "./assets/models/veh-mountainbike.glb";
import m163 from "./assets/models/veh-schoolbus.glb";
import m164 from "./assets/models/veh-skateboard.glb";
export const MODEL_URLS: Record<string,string> = {
  "air-airliner": m0 as string,
  "air-helicopter": m1 as string,
  "air-smallplane": m2 as string,
  "ani-animal-cat": m3 as string,
  "ani-animal-cow": m4 as string,
  "ani-animal-deer": m5 as string,
  "ani-animal-dog": m6 as string,
  "ani-animal-elephant": m7 as string,
  "ani-animal-giraffe": m8 as string,
  "ani-animal-lion": m9 as string,
  "ani-animal-monkey": m10 as string,
  "ani-animal-pig": m11 as string,
  "ani-zebra": m12 as string,
  "boat-boat-fishing-small": m13 as string,
  "boat-boat-row-large": m14 as string,
  "boat-boat-sail-a": m15 as string,
  "boat-boat-speed-a": m16 as string,
  "boat-ship-cargo-a": m17 as string,
  "boat-ship-large": m18 as string,
  "car-ambulance": m19 as string,
  "car-delivery": m20 as string,
  "car-firetruck": m21 as string,
  "car-garbage-truck": m22 as string,
  "car-tractor": m23 as string,
  "car-truck": m24 as string,
  "car-van": m25 as string,
  "cast-amina": m26 as string,
  "cast-baraka": m27 as string,
  "cast-deo": m28 as string,
  "cast-elia": m29 as string,
  "cast-football": m30 as string,
  "cast-hoodie": m31 as string,
  "cast-juma": m32 as string,
  "cast-kanzu": m33 as string,
  "cast-kifaru": m34 as string,
  "cast-komba": m35 as string,
  "cast-kweka": m36 as string,
  "cast-lema": m37 as string,
  "cast-mama": m38 as string,
  "cast-mrema": m39 as string,
  "cast-neema": m40 as string,
  "cast-omari": m41 as string,
  "cast-pili": m42 as string,
  "cast-raha": m43 as string,
  "cast-richi": m44 as string,
  "cast-salu": m45 as string,
  "cast-shirt": m46 as string,
  "cast-sifa": m47 as string,
  "cast-tee": m48 as string,
  "cast-tembo": m49 as string,
  "cast-tumaini": m50 as string,
  "cast-zawadi": m51 as string,
  "cast-zuhura": m52 as string,
  "food-bowl-soup": m53 as string,
  "food-cup-coffee": m54 as string,
  "fur-beddouble": m55 as string,
  "fur-chair": m56 as string,
  "fur-kitchenfridge": m57 as string,
  "fur-loungesofa": m58 as string,
  "fur-pottedplant": m59 as string,
  "gun-assault": m60 as string,
  "gun-bullpup": m61 as string,
  "gun-carbine": m62 as string,
  "gun-grenade-a": m63 as string,
  "gun-pistol": m64 as string,
  "gun-revolver": m65 as string,
  "gun-shotgun": m66 as string,
  "gun-smg": m67 as string,
  "gun-sniper": m68 as string,
  "ind-crane": m69 as string,
  "ind-dish": m70 as string,
  "ind-solar": m71 as string,
  "ind-tank": m72 as string,
  "ind-windmill": m73 as string,
  "nat-flower-purple": m74 as string,
  "nat-flower-red": m75 as string,
  "nat-flowers": m76 as string,
  "nat-mushrooms": m77 as string,
  "nat-plant-bushlarge": m78 as string,
  "nat-rock-largea": m79 as string,
  "nat-tree-detailed": m80 as string,
  "nat-tree-fat": m81 as string,
  "nat-tree-oak": m82 as string,
  "nat-tree-palm": m83 as string,
  "nat-tree-palmbend": m84 as string,
  "nat-tree-palmdetailedtall": m85 as string,
  "nat-tree-palmshort": m86 as string,
  "nat-tree-plateau": m87 as string,
  "p-anims": m88 as string,
  "p-hair-beard": m89 as string,
  "p-hair-buns": m90 as string,
  "p-hair-buzz": m91 as string,
  "p-hair-long": m92 as string,
  "p-hair-parted": m93 as string,
  "p-quat-f": m94 as string,
  "p-quat-m": m95 as string,
  "prop-barrier": m96 as string,
  "prop-basket": m97 as string,
  "prop-bench": m98 as string,
  "prop-billboard": m99 as string,
  "prop-cart": m100 as string,
  "prop-fountain": m101 as string,
  "prop-obelisk": m102 as string,
  "prop-pot": m103 as string,
  "prop-shopcart": m104 as string,
  "prop-speaker": m105 as string,
  "prop-tent": m106 as string,
  "prop-trashcan": m107 as string,
  "prop-workbench": m108 as string,
  "qb-1": m109 as string,
  "qb-1gable": m110 as string,
  "qb-1round": m111 as string,
  "qb-2": m112 as string,
  "qb-2b": m113 as string,
  "qb-2balcony": m114 as string,
  "qb-2center": m115 as string,
  "qb-2columns": m116 as string,
  "qb-2double": m117 as string,
  "qb-2gable": m118 as string,
  "qb-2round": m119 as string,
  "qb-2side": m120 as string,
  "qb-2slim": m121 as string,
  "qb-2stairs": m122 as string,
  "qb-2wide": m123 as string,
  "qb-2wide2": m124 as string,
  "qb-3balcony": m125 as string,
  "qb-3slim": m126 as string,
  "qb-3small": m127 as string,
  "qb-4": m128 as string,
  "qb-4center": m129 as string,
  "qb-4wide": m130 as string,
  "qb-4widroof": m131 as string,
  "qb-6stack": m132 as string,
  "rcar-hatch": m133 as string,
  "rcar-luxury": m134 as string,
  "rcar-minivan": m135 as string,
  "rcar-pickup": m136 as string,
  "rcar-police": m137 as string,
  "rcar-sedan": m138 as string,
  "rcar-sedan2": m139 as string,
  "rcar-sport": m140 as string,
  "rcar-suv": m141 as string,
  "rcar-suv2": m142 as string,
  "rcar-taxi": m143 as string,
  "rcar-wagon": m144 as string,
  "road-construction-cone": m145 as string,
  "road-dumpster": m146 as string,
  "road-light-curved": m147 as string,
  "skate-halfpipe": m148 as string,
  "skate-rail": m149 as string,
  "skate-ramp": m150 as string,
  "tool-hammer": m151 as string,
  "tool-pickaxe": m152 as string,
  "tool-shovel": m153 as string,
  "train-bullet": m154 as string,
  "train-city-b": m155 as string,
  "train-city-c": m156 as string,
  "train-track": m157 as string,
  "veh-bicycle": m158 as string,
  "veh-bus": m159 as string,
  "veh-loader": m160 as string,
  "veh-motorcycle": m161 as string,
  "veh-mountainbike": m162 as string,
  "veh-schoolbus": m163 as string,
  "veh-skateboard": m164 as string,
};

interface Loaded { scene: THREE.Group; clips: THREE.AnimationClip[]; box: THREE.Box3 }
const LIB = new Map<string, Loaded>();
let loadPromise: Promise<void> | null = null;
export const modelStats = { loaded: 0, failed: 0, ms: 0 };

/** Load every model once, before the world builds. A model that fails
 *  simply isn't in the library and its caller keeps the old geometry,
 *  so a bad file can never take the game down with it. */
export function loadModels(onProgress?: (done: number, total: number) => void): Promise<void> {
  if (loadPromise) return loadPromise;
  const t0 = performance.now();
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);   // Rocketbox cast ships meshopt-compressed
  // People first, then the rest in small batches with a breath between
  // them, so the loading screen keeps animating on a low-end phone
  // instead of freezing while 130-odd GLBs parse.
  const entries = Object.entries(MODEL_URLS).sort(([a], [b]) =>
    ((a.startsWith("p-")||a.startsWith("cast-")) ? 0 : 1) - ((b.startsWith("p-")||b.startsWith("cast-")) ? 0 : 1));
  loadPromise = (async () => {
    let done = 0;
    onProgress?.(0, entries.length); // the bar knows the real total from frame one
    for (let i = 0; i < entries.length; i += 8) {
      await Promise.all(entries.slice(i, i + 8).map(async ([key, url]) => {
        try {
          const g = await loader.loadAsync(url);
          g.scene.updateMatrixWorld(true);
          LIB.set(key, { scene: g.scene, clips: g.animations, box: new THREE.Box3().setFromObject(g.scene) });
          modelStats.loaded++;
        } catch { modelStats.failed++; }
        done++; onProgress?.(done, entries.length);
      }));
      await new Promise((r) => setTimeout(r, 0));
    }
    modelStats.ms = Math.round(performance.now() - t0);
  })();
  return loadPromise;
}
export const hasModel = (key: string) => LIB.has(key);
/** The loaded source itself, for people.ts to retarget animations and
 *  build clothing from. Treat it as read-only. */
export const modelRaw = (key: string) => LIB.get(key);
export interface Actor12 {
  group: THREE.Group; play(clip: string, speed?: number, once?: boolean): void;
  tick(t: number): void; update(dt: number): void; has(clip: string): boolean;
  readonly clip: string; dist?: number; speak?(seconds: number): void;
  setMood?(mood: string): void; detailMeshes?: THREE.Object3D[];
  attach13?(obj: THREE.Object3D, type: "gun" | "phone" | "back" | "handbag", side?: number): void;
}

// ---------- palette recolouring ----------
// Kenney models share a gradient palette atlas, so a person can become
// Tanzanian by repainting the palette cells themselves: the three
// skin/hair cells along the bottom become real skin tones and black
// hair, and rotating the hue of the clothing cells turns one outfit
// into a whole Kariakoo wardrobe. Variants are cached, so a hundred
// pedestrians share a handful of textures.
const texCache = new Map<string, THREE.Texture>();
function hslShift(r: number, g: number, b: number, deg: number): [number, number, number] {
  const c = new THREE.Color(r / 255, g / 255, b / 255);
  const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
  if (hsl.s < 0.22) return [r, g, b];
  c.setHSL((hsl.h + deg / 360 + 1) % 1, hsl.s, hsl.l);
  return [Math.round(c.r * 255), Math.round(c.g * 255), Math.round(c.b * 255)];
}
const SKIN_TONES = [
  [107, 66, 38], [90, 54, 32], [122, 78, 44], [74, 44, 26], [138, 92, 52], [61, 39, 22],
] as const;
function recolorTexture(src: THREE.Texture, kind: string, variant: number): THREE.Texture {
  const key = `${src.uuid}|${kind}|${variant}`;
  const hit = texCache.get(key); if (hit) return hit;
  const img = src.image as CanvasImageSource & { width: number; height: number };
  if (!img?.width) return src;
  // These are palette atlases — flat cells with soft gradients — so
  // repainting at 128px looks identical and turns a hundred building
  // and outfit variants from a minute of pixel work into a blink.
  // Lupin's Infinix must never wait on a colour.
  const cap = img.width > 256 ? 512 : 128;   // a realistic car texture must never be repainted at palette size
  const W = Math.min(cap, img.width), H = Math.min(cap, img.height);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"); if (!ctx) return src;
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H); const px = data.data;
  const tone = SKIN_TONES[Math.abs(variant) % SKIN_TONES.length] as readonly [number, number, number];
  const hue = [0, 55, 115, 175, 235, 300, 28, 150, 205, 330][Math.abs(variant) % 10] as number;
  const paintHsl = { h: 0, s: 0, l: 0 };
  if (kind.startsWith("paint")) new THREE.Color(Number(kind.slice(5)) || 0xc2202e).getHSL(paintHsl);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    let r = px[i] as number, g = px[i + 1] as number, b = px[i + 2] as number;
    if (!r && !g && !b) continue;
    const fx = x / W, fy = y / H;
    if (kind === "person" && fy >= 0.75 && fx >= 0.625) {
      // bottom palette row: peach / brown / light skin cells. Keep each
      // cell's painted gradient, change what colour the gradient is.
      const lum = (0.35 * r + 0.5 * g + 0.15 * b) / 255;
      const base = fx >= 0.875 ? tone
        : fx >= 0.75 ? [tone[0] * 0.42, tone[1] * 0.4, tone[2] * 0.42] as const   // hair, beards, deep shadow skin
        : [tone[0] * 0.78, tone[1] * 0.76, tone[2] * 0.78] as const;              // mid skin / lips / ears
      const k = 0.72 + lum * 0.85;
      r = Math.min(255, base[0] * k); g = Math.min(255, base[1] * k); b = Math.min(255, base[2] * k);
    } else if (kind.startsWith("paint")) {
      // a respray: every saturated palette cell becomes the chosen paint,
      // glass, tyres and trim stay glass, tyres and trim
      const c = new THREE.Color(r / 255, g / 255, b / 255);
      const hsl = { h: 0, s: 0, l: 0 }; c.getHSL(hsl);
      if (hsl.s > 0.32) {
        const th = paintHsl;
        c.setHSL(th.h, Math.max(0.08, th.s), Math.min(0.82, Math.max(0.08, th.l * 0.55 + hsl.l * 0.62)));
        r = c.r * 255; g = c.g * 255; b = c.b * 255;
      }
    } else if (hue && (kind === "person" ? fy >= 0.5 && fy < 0.75 && fx >= 0.125 : true)) {
      [r, g, b] = hslShift(r, g, b, hue);
    }
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
  ctx.putImageData(data, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = src.colorSpace; t.flipY = src.flipY;
  t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.anisotropy = 2;
  texCache.set(key, t);
  return t;
}
const matCache = new Map<string, THREE.Material>();
function variantMaterial(mat: THREE.Material, kind: string, variant: number): THREE.Material {
  const key = `${mat.uuid}|${kind}|${variant}`;
  const hit = matCache.get(key); if (hit) return hit;
  const m = mat.clone() as THREE.MeshStandardMaterial;
  if (m.map) m.map = recolorTexture(m.map, kind, variant);
  m.roughness = Math.min(0.92, Math.max(0.55, m.roughness ?? 0.8));
  matCache.set(key, m);
  return m;
}

export interface CloneOpts {
  height?: number;          // scale uniformly to this height
  fit?: [number, number, number];  // or stretch to width / height / depth
  length?: number;          // scale uniformly so depth (z) is this
  variant?: number; kind?: "person" | "car" | "plain"; paint?: number;
  shadow?: boolean; receive?: boolean; y?: number;
  raw?: boolean;            // keep the file's own origin (a gun's grip)
}
/** A fresh copy of a downloaded model, standing on y=0 at its centre. */
export function cloneModel(key: string, o: CloneOpts = {}): THREE.Group | null {
  const src = LIB.get(key); if (!src) return null;
  const inner = cloneSkinned(src.scene) as THREE.Group;
  const size = src.box.getSize(new THREE.Vector3());
  const centre = src.box.getCenter(new THREE.Vector3());
  let sx = 1, sy = 1, sz = 1;
  if (o.fit) { sx = o.fit[0] / Math.max(0.001, size.x); sy = o.fit[1] / Math.max(0.001, size.y); sz = o.fit[2] / Math.max(0.001, size.z); }
  else if (o.height) sx = sy = sz = o.height / Math.max(0.001, size.y);
  else if (o.length) sx = sy = sz = o.length / Math.max(0.001, size.z);
  inner.scale.set(sx, sy, sz);
  if (!o.raw) inner.position.set(-centre.x * sx, -src.box.min.y * sy + (o.y ?? 0), -centre.z * sz);
  const variant = o.variant ?? 0, kind = o.paint !== undefined ? `paint${o.paint}` : (o.kind ?? "plain");
  inner.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      n.castShadow = o.shadow !== false;
      n.receiveShadow = !!o.receive;
      n.userData.origMat = n.material;
      n.userData.shared12 = true;   // geometry is shared by every clone: never dispose it
      if (kind !== "plain" || variant) {
        n.material = Array.isArray(n.material)
          ? n.material.map((m) => variantMaterial(m, kind, variant))
          : variantMaterial(n.material, kind, variant);
      }
      // skinned bounds in the file are the rest pose; a walking person
      // must not blink out when an arm leaves them
      if ((n as THREE.SkinnedMesh).isSkinnedMesh) n.frustumCulled = false;
    }
  });
  const g = new THREE.Group(); g.add(inner);
  g.userData.inner = inner;
  g.userData.size = new THREE.Vector3(size.x * sx, size.y * sy, size.z * sz);
  return g;
}

// ---------- animated people and animals ----------
export class ModelActor {
  group: THREE.Group;
  mixer: THREE.AnimationMixer;
  private actions = new Map<string, THREE.AnimationAction>();
  private current = "";
  private lastT = -1;
  speed = 1;
  constructor(key: string, o: CloneOpts = {}) {
    const g = cloneModel(key, o) as THREE.Group;
    this.group = g;
    this.mixer = new THREE.AnimationMixer(g.userData.inner as THREE.Object3D);
    for (const clip of LIB.get(key)?.clips ?? []) {
      const a = this.mixer.clipAction(clip);
      this.actions.set(clip.name, a);
      const short = (clip.name.split("|").pop() ?? clip.name).toLowerCase();
      if (!this.actions.has(short)) this.actions.set(short, a);
    }
    this.play("idle");
    this.mixer.update(0.01);
  }
  has(clip: string) { return this.actions.has(clip); }
  play(clip: string, speed = 1, once = false) {
    if (!this.actions.has(clip)) clip = this.actions.has("idle") ? "idle" : [...this.actions.keys()][0] ?? "";
    this.speed = speed;
    if (clip === this.current && !once) { const a = this.actions.get(clip); if (a) a.timeScale = speed; return; }
    const next = this.actions.get(clip); if (!next) return;
    const prev = this.actions.get(this.current);
    next.reset(); next.timeScale = speed;
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    if (prev && prev !== next) { next.crossFadeFrom(prev, 0.16, false); next.play(); }
    else next.play();
    this.current = clip;
  }
  /** Advance by wall time t (the game's elapsed, seed offsets included). */
  tick(t: number) {
    if (this.lastT < 0) { this.lastT = t; return; }
    let dt = t - this.lastT; this.lastT = t;
    if (dt <= 0) return;
    if (dt > 0.12) dt = 0.12;
    this.mixer.update(dt);
  }
  update(dt: number) { this.mixer.update(Math.min(0.12, Math.max(0, dt))); }
  get clip() { return this.current; }
}
export function makeModelActor(key: string, o: CloneOpts = {}): ModelActor | null {
  return LIB.has(key) ? new ModelActor(key, o) : null;
}

/** Hide the code-drawn meshes under a rig while keeping every group,
 *  so weapons, phones, food and name plates the game attaches later
 *  still ride the same bones they always did. */
export function hideCodeMeshes(root: THREE.Object3D, keep?: (m: THREE.Mesh) => boolean) {
  root.traverse((n) => {
    if (n instanceof THREE.Mesh && !keep?.(n)) { n.visible = false; n.castShadow = false; }
  });
}

/** Respray / redress a model already in the world (Zawadi Customs). */
export function setModelPaint(root: THREE.Object3D, paint: number) {
  root.traverse((n) => {
    if (n instanceof THREE.Mesh && n.userData.origMat) {
      const orig = n.userData.origMat as THREE.Material | THREE.Material[];
      n.material = Array.isArray(orig)
        ? orig.map((m) => variantMaterial(m, `paint${paint}`, 0))
        : variantMaterial(orig, `paint${paint}`, 0);
    }
  });
}
/** The model's own wheels, re-pivoted so the game's steering and spin
 *  code drives the real wheels instead of invisible code ones. */
export function modelWheels(root: THREE.Object3D): { m: THREE.Object3D; front: boolean }[] {
  const found: THREE.Object3D[] = [];
  root.traverse((n) => { if (/^wheel/i.test(n.name) && n.parent) found.push(n); });
  return found.map((w) => {
    const parent = w.parent as THREE.Object3D;
    const pivot = new THREE.Group();
    pivot.position.copy(w.position); pivot.rotation.copy(w.rotation); pivot.scale.copy(w.scale);
    parent.add(pivot); parent.remove(w);
    w.position.set(0, 0, 0); w.rotation.set(0, 0, 0); w.scale.set(1, 1, 1);
    pivot.add(w); pivot.userData.spin = w;
    return { m: pivot, front: /front/i.test(w.name) };
  });
}
