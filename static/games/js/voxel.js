// Block models and scene helpers shared by the valley and the games.
import * as THREE from '../vendor/three.module.min.js';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const mats = new Map();
export const mat = c => {
  if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c }));
  return mats.get(c);
};
// w,h,d = size; x,y,z = centre
export function box(parent, w, h, d, x, y, z, color) {
  const m = new THREE.Mesh(BOX, typeof color === 'object' ? color : mat(color));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

const blobMat = new THREE.MeshBasicMaterial({ color: 0x123018, transparent: true, opacity: 0.22, depthWrite: false });
const blobGeo = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
export function shadow(parent, r, x = 0, z = 0, y = 0.02) {
  const m = new THREE.Mesh(blobGeo, blobMat);
  m.scale.set(r, 1, r);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// ----- Animals: all face +z, stand on y = 0 -----
function eyes(h, w, y, z, s = 0.09) {
  for (const x of [-w, w]) {
    box(h, s * 1.5, s * 1.7, 0.02, x, y, z, 0xffffff);
    box(h, s, s * 1.2, 0.03, x, y - 0.01, z + 0.01, 0x1b1b2b);
  }
}
function quad(o) {
  const g = new THREE.Group(), [w, h, l] = o.body, lh = o.leg;
  g.legs = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Group();
    p.position.set(sx * (w / 2 - 0.13), lh, sz * (l / 2 - 0.15));
    box(p, 0.22, lh, 0.22, 0, -lh / 2, 0, o.legC ?? o.c);
    box(p, 0.24, 0.1, 0.24, 0, -lh + 0.05, 0, o.hoof ?? o.legC ?? o.c);
    p.phase = sx * sz;
    g.add(p); g.legs.push(p);
  }
  box(g, w, h, l, 0, lh + h / 2, 0, o.c);
  if (o.belly) box(g, w * 0.7, h * 0.5, l * 0.9, 0, lh + h * 0.22, 0, o.belly);
  const [hw, hh, hd] = o.head, H = new THREE.Group();
  H.position.set(0, lh + h + (o.up ?? 0), l / 2 + hd * 0.2);
  box(H, hw, hh, hd, 0, 0, 0, o.hc ?? o.c);
  eyes(H, hw * 0.28, hh * 0.12, hd / 2 + 0.005);
  g.add(H); g.head = H; g.headTop = hh / 2;
  o.more?.(g, H, { w, h, l, lh, hw, hh, hd });
  return g;
}
function bird(o) {
  const g = new THREE.Group(), [w, h, d] = o.body;
  g.legs = [];
  for (const sx of [-1, 1]) {
    const p = new THREE.Group();
    p.position.set(sx * w * 0.24, 0.2, 0);
    box(p, 0.12, 0.2, 0.12, 0, -0.1, 0, o.feet);
    box(p, 0.22, 0.07, 0.32, 0, -0.17, 0.08, o.feet);
    p.phase = sx; g.add(p); g.legs.push(p);
  }
  box(g, w, h, d, 0, 0.2 + h / 2, 0, o.c);
  box(g, w * 0.72, h * 0.7, 0.05, 0, 0.2 + h * 0.4, d / 2 + 0.02, o.belly);
  for (const sx of [-1, 1]) box(g, 0.12, h * 0.6, d * 0.7, sx * (w / 2 + 0.05), 0.2 + h * 0.52, 0, o.wing);
  const [hw, hh, hd] = o.head, H = new THREE.Group();
  H.position.set(0, 0.2 + h + hh / 2 - 0.05, 0.04);
  box(H, hw, hh, hd, 0, 0, 0, o.hc ?? o.c);
  o.face?.(H, hw, hh, hd);
  eyes(H, hw * 0.25, hh * 0.1, hd / 2 + 0.05, o.eye ?? 0.09);
  box(H, 0.16, 0.12, 0.2, 0, -hh * 0.18, hd / 2 + 0.1, o.beak);
  g.add(H); g.head = H; g.headTop = hh / 2;
  return g;
}
const ears = (H, x, y, w, h, c, inner) => {
  for (const s of [-1, 1]) {
    box(H, w, h, 0.12, s * x, y, 0, c);
    if (inner) box(H, w * 0.5, h * 0.7, 0.02, s * x, y, 0.07, inner);
  }
};
const snout = (H, w, h, d, y, z, c, nose) => {
  box(H, w, h, d, 0, y, z + d / 2, c);
  if (nose) box(H, w * 0.4, h * 0.4, 0.04, 0, y + h * 0.25, z + d + 0.01, nose);
};

const MODELS = {
  chicken: () => bird({ body: [0.62, 0.6, 0.75], c: 0xffffff, belly: 0xfff3d6, wing: 0xf1e7d2, feet: 0xffa21f, beak: 0xffa21f, head: [0.42, 0.45, 0.4], eye: 0.07,
    face: (H, w, h) => { box(H, 0.12, 0.2, 0.3, 0, h / 2 + 0.08, 0, 0xf0392b); box(H, 0.12, 0.15, 0.08, 0, -h * 0.5, 0.24, 0xf0392b); } }),
  duck: () => {
    const g = bird({ body: [0.66, 0.56, 0.84], c: 0xb9a58c, belly: 0x8a5a3a, wing: 0x8f7d68, feet: 0xff8a1f, beak: 0xffc21f, head: [0.48, 0.48, 0.48], hc: 0x1f9d55,
      face: (H, w, h, d) => { box(H, 0.3, 0.08, 0.3, 0, -0.1, d / 2 + 0.13, 0xffc21f); box(H, w + 0.03, 0.08, d + 0.03, 0, -h / 2 + 0.04, 0, 0xffffff); } });
    for (const s of [-1, 1]) box(g, 0.05, 0.12, 0.26, s * 0.42, 0.46, -0.12, 0x2f6bff);
    const t = box(g, 0.3, 0.14, 0.3, 0, 0.62, -0.5, 0xffffff); t.rotation.x = 0.5;
    return g;
  },
  rabbit: () => quad({ body: [0.55, 0.5, 0.75], leg: 0.22, c: 0xe9dccb, belly: 0xffffff, head: [0.5, 0.45, 0.42], up: 0.1,
    more: (g, H, m) => { ears(H, 0.13, 0.5, 0.14, 0.6, 0xe9dccb, 0xffa9bd); box(H, 0.1, 0.07, 0.04, 0, -0.06, m.hd / 2 + 0.02, 0xff7f9f); box(g, 0.24, 0.24, 0.2, 0, m.lh + 0.35, -m.l / 2 - 0.08, 0xffffff); } }),
  sheep: () => quad({ body: [0.95, 0.8, 1.15], leg: 0.34, c: 0xfaf6ee, legC: 0x3f3a44, head: [0.5, 0.52, 0.45], hc: 0x3f3a44,
    more: (g, H) => { box(H, 0.56, 0.22, 0.4, 0, 0.3, -0.05, 0xfaf6ee); ears(H, 0.33, 0.08, 0.18, 0.12, 0x3f3a44); } }),
  fox: () => quad({ body: [0.55, 0.5, 1], leg: 0.32, c: 0xff7a21, legC: 0x5a2d16, belly: 0xffffff, head: [0.58, 0.48, 0.45], up: 0.08,
    more: (g, H, m) => { snout(H, 0.26, 0.18, 0.24, -0.12, m.hd / 2, 0xffffff, 0x1b1b2b); ears(H, 0.19, 0.34, 0.17, 0.24, 0xff7a21, 0x5a2d16);
      const t = box(g, 0.26, 0.26, 0.6, 0, m.lh + 0.42, -m.l / 2 - 0.25, 0xff7a21); t.rotation.x = 0.4; box(g, 0.22, 0.22, 0.2, 0, m.lh + 0.58, -m.l / 2 - 0.58, 0xffffff); } }),
  cow: () => quad({ body: [0.95, 0.8, 1.4], leg: 0.42, c: 0xffffff, hoof: 0x3b3340, head: [0.62, 0.58, 0.5], up: 0.06,
    more: (g, H, m) => { snout(H, 0.5, 0.26, 0.12, -0.17, m.hd / 2, 0xffb3c4, 0xd57c92); ears(H, 0.42, 0.12, 0.22, 0.14, 0x3b3340); for (const s of [-1, 1]) box(H, 0.09, 0.2, 0.09, s * 0.2, 0.38, 0, 0xf2dfae);
      box(g, 0.98, 0.4, 0.42, 0, m.lh + 0.62, 0.15, 0x3b3340); box(g, 0.98, 0.34, 0.3, 0, m.lh + 0.35, -0.45, 0x3b3340); } }),
  panda: () => quad({ body: [0.95, 0.8, 1.1], leg: 0.32, c: 0xffffff, legC: 0x24242e, head: [0.8, 0.68, 0.55], up: 0.1,
    more: (g, H, m) => { ears(H, 0.32, 0.4, 0.22, 0.2, 0x24242e); for (const s of [-1, 1]) box(H, 0.24, 0.26, 0.01, s * 0.22, 0.06, m.hd / 2, 0x24242e); box(H, 0.14, 0.09, 0.06, 0, -0.12, m.hd / 2 + 0.02, 0x24242e); box(g, 0.98, 0.83, 0.32, 0, m.lh + 0.4, 0.3, 0x24242e); } }),
  deer: () => quad({ body: [0.6, 0.6, 1.1], leg: 0.65, c: 0xb9713a, belly: 0xf3dcbb, hoof: 0x4b2c17, head: [0.42, 0.44, 0.45], up: 0.32,
    more: (g, H, m) => { box(g, 0.28, 0.6, 0.28, 0, m.lh + m.h + 0.05, m.l / 2 - 0.08, 0xb9713a); snout(H, 0.24, 0.2, 0.18, -0.08, m.hd / 2, 0xf3dcbb, 0x2b1a12); ears(H, 0.28, 0.14, 0.2, 0.12, 0xb9713a);
      for (const s of [-1, 1]) { box(H, 0.07, 0.5, 0.07, s * 0.15, 0.45, -0.05, 0xf2dfae); box(H, 0.24, 0.07, 0.07, s * 0.26, 0.5, -0.05, 0xf2dfae); box(H, 0.07, 0.2, 0.07, s * 0.36, 0.6, -0.05, 0xf2dfae); } } }),
  owl: () => bird({ body: [0.75, 0.75, 0.6], c: 0x9a6a3c, belly: 0xf0d6a6, wing: 0x7a4f29, feet: 0xffa21f, beak: 0xffb52e, head: [0.75, 0.52, 0.55], eye: 0.13,
    face: (H, w, h, d) => { ears(H, 0.27, h / 2 + 0.08, 0.14, 0.2, 0x7a4f29); for (const s of [-1, 1]) box(H, 0.32, 0.34, 0.05, s * 0.18, 0.04, d / 2 + 0.01, 0xf0d6a6); } }),
  penguin: () => bird({ body: [0.7, 0.8, 0.6], c: 0x26324f, belly: 0xffffff, wing: 0x1a2440, feet: 0xffa21f, beak: 0xffa21f, head: [0.6, 0.48, 0.52],
    face: (H, w, h, d) => box(H, 0.46, 0.3, 0.04, 0, -0.02, d / 2 + 0.01, 0xffffff) }),
  lion: () => quad({ body: [0.8, 0.7, 1.3], leg: 0.42, c: 0xffc53a, belly: 0xffe7a3, head: [0.6, 0.56, 0.5], up: 0.2,
    more: (g, H, m) => { box(H, 1.05, 1.05, 0.32, 0, 0, -0.16, 0xe8761a); box(H, 0.84, 1.24, 0.24, 0, 0, -0.18, 0xe8761a); snout(H, 0.32, 0.22, 0.14, -0.13, m.hd / 2, 0xffe7a3, 0x5a2d16);
      const t = box(g, 0.1, 0.1, 0.7, 0, m.lh + 0.7, -m.l / 2 - 0.25, 0xffc53a); t.rotation.x = 0.5; box(g, 0.22, 0.22, 0.22, 0, m.lh + 0.9, -m.l / 2 - 0.58, 0xe8761a); } }),
  dragon: () => quad({ body: [0.8, 0.75, 1.35], leg: 0.4, c: 0x8d4bff, belly: 0xffd84a, head: [0.64, 0.56, 0.6], up: 0.28,
    more: (g, H, m) => { box(g, 0.36, 0.5, 0.36, 0, m.lh + m.h + 0.05, m.l / 2 - 0.05, 0x8d4bff); snout(H, 0.42, 0.26, 0.24, -0.12, m.hd / 2, 0xa974ff, 0x4a1fa8); for (const s of [-1, 1]) { box(H, 0.1, 0.32, 0.1, s * 0.2, 0.4, -0.12, 0xffd84a);
      const wg = box(g, 0.95, 0.08, 0.65, s * 0.8, m.lh + 0.95, -0.05, 0xff5a8a); wg.rotation.z = s * 0.5; }
      for (const z of [0.3, -0.05, -0.4]) box(g, 0.12, 0.2, 0.18, 0, m.lh + m.h + 0.1, z, 0xffd84a); box(g, 0.28, 0.28, 0.6, 0, m.lh + 0.3, -m.l / 2 - 0.28, 0x8d4bff); box(g, 0.16, 0.16, 0.4, 0, m.lh + 0.3, -m.l / 2 - 0.72, 0xffd84a); } }),
  robodog: () => quad({ body: [0.6, 0.5, 1], leg: 0.34, c: 0xdfe7f2, legC: 0x5c6d8c, belly: 0x2fd3e8, head: [0.62, 0.5, 0.45], hc: 0xdfe7f2, up: 0.16,
    more: (g, H, m) => { ears(H, 0.35, 0.02, 0.12, 0.36, 0x2f7bff); snout(H, 0.3, 0.18, 0.16, -0.12, m.hd / 2, 0x5c6d8c, 0x1b1b2b); box(H, 0.05, 0.26, 0.05, 0, 0.36, 0, 0x5c6d8c); box(H, 0.13, 0.13, 0.13, 0, 0.52, 0, 0xff4a3d); box(g, 0.1, 0.4, 0.1, 0, m.lh + 0.6, -m.l / 2, 0x2f7bff); } }),
  robocat: () => quad({ body: [0.52, 0.46, 0.95], leg: 0.36, c: 0xb58cff, legC: 0x4b3a86, belly: 0xffd02b, head: [0.62, 0.5, 0.42], up: 0.14,
    more: (g, H, m) => { ears(H, 0.21, 0.35, 0.18, 0.22, 0xb58cff, 0xff8fc0); box(H, 0.1, 0.07, 0.05, 0, -0.08, m.hd / 2 + 0.02, 0xff5a8a); for (const s of [-1, 1]) for (const y of [-0.08, -0.16]) box(H, 0.24, 0.025, 0.02, s * 0.32, y, m.hd / 2 + 0.03, 0x4b3a86);
      box(g, 0.1, 0.62, 0.1, 0, m.lh + 0.68, -m.l / 2, 0x4b3a86); box(g, 0.16, 0.16, 0.16, 0, m.lh + 1.05, -m.l / 2, 0x2fe3ff); box(g, 0.3, 0.12, 0.3, 0, m.lh + m.h + 0.05, -0.1, 0xffd02b); } }),
  seal: () => quad({ body: [0.78, 0.5, 1.35], leg: 0.1, c: 0x6f87a8, legC: 0x566c8c, belly: 0xc9d8ea, head: [0.54, 0.48, 0.46], up: 0.08,
    more: (g, H, m) => { snout(H, 0.34, 0.2, 0.14, -0.1, m.hd / 2, 0xc9d8ea, 0x1b1b2b); for (const s of [-1, 1]) { const f = box(g, 0.5, 0.08, 0.34, s * 0.55, 0.12, 0.3, 0x566c8c); f.rotation.y = s * 0.4; box(g, 0.3, 0.08, 0.36, s * 0.18, 0.14, -m.l / 2 - 0.14, 0x566c8c); } } }),
  polarbear: () => quad({ body: [1, 0.85, 1.45], leg: 0.42, c: 0xfff3d9, hoof: 0xe2cfa8, head: [0.66, 0.56, 0.5], up: 0.08,
    more: (g, H, m) => { snout(H, 0.34, 0.24, 0.22, -0.1, m.hd / 2, 0xffffff, 0x1b1b2b); ears(H, 0.25, 0.33, 0.17, 0.16, 0xfff3d9, 0xf0c0a8); box(g, 0.72, 0.16, 0.5, 0, m.lh + m.h - 0.02, m.l / 2 - 0.12, 0xe02d4f); box(g, 0.2, 0.5, 0.08, 0.26, m.lh + m.h - 0.28, m.l / 2 + 0.05, 0xe02d4f); } }),
  husky: () => quad({ body: [0.6, 0.55, 1.05], leg: 0.44, c: 0x5d6f8c, legC: 0xffffff, belly: 0xffffff, head: [0.58, 0.48, 0.45], up: 0.12,
    more: (g, H, m) => { box(H, 0.5, 0.26, 0.02, 0, -0.1, m.hd / 2, 0xffffff); snout(H, 0.26, 0.18, 0.22, -0.12, m.hd / 2, 0xffffff, 0x1b1b2b); ears(H, 0.19, 0.34, 0.16, 0.24, 0x5d6f8c, 0xffffff);
      const t = box(g, 0.2, 0.55, 0.22, 0, m.lh + 0.72, -m.l / 2 - 0.08, 0x5d6f8c); t.rotation.x = 0.3; box(g, 0.18, 0.18, 0.26, 0, m.lh + 0.96, -m.l / 2 + 0.06, 0xffffff); } }),
  yeti: () => {
    const g = bird({ body: [1.05, 1.05, 0.75], c: 0xf2fbff, belly: 0xc4e6fb, wing: 0xdff2fd, feet: 0x58a6dd, beak: 0x3c86bd, head: [0.82, 0.66, 0.6], eye: 0.12,
      face: (H, w, h, d) => { box(H, 0.6, 0.42, 0.05, 0, -0.03, d / 2 + 0.01, 0x7cc3f0); for (const s of [-1, 1]) { box(H, 0.14, 0.26, 0.14, s * 0.3, h / 2 + 0.1, 0, 0xffd98a); box(H, 0.1, 0.1, 0.05, s * 0.1, -0.24, d / 2 + 0.05, 0xffffff); } } });
    for (const s of [-1, 1]) { const a = box(g, 0.26, 0.85, 0.3, s * 0.74, 1.15, 0.05, 0xf2fbff); a.rotation.z = s * 2.6; box(g, 0.28, 0.2, 0.32, s * 0.96, 1.6, 0.05, 0x58a6dd); }
    return g;
  },
  robodino: () => quad({ body: [0.66, 0.62, 1.15], leg: 0.44, c: 0x2fc7a4, legC: 0x1b7f74, belly: 0xffd02b, head: [0.56, 0.48, 0.62], up: 0.42,
    more: (g, H, m) => { box(g, 0.3, 0.7, 0.3, 0, m.lh + m.h + 0.1, m.l / 2 - 0.08, 0x2fc7a4); snout(H, 0.44, 0.24, 0.22, -0.1, m.hd / 2, 0x7ce8cf, 0x1b7f74); box(H, 0.05, 0.2, 0.05, 0, 0.34, 0, 0x33415f); box(H, 0.14, 0.14, 0.14, 0, 0.48, 0, 0xff5a2b);
      for (const [z, k] of [[0.3, 0.2], [0, 0.32], [-0.32, 0.22]]) box(g, 0.12, k, 0.24, 0, m.lh + m.h + k / 2, z, 0xff5a2b); box(g, 0.34, 0.32, 0.5, 0, m.lh + 0.34, -m.l / 2 - 0.22, 0x2fc7a4); box(g, 0.2, 0.2, 0.42, 0, m.lh + 0.4, -m.l / 2 - 0.62, 0x1b7f74); } }),
  parrot: () => {
    const g = bird({ body: [0.6, 0.72, 0.52], c: 0xf0392b, belly: 0xffd02b, wing: 0x2f7bff, feet: 0x5f6b7f, beak: 0x2b2b38, head: [0.56, 0.5, 0.5], eye: 0.09,
      face: (H, w, h, d) => { box(H, 0.48, 0.24, 0.04, 0, 0.04, d / 2 + 0.01, 0xffffff); box(H, 0.14, 0.24, 0.3, 0, h / 2 + 0.08, -0.05, 0xff8a1f); } });
    for (const s of [-1, 1]) box(g, 0.13, 0.2, 0.36, s * 0.36, 0.42, -0.02, 0x34c759);
    [[-0.13, 0x2f7bff], [0.13, 0xf0392b]].forEach(([x, c]) => { const t = box(g, 0.18, 0.1, 0.7, x, 0.3, -0.5, c); t.rotation.x = 0.5; });
    return g;
  },
  frog: () => quad({ body: [0.72, 0.4, 0.7], leg: 0.18, c: 0x3fd14a, legC: 0x2aa838, hoof: 0xff8a1f, belly: 0xe9ff9a, head: [0.7, 0.36, 0.42], up: 0.06,
    more: (g, H, m) => { for (const s of [-1, 1]) { box(H, 0.22, 0.22, 0.22, s * 0.22, 0.24, 0.06, 0x3fd14a); box(H, 0.16, 0.16, 0.04, s * 0.22, 0.26, 0.18, 0xffffff); box(H, 0.08, 0.1, 0.03, s * 0.22, 0.26, 0.205, 0x1b1b2b); box(g, 0.24, 0.24, 0.42, s * 0.42, 0.26, -0.2, 0x2aa838); } box(H, 0.5, 0.05, 0.02, 0, -0.08, m.hd / 2 + 0.01, 0x1f7a2b); } }),
  crocodile: () => quad({ body: [0.74, 0.42, 1.4], leg: 0.2, c: 0x4f9b3a, legC: 0x3d7d2c, belly: 0xd9e89a, head: [0.56, 0.36, 0.46], up: -0.06,
    more: (g, H, m) => { box(H, 0.48, 0.16, 0.6, 0, -0.04, m.hd / 2 + 0.28, 0x5aad43); box(H, 0.42, 0.1, 0.54, 0, -0.17, m.hd / 2 + 0.26, 0xd9e89a); for (const s of [-1, 1]) for (const z of [0.15, 0.32, 0.49]) box(H, 0.05, 0.08, 0.06, s * 0.23, -0.13, m.hd / 2 + z, 0xffffff);
      for (const z of [0.4, 0.05, -0.3]) box(g, 0.3, 0.12, 0.18, 0, m.lh + m.h + 0.05, z, 0x2f6b22); box(g, 0.42, 0.26, 0.5, 0, m.lh + 0.2, -m.l / 2 - 0.22, 0x4f9b3a); box(g, 0.24, 0.18, 0.5, 0, m.lh + 0.18, -m.l / 2 - 0.66, 0x3d7d2c); } }),
  tiger: () => quad({ body: [0.72, 0.62, 1.25], leg: 0.46, c: 0xff9a2b, hoof: 0xffffff, belly: 0xffffff, head: [0.64, 0.54, 0.48], up: 0.12,
    more: (g, H, m) => { snout(H, 0.34, 0.2, 0.14, -0.13, m.hd / 2, 0xffffff, 0xff7fa0); ears(H, 0.24, 0.31, 0.17, 0.16, 0xff9a2b, 0xffffff); box(H, 0.3, 0.06, 0.02, 0, 0.22, m.hd / 2 + 0.01, 0x2b2118);
      for (const z of [0.38, 0.1, -0.18, -0.46]) box(g, m.w + 0.03, m.h * 0.62, 0.1, 0, m.lh + m.h * 0.7, z, 0x2b2118); const t = box(g, 0.13, 0.7, 0.13, 0, m.lh + 0.75, -m.l / 2 - 0.1, 0xff9a2b); t.rotation.x = 0.3; box(g, 0.15, 0.16, 0.15, 0, m.lh + 1.1, -m.l / 2 + 0.02, 0x2b2118); } }),
  gorilla: () => {
    const g = bird({ body: [1.05, 0.95, 0.75], c: 0xf5b81f, belly: 0xffe58a, wing: 0xe09c0c, feet: 0x7a4a08, beak: 0xb87808, head: [0.74, 0.62, 0.56], eye: 0.1,
      face: (H, w, h, d) => { box(H, 0.56, 0.4, 0.05, 0, -0.06, d / 2 + 0.01, 0xffe9b0); box(H, 0.6, 0.1, 0.12, 0, 0.17, d / 2, 0xe09c0c); box(H, 0.4, 0.16, 0.4, 0, h / 2 + 0.06, -0.04, 0xf5b81f); } });
    for (const s of [-1, 1]) { box(g, 0.3, 0.95, 0.34, s * 0.7, 0.62, 0.1, 0xf5b81f); box(g, 0.32, 0.18, 0.38, s * 0.7, 0.14, 0.12, 0x7a4a08); }
    return g;
  },
  robobunny: () => quad({ body: [0.6, 0.55, 0.75], leg: 0.26, c: 0xff7fb8, legC: 0xffffff, belly: 0xffffff, head: [0.6, 0.5, 0.46], up: 0.2,
    more: (g, H, m) => { box(H, 0.5, 0.26, 0.03, 0, 0.04, m.hd / 2, 0x1d2a5b); for (const s of [-1, 1]) { box(H, 0.1, 0.12, 0.03, s * 0.13, 0.06, m.hd / 2 + 0.03, 0x5ff0ff); box(H, 0.15, 0.55, 0.12, s * 0.16, 0.5, 0, 0xff7fb8); box(H, 0.08, 0.38, 0.03, s * 0.16, 0.5, 0.07, 0xffe25a); } box(H, 0.12, 0.08, 0.05, 0, -0.16, m.hd / 2 + 0.02, 0xffffff); box(g, 0.24, 0.24, 0.2, 0, m.lh + 0.3, -m.l / 2 - 0.08, 0xffffff); } }),
  horse: () => quad({ body: [0.62, 0.62, 1.25], leg: 0.62, c: 0xffffff, legC: 0xeef2fa, hoof: 0x5f6b7f, head: [0.42, 0.46, 0.62], up: 0.46,
    more: (g, H, m) => { const n = box(g, 0.34, 0.75, 0.36, 0, m.lh + m.h + 0.14, m.l / 2 - 0.08, 0xffffff); n.rotation.x = 0.25; box(g, 0.14, 0.8, 0.2, 0, m.lh + m.h + 0.28, m.l / 2 - 0.32, 0xe8b23a); ears(H, 0.13, 0.31, 0.1, 0.18, 0xffffff, 0xffc0cf); box(H, 0.46, 0.2, 0.5, 0, 0.18, 0.02, 0xaeb9cc); box(H, 0.12, 0.36, 0.26, 0, 0.42, -0.06, 0xe8322a);
      box(g, 0.68, 0.5, 0.7, 0, m.lh + 0.42, -0.1, 0x2f7bff); box(g, 0.7, 0.1, 0.72, 0, m.lh + 0.18, -0.1, 0xffd02b); box(g, 0.16, 0.6, 0.16, 0, m.lh + 0.3, -m.l / 2 - 0.1, 0xe8b23a); } }),
  triceratops: () => quad({ body: [0.86, 0.7, 1.3], leg: 0.36, c: 0x4f9fe0, legC: 0x3b82bd, belly: 0xcfeaff, head: [0.6, 0.5, 0.56], up: 0,
    more: (g, H, m) => { box(H, 1.05, 0.8, 0.14, 0, 0.2, -m.hd / 2 + 0.02, 0xff8a1f); box(H, 0.8, 0.58, 0.05, 0, 0.2, -m.hd / 2 + 0.12, 0xffd02b); for (const s of [-1, 1]) { const h = box(H, 0.1, 0.1, 0.42, s * 0.2, 0.24, m.hd / 2 + 0.16, 0xffffff); h.rotation.x = -0.4; } box(H, 0.12, 0.2, 0.12, 0, 0.04, m.hd / 2 + 0.14, 0xffffff); box(H, 0.34, 0.2, 0.16, 0, -0.14, m.hd / 2 + 0.06, 0xcfeaff); box(g, 0.34, 0.3, 0.5, 0, m.lh + 0.32, -m.l / 2 - 0.2, 0x3b82bd); } }),
  stegosaurus: () => quad({ body: [0.72, 0.72, 1.4], leg: 0.38, c: 0x7bc043, legC: 0x5f9c30, belly: 0xe6f5a8, head: [0.42, 0.36, 0.5], up: -0.22,
    more: (g, H, m) => { [[0.5, 0.3], [0.2, 0.46], [-0.12, 0.54], [-0.44, 0.38]].forEach(([z, k], i) => { const p = box(g, 0.12, k, k, 0, m.lh + m.h + k / 2 - 0.04, z, i % 2 ? 0xffb02e : 0xff6a3d); p.rotation.x = Math.PI / 4; }); box(g, 0.36, 0.32, 0.5, 0, m.lh + 0.34, -m.l / 2 - 0.2, 0x7bc043); box(g, 0.2, 0.2, 0.46, 0, m.lh + 0.36, -m.l / 2 - 0.62, 0x5f9c30); for (const s of [-1, 1]) box(g, 0.36, 0.08, 0.08, s * 0.18, m.lh + 0.46, -m.l / 2 - 0.72, 0xffffff); } }),
  pterodactyl: () => {
    const g = bird({ body: [0.52, 0.6, 0.6], c: 0xb0574a, belly: 0xffd9a8, wing: 0x91423a, feet: 0xffb52e, beak: 0xffb52e, head: [0.42, 0.4, 0.46], eye: 0.09, face: (H, w, h, d) => { box(H, 0.2, 0.14, 0.6, 0, -0.08, d / 2 + 0.3, 0xffb52e); const c = box(H, 0.12, 0.18, 0.6, 0, 0.26, -0.3, 0xff6a3d); c.rotation.x = 0.4; } });
    for (const s of [-1, 1]) { const w = box(g, 1, 0.08, 0.55, s * 0.75, 0.82, -0.05, 0xd9705f); w.rotation.z = s * 0.35; const t = box(g, 0.5, 0.08, 0.36, s * 1.4, 1.1, -0.05, 0x91423a); t.rotation.z = s * 0.5; }
    return g;
  },
  trex: () => {
    const g = bird({ body: [0.8, 0.85, 0.95], c: 0xe0402f, belly: 0xffe0a0, wing: 0xc23223, feet: 0x9c2418, beak: 0xe0402f, head: [0.68, 0.6, 0.62], eye: 0.11,
      face: (H, w, h, d) => { box(H, 0.6, 0.26, 0.42, 0, 0.02, d / 2 + 0.2, 0xe0402f); box(H, 0.54, 0.14, 0.38, 0, -0.22, d / 2 + 0.18, 0xffe0a0); for (const x of [-0.22, -0.07, 0.08, 0.23]) box(H, 0.07, 0.1, 0.05, x, -0.13, d / 2 + 0.41, 0xffffff); for (const s of [-1, 1]) box(H, 0.18, 0.08, 0.16, s * 0.2, 0.26, d / 2 - 0.02, 0x9c2418); } });
    for (const s of [-1, 1]) box(g, 0.1, 0.1, 0.32, s * 0.28, 0.8, 0.58, 0xc23223);
    box(g, 0.5, 0.42, 0.55, 0, 0.55, -0.66, 0xe0402f); box(g, 0.3, 0.28, 0.5, 0, 0.6, -1.1, 0xc23223); for (const z of [0.2, -0.1, -0.4]) box(g, 0.14, 0.2, 0.2, 0, 1.12, z, 0xffb02e);
    return g;
  },
  robodragon: () => quad({ body: [0.76, 0.7, 1.25], leg: 0.42, c: 0x33415f, legC: 0x55628a, belly: 0x2fe3ff, head: [0.6, 0.5, 0.6], up: 0.3,
    more: (g, H, m) => { box(g, 0.32, 0.55, 0.32, 0, m.lh + m.h + 0.08, m.l / 2 - 0.05, 0x55628a); box(H, 0.52, 0.16, 0.03, 0, 0.06, m.hd / 2 + 0.02, 0x2fe3ff); snout(H, 0.42, 0.2, 0.26, -0.14, m.hd / 2, 0x55628a, 0xffd02b); for (const s of [-1, 1]) { box(H, 0.1, 0.34, 0.1, s * 0.22, 0.4, -0.14, 0xffd02b);
      const w = box(g, 1, 0.08, 0.66, s * 0.82, m.lh + 0.95, -0.05, 0x2fe3ff); w.rotation.z = s * 0.5; } for (const z of [0.3, -0.05, -0.4]) box(g, 0.12, 0.2, 0.18, 0, m.lh + m.h + 0.1, z, 0xffd02b); box(g, 0.26, 0.26, 0.6, 0, m.lh + 0.3, -m.l / 2 - 0.26, 0x33415f); box(g, 0.2, 0.2, 0.2, 0, m.lh + 0.3, -m.l / 2 - 0.64, 0xff5a2b); } }),
  alien: () => {
    const g = bird({ body: [0.56, 0.6, 0.46], c: 0x6a5cff, belly: 0xffffff, wing: 0x55e07a, feet: 0x2b2b6b, beak: 0x2fb457, head: [0.84, 0.62, 0.56], hc: 0x55e07a, eye: 0.17,
      face: (H, w, h) => { for (const s of [-1, 1]) { box(H, 0.06, 0.3, 0.06, s * 0.22, h / 2 + 0.14, 0, 0x2fb457); box(H, 0.16, 0.16, 0.16, s * 0.22, h / 2 + 0.34, 0, 0xff5ac8); } } });
    box(g, 0.2, 0.2, 0.06, 0, 0.55, 0.26, 0xffd02b);
    return g;
  },
  duckling: () => bird({ body: [0.56, 0.5, 0.66], c: 0xffd83a, belly: 0xffeb8a, wing: 0xf5bf1a, feet: 0xff8a1f, beak: 0xff8a1f, head: [0.5, 0.46, 0.46],
    face: (H, w, h, d) => { box(H, 0.3, 0.08, 0.26, 0, -0.1, d / 2 + 0.12, 0xff8a1f); box(H, 0.08, 0.2, 0.08, 0, h / 2 + 0.08, 0, 0xf5bf1a); } }),
  beaver: () => quad({ body: [0.72, 0.62, 0.95], leg: 0.24, c: 0x8a5230, legC: 0x6b3d22, belly: 0xc98d5c, head: [0.64, 0.54, 0.48], up: 0.08,
    more: (g, H, m) => { snout(H, 0.4, 0.24, 0.14, -0.1, m.hd / 2, 0xc98d5c, 0x2b1a12); ears(H, 0.25, 0.3, 0.14, 0.12, 0x6b3d22, 0xc98d5c); box(H, 0.18, 0.18, 0.05, 0, -0.28, m.hd / 2 + 0.1, 0xffffff); const t = box(g, 0.5, 0.1, 0.8, 0, m.lh + 0.2, -m.l / 2 - 0.35, 0x5a3320); t.rotation.x = 0.25; } }),
  walrus: () => quad({ body: [0.95, 0.72, 1.35], leg: 0.16, c: 0xa8735a, legC: 0x8a5a45, belly: 0xc99a82, head: [0.74, 0.6, 0.5], up: 0.1,
    more: (g, H, m) => { for (const s of [-1, 1]) { box(H, 0.32, 0.26, 0.16, s * 0.16, -0.14, m.hd / 2 + 0.08, 0xe0b8a0); box(H, 0.1, 0.5, 0.1, s * 0.17, -0.46, m.hd / 2 + 0.1, 0xffffff); box(g, 0.5, 0.1, 0.34, s * 0.6, 0.1, 0.3, 0x8a5a45); } box(H, 0.16, 0.1, 0.06, 0, 0.0, m.hd / 2 + 0.16, 0x3a221a); box(g, 0.7, 0.14, 0.4, 0, 0.14, -m.l / 2 - 0.2, 0x8a5a45); } }),
  flamingo: () => {
    const g = new THREE.Group(), H = new THREE.Group(); g.legs = [];
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.13, 0.8, 0); box(p, 0.08, 0.8, 0.08, 0, -0.4, 0, 0xff6fa5); box(p, 0.2, 0.06, 0.26, 0, -0.77, 0.06, 0xe0508a); p.phase = s; g.add(p); g.legs.push(p); }
    box(g, 0.52, 0.46, 0.8, 0, 1, 0, 0xff8fbd); for (const s of [-1, 1]) box(g, 0.1, 0.3, 0.6, s * 0.3, 1.03, -0.06, 0xff6fa5); box(g, 0.3, 0.16, 0.3, 0, 1.1, -0.5, 0xff6fa5);
    box(g, 0.17, 0.75, 0.17, 0, 1.5, 0.36, 0xff8fbd); H.position.set(0, 1.95, 0.42); box(H, 0.34, 0.32, 0.38, 0, 0, 0, 0xff8fbd); eyes(H, 0.09, 0.04, 0.2, 0.07); box(H, 0.15, 0.14, 0.22, 0, -0.06, 0.28, 0xffffff); box(H, 0.14, 0.2, 0.12, 0, -0.13, 0.42, 0x2b2b38);
    g.add(H); g.head = H; g.headTop = 0.16; return g;
  },
  unicorn: () => quad({ body: [0.6, 0.6, 1.15], leg: 0.58, c: 0xffffff, legC: 0xf4eaff, hoof: 0xffc91f, head: [0.42, 0.46, 0.6], up: 0.44,
    more: (g, H, m) => { const n = box(g, 0.32, 0.72, 0.34, 0, m.lh + m.h + 0.12, m.l / 2 - 0.08, 0xffffff); n.rotation.x = 0.25; ears(H, 0.14, 0.3, 0.1, 0.16, 0xffffff, 0xffb3dc); box(H, 0.14, 0.22, 0.14, 0, 0.34, 0.12, 0xffd02b); box(H, 0.08, 0.24, 0.08, 0, 0.54, 0.12, 0xffe27a);
      [0xff5a8a, 0xffb02e, 0x34c759, 0x2f9bff].forEach((c, i) => { box(g, 0.16, 0.24, 0.22, 0, m.lh + m.h + 0.52 - i * 0.2, m.l / 2 - 0.34 - i * 0.05, c); box(g, 0.16, 0.2, 0.16, 0, m.lh + 0.5 - i * 0.17, -m.l / 2 - 0.1 - i * 0.03, c); }); } }),
  monkey: () => quad({ body: [0.58, 0.56, 0.85], leg: 0.42, c: 0x8f5a33, legC: 0x7a4a28, hoof: 0xf0c79a, belly: 0xf0c79a, head: [0.62, 0.56, 0.48], up: 0.16,
    more: (g, H, m) => { box(H, 0.48, 0.38, 0.03, 0, -0.04, m.hd / 2, 0xf0c79a); eyes(H, 0.17, 0.05, m.hd / 2 + 0.02); box(H, 0.34, 0.18, 0.12, 0, -0.16, m.hd / 2 + 0.05, 0xf0c79a); box(H, 0.2, 0.04, 0.02, 0, -0.18, m.hd / 2 + 0.12, 0x7a3326); ears(H, 0.38, 0.02, 0.18, 0.24, 0x8f5a33, 0xf0c79a);
      box(g, 0.11, 0.11, 0.4, 0, m.lh + 0.42, -m.l / 2 - 0.18, 0x7a4a28); box(g, 0.11, 0.6, 0.11, 0, m.lh + 0.68, -m.l / 2 - 0.36, 0x7a4a28); box(g, 0.11, 0.11, 0.28, 0, m.lh + 0.98, -m.l / 2 - 0.24, 0x7a4a28); } }),
  elephant: () => quad({ body: [1.15, 1, 1.5], leg: 0.5, c: 0x8fa3bd, hoof: 0xe9eef6, head: [0.8, 0.78, 0.6], up: 0.05,
    more: (g, H, m) => { for (const s of [-1, 1]) { box(H, 0.5, 0.66, 0.1, s * 0.62, 0.04, -0.1, 0x8fa3bd); box(H, 0.34, 0.48, 0.02, s * 0.62, 0.02, -0.04, 0xffb3c4); box(H, 0.09, 0.1, 0.34, s * 0.24, -0.26, m.hd / 2 + 0.12, 0xffffff); }
      box(H, 0.26, 0.6, 0.24, 0, -0.32, m.hd / 2 + 0.1, 0x8fa3bd); box(H, 0.24, 0.2, 0.34, 0, -0.6, m.hd / 2 + 0.22, 0x8fa3bd); } }),
  tortoise: () => quad({ body: [0.95, 0.3, 1.15], leg: 0.24, c: 0xd9c27a, legC: 0x7fae4a, head: [0.42, 0.36, 0.42], hc: 0x7fae4a, up: 0.02,
    more: (g, H, m) => { box(g, 1.1, 0.3, 1.2, 0, m.lh + 0.38, -0.05, 0x8a5a2b); box(g, 0.86, 0.26, 0.92, 0, m.lh + 0.64, -0.05, 0xa8703a); box(g, 0.5, 0.18, 0.55, 0, m.lh + 0.84, -0.05, 0xc88d4f); box(g, 0.14, 0.12, 0.24, 0, m.lh + 0.14, -m.l / 2 - 0.1, 0x7fae4a); } }),
  camel: () => quad({ body: [0.72, 0.65, 1.35], leg: 0.72, c: 0xd99a4e, hoof: 0x7a4a22, head: [0.42, 0.4, 0.55], up: 0.42,
    more: (g, H, m) => { box(g, 0.3, 0.8, 0.3, 0, m.lh + m.h + 0.05, m.l / 2 - 0.05, 0xd99a4e); snout(H, 0.34, 0.24, 0.2, -0.08, m.hd / 2, 0xf0c98f, 0x7a4a22); ears(H, 0.2, 0.25, 0.1, 0.14, 0xb87a36);
      for (const z of [0.28, -0.34]) { box(g, 0.56, 0.3, 0.46, 0, m.lh + m.h + 0.13, z, 0xc98940); box(g, 0.36, 0.2, 0.28, 0, m.lh + m.h + 0.36, z, 0xb87a36); } box(g, 0.78, 0.4, 0.2, 0, m.lh + 0.48, -0.03, 0xe02d4f); box(g, 0.1, 0.45, 0.1, 0, m.lh + 0.35, -m.l / 2 - 0.05, 0xb87a36); } }),
  meerkat: () => bird({ body: [0.46, 0.85, 0.42], c: 0xc99a62, belly: 0xf6e2bd, wing: 0xb07f48, feet: 0x8a5a2b, beak: 0x4b2c17, head: [0.48, 0.42, 0.42],
    face: (H, w, h, d) => { ears(H, 0.27, 0.1, 0.1, 0.16, 0x4b2c17); for (const s of [-1, 1]) box(H, 0.2, 0.2, 0.05, s * 0.12, 0.04, d / 2 + 0.01, 0x5f3b20); } }),
  phoenix: () => {
    const g = bird({ body: [0.7, 0.7, 0.75], c: 0xff4a1f, belly: 0xffd02b, wing: 0xff8a1f, feet: 0xffb52e, beak: 0xffd02b, head: [0.5, 0.48, 0.46],
      face: (H, w, h) => [[0.3, 0xffd02b], [0.42, 0xff8a1f], [0.3, 0xffd02b]].forEach(([k, c], i) => box(H, 0.1, k, 0.12, (i - 1) * 0.13, h / 2 + k / 2, -0.05, c)) });
    for (const s of [-1, 1]) { const w = box(g, 0.95, 0.1, 0.6, s * 0.75, 0.95, -0.05, 0xff8a1f); w.rotation.z = s * 0.55; const tip = box(g, 0.4, 0.1, 0.45, s * 1.25, 1.27, -0.05, 0xffd02b); tip.rotation.z = s * 0.55; }
    [[-0.2, 0xffd02b], [0, 0xff8a1f], [0.2, 0xffd02b]].forEach(([x, c]) => { const t = box(g, 0.16, 0.12, 0.85, x, 0.55, -0.7, c); t.rotation.x = 0.35; });
    return g;
  },
};

export const ANIMALS = [
  { id: 'chicken', name: 'Chicken', rarity: 0 }, { id: 'duck', name: 'Duck', rarity: 0 },
  { id: 'rabbit', name: 'Rabbit', rarity: 0 }, { id: 'sheep', name: 'Sheep', rarity: 0 },
  { id: 'fox', name: 'Fox', rarity: 1 }, { id: 'cow', name: 'Cow', rarity: 1 }, { id: 'panda', name: 'Panda', rarity: 1 },
  { id: 'deer', name: 'Deer', rarity: 2 }, { id: 'owl', name: 'Owl', rarity: 2 }, { id: 'penguin', name: 'Penguin', rarity: 2 },
  { id: 'lion', name: 'Lion', rarity: 3 }, { id: 'dragon', name: 'Dragon', rarity: 3 },
  // `zone` = the Animal Range level (counting from 0) where this animal lives
  { id: 'tortoise', name: 'Tortoise', rarity: 0, zone: 1, where: 'In Sandy Dunes' }, { id: 'camel', name: 'Camel', rarity: 1, zone: 1, where: 'In Sandy Dunes' },
  { id: 'meerkat', name: 'Meerkat', rarity: 2, zone: 1, where: 'In Sandy Dunes' }, { id: 'phoenix', name: 'Phoenix', rarity: 3, zone: 1, where: 'In Sandy Dunes' },
  { id: 'seal', name: 'Seal', rarity: 0, zone: 2, where: 'In Snow Peak' }, { id: 'polarbear', name: 'Polar bear', rarity: 1, zone: 2, where: 'In Snow Peak' },
  { id: 'husky', name: 'Husky', rarity: 2, zone: 2, where: 'In Snow Peak' }, { id: 'yeti', name: 'Yeti', rarity: 3, zone: 2, where: 'In Snow Peak' },
  { id: 'frog', name: 'Tree frog', rarity: 0, zone: 3, where: 'In Jungle River' }, { id: 'crocodile', name: 'Crocodile', rarity: 1, zone: 3, where: 'In Jungle River' },
  { id: 'tiger', name: 'Tiger', rarity: 2, zone: 3, where: 'In Jungle River' }, { id: 'gorilla', name: 'Golden gorilla', rarity: 3, zone: 3, where: 'In Jungle River' },
  { id: 'triceratops', name: 'Triceratops', rarity: 0, zone: 4, where: 'In Dino Valley' }, { id: 'stegosaurus', name: 'Stegosaurus', rarity: 1, zone: 4, where: 'In Dino Valley' },
  { id: 'pterodactyl', name: 'Pterodactyl', rarity: 2, zone: 4, where: 'In Dino Valley' }, { id: 'trex', name: 'T. rex', rarity: 3, zone: 4, where: 'In Dino Valley' },
  { id: 'robodog', name: 'Robo-pup', rarity: 3, from: 'Finish First Steps' },
  { id: 'robocat', name: 'Robo-kitten', rarity: 3, from: 'Finish Loop Lagoon' }, { id: 'robodino', name: 'Robo-dino', rarity: 3, from: 'Finish Gem Mine' }, { id: 'robobunny', name: 'Robo-bunny', rarity: 3, from: 'Finish Button Bridge' }, { id: 'robodragon', name: 'Robo-dragon', rarity: 3, from: 'Finish Robot City' },
  { id: 'elephant', name: 'Elephant', rarity: 3, from: 'Finish Garden Wall' },
  { id: 'monkey', name: 'Monkey', rarity: 3, from: 'Finish Treehouse' }, { id: 'parrot', name: 'Parrot', rarity: 3, from: 'Finish Lighthouse' }, { id: 'horse', name: 'Royal horse', rarity: 3, from: 'Finish Castle Gate' }, { id: 'alien', name: 'Little alien', rarity: 3, from: 'Finish Space Tower' },
  { id: 'duckling', name: 'Duckling', rarity: 3, from: 'Finish Lily Pond' },
  { id: 'beaver', name: 'Beaver', rarity: 3, from: 'Finish Log River' },
  { id: 'walrus', name: 'Walrus', rarity: 3, from: 'Finish Rhyme Ice' },
  { id: 'flamingo', name: 'Flamingo', rarity: 3, from: 'Finish Moon Marsh' },
  { id: 'unicorn', name: 'Unicorn', rarity: 3, from: 'Finish Star Bridge' },
];
export const RARITY = [
  { name: 'Common', color: '#2f8f1f', coins: 5 }, { name: 'Uncommon', color: '#0b7fc4', coins: 10 },
  { name: 'Rare', color: '#8b3fe0', coins: 20 }, { name: 'Legendary', color: '#d96a00', coins: 40 },
];
export const animalInfo = id => ANIMALS.find(a => a.id === id);

export const HATS = [
  { id: 'cap', name: 'Cap', price: 40 }, { id: 'party', name: 'Party hat', price: 60 },
  { id: 'wizard', name: 'Wizard hat', price: 100 }, { id: 'crown', name: 'Crown', price: 150 },
];
function hat(id) {
  const g = new THREE.Group();
  if (id === 'cap') { box(g, 0.5, 0.2, 0.46, 0, 0.1, 0, 0xf0392b); box(g, 0.46, 0.06, 0.26, 0, 0.04, 0.32, 0xc42318); box(g, 0.1, 0.06, 0.1, 0, 0.23, 0, 0xffffff); }
  if (id === 'party') { [[0.42, 0x2fd3e8], [0.3, 0xffd02b], [0.18, 0xff5a8a]].forEach(([w, c], i) => box(g, w, 0.18, w, 0, 0.09 + i * 0.18, 0, c)); box(g, 0.14, 0.14, 0.14, 0, 0.6, 0, 0xffffff); }
  if (id === 'wizard') { box(g, 0.8, 0.07, 0.8, 0, 0.04, 0, 0x3b2fa8); [0.46, 0.34, 0.2].forEach((w, i) => box(g, w, 0.22, w, 0, 0.18 + i * 0.22, -i * 0.04, 0x4c3ed0)); box(g, 0.48, 0.08, 0.48, 0, 0.12, 0, 0xffd02b); }
  if (id === 'crown') { box(g, 0.5, 0.16, 0.46, 0, 0.08, 0, 0xffc91f); for (const x of [-0.2, 0, 0.2]) box(g, 0.1, 0.16, 0.46, x, 0.24, 0, 0xffc91f); box(g, 0.1, 0.1, 0.03, 0, 0.1, 0.24, 0xf0392b); }
  return g;
}

export function makeAnimal(id, hatId) {
  const g = MODELS[id]();
  g.kind = id;
  shadow(g, 0.75);
  if (hatId) { const h = hat(hatId); h.position.y = g.headTop; g.head.add(h); }
  return g;
}
export function walkPose(a, t, amount = 1) {
  for (const l of a.legs) l.rotation.x = Math.sin(t * 9) * 0.55 * l.phase * amount;
}

export function makeRobot() {
  const g = new THREE.Group();
  g.legs = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.16, 0.24, 0);
    box(p, 0.18, 0.24, 0.26, 0, -0.12, 0, 0x33415f); p.phase = s; g.add(p); g.legs.push(p);
  }
  box(g, 0.6, 0.42, 0.42, 0, 0.45, 0, 0xffc91f);
  box(g, 0.3, 0.2, 0.02, 0, 0.47, 0.22, 0x33415f); box(g, 0.1, 0.1, 0.03, -0.06, 0.47, 0.22, 0x34e27a); box(g, 0.1, 0.1, 0.03, 0.08, 0.47, 0.22, 0xff4a3d);
  box(g, 0.34, 0.3, 0.14, 0, 0.46, -0.27, 0xff5a2b);
  for (const s of [-1, 1]) box(g, 0.13, 0.34, 0.2, s * 0.38, 0.42, 0, 0x33415f);
  const H = new THREE.Group(); H.position.set(0, 0.88, 0);
  box(H, 0.56, 0.4, 0.42, 0, 0, 0, 0xffffff); box(H, 0.46, 0.22, 0.02, 0, 0, 0.22, 0x1d2a5b);
  for (const s of [-1, 1]) box(H, 0.1, 0.12, 0.02, s * 0.11, 0, 0.235, 0x2fe3ff);
  box(H, 0.05, 0.16, 0.05, 0, 0.28, 0, 0x33415f); box(H, 0.12, 0.12, 0.12, 0, 0.4, 0, 0xff5a2b);
  g.add(H); g.head = H;
  shadow(g, 0.45);
  return g;
}

export function makeTree(s = 1, c = 0x25b53c) {
  const g = new THREE.Group();
  box(g, 0.4, 1.4, 0.4, 0, 0.7, 0, 0x8a5428);
  box(g, 1.9, 1.1, 1.9, 0, 1.8, 0, c); box(g, 1.3, 0.8, 1.3, 0.1, 2.7, -0.05, c);
  box(g, 0.9, 0.7, 0.9, 0.9, 1.6, 0.5, 0x1f9d34);
  shadow(g, 1.4); g.scale.setScalar(s);
  return g;
}
export function makeTreehouse() {
  const g = new THREE.Group();
  box(g, 1.3, 5, 1.3, 0, 2.5, 0, 0x8a5428); box(g, 4.4, 0.3, 3.6, 0, 3.4, 0.5, 0xc88d4f); box(g, 2.6, 1.8, 2, 0, 4.4, 0.5, 0xffd98a);
  box(g, 0.7, 1.2, 0.1, 0.5, 4.1, 1.52, 0x7a4a28); box(g, 0.7, 0.6, 0.1, -0.6, 4.5, 1.52, 0x7cc6fb); [3.2, 2.2, 1.1].forEach((w, i) => box(g, w, 0.4, 2.6, 0, 5.5 + i * 0.4, 0.5, i % 2 ? 0xe04322 : 0xff5a2b));
  box(g, 5, 2, 4, 0.2, 7.4, -0.6, 0x25b53c); box(g, 3.4, 1.4, 3, 0, 9, -0.6, 0x2fc94a); box(g, 2, 1.4, 2, -2.6, 6.4, -0.6, 0x1f9d34);
  for (const x of [-0.35, 0.35]) box(g, 0.1, 3.4, 0.1, x + 1.6, 1.7, 2.2, 0xc88d4f); for (let i = 0; i < 6; i++) box(g, 0.7, 0.1, 0.1, 1.6, 0.4 + i * 0.55, 2.2, 0xffd98a);
  shadow(g, 3);
  return g;
}
export function makePine(s = 1) {
  const g = new THREE.Group();
  box(g, 0.45, 0.9, 0.45, 0, 0.45, 0, 0x7a4a28);
  [2.4, 1.8, 1.1].forEach((w, i) => { box(g, w, 0.7, w, 0, 1.2 + i * 0.9, 0, 0x1f8f5f); box(g, w * 0.92, 0.22, w * 0.92, 0, 1.64 + i * 0.9, 0, 0xffffff); });
  shadow(g, 1.4); g.scale.setScalar(s);
  return g;
}
export function makeSnowman(s = 1) {
  const g = new THREE.Group();
  box(g, 1.3, 1, 1.3, 0, 0.5, 0, 0xffffff); box(g, 1, 0.8, 1, 0, 1.4, 0, 0xffffff); box(g, 0.75, 0.7, 0.75, 0, 2.15, 0, 0xffffff);
  eyes(g, 0.17, 2.25, 0.38); box(g, 0.12, 0.12, 0.4, 0, 2.08, 0.5, 0xff8a1f); box(g, 1.06, 0.18, 1.06, 0, 1.82, 0, 0xe02d4f); box(g, 0.9, 0.1, 0.9, 0, 2.52, 0, 0x1d2a5b); box(g, 0.55, 0.5, 0.55, 0, 2.8, 0, 0x1d2a5b);
  for (const x of [-1, 1]) { const a = box(g, 0.8, 0.1, 0.1, x * 0.8, 1.5, 0, 0x7a4a28); a.rotation.z = x * 0.5; }
  shadow(g, 1.1); g.scale.setScalar(s);
  return g;
}
// Falling snow that wraps around, so the number of flakes never grows
export function makeSnow() {
  const n = 260, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 26; p[i * 3 + 1] = Math.random() * 14; p[i * 3 + 2] = -3 - Math.random() * 42; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const s = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16 }));
  s.frustumCulled = false;
  s.fall = dt => { for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (1 + (i % 5) * 0.2); if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 14; } geo.attributes.position.needsUpdate = true; };
  return s;
}
export function makeCrystal(s = 1) {
  const g = new THREE.Group();
  [[0, 2.4, 0, 0, 0xff5ac8], [0.6, 1.5, 0.2, -0.3, 0x5fe0f0], [-0.6, 1.7, 0, 0.3, 0xa974ff], [0.1, 1.1, 0.6, 0.15, 0xffd02b]].forEach(([x, h, z, r, c]) => { const m = box(g, 0.5, h, 0.5, x, h / 2, z, c); m.rotation.z = r; });
  g.scale.setScalar(s);
  return g;
}
export function makeLighthouse() {
  const g = new THREE.Group();
  box(g, 5, 0.9, 5, 0, 0.45, 0, 0x9aa8bd);
  for (let i = 0; i < 5; i++) { const w = 2.6 - i * 0.2; box(g, w, 1.3, w, 0, 1.55 + i * 1.3, 0, i % 2 ? 0xffffff : 0xe8322a); }
  box(g, 2.5, 0.25, 2.5, 0, 7.5, 0, 0x1d2a5b); box(g, 1.3, 1.1, 1.3, 0, 8.15, 0, 0xffe25a); box(g, 1.8, 0.4, 1.8, 0, 8.9, 0, 0xe8322a); box(g, 0.9, 0.4, 0.9, 0, 9.3, 0, 0xe8322a); box(g, 0.8, 1.3, 0.1, 0, 1.6, 1.32, 0x1d2a5b);
  return g;
}
export function makeJungleTree(s = 1) {
  const g = new THREE.Group();
  box(g, 0.8, 5, 0.8, 0, 2.5, 0, 0x7a5230); box(g, 1.3, 0.5, 1.3, 0, 0.25, 0, 0x64421f);
  [[4.2, 0.9, 5, 0x14803a], [3.2, 0.9, 5.8, 0x1f9d45], [2, 0.8, 6.6, 0x35bd55]].forEach(([w, h, y, c]) => box(g, w, h, w, 0, y, 0, c));
  [[-1.7, 1.5, 1.8], [1.6, 1.7, 1.2], [0.6, 1.9, 2.4]].forEach(([x, z, h]) => box(g, 0.12, h, 0.12, x, 4.7 - h / 2, z, 0x57c23c));
  shadow(g, 1.9); g.scale.setScalar(s);
  return g;
}
export function makeCastle() {
  const g = new THREE.Group(), stone = 0xb9c4d6;
  box(g, 7, 3, 1.6, 0, 1.5, 0, stone); for (let i = 0; i < 6; i++) box(g, 0.6, 0.6, 1.6, -2.9 + i * 1.16, 3.3, 0, 0xa5b2c8);
  box(g, 1.8, 2.2, 0.2, 0, 1.1, 0.8, 0x7a4a28); for (const x of [-0.5, 0, 0.5]) box(g, 0.1, 2.2, 0.06, x, 1.1, 0.93, 0x4d2d15);
  for (const s of [-1, 1]) { box(g, 2.2, 5.4, 2.2, s * 3.6, 2.7, 0, 0xc9d3e2); box(g, 2.6, 0.5, 2.6, s * 3.6, 5.5, 0, 0xa5b2c8); [2.2, 1.5, 0.8].forEach((w, i) => box(g, w, 0.6, w, s * 3.6, 6 + i * 0.6, 0, i % 2 ? 0x2563dc : 0x2f7bff)); box(g, 0.1, 1.2, 0.1, s * 3.6, 8, 0, 0x5f6b7f); box(g, 0.8, 0.45, 0.06, s * 3.6 + 0.42, 8.35, 0, 0xe8322a); box(g, 0.5, 0.8, 0.1, s * 3.6, 3.8, 1.12, 0x1d2a5b); }
  return g;
}
export function makeSkyscraper(s = 1) {
  const g = new THREE.Group();
  [[0, 0, 5.5, 0x55628a], [-1.5, 0.5, 3.6, 0x6a5cff], [1.4, 0.4, 4.4, 0x2f7bff]].forEach(([x, z, h, c], k) => { box(g, 1.4, h, 1.4, x, h / 2, z, c); for (let y = 0.6; y < h - 0.3; y += 0.7) for (const i of [-1, 1]) if ((y * 10 + i + k) % 3 > 0.6) box(g, 0.32, 0.36, 0.05, x + i * 0.33, y, z + 0.71, 0xffe27a); });
  box(g, 0.1, 1, 0.1, 0, 6, 0, 0xffffff); box(g, 0.2, 0.2, 0.2, 0, 6.5, 0, 0xff4a3d); g.scale.setScalar(s);
  return g;
}
export function makeRocket() {
  const g = new THREE.Group();
  box(g, 2, 5, 2, 0, 3.7, 0, 0xffffff); box(g, 2.04, 0.7, 2.04, 0, 2.2, 0, 0xe8322a); [1.6, 1.1, 0.6].forEach((w, i) => box(g, w, 0.7, w, 0, 6.5 + i * 0.7, 0, 0xe8322a));
  box(g, 1, 1, 0.1, 0, 4.8, 1.02, 0x2f7bff); box(g, 0.6, 0.6, 0.12, 0, 4.8, 1.04, 0x9fdcff); for (const [x, z] of [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]]) box(g, x ? 0.8 : 0.3, 1.8, x ? 0.3 : 0.8, x, 1.3, z, 0x2f7bff); box(g, 1.3, 0.7, 1.3, 0, 0.85, 0, 0x55628a);
  return g;
}
export function makeEggs() {
  const g = new THREE.Group();
  box(g, 2, 0.3, 2, 0, 0.15, 0, 0x9a6b35); box(g, 1.5, 0.1, 1.5, 0, 0.32, 0, 0x7a4f22);
  [[-0.35, 0.2, 0xfff0d0], [0.35, 0.1, 0xc8f0ff], [0, -0.35, 0xffd9e6]].forEach(([x, z, c]) => { box(g, 0.5, 0.6, 0.5, x, 0.6, z, c); box(g, 0.32, 0.2, 0.32, x, 0.98, z, c); box(g, 0.14, 0.14, 0.02, x + 0.08, 0.65, z + 0.26, 0x55b36a); });
  shadow(g, 1.2);
  return g;
}
// Stands in the home valley once every level is finished
export function makeTrophy() {
  const g = new THREE.Group(), gold = 0xffc91f;
  box(g, 1.2, 0.5, 1.2, 0, 0.25, 0, 0x33415f); box(g, 0.7, 0.2, 0.7, 0, 0.6, 0, gold); box(g, 0.26, 0.5, 0.26, 0, 0.9, 0, 0xe0a80c); box(g, 0.8, 0.25, 0.8, 0, 1.25, 0, gold); box(g, 1.1, 0.8, 1.1, 0, 1.75, 0, gold); box(g, 0.8, 0.05, 0.8, 0, 2.16, 0, 0xb98500);
  for (const s of [-1, 1]) { box(g, 0.35, 0.14, 0.2, s * 0.7, 2, 0, gold); box(g, 0.14, 0.5, 0.2, s * 0.82, 1.75, 0, gold); box(g, 0.35, 0.14, 0.2, s * 0.7, 1.5, 0, gold); } box(g, 0.4, 0.4, 0.06, 0, 1.75, 0.57, 0xffffff);
  shadow(g, 1);
  return g;
}
export function makePalm(s = 1) {
  const g = new THREE.Group();
  [0, 1, 2, 3].forEach(i => box(g, 0.36, 0.7, 0.36, i * 0.12, 0.35 + i * 0.68, 0, i % 2 ? 0xa8703a : 0x8a5428));
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.position.set(0.4, 2.8, 0); p.rotation.y = i * 1.047; const a = box(p, 1.1, 0.12, 0.42, 0.6, 0.05, 0, 0x25b53c), b = box(p, 0.8, 0.1, 0.32, 1.35, -0.22, 0, 0x1f9d34); a.rotation.z = -0.1; b.rotation.z = -0.6; g.add(p); }
  box(g, 0.24, 0.24, 0.24, 0.55, 2.6, 0.22, 0x5f3b20); shadow(g, 1.2); g.scale.setScalar(s);
  return g;
}
export function makeCactus(s = 1) {
  const g = new THREE.Group(), c = 0x2f9e4f, d = 0x268443;
  box(g, 0.7, 2.6, 0.7, 0, 1.3, 0, c); box(g, 0.6, 0.4, 0.45, 0.6, 1.2, 0, d); box(g, 0.42, 1.1, 0.45, 1, 1.6, 0, c);
  box(g, 0.6, 0.4, 0.45, -0.6, 0.85, 0, d); box(g, 0.42, 0.9, 0.45, -1, 1.1, 0, c); box(g, 0.4, 0.2, 0.4, 0, 2.7, 0, 0xff5a8a);
  shadow(g, 1); g.scale.setScalar(s);
  return g;
}
export function makeRock(s = 1) {
  const g = new THREE.Group();
  box(g, 1.2, 0.7, 1, 0, 0.35, 0, 0x9aa8bd); box(g, 0.7, 0.5, 0.6, 0.15, 0.9, -0.05, 0xb3bfd1);
  shadow(g, 0.95); g.scale.setScalar(s);
  return g;
}
export function makeFlower(c) {
  const g = new THREE.Group();
  box(g, 0.06, 0.3, 0.06, 0, 0.15, 0, 0x1f9d34); box(g, 0.26, 0.1, 0.26, 0, 0.34, 0, c); box(g, 0.1, 0.12, 0.1, 0, 0.36, 0, 0xffe25a);
  return g;
}
export function makeCloud(s = 1) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffffff });
  box(g, 5, 1.2, 2, 0, 0, 0, m); box(g, 3, 1.2, 1.8, 0.4, 0.9, 0, m); box(g, 2, 0.9, 1.6, -2.6, -0.1, 0.2, m);
  g.scale.setScalar(s);
  return g;
}

// Checkerboard with toy-brick studs
export function brickTexture(c1, c2, rx, ry) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const x = cv.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const px = (i % 2) * 128, py = (i >> 1) * 128;
    x.fillStyle = (i % 2) ^ (i >> 1) ? c2 : c1;
    x.fillRect(px, py, 128, 128);
    for (let k = 0; k < 16; k++) {
      const cx = px + 16 + (k % 4) * 32, cy = py + 16 + (k >> 2) * 32;
      x.fillStyle = 'rgba(0,0,0,.10)'; x.beginPath(); x.arc(cx + 1.5, cy + 2.5, 9, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.13)'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  return t;
}

// A number or word on a rounded tag that always faces the player
export function makeTag(text, bg = '#ffffff', fg = '#1d2a5b', h = 1, font = '700 92px Fredoka, "Arial Rounded MT Bold", sans-serif') {
  const cv = document.createElement('canvas'), x = cv.getContext('2d');
  x.font = font;
  const w = Math.max(150, Math.ceil(x.measureText(text).width) + 72);
  cv.width = w; cv.height = 132;
  x.fillStyle = '#1d2a5b'; x.beginPath(); x.roundRect(0, 4, w, 128, 38); x.fill();
  x.fillStyle = bg; x.beginPath(); x.roundRect(7, 9, w - 14, 108, 31); x.fill();
  x.font = font; x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, 67);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(h * w / 132, h, 1); s.aspect = w / 132; s.renderOrder = 5;
  s.free = () => { t.dispose(); s.material.dispose(); s.removeFromParent(); };
  return s;
}

export function makeScene(sky, night = false) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(sky);
  s.add(new THREE.HemisphereLight(night ? 0x7f8fe0 : 0xffffff, night ? 0x1c2350 : 0x9fc46a, night ? 1.1 : 2.1));
  const d = new THREE.DirectionalLight(night ? 0xaebcff : 0xfff1d0, night ? 0.9 : 2.2);
  d.position.set(-6, 12, 9); s.add(d);
  return s;
}

// Aim the camera so a ball of radius r fills the part of the screen that panels leave free
export function frame(cam, view, inset, target, r, yaw, pitch) {
  const { w, h } = view, freeW = Math.max(80, w - inset.right), freeH = Math.max(80, h - inset.top - inset.bottom);
  const k = Math.tan(cam.fov * Math.PI / 360) * Math.min(freeH, freeW) / h, d = r / k;
  cam.position.set(target.x + d * Math.sin(yaw) * Math.cos(pitch), target.y + d * Math.sin(pitch), target.z + d * Math.cos(yaw) * Math.cos(pitch));
  cam.lookAt(target.x, target.y, target.z);
  cam.aspect = w / h;
  cam.setViewOffset(w, h, inset.right / 2, (inset.bottom - inset.top) / 2, w, h);
}

// Little cubes that burst out and fall
export class Burst {
  constructor(scene) { this.scene = scene; this.bits = []; }
  pop(p, n = 26, power = 5, colors = [0xffd02b, 0xff5a2b, 0x2fd3e8, 0x34c759, 0xff5a8a, 0xffffff]) {
    for (let i = 0; i < n; i++) {
      const s = 0.1 + Math.random() * 0.14, m = box(this.scene, s, s, s, p.x, p.y, p.z, colors[i % colors.length]);
      m.v = new THREE.Vector3((Math.random() - 0.5) * power, Math.random() * power + 1, (Math.random() - 0.5) * power); m.life = 1.3;
      this.bits.push(m);
    }
  }
  update(dt) {
    this.bits = this.bits.filter(m => {
      m.life -= dt; m.v.y -= 11 * dt; m.position.addScaledVector(m.v, dt); m.rotation.x += dt * 6; m.rotation.y += dt * 5;
      if (m.life <= 0) m.removeFromParent();
      return m.life > 0;
    });
  }
}
export { THREE };
