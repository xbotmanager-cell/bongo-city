// Animation retargeting: Quaternius's Universal Animation Library clips,
// worn by three different skeletons (Quaternius man, Quaternius woman,
// Microsoft Rocketbox Biped).
//
// The library was authored on a T-pose UE-style rig; Rocketbox rests in
// an A-pose with its clavicles hanging off the neck and its thighs off
// the spine, so copying local rotations would fold every arm into the
// ribs. Instead each clip is sampled in world space, and every bone
// gets the source bone's world-space change applied to a reference
// pose where the target limb points the same way the source limb did
// at rest. Arms land where arms should, whoever's arms they are.
import * as THREE from "three";

// source bone -> [quaternius name, rocketbox name, child that defines
// the limb's direction at rest (source name), or null]
const MAP: [string, string, string | null][] = [
  ["pelvis", "Bip01_Pelvis", "spine_01"],
  ["spine_01", "Bip01_Spine", "spine_02"],
  ["spine_02", "Bip01_Spine1", "spine_03"],
  ["spine_03", "Bip01_Spine2", "neck_01"],
  ["neck_01", "Bip01_Neck", "Head"],
  ["Head", "Bip01_Head", null],
];
for (const [s, S] of [["l", "L"], ["r", "R"]] as const) {
  MAP.push(
    [`clavicle_${s}`, `Bip01_${S}_Clavicle`, `upperarm_${s}`],
    [`upperarm_${s}`, `Bip01_${S}_UpperArm`, `lowerarm_${s}`],
    [`lowerarm_${s}`, `Bip01_${S}_Forearm`, `hand_${s}`],
    [`hand_${s}`, `Bip01_${S}_Hand`, `middle_01_${s}`],
    [`thigh_${s}`, `Bip01_${S}_Thigh`, `calf_${s}`],
    [`calf_${s}`, `Bip01_${S}_Calf`, `foot_${s}`],
    [`foot_${s}`, `Bip01_${S}_Foot`, `ball_${s}`],
    [`ball_${s}`, `Bip01_${S}_Toe0`, null],
  );
  const fingers: [string, string][] = [["thumb", "0"], ["index", "1"], ["middle", "2"], ["ring", "3"], ["pinky", "4"]];
  for (const [f, n] of fingers) {
    MAP.push(
      [`${f}_01_${s}`, `Bip01_${S}_Finger${n}`, `${f}_02_${s}`],
      [`${f}_02_${s}`, `Bip01_${S}_Finger${n}1`, `${f}_03_${s}`],
      [`${f}_03_${s}`, `Bip01_${S}_Finger${n}2`, null],
    );
  }
}

function byName(root: THREE.Object3D) {
  const m = new Map<string, THREE.Object3D>();
  root.traverse((n) => { if (n.name && !m.has(n.name)) m.set(n.name, n); });
  return m;
}
const wq = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
const wp = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());

/** Retarget every clip onto the target scene's skeleton. The target
 *  scene must be at rest; it isn't modified. */
export function retargetClips(
  srcScene: THREE.Object3D, clips: THREE.AnimationClip[], target: THREE.Object3D,
): THREE.AnimationClip[] {
  srcScene.updateMatrixWorld(true);
  target.updateMatrixWorld(true);
  const S = byName(srcScene), T = byName(target);
  interface Bone {
    src: THREE.Object3D; tgt: THREE.Object3D; name: string;
    s0inv: THREE.Quaternion; ref: THREE.Quaternion;
    parent: Bone | null; parentRest: THREE.Quaternion;
  }
  const bones: Bone[] = [];
  const bySrc = new Map<string, Bone>();
  const tgtOf = new Map<string, THREE.Object3D>();
  for (const [srcName, rocket] of MAP) {
    const t = T.get(srcName) ?? T.get(rocket);
    if (t && S.has(srcName)) tgtOf.set(srcName, t);
  }
  for (const [srcName, , childName] of MAP) {
    const src = S.get(srcName), tgt = tgtOf.get(srcName);
    if (!src || !tgt) continue;
    // reference pose: target rest, rotated so the limb points the way
    // the source limb pointed at rest (A-pose arms become T-pose arms)
    let ref = wq(tgt);
    const sChild = childName ? S.get(childName) : undefined;
    const tChild = childName ? tgtOf.get(childName) : undefined;
    if (sChild && tChild) {
      const dS = wp(sChild).sub(wp(src));
      const dT = wp(tChild).sub(wp(tgt));
      if (dS.lengthSq() > 1e-8 && dT.lengthSq() > 1e-8) {
        const q = new THREE.Quaternion().setFromUnitVectors(dT.normalize(), dS.normalize());
        ref = q.multiply(ref);
      }
    }
    const b: Bone = {
      src, tgt, name: tgt.name, s0inv: wq(src).invert(), ref,
      parent: null, parentRest: tgt.parent ? wq(tgt.parent) : new THREE.Quaternion(),
    };
    bones.push(b); bySrc.set(srcName, b);
  }
  const byTgt = new Map(bones.map((b) => [b.tgt, b]));
  for (const b of bones) {
    let p = b.tgt.parent;
    while (p && !byTgt.has(p)) p = p.parent;
    b.parent = p ? byTgt.get(p) ?? null : null;
    // an unmapped link in the chain (none today) would need its rest
    // rotation folded in; the parent's own rest covers the direct case
    if (b.parent && b.tgt.parent !== b.parent.tgt) b.parent = null;
  }
  const pelvis = bySrc.get("pelvis");
  const srcPelvisRest = pelvis ? wp(pelvis.src) : new THREE.Vector3();
  const tgtPelvisRest = pelvis ? wp(pelvis.tgt) : new THREE.Vector3();
  const posScale = srcPelvisRest.y > 0.1 ? tgtPelvisRest.y / srcPelvisRest.y : 1;
  const pelvisParentInv = pelvis?.tgt.parent
    ? new THREE.Matrix4().copy(pelvis.tgt.parent.matrixWorld).invert() : new THREE.Matrix4();

  const mixer = new THREE.AnimationMixer(srcScene);
  const out: THREE.AnimationClip[] = [];
  for (const clip of clips) {
    // sample at the busiest track's own keys
    let times: number[] = [0];
    for (const t of clip.tracks) if (t.times.length > times.length) times = Array.from(t.times);
    const animated = new Set(clip.tracks.map((t) => t.name.split(".")[0]));
    const use = bones.filter((b) => animated.has(b.src.name) || b === pelvis);
    // a bone whose parent isn't in the clip still needs the parent's
    // (rest) world rotation; use[] keeps parents because the library
    // animates the whole chain or none of it
    const data = new Map<Bone, number[]>(use.map((b) => [b, []]));
    const pelvisPos: number[] = [];
    mixer.stopAllAction();
    const action = mixer.clipAction(clip);
    action.play();
    const desired = new Map<Bone, THREE.Quaternion>();
    for (const t of times) {
      mixer.setTime(t);
      srcScene.updateMatrixWorld(true);
      for (const b of bones) {
        desired.set(b, wq(b.src).multiply(b.s0inv).multiply(b.ref));
      }
      for (const b of use) {
        const parentW = b.parent ? desired.get(b.parent) as THREE.Quaternion : b.parentRest;
        const local = parentW.clone().invert().multiply(desired.get(b) as THREE.Quaternion);
        (data.get(b) as number[]).push(local.x, local.y, local.z, local.w);
      }
      if (pelvis) {
        const p = wp(pelvis.src).sub(srcPelvisRest).multiplyScalar(posScale).add(tgtPelvisRest);
        p.applyMatrix4(pelvisParentInv);
        pelvisPos.push(p.x, p.y, p.z);
      }
    }
    const tracks: THREE.KeyframeTrack[] = [];
    for (const b of use)
      tracks.push(new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, data.get(b) as number[]));
    if (pelvis) tracks.push(new THREE.VectorKeyframeTrack(`${pelvis.name}.position`, times, pelvisPos));
    out.push(new THREE.AnimationClip(clip.name, clip.duration, tracks));
  }
  mixer.stopAllAction();
  return out;
}
