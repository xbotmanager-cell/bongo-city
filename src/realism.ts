// BONGO CITY 1.1 — UHALISIA (the Realism Update), the asset workshop.
// Everything here is original and procedural: faces painted stroke by
// stroke onto canvas, hands with real fingers merged into one cheap
// mesh, hair you can recognise a person by, clothes with seams and
// wrinkles, brick and plaster and cracked tarmac, and the particle
// pools the fire, water and dust run on. Nothing is downloaded, so the
// standalone Android export carries all of it exactly as the browser
// does. Textures and geometries are cached and shared aggressively —
// a Kariakoo crowd reuses a small wardrobe of faces and shirts rather
// than painting a new canvas per pedestrian, which is what keeps Low
// playable on an Infinix-class phone.
import * as THREE from "three";

export function mulberryR(seed: number) {
  let a = seed | 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export type RngR = () => number;
const clampR = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

let texScaleR = 1, texAnisoR = 4;
/** Low paints every procedural texture smaller. Faces keep a floor so a
 *  close-up still has eyes; brick and tarmac don't need the pixels. */
export function setTextureBudget11(scale: number, aniso: number) { texScaleR = scale; texAnisoR = aniso; }
export function canvasTexR(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement("canvas");
  cv.width = Math.max(16, Math.round(w * texScaleR)); cv.height = Math.max(16, Math.round(h * texScaleR));
  const c = cv.getContext("2d");
  if (c) { c.scale(cv.width / w, cv.height / h); draw(c, w, h); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = texAnisoR;
  return t;
}
const texCache = new Map<string, THREE.Texture>();
export function cachedTexR(key: string, make: () => THREE.Texture): THREE.Texture {
  const hit = texCache.get(key); if (hit) return hit;
  const t = make(); texCache.set(key, t); return t;
}

/** #rrggbb from a hex number, optionally lightened (k>1) or darkened. */
export function shade(hex: number, k = 1, alpha = 1): string {
  const r = clampR(Math.round(((hex >> 16) & 255) * k), 0, 255);
  const g = clampR(Math.round(((hex >> 8) & 255) * k), 0, 255);
  const b = clampR(Math.round((hex & 255) * k), 0, 255);
  return alpha >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`;
}
function speckleR(c: CanvasRenderingContext2D, w: number, h: number, n: number, r: RngR, alpha = 0.08, size = 2) {
  for (let i = 0; i < n; i++) {
    const g = Math.floor(r() * 255);
    c.fillStyle = `rgba(${g},${g},${g},${alpha})`;
    c.fillRect(r() * w, r() * h, size, size);
  }
}

// =====================================================================
// Geometry merging — fingers, braids, seats and street clutter become
// one mesh each instead of twenty draw calls.
// =====================================================================
export interface GeoPart {
  geo: THREE.BufferGeometry;
  x?: number; y?: number; z?: number;
  rx?: number; ry?: number; rz?: number;
  sx?: number; sy?: number; sz?: number;
}
export function mergeGeos(parts: GeoPart[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  let base = 0;
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  for (const p of parts) {
    const g = p.geo;
    m.compose(
      new THREE.Vector3(p.x ?? 0, p.y ?? 0, p.z ?? 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0)),
      new THREE.Vector3(p.sx ?? 1, p.sy ?? 1, p.sz ?? 1));
    nm.getNormalMatrix(m);
    const pa = g.attributes.position as THREE.BufferAttribute;
    const na = g.attributes.normal as THREE.BufferAttribute | undefined;
    const ua = g.attributes.uv as THREE.BufferAttribute | undefined;
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); }
      else nor.push(0, 1, 0);
      uv.push(ua ? ua.getX(i) : 0, ua ? ua.getY(i) : 0);
    }
    const ia = g.index;
    if (ia) for (let i = 0; i < ia.count; i++) idx.push(base + ia.getX(i));
    else for (let i = 0; i < pa.count; i++) idx.push(base + i);
    base += pa.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}

// =====================================================================
// PEOPLE — faces
// The face is painted on a transparent canvas and wrapped over the
// front of the head sphere as a curved patch, so the skin tone, the
// lighting and the shadows all stay real while the features get the
// resolution a sphere UV could never give them. The patch spans
// theta 0.62..2.17 (forehead to chin) and about 82 degrees across;
// the painter works in those angles, which keeps eyes, nose and mouth
// in true anatomical places whatever size the canvas is.
// =====================================================================
export type BeardStyle = "none" | "stubble" | "goatee" | "full" | "moustache" | "grey";
export interface FaceOpts {
  female?: boolean;
  age?: number;              // 0 young … 1 elder
  beard?: BeardStyle;
  makeup?: number;           // 0 bare … 1 Bar ya Pwani on a Friday
  lip?: number;              // lipstick hex, 0 = natural
  smile?: number;            // -1 stern … 1 grinning
  scar?: boolean;
  mole?: boolean;
  goldTooth?: boolean;
  browK?: number;            // brow weight multiplier
  eyeGap?: number;
  noseK?: number;
  lipK?: number;
  seed?: number;
  size?: number;
}

export function paintFace(c: CanvasRenderingContext2D, W: number, H: number, o: FaceOpts) {
  const r = mulberryR((o.seed ?? 7) * 2654435761);
  const female = !!o.female;
  const age = o.age ?? 0.25;
  const makeup = female ? (o.makeup ?? 0.35) : 0;
  const smile = o.smile ?? 0.15;
  // angle -> pixel helpers
  const Y = (th: number) => ((th - 0.62) / 1.55) * H;
  const X = (ph: number) => (0.5 + ph / 1.44) * W;   // ph 0 = centre of face
  const S = W / 256;                                  // stroke scale
  const dark = (a: number) => `rgba(28,14,8,${a})`;
  const lite = (a: number) => `rgba(255,224,190,${a})`;
  const soft = (x: number, y: number, rx: number, ry: number, col: string) => {
    const g = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    c.save(); c.translate(x, y); c.scale(1, ry / Math.max(rx, ry) || 1); c.translate(-x, -y);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, Math.max(rx, ry), 0, 7); c.fill(); c.restore();
  };

  // ---- bone structure: the shading that makes a sphere read as a head
  soft(X(0), Y(1.02), 62 * S, 34 * S, lite(0.20));                 // forehead light
  for (const s of [-1, 1]) {
    soft(X(s * 0.62), Y(1.28), 30 * S, 44 * S, dark(0.20));       // temples fall away
    soft(X(s * 0.40), Y(1.66), 30 * S, 20 * S, lite(0.16));       // cheekbones
    soft(X(s * 0.55), Y(1.84), 26 * S, 30 * S, dark(0.16));       // under the cheek
    soft(X(s * 0.46), Y(2.02), 24 * S, 26 * S, dark(female ? 0.10 : 0.20)); // jaw
    soft(X(s * 0.36), Y(1.44), 26 * S, 12 * S, dark(0.14));       // eye sockets
  }
  soft(X(0), Y(2.08), 26 * S, 16 * S, lite(0.10));                // chin
  if (makeup > 0.15) for (const s of [-1, 1])                     // blush, warmed not pinked
    soft(X(s * 0.42), Y(1.74), 26 * S, 16 * S, `rgba(176,84,62,${0.30 * makeup})`);
  // pores and skin grain — subtle, but it kills the plastic look
  for (let i = 0; i < 500; i++) {
    c.fillStyle = r() < 0.5 ? dark(0.05) : lite(0.05);
    c.fillRect(r() * W, H * 0.18 + r() * H * 0.82, 1.4 * S, 1.4 * S);
  }

  const eyeY = Y(1.50), gap = 0.355 * (o.eyeGap ?? 1);
  // ---- brows
  for (const s of [-1, 1]) {
    const cx = X(s * gap), by = Y(1.345) + (smile < -0.3 ? 4 * S : 0);
    const bw = 30 * S * (female ? 0.94 : 1.05), thick = (female ? 6.2 : 9) * S * (o.browK ?? 1) * (1 - age * 0.25);
    const arch = female ? 9 * S : 4.5 * S;
    c.strokeStyle = o.beard === "grey" || age > 0.75 ? "rgba(96,90,84,0.92)" : "rgba(18,11,7,0.95)";
    c.lineCap = "round";
    for (let k = 0; k < 26; k++) {          // hair by hair, tapered at both ends
      const t = k / 25, px = cx + (t - 0.5) * 2 * bw * (s > 0 ? 1 : 1);
      const inner = s > 0 ? 1 - t : t;      // 1 at the nose
      const py = by - Math.sin(t * Math.PI) * arch + (smile < -0.3 ? inner * 7 * S : 0) + (1 - inner) * 3 * S;
      c.lineWidth = Math.max(0.7, thick * Math.sin(0.15 + t * 0.85 * Math.PI) * 0.34);
      c.beginPath(); c.moveTo(px, py + thick * 0.4);
      c.lineTo(px + s * 3.5 * S, py - thick * 0.35); c.stroke();
    }
    if (makeup > 0.3) {                      // eyeshadow wash
      soft(cx, Y(1.43), 30 * S, 13 * S, `rgba(96,58,86,${0.34 * makeup})`);
      soft(cx, Y(1.40), 22 * S, 8 * S, `rgba(214,170,110,${0.22 * makeup})`);
    }
  }

  // ---- eyes: almond whites, real irises, lids, lashes, catchlights
  const irisCols = ["#2a1608", "#3a2010", "#1d1007", "#462a14"];
  const iris = irisCols[Math.floor(r() * irisCols.length)] as string;
  for (const s of [-1, 1]) {
    const cx = X(s * gap), ew = 23 * S, eh = (female ? 11.5 : 10.4) * S * (1 - age * 0.12);
    // sclera, never pure white
    c.beginPath();
    c.moveTo(cx - ew, eyeY);
    c.quadraticCurveTo(cx - ew * 0.3, eyeY - eh * 1.25, cx + ew * 0.25, eyeY - eh * 1.05);
    c.quadraticCurveTo(cx + ew * 0.75, eyeY - eh * 0.8, cx + ew, eyeY + eh * 0.1);
    c.quadraticCurveTo(cx + ew * 0.3, eyeY + eh * 0.95, cx - ew * 0.35, eyeY + eh * 0.9);
    c.quadraticCurveTo(cx - ew * 0.8, eyeY + eh * 0.7, cx - ew, eyeY);
    c.closePath();
    const g = c.createLinearGradient(cx, eyeY - eh, cx, eyeY + eh);
    g.addColorStop(0, "#e2d8c6"); g.addColorStop(0.45, "#fdf6e8"); g.addColorStop(1, "#e8dcc6");
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    // the shadow the upper lid throws across the eyeball
    const g2 = c.createLinearGradient(cx, eyeY - eh * 1.2, cx, eyeY + eh * 0.2);
    g2.addColorStop(0, "rgba(40,20,10,0.55)"); g2.addColorStop(1, "rgba(40,20,10,0)");
    c.fillStyle = g2; c.fillRect(cx - ew, eyeY - eh * 1.3, ew * 2, eh * 1.6);
    for (let i = 0; i < 7; i++) {            // fine vessels at the corners
      c.strokeStyle = "rgba(170,80,70,0.35)"; c.lineWidth = 0.8 * S;
      const sx = cx + (i % 2 ? ew : -ew);
      c.beginPath(); c.moveTo(sx, eyeY + (r() - 0.5) * eh);
      c.quadraticCurveTo(cx + (i % 2 ? ew * 0.6 : -ew * 0.6), eyeY + (r() - 0.5) * eh * 1.4, cx + (i % 2 ? ew * 0.42 : -ew * 0.42), eyeY + (r() - 0.5) * eh);
      c.stroke();
    }
    const ir = 10.2 * S;
    const ig = c.createRadialGradient(cx, eyeY, 1, cx, eyeY, ir);
    ig.addColorStop(0, "#120a05"); ig.addColorStop(0.45, iris); ig.addColorStop(0.85, "#5a3a1c"); ig.addColorStop(1, "#140b05");
    c.fillStyle = ig; c.beginPath(); c.arc(cx, eyeY, ir, 0, 7); c.fill();
    c.strokeStyle = "rgba(200,150,90,0.5)"; c.lineWidth = 0.8 * S;   // iris fibres
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + r() * 0.2;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * ir * 0.42, eyeY + Math.sin(a) * ir * 0.42);
      c.lineTo(cx + Math.cos(a) * ir * 0.92, eyeY + Math.sin(a) * ir * 0.92); c.stroke();
    }
    c.fillStyle = "#070403"; c.beginPath(); c.arc(cx, eyeY, 4.1 * S, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.95)";                            // catchlight
    c.beginPath(); c.arc(cx + 3 * S, eyeY - 3.4 * S, 2.1 * S, 0, 7); c.fill();
    c.fillStyle = "rgba(200,225,255,0.5)";
    c.beginPath(); c.arc(cx - 3.6 * S, eyeY + 3.6 * S, 1.2 * S, 0, 7); c.fill();
    c.restore();
    // tear duct
    soft(cx - s * ew * 0.92, eyeY + 2 * S, 4.5 * S, 3.5 * S, "rgba(150,80,70,0.55)");
    // lash line — thick above, a whisper below
    c.strokeStyle = "rgba(14,8,5,0.96)"; c.lineCap = "round";
    c.lineWidth = (female ? 3.4 + makeup * 2.2 : 2.6) * S;
    c.beginPath();
    c.moveTo(cx - ew, eyeY + 1 * S);
    c.quadraticCurveTo(cx - ew * 0.25, eyeY - eh * 1.3, cx + ew * 0.3, eyeY - eh * 1.1);
    c.quadraticCurveTo(cx + ew * 0.8, eyeY - eh * 0.85, cx + ew + (makeup > 0.4 ? s * 0 + 4 * S : 0), eyeY + (makeup > 0.4 ? -3 * S : 1 * S));
    c.stroke();
    c.strokeStyle = "rgba(30,16,9,0.45)"; c.lineWidth = 1.3 * S;
    c.beginPath(); c.moveTo(cx - ew * 0.85, eyeY + eh * 0.55);
    c.quadraticCurveTo(cx, eyeY + eh * 1.05, cx + ew * 0.85, eyeY + eh * 0.5); c.stroke();
    if (female) {                            // lashes, flicked at the outer corner
      c.strokeStyle = "rgba(12,7,4,0.9)"; c.lineWidth = 1.5 * S;
      for (let i = 0; i < 11; i++) {
        const t = i / 10, px = cx - ew + t * ew * 2;
        const py = eyeY - Math.sin(t * Math.PI) * eh * 1.12;
        const len = (3.5 + Math.sin(t * Math.PI) * 4 + makeup * 4) * S;
        c.beginPath(); c.moveTo(px, py);
        c.quadraticCurveTo(px + (t - 0.5) * 5 * S, py - len * 0.7, px + (t - 0.5) * 9 * S, py - len);
        c.stroke();
      }
    }
    // lid crease and the tiredness age brings
    c.strokeStyle = dark(0.34); c.lineWidth = 1.6 * S;
    c.beginPath(); c.moveTo(cx - ew * 0.9, eyeY - eh * 1.35);
    c.quadraticCurveTo(cx, eyeY - eh * 2.0, cx + ew * 0.9, eyeY - eh * 1.3); c.stroke();
    if (age > 0.35) {
      soft(cx, eyeY + eh * 1.7, 20 * S, 7 * S, dark(0.16 * age + 0.06));
      c.strokeStyle = dark(0.30 * age); c.lineWidth = 1.2 * S;
      for (let k = 0; k < 3; k++) {          // crow's feet
        c.beginPath(); c.moveTo(cx + s * ew * 1.05, eyeY + (k - 1) * 3 * S);
        c.lineTo(cx + s * (ew + 11 * S), eyeY + (k - 1) * 7 * S - 2 * S); c.stroke();
      }
    }
  }

  // ---- nose: bridge light, a real tip, nostrils that sit under it
  const nk = o.noseK ?? 1, noseTop = Y(1.46), tipY = Y(1.755);
  const bridge = c.createLinearGradient(X(0) - 10 * S, 0, X(0) + 10 * S, 0);
  bridge.addColorStop(0, "rgba(0,0,0,0)"); bridge.addColorStop(0.5, lite(0.22)); bridge.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = bridge; c.fillRect(X(0) - 10 * S, noseTop, 20 * S, tipY - noseTop);
  for (const s of [-1, 1]) {
    c.strokeStyle = dark(0.20); c.lineWidth = 3.2 * S; c.lineCap = "round";
    c.beginPath(); c.moveTo(X(s * 0.075 * nk), Y(1.50));
    c.quadraticCurveTo(X(s * 0.085 * nk), Y(1.66), X(s * 0.15 * nk), Y(1.76)); c.stroke();
    soft(X(s * 0.155 * nk), Y(1.765), 11 * S, 8 * S, dark(0.18));      // ala shadow
    soft(X(s * 0.13 * nk), Y(1.74), 8 * S, 6 * S, lite(0.14));         // ala light
    // nostril
    c.save(); c.translate(X(s * 0.088 * nk), Y(1.798)); c.rotate(s * 0.5);
    c.fillStyle = "rgba(22,10,6,0.92)";
    c.beginPath(); c.ellipse(0, 0, 7.6 * S * nk, 4.4 * S, 0, 0, 7); c.fill();
    c.fillStyle = "rgba(10,5,3,0.95)";
    c.beginPath(); c.ellipse(0, 0.6 * S, 4.6 * S * nk, 2.6 * S, 0, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = dark(0.34); c.lineWidth = 2 * S;                   // nostril rim
    c.beginPath(); c.arc(X(s * 0.10 * nk), Y(1.785), 10 * S * nk, s > 0 ? -0.4 : Math.PI - 1.4, s > 0 ? 1.8 : Math.PI + 0.4); c.stroke();
  }
  soft(X(0), tipY, 15 * S * nk, 10 * S, lite(0.24));                   // tip highlight
  soft(X(0), Y(1.82), 17 * S * nk, 6 * S, dark(0.22));                 // under-nose shadow
  // nasolabial folds deepen with age and with a grin
  for (const s of [-1, 1]) {
    c.strokeStyle = dark(0.10 + age * 0.22 + Math.max(0, smile) * 0.12); c.lineWidth = 2.4 * S;
    c.beginPath(); c.moveTo(X(s * 0.17), Y(1.79));
    c.quadraticCurveTo(X(s * 0.26), Y(1.88), X(s * 0.235), Y(1.97)); c.stroke();
  }
  if (age > 0.45) {                          // forehead lines
    c.strokeStyle = dark(0.16 * age + 0.05); c.lineWidth = 1.8 * S;
    for (let k = 0; k < 3; k++) {
      c.beginPath(); c.moveTo(X(-0.34 + k * 0.05), Y(1.13 + k * 0.07));
      c.quadraticCurveTo(X(0), Y(1.10 + k * 0.07), X(0.34 - k * 0.05), Y(1.13 + k * 0.07)); c.stroke();
    }
  }

  // ---- beard, painted as thousands of hairs so the barber's choices
  //      and the cast's silhouettes survive a close-up
  const beard = o.beard ?? "none";
  const beardCol = beard === "grey" ? [150, 144, 136] : [22, 14, 9];
  const hairStroke = (x: number, y: number, len: number, a: number, alpha: number, greyMix = 0) => {
    const g = greyMix && r() < greyMix;
    c.strokeStyle = g ? `rgba(168,160,150,${alpha})` : `rgba(${beardCol[0]},${beardCol[1]},${beardCol[2]},${alpha})`;
    c.lineWidth = 1.5 * S;
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.sin(a) * len * 0.5, y + Math.cos(a) * len * 0.6, x + Math.sin(a) * len, y + Math.cos(a) * len);
    c.stroke();
  };
  const mouthY = Y(1.905);
  if (beard !== "none") {
    const greyMix = beard === "grey" ? 0.75 : age > 0.6 ? 0.3 : 0.04;
    const inBeard = (ph: number, th: number): number => {
      const ax = Math.abs(ph);
      if (beard === "moustache") return th > 1.825 && th < 1.895 && ax < 0.20 - Math.abs(th - 1.86) * 0.6 ? 1 : 0;
      if (beard === "goatee") {
        const mo = th > 1.825 && th < 1.895 && ax < 0.19 ? 1 : 0;
        const chin = th > 1.93 && ax < 0.17 - (th - 1.93) * 0.25 ? 1 : 0;
        const link = ax > 0.13 && ax < 0.19 && th > 1.86 && th < 1.97 ? 0.8 : 0;
        return Math.max(mo, chin, link);
      }
      // full / stubble / grey: cheek line sweeping down to a heavy jaw,
      // the mouth kept clear the way a barber keeps it clear
      const cheek = 1.96 - ax * 0.36;                       // top edge
      if (th < cheek) return 0;
      if (ax > 0.72 - (th - 1.8) * 0.35) return 0;
      const mouthHole = Math.pow(ph / 0.21, 2) + Math.pow((th - 1.915) / 0.075, 2);
      if (mouthHole < 1) return 0;
      if (th < 1.86 && ax < 0.16) return th > 1.83 ? 1 : 0; // moustache shelf
      return clampR((th - cheek) * 6, 0.25, 1);
    };
    const density = beard === "stubble" ? 1300 : 2700;
    for (let i = 0; i < density; i++) {
      const ph = (r() - 0.5) * 1.5, th = 1.55 + r() * 0.62;
      const k = inBeard(ph, th);
      if (!k || r() > k) continue;
      const len = (beard === "stubble" ? 3.2 : 6 + r() * 7 + Math.max(0, th - 1.95) * 22) * S;
      hairStroke(X(ph), Y(th), len, ph * 0.55 + (r() - 0.5) * 0.5, beard === "stubble" ? 0.45 : 0.7, greyMix);
    }
    if (beard !== "stubble" && beard !== "moustache")
      soft(X(0), Y(2.10), 52 * S, 22 * S, `rgba(${beardCol[0]},${beardCol[1]},${beardCol[2]},0.35)`);
  }

  // ---- mouth: two lips, not a line
  const lipK = (o.lipK ?? 1) * (female ? 1.12 : 1);
  const mw = (0.185 + Math.max(0, smile) * 0.035) * lipK;   // half-width in radians
  const lipHex = o.lip && makeup > 0.1 ? o.lip : 0;
  const lipBase = lipHex ? shade(lipHex, 0.92) : "rgb(122,66,56)";
  const lipDark = lipHex ? shade(lipHex, 0.62) : "rgb(92,46,40)";
  const lipLite = lipHex ? shade(lipHex, 1.35) : "rgb(166,104,88)";
  const cornerY = mouthY - smile * 7 * S;
  soft(X(0), mouthY + 13 * S, 30 * S, 8 * S, dark(0.14));             // under-lip shadow
  // philtrum
  for (const s of [-1, 1]) {
    c.strokeStyle = dark(0.16); c.lineWidth = 2 * S;
    c.beginPath(); c.moveTo(X(s * 0.035), Y(1.835)); c.lineTo(X(s * 0.045), mouthY - 8 * S); c.stroke();
  }
  const grin = smile > 0.55;
  if (grin) {                                // an open grin with real teeth
    c.beginPath();
    c.moveTo(X(-mw), cornerY);
    c.quadraticCurveTo(X(0), mouthY - 6 * S, X(mw), cornerY);
    c.quadraticCurveTo(X(mw * 0.6), mouthY + 17 * S * lipK, X(0), mouthY + 18 * S * lipK);
    c.quadraticCurveTo(X(-mw * 0.6), mouthY + 17 * S * lipK, X(-mw), cornerY);
    c.closePath();
    c.fillStyle = "rgb(74,30,28)"; c.fill();
    c.save(); c.clip();
    const tw = (X(mw) - X(-mw)) / 8;
    for (let i = 0; i < 8; i++) {
      const tx = X(-mw) + i * tw;
      const th2 = (13 - Math.abs(i - 3.5) * 1.6) * S;
      c.fillStyle = o.goldTooth && i === 5 ? "#e8c25e" : i % 2 ? "#efe6d2" : "#f7f0de";
      c.beginPath(); c.roundRect(tx + 1 * S, mouthY - 5 * S, tw - 2 * S, th2, 3 * S); c.fill();
    }
    c.fillStyle = "rgba(120,60,55,0.8)";    // tongue in the shade
    c.beginPath(); c.ellipse(X(0), mouthY + 19 * S, 26 * S, 8 * S, 0, 0, 7); c.fill();
    c.restore();
  }
  // upper lip with its cupid's bow
  c.beginPath();
  c.moveTo(X(-mw), cornerY + 2 * S);
  c.quadraticCurveTo(X(-mw * 0.55), mouthY - 10 * S * lipK, X(-0.05), mouthY - 7.5 * S * lipK);
  c.quadraticCurveTo(X(0), mouthY - 4 * S, X(0.05), mouthY - 7.5 * S * lipK);
  c.quadraticCurveTo(X(mw * 0.55), mouthY - 10 * S * lipK, X(mw), cornerY + 2 * S);
  c.quadraticCurveTo(X(mw * 0.4), mouthY + (grin ? -2 : 2.5) * S, X(0), mouthY + (grin ? -3 : 3.5) * S);
  c.quadraticCurveTo(X(-mw * 0.4), mouthY + (grin ? -2 : 2.5) * S, X(-mw), cornerY + 2 * S);
  c.closePath(); c.fillStyle = lipDark; c.fill();
  // lower lip, fuller, catching the light
  const lowTop = grin ? mouthY + 15 * S * lipK : mouthY + 3 * S;
  c.beginPath();
  c.moveTo(X(-mw * 0.96), cornerY + (grin ? 10 * S : 3 * S));
  c.quadraticCurveTo(X(-mw * 0.4), lowTop - 2 * S, X(0), lowTop);
  c.quadraticCurveTo(X(mw * 0.4), lowTop - 2 * S, X(mw * 0.96), cornerY + (grin ? 10 * S : 3 * S));
  c.quadraticCurveTo(X(mw * 0.55), lowTop + 13 * S * lipK, X(0), lowTop + 14.5 * S * lipK);
  c.quadraticCurveTo(X(-mw * 0.55), lowTop + 13 * S * lipK, X(-mw * 0.96), cornerY + (grin ? 10 * S : 3 * S));
  c.closePath();
  const lg = c.createLinearGradient(0, lowTop, 0, lowTop + 15 * S);
  lg.addColorStop(0, lipBase); lg.addColorStop(0.55, lipLite); lg.addColorStop(1, lipBase);
  c.fillStyle = lg; c.fill();
  soft(X(0), lowTop + 7 * S, 17 * S, 4.5 * S, `rgba(255,226,210,${0.35 + makeup * 0.4})`); // gloss
  if (!grin) {                               // the mouth line itself
    c.strokeStyle = "rgba(46,20,16,0.9)"; c.lineWidth = 2.6 * S; c.lineCap = "round";
    c.beginPath(); c.moveTo(X(-mw), cornerY + 2 * S);
    c.quadraticCurveTo(X(-mw * 0.4), mouthY + 4.5 * S, X(0), mouthY + 4 * S);
    c.quadraticCurveTo(X(mw * 0.4), mouthY + 4.5 * S, X(mw), cornerY + 2 * S); c.stroke();
  }
  for (const s of [-1, 1]) soft(X(s * mw), cornerY + 3 * S, 5 * S, 5 * S, dark(0.3));

  if (o.mole) {
    c.fillStyle = "rgba(30,17,10,0.9)";
    c.beginPath(); c.arc(X(0.27), Y(1.86), 2.6 * S, 0, 7); c.fill();
  }
  if (o.scar) {                              // Kifaru's, earned and not discussed
    c.strokeStyle = "rgba(196,150,128,0.85)"; c.lineWidth = 3.4 * S; c.lineCap = "round";
    c.beginPath(); c.moveTo(X(-0.52), Y(1.40));
    c.quadraticCurveTo(X(-0.46), Y(1.58), X(-0.50), Y(1.78)); c.stroke();
    c.strokeStyle = "rgba(120,78,64,0.8)"; c.lineWidth = 1.6 * S;
    c.beginPath(); c.moveTo(X(-0.52), Y(1.40));
    c.quadraticCurveTo(X(-0.46), Y(1.58), X(-0.50), Y(1.78)); c.stroke();
    for (let k = 0; k < 5; k++) {
      const t = k / 4, px = X(-0.52 + Math.sin(t * Math.PI) * 0.06), py = Y(1.44 + t * 0.3);
      c.beginPath(); c.moveTo(px - 5 * S, py); c.lineTo(px + 5 * S, py + 2 * S); c.stroke();
    }
  }
}

/** The named cast get portraits, not dice rolls. Baraka's beard follows
 *  the barber, so his three versions are painted on demand. */
export const CAST_FACES: Record<string, FaceOpts> = {
  baraka: { seed: 11, age: 0.18, beard: "full", smile: 0.12, browK: 1.1, noseK: 1.05, size: 384 },
  deo: { seed: 23, age: 0.2, beard: "goatee", smile: 0.85, browK: 0.95, size: 384 },
  neema: { seed: 31, female: true, age: 0.16, makeup: 0.72, lip: 0xa8234e, smile: 0.42, mole: true, lipK: 1.08, size: 384 },
  mama: { seed: 41, female: true, age: 0.82, makeup: 0.08, smile: 0.5, lipK: 0.94, size: 384 },
  kifaru: { seed: 53, age: 0.55, beard: "full", smile: -0.75, scar: true, browK: 1.35, noseK: 1.18, lipK: 1.05, size: 384 },
  tembo: { seed: 59, age: 0.4, beard: "stubble", smile: -0.45, browK: 1.25, noseK: 1.15, size: 384 },
  salu: { seed: 67, age: 0.34, beard: "moustache", smile: 0.9, goldTooth: true, browK: 0.9, size: 384 },
  lema: { seed: 71, female: true, age: 0.42, makeup: 0.22, smile: -0.35, browK: 1.12, lip: 0x7a3a34, size: 384 },
  zawadi: { seed: 73, female: true, age: 0.2, makeup: 0.55, lip: 0xc2202e, smile: 0.7, size: 320 },
  amina: { seed: 79, female: true, age: 0.22, makeup: 0.4, lip: 0xb85a52, smile: 0.3, size: 320 },
  raha: { seed: 83, female: true, age: 0.18, makeup: 0.95, lip: 0xd81b60, smile: 0.8, lipK: 1.12, size: 320 },
  pili: { seed: 89, female: true, age: 0.38, makeup: 0.18, smile: -0.1, browK: 1.05, size: 320 },
  richi: { seed: 97, age: 0.3, beard: "goatee", smile: 0.45, goldTooth: true, size: 320 },
  komba: { seed: 101, age: 0.9, beard: "grey", smile: -0.05, size: 320 },
  kweka: { seed: 103, age: 0.48, beard: "moustache", smile: 0.35, lipK: 1.05, size: 320 },
  juma: { seed: 107, age: 0.88, beard: "grey", smile: 0.4, size: 320 },
  zuhura: { seed: 109, female: true, age: 0.3, makeup: 0.3, smile: 0.25, browK: 1.05, size: 320 },
  sifa: { seed: 113, female: true, age: 0.26, makeup: 0.15, smile: 0.35, size: 320 },
  mrema: { seed: 127, female: true, age: 0.8, makeup: 0.12, smile: 0.55, size: 320 },
};
export type Mood11 = "rest" | "smile" | "grin" | "stern" | "sad" | "angry";
export function castFaceTex(id: string, beard?: BeardStyle, mood: Mood11 = "rest"): THREE.Texture | null {
  const o = CAST_FACES[id]; if (!o) return null;
  // Cutscene expressions are real repaints of the same portrait — brows,
  // mouth and eyes move together, and the cache means a scene pays for
  // each mood once, then swaps textures for free.
  const moods: Record<Mood11, Partial<FaceOpts>> = {
    rest: {},
    smile: { smile: 0.55 },
    grin: { smile: 1 },
    stern: { smile: -0.55, browK: (o.browK ?? 1) * 1.2 },
    sad: { smile: -0.35, browK: (o.browK ?? 1) * 0.85 },
    angry: { smile: -1, browK: (o.browK ?? 1) * 1.45 },
  };
  const opts = { ...o, ...moods[mood], ...(beard ? { beard } : {}) };
  return cachedTexR(`face-cast-${id}-${opts.beard ?? "none"}-${mood}`, () =>
    canvasTexR(opts.size ?? 320, opts.size ?? 320, (c, w, h) => paintFace(c, w, h, opts)));
}
/** A street face from the shared pool: 14 women, 14 men, elders and
 *  beards and Friday makeup mixed in. The pool is the performance
 *  trick — the crowd looks varied because skin, hair, clothes and
 *  build vary around these, and the GPU holds 28 small canvases. */
export function streetFaceTex(female: boolean, seed: number, elder = false): THREE.Texture {
  const idx = Math.abs(Math.floor(seed)) % 14;
  const key = `face-${female ? "f" : "m"}-${elder ? "e" : ""}${idx}`;
  return cachedTexR(key, () => {
    const r = mulberryR(idx * 7919 + (female ? 13 : 7) + (elder ? 101 : 0));
    const age = elder ? 0.78 + r() * 0.22 : idx % 7 === 6 ? 0.62 + r() * 0.3 : 0.08 + r() * 0.42;
    const beards: BeardStyle[] = age > 0.7 ? ["grey", "full", "none"] : ["none", "stubble", "goatee", "full", "moustache", "none", "stubble"];
    const lips = [0, 0, 0xa8234e, 0xb85a52, 0x8a2a3a, 0xc96a4a, 0];
    const o: FaceOpts = {
      female, age, seed: idx * 31 + (female ? 500 : 0) + (elder ? 900 : 0),
      beard: female ? "none" : beards[Math.floor(r() * beards.length)],
      makeup: female ? (age > 0.7 ? 0.06 : 0.12 + r() * 0.75) : 0,
      lip: female ? lips[Math.floor(r() * lips.length)] : 0,
      smile: -0.25 + r() * 0.95,
      browK: 0.85 + r() * 0.4, eyeGap: 0.94 + r() * 0.12,
      noseK: 0.88 + r() * 0.3, lipK: 0.88 + r() * 0.3,
      mole: r() < 0.18,
    };
    return canvasTexR(256, 256, (c, w, h) => paintFace(c, w, h, o));
  });
}
const facePatchGeo = new THREE.SphereGeometry(1, 20, 14, Math.PI / 2 - 0.72, 1.44, 0.62, 1.55);
/** The curved portrait, sized to sit a hair above the head sphere. */
export function facePatch(tex: THREE.Texture, r = 0.152): THREE.Mesh {
  const m = new THREE.Mesh(facePatchGeo, new THREE.MeshStandardMaterial({
    map: tex, transparent: true, roughness: 0.58, metalness: 0,
    polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false,
    envMapIntensity: 0.35,
  }));
  m.scale.set(r * 1.012 * 0.92, r * 1.012 * 1.08, r * 1.012 * 0.98);
  m.position.y = 0.2;
  m.renderOrder = 2;
  return m;
}
const skinCache = new Map<number, THREE.MeshStandardMaterial>();
export function skinMaterial(hex: number): THREE.MeshStandardMaterial {
  let m = skinCache.get(hex);
  if (!m) {
    // skin is not matte: a little sheen on the forehead and shoulders
    // is most of what separates a person from a mannequin in sunlight
    m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.58, metalness: 0, envMapIntensity: 0.4 });
    skinCache.set(hex, m);
  }
  return m;
}
const earGeo = mergeGeos([-1, 1].map((s) => ({
  geo: new THREE.SphereGeometry(0.034, 8, 7), x: s * 0.138, y: 0.195, z: -0.005,
  sx: 0.42, sy: 1, sz: 0.72, rz: s * 0.12,
})));
export function earsMesh(skin: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(earGeo, skin); m.castShadow = false; return m;
}

// =====================================================================
// PEOPLE — hands with fingers
// One merged geometry per hand: palm, knuckles, four fingers in two
// joints each with a relaxed curl, an opposed thumb, and nails. The
// geometry is shared by every person in the country; only the skin
// material changes.
// =====================================================================
function buildHandGeo(side: number): { hand: THREE.BufferGeometry; nails: THREE.BufferGeometry } {
  const parts: GeoPart[] = [], nails: GeoPart[] = [];
  // palm and the mound of the thumb
  parts.push({ geo: new THREE.SphereGeometry(0.05, 10, 8), x: 0, y: -0.045, z: 0, sx: 0.82, sy: 1.05, sz: 0.34 });
  parts.push({ geo: new THREE.SphereGeometry(0.032, 8, 7), x: -side * 0.026, y: -0.045, z: 0.008, sx: 0.8, sy: 1.2, sz: 0.55, rz: side * 0.4 });
  const fingers: [number, number, number][] = [   // x offset, length, curl
    [-0.030, 0.072, 0.30], [-0.010, 0.082, 0.38], [0.011, 0.078, 0.46], [0.031, 0.062, 0.58],
  ];
  for (const [fx0, flen, curl] of fingers) {
    const fx = side > 0 ? fx0 : -fx0;
    const knuckleY = -0.092 + Math.abs(fx0) * 0.18;
    parts.push({ geo: new THREE.SphereGeometry(0.0115, 7, 6), x: fx, y: knuckleY, z: -0.002, sz: 0.8 });
    let x = fx, y = knuckleY, z = 0, ang = curl * 0.45;
    const segs: [number, number][] = [[flen * 0.46, 0.0098], [flen * 0.32, 0.0088], [flen * 0.24, 0.0078]];
    segs.forEach(([len, rad], si) => {
      const dy = -Math.cos(ang), dz = Math.sin(ang);
      const cx = x + (fx * 0.12) * si * 0.3, cy = y + dy * len * 0.5, cz = z + dz * len * 0.5;
      parts.push({
        geo: new THREE.CapsuleGeometry(rad, Math.max(0.006, len - rad * 1.2), 3, 7),
        x: cx, y: cy, z: cz, rx: -ang, rz: -fx * 1.1,
      });
      x = cx + (fx * 0.12) * 0.3; y += dy * len; z += dz * len;
      ang += curl * (si === 0 ? 0.75 : 0.6);
      if (si === 2) nails.push({
        geo: new THREE.SphereGeometry(0.0082, 7, 5),
        x, y: y + 0.004, z: z - 0.006, sx: 0.85, sy: 1.15, sz: 0.35, rx: -ang + 0.4,
      });
    });
  }
  // thumb: opposed, thicker, angled across the palm
  {
    let x = -side * 0.038, y = -0.055, z = 0.010;
    const dir: [number, number, number][] = [
      [-side * 0.55, -0.78, 0.30], [-side * 0.28, -0.92, 0.42],
    ];
    const lens = [0.042, 0.036];
    dir.forEach((d, i) => {
      const len = lens[i] as number, m = Math.hypot(d[0], d[1], d[2]);
      const ux = d[0] / m, uy = d[1] / m, uz = d[2] / m;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, uy, uz));
      const e = new THREE.Euler().setFromQuaternion(q);
      parts.push({
        geo: new THREE.CapsuleGeometry(i ? 0.0095 : 0.0115, len - 0.012, 3, 7),
        x: x + ux * len * 0.5, y: y + uy * len * 0.5, z: z + uz * len * 0.5,
        rx: e.x, ry: e.y, rz: e.z,
      });
      x += ux * len; y += uy * len; z += uz * len;
      if (i === 1) nails.push({ geo: new THREE.SphereGeometry(0.009, 7, 5), x, y: y + 0.003, z: z - 0.007, sx: 0.9, sy: 1.1, sz: 0.35, rx: -0.6 });
    });
  }
  return { hand: mergeGeos(parts), nails: mergeGeos(nails) };
}
const handGeos = { "-1": buildHandGeo(-1), "1": buildHandGeo(1) } as Record<string, { hand: THREE.BufferGeometry; nails: THREE.BufferGeometry }>;
const nailMat = new THREE.MeshStandardMaterial({ color: 0xc9a08a, roughness: 0.32, envMapIntensity: 0.6 });
const nailPolish = [0xc2202e, 0xd81b60, 0xe8b13a, 0x7a1f3a].map((h) =>
  new THREE.MeshStandardMaterial({ color: h, roughness: 0.18, envMapIntensity: 0.9 }));
export function handGroup(skin: THREE.Material, side: number, polished = -1): THREE.Group {
  const g = new THREE.Group();
  const geos = handGeos[String(side)] as { hand: THREE.BufferGeometry; nails: THREE.BufferGeometry };
  const hand = new THREE.Mesh(geos.hand, skin); hand.castShadow = true; g.add(hand);
  const nails = new THREE.Mesh(geos.nails, polished >= 0 ? (nailPolish[polished % nailPolish.length] as THREE.Material) : nailMat);
  g.add(nails);
  return g;
}

// =====================================================================
// PEOPLE — hair you can recognise someone by
// Every style is one merged mesh with a strand texture. Caps tilt back
// so the hairline sits on the forehead where it belongs — the 1.0
// hair helmet that ate people's eyebrows is gone.
// =====================================================================
export type HairStyle = "crop" | "fade" | "afro" | "cornrows" | "bald" | "braids"
  | "bun" | "ponytail" | "long" | "puff" | "dreads" | "grey" | "waves";
function hairTexR(kind: string): THREE.Texture {
  return cachedTexR(`hair-${kind}`, () => {
    const t = canvasTexR(128, 128, (c, w, h) => {
      const r = mulberryR(kind.length * 331 + 17);
      c.fillStyle = "#4a423c"; c.fillRect(0, 0, w, h);   // mid-tone so dye tints work
      if (kind === "cornrows") {
        for (let x = 0; x < w; x += 16) {
          const g = c.createLinearGradient(x, 0, x + 16, 0);
          g.addColorStop(0, "#171310"); g.addColorStop(0.5, "#6a6058"); g.addColorStop(1, "#171310");
          c.fillStyle = g; c.fillRect(x, 0, 16, h);
          c.strokeStyle = "rgba(10,8,6,0.8)"; c.lineWidth = 2;
          for (let y = 0; y < h; y += 9) {
            c.beginPath(); c.moveTo(x + 2, y); c.quadraticCurveTo(x + 8, y + 6, x + 14, y); c.stroke();
          }
        }
        return;
      }
      const n = kind === "afro" ? 2600 : 1500;
      for (let i = 0; i < n; i++) {
        const x = r() * w, y = r() * h;
        c.strokeStyle = r() < 0.42 ? "rgba(150,138,126,0.55)" : "rgba(16,12,9,0.75)";
        c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(x, y);
        if (kind === "afro") c.arc(x + 3, y, 3 + r() * 3, r() * 3, r() * 3 + 3.4);
        else if (kind === "waves") c.quadraticCurveTo(x + 6, y + 4, x + 13, y + (r() - 0.5) * 6);
        else c.lineTo(x + (r() - 0.5) * 5, y + 6 + r() * 9);
        c.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
    return t;
  });
}
const hairMatCache = new Map<string, THREE.MeshStandardMaterial>();
export function hairMaterial(hex = 0x1a140e, kind = "crop"): THREE.MeshStandardMaterial {
  const key = `${hex}-${kind === "cornrows" ? "cornrows" : kind === "afro" || kind === "puff" ? "afro" : kind === "waves" ? "waves" : "crop"}`;
  let m = hairMatCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: hex, map: hairTexR(key.split("-")[1] as string),
      roughness: 0.82, metalness: 0, envMapIntensity: 0.35,
    });
    hairMatCache.set(key, m);
  }
  return m;
}
/** Head-local hair (head centre y 0.2, facing +z), or null for bald. */
export function hairGroup(style: HairStyle, hex = 0x1a140e, seed = 1): THREE.Group | null {
  if (style === "bald") return null;
  const r = mulberryR(seed * 104729 + 3);
  const mat = hairMaterial(style === "grey" ? 0x8d867c : hex, style);
  const g = new THREE.Group();
  const parts: GeoPart[] = [];
  const cap = (rad: number, theta: number, tilt: number, y = 0.215, z = -0.014, sy = 1.06) => {
    parts.push({
      geo: new THREE.SphereGeometry(rad, 18, 12, 0, Math.PI * 2, 0, theta),
      y, z, rx: tilt, sx: 0.95, sy, sz: 1.0,
    });
  };
  if (style === "crop" || style === "grey" || style === "waves") {
    cap(0.160, Math.PI * 0.57, -0.66);
  } else if (style === "fade") {
    cap(0.163, Math.PI * 0.48, -0.52, 0.232);           // weight on top, skin at the sides
    parts.push({ geo: new THREE.SphereGeometry(0.158, 16, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.2), y: 0.215, z: -0.012, rx: -0.78, sx: 0.95, sy: 1.06 });
  } else if (style === "cornrows") {
    cap(0.161, Math.PI * 0.58, -0.68);
    for (let i = 0; i < 5; i++) {                        // tails at the nape
      const a = Math.PI + (i - 2) * 0.3;
      parts.push({
        geo: new THREE.CapsuleGeometry(0.013, 0.09, 3, 6),
        x: Math.sin(a) * 0.13, y: 0.06, z: Math.cos(a) * 0.13, rx: 0.25, rz: (i - 2) * 0.12,
      });
    }
  } else if (style === "afro" || style === "puff") {
    const big = style === "afro";
    cap(0.160, Math.PI * 0.56, -0.64);
    const n = big ? 15 : 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.5;
      const ring = i % 3 === 0 ? 0.05 : 0.115;
      parts.push({
        geo: new THREE.SphereGeometry((big ? 0.105 : 0.088) + r() * 0.03, 9, 7),
        x: Math.sin(a) * ring, y: (big ? 0.37 : 0.40) + (i % 3 === 0 ? 0.07 : 0) + r() * 0.03,
        z: Math.cos(a) * ring - (big ? 0.02 : 0.05), sy: 0.9,
      });
    }
    if (!big) parts.push({ geo: new THREE.TorusGeometry(0.085, 0.018, 6, 14), y: 0.34, z: -0.04, rx: Math.PI / 2 - 0.3 });
  } else if (style === "braids" || style === "dreads") {
    const thick = style === "dreads";
    cap(0.163, Math.PI * 0.57, -0.66);
    const n = thick ? 17 : 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (Math.cos(a) > 0.62) continue;                  // the face stays clear
      const front = Math.cos(a) > 0;
      const len = (thick ? 0.30 : 0.36) + r() * 0.14 - (front ? 0.08 : 0);
      const x = Math.sin(a) * 0.145, z = Math.cos(a) * 0.145 - 0.012;
      parts.push({
        geo: new THREE.CapsuleGeometry(thick ? 0.024 : 0.0145, len, 3, 6),
        x: x * 1.06, y: 0.24 - len * 0.42, z: z * 1.06,
        rx: Math.cos(a) * 0.20, rz: -Math.sin(a) * 0.20,
      });
    }
  } else if (style === "long") {
    cap(0.165, Math.PI * 0.58, -0.66);
    // a fall of hair with a wavy hem, plus two front strands
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i - 4) * 0.34;
      const len = 0.34 + Math.sin(i * 2.3) * 0.05 + r() * 0.04;
      parts.push({
        geo: new THREE.CapsuleGeometry(0.045, len, 4, 8),
        x: Math.sin(a) * 0.135, y: 0.20 - len * 0.4, z: Math.cos(a) * 0.135 - 0.02,
        sx: 1, sz: 0.55, rx: Math.cos(a) * 0.12, rz: -Math.sin(a) * 0.14,
      });
    }
    for (const s of [-1, 1]) parts.push({
      geo: new THREE.CapsuleGeometry(0.028, 0.24, 4, 7),
      x: s * 0.138, y: 0.08, z: 0.045, sz: 0.6, rz: s * 0.08,
    });
  } else if (style === "ponytail") {
    cap(0.161, Math.PI * 0.58, -0.68);
    parts.push({ geo: new THREE.SphereGeometry(0.05, 9, 7), y: 0.36, z: -0.14 });
    for (let i = 0; i < 5; i++) {
      const len = 0.34 + r() * 0.08;
      parts.push({
        geo: new THREE.CapsuleGeometry(0.032, len, 4, 7),
        x: (i - 2) * 0.035, y: 0.32 - len * 0.42, z: -0.17 - Math.abs(i - 2) * 0.012,
        rx: -0.16, rz: (i - 2) * 0.09, sz: 0.7,
      });
    }
  } else if (style === "bun") {
    cap(0.161, Math.PI * 0.58, -0.68);
    parts.push({ geo: new THREE.SphereGeometry(0.082, 12, 9), y: 0.42, z: -0.07, sy: 0.88 });
    parts.push({ geo: new THREE.TorusGeometry(0.062, 0.02, 6, 14), y: 0.40, z: -0.07, rx: Math.PI / 2 - 0.5 });
  }
  const mesh = new THREE.Mesh(mergeGeos(parts), mat);
  mesh.castShadow = true;
  g.add(mesh);
  if (style === "braids") {                              // gold cuffs, Kariakoo style
    const cuffs: GeoPart[] = [];
    for (let i = 0; i < 7; i++) {
      const a = 0.9 + i * 0.75;
      if (Math.cos(a) > 0.62) continue;
      cuffs.push({
        geo: new THREE.CylinderGeometry(0.02, 0.02, 0.035, 8),
        x: Math.sin(a) * 0.16, y: 0.02 + (i % 3) * 0.07, z: Math.cos(a) * 0.16 - 0.01,
        rx: Math.cos(a) * 0.2, rz: -Math.sin(a) * 0.2,
      });
    }
    if (cuffs.length) g.add(new THREE.Mesh(mergeGeos(cuffs),
      new THREE.MeshStandardMaterial({ color: 0xe8c25e, roughness: 0.25, metalness: 0.9 })));
  }
  return g;
}
export function earringsMesh(kind: number): THREE.Mesh {
  const parts: GeoPart[] = [];
  for (const s of [-1, 1]) {
    if (kind % 3 === 0) parts.push({ geo: new THREE.TorusGeometry(0.032, 0.005, 6, 16), x: s * 0.145, y: 0.145, z: -0.005, ry: Math.PI / 2 });
    else if (kind % 3 === 1) {
      parts.push({ geo: new THREE.SphereGeometry(0.011, 8, 6), x: s * 0.145, y: 0.168, z: -0.005 });
      parts.push({ geo: new THREE.SphereGeometry(0.016, 8, 6), x: s * 0.148, y: 0.125, z: -0.005, sy: 1.3 });
    } else parts.push({ geo: new THREE.TorusGeometry(0.02, 0.006, 6, 14), x: s * 0.145, y: 0.155, z: -0.005, ry: Math.PI / 2 });
  }
  return new THREE.Mesh(mergeGeos(parts),
    new THREE.MeshStandardMaterial({ color: 0xe8c25e, roughness: 0.2, metalness: 0.95, envMapIntensity: 1.2 }));
}

// =====================================================================
// PEOPLE — clothes with seams
// The chest capsule is turned so its UV seam hides at the back and
// u=0.5 is the sternum, which lets one canvas carry a collar, a
// print, wrinkles that follow the body and a hem. Original prints
// only: BONGO, PWANI, a sun over the sea, kitenge bands, numbers.
// =====================================================================
export type TopKind = "tee" | "shirt" | "hoodie" | "dress" | "khaki" | "jacket" | "plain";
const clothCache = new Map<string, THREE.MeshStandardMaterial>();
export function clothingMaterial(kind: TopKind, hex: number, seed = 0): THREE.MeshStandardMaterial {
  const variant = Math.abs(Math.floor(seed)) % 8;
  const key = `cloth-${kind}-${hex}-${variant}`;
  const hit = clothCache.get(key); if (hit) return hit;
  const tex = canvasTexR(256, 256, (c, w, h) => {
    const r = mulberryR(variant * 613 + hex % 997 + kind.length);
    c.fillStyle = shade(hex); c.fillRect(0, 0, w, h);
    // woven cotton
    for (let y = 0; y < h; y += 2) { c.fillStyle = y % 4 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)"; c.fillRect(0, y, w, 1); }
    speckleR(c, w, h, 500, r, 0.04);
    const CX = w / 2;
    // form shading: light down the sternum, shade under the arms
    for (const [x, a, col] of [[CX, 0.13, "255,240,220"], [CX - 88, 0.20, "0,0,0"], [CX + 88, 0.20, "0,0,0"], [0, 0.10, "255,240,220"], [w, 0.10, "255,240,220"]] as const) {
      const g = c.createLinearGradient(x - 46, 0, x + 46, 0);
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.fillRect(x - 46, 0, 92, h);
    }
    // wrinkles that know where a body bends
    const wrinkle = (x: number, y: number, len: number, sag: number, a: number) => {
      c.strokeStyle = `rgba(0,0,0,${a})`; c.lineWidth = 2.2; c.lineCap = "round";
      c.beginPath(); c.moveTo(x - len / 2, y);
      c.quadraticCurveTo(x, y + sag, x + len / 2, y + (r() - 0.5) * 6); c.stroke();
      c.strokeStyle = `rgba(255,244,226,${a * 0.8})`; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - len / 2, y + 3);
      c.quadraticCurveTo(x, y + sag + 3, x + len / 2, y + 3); c.stroke();
    };
    for (let i = 0; i < 7; i++) wrinkle(CX + (r() - 0.5) * 70, 128 + i * 16 + r() * 6, 46 + r() * 70, 5 + r() * 6, 0.13);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++)
      wrinkle(CX + s * (66 + r() * 18), 52 + i * 13, 30 + r() * 22, 9, 0.16);   // armpit pull
    // side seams with stitching
    for (const x of [CX - 86, CX + 86]) {
      c.strokeStyle = "rgba(0,0,0,0.28)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, 26); c.lineTo(x, h - 8); c.stroke();
      c.strokeStyle = "rgba(255,244,226,0.35)"; c.lineWidth = 1.4; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(x + 4, 26); c.lineTo(x + 4, h - 8); c.stroke(); c.setLineDash([]);
    }
    // hem
    c.fillStyle = "rgba(0,0,0,0.20)"; c.fillRect(0, h - 13, w, 13);
    c.strokeStyle = "rgba(255,244,226,0.4)"; c.lineWidth = 1.4; c.setLineDash([5, 4]);
    c.beginPath(); c.moveTo(0, h - 15); c.lineTo(w, h - 15); c.stroke(); c.setLineDash([]);

    const light = ((hex >> 16) & 255) + ((hex >> 8) & 255) + (hex & 255) > 430;
    const ink = light ? "rgba(24,26,34,0.92)" : "rgba(246,240,226,0.95)";
    if (kind === "tee" || kind === "plain") {
      // ribbed collar
      c.strokeStyle = shade(hex, 0.72); c.lineWidth = 9;
      c.beginPath(); c.arc(CX, -6, 34, 0.25, Math.PI - 0.25); c.stroke();
      c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
      c.beginPath(); c.arc(CX, -6, 39, 0.25, Math.PI - 0.25); c.stroke();
      if (kind === "tee") {
        c.textAlign = "center"; c.textBaseline = "middle";
        if (variant === 1) {
          c.fillStyle = ink; c.font = "900 34px Archivo, Arial, sans-serif";
          c.fillText("BONGO", CX, 84);
          c.font = "800 13px Archivo, Arial"; c.fillText("D A R   E S   S A L A A M", CX, 108);
          c.fillStyle = "#fcd116"; c.fillRect(CX - 44, 118, 88, 4);
        } else if (variant === 2) {          // sun over the sea
          c.fillStyle = "#f2b134"; c.beginPath(); c.arc(CX, 88, 24, Math.PI, 0); c.fill();
          c.strokeStyle = light ? "#14635e" : "#7fd4c8"; c.lineWidth = 4; c.lineCap = "round";
          for (let k = 0; k < 3; k++) {
            c.beginPath();
            for (let x = -42; x <= 42; x += 6) { const y = 96 + k * 10 + Math.sin(x / 9 + k) * 3.4; x === -42 ? c.moveTo(CX + x, y) : c.lineTo(CX + x, y); }
            c.stroke();
          }
          c.fillStyle = ink; c.font = "900 15px Archivo, Arial"; c.fillText("P W A N I", CX, 140);
        } else if (variant === 3) {
          c.fillStyle = ink; c.font = "900 62px Archivo, Arial";
          c.fillText(String(3 + (variant * 7 + (hex % 9))), CX, 96);
          c.font = "800 12px Archivo, Arial"; c.fillText("KARIAKOO FC", CX, 136);
        } else if (variant === 4) {          // chest stripes
          const cols = ["#1eb53a", "#fcd116", "#00a3dd"];
          cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(CX - 86, 72 + i * 11, 172, 7); });
        } else if (variant === 5) {          // kitenge pocket + band
          c.fillStyle = "#c22e5c"; c.fillRect(CX + 26, 66, 30, 34);
          c.fillStyle = "#f5d76e";
          for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.beginPath(); c.arc(CX + 32 + x * 10, 73 + y * 11, 3.4, 0, 7); c.fill(); }
          c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2; c.strokeRect(CX + 26, 66, 30, 34);
          c.fillStyle = "#0e7c86"; c.fillRect(0, h - 34, w, 10);
        } else if (variant === 6) {
          c.strokeStyle = ink; c.lineWidth = 3;
          c.beginPath(); c.arc(CX, 94, 32, 0, 7); c.stroke();
          c.fillStyle = ink; c.font = "900 17px Archivo, Arial"; c.fillText("SIMBA", CX, 88);
          c.font = "800 10px Archivo, Arial"; c.fillText("W A  M J I N I", CX, 106);
        } else if (variant === 7) {
          c.fillStyle = ink; c.font = "900 20px Archivo, Arial";
          c.fillText("HAKUNA", CX, 82); c.fillText("MATATA", CX, 106);
          c.font = "700 10px Archivo, Arial"; c.globalAlpha = 0.7;
          c.fillText("— salu wa ujanja —", CX, 128); c.globalAlpha = 1;
        }
      }
    } else if (kind === "shirt" || kind === "khaki") {
      if (variant % 3 === 1 && kind === "shirt") {   // checks
        c.fillStyle = "rgba(255,255,255,0.16)";
        for (let x = 0; x < w; x += 26) c.fillRect(x, 0, 8, h);
        c.fillStyle = "rgba(0,0,0,0.13)";
        for (let y = 0; y < h; y += 26) c.fillRect(0, y, w, 8);
      }
      // open collar over skin-shadow, placket, buttons, pockets
      c.fillStyle = "rgba(38,20,12,0.92)";
      c.beginPath(); c.moveTo(CX - 30, 0); c.lineTo(CX + 30, 0); c.lineTo(CX, 52); c.closePath(); c.fill();
      for (const s of [-1, 1]) {
        c.fillStyle = shade(hex, 0.82);
        c.beginPath(); c.moveTo(CX + s * 8, 0); c.lineTo(CX + s * 44, 4); c.lineTo(CX + s * 30, 40); c.lineTo(CX, 54); c.closePath(); c.fill();
        c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2; c.stroke();
      }
      c.fillStyle = shade(hex, 0.9); c.fillRect(CX - 8, 50, 16, h - 50);
      c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(CX - 8, 50); c.lineTo(CX - 8, h); c.moveTo(CX + 8, 50); c.lineTo(CX + 8, h); c.stroke();
      for (let y = 66; y < h - 12; y += 30) {
        c.fillStyle = "#e8e0cc"; c.beginPath(); c.arc(CX, y, 3.6, 0, 7); c.fill();
        c.fillStyle = "rgba(0,0,0,0.5)"; c.beginPath(); c.arc(CX, y, 1.2, 0, 7); c.fill();
      }
      for (const s of kind === "khaki" ? [-1, 1] : [1]) {
        const px = CX + s * 44 - 17;
        c.fillStyle = shade(hex, 0.94); c.fillRect(px, 78, 34, 38);
        c.fillStyle = shade(hex, 0.8); c.fillRect(px - 2, 70, 38, 13);
        c.strokeStyle = "rgba(255,244,226,0.45)"; c.lineWidth = 1.3; c.setLineDash([4, 3]);
        c.strokeRect(px + 3, 82, 28, 31); c.setLineDash([]);
        c.fillStyle = "#e8e0cc"; c.beginPath(); c.arc(px + 17, 77, 2.8, 0, 7); c.fill();
      }
      if (kind === "khaki") {                // shoulder straps and a name tape
        c.fillStyle = "#1d3a6e";
        for (const s of [-1, 1]) c.fillRect(CX + s * 78 - 16, 8, 32, 10);
        c.fillStyle = "#f5d76e"; c.font = "900 11px Archivo, Arial"; c.textAlign = "center";
        c.fillRect(CX - 68, 56, 44, 12);
        c.fillStyle = "#14202e"; c.fillText("POLISI", CX - 46, 66);
      }
    } else if (kind === "hoodie") {
      c.strokeStyle = shade(hex, 0.7); c.lineWidth = 13;
      c.beginPath(); c.arc(CX, -2, 38, 0.3, Math.PI - 0.3); c.stroke();
      c.fillStyle = shade(hex, 0.78);        // the hood itself, bunched at the back
      c.beginPath(); c.ellipse(0, 26, 44, 30, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(w, 26, 44, 30, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(240,236,226,0.9)"; c.lineWidth = 3.4; c.lineCap = "round";
      for (const s of [-1, 1]) {             // drawstrings
        c.beginPath(); c.moveTo(CX + s * 13, 26);
        c.quadraticCurveTo(CX + s * 19, 56, CX + s * 15, 82 + (s > 0 ? 8 : 0)); c.stroke();
        c.fillStyle = "#d8d2c2"; c.beginPath(); c.arc(CX + s * 15, 84 + (s > 0 ? 8 : 0), 3.4, 0, 7); c.fill();
      }
      c.fillStyle = shade(hex, 0.93);        // kangaroo pocket
      c.beginPath();
      c.moveTo(CX - 52, h - 16); c.lineTo(CX - 38, h - 66); c.lineTo(CX + 38, h - 66); c.lineTo(CX + 52, h - 16);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2.4; c.stroke();
      if (variant % 2) { c.fillStyle = ink; c.font = "900 22px Archivo, Arial"; c.textAlign = "center"; c.fillText("USIKU", CX, 122); }
    } else if (kind === "jacket") {
      c.fillStyle = "rgba(20,22,26,0.92)";  // zip
      c.fillRect(CX - 3, 30, 6, h - 30);
      c.fillStyle = "#c9d2d8";
      for (let y = 34; y < h - 6; y += 6) c.fillRect(CX - 3, y, 6, 2.4);
      c.fillStyle = shade(hex, 0.78);        // collar and storm flaps
      c.beginPath(); c.moveTo(CX - 42, 0); c.lineTo(CX + 42, 0); c.lineTo(CX + 26, 38); c.lineTo(CX - 26, 38); c.closePath(); c.fill();
      for (const s of [-1, 1]) {
        c.fillStyle = shade(hex, 0.9);
        c.save(); c.translate(CX + s * 52, 196); c.rotate(s * 0.5);
        c.fillRect(-26, -5, 52, 10); c.restore();
        c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(CX + s * 30, 60); c.quadraticCurveTo(CX + s * 66, 90, CX + s * 70, 150); c.stroke();
      }
    } else if (kind === "dress") {
      c.strokeStyle = shade(hex, 0.7); c.lineWidth = 7;
      c.beginPath(); c.arc(CX, -8, 40, 0.35, Math.PI - 0.35); c.stroke();
      c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(0, 150, w, 7);       // waist seam
      c.fillStyle = "rgba(245,215,110,0.85)"; c.fillRect(0, 157, w, 3);
      for (let i = 0; i < 9; i++) {          // soft pleats below the waist
        const x = (i / 8) * w;
        const g = c.createLinearGradient(x - 12, 0, x + 12, 0);
        g.addColorStop(0, "rgba(0,0,0,0.16)"); g.addColorStop(0.5, "rgba(255,244,226,0.10)"); g.addColorStop(1, "rgba(0,0,0,0.16)");
        c.fillStyle = g; c.fillRect(x - 12, 160, 24, h - 160);
      }
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: kind === "jacket" ? 0.62 : 0.9, envMapIntensity: 0.3 });
  clothCache.set(key, m);
  return m;
}
export function trousersMaterial(hex: number, seed = 0): THREE.MeshStandardMaterial {
  const key = `trous-${hex}-${Math.abs(Math.floor(seed)) % 3}`;
  const hit = clothCache.get(key); if (hit) return hit;
  const denim = [0x2c3a52, 0x334155, 0x23272e].includes(hex);
  const tex = canvasTexR(128, 256, (c, w, h) => {
    const r = mulberryR(hex % 7919 + seed);
    c.fillStyle = shade(hex); c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = y % 4 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)"; c.fillRect(0, y, w, 1); }
    if (denim) for (let i = 0; i < 900; i++) {   // twill
      c.strokeStyle = r() < 0.5 ? "rgba(190,205,230,0.10)" : "rgba(8,10,16,0.14)";
      c.lineWidth = 1;
      const x = r() * w, y = r() * h;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + 5); c.stroke();
    }
    // faded thighs and knees, the way real jeans age
    for (const [y, a] of [[58, 0.16], [132, 0.20]] as const) {
      const g = c.createRadialGradient(w / 2, y, 2, w / 2, y, 44);
      g.addColorStop(0, `rgba(205,218,238,${denim ? a : a * 0.4})`); g.addColorStop(1, "rgba(205,218,238,0)");
      c.fillStyle = g; c.fillRect(0, y - 44, w, 88);
    }
    for (let i = 0; i < 6; i++) {                // creases behind the knee
      c.strokeStyle = "rgba(0,0,0,0.09)"; c.lineWidth = 2;
      const y = 120 + i * 7 + r() * 4;
      c.beginPath(); c.moveTo(14, y); c.quadraticCurveTo(w / 2, y + 6, w - 14, y); c.stroke();
    }
    c.strokeStyle = denim ? "rgba(232,170,80,0.85)" : "rgba(0,0,0,0.4)";  // outseam stitching
    c.lineWidth = 1.6; c.setLineDash([5, 3]);
    for (const x of [4, w - 4]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.setLineDash([]);
    c.fillStyle = "rgba(0,0,0,0.22)"; c.fillRect(0, h - 10, w, 10);
  });
  tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, envMapIntensity: 0.25 });
  clothCache.set(key, m);
  return m;
}
/** A sneaker or a Dar sandal, toe toward +z, origin at the ankle. */
export function shoeGroup(kind: "sneaker" | "sandal" | "boot" | "flat", hex: number, skin: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: kind === "boot" ? 0.55 : 0.8, envMapIntensity: 0.4 });
  if (kind === "sandal") {
    const foot = new THREE.Mesh(mergeGeos([
      { geo: new THREE.SphereGeometry(0.055, 9, 7), y: -0.055, z: 0.03, sx: 0.85, sy: 0.42, sz: 1.9 },
      ...[-0.032, -0.012, 0.008, 0.026].map((x, i) => ({
        geo: new THREE.CapsuleGeometry(0.0105 - i * 0.0012, 0.026 - i * 0.004, 3, 6),
        x, y: -0.062, z: 0.145 - Math.abs(i - 1) * 0.006, rx: Math.PI / 2 - 0.15,
      })),
    ]), skin);
    g.add(foot);
    const sole = new THREE.Mesh(mergeGeos([
      { geo: new THREE.BoxGeometry(0.105, 0.02, 0.28), y: -0.082, z: 0.045 },
      { geo: new THREE.SphereGeometry(0.052, 9, 6), y: -0.082, z: 0.185, sy: 0.2 },
      { geo: new THREE.TorusGeometry(0.045, 0.009, 5, 12, Math.PI), y: -0.06, z: 0.10, ry: 0, rz: 0 },
      { geo: new THREE.CylinderGeometry(0.007, 0.007, 0.09, 5), y: -0.045, z: 0.13, rx: 0.7 },
    ]), mat);
    sole.castShadow = true; g.add(sole);
    return g;
  }
  const boot = kind === "boot";
  const upper = new THREE.Mesh(mergeGeos([
    { geo: new THREE.SphereGeometry(0.062, 10, 8), y: -0.045, z: 0.055, sx: 0.88, sy: 0.62, sz: 1.75 },   // vamp
    { geo: new THREE.SphereGeometry(0.058, 10, 8), y: boot ? 0.02 : -0.02, z: -0.045, sx: 0.9, sy: boot ? 1.5 : 0.95, sz: 0.95 }, // heel/ankle
    { geo: new THREE.SphereGeometry(0.05, 9, 7), y: -0.058, z: 0.155, sx: 0.92, sy: 0.55, sz: 0.9 },       // toe cap
    ...(boot ? [{ geo: new THREE.CylinderGeometry(0.062, 0.068, 0.16, 10), y: 0.06, z: -0.04 }] : []),
  ]), mat);
  upper.castShadow = true; g.add(upper);
  const sole = new THREE.Mesh(mergeGeos([
    { geo: new THREE.BoxGeometry(0.115, boot ? 0.045 : 0.032, 0.29), y: -0.085, z: 0.045 },
    { geo: new THREE.SphereGeometry(0.057, 9, 6), y: -0.085, z: 0.19, sy: 0.3 },
    ...(boot ? [{ geo: new THREE.BoxGeometry(0.11, 0.05, 0.09), y: -0.1, z: -0.07 }] : []),
  ]), new THREE.MeshStandardMaterial({ color: boot ? 0x1a1512 : 0xf2eee4, roughness: 0.85 }));
  g.add(sole);
  if (kind === "sneaker") {                  // laces and a swoosh of our own
    const laces: GeoPart[] = [];
    for (let i = 0; i < 4; i++) laces.push({
      geo: new THREE.CylinderGeometry(0.006, 0.006, 0.07 - i * 0.006, 5),
      y: -0.012 - i * 0.008, z: 0.035 + i * 0.032, rz: Math.PI / 2, rx: 0.25,
    });
    g.add(new THREE.Mesh(mergeGeos(laces), new THREE.MeshStandardMaterial({ color: 0xf4f0e6, roughness: 0.9 })));
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.022, 0.13),
      new THREE.MeshStandardMaterial({ color: 0xfcd116, roughness: 0.7 }));
    stripe.position.set(0, -0.055, 0.01); stripe.rotation.x = 0.1; g.add(stripe);
  }
  return g;
}

// =====================================================================
// WORLD — materials with a past
// Brick that was laid by hand, plaster with rain streaks, tarmac with
// cracks and tar seams and the patch the city council did in 2019,
// corrugated iron going rusty at the screws. All painters take a
// seeded rng so a wall is the same wall every time you load.
// =====================================================================
export function drawBrick(c: CanvasRenderingContext2D, w: number, h: number, r: RngR, base = "#9a5f47") {
  c.fillStyle = "#b7a894"; c.fillRect(0, 0, w, h);          // mortar
  speckleR(c, w, h, 700, r, 0.08);
  const bh = 15, bw = 46;
  const tones = ["#a0654a", "#8f5540", "#ab7052", "#96593f", "#7e4a36", "#b27a58"];
  void base;
  for (let row = 0; row * bh < h + bh; row++) {
    const off = (row % 2) * bw * 0.5;
    for (let x = -bw; x < w + bw; x += bw) {
      const bx = x + off + (r() - 0.5) * 2, by = row * bh + (r() - 0.5) * 1.6;
      c.fillStyle = tones[Math.floor(r() * tones.length)] as string;
      c.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
      c.fillStyle = "rgba(255,226,200,0.20)"; c.fillRect(bx + 1.5, by + 1.5, bw - 3, 2.4);
      c.fillStyle = "rgba(30,16,10,0.30)"; c.fillRect(bx + 1.5, by + bh - 4.4, bw - 3, 3);
      for (let i = 0; i < 26; i++) {                          // fired clay grain
        c.fillStyle = r() < 0.5 ? "rgba(40,20,12,0.20)" : "rgba(255,220,190,0.14)";
        c.fillRect(bx + 3 + r() * (bw - 6), by + 3 + r() * (bh - 6), 2, 1.6);
      }
      if (r() < 0.07) {                                       // a spalled corner
        c.fillStyle = "rgba(60,38,28,0.75)";
        c.beginPath(); c.moveTo(bx + bw - 3, by + 2); c.lineTo(bx + bw - 13 - r() * 8, by + 2);
        c.lineTo(bx + bw - 3, by + 8 + r() * 5); c.closePath(); c.fill();
      }
    }
  }
  // damp rising from the ground, salt blooming where it dries
  const g = c.createLinearGradient(0, h * 0.72, 0, h);
  g.addColorStop(0, "rgba(46,40,34,0)"); g.addColorStop(1, "rgba(46,40,34,0.42)");
  c.fillStyle = g; c.fillRect(0, h * 0.72, w, h * 0.28);
  for (let i = 0; i < 22; i++) {
    c.fillStyle = `rgba(232,226,212,${0.08 + r() * 0.16})`;
    c.beginPath(); c.ellipse(r() * w, h * (0.6 + r() * 0.38), 8 + r() * 30, 4 + r() * 9, 0, 0, 7); c.fill();
  }
}
export function drawPlaster(c: CanvasRenderingContext2D, w: number, h: number, r: RngR, base: string, grime = 1) {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  // trowel sweeps
  for (let i = 0; i < 46; i++) {
    c.strokeStyle = r() < 0.5 ? "rgba(255,250,238,0.07)" : "rgba(60,50,40,0.07)";
    c.lineWidth = 5 + r() * 12; c.lineCap = "round";
    const x = r() * w, y = r() * h;
    c.beginPath(); c.arc(x, y, 18 + r() * 46, r() * 3, r() * 3 + 1.6); c.stroke();
  }
  speckleR(c, w, h, 1600, r, 0.055);
  // patches where the render was repaired and never quite matched
  for (let i = 0; i < 5 * grime; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,248,234,0.13)" : "rgba(84,72,58,0.13)";
    const x = r() * w, y = r() * h, pw = 26 + r() * 70, ph = 18 + r() * 54;
    c.beginPath(); c.roundRect(x, y, pw, ph, 7); c.fill();
  }
  // hairline cracks
  c.strokeStyle = "rgba(52,44,36,0.42)"; c.lineWidth = 1.1;
  for (let i = 0; i < 7 * grime; i++) {
    let x = r() * w, y = r() * h * 0.5;
    c.beginPath(); c.moveTo(x, y);
    const n = 6 + Math.floor(r() * 9);
    for (let k = 0; k < n; k++) { x += (r() - 0.5) * 17; y += 7 + r() * 15; c.lineTo(x, y); }
    c.stroke();
  }
  // rain streaks running down from ledges, and the splash zone
  for (let i = 0; i < 26 * grime; i++) {
    const x = r() * w, y = r() * h * 0.7, len = 24 + r() * 90;
    const g = c.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, `rgba(62,56,48,${0.16 + r() * 0.16})`); g.addColorStop(1, "rgba(62,56,48,0)");
    c.fillStyle = g; c.fillRect(x, y, 2 + r() * 6, len);
  }
  const g2 = c.createLinearGradient(0, h * 0.8, 0, h);
  g2.addColorStop(0, "rgba(58,50,42,0)"); g2.addColorStop(1, `rgba(58,50,42,${0.34 * grime})`);
  c.fillStyle = g2; c.fillRect(0, h * 0.8, w, h * 0.2);
  for (let i = 0; i < 260 * grime; i++) {                     // mud splash
    c.fillStyle = `rgba(70,58,44,${0.2 + r() * 0.3})`;
    c.beginPath(); c.arc(r() * w, h - Math.pow(r(), 2.2) * h * 0.16, 0.8 + r() * 2.4, 0, 7); c.fill();
  }
}
export function drawConcrete(c: CanvasRenderingContext2D, w: number, h: number, r: RngR, base = "#a9a49a") {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  speckleR(c, w, h, 2400, r, 0.09);
  for (let i = 0; i < 16; i++) {
    c.fillStyle = `rgba(92,86,76,${0.07 + r() * 0.13})`;
    c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 46, 9 + r() * 26, r() * 3, 0, 7); c.fill();
  }
  for (let i = 0; i < 130; i++) {                             // blowholes
    c.fillStyle = "rgba(70,65,58,0.5)";
    c.beginPath(); c.arc(r() * w, r() * h, 0.8 + r() * 2.2, 0, 7); c.fill();
  }
}
/** Tarmac: aggregate, polished wheel tracks, tar seams, cracks that
 *  wander, a patched trench, oil where the daladala idles. Lane paint
 *  goes on top in the game, worn by the same seed. */
export function drawAsphalt(c: CanvasRenderingContext2D, w: number, h: number, r: RngR, lanes = 4) {
  c.fillStyle = "#41454b"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {                            // aggregate stones
    const g = 52 + r() * 96;
    c.fillStyle = `rgba(${g},${g + 2},${g + 6},${0.5 + r() * 0.5})`;
    c.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2);
  }
  for (let i = 0; i < 26; i++) {                              // sun-bleached blotches
    c.fillStyle = `rgba(122,120,112,${0.05 + r() * 0.09})`;
    c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, 7); c.fill();
  }
  // wheel tracks polished dark, oil down the middle of each lane
  for (let i = 0; i < lanes; i++) {
    const cx = (i + 0.5) * w / lanes;
    for (const s of [-1, 1]) {
      const g = c.createLinearGradient(cx + s * 15 - 13, 0, cx + s * 15 + 13, 0);
      g.addColorStop(0, "rgba(22,24,28,0)"); g.addColorStop(0.5, "rgba(22,24,28,0.34)"); g.addColorStop(1, "rgba(22,24,28,0)");
      c.fillStyle = g; c.fillRect(cx + s * 15 - 13, 0, 26, h);
    }
    for (let k = 0; k < 4; k++) {
      c.fillStyle = `rgba(14,15,18,${0.18 + r() * 0.2})`;
      c.beginPath(); c.ellipse(cx + (r() - 0.5) * 12, r() * h, 4 + r() * 8, 12 + r() * 30, 0, 0, 7); c.fill();
    }
  }
  // a trench the water company dug and patched badly
  if (r() < 0.85) {
    const y = r() * h, ph = 17 + r() * 14;
    c.fillStyle = "rgba(30,32,36,0.85)"; c.fillRect(0, y, w, ph);
    for (let i = 0; i < 500; i++) {
      const g = 40 + r() * 60;
      c.fillStyle = `rgba(${g},${g},${g + 4},0.7)`;
      c.fillRect(r() * w, y + r() * ph, 2, 1.6);
    }
    c.fillStyle = "rgba(12,13,15,0.9)";
    c.fillRect(0, y - 2, w, 3.4); c.fillRect(0, y + ph - 1, w, 3.4);   // tar seams
  }
  // cracks, some of them tar-sealed by somebody with a bucket
  for (let i = 0; i < 9; i++) {
    const sealed = r() < 0.45;
    c.strokeStyle = sealed ? "rgba(13,14,16,0.92)" : "rgba(20,21,24,0.8)";
    c.lineWidth = sealed ? 4.4 : 1.7; c.lineCap = "round"; c.lineJoin = "round";
    let x = r() * w, y = r() * h * 0.3;
    const drift = (r() - 0.5) * 2.4;
    c.beginPath(); c.moveTo(x, y);
    const n = 8 + Math.floor(r() * 12);
    for (let k = 0; k < n; k++) {
      x += drift * 6 + (r() - 0.5) * 22; y += 9 + r() * 18;
      c.lineTo(x, y);
      if (!sealed && r() < 0.35) { c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 44, y + r() * 20); c.moveTo(x, y); }
    }
    c.stroke();
  }
  // a manhole and a drain grate, cast iron going orange at the edges
  const mx = w * (0.2 + r() * 0.6), my = h * (0.15 + r() * 0.7);
  c.fillStyle = "#2b2e33"; c.beginPath(); c.arc(mx, my, 15, 0, 7); c.fill();
  c.strokeStyle = "rgba(150,96,58,0.7)"; c.lineWidth = 2.6;
  c.beginPath(); c.arc(mx, my, 15, 0, 7); c.stroke();
  c.strokeStyle = "rgba(170,176,182,0.5)"; c.lineWidth = 1.6;
  for (const rr of [11, 7]) { c.beginPath(); c.arc(mx, my, rr, 0, 7); c.stroke(); }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    c.beginPath(); c.moveTo(mx + Math.cos(a) * 4, my + Math.sin(a) * 4);
    c.lineTo(mx + Math.cos(a) * 14, my + Math.sin(a) * 14); c.stroke();
  }
  // dust and sand blown to the kerbs
  for (const x of [0, w]) {
    const g = c.createLinearGradient(x, 0, x + (x === 0 ? 30 : -30), 0);
    g.addColorStop(0, "rgba(178,156,118,0.4)"); g.addColorStop(1, "rgba(178,156,118,0)");
    c.fillStyle = g; c.fillRect(x === 0 ? 0 : w - 30, 0, 30, h);
  }
}
/** Worn lane paint: the line, then the years taken out of it. */
export function wearPaint(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: RngR, amt = 0.5) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 240 * amt; i++) {
    c.fillStyle = `rgba(0,0,0,${0.35 + r() * 0.6})`;
    c.beginPath(); c.ellipse(x + r() * w, y + r() * h, 1 + r() * 4.5, 1 + r() * 7, r() * 3, 0, 7); c.fill();
  }
  c.restore();
}
export function drawDirt(c: CanvasRenderingContext2D, w: number, h: number, r: RngR, base = "#9c8a6e") {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = r() < 0.5 ? `rgba(126,108,80,${0.12 + r() * 0.16})` : `rgba(190,170,132,${0.10 + r() * 0.14})`;
    c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 52, 9 + r() * 30, r() * 3, 0, 7); c.fill();
  }
  for (let i = 0; i < 3600; i++) {
    const g = 90 + r() * 110;
    c.fillStyle = `rgba(${g + 22},${g + 4},${g - 26},${0.5 + r() * 0.5})`;
    c.fillRect(r() * w, r() * h, 1 + r() * 2.6, 1 + r() * 2.2);
  }
  for (let i = 0; i < 90; i++) {                              // stones with a shadow side
    const x = r() * w, y = r() * h, s = 2 + r() * 5;
    c.fillStyle = "rgba(70,60,48,0.55)"; c.beginPath(); c.ellipse(x + 1.4, y + 1.6, s, s * 0.7, 0, 0, 7); c.fill();
    c.fillStyle = ["#b3a58e", "#8d8070", "#c4b49a", "#7a6e5e"][Math.floor(r() * 4)] as string;
    c.beginPath(); c.ellipse(x, y, s, s * 0.72, r() * 3, 0, 7); c.fill();
  }
  for (let i = 0; i < 240; i++) {                             // dry grass flecks
    c.strokeStyle = r() < 0.6 ? "rgba(140,128,74,0.5)" : "rgba(92,110,62,0.45)";
    c.lineWidth = 1.2;
    const x = r() * w, y = r() * h;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 7, y - 3 - r() * 6); c.stroke();
  }
}
export function roofTexR(kind: "tiles" | "iron" | "flat" | "ironRed"): THREE.Texture {
  return cachedTexR(`roof-${kind}`, () => {
    const r = mulberryR(kind.length * 271 + 5);
    const t = canvasTexR(256, 256, (c, w, h) => {
      if (kind === "tiles") {
        c.fillStyle = "#5e3628"; c.fillRect(0, 0, w, h);
        const tw = 32, th = 30;
        for (let row = 0; row * th < h + th; row++) {
          const off = (row % 2) * tw * 0.5;
          for (let x = -tw; x < w + tw; x += tw) {
            const bx = x + off, by = row * th;
            const g = c.createLinearGradient(bx, 0, bx + tw, 0);
            const k = 0.86 + r() * 0.3;
            g.addColorStop(0, shade(0x6e3d2c, k)); g.addColorStop(0.42, shade(0xb06a4c, k));
            g.addColorStop(0.62, shade(0x9c563c, k)); g.addColorStop(1, shade(0x542e20, k));
            c.fillStyle = g;
            c.beginPath(); c.roundRect(bx + 1, by, tw - 2, th + 7, 7); c.fill();
            c.fillStyle = "rgba(28,14,8,0.55)"; c.fillRect(bx + 1, by + th + 2, tw - 2, 5);
            if (r() < 0.12) { c.fillStyle = "rgba(70,84,58,0.4)"; c.beginPath(); c.ellipse(bx + r() * tw, by + r() * th, 7, 4, 0, 0, 7); c.fill(); }
          }
        }
      } else if (kind === "iron" || kind === "ironRed") {
        const red = kind === "ironRed";
        c.fillStyle = red ? "#7e3a30" : "#7d868e"; c.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 21) {                     // corrugations
          const g = c.createLinearGradient(x, 0, x + 21, 0);
          if (red) { g.addColorStop(0, "#5c2820"); g.addColorStop(0.38, "#a85444"); g.addColorStop(0.6, "#8c4234"); g.addColorStop(1, "#4e2019"); }
          else { g.addColorStop(0, "#565e66"); g.addColorStop(0.38, "#aeb8c0"); g.addColorStop(0.6, "#8a949e"); g.addColorStop(1, "#464e56"); }
          c.fillStyle = g; c.fillRect(x, 0, 21, h);
        }
        for (let y = 0; y < h; y += 86) {                     // sheet laps and screws
          c.fillStyle = "rgba(20,18,16,0.55)"; c.fillRect(0, y, w, 3.4);
          c.fillStyle = "rgba(255,250,240,0.20)"; c.fillRect(0, y + 3.4, w, 2);
          for (let x = 10; x < w; x += 42) {
            c.fillStyle = "#3a3f44"; c.beginPath(); c.arc(x, y + 12, 2.6, 0, 7); c.fill();
            const g = c.createLinearGradient(0, y + 12, 0, y + 52);
            g.addColorStop(0, "rgba(150,82,44,0.75)"); g.addColorStop(1, "rgba(150,82,44,0)");
            c.fillStyle = g; c.fillRect(x - 2.4, y + 12, 4.8, 40);   // rust weeping from the screw
          }
        }
        for (let i = 0; i < 60; i++) {
          c.fillStyle = `rgba(146,84,48,${0.10 + r() * 0.3})`;
          c.beginPath(); c.ellipse(r() * w, r() * h, 3 + r() * 17, 6 + r() * 30, 0, 0, 7); c.fill();
        }
        speckleR(c, w, h, 900, r, 0.07);
      } else {
        drawConcrete(c, w, h, r, "#8d887e");
        for (let i = 0; i < 2000; i++) {                      // gravel ballast
          const g = 96 + r() * 90;
          c.fillStyle = `rgba(${g},${g - 4},${g - 14},0.9)`;
          c.beginPath(); c.ellipse(r() * w, r() * h, 1.4 + r() * 3, 1.1 + r() * 2.2, r() * 3, 0, 7); c.fill();
        }
        for (let i = 0; i < 12; i++) {                        // ponding stains
          c.strokeStyle = "rgba(70,72,66,0.5)"; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(r() * w, r() * h, 16 + r() * 44, 10 + r() * 26, r() * 3, 0, 7); c.stroke();
        }
        c.fillStyle = "rgba(30,30,32,0.8)";                  // bitumen seams
        for (let x = 0; x <= w; x += 85) c.fillRect(x - 2, 0, 4.4, h);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
export function woodTexR(hex = 0x8a6544, planks = 6, weathered = 0.4): THREE.Texture {
  return cachedTexR(`wood-${hex}-${planks}-${weathered}`, () => {
    const r = mulberryR(hex % 104729 + planks);
    const t = canvasTexR(256, 256, (c, w, h) => {
      const ph = h / planks;
      for (let p = 0; p < planks; p++) {
        c.fillStyle = shade(hex, 0.86 + r() * 0.28); c.fillRect(0, p * ph, w, ph);
        for (let i = 0; i < 26; i++) {                        // grain that wanders
          c.strokeStyle = r() < 0.6 ? "rgba(56,38,20,0.34)" : "rgba(230,200,160,0.20)";
          c.lineWidth = 0.8 + r() * 1.6;
          const y = p * ph + r() * ph;
          c.beginPath(); c.moveTo(0, y);
          c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 7, w * 0.7, y + (r() - 0.5) * 7, w, y + (r() - 0.5) * 5);
          c.stroke();
        }
        if (r() < 0.8) {                                      // a knot
          const x = 30 + r() * (w - 60), y = p * ph + ph * (0.3 + r() * 0.4);
          for (let k = 5; k > 0; k--) {
            c.strokeStyle = `rgba(50,33,18,${0.3 + k * 0.1})`; c.lineWidth = 1.8;
            c.beginPath(); c.ellipse(x, y, k * 4.4, k * 2.6, 0.1, 0, 7); c.stroke();
          }
          c.fillStyle = "#33220f"; c.beginPath(); c.ellipse(x, y, 4.4, 2.8, 0.1, 0, 7); c.fill();
        }
        c.fillStyle = "rgba(30,20,10,0.85)"; c.fillRect(0, p * ph + ph - 2.4, w, 2.4);
        c.fillStyle = "rgba(255,232,200,0.16)"; c.fillRect(0, p * ph, w, 2);
        for (const x of [12, w - 12]) {                       // nails
          c.fillStyle = "#2e2a26"; c.beginPath(); c.arc(x, p * ph + ph / 2, 2.4, 0, 7); c.fill();
          c.fillStyle = "rgba(150,92,54,0.5)"; c.beginPath(); c.arc(x, p * ph + ph / 2 + 5, 3.4, 0, 7); c.fill();
        }
      }
      for (let i = 0; i < 40 * weathered; i++) {              // sun-greying
        c.fillStyle = `rgba(168,162,150,${0.08 + r() * 0.16})`;
        c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 60, 5 + r() * 12, 0, 0, 7); c.fill();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
export function sidewalkTexR(): THREE.Texture {
  return cachedTexR("sidewalk", () => {
    const r = mulberryR(4242);
    const t = canvasTexR(256, 256, (c, w, h) => {
      drawConcrete(c, w, h, r, "#b3aa99");
      // slabs, each poured on a different day and none of them level
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
        c.fillStyle = `rgba(${r() < 0.5 ? "255,248,232" : "70,64,54"},${0.05 + r() * 0.09})`;
        c.fillRect(x * 128, y * 128, 128, 128);
      }
      c.strokeStyle = "rgba(66,60,50,0.85)"; c.lineWidth = 3.4;
      for (let i = 0; i <= 2; i++) {
        c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke();
        c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke();
      }
      for (let i = 0; i < 8; i++) {                           // cracked corners
        c.strokeStyle = "rgba(70,64,54,0.55)"; c.lineWidth = 1.4;
        let x = r() * w, y = r() * h;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 7; k++) { x += (r() - 0.5) * 34; y += (r() - 0.3) * 22; c.lineTo(x, y); }
        c.stroke();
      }
      for (let i = 0; i < 130; i++) {                         // grass in the joints, gum, dust
        const joint = r() < 0.6;
        const x = joint ? (Math.floor(r() * 3) * 128 + (r() - 0.5) * 6) : r() * w;
        const y = r() * h;
        c.strokeStyle = "rgba(86,116,62,0.65)"; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 8, y - 3 - r() * 7); c.stroke();
      }
      for (let i = 0; i < 40; i++) {
        c.fillStyle = "rgba(52,50,48,0.55)";
        c.beginPath(); c.arc(r() * w, r() * h, 1.4 + r() * 2.4, 0, 7); c.fill();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
export function grassGroundTexR(): THREE.Texture {
  return cachedTexR("grass-ground", () => {
    const r = mulberryR(777);
    const t = canvasTexR(256, 256, (c, w, h) => {
      c.fillStyle = "#4c6a36"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 50; i++) {                          // dry patches and worn paths
        c.fillStyle = r() < 0.55 ? `rgba(150,132,80,${0.10 + r() * 0.2})` : `rgba(52,82,40,${0.14 + r() * 0.18})`;
        c.beginPath(); c.ellipse(r() * w, r() * h, 14 + r() * 50, 9 + r() * 28, r() * 3, 0, 7); c.fill();
      }
      for (let i = 0; i < 7000; i++) {                        // blades
        const x = r() * w, y = r() * h, l = 3 + r() * 6;
        const g = 84 + r() * 90;
        c.strokeStyle = r() < 0.14 ? "rgba(178,158,92,0.8)" : `rgba(${g * 0.52},${g},${g * 0.4},0.85)`;
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - 0.5) * 3, y - l * 0.6, x + (r() - 0.5) * 6, y - l); c.stroke();
      }
      for (let i = 0; i < 26; i++) {                          // fallen leaves
        c.fillStyle = ["rgba(168,118,58,0.8)", "rgba(140,96,48,0.8)", "rgba(190,150,80,0.7)"][i % 3] as string;
        c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 3);
        c.beginPath(); c.ellipse(0, 0, 4.4, 2, 0, 0, 7); c.fill(); c.restore();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
}
/** A tuft of grass for the instanced verges: crossed alpha cards. */
export function grassTuftTexR(): THREE.Texture {
  return cachedTexR("grass-tuft", () => canvasTexR(128, 128, (c, w, h) => {
    const r = mulberryR(99);
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = w / 2 + (r() - 0.5) * w * 0.72;
      const tall = h * (0.45 + r() * 0.55) * (1 - Math.abs(x - w / 2) / w * 0.7);
      const lean = (x - w / 2) * 0.55 + (r() - 0.5) * 16;
      const g = 92 + r() * 86;
      c.strokeStyle = r() < 0.18 ? "rgba(186,164,96,0.95)" : `rgba(${g * 0.5},${g},${g * 0.38},0.98)`;
      c.lineWidth = 2 + r() * 1.6; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, h);
      c.quadraticCurveTo(x + lean * 0.3, h - tall * 0.6, x + lean, h - tall);
      c.stroke();
      if (r() < 0.12) {                                       // a seed head
        c.fillStyle = "rgba(196,172,104,0.95)";
        c.beginPath(); c.ellipse(x + lean, h - tall, 2.6, 7, lean * 0.02, 0, 7); c.fill();
      }
    }
  }));
}
export function cloudTexR(): THREE.Texture {
  return cachedTexR("cloud-r", () => canvasTexR(256, 128, (c, w, h) => {
    const r = mulberryR(2026);
    c.clearRect(0, 0, w, h);
    // cumulus with a lit crown and a grey belly, not a white smudge
    const puffs: [number, number, number][] = [];
    for (let i = 0; i < 30; i++) {
      const x = 26 + r() * (w - 52);
      const dome = Math.sin(((x - 20) / (w - 40)) * Math.PI);
      puffs.push([x, h * 0.72 - dome * h * 0.34 - r() * 16, 13 + r() * 24 * (0.5 + dome)]);
    }
    for (const pass of [0, 1, 2]) {
      for (const [x, y, rad] of puffs) {
        const yy = y + (pass === 0 ? 12 : pass === 1 ? 2 : -7);
        const g = c.createRadialGradient(x, yy - rad * 0.3, 0, x, yy, rad);
        if (pass === 0) { g.addColorStop(0, "rgba(116,128,146,0.55)"); g.addColorStop(1, "rgba(116,128,146,0)"); }
        else if (pass === 1) { g.addColorStop(0, "rgba(206,216,230,0.66)"); g.addColorStop(1, "rgba(206,216,230,0)"); }
        else { g.addColorStop(0, "rgba(255,252,246,0.92)"); g.addColorStop(0.55, "rgba(244,246,250,0.55)"); g.addColorStop(1, "rgba(244,246,250,0)"); }
        c.fillStyle = g; c.beginPath(); c.arc(x, yy, rad, 0, 7); c.fill();
      }
    }
  }));
}
/** Street posters, all original: a gig, a phone deal, football, a
 *  lost cat, the council telling you not to litter. */
export function posterTexR(i: number): THREE.Texture {
  return cachedTexR(`poster-${i % 6}`, () => canvasTexR(128, 176, (c, w, h) => {
    const r = mulberryR(i * 37 + 3);
    const designs: [string, string, string, string][] = [
      ["#1a1030", "#f5d76e", "DJ RAHA", "IJUMAA • BAR YA PWANI"],
      ["#0e7c86", "#ffffff", "SIMU PESA", "TUMA • POKEA • LIPA"],
      ["#14532d", "#fcd116", "KARIAKOO FC", "JUMAMOSI 16:00"],
      ["#f2ead8", "#2a2420", "AMEPOTEA", "Paka 'Zawadi' • zawadi TZS 50,000"],
      ["#c2502e", "#fff7ed", "CHIPS MAYAI", "MAMA NIA • SOKO KUU"],
      ["#e8e4da", "#14532d", "USITUPE TAKA", "Mji wako, heshima yako"],
    ];
    const [bg, fg, title, sub] = designs[i % 6] as [string, string, string, string];
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    if (i % 6 === 0) {                                        // gig lights
      for (let k = 0; k < 26; k++) {
        c.fillStyle = ["#f5d76e", "#ff7ab0", "#38b6d8"][k % 3] as string;
        c.globalAlpha = 0.35 + r() * 0.6;
        c.beginPath(); c.arc(r() * w, r() * h * 0.55, 1.6 + r() * 4, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = "rgba(10,6,20,0.9)";                     // crowd silhouettes
      for (let x = 4; x < w; x += 9) { c.beginPath(); c.arc(x, h - 16 - r() * 8, 6, 0, 7); c.fill(); }
    } else if (i % 6 === 3) {                                 // the cat
      c.fillStyle = "#3a332c";
      c.beginPath(); c.ellipse(w / 2, 86, 26, 20, 0, 0, 7); c.fill();
      c.beginPath(); c.arc(w / 2 + 24, 66, 14, 0, 7); c.fill();
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + 24 + s * 12, 58); c.lineTo(w / 2 + 24 + s * 15, 42); c.lineTo(w / 2 + 24 + s * 3, 52); c.fill(); }
      c.strokeStyle = "#3a332c"; c.lineWidth = 6; c.lineCap = "round";
      c.beginPath(); c.moveTo(w / 2 - 24, 84); c.quadraticCurveTo(w / 2 - 46, 70, w / 2 - 40, 48); c.stroke();
      c.fillStyle = "#e8c25e";
      for (const s of [-1, 1]) { c.beginPath(); c.arc(w / 2 + 24 + s * 6, 66, 2.6, 0, 7); c.fill(); }
    } else if (i % 6 === 2) {
      c.strokeStyle = fg; c.lineWidth = 3;
      c.beginPath(); c.arc(w / 2, 80, 30, 0, 7); c.stroke();
      c.fillStyle = fg; c.font = "900 30px Archivo, Arial"; c.textAlign = "center";
      c.fillText("K", w / 2, 92);
    } else if (i % 6 === 4) {
      c.fillStyle = "#f2c94c"; c.beginPath(); c.ellipse(w / 2, 84, 38, 13, 0, 0, 7); c.fill();
      c.fillStyle = "#e8b13a";
      for (let k = 0; k < 22; k++) c.fillRect(w / 2 - 34 + r() * 68, 66 + r() * 16, 4, 13);
      c.fillStyle = "#fff3d6"; c.beginPath(); c.arc(w / 2, 70, 15, 0, 7); c.fill();
      c.fillStyle = "#e8842c"; c.beginPath(); c.arc(w / 2, 70, 7.4, 0, 7); c.fill();
    }
    c.fillStyle = fg; c.textAlign = "center";
    let size = 25; c.font = `900 ${size}px Archivo, Arial, sans-serif`;
    while (c.measureText(title).width > w - 14 && size > 11) { size -= 2; c.font = `900 ${size}px Archivo, Arial, sans-serif`; }
    c.fillText(title, w / 2, 34);
    c.font = "800 10.5px Archivo, Arial";
    const words = sub.split(" ");
    let line = "", ly = h - 34;
    for (const word of words) {
      if (c.measureText(`${line} ${word}`).width > w - 16 && line) { c.fillText(line, w / 2, ly); ly += 13; line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    c.fillText(line, w / 2, ly);
    // weather: faded, rain-run, one corner peeling
    c.fillStyle = "rgba(240,234,218,0.20)"; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 14; k++) {
      const x = r() * w;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "rgba(90,80,66,0.28)"); g.addColorStop(1, "rgba(90,80,66,0)");
      c.fillStyle = g; c.fillRect(x, r() * 30, 2 + r() * 4, h);
    }
    c.fillStyle = "rgba(60,52,44,0.5)";
    c.beginPath(); c.moveTo(w, h); c.lineTo(w - 26, h); c.lineTo(w, h - 20); c.closePath(); c.fill();
    c.fillStyle = "#e6dfd0";
    c.beginPath(); c.moveTo(w - 26, h); c.lineTo(w - 8, h - 6); c.lineTo(w, h - 20); c.closePath(); c.fill();
  }));
}
export function crateTexR(): THREE.Texture {
  return cachedTexR("crate", () => canvasTexR(128, 128, (c, w, h) => {
    const r = mulberryR(5150);
    c.drawImage((woodTexR(0x9a7a52, 5, 0.6).image as HTMLCanvasElement), 0, 0, w, h);
    c.strokeStyle = "#6e5638"; c.lineWidth = 13;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.lineWidth = 10;
    c.beginPath(); c.moveTo(8, h - 8); c.lineTo(w - 8, 8); c.stroke();
    c.strokeStyle = "rgba(40,28,14,0.6)"; c.lineWidth = 2;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = "rgba(34,30,26,0.85)"; c.font = "900 15px Archivo, Arial"; c.textAlign = "center";
    c.save(); c.translate(w / 2, h / 2 + 34); c.rotate(-0.03);
    c.fillText("BANDARI", 0, 0); c.font = "800 10px Archivo, Arial"; c.fillText("DAR • 40 KG", 0, 14); c.restore();
    speckleR(c, w, h, 300, r, 0.08);
  }));
}
export function barrelTexR(kind: "fuel" | "water" | "oil"): THREE.Texture {
  return cachedTexR(`barrel-${kind}`, () => canvasTexR(256, 256, (c, w, h) => {
    const r = mulberryR(kind.length * 991);
    const base = kind === "fuel" ? 0xb8321e : kind === "water" ? 0x1d5f9e : 0x2e4a3a;
    c.fillStyle = shade(base); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {                            // dents and scuffs
      c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.13)" : "rgba(255,244,226,0.10)";
      c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 14, r() * 3, 0, 7); c.fill();
    }
    for (const y of [h * 0.24, h * 0.5, h * 0.76]) {         // rolled ribs
      c.fillStyle = "rgba(255,244,226,0.26)"; c.fillRect(0, y - 6, w, 5);
      c.fillStyle = shade(base, 1.12); c.fillRect(0, y - 2, w, 7);
      c.fillStyle = "rgba(0,0,0,0.42)"; c.fillRect(0, y + 5, w, 6);
    }
    c.fillStyle = "rgba(244,238,226,0.92)"; c.fillRect(0, h * 0.36, w, h * 0.11);
    c.fillStyle = kind === "fuel" ? "#8c1d10" : "#1c242c";
    c.font = "900 30px Archivo, Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    const label = kind === "fuel" ? "PETROLI" : kind === "water" ? "MAJI" : "OILI";
    c.fillText(label, w * 0.25, h * 0.415); c.fillText(label, w * 0.75, h * 0.415);
    if (kind === "fuel") {                                    // hazard diamond
      for (const x of [w * 0.25, w * 0.75]) {
        c.save(); c.translate(x, h * 0.63); c.rotate(Math.PI / 4);
        c.fillStyle = "#d83a1e"; c.fillRect(-17, -17, 34, 34);
        c.strokeStyle = "#fff"; c.lineWidth = 2.4; c.strokeRect(-17, -17, 34, 34);
        c.restore();
        c.fillStyle = "#fff";                                 // drawn flame, no emoji font needed
        c.beginPath();
        c.moveTo(x, h * 0.63 - 13);
        c.quadraticCurveTo(x + 9, h * 0.63 - 2, x + 6, h * 0.63 + 7);
        c.quadraticCurveTo(x + 3, h * 0.63 + 12, x, h * 0.63 + 12);
        c.quadraticCurveTo(x - 8, h * 0.63 + 11, x - 7, h * 0.63 + 2);
        c.quadraticCurveTo(x - 6, h * 0.63 - 4, x - 2, h * 0.63 - 6);
        c.quadraticCurveTo(x - 2, h * 0.63 - 10, x, h * 0.63 - 13);
        c.fill();
      }
    }
    for (let i = 0; i < 46; i++) {                            // rust, worse at the bottom
      const y = h - Math.pow(r(), 1.8) * h;
      c.fillStyle = `rgba(146,84,48,${0.14 + r() * 0.34})`;
      c.beginPath(); c.ellipse(r() * w, y, 3 + r() * 15, 4 + r() * 20, 0, 0, 7); c.fill();
    }
    const g = c.createLinearGradient(0, h * 0.86, 0, h);
    g.addColorStop(0, "rgba(30,22,16,0)"); g.addColorStop(1, "rgba(30,22,16,0.55)");
    c.fillStyle = g; c.fillRect(0, h * 0.86, w, h * 0.14);
  }));
}

// =====================================================================
// VEHICLES — lenses, grilles, rubber
// A headlight is not a white box: it's a reflector bowl, a projector
// lens with a blue cut-off, an indicator strip and a daytime running
// light that gives the car its face at dusk.
// =====================================================================
export function headlightTexR(modern = true): THREE.Texture {
  return cachedTexR(`head-${modern ? "m" : "o"}`, () => canvasTexR(192, 64, (c, w, h) => {
    c.fillStyle = "#14181d"; c.fillRect(0, 0, w, h);
    const bowl = (x: number, rad: number) => {
      const g = c.createRadialGradient(x - rad * 0.3, h / 2 - rad * 0.3, 1, x, h / 2, rad);
      g.addColorStop(0, "#f4f8ff"); g.addColorStop(0.35, "#c7d2de"); g.addColorStop(0.75, "#6d7a88"); g.addColorStop(1, "#232a32");
      c.fillStyle = g; c.beginPath(); c.arc(x, h / 2, rad, 0, 7); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.2;
      for (let i = 0; i < 18; i++) {                          // reflector facets
        const a = i / 18 * Math.PI * 2;
        c.beginPath(); c.moveTo(x + Math.cos(a) * rad * 0.35, h / 2 + Math.sin(a) * rad * 0.35);
        c.lineTo(x + Math.cos(a) * rad * 0.96, h / 2 + Math.sin(a) * rad * 0.96); c.stroke();
      }
    };
    if (modern) {
      bowl(52, 26); bowl(112, 19);
      // projector lens with the blue-violet cut-off
      const g = c.createRadialGradient(46, h / 2 - 5, 1, 52, h / 2, 15);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.4, "#bcd8ff"); g.addColorStop(0.72, "#4a6fd8"); g.addColorStop(1, "#10182c");
      c.fillStyle = g; c.beginPath(); c.arc(52, h / 2, 15, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,0.95)"; c.beginPath(); c.arc(47, h / 2 - 6, 3.4, 0, 7); c.fill();
      c.fillStyle = "#1c2733"; c.beginPath(); c.arc(112, h / 2, 8, 0, 7); c.fill();
      c.fillStyle = "#dbe9ff"; c.beginPath(); c.arc(110, h / 2 - 2, 3, 0, 7); c.fill();
      // LED daytime strip along the top, amber indicator at the end
      c.fillStyle = "rgba(210,232,255,0.95)";
      c.beginPath(); c.roundRect(8, 5, 140, 5.4, 3); c.fill();
      for (let x = 14; x < 146; x += 9) { c.fillStyle = "rgba(255,255,255,1)"; c.fillRect(x, 5.6, 4.4, 4.2); }
      const ag = c.createLinearGradient(150, 0, w, 0);
      ag.addColorStop(0, "#7a3c08"); ag.addColorStop(0.5, "#e8841a"); ag.addColorStop(1, "#8a440a");
      c.fillStyle = ag; c.beginPath(); c.roundRect(152, 10, 36, h - 20, 6); c.fill();
      c.strokeStyle = "rgba(60,30,4,0.7)"; c.lineWidth = 1.6;
      for (let x = 158; x < 186; x += 6) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, h - 12); c.stroke(); }
    } else {
      bowl(46, 27); bowl(104, 27);
      for (const x of [46, 104]) {
        c.strokeStyle = "rgba(240,246,252,0.5)"; c.lineWidth = 1.4;
        for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + i * 6, 8); c.lineTo(x + i * 6, h - 8); c.stroke(); }
        c.fillStyle = "#e8eef4"; c.beginPath(); c.arc(x, h / 2, 6, 0, 7); c.fill();
      }
      c.fillStyle = "#c96a12"; c.fillRect(140, 12, 44, h - 24);
      c.fillStyle = "rgba(255,220,170,0.5)"; c.fillRect(140, 12, 44, 6);
    }
    // clear lens sheen and the housing edge
    const sheen = c.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, "rgba(255,255,255,0.30)"); sheen.addColorStop(0.35, "rgba(255,255,255,0.04)");
    sheen.addColorStop(0.7, "rgba(180,205,235,0.12)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sheen; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(8,10,12,0.9)"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
  }));
}
export function taillightTexR(): THREE.Texture {
  return cachedTexR("tail", () => canvasTexR(192, 64, (c, w, h) => {
    c.fillStyle = "#160607"; c.fillRect(0, 0, w, h);
    const seg = (x: number, sw: number, col: string, hi: string) => {
      const g = c.createLinearGradient(0, 6, 0, h - 6);
      g.addColorStop(0, hi); g.addColorStop(0.4, col); g.addColorStop(1, "#2a0508");
      c.fillStyle = g; c.beginPath(); c.roundRect(x, 7, sw, h - 14, 7); c.fill();
      c.strokeStyle = "rgba(0,0,0,0.45)"; c.lineWidth = 1.4;
      for (let i = x + 6; i < x + sw - 3; i += 7) { c.beginPath(); c.moveTo(i, 10); c.lineTo(i, h - 10); c.stroke(); }
    };
    seg(6, 86, "#a30f18", "#e8404a");
    seg(98, 40, "#c96a12", "#f2a63a");
    seg(144, 42, "#8d979e", "#e6edf2");                       // reverse lamp
    // LED signature bar
    c.fillStyle = "rgba(255,90,96,0.95)"; c.beginPath(); c.roundRect(10, h / 2 - 3.4, 80, 6.8, 3); c.fill();
    for (let x = 14; x < 88; x += 8) { c.fillStyle = "#ffd8da"; c.fillRect(x, h / 2 - 2.4, 4, 4.8); }
    const sheen = c.createLinearGradient(0, 0, w, h);
    sheen.addColorStop(0, "rgba(255,255,255,0.26)"); sheen.addColorStop(0.5, "rgba(255,255,255,0.02)"); sheen.addColorStop(1, "rgba(255,200,200,0.10)");
    c.fillStyle = sheen; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(8,4,5,0.9)"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
  }));
}
export function grilleTexR(style = 0): THREE.Texture {
  return cachedTexR(`grille-${style % 3}`, () => canvasTexR(256, 80, (c, w, h) => {
    c.fillStyle = "#0d1013"; c.fillRect(0, 0, w, h);
    if (style % 3 === 0) {                                    // honeycomb
      c.strokeStyle = "#39414a"; c.lineWidth = 3;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 17; x++) {
        const cx = x * 16 + (y % 2) * 8, cy = y * 14 + 7;
        c.beginPath();
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.5; const px = cx + Math.cos(a) * 8.4, py = cy + Math.sin(a) * 8.4; k ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.closePath(); c.stroke();
      }
    } else if (style % 3 === 1) {                             // chrome slats
      for (let y = 8; y < h; y += 15) {
        const g = c.createLinearGradient(0, y, 0, y + 8);
        g.addColorStop(0, "#e8eef4"); g.addColorStop(0.45, "#9aa6b2"); g.addColorStop(1, "#39414a");
        c.fillStyle = g; c.beginPath(); c.roundRect(6, y, w - 12, 8, 4); c.fill();
      }
    } else {                                                  // vertical teeth
      for (let x = 8; x < w; x += 17) {
        const g = c.createLinearGradient(x, 0, x + 9, 0);
        g.addColorStop(0, "#232a31"); g.addColorStop(0.45, "#8d99a6"); g.addColorStop(1, "#171c21");
        c.fillStyle = g; c.beginPath(); c.roundRect(x, 5, 9, h - 10, 4); c.fill();
      }
    }
    // our own badge: a sun over Kilimanjaro
    const bx = w / 2, by = h / 2;
    const g = c.createRadialGradient(bx - 6, by - 8, 2, bx, by, 24);
    g.addColorStop(0, "#f2f6fa"); g.addColorStop(0.6, "#a9b6c2"); g.addColorStop(1, "#4a545e");
    c.fillStyle = g; c.beginPath(); c.arc(bx, by, 23, 0, 7); c.fill();
    c.fillStyle = "#12202e"; c.beginPath(); c.arc(bx, by, 18.4, 0, 7); c.fill();
    c.fillStyle = "#f2b134"; c.beginPath(); c.arc(bx, by - 5, 6.4, 0, 7); c.fill();
    c.fillStyle = "#dfe9f0";
    c.beginPath(); c.moveTo(bx - 14, by + 12); c.lineTo(bx - 5, by - 1); c.lineTo(bx + 3, by - 1); c.lineTo(bx + 14, by + 12); c.closePath(); c.fill();
    c.fillStyle = "#ffffff"; c.fillRect(bx - 5, by - 1, 8, 3.4);   // the snow cap
  }));
}
export function tireTexR(): THREE.Texture {
  return cachedTexR("tire", () => {
    const t = canvasTexR(256, 64, (c, w, h) => {
      c.fillStyle = "#15161a"; c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {                       // tread blocks, chevron cut
        for (const [y, flip] of [[4, 1], [h - 22, -1]] as const) {
          c.fillStyle = "#22242a";
          c.beginPath();
          c.moveTo(x + 2, y); c.lineTo(x + 13, y + (flip > 0 ? 5 : -5) + 6);
          c.lineTo(x + 13, y + 18); c.lineTo(x + 2, y + 13);
          c.closePath(); c.fill();
          c.fillStyle = "rgba(200,205,215,0.13)"; c.fillRect(x + 2, y, 11, 2);
        }
        c.fillStyle = "#1d1f24"; c.fillRect(x + 3, h / 2 - 7, 10, 14);
      }
      c.fillStyle = "#0c0d10";                                // circumferential grooves
      c.fillRect(0, h / 2 - 10, w, 4); c.fillRect(0, h / 2 + 7, w, 4);
      const r = mulberryR(31);
      for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(190,170,140,${r() * 0.14})`; c.fillRect(r() * w, r() * h, 2, 1.6); }
    });
    t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1);
    return t;
  });
}
export function sidewallTexR(): THREE.Texture {
  return cachedTexR("sidewall", () => canvasTexR(192, 192, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = "#17181c"; c.fillRect(0, 0, w, h);
    for (const [rad, col, lw] of [[92, "#23252b", 7], [80, "#101114", 3], [64, "#1e2025", 4]] as const) {
      c.strokeStyle = col; c.lineWidth = lw;
      c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.stroke();
    }
    c.fillStyle = "rgba(205,210,218,0.55)"; c.font = "800 10px Archivo, Arial"; c.textAlign = "center";
    const around = (text: string, rad: number, a0: number) => {
      for (let i = 0; i < text.length; i++) {
        const a = a0 + i * 0.115;
        c.save(); c.translate(cx + Math.sin(a) * rad, cy - Math.cos(a) * rad); c.rotate(a);
        c.fillText(text[i] as string, 0, 0); c.restore();
      }
    };
    around("BONGO RADIAL • 205/55 R16 •", 74, -1.5);
    around("TEMBO GRIP • MADE FOR DAR •", 74, 1.7);
  }));
}
/** Dashboard for the cockpit you can now see through the glass. */
export function dashTexR(): THREE.Texture {
  return cachedTexR("dash", () => canvasTexR(256, 96, (c, w, h) => {
    c.fillStyle = "#1c1f24"; c.fillRect(0, 0, w, h);
    const r = mulberryR(8);
    speckleR(c, w, h, 700, r, 0.06);                          // soft-touch grain
    const dial = (x: number, rad: number, max: string) => {
      c.fillStyle = "#0a0c0f"; c.beginPath(); c.arc(x, h / 2, rad, 0, 7); c.fill();
      c.strokeStyle = "#8d99a6"; c.lineWidth = 2.4; c.beginPath(); c.arc(x, h / 2, rad, 0, 7); c.stroke();
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * 0.78 + i / 12 * Math.PI * 1.44;
        c.strokeStyle = i > 9 ? "#e8404a" : "#dbe4ec"; c.lineWidth = i % 2 ? 1.4 : 2.6;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * rad * 0.78, h / 2 + Math.sin(a) * rad * 0.78);
        c.lineTo(x + Math.cos(a) * rad * 0.92, h / 2 + Math.sin(a) * rad * 0.92); c.stroke();
      }
      c.strokeStyle = "#f2603a"; c.lineWidth = 3; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, h / 2); c.lineTo(x - rad * 0.55, h / 2 + rad * 0.5); c.stroke();
      c.fillStyle = "#dbe4ec"; c.font = "800 9px Archivo, Arial"; c.textAlign = "center";
      c.fillText(max, x, h / 2 + rad * 0.62);
    };
    dial(42, 32, "km/h"); dial(112, 26, "x1000");
    // centre screen with a map of home
    c.fillStyle = "#05080c"; c.beginPath(); c.roundRect(152, 12, 66, 50, 5); c.fill();
    c.save(); c.beginPath(); c.roundRect(155, 15, 60, 44, 4); c.clip();
    c.fillStyle = "#16303a"; c.fillRect(155, 15, 60, 44);
    c.fillStyle = "#0e5a72"; c.beginPath(); c.moveTo(190, 15); c.quadraticCurveTo(200, 38, 192, 59); c.lineTo(215, 59); c.lineTo(215, 15); c.closePath(); c.fill();
    c.strokeStyle = "#e8d9a0"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(155, 44); c.quadraticCurveTo(178, 38, 196, 24); c.stroke();
    c.strokeStyle = "#7fa3b8"; c.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(155, 18 + i * 9); c.lineTo(215, 14 + i * 11); c.stroke(); }
    c.fillStyle = "#38b6d8"; c.beginPath(); c.arc(180, 36, 4, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(180, 36, 1.8, 0, 7); c.fill();
    c.restore();
    for (let i = 0; i < 3; i++) {                             // climate knobs
      const x = 164 + i * 22;
      const g = c.createRadialGradient(x - 3, 74, 1, x, 78, 9);
      g.addColorStop(0, "#5a646e"); g.addColorStop(1, "#15181c");
      c.fillStyle = g; c.beginPath(); c.arc(x, 78, 9, 0, 7); c.fill();
      c.strokeStyle = "#dbe4ec"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, 78); c.lineTo(x + 4, 71); c.stroke();
    }
    c.fillStyle = "#0d0f12";                                  // vents
    for (const x of [4, 228]) { c.beginPath(); c.roundRect(x, 14, 24, 16, 4); c.fill(); }
    c.strokeStyle = "#3c444e"; c.lineWidth = 1.6;
    for (const x of [4, 228]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 3, 18 + i * 5); c.lineTo(x + 21, 18 + i * 5); c.stroke(); }
  }));
}
export function seatTexR(hex = 0x2c2f36): THREE.Texture {
  return cachedTexR(`seat-${hex}`, () => canvasTexR(128, 128, (c, w, h) => {
    const r = mulberryR(hex % 9973);
    c.fillStyle = shade(hex); c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { c.fillStyle = y % 4 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.08)"; c.fillRect(0, y, w, 1); }
    // bolsters and a ribbed centre panel with contrast stitching
    for (const x of [0, w - 26]) {
      const g = c.createLinearGradient(x, 0, x + 26, 0);
      g.addColorStop(0, "rgba(0,0,0,0.35)"); g.addColorStop(0.5, "rgba(255,244,226,0.10)"); g.addColorStop(1, "rgba(0,0,0,0.30)");
      c.fillStyle = g; c.fillRect(x, 0, 26, h);
    }
    for (let y = 10; y < h; y += 17) {
      c.fillStyle = "rgba(0,0,0,0.34)"; c.fillRect(26, y, w - 52, 3);
      c.fillStyle = "rgba(255,244,226,0.09)"; c.fillRect(26, y + 3, w - 52, 3);
    }
    c.strokeStyle = "rgba(232,196,130,0.75)"; c.lineWidth = 1.6; c.setLineDash([5, 4]);
    for (const x of [28, w - 28]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    c.setLineDash([]);
    speckleR(c, w, h, 260, r, 0.05);
  }));
}

// =====================================================================
// PARTICLES — one pool for fire, smoke, spray and sparks
// A single THREE.Points with per-particle size, colour and alpha.
// Fire on a low-end phone has to be one draw call or it isn't fire,
// it's a slideshow. Additive for flame/sparks, normal for smoke:
// two pools, still two draw calls for the whole city.
// =====================================================================
export interface ParticleOpts {
  x: number; y: number; z: number;
  vx?: number; vy?: number; vz?: number;
  life: number; size: number; grow?: number;
  r: number; g: number; b: number; a?: number;
  r2?: number; g2?: number; b2?: number;   // colour it dies as
  grav?: number; drag?: number; sway?: number; floor?: number;
}
export class ParticlePool {
  points: THREE.Points;
  private n: number;
  private pos: Float32Array; private col: Float32Array; private siz: Float32Array; private alp: Float32Array;
  private vel: Float32Array; private life: Float32Array; private age: Float32Array;
  private meta: Float32Array;              // grow, grav, drag, sway, floor, seed, a0, size0
  private c0: Float32Array; private c1: Float32Array;
  private head = 0;
  alive = 0;
  constructor(n: number, additive: boolean, soft = true) {
    this.n = n;
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3);
    this.siz = new Float32Array(n); this.alp = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.age = new Float32Array(n);
    this.meta = new Float32Array(n * 8); this.c0 = new Float32Array(n * 3); this.c1 = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { this.pos[i * 3 + 1] = -999; this.age[i] = 1e9; this.life[i] = 0; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aCol", new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aSize", new THREE.BufferAttribute(this.siz, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(this.alp, 1).setUsage(THREE.DynamicDrawUsage));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const tex = cachedTexR(soft ? "p-soft" : "p-hard", () => canvasTexR(64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      if (soft) { g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.62)"); g.addColorStop(0.72, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); }
      else { g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.7, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); }
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (soft) {                                             // break the perfect circle up
        c.globalCompositeOperation = "destination-out";
        const r = mulberryR(4);
        for (let i = 0; i < 26; i++) {
          const a = r() * Math.PI * 2, d = 14 + r() * 18;
          const gg = c.createRadialGradient(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 0, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 6 + r() * 9);
          gg.addColorStop(0, "rgba(0,0,0,0.55)"); gg.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = gg; c.fillRect(0, 0, w, h);
        }
      }
    }));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex }, uScale: { value: 600 } },
      transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `
        attribute vec3 aCol; attribute float aSize; attribute float aAlpha;
        varying vec3 vCol; varying float vA; uniform float uScale;
        void main() {
          vCol = aCol; vA = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aAlpha <= 0.001 ? 0.0 : clamp(aSize * uScale / max(0.1, -mv.z), 0.0, 340.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uTex; varying vec3 vCol; varying float vA;
        void main() {
          vec4 t = texture2D(uTex, gl_PointCoord);
          float a = t.a * vA;
          if (a < 0.004) discard;
          gl_FragColor = vec4(vCol, a);
        }`,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 22 : 21;
  }
  setScale(px: number) { ((this.points.material as THREE.ShaderMaterial).uniforms.uScale as { value: number }).value = px; }
  emit(o: ParticleOpts) {
    const i = this.head; this.head = (this.head + 1) % this.n;
    this.pos[i * 3] = o.x; this.pos[i * 3 + 1] = o.y; this.pos[i * 3 + 2] = o.z;
    this.vel[i * 3] = o.vx ?? 0; this.vel[i * 3 + 1] = o.vy ?? 0; this.vel[i * 3 + 2] = o.vz ?? 0;
    this.life[i] = o.life; this.age[i] = 0;
    const m = i * 8;
    this.meta[m] = o.grow ?? 0; this.meta[m + 1] = o.grav ?? 0; this.meta[m + 2] = o.drag ?? 0;
    this.meta[m + 3] = o.sway ?? 0; this.meta[m + 4] = o.floor ?? -999;
    this.meta[m + 5] = Math.random() * 40; this.meta[m + 6] = o.a ?? 1; this.meta[m + 7] = o.size;
    this.c0[i * 3] = o.r; this.c0[i * 3 + 1] = o.g; this.c0[i * 3 + 2] = o.b;
    this.c1[i * 3] = o.r2 ?? o.r; this.c1[i * 3 + 1] = o.g2 ?? o.g; this.c1[i * 3 + 2] = o.b2 ?? o.b;
    this.siz[i] = o.size; this.alp[i] = o.a ?? 1;
    this.col[i * 3] = o.r; this.col[i * 3 + 1] = o.g; this.col[i * 3 + 2] = o.b;
  }
  update(dt: number, time: number, windX = 0, windZ = 0) {
    let alive = 0;
    for (let i = 0; i < this.n; i++) {
      const life = this.life[i] as number;
      if (life <= 0) continue;
      const age = (this.age[i] as number) + dt;
      this.age[i] = age;
      if (age >= life) { this.life[i] = 0; this.alp[i] = 0; this.pos[i * 3 + 1] = -999; continue; }
      alive++;
      const t = age / life, m = i * 8;
      const drag = Math.exp(-(this.meta[m + 2] as number) * dt);
      this.vel[i * 3] = (this.vel[i * 3] as number) * drag + windX * dt * t;
      this.vel[i * 3 + 2] = (this.vel[i * 3 + 2] as number) * drag + windZ * dt * t;
      this.vel[i * 3 + 1] = (this.vel[i * 3 + 1] as number) * (this.meta[m + 2] ? drag : 1) + (this.meta[m + 1] as number) * dt;
      const sway = this.meta[m + 3] as number;
      const sx = sway ? Math.sin(time * 2.6 + (this.meta[m + 5] as number)) * sway : 0;
      const sz = sway ? Math.cos(time * 2.1 + (this.meta[m + 5] as number) * 1.7) * sway : 0;
      this.pos[i * 3] = (this.pos[i * 3] as number) + ((this.vel[i * 3] as number) + sx) * dt;
      this.pos[i * 3 + 2] = (this.pos[i * 3 + 2] as number) + ((this.vel[i * 3 + 2] as number) + sz) * dt;
      let y = (this.pos[i * 3 + 1] as number) + (this.vel[i * 3 + 1] as number) * dt;
      const floor = this.meta[m + 4] as number;
      if (y < floor) {                                       // debris lands and stays
        y = floor;
        this.vel[i * 3 + 1] = Math.abs(this.vel[i * 3 + 1] as number) > 2.4 ? -(this.vel[i * 3 + 1] as number) * 0.34 : 0;
        this.vel[i * 3] = (this.vel[i * 3] as number) * 0.55;
        this.vel[i * 3 + 2] = (this.vel[i * 3 + 2] as number) * 0.55;
      }
      this.pos[i * 3 + 1] = y;
      this.siz[i] = Math.max(0.004, (this.meta[m + 7] as number) + (this.meta[m] as number) * age);
      // quick in, long out — the way real smoke behaves
      const fade = Math.min(1, age * 14) * (1 - t * t * (3 - 2 * t) * 0.92) ;
      this.alp[i] = (this.meta[m + 6] as number) * Math.max(0, t > 0.86 ? fade * (1 - t) / 0.14 : fade);
      for (let k = 0; k < 3; k++)
        this.col[i * 3 + k] = (this.c0[i * 3 + k] as number) + ((this.c1[i * 3 + k] as number) - (this.c0[i * 3 + k] as number)) * t;
    }
    if (!alive && !this.alive) return;   // a quiet city uploads nothing
    this.alive = alive;
    this.points.visible = alive > 0;
    const g = this.points.geometry;
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("aCol") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("aSize") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("aAlpha") as THREE.BufferAttribute).needsUpdate = true;
  }
  clear() { for (let i = 0; i < this.n; i++) { this.life[i] = 0; this.alp[i] = 0; this.pos[i * 3 + 1] = -999; } }
}

// =====================================================================
// SKY — a dome with a horizon, not a background colour
// =====================================================================
export interface SkyRig {
  mesh: THREE.Mesh;
  set(zenith: THREE.Color, horizon: THREE.Color, sunDir: THREE.Vector3, sunCol: THREE.Color, glow: number, haze: number): void;
}
export function makeSkyDome(): SkyRig {
  const uni = {
    uZen: { value: new THREE.Color(0x2e6fb8) },
    uHor: { value: new THREE.Color(0xcfe4f2) },
    uSun: { value: new THREE.Vector3(0.4, 0.7, 0.3) },
    uSunCol: { value: new THREE.Color(0xfff2d0) },
    uGlow: { value: 1 },
    uHaze: { value: 0.5 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;   // pinned to the far plane
      }`,
    fragmentShader: `
      uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uSun; uniform vec3 uSunCol;
      uniform float uGlow; uniform float uHaze;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.12, 1.0);
        // the real curve: most of the colour change happens low down
        float t = pow(clamp(h, 0.0, 1.0), 0.42);
        vec3 col = mix(uHor, uZen, t);
        // dust and sea haze sitting on the horizon
        col = mix(col, uHor * 1.04, pow(1.0 - clamp(h * 3.4, 0.0, 1.0), 2.2) * uHaze);
        float s = max(dot(d, normalize(uSun)), 0.0);
        col += uSunCol * (pow(s, 7.0) * 0.16 + pow(s, 64.0) * 0.42 + pow(s, 420.0) * 1.5) * uGlow;
        col += uSunCol * smoothstep(0.9993, 0.99975, s) * 3.2 * uGlow;   // the disc itself
        // below the horizon, fall away to sea-dark so gaps never glow
        col = mix(col, uHor * 0.42, smoothstep(0.0, -0.12, d.y));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 14), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return {
    mesh,
    set(zen, hor, dir, sunCol, glow, haze) {
      uni.uZen.value.copy(zen); uni.uHor.value.copy(hor);
      uni.uSun.value.copy(dir).normalize(); uni.uSunCol.value.copy(sunCol);
      uni.uGlow.value = glow; uni.uHaze.value = haze;
    },
  };
}
/** One small painted environment — sky, sun, ground bounce, a row of
 *  bright buildings — turned into a PMREM so paint, glass and chrome
 *  have something real to reflect. This single texture does more for
 *  realism than any amount of extra geometry. */
export function makeEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const tex = canvasTexR(512, 256, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.54);
    sky.addColorStop(0, "#2a63a8"); sky.addColorStop(0.55, "#7fb0d8"); sky.addColorStop(1, "#dfe9ee");
    c.fillStyle = sky; c.fillRect(0, 0, w, h * 0.54);
    const ground = c.createLinearGradient(0, h * 0.54, 0, h);
    ground.addColorStop(0, "#8d8272"); ground.addColorStop(0.4, "#5c554b"); ground.addColorStop(1, "#2e2a26");
    c.fillStyle = ground; c.fillRect(0, h * 0.54, w, h * 0.46);
    const r = mulberryR(60);
    // sun, bright enough to burn a highlight into clearcoat
    const sun = c.createRadialGradient(w * 0.68, h * 0.2, 0, w * 0.68, h * 0.2, 70);
    sun.addColorStop(0, "#ffffff"); sun.addColorStop(0.12, "#fff4d8"); sun.addColorStop(1, "rgba(255,240,205,0)");
    c.fillStyle = sun; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {                            // clouds
      c.fillStyle = `rgba(250,252,255,${0.35 + r() * 0.45})`;
      c.beginPath(); c.ellipse(r() * w, h * (0.1 + r() * 0.3), 18 + r() * 46, 5 + r() * 9, 0, 0, 7); c.fill();
    }
    // a skyline of pale blocks and dark glass, plus the sea to the east
    for (let x = 0; x < w;) {
      const bw = 12 + r() * 30, bh = 12 + r() * 52;
      const glass = r() < 0.34;
      c.fillStyle = glass ? "#2a4256" : ["#d8cdb8", "#c4b6a0", "#e6ddcb", "#b09c84"][Math.floor(r() * 4)] as string;
      c.fillRect(x, h * 0.54 - bh, bw, bh);
      if (glass) { c.fillStyle = "rgba(190,220,245,0.75)"; c.fillRect(x + bw * 0.15, h * 0.54 - bh, bw * 0.3, bh); }
      c.fillStyle = "rgba(30,34,40,0.35)";
      for (let y = h * 0.54 - bh + 4; y < h * 0.54 - 3; y += 6) c.fillRect(x + 2, y, bw - 4, 2);
      x += bw + 2 + r() * 8;
    }
    const sea = c.createLinearGradient(w * 0.78, 0, w, 0);
    sea.addColorStop(0, "rgba(20,90,120,0)"); sea.addColorStop(1, "rgba(24,104,136,0.9)");
    c.fillStyle = sea; c.fillRect(w * 0.78, h * 0.5, w * 0.22, h * 0.2);
  });
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromEquirectangular(tex).texture;
  pm.dispose(); tex.dispose();
  return env;
}

// =====================================================================
// WORLD — facades people actually live behind
// Glass towers get a real curtain wall: spandrels, mullions and a sky
// reflected at an angle, with a few blinds half-down. Painted blocks
// get plaster or brick, window frames with sills, curtains, laundry
// on the balconies, AC units dripping rust and the grime that Dar's
// rain leaves on every wall it can reach.
// =====================================================================
export interface FacadeStyleR { base: string; trim: string; glass: string; glass2: string; balcony: boolean; ac: boolean }
export function drawFacadeR(c: CanvasRenderingContext2D, W: number, H: number,
  styleName: string, s: FacadeStyleR, floors: number, cols: number, r: RngR) {
  const fh = H / floors, cw = W / cols;
  const glassy = styleName.startsWith("glass");
  if (glassy) {
    c.fillStyle = s.trim; c.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      // spandrel band between floors, shadowed under the slab edge
      const sp = c.createLinearGradient(0, y, 0, y + fh * 0.3);
      sp.addColorStop(0, "rgba(8,14,20,0.95)"); sp.addColorStop(0.25, s.base); sp.addColorStop(1, s.trim);
      c.fillStyle = sp; c.fillRect(0, y, W, fh * 0.3);
      c.fillStyle = "rgba(220,238,250,0.5)"; c.fillRect(0, y + fh * 0.3, W, 1.6);
      for (let i = 0; i < cols; i++) {
        const x = i * cw + 2, ww = cw - 4, wy = y + fh * 0.3, wh = fh * 0.7 - 2;
        const lit = r() < 0.16, blind = r();
        // reflected sky: bright at the top, sea-dark below, and the
        // diagonal sweep is what sells it as glass rather than paint
        const g = c.createLinearGradient(x, wy, x + ww * 0.7, wy + wh);
        if (lit) { g.addColorStop(0, "#ffe0a0"); g.addColorStop(0.6, "#e8a94e"); g.addColorStop(1, "#9a6a30"); }
        else { g.addColorStop(0, s.glass); g.addColorStop(0.42, s.glass2); g.addColorStop(0.58, "#d9ecf6"); g.addColorStop(0.72, s.glass2); g.addColorStop(1, "#16242f"); }
        c.fillStyle = g; c.fillRect(x, wy, ww, wh);
        if (!lit && blind < 0.5) {                            // blinds, half of them crooked
          const bh = wh * (0.25 + r() * 0.6);
          c.fillStyle = "rgba(226,222,210,0.88)"; c.fillRect(x + 1, wy, ww - 2, bh);
          c.strokeStyle = "rgba(120,116,104,0.6)"; c.lineWidth = 1;
          for (let yy = wy + 3; yy < wy + bh; yy += 3.4) { c.beginPath(); c.moveTo(x + 1, yy); c.lineTo(x + ww - 1, yy + (r() - 0.5) * 1.6); c.stroke(); }
        }
        if (lit) {                                            // desks and a plant silhouette
          c.fillStyle = "rgba(60,38,16,0.75)";
          c.fillRect(x + 3, wy + wh * 0.68, ww * 0.55, wh * 0.3);
          c.fillRect(x + ww * 0.68, wy + wh * 0.5, 3, wh * 0.48);
          c.beginPath(); c.arc(x + ww * 0.72, wy + wh * 0.44, 6, 0, 7); c.fill();
        }
        c.fillStyle = "rgba(255,255,255,0.20)";               // one hard reflection streak
        c.beginPath(); c.moveTo(x + ww * 0.1, wy + wh); c.lineTo(x + ww * 0.55, wy);
        c.lineTo(x + ww * 0.72, wy); c.lineTo(x + ww * 0.3, wy + wh); c.closePath(); c.fill();
        c.strokeStyle = "rgba(10,16,22,0.9)"; c.lineWidth = 2; c.strokeRect(x, wy, ww, wh);
      }
      c.fillStyle = "#0d151d";                                // mullions
      for (let i = 0; i <= cols; i++) c.fillRect(i * cw - 1.6, y, 3.2, fh);
    }
    // podium: dark stone, a lit lobby, doors
    const gy = H - fh;
    c.fillStyle = "#232a31"; c.fillRect(0, gy, W, fh);
    speckleR(c, W, fh, 200, r, 0.06);
    const lg = c.createLinearGradient(0, gy, 0, H);
    lg.addColorStop(0, "#f7d894"); lg.addColorStop(1, "#8a6428");
    c.fillStyle = lg; c.fillRect(W * 0.14, gy + fh * 0.22, W * 0.72, fh * 0.78);
    c.fillStyle = "rgba(20,26,32,0.92)";
    for (let i = 0; i <= 6; i++) c.fillRect(W * 0.14 + i * W * 0.12 - 1.5, gy + fh * 0.22, 3, fh * 0.78);
    c.fillStyle = "rgba(255,255,255,0.22)";
    c.beginPath(); c.moveTo(W * 0.2, H); c.lineTo(W * 0.5, gy + fh * 0.22); c.lineTo(W * 0.62, gy + fh * 0.22); c.lineTo(W * 0.36, H); c.closePath(); c.fill();
    return;
  }

  if (styleName === "brick") drawBrick(c, W, H, r);
  else drawPlaster(c, W, H, r, s.base, styleName === "white" || styleName === "cream" ? 1 : 0.8);
  // a painted band at the top, the way half of Kariakoo is finished
  c.fillStyle = s.trim; c.fillRect(0, 0, W, Math.min(10, fh * 0.22));
  c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(0, Math.min(10, fh * 0.22), W, 3);
  const laundry = ["#c22e5c", "#f0ece2", "#38b6d8", "#e8b13a", "#16a34a", "#e86a1e"];
  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    const ground = f === floors - 1;
    // string course between floors with its shadow
    c.fillStyle = s.trim; c.fillRect(0, y + fh - 4, W, 4);
    c.fillStyle = "rgba(255,250,238,0.28)"; c.fillRect(0, y + fh - 6, W, 2);
    c.fillStyle = "rgba(40,32,24,0.30)"; c.fillRect(0, y, W, 3);
    for (let i = 0; i < cols; i++) {
      const x = i * cw + cw * 0.22, ww = cw * 0.56, wy = y + fh * 0.16, wh = fh * 0.58;
      const lit = r() < 0.15;
      // reveal: the wall is thick, so the opening has a lit side and a dark one
      c.fillStyle = "rgba(38,30,24,0.85)"; c.fillRect(x - 3, wy - 3, ww + 6, wh + 6);
      c.fillStyle = "rgba(255,244,222,0.5)"; c.fillRect(x - 3, wy - 3, 2.4, wh + 6);
      c.fillStyle = "rgba(20,16,12,0.6)"; c.fillRect(x - 3, wy - 3, ww + 6, 3);
      const g = c.createLinearGradient(x, wy, x + ww * 0.6, wy + wh);
      if (lit) { g.addColorStop(0, "#ffd98a"); g.addColorStop(0.65, "#e0a04a"); g.addColorStop(1, "#8a5c22"); }
      else { g.addColorStop(0, s.glass2); g.addColorStop(0.4, s.glass); g.addColorStop(0.62, "#b9d2de"); g.addColorStop(0.78, s.glass); g.addColorStop(1, "#141e26"); }
      c.fillStyle = g; c.fillRect(x, wy, ww, wh);
      // curtains: net, heavy drapes pulled to one side, or nothing
      const curt = r();
      if (curt < 0.34) {
        c.fillStyle = "rgba(242,236,224,0.82)"; c.fillRect(x, wy, ww, wh);
        c.strokeStyle = "rgba(160,150,132,0.55)"; c.lineWidth = 1.6;
        for (let px = x + 3; px < x + ww; px += 5) {
          c.beginPath(); c.moveTo(px, wy); c.quadraticCurveTo(px + 2, wy + wh / 2, px, wy + wh); c.stroke();
        }
        c.fillStyle = "rgba(90,76,60,0.35)"; c.fillRect(x, wy, ww, 4);
      } else if (curt < 0.62) {
        const col = laundry[Math.floor(r() * laundry.length)] as string;
        for (const sd of [0, 1]) {
          const dx = sd ? x + ww * 0.78 : x;
          c.fillStyle = col; c.globalAlpha = 0.9;
          c.beginPath(); c.moveTo(dx, wy);
          c.quadraticCurveTo(dx + (sd ? -ww * 0.06 : ww * 0.28), wy + wh * 0.5, dx + (sd ? ww * 0.22 : 0), wy + wh);
          c.lineTo(dx + (sd ? ww * 0.22 : ww * 0.2), wy); c.closePath(); c.fill();
          c.globalAlpha = 1;
        }
      } else if (!lit && r() < 0.5) {                         // a dark room with a ceiling fan
        c.fillStyle = "rgba(10,14,18,0.55)"; c.fillRect(x, wy, ww, wh);
        c.strokeStyle = "rgba(200,205,210,0.5)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x + ww / 2, wy); c.lineTo(x + ww / 2, wy + 7); c.stroke();
        c.beginPath(); c.ellipse(x + ww / 2, wy + 9, ww * 0.34, 3.4, 0, 0, 7); c.stroke();
      }
      if (lit && r() < 0.6) {                                 // somebody home
        c.fillStyle = "rgba(52,32,14,0.8)";
        const px = x + ww * (0.3 + r() * 0.4);
        c.beginPath(); c.arc(px, wy + wh * 0.62, 4.4, 0, 7); c.fill();
        c.fillRect(px - 5, wy + wh * 0.68, 10, wh * 0.32);
      }
      // frame, mullions, one casement open to the breeze
      c.strokeStyle = r() < 0.6 ? "#e8e2d4" : "#3a4046"; c.lineWidth = 3;
      c.strokeRect(x + 1, wy + 1, ww - 2, wh - 2);
      c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(x + ww / 2, wy); c.lineTo(x + ww / 2, wy + wh); c.stroke();
      c.beginPath(); c.moveTo(x, wy + wh * 0.32); c.lineTo(x + ww, wy + wh * 0.32); c.stroke();
      if (r() < 0.2) {
        c.fillStyle = "rgba(12,16,20,0.85)"; c.fillRect(x + ww / 2 + 2, wy + wh * 0.34, ww / 2 - 4, wh * 0.64);
        c.fillStyle = "rgba(190,220,238,0.5)";
        c.beginPath(); c.moveTo(x + ww / 2 + 2, wy + wh * 0.34); c.lineTo(x + ww + 7, wy + wh * 0.4);
        c.lineTo(x + ww + 7, wy + wh * 0.94); c.lineTo(x + ww / 2 + 2, wy + wh); c.closePath(); c.fill();
      }
      c.fillStyle = "rgba(255,255,255,0.16)";
      c.beginPath(); c.moveTo(x, wy + wh); c.lineTo(x + ww * 0.42, wy); c.lineTo(x + ww * 0.6, wy); c.lineTo(x + ww * 0.2, wy + wh); c.closePath(); c.fill();
      // sill, and the streak the rain draws under it
      c.fillStyle = "#d8d0c0"; c.fillRect(x - 4, wy + wh + 2, ww + 8, 3.4);
      c.fillStyle = "rgba(40,32,24,0.5)"; c.fillRect(x - 4, wy + wh + 5.4, ww + 8, 2);
      const st = c.createLinearGradient(0, wy + wh + 6, 0, wy + wh + 6 + fh * 0.5);
      st.addColorStop(0, `rgba(70,62,50,${0.2 + r() * 0.22})`); st.addColorStop(1, "rgba(70,62,50,0)");
      c.fillStyle = st; c.fillRect(x + 2, wy + wh + 6, ww - 4, fh * 0.5);
      if (s.balcony && !ground && r() > 0.42) {
        const by = wy + wh * 0.52, bh = wh * 0.62;
        c.fillStyle = "rgba(30,26,22,0.35)"; c.fillRect(x - 7, by + bh, ww + 14, 5);   // slab shadow
        c.fillStyle = "#cfc6b4"; c.fillRect(x - 7, by + bh - 3, ww + 14, 4);
        c.strokeStyle = "rgba(36,40,46,0.92)"; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(x - 7, by); c.lineTo(x + ww + 7, by); c.stroke();
        c.lineWidth = 1.6;
        for (let b = 0; b <= 9; b++) {
          const bx = x - 7 + b * (ww + 14) / 9;
          c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by + bh - 3); c.stroke();
        }
        if (r() < 0.42) {                                     // laundry day
          let lx = x - 4;
          while (lx < x + ww - 6) {
            const lw = 8 + r() * 10, lh = 9 + r() * 13;
            c.fillStyle = laundry[Math.floor(r() * laundry.length)] as string;
            c.beginPath();
            c.moveTo(lx, by + 1); c.lineTo(lx + lw, by + 1 + (r() - 0.5) * 2);
            c.quadraticCurveTo(lx + lw / 2, by + lh + 3, lx + lw * 0.85, by + lh);
            c.quadraticCurveTo(lx + lw * 0.4, by + lh - 3, lx, by + lh * 0.9);
            c.closePath(); c.fill();
            c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(lx + lw * 0.45, by + 1, 2.4, lh - 2);
            lx += lw + 3;
          }
        } else if (r() < 0.4) {                               // a plant in a paint bucket
          c.fillStyle = "#c2502e"; c.fillRect(x + ww - 4, by + bh - 12, 9, 9);
          c.strokeStyle = "#2e6b34"; c.lineWidth = 2.4; c.lineCap = "round";
          for (let k = 0; k < 7; k++) {
            c.beginPath(); c.moveTo(x + ww + 0.5, by + bh - 12);
            c.quadraticCurveTo(x + ww + (r() - 0.5) * 16, by + bh - 22, x + ww + (r() - 0.5) * 24, by + bh - 26 - r() * 8);
            c.stroke();
          }
        }
      }
      if (s.ac && r() > 0.5) {
        const ax = x + ww - 13, ay = wy + wh + 8;
        c.fillStyle = "rgba(30,26,22,0.4)"; c.fillRect(ax + 2, ay + 3, 16, 11);
        c.fillStyle = "#dcdad2"; c.fillRect(ax, ay, 16, 11);
        c.strokeStyle = "#8d8d86"; c.lineWidth = 1.2; c.strokeRect(ax, ay, 16, 11);
        c.fillStyle = "#6e7276"; c.beginPath(); c.arc(ax + 6, ay + 5.5, 4.2, 0, 7); c.fill();
        c.strokeStyle = "#3c4044";
        for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); c.beginPath(); c.moveTo(ax + 6, ay + 5.5); c.lineTo(ax + 6 + Math.cos(a) * 4, ay + 5.5 + Math.sin(a) * 4); c.stroke(); }
        for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(ax + 12, ay + 2 + k * 2.4); c.lineTo(ax + 15, ay + 2 + k * 2.4); c.stroke(); }
        const drip = c.createLinearGradient(0, ay + 11, 0, ay + 11 + fh * 0.7);
        drip.addColorStop(0, "rgba(90,96,88,0.5)"); drip.addColorStop(1, "rgba(90,96,88,0)");
        c.fillStyle = drip; c.fillRect(ax + 3, ay + 11, 3, fh * 0.7);
      }
      if (ground && r() < 0.55) {                             // security grilles downstairs
        c.strokeStyle = "rgba(28,32,38,0.9)"; c.lineWidth = 2;
        for (let b = 0; b <= 5; b++) { c.beginPath(); c.moveTo(x + b * ww / 5, wy - 2); c.lineTo(x + b * ww / 5, wy + wh + 2); c.stroke(); }
        c.beginPath(); c.moveTo(x - 2, wy + wh / 2); c.lineTo(x + ww + 2, wy + wh / 2); c.stroke();
      }
    }
  }
  // downpipe, meter box and the splash zone at the bottom
  const px = 6 + r() * (W - 12);
  c.fillStyle = "rgba(52,56,60,0.9)"; c.fillRect(px, 0, 4.4, H);
  c.fillStyle = "rgba(220,228,234,0.35)"; c.fillRect(px, 0, 1.4, H);
  for (let y = 30; y < H; y += fh) { c.fillStyle = "#2c3034"; c.fillRect(px - 1.5, y, 7.4, 3); }
  c.fillStyle = "#4a5158"; c.fillRect(W * 0.72, H - fh * 0.62, 15, 20);
  c.fillStyle = "#d8e2ea"; c.beginPath(); c.arc(W * 0.72 + 7.5, H - fh * 0.62 + 8, 4.6, 0, 7); c.fill();
  const g2 = c.createLinearGradient(0, H - fh * 1.1, 0, H);
  g2.addColorStop(0, "rgba(24,20,16,0)"); g2.addColorStop(1, "rgba(24,20,16,0.42)");
  c.fillStyle = g2; c.fillRect(0, H - fh * 1.1, W, fh * 1.1);
}

// =====================================================================
// VEHICLES — the detail group: cabin, trim, exhaust, wipers
// One group per car, hidden past 55m by the game's LOD sweep, so a
// daladala across town costs what it always did and the car beside
// you has seats, a dashboard and somebody's steering wheel.
// =====================================================================
let carGlass: THREE.MeshPhysicalMaterial | null = null;
export function carGlassMaterial(): THREE.MeshPhysicalMaterial {
  if (!carGlass) carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1a2e3c, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.5,
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide,
  });
  return carGlass;
}
export function carDetailGroup(o: {
  len: number; width: number; cabinW: number; kind: string;
  cabinTop: number; cabinFront: number; cabinRear: number; beltY: number;
  trim: THREE.Material; chrome: THREE.Material; paint: THREE.Material;
}): THREE.Group {
  const g = new THREE.Group();
  g.name = "detail11";
  const seatM = new THREE.MeshStandardMaterial({ map: seatTexR(o.kind === "sports" ? 0x3a1c22 : 0x2c2f36), roughness: 0.92 });
  const dashM = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.85 });
  const rows = o.kind === "pickup" || o.kind === "sports" ? [0.1] : [0.28, -0.78];
  const seatParts: GeoPart[] = [];
  for (const rz of rows) for (const sx of [-0.42, 0.42]) {
    if (rz < 0 && sx < 0) {                                    // rear bench instead of two chairs
      seatParts.push(
        { geo: new THREE.BoxGeometry(1.3, 0.16, 0.55), y: o.beltY - 0.32, z: rz + 0.1 },
        { geo: new THREE.BoxGeometry(1.3, 0.72, 0.15), y: o.beltY + 0.02, z: rz - 0.22, rx: -0.14 },
      );
      continue;
    }
    if (rz < 0) continue;
    seatParts.push(
      { geo: new THREE.BoxGeometry(0.56, 0.15, 0.56), x: sx, y: o.beltY - 0.34, z: rz },
      { geo: new THREE.BoxGeometry(0.56, 0.78, 0.15), x: sx, y: o.beltY + 0.04, z: rz - 0.3, rx: -0.17 },
      { geo: new THREE.BoxGeometry(0.3, 0.2, 0.11), x: sx, y: o.beltY + 0.52, z: rz - 0.37, rx: -0.17 },
    );
  }
  g.add(new THREE.Mesh(mergeGeos(seatParts), seatM));
  const dashZ = o.cabinFront - 0.32;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(o.cabinW - 0.14, 0.3, 0.42), dashM);
  dash.position.set(0, o.beltY + 0.02, dashZ); g.add(dash);
  const dashFace = new THREE.Mesh(new THREE.PlaneGeometry(o.cabinW - 0.2, 0.3),
    new THREE.MeshStandardMaterial({ map: dashTexR(), roughness: 0.7, emissive: 0xffffff, emissiveMap: dashTexR(), emissiveIntensity: 0.35 }));
  dashFace.position.set(0, o.beltY + 0.04, dashZ - 0.22); dashFace.rotation.y = Math.PI; dashFace.rotation.x = 0.18;
  g.add(dashFace);
  // steering wheel on the right, the way Tanzania drives
  const wheelG = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 7, 20), dashM);
  wheelG.add(rim);
  wheelG.add(new THREE.Mesh(mergeGeos([
    { geo: new THREE.BoxGeometry(0.36, 0.045, 0.03), y: -0.02 },
    { geo: new THREE.BoxGeometry(0.05, 0.17, 0.03), y: -0.1 },
    { geo: new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10), rx: Math.PI / 2 },
    { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.3, 7), z: 0.16, rx: Math.PI / 2 },
  ]), dashM));
  wheelG.position.set(0.42, o.beltY + 0.14, dashZ - 0.34);
  wheelG.rotation.x = -0.42;
  wheelG.name = "steering11";
  g.add(wheelG);
  const console1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.9), dashM);
  console1.position.set(0, o.beltY - 0.2, dashZ - 0.7); g.add(console1);
  const mirrorIn = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.02), o.chrome);
  mirrorIn.position.set(0, o.cabinTop - 0.14, o.cabinFront - 0.42); g.add(mirrorIn);

  // pillars and window chrome: the glass stops being one bubble
  const pillarParts: GeoPart[] = [];
  for (const sx of [-1, 1]) {
    const x = sx * (o.cabinW / 2 + 0.012);
    const hgt = o.cabinTop - o.beltY;
    pillarParts.push(
      { geo: new THREE.BoxGeometry(0.03, hgt, 0.09), x, y: o.beltY + hgt / 2, z: o.cabinFront - 0.62, rx: 0.5 },
      { geo: new THREE.BoxGeometry(0.03, hgt * 1.02, 0.07), x, y: o.beltY + hgt / 2, z: -0.18 },
      { geo: new THREE.BoxGeometry(0.03, hgt, 0.13), x, y: o.beltY + hgt / 2, z: o.cabinRear + 0.34, rx: -0.55 },
      { geo: new THREE.BoxGeometry(0.025, 0.035, o.cabinFront - o.cabinRear - 0.5), x, y: o.beltY + 0.02, z: (o.cabinFront + o.cabinRear) / 2 },
      // side crease, door shut lines and a sill
      { geo: new THREE.BoxGeometry(0.02, 0.03, o.len * 0.72), x: sx * (o.width / 2 + 0.015), y: o.beltY - 0.3, z: -0.1 },
      { geo: new THREE.BoxGeometry(0.02, 0.62, 0.025), x: sx * (o.width / 2 + 0.012), y: o.beltY - 0.34, z: 0.72 },
      { geo: new THREE.BoxGeometry(0.02, 0.62, 0.025), x: sx * (o.width / 2 + 0.012), y: o.beltY - 0.34, z: -0.28 },
      { geo: new THREE.BoxGeometry(0.06, 0.14, o.len * 0.6), x: sx * (o.width / 2 - 0.02), y: 0.24, z: 0 },
    );
  }
  g.add(new THREE.Mesh(mergeGeos(pillarParts), o.trim));
  // mirror glass, wipers, antenna, exhaust, tow eye, fuel flap
  const chromeParts: GeoPart[] = [];
  for (const sx of [-1, 1]) {
    chromeParts.push({
      geo: new THREE.BoxGeometry(0.02, 0.13, 0.2),
      x: sx * (o.cabinW / 2 + 0.16), y: 1.18, z: o.cabinFront - 0.55 - 0.02,
    });
  }
  chromeParts.push(
    { geo: new THREE.CylinderGeometry(0.045, 0.05, 0.22, 10), x: o.width * 0.32, y: 0.24, z: -o.len / 2 - 0.04, rx: Math.PI / 2 },
    ...(o.kind === "sports" ? [{ geo: new THREE.CylinderGeometry(0.045, 0.05, 0.22, 10), x: -o.width * 0.32, y: 0.24, z: -o.len / 2 - 0.04, rx: Math.PI / 2 }] : []),
  );
  g.add(new THREE.Mesh(mergeGeos(chromeParts), o.chrome));
  const darkParts: GeoPart[] = [
    { geo: new THREE.CylinderGeometry(0.008, 0.014, 0.42, 5), x: o.width * 0.3, y: o.cabinTop + 0.18, z: o.cabinRear + 0.5, rx: -0.3 },
    { geo: new THREE.CircleGeometry(0.09, 12), x: o.width / 2 + 0.02, y: o.beltY - 0.12, z: o.cabinRear + 0.1, ry: Math.PI / 2 },
  ];
  for (const sx of [-0.4, 0.35])                               // wipers parked at the screen base
    darkParts.push({
      geo: new THREE.BoxGeometry(0.55, 0.02, 0.035),
      x: sx, y: o.beltY + 0.1, z: o.cabinFront + 0.06, rz: sx < 0 ? 0.1 : -0.06, rx: 0.5,
    });
  g.add(new THREE.Mesh(mergeGeos(darkParts), o.trim));
  // front and rear bumper intakes with fog lamps
  const intake = new THREE.Mesh(new THREE.BoxGeometry(o.width * 0.72, 0.17, 0.06), o.trim);
  intake.position.set(0, 0.34, o.len / 2 + 0.05); g.add(intake);
  for (const sx of [-1, 1]) {
    const fog = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12),
      new THREE.MeshStandardMaterial({ color: 0xdfe9ee, roughness: 0.15, emissive: 0xfff3cf, emissiveIntensity: 0.15 }));
    fog.position.set(sx * o.width * 0.38, 0.34, o.len / 2 + 0.09); g.add(fog);
  }
  return g;
}
