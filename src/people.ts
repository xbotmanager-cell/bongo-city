// BONGO CITY people — the hybrid Lupin approved.
//
// The main cast are Microsoft Rocketbox humans (MIT): real faces with
// blendshapes, so they blink, their mouths move when their voice plays,
// and they can smile or scowl. Only a handful are ever on screen, the
// four playable lives get the mid LOD and everyone else the low one,
// and their textures were graded toward Tanzanian skin tones offline.
//
// Crowds are Quaternius Universal Base Characters (CC0) — tall,
// normal proportions, simplified to about six thousand triangles. The
// free Standard edition honestly only ships the Superhero man and
// woman with a subset of the hairstyles, and it ships them in
// underwear, so clothing is cut from the body itself here: kanga
// wraps, kanzu, football kits, khaki polisi uniforms, hijab, the lot,
// cached by style so a hundred pedestrians share a dozen geometries.
//
// Everybody moves with Quaternius's Universal Animation Library (CC0),
// retargeted per skeleton in retarget.ts and cached — four rigs cover
// the whole country. Far people animate at a lower rate and shed eyes,
// brows and shadows, because smoothness on Lupin's Infinix is part of
// the request, not an afterthought.
import * as THREE from "three";
import { cloneModel, modelRaw, type Actor12 } from "./models";
import { retargetClips } from "./retarget";

// ---------- shared animation library, one retarget per rig ----------
const rigClips = new Map<string, THREE.AnimationClip[]>();
const clipsByKey = new Map<string, THREE.AnimationClip[]>();
function clipsFor(key: string): THREE.AnimationClip[] {
  const byKey = clipsByKey.get(key); if (byKey) return byKey;
  const raw = modelRaw(key), anims = modelRaw("p-anims");
  if (!raw || !anims) return [];
  // rig signature: bone names plus pelvis/head heights — the 27 cast
  // files collapse to a man and a woman, the crowds add two more
  let sig = "";
  raw.scene.traverse((n) => {
    if (/Pelvis|pelvis|Head$|UpperArm|upperarm/.test(n.name)) {
      const v = new THREE.Vector3(); n.getWorldPosition(v);
      sig += `${n.name}:${v.y.toFixed(3)};`;
    }
  });
  const hit = rigClips.get(sig);
  if (hit) { clipsByKey.set(key, hit); return hit; }
  const clips = retargetClips(anims.scene, anims.clips, raw.scene);
  rigClips.set(sig, clips); clipsByKey.set(key, clips);
  return clips;
}

/** Global animation-rate trim the performance governor can pull. */
export const peoplePerf = { rateMul: 1 };

const MOODS: Record<string, Record<string, number>> = {
  neutral: {},
  smile: { AK_44_MouthSmileLeft: 0.75, AK_45_MouthSmileRight: 0.75, AK_03_BrowInnerUp: 0.15 },
  happy: { AK_44_MouthSmileLeft: 1, AK_45_MouthSmileRight: 1, AK_03_BrowInnerUp: 0.3 },
  angry: { AK_01_BrowDownLeft: 0.9, AK_02_BrowDownRight: 0.9, AK_30_MouthFrownLeft: 0.5, AK_31_MouthFrownRight: 0.5 },
  sad: { AK_03_BrowInnerUp: 0.8, AK_30_MouthFrownLeft: 0.7, AK_31_MouthFrownRight: 0.7 },
  scared: { AK_21_EyeWideLeft: 0.9, AK_22_EyeWideRight: 0.9, AK_03_BrowInnerUp: 0.7, AK_25_JawOpen: 0.25 },
};

export class PersonActor implements Actor12 {
  group: THREE.Group;
  detailMeshes: THREE.Object3D[] = [];
  dist = 0;
  private mixer: THREE.AnimationMixer;
  private actions = new Map<string, THREE.AnimationAction>();
  private clipLib: THREE.AnimationClip[] = [];
  private current = "";
  private lastT = -1;
  private pending = 0;
  private faces: THREE.Mesh[] = [];
  private mood: Record<string, number> = {};
  private faceNow = new Map<string, number>();
  private speakUntil = 0;
  private phase = Math.random() * 10;
  private handsup = false;
  private shadowMeshes: THREE.Mesh[] = [];
  private shadowOn = true;
  private boneMap: Map<string, THREE.Object3D> | null = null;
  private attachments: { obj: THREE.Object3D; type: string; side: number }[] = [];
  /** Guns, phones and bags ride the real animated skeleton. The old
   *  invisible code rig held them before, which is exactly why they
   *  floated beside the person instead of sitting in the hand. */
  attach13(obj: THREE.Object3D, type: "gun" | "phone" | "back" | "handbag", side = 1) {
    this.attachments = this.attachments.filter((a) => a.obj !== obj);
    this.attachments.push({ obj, type, side });
    this.group.add(obj);
    this.updateAttachments();
  }
  private bones13() {
    if (!this.boneMap) {
      this.boneMap = new Map();
      this.group.traverse((n) => { if (n.name) this.boneMap?.set(n.name.replace(/ /g, "_"), n); });
    }
    return this.boneMap;
  }
  private updateAttachments() {
    if (!this.attachments.length) return;
    this.group.updateMatrixWorld(true);
    const bones = this.bones13();
    const get = (...names: string[]) => names.map((n) => bones.get(n)).find(Boolean);
    const rootQ = this.group.getWorldQuaternion(new THREE.Quaternion());
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(rootQ); fwd.y = 0; fwd.normalize();
    const inv = new THREE.Matrix4().copy(this.group.matrixWorld).invert();
    for (const a of this.attachments) {
      if (!a.obj.visible && a.type === "gun") continue;
      const L = a.side < 0;
      const hand = get(L ? "hand_l" : "hand_r", L ? "Bip01_L_Hand" : "Bip01_R_Hand");
      const elbow = get(L ? "lowerarm_l" : "lowerarm_r", L ? "Bip01_L_Forearm" : "Bip01_R_Forearm");
      const spine = get("spine_03", "Bip01_Spine2", "spine_02", "Bip01_Spine1");
      let pos = new THREE.Vector3(), quat = rootQ.clone();
      if (a.type === "back" && spine) {
        pos = spine.getWorldPosition(new THREE.Vector3()).addScaledVector(fwd, -0.19);
        pos.y += 0.03;
      } else if (hand) {
        const hp = hand.getWorldPosition(new THREE.Vector3());
        const ep = elbow ? elbow.getWorldPosition(new THREE.Vector3()) : hp.clone().addScaledVector(fwd, -0.3);
        const dir = hp.clone().sub(ep);
        if (dir.lengthSq() < 1e-6) dir.copy(fwd); dir.normalize();
        if (a.type === "handbag") {
          pos = hp.clone(); pos.y -= 0.02;
          const sway = Math.sin(performance.now() / 380 + this.phase * 3) * 0.08;
          quat = rootQ.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sway, 0, sway * 0.5)));
        } else {
          // barrel along the forearm: lowered at rest, on target in the
          // aim clip, and the support hand of that clip lands on the
          // forend because the grip is in the real palm
          pos = hp.clone().addScaledVector(dir, a.type === "gun" ? 0.075 : 0.05);
          let up = new THREE.Vector3(0, 1, 0);
          if (Math.abs(dir.y) > 0.92) up = fwd.clone();
          const x = new THREE.Vector3().crossVectors(up, dir).normalize();
          const y = new THREE.Vector3().crossVectors(dir, x).normalize();
          quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, dir));
          if (a.type === "phone") quat.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.5, 0, 0)));
        }
      } else continue;
      const local = new THREE.Matrix4().compose(pos, quat, new THREE.Vector3(1, 1, 1));
      local.premultiply(inv);
      const sc = new THREE.Vector3();
      local.decompose(a.obj.position, a.obj.quaternion, sc);
    }
  }
  constructor(group: THREE.Group, key: string) {
    this.group = group;
    const inner = group.userData.inner as THREE.Object3D;
    this.mixer = new THREE.AnimationMixer(inner);
    // actions bind lazily on first use: a hundred people times 45
    // clips times thirty tracks is real startup time on a phone
    this.clipLib = clipsFor(key);
    group.traverse((n) => {
      if (n instanceof THREE.Mesh) {
        if (n.morphTargetDictionary && Object.keys(n.morphTargetDictionary).length) this.faces.push(n);
        if (n.castShadow) this.shadowMeshes.push(n);
      }
    });
    this.play("idle");
    this.mixer.update(0.01 + (this.phase % 1));
  }
  has(clip: string) { return clip === "handsup" || this.clipLib.some((c) => c.name === clip); }
  private action(name: string) {
    let a = this.actions.get(name);
    if (!a) {
      const clip = this.clipLib.find((c) => c.name === name);
      if (!clip) return undefined;
      a = this.mixer.clipAction(clip);
      this.actions.set(name, a);
    }
    return a;
  }
  get clip() { return this.current; }
  play(clip: string, speed = 1, once = false) {
    this.handsup = clip === "handsup";
    if (this.handsup) clip = "idle";
    if (!this.has(clip)) clip = "idle";
    const tag = this.handsup ? "handsup" : clip;
    if (tag === this.current && !once) {
      const a = this.action(clip); if (a) a.timeScale = speed;
      return;
    }
    const next = this.action(clip); if (!next) return;
    const prevName = this.current === "handsup" ? "idle" : this.current;
    const prev = prevName !== clip ? this.actions.get(prevName) : undefined;
    next.reset(); next.timeScale = speed;
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    if (prev) next.crossFadeFrom(prev, 0.18, false);
    next.play();
    this.current = tag;
  }
  speak(seconds: number) { this.speakUntil = performance.now() / 1000 + Math.max(0.4, seconds); }
  setMood(mood: string) { this.mood = MOODS[mood] ?? {}; }
  tick(t: number) {
    if (this.lastT < 0) { this.lastT = t; return; }
    const dt = t - this.lastT; this.lastT = t;
    if (dt <= 0) return;
    this.pending += Math.min(0.25, dt);
    // animation LOD: a person 60 metres away doesn't need 60 poses a
    // second, and the mixer is real CPU work on a modest phone
    const every = (this.dist > 55 ? 0.1 : this.dist > 30 ? 0.05 : this.dist > 16 ? 0.033 : 0)
      / Math.max(0.4, peoplePerf.rateMul);
    if (this.pending < every) return;
    const step = this.pending; this.pending = 0;
    this.mixer.update(step);
    if (this.handsup) this.raiseHands();
    // shadows only where they can be seen
    const wantShadow = this.dist < 34;
    if (wantShadow !== this.shadowOn) {
      this.shadowOn = wantShadow;
      for (const m of this.shadowMeshes) m.castShadow = wantShadow;
    }
    if (this.faces.length && this.dist < 26) this.driveFace(step);
    this.updateAttachments();
  }
  update(dt: number) { this.mixer.update(Math.min(0.12, Math.max(0, dt))); this.updateAttachments(); }
  private driveFace(dt: number) {
    const now = performance.now() / 1000;
    const want = new Map<string, number>(Object.entries(this.mood));
    // blinking: quick, irregular, both eyes
    const cyc = (now + this.phase * 1.7) % 3.9;
    const blink = cyc < 0.07 ? cyc / 0.07 : cyc < 0.16 ? 1 - (cyc - 0.07) / 0.09 : 0;
    if (blink > 0) { want.set("AK_09_EyeBlinkLeft", blink); want.set("AK_10_EyeBlinkRight", blink); }
    if (now < this.speakUntil) {
      // syllable-ish jaw: two incommensurate waves read as speech, not a metronome
      const s = Math.max(0, Math.sin(now * 11.3 + this.phase) * 0.6 + Math.sin(now * 23.7) * 0.4);
      want.set("AK_25_JawOpen", 0.12 + s * 0.5);
      want.set("AA_VI_10_aa", s * 0.55);
      want.set("AA_VI_13_O", Math.max(0, Math.sin(now * 5.1 + 2)) * 0.3);
    }
    const k = 1 - Math.exp(-14 * dt);
    const names = new Set([...want.keys(), ...this.faceNow.keys()]);
    for (const name of names) {
      const cur = this.faceNow.get(name) ?? 0;
      const v = cur + ((want.get(name) ?? 0) - cur) * (name.includes("Blink") || name.includes("Jaw") || name.startsWith("AA_") ? 1 : k);
      if (Math.abs(v) < 0.002 && !want.has(name)) this.faceNow.delete(name);
      else this.faceNow.set(name, v);
      for (const f of this.faces) {
        const i = f.morphTargetDictionary?.[name];
        if (i !== undefined && f.morphTargetInfluences) f.morphTargetInfluences[i] = v;
      }
    }
  }
  private raiseHands() {
    // no surrender clip in the library, so the arms go up in world
    // space after the idle clip has had its say — works on any rig
    this.group.updateMatrixWorld(true);
    const rootQ = this.group.getWorldQuaternion(new THREE.Quaternion());
    if (!this.boneMap) {
      this.boneMap = new Map();
      this.group.traverse((n) => { if (n.name) this.boneMap?.set(n.name, n); });
    }
    const bones = this.boneMap;
    const pairs: [string[], string[], number][] = [
      [["upperarm_l", "Bip01_L_UpperArm"], ["lowerarm_l", "Bip01_L_Forearm"], 1],
      [["upperarm_r", "Bip01_R_UpperArm"], ["lowerarm_r", "Bip01_R_Forearm"], -1],
    ];
    for (const [upNames, loNames, side] of pairs) {
      const up = upNames.map((n) => bones.get(n)).find(Boolean);
      const lo = loNames.map((n) => bones.get(n)).find(Boolean);
      if (!up || !lo || !up.parent) continue;
      const tremble = Math.sin(performance.now() / 45 + side) * 0.03;
      const desired = new THREE.Vector3(side * (0.38 + tremble), 1, 0.12).normalize().applyQuaternion(rootQ);
      const a = up.getWorldPosition(new THREE.Vector3());
      const b = lo.getWorldPosition(new THREE.Vector3());
      const cur = b.sub(a).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(cur, desired);
      const worldQ = q.multiply(up.getWorldQuaternion(new THREE.Quaternion()));
      up.quaternion.copy(up.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(worldQ));
    }
  }
}

// ---------- the realistic cast ----------
export const CAST_KEYS: Record<string, string> = {
  baraka: "cast-baraka", deo: "cast-deo", neema: "cast-neema", omari: "cast-omari",
  mama: "cast-mama", kifaru: "cast-kifaru", tembo: "cast-tembo", salu: "cast-salu",
  lema: "cast-lema", zawadi: "cast-zawadi", amina: "cast-amina", raha: "cast-raha",
  pili: "cast-pili", richi: "cast-richi", komba: "cast-komba", kweka: "cast-kweka",
  juma: "cast-juma", zuhura: "cast-zuhura", sifa: "cast-sifa", mrema: "cast-mrema",
  elia: "cast-elia", tumaini: "cast-tumaini",
};
/** Who's currently able to move their mouth, by story id. */
export const speakingFaces = new Map<string, PersonActor>();

export function makeCastActor(key: string, height?: number, ownKey?: string): PersonActor | null {
  // clothes never change your height: an outfit body is scaled to
  // the character who is wearing it, tall stays tall
  const ownH = ownKey && ownKey !== key ? modelRaw(ownKey)?.box.getSize(new THREE.Vector3()).y : undefined;
  const g = cloneModel(key, height || ownH ? { height: height ?? ownH } : {});
  if (!g) return null;
  // An outfit is clothes, not a new person: when Baraka puts on a suit
  // or Neema a uniform, the outfit's body keeps the character's own
  // head, face and skin. Rocketbox shares one skeleton per sex, so the
  // head meshes (the ones with facial blendshapes) bind straight on.
  if (ownKey && ownKey !== key) {
    const own = cloneModel(ownKey, {});
    let skeleton: THREE.Skeleton | null = null;
    const inner = g.userData.inner as THREE.Group;
    const drop: THREE.Object3D[] = [];
    inner.traverse((n) => {
      const sm = n as THREE.SkinnedMesh;
      if (sm.isSkinnedMesh) {
        skeleton = sm.skeleton;
        if (sm.morphTargetDictionary && Object.keys(sm.morphTargetDictionary).length) drop.push(sm);
      }
    });
    if (own && skeleton && drop.length) {
      // The head must take the dropped head's exact place in the tree:
      // its parent carries the armature rotation and centimetre scale,
      // and moving the mesh to the group root (as this once did) sent
      // the face a hundred metres away, which read as "head gone".
      const slot = drop[0] as THREE.SkinnedMesh;
      const parent = slot.parent ?? inner;
      const slotPos = slot.position.clone(), slotQuat = slot.quaternion.clone();
      const slotScale = slot.scale.clone(), slotBind = slot.bindMatrix.clone();
      const heads: THREE.SkinnedMesh[] = [];
      own.traverse((n) => {
        const sm = n as THREE.SkinnedMesh;
        if (sm.isSkinnedMesh && sm.morphTargetDictionary && Object.keys(sm.morphTargetDictionary).length) heads.push(sm);
      });
      if (heads.length) {
        for (const d of drop) d.parent?.remove(d);
        for (const h of heads) {
          h.parent?.remove(h);
          h.position.copy(slotPos); h.quaternion.copy(slotQuat); h.scale.copy(slotScale);
          h.bind(skeleton, slotBind);
          h.frustumCulled = false; h.visible = true; h.castShadow = true;
          parent.add(h);
        }
      }
    }
  }
  g.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      const m = n.material as THREE.MeshStandardMaterial;
      if (m && !Array.isArray(m)) { m.roughness = Math.max(0.62, m.roughness ?? 0.8); m.envMapIntensity = 0.45; }
    }
  });
  return new PersonActor(g, key);
}

const attr = (g: THREE.BufferGeometry, n: string) => g.attributes[n] as THREE.BufferAttribute;
// ---------- crowd clothing, cut from the body ----------
type Zone = "torso" | "hips" | "upperarm" | "forearm" | "hand" | "thigh" | "calf" | "foot" | "head";
function zoneOf(bone: string): Zone {
  if (bone === "pelvis") return "hips";
  if (/^spine|clavicle/.test(bone)) return "torso";
  if (/upperarm/.test(bone)) return "upperarm";
  if (/lowerarm/.test(bone)) return "forearm";
  if (/hand|finger|thumb|index|middle|ring|pinky/.test(bone)) return "hand";
  if (/thigh/.test(bone)) return "thigh";
  if (/calf/.test(bone)) return "calf";
  if (/foot|ball/.test(bone)) return "foot";
  return "head";
}
interface BodySrc {
  geo: THREE.BufferGeometry; zones: Zone[]; ys: Float32Array;
  boneNames: string[]; pelvisIdx: number; headIdx: number;
}
const bodyCache = new Map<string, BodySrc>();
function bodySrc(key: string): BodySrc | null {
  const hit = bodyCache.get(key); if (hit) return hit;
  const raw = modelRaw(key); if (!raw) return null;
  let mesh: THREE.SkinnedMesh | null = null;
  raw.scene.traverse((n) => {
    if ((n as THREE.SkinnedMesh).isSkinnedMesh && attr((n as THREE.SkinnedMesh).geometry, "position").count > 1500)
      mesh = n as THREE.SkinnedMesh;
  });
  if (!mesh) return null;
  const m = mesh as THREE.SkinnedMesh;
  const boneNames = m.skeleton.bones.map((b) => b.name);
  const si = attr(m.geometry, "skinIndex"), sw = attr(m.geometry, "skinWeight");
  const pos = attr(m.geometry, "position");
  const zones: Zone[] = [];
  const ys = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    let best = 0, bw = -1;
    for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > bw) { bw = w; best = si.getComponent(i, j); } }
    zones.push(zoneOf(boneNames[best] ?? ""));
    ys[i] = pos.getY(i);
  }
  const out: BodySrc = {
    geo: m.geometry, zones, ys, boneNames,
    pelvisIdx: boneNames.indexOf("pelvis"), headIdx: boneNames.indexOf("Head"),
  };
  bodyCache.set(key, out);
  return out;
}

/** Triangles whose vertices mostly pass the test, pushed out along
 *  their normals so cloth sits on skin instead of z-fighting it. */
function cutCloth(src: BodySrc, test: (z: Zone, y: number) => boolean, offset: number): THREE.BufferGeometry {
  const g = src.geo;
  const pos = attr(g, "position"), nor = attr(g, "normal"), uv = attr(g, "uv");
  const si = attr(g, "skinIndex"), sw = attr(g, "skinWeight");
  const idx = g.index as THREE.BufferAttribute;
  const keep: number[] = [];
  const used = new Map<number, number>();
  const remap = (i: number) => {
    let r = used.get(i);
    if (r === undefined) { r = used.size; used.set(i, r); }
    return r;
  };
  for (let t = 0; t < idx.count; t += 3) {
    const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
    const votes = [a, b, c].filter((i) => test(src.zones[i] as Zone, src.ys[i] as number)).length;
    if (votes >= 2) keep.push(remap(a), remap(b), remap(c));
  }
  const n = used.size;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  for (const [i, r] of used) {
    P[r * 3] = pos.getX(i) + nor.getX(i) * offset;
    P[r * 3 + 1] = pos.getY(i) + nor.getY(i) * offset;
    P[r * 3 + 2] = pos.getZ(i) + nor.getZ(i) * offset;
    N[r * 3] = nor.getX(i); N[r * 3 + 1] = nor.getY(i); N[r * 3 + 2] = nor.getZ(i);
    if (uv) { U[r * 2] = uv.getX(i) * 3; U[r * 2 + 1] = uv.getY(i) * 3; }
    for (let j = 0; j < 4; j++) { SI[r * 4 + j] = si.getComponent(i, j); SW[r * 4 + j] = sw.getComponent(i, j); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(P, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  out.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
  out.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
  out.setIndex(keep);
  return out;
}
/** A skirt is a cone on the pelvis, not two leg tubes pretending. */
function skirtGeo(src: BodySrc, topY: number, hemY: number, flare: number): THREE.BufferGeometry {
  const seg = 18, rings = 4;
  const P: number[] = [], N: number[] = [], U: number[] = [], SI: number[] = [], SW: number[] = [], I: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const f = r / rings;
    const y = topY + (hemY - topY) * f;
    const rad = 0.185 + (flare - 0.185) * Math.pow(f, 1.25);
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI * 2;
      const wob = 1 + Math.sin(a * 6) * 0.035 * f;   // cloth folds, gently
      P.push(Math.sin(a) * rad * wob, y, Math.cos(a) * rad * 0.82 * wob - 0.01);
      N.push(Math.sin(a), 0.25, Math.cos(a));
      U.push(s / seg * 3, f * 1.6);
      SI.push(src.pelvisIdx, 0, 0, 0); SW.push(1, 0, 0, 0);
    }
  }
  for (let r = 0; r < rings; r++) for (let s = 0; s < seg; s++) {
    const a = r * (seg + 1) + s, b = a + seg + 1;
    I.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(SI, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(SW, 4));
  g.setIndex(I);
  return g;
}
function mergeSkinned(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let verts = 0, idxN = 0;
  for (const p of parts) { verts += attr(p, "position").count; idxN += p.index?.count ?? 0; }
  const P = new Float32Array(verts * 3), N = new Float32Array(verts * 3), U = new Float32Array(verts * 2);
  const SI = new Uint16Array(verts * 4), SW = new Float32Array(verts * 4), I = new Uint32Array(idxN);
  let v = 0, ii = 0;
  for (const p of parts) {
    P.set(attr(p, "position").array as Float32Array, v * 3);
    N.set(attr(p, "normal").array as Float32Array, v * 3);
    U.set(attr(p, "uv").array as Float32Array, v * 2);
    SI.set(attr(p, "skinIndex").array as Uint16Array, v * 4);
    SW.set(attr(p, "skinWeight").array as Float32Array, v * 4);
    const idx = p.index as THREE.BufferAttribute;
    for (let j = 0; j < idx.count; j++) I[ii++] = idx.getX(j) + v;
    v += attr(p, "position").count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  g.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
  g.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}

// garment recipes: [top test, top offset, bottom builder]
const tee = (z: Zone) => z === "torso" || z === "upperarm";
const longSleeve = (z: Zone) => z === "torso" || z === "upperarm" || z === "forearm";
const tunic = (z: Zone, y: number) => longSleeve(z) || z === "hips" || (z === "thigh" && y > 0.42);
const trousers = (z: Zone) => z === "hips" || z === "thigh" || z === "calf";
const shorts = (z: Zone, y: number) => z === "hips" || (z === "thigh" && y > 0.52);
const shoes = (z: Zone) => z === "foot";

const clothCache = new Map<string, { top: THREE.BufferGeometry; bottom: THREE.BufferGeometry }>();
function outfit(key: string, style: string) {
  const ck = `${key}|${style}`;
  const hit = clothCache.get(ck); if (hit) return hit;
  const src = bodySrc(key) as BodySrc;
  const shoe = cutCloth(src, shoes, 0.014);
  let top: THREE.BufferGeometry, bottom: THREE.BufferGeometry;
  switch (style) {
    case "shirt": top = cutCloth(src, longSleeve, 0.013); bottom = mergeSkinned([cutCloth(src, trousers, 0.012), shoe]); break;
    case "shorts": top = cutCloth(src, tee, 0.013); bottom = mergeSkinned([cutCloth(src, shorts, 0.015), shoe]); break;
    case "kanzu": top = cutCloth(src, tunic, 0.024); bottom = mergeSkinned([cutCloth(src, (z, y) => z === "calf" || (z === "thigh" && y <= 0.5), 0.011), shoe]); break;
    case "abaya": top = cutCloth(src, tunic, 0.028); bottom = mergeSkinned([skirtGeo(src, 0.72, 0.1, 0.3), shoe]); break;
    case "kanga": top = cutCloth(src, tee, 0.014); bottom = mergeSkinned([skirtGeo(src, 1.02, 0.14, 0.31), shoe]); break;
    case "dress": top = mergeSkinned([cutCloth(src, tee, 0.014), skirtGeo(src, 1.06, 0.42, 0.34)]); bottom = shoe; break;
    case "skirt": top = cutCloth(src, longSleeve, 0.013); bottom = mergeSkinned([skirtGeo(src, 1.02, 0.38, 0.3), shoe]); break;
    default: top = cutCloth(src, tee, 0.013); bottom = mergeSkinned([cutCloth(src, trousers, 0.012), shoe]);
  }
  const out = { top, bottom };
  clothCache.set(ck, out);
  return out;
}

// kanga prints, painted once and shared by the whole street
const kangaMats: THREE.Material[] = [];
function kangaMaterial(i: number): THREE.Material {
  const palettes: [string, string, string][] = [
    ["#c2202e", "#fcd116", "#1a1a2e"], ["#0e7c86", "#f0ece2", "#c2202e"],
    ["#1eb53a", "#fcd116", "#123"], ["#7c1d5e", "#f2a03d", "#f0ece2"],
    ["#1d4ed8", "#38b6d8", "#fcd116"], ["#d96a2c", "#312e81", "#f0ece2"],
    ["#123f2a", "#e8b13a", "#c2202e"], ["#8a1420", "#0e7c86", "#fcd116"],
  ];
  const idx = Math.abs(i) % palettes.length;
  if (kangaMats[idx]) return kangaMats[idx] as THREE.Material;
  const [bg, fg, ac] = palettes[idx] as [string, string, string];
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const c = cv.getContext("2d") as CanvasRenderingContext2D;
  c.fillStyle = bg; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = fg; c.lineWidth = 5;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const cx = 32 + x * 64 + (y % 2) * 32, cy = 32 + y * 64;
    c.beginPath(); c.arc(cx % 256, cy, 20, 0, 7); c.stroke();
    c.fillStyle = fg; c.beginPath(); c.arc(cx % 256, cy, 7, 0, 7); c.fill();
    c.fillStyle = ac;
    for (let p = 0; p < 8; p++) {
      const a = p / 8 * Math.PI * 2;
      c.beginPath(); c.arc((cx + Math.cos(a) * 27) % 256, cy + Math.sin(a) * 27, 4.5, 0, 7); c.fill();
    }
  }
  c.fillStyle = ac; c.fillRect(0, 0, 256, 14); c.fillRect(0, 242, 256, 14);
  c.fillStyle = fg; c.fillRect(0, 18, 256, 4); c.fillRect(0, 234, 256, 4);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 2;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.25 });
  kangaMats[idx] = m;
  return m;
}
const matCache = new Map<string, THREE.Material>();
function clothMat(color: number, rough = 0.9): THREE.Material {
  const k = `${color}|${rough}`;
  let m = matCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, side: THREE.DoubleSide, envMapIntensity: 0.25 });
    matCache.set(k, m);
  }
  return m;
}

// headwear built in bind space and skinned to the head, so it rides
// every animation without a bone-attachment dance
function skinnedTo(geo: THREE.BufferGeometry, boneIdx: number): THREE.BufferGeometry {
  const n = attr(geo, "position").count;
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { SI[i * 4] = boneIdx; SW[i * 4] = 1; }
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(SI, 4));
  geo.setAttribute("skinWeight", new THREE.BufferAttribute(SW, 4));
  if (!attr(geo, "uv")) geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return geo;
}
const headwearCache = new Map<string, THREE.BufferGeometry>();
function headwear(kind: string, src: BodySrc): THREE.BufferGeometry | null {
  const k = `${kind}|${src.headIdx}`;
  const hit = headwearCache.get(k); if (hit) return hit;
  // Quaternius head: centre ~y1.70, top ~1.81, face toward +z
  let geo: THREE.BufferGeometry | null = null;
  if (kind === "cap" || kind === "policecap") {
    const dome = new THREE.SphereGeometry(0.105, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    dome.scale(0.92, 0.82, 1.05); dome.translate(0, 1.715, -0.005);
    const peak = new THREE.CircleGeometry(0.085, 12, 0, Math.PI);
    peak.rotateX(-Math.PI / 2 + 0.18); peak.scale(1, 1, 1.15); peak.translate(0, 1.72, 0.09);
    geo = mergePlain([dome, peak]);
  } else if (kind === "kofia") {
    const g = new THREE.CylinderGeometry(0.088, 0.098, 0.085, 16, 1, false);
    g.scale(0.92, 1, 1.05); g.translate(0, 1.775, -0.005);
    geo = g;
  } else if (kind === "wrap") {
    const g = new THREE.SphereGeometry(0.118, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.66);
    g.scale(0.95, 1.02, 1.08); g.translate(0, 1.725, -0.012);
    const knot = new THREE.SphereGeometry(0.05, 8, 6);
    knot.translate(0.07, 1.83, 0.05);
    geo = mergePlain([g, knot]);
  } else if (kind === "hijab") {
    const g = new THREE.SphereGeometry(0.122, 14, 10);
    g.scale(0.94, 1.12, 1.06); g.translate(0, 1.7, -0.028);
    const drape = new THREE.CylinderGeometry(0.115, 0.21, 0.3, 14, 1, true);
    drape.scale(1, 1, 0.88); drape.translate(0, 1.5, -0.02);
    geo = mergePlain([g, drape]);
  }
  else if (kind.startsWith("hair-")) {
    // The free Quaternius Standard edition only ships a few hairstyles
    // (the full 20 are in the paid Source edition), so the rest of a
    // Tanzanian street's hair is built here: afro, puff, braids,
    // cornrows, dreads, ponytail, top bun, twists, shaved sides.
    const style = kind.slice(5); const parts: THREE.BufferGeometry[] = [];
    const cap = (r=0.108, sy=0.95, y=1.72) => { const g=new THREE.SphereGeometry(r,14,10,0,Math.PI*2,0,Math.PI*0.62);
      g.scale(0.94,sy,1.06); g.translate(0,y,-0.012); parts.push(g); };
    const strand = (x:number,y:number,z:number,len:number,r=0.016,tilt=0) => {
      const g=new THREE.CapsuleGeometry(r,len,3,6); g.translate(0,-len/2,0); g.rotateX(tilt); g.translate(x,y,z); parts.push(g); };
    if (style==="afro") { const g=new THREE.SphereGeometry(0.145,16,12); g.scale(1,1.08,1.05); g.translate(0,1.79,-0.015); parts.push(g); }
    else if (style==="puff") { cap(0.104,0.8,1.715); const g=new THREE.SphereGeometry(0.105,14,10); g.translate(0,1.9,-0.03); parts.push(g); }
    else if (style==="topbun") { cap(); const g=new THREE.SphereGeometry(0.062,12,9); g.translate(0,1.88,-0.02); parts.push(g); }
    else if (style==="ponytail") { cap(); strand(0,1.82,-0.1,0.34,0.042,0.25); }
    else if (style==="braids") { cap();
      for(let i=0;i<9;i++){ const a=(i/8-0.5)*2.4; strand(Math.sin(a)*0.095,1.8,-Math.cos(a)*0.07-0.01,0.3+((i*37)%10)/60,0.015,0.08); }
      for(const sd of [-1,1]) strand(sd*0.1,1.76,0.035,0.26,0.014); }
    else if (style==="dreads") { cap(0.112,1.0,1.73);
      for(let i=0;i<11;i++){ const a=(i/10-0.5)*2.8; strand(Math.sin(a)*0.1,1.82,-Math.cos(a)*0.075,0.2+((i*29)%10)/70,0.019,0.1); } }
    else if (style==="cornrows") { cap(0.106,0.88,1.718);
      for(let i=-3;i<=3;i++){ const g=new THREE.TorusGeometry(0.1,0.011,5,14,Math.PI*0.95);
        g.rotateY(Math.PI/2); g.rotateZ(0.08); g.translate(i*0.027,1.725,-0.01); parts.push(g); } }
    else if (style==="twists") { cap();
      for(let i=0;i<14;i++){ const a=i/14*Math.PI*2; strand(Math.sin(a)*0.085,1.84,Math.cos(a)*0.085-0.01,0.07,0.017,Math.cos(a)*0.4); } }
    else if (style==="mohawk") { const g=new THREE.BoxGeometry(0.035,0.11,0.2); g.translate(0,1.86,-0.01); parts.push(g); cap(0.102,0.75,1.71); }
    else if (style==="waves") { cap(0.107,0.82,1.718);
      for(let i=0;i<4;i++){ const g=new THREE.TorusGeometry(0.1-i*0.012,0.008,5,16,Math.PI); g.rotateX(Math.PI/2-0.5); g.translate(0,1.78+i*0.018,0.045-i*0.02); parts.push(g); } }
    else cap();
    geo = mergePlain(parts);
  }
  if (!geo) return null;
  // the hijab sphere would swallow the face; push its front back
  if (kind === "hijab") {
    const p = attr(geo, "position");
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), z = p.getZ(i);
      if (y > 1.6 && z > 0.045) p.setZ(i, 0.045 - (z - 0.045) * 0.25);
    }
    geo.computeVertexNormals();
  }
  const out = skinnedTo(geo, src.headIdx);
  headwearCache.set(k, out);
  return out;
}
function mergePlain(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  let n = 0; for (const p of flat) n += attr(p, "position").count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
  let v = 0;
  for (const p of flat) {
    P.set(attr(p, "position").array as Float32Array, v * 3);
    N.set(attr(p, "normal").array as Float32Array, v * 3);
    if (attr(p, "uv")) U.set(attr(p, "uv").array as Float32Array, v * 2);
    v += attr(p, "position").count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  return g;
}
const hairCache = new Map<string, THREE.BufferGeometry>();
function hairGeo(name: string, src: BodySrc): THREE.BufferGeometry | null {
  const k = `${name}|${src.headIdx}`;
  const hit = hairCache.get(k); if (hit) return hit;
  const raw = modelRaw(`p-hair-${name}`); if (!raw) return null;
  let geo: THREE.BufferGeometry | null = null;
  raw.scene.traverse((n) => { if (n instanceof THREE.Mesh) geo = n.geometry.clone(); });
  if (!geo) return null;
  const out = skinnedTo(geo, src.headIdx);
  hairCache.set(k, out);
  return out;
}

export interface CrowdSpec {
  female?: boolean; police?: boolean; elder?: boolean; seed?: number;
  top?: number; bottom?: number; kanga?: boolean; height?: number;
  worker?: boolean; driver?: boolean;
}
const SKIN_TINTS = [0xffffff, 0xe8d2c2, 0xd8b89e, 0xc9a17e, 0xf2e2d4, 0xbb8f6c];
const SHIRTS = [0xf0ece2, 0xc2202e, 0x1d4ed8, 0x16a34a, 0xe8b13a, 0x0e7c86, 0xd96a2c, 0x312e81, 0x23272e, 0xe8e0d0, 0x7c1d2e, 0x38b6d8, 0x1eb53a, 0xfcd116];
const TROUSERS = [0x23272e, 0x2c3a52, 0x4a4238, 0x1c1e22, 0x5c5344, 0x334155, 0x6b5a43];
const FOOTBALL = [0x16a34a, 0xc2202e, 0x1d4ed8, 0xfcd116, 0x0e7c86];

export function makeCrowdActor(spec: CrowdSpec = {}): PersonActor | null {
  const seed = Math.abs(spec.seed ?? Math.floor(Math.random() * 1e6));
  let s = seed * 2654435761 >>> 0;
  const rr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = <T,>(a: T[]) => a[Math.floor(rr() * a.length) % a.length] as T;
  const female = !!spec.female && !spec.police;
  const key = female ? "p-quat-f" : "p-quat-m";
  const g = cloneModel(key, spec.height ? { height: spec.height } : {});
  const src = bodySrc(key);
  if (!g || !src) return null;
  const inner = g.userData.inner as THREE.Group;
  // find the skeleton to share, tint the skin, mark face detail
  let skeleton: THREE.Skeleton | null = null;
  let bindMatrix = new THREE.Matrix4();
  const detail: THREE.Object3D[] = [];
  inner.traverse((n) => {
    const sm = n as THREE.SkinnedMesh;
    if (sm.isSkinnedMesh) {
      skeleton = sm.skeleton; bindMatrix = sm.bindMatrix;
      if (attr(sm.geometry, "position").count <= 1500) detail.push(sm);
      else {
        const tint = SKIN_TINTS[seed % SKIN_TINTS.length] as number;
        const base = sm.material as THREE.MeshStandardMaterial;
        const ck = `skin|${key}|${tint}`;
        let m = matCache.get(ck);
        if (!m) { const c = base.clone(); c.color = new THREE.Color(tint); c.envMapIntensity = 0.35; m = c; matCache.set(ck, m); }
        sm.material = m;
      }
    }
  });
  if (!skeleton) return null;
  const add = (geo: THREE.BufferGeometry | null, mat: THREE.Material, shadow = true) => {
    if (!geo) return null;
    const mesh = new THREE.SkinnedMesh(geo, mat);
    mesh.bind(skeleton as THREE.Skeleton, bindMatrix);
    mesh.castShadow = shadow; mesh.frustumCulled = false;
    mesh.userData.shared12 = true;
    inner.add(mesh);
    return mesh;
  };

  // ---- who is this person today?
  let style = "tee", topMat: THREE.Material, botMat: THREE.Material;
  let hat: string | null = null, hatMat: THREE.Material | null = null;
  const roll = rr();
  if (spec.police) {
    style = "shirt";
    topMat = clothMat(0xb3a06e); botMat = clothMat(0x2e3a2a);
    hat = "policecap"; hatMat = clothMat(0x1d2b1d);
  } else if (female) {
    if (spec.kanga || roll < 0.42) {
      style = rr() < 0.7 ? "kanga" : "dress";
      const k = kangaMaterial(seed >> 3);
      topMat = k; botMat = style === "kanga" && rr() < 0.5 ? kangaMaterial((seed >> 3) + 3) : k;
      if (rr() < 0.55) { hat = "wrap"; hatMat = kangaMaterial((seed >> 5) + 1); }
    } else if (roll < 0.58) {
      style = "abaya";
      const c = pick([0x1c1e22, 0x312e81, 0x4a2438, 0x14342e, 0x5c5344]);
      topMat = clothMat(c); botMat = clothMat(c);
      hat = "hijab"; hatMat = clothMat(rr() < 0.6 ? c : pick([0xf0ece2, 0xc9a17e, 0x7c1d5e]));
    } else if (roll < 0.76) {
      style = "skirt";
      topMat = clothMat(spec.top ?? pick(SHIRTS));
      botMat = rr() < 0.5 ? kangaMaterial(seed >> 4) : clothMat(pick(TROUSERS));
    } else {
      style = rr() < 0.5 ? "tee" : "shirt";
      topMat = clothMat(spec.top ?? pick(SHIRTS));
      botMat = clothMat(spec.bottom ?? pick(TROUSERS));
    }
  } else if (spec.worker || roll < 0.1) {
    style = "shirt";
    topMat = clothMat(pick([0xd96a2c, 0xc8d62c, 0xe8b13a]));   // hi-vis
    botMat = clothMat(0x334155);
    if (rr() < 0.7) { hat = "cap"; hatMat = clothMat(0xe8b13a); }
  } else if (roll < 0.22) {
    style = "kanzu";
    const c = pick([0xf0ece2, 0xe8e0d0, 0xd8cfbc, 0xffffff]);
    topMat = clothMat(c); botMat = clothMat(c);
    hat = "kofia"; hatMat = clothMat(pick([0xf0ece2, 0xe8b13a, 0xc9a17e]));
  } else if (roll < 0.36) {
    style = "shorts";   // football kit, Simba/Yanga energy without the badge
    const c = pick(FOOTBALL);
    topMat = clothMat(c, 0.8); botMat = clothMat(rr() < 0.5 ? 0xf0ece2 : c, 0.8);
  } else if (roll < 0.62) {
    style = "shirt";
    topMat = clothMat(spec.top ?? pick(SHIRTS));
    botMat = clothMat(spec.bottom ?? pick(TROUSERS));
    if (spec.elder && rr() < 0.6) { hat = "kofia"; hatMat = clothMat(0xe8e0d0); }
  } else {
    style = rr() < 0.3 ? "shorts" : "tee";
    topMat = clothMat(spec.top ?? pick(SHIRTS));
    botMat = clothMat(spec.bottom ?? pick(TROUSERS));
    if (rr() < 0.3) { hat = "cap"; hatMat = clothMat(pick(SHIRTS)); }
  }
  const clothes = outfit(key, style);
  add(clothes.top, topMat);
  add(clothes.bottom, botMat);

  // hair from the pack's real hairstyles, unless headwear covers it
  const hairColor = spec.elder ? 0x9a938c : pick([0x14100c, 0x1d1610, 0x0d0b09, 0x2a1d12]);
  if (hat && hatMat) {
    const h = add(headwear(hat, src), hatMat);
    if (h && hat === "cap") detail.push(h);
  }
  if (!hat || hat === "cap" || hat === "policecap") {
    const styles = female
      ? ["long","buns","buzz","parted","hair-braids","hair-puff","hair-afro","hair-ponytail","hair-topbun","hair-cornrows","hair-twists","hair-dreads"]
      : ["buzz","parted","buzz","hair-afro","hair-cornrows","hair-dreads","hair-twists","hair-waves","hair-mohawk","bald","buzz"];
    const chosen = hat ? "buzz" : pick(styles);
    const h = chosen === "bald" ? null
      : add(chosen.startsWith("hair-") ? headwear(chosen, src) : hairGeo(chosen, src), clothMat(hairColor, 0.92));
    if (h) detail.push(h);
    if (!female && (spec.elder || rr() < 0.34)) {
      const b = add(hairGeo("beard", src), clothMat(hairColor, 0.85), false);
      if (b) detail.push(b);
    }
  }
  const actor = new PersonActor(g, key);
  actor.detailMeshes = detail;
  return actor;
}
