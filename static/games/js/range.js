// Animal Range: work out the sum, aim, and catch the animal carrying the answer.
import { THREE, box, makeScene, makeAnimal, walkPose, makeTree, makeCactus, makePine, makeSnowman, makeSnow, makeJungleTree, makePalm, makeEggs, makeRock, makeFlower, makeCloud, brickTexture, makeTag, Burst, ANIMALS, RARITY, animalInfo } from './voxel.js';
import { store, recordAnswer, addAnimal } from './store.js';
import { sfx, speak } from './sound.js';
import { tr } from './lang.js';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Question makers return the sum, near-miss answers, and a tip that shows it without giving the number away
const dots = (n, c = '●') => c.repeat(n);
const add = (a, b) => ({ subject: 'addition', text: `${a} + ${b}`, answer: a + b, near: [a + b + 1, a + b - 1, a + b + 2, a + b - 2, a + b + 3], tip: `${dots(a)} + ${dots(b)}`, say: 'Count all the dots.' });
const sub = (a, b) => ({ subject: 'subtraction', text: `${a} − ${b}`, answer: a - b, near: [a - b + 1, a - b - 1, a - b + 2, a - b - 2, a - b + 3], tip: dots(a - b) + dots(b, '○'), say: 'Count the full dots.' });
const repeat = (n, times) => ({ subject: 'addition', text: Array(times).fill(n).join(' + '), answer: n * times, near: [n * (times + 1), n * (times - 1), n * times + 1, n * times - 1, n * times + 2],
  tip: `Count in ${n}s: ${n}, ${n * 2} …`, say: `Count in ${n}s.` });

// The gap moves to the middle: 3 + ? = 8
const missing = (a, b) => ({ subject: 'addition', text: `${a} + ? = ${a + b}`, ask: `${a} + ? = ${a + b}`, full: `${a} + ${b} = ${a + b}`, aloud: `${a} plus what makes ${a + b}?`, answer: b,
  near: [b + 1, b - 1, a + b, b + 2, b - 2, b + 3], tip: dots(a) + dots(b, '○'), say: 'Count the empty dots.' });
// Whole tens: 20 + 30
const tens = (a, b) => ({ subject: 'addition', text: `${a * 10} + ${b * 10}`, answer: (a + b) * 10, near: [(a + b + 1) * 10, (a + b - 1) * 10, a + b, (a + b + 2) * 10, (a + b) * 10 + 1],
  tip: `${Array(a).fill(10).join(' ')} + ${Array(b).fill(10).join(' ')}`, say: 'Count in tens.' });
// A two-digit number and a few more, without crossing a ten: 23 + 4
const tensOnes = (t, o, b) => ({ subject: 'addition', text: `${t * 10 + o} + ${b}`, answer: t * 10 + o + b, near: [t * 10 + o + b + 1, t * 10 + o + b - 1, (t + 1) * 10 + o + b, t + o + b, t * 10 + o + b + 2],
  tip: `${Array(t).fill(10).join(' ')} ${dots(o)} + ${dots(b)}`, say: 'Count the tens. Then count the dots.' });
const takeTens = (a, b) => ({ subject: 'subtraction', text: `${a * 10} − ${b * 10}`, answer: (a - b) * 10, near: [(a - b + 1) * 10, (a - b - 1) * 10, a - b, (a - b + 2) * 10, (a + b) * 10],
  tip: `${a * 10} → ${(a - 1) * 10} → ?`, say: `Count back in tens, ${b} times.` });
// The first two numbers make ten: 6 + 4 + 5
const makeTen = (a, c) => ({ subject: 'addition', text: `${a} + ${10 - a} + ${c}`, answer: 10 + c, near: [11 + c, 9 + c, 10, 12 + c, 8 + c], tip: `${dots(a)} ${dots(10 - a)} + ${dots(c)}`, say: 'The first two make ten.' });
// Times as equal groups: 3 x 2 is three groups of two
const groups = (k, n) => ({ subject: 'multiplication', text: `${k} × ${n}`, aloud: `${k} groups of ${n}. How many?`, answer: k * n, near: [k * n + n, k * n - n, k + n, k * n + 1, k * n - 1, k * n + 2],
  tip: Array(k).fill(n === 10 ? '10' : dots(n)).join('\u2003'), say: n === 10 ? 'Count in tens.' : `${k} groups of ${n}. Count all the dots.` });
// Two-digit numbers: 34 + 20 changes only the tens, 38 − 5 changes only the ones
const addTens = (t, o, u) => ({ subject: 'addition', text: `${t * 10 + o} + ${u * 10}`, answer: (t + u) * 10 + o, near: [(t + u + 1) * 10 + o, (t + u - 1) * 10 + o, t * 10 + o + u, (t + u) * 10 + o + 1, (t + u) * 10],
  tip: `${Array(t).fill(10).join(' ')} ${dots(o)} + ${Array(u).fill(10).join(' ')}`, say: 'Count all the tens. Then count the dots.' });
const takeOnes = (t, o, b) => ({ subject: 'subtraction', text: `${t * 10 + o} − ${b}`, answer: t * 10 + o - b, near: [t * 10 + o - b + 1, t * 10 + o - b - 1, (t - 1) * 10 + o - b, o - b, t * 10 + o - b + 2],
  tip: `${Array(t).fill(10).join(' ')} ${dots(o - b)}${dots(b, '○')}`, say: 'Count the tens. Then count the full dots.' });
// Halves as two fair shares
const half = n => ({ subject: 'division', text: `Half of ${n * 2}`, aloud: `What is half of ${n * 2}?`, answer: n, near: [n + 1, n - 1, n * 2, n + 2, n - 2],
  tip: `${dots(n)}\u2003${dots(n, '○')}`, say: 'Two fair shares. How many in one share?' });

const VALLEY = { sky: 0x5cc2ff, fog: 0x9fdcff, ground: ['#86e02e', '#7ad326'], wall: ['#c0914f', '#a97a3c'], rim: 0x7ad326, hills: [[26, 5, 0x5fc02a], [20, 9, 0x4fae35], [12, 14, 0x8fa3bd], [7, 18, 0xffffff]], plant: k => makeTree(k, k > 1.1 ? 0x1fa84a : 0x25b53c), flowers: 26 };
const DESERT = { sky: 0x39b8f0, fog: 0xffe3b0, ground: ['#ffd98a', '#f7cb72'], wall: ['#e08a4a', '#cf7538'], rim: 0xf7cb72, hills: [[26, 4, 0xf2bd62], [20, 8, 0xe8ab4c], [14, 12, 0xdc9b3e], [8, 16, 0xd08d32], [3, 20, 0xffe08a]], plant: k => makeCactus(k * 1.15), flowers: 9 };
const SNOW = { sky: 0x6db9ee, fog: 0xd8efff, ground: ['#f3faff', '#dcedf9'], wall: ['#7fb9e2', '#6ca8d6'], rim: 0xffffff, hills: [[26, 5, 0xe6f3fc], [21, 10, 0xb9d8ee], [15, 15, 0x9cc4e2], [10, 20, 0xe6f3fc], [5, 24, 0xffffff]], plant: k => makePine(k * 0.95), flowers: 0, snow: true };
const JUNGLE = { sky: 0x58c9c0, fog: 0xa6e6c4, ground: ['#4fb53a', '#43a332'], wall: ['#3f8f4a', '#35803f'], rim: 0x5fd044, hills: [[26, 6, 0x2f8f3e], [21, 12, 0x277d38], [15, 17, 0x1f6b31], [9, 22, 0x2f8f3e]], plant: k => makeJungleTree(k * 0.85), flowers: 20, river: true };
const DINO = { sky: 0xff9d5c, fog: 0xffd0a0, ground: ['#b9c94a', '#abbb3e'], wall: ['#a8623c', '#965332'], rim: 0x7fae35, hills: [[26, 3, 0x8a5a3a], [20, 6, 0x7a4c30], [14, 9, 0x6a4028], [9, 12, 0x5a3420], [5, 13.5, 0xff5a1f]], plant: k => makePalm(k * 1.4), flowers: 10, dino: true };

// Levels are data: `rounds` picks which `ask` each round uses. Level 1 suits ages 5 to 6.
export const LEVELS = [
  { name: 'Green Valley', animals: 4, rounds: [0, 0, 1, 2, 3], ask: [
    () => add(rnd(1, 5), rnd(1, 4)),                       // up to 9
    () => { const a = rnd(4, 10); return sub(a, rnd(1, 3)); },
    () => add(rnd(5, 10), rnd(2, 5)),                      // up to 15
    () => repeat(pick([2, 5, 10]), 3),                     // the first step to times tables
  ] },
  // Teen numbers, a missing number, and counting in jumps up to 40
  { name: 'Sandy Dunes', theme: DESERT, animals: 5, rounds: [0, 0, 1, 1, 2, 3], ask: [
    () => add(rnd(6, 10), rnd(3, 6)),
    () => sub(rnd(10, 15), rnd(2, 5)),
    () => missing(rnd(2, 6), rnd(2, 4)),
    () => repeat(pick([2, 5, 10]), 4),
  ] },
  // Doubles, taking away from numbers up to 20, whole tens, and bigger missing numbers
  { name: 'Snow Peak', theme: SNOW, animals: 5, rounds: [0, 0, 1, 2, 2, 3], ask: [
    () => { const n = rnd(5, 10); return add(n, n); },
    () => sub(rnd(14, 20), rnd(3, 7)),
    () => tens(rnd(1, 5), rnd(1, 4)),
    () => missing(rnd(8, 12), rnd(3, 7)),
  ] },
  // Tens and ones, taking away tens, making ten, and times as equal groups
  { name: 'Jungle River', skill: 'Mental maths: tens and ones, making ten, and times as equal groups.', theme: JUNGLE, animals: 5, rounds: [0, 0, 1, 2, 3, 3], ask: [
    () => { const o = rnd(1, 5); return tensOnes(rnd(2, 4), o, rnd(2, 4)); },
    () => { const a = rnd(4, 7); return takeTens(a, rnd(2, 3)); },
    () => makeTen(rnd(5, 9), rnd(2, 6)),
    () => groups(rnd(2, 4), pick([2, 3, 5])),
  ] },
  // Changing only the tens or only the ones, bigger groups, and halves
  { name: 'Dino Valley', skill: 'Mental maths: tens and ones, times as equal groups, and halves as fair shares.', theme: DINO, animals: 5, rounds: [0, 1, 2, 2, 3, 3], ask: [
    () => addTens(rnd(2, 5), rnd(1, 5), rnd(1, 3)),
    () => { const o = rnd(5, 9); return takeOnes(rnd(2, 4), o, rnd(2, 4)); },
    () => groups(rnd(3, 5), pick([2, 5, 10])),
    () => half(rnd(2, 10)),
  ] },
];

export class Range {
  constructor(ctx, level) {
    this.ctx = ctx; this.level = LEVELS[level]; this.zone = level; this.look3d = this.level.theme || VALLEY;
    this.scene = makeScene(this.look3d.sky);
    this.scene.fog = new THREE.Fog(this.look3d.fog, 45, 120);
    this.cam = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
    this.cam.position.set(0, 3.4, 4); this.cam.rotation.order = 'YXZ';
    this.yaw = 0; this.pitch = -0.1; this.zoom = 1; this.goal = null;
    this.animals = []; this.flying = []; this.floats = [];
    this.round = 0; this.mistakes = 0; this.combo = 0; this.coins = 0; this.found = []; this.tricky = [];
    this.burst = new Burst(this.scene);
    this.buildWorld(); this.buildUI(); this.nextRound();
  }

  buildWorld() {
    const s = this.scene, L = this.look3d, wall = c => new THREE.MeshLambertMaterial({ map: c });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 90).rotateX(-Math.PI / 2), wall(brickTexture(...L.ground, 7, 24)));
    ground.position.z = -35; s.add(ground);
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 16), wall(brickTexture(...L.wall, 12, 2)));
      m.position.set(side * 13, 8, -35); m.rotation.y = -side * Math.PI / 2; s.add(m);
      box(s, 2, 0.8, 90, side * 14, 16.2, -35, L.rim);
    }
    // Stepped hills close the far end
    L.hills.forEach(([w, h, c], i) => box(s, w, h, 4, 0, h / 2, -70 - i * 4, c));
    for (const [x, y, z, k] of [[-14, 25, -80, 1.6], [12, 30, -90, 2], [2, 22, -75, 1.1]]) { const c = makeCloud(k); c.position.set(x, y, z); s.add(c); }
    for (const [x, z, k] of [[-11, -7, 0.9], [11, -10, 1], [-11.2, -22, 1.2], [11.2, -27, 1.1], [-10.8, -41, 1.3], [11, -46, 1.4], [-8, -56, 1.3], [7, -58, 1.5]]) { const t = L.plant(k); t.position.set(x, 0, z); s.add(t); }
    for (const [x, z, k] of [[-10.5, -14, 1], [10.8, -18, 1.2], [-11, -32, 1.5], [11, -37, 1.3]]) { const r = makeRock(k); r.position.set(x, 0, z); r.rotation.y = x; s.add(r); }
    if (L.snow) {
      for (const [x, z, k] of [[-8.5, -11, 0.9], [9, -23, 1.1]]) { const m = makeSnowman(k); m.position.set(x, 0, z); m.rotation.y = -x * 0.06; s.add(m); }
      this.snow = makeSnow(); s.add(this.snow);
    }
    if (L.dino) {
      const lava = c => new THREE.MeshBasicMaterial({ color: c, fog: false });         // glows through the haze
      for (const [x, z] of [[-7.5, -9], [8.6, -20], [-9, -30]]) { const e = makeEggs(); e.position.set(x, 0, z); e.rotation.y = x; s.add(e); }
      for (const [x, y, z, h] of [[0, 10.5, -79.8, 3], [-1.5, 7.5, -75.8, 3], [0.8, 4.5, -71.8, 3], [-0.6, 1.5, -67.8, 3]]) box(s, 1.6, h, 0.4, x, y, z, lava(0xff4a12)); box(s, 5, 1.2, 4, 0, 12.8, -85.9, lava(0xff4a12)); box(s, 3, 1.4, 3, 0, 14, -86, lava(0xffe04a));
    }
    if (L.river) {
      box(s, 26, 0.06, 4.6, 0, 0.03, -4.6, 0x2fb4f0); for (const z of [-2.2, -7]) box(s, 26, 0.16, 0.4, 0, 0.08, z, 0xe8cf8a);
      for (const [x, z, w] of [[-5.5, -3.8, 1.2], [-2.4, -5.8, 0.9], [3.2, -4, 1.1], [6.6, -5.6, 1.3]]) { box(s, w, 0.08, w, x, 0.1, z, 0x3fd14a); box(s, w * 0.3, 0.22, w * 0.3, x, 0.22, z, 0xff8fc4); }
      box(s, 5, 20, 0.6, 0, 10, -67.6, 0x7fdcff); for (const x of [-1.5, 0.2, 1.6]) box(s, 0.5, 20, 0.2, x, 10, -67.2, 0xffffff);
    }
    for (let i = 0; i < L.flowers; i++) { const f = makeFlower([0xff5a8a, 0xffffff, 0xffd02b, 0x8d4bff][i % 4]); f.position.set((Math.random() - 0.5) * 22, 0, (L.river ? -8 : -4) - Math.random() * 41); s.add(f); }
  }

  buildUI() {
    this.ctx.ui.innerHTML = `
      <div class="ask" aria-live="polite"><small>Catch the animal with the answer</small><b id="r-q" dir="auto"></b><i id="r-tip" dir="auto"></i></div>
      <div class="ring" id="r-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38"/><path d="M50 2v18M50 80v18M2 50h18M80 50h18"/><circle class="dot" cx="50" cy="50" r="3"/></svg></div>
      <div class="zoom"><button id="r-in" aria-label="Zoom in">+</button><input id="r-zoom" type="range" min="1" max="3" step="0.1" value="1" aria-label="Zoom"><button id="r-out" aria-label="Zoom out">−</button></div>
      <button class="fire" id="r-fire"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="8"/><path d="M24 1v11M24 36v11M1 24h11M36 24h11"/></svg>CATCH</button>`;
    const $ = id => this.ctx.ui.querySelector('#' + id);
    this.el = { q: $('r-q'), tip: $('r-tip'), ring: $('r-ring'), zoom: $('r-zoom'), fire: $('r-fire') };
    this.el.zoom.oninput = () => { this.zoom = +this.el.zoom.value; };
    const step = d => { this.zoom = Math.min(3, Math.max(1, this.zoom + d)); this.el.zoom.value = this.zoom; sfx.tap(); };
    $('r-in').onclick = () => step(0.5); $('r-out').onclick = () => step(-0.5);
    this.el.fire.onclick = () => this.fire();
  }

  nextRound() {
    const L = this.level;
    this.ctx.progress(this.round, L.rounds.length);
    if (this.round >= L.rounds.length) return this.finish();
    this.animals.forEach(a => { a.tag.free(); a.g.removeFromParent(); });
    this.animals = [];
    const tier = L.rounds[this.round], last = this.q?.text;
    do this.q = L.ask[tier](); while (this.q.text === last);      // never the same sum twice running
    this.goal = { yaw: 0, pitch: -0.1 }; this.zoom = 1; this.el.zoom.value = 1;      // every round starts with all the animals in view
    this.tries = 0; this.busy = false;
    this.el.q.textContent = tr(this.q.ask || `${this.q.text} = ?`); this.el.tip.textContent = this.round ? '' : tr('Tap an animal to aim. Then press Catch.');
    speak(this.round ? '' : 'Catch the animal with the answer.', this.q.aloud || `What is ${this.q.text}?`);
    const wild = ANIMALS.filter(a => !a.from && (a.zone ?? this.zone) === this.zone);
    const fresh = wild.filter(a => a.rarity === tier && !this.found.includes(a.id));
    const newOnes = fresh.filter(a => !store.animals.includes(a.id));
    const local = newOnes.filter(a => a.zone === this.zone);     // this level's own animals come first
    const star = pick(local.length ? local : newOnes.length ? newOnes : fresh.length ? fresh : wild.filter(a => a.rarity === tier));
    const others = shuffle(wild.filter(a => a.id !== star.id)).slice(0, L.animals - 1);
    const near = shuffle([...new Set(this.q.near)].filter(n => n > 0 && n !== this.q.answer)).slice(0, L.animals - 1);
    while (near.length < L.animals - 1) { const n = this.q.answer + rnd(3, 9) + near.length; if (!near.includes(n)) near.push(n); }
    const spots = shuffle([...Array(L.animals).keys()]);
    [star, ...others].forEach((info, i) => {
      const far = Math.random();
      const g = makeAnimal(info.id, store.hats[info.id]), n = i ? near[i - 1] : this.q.answer;
      g.scale.setScalar(1.35);
      const a = { g, info, n, d: 20, spot: spots[i], far, home: new THREE.Vector3(), t: Math.random() * 9, sp: 0.5 + Math.random() * 0.5, grow: -i * 0.07, out: false };
      this.place(a);
      a.tag = makeTag(String(n), '#ffffff', '#1d2a5b', 0.75 + a.d * 0.036);
      a.tag.position.y = 0; this.scene.add(a.tag); this.scene.add(g); this.animals.push(a);
    });
  }

  // Half of what the camera sees, as tangents. Narrow screens get a wider view so that every animal fits
  lens() {
    const { w, h } = this.ctx.view, tall = h > w, t = Math.tan((tall ? 34 : 28) * Math.PI / 180);
    return tall ? Math.min(Math.max(t, 0.36 * h / w), 0.9) : t;
  }
  // Spread the animals evenly across the screen
  place(a) {
    const { w, h } = this.ctx.view, n = this.level.animals, gap = Math.min(0.22, 2 * Math.atan(this.lens() * w / h * 0.76) / (n - 1));
    const ang = (a.spot - (n - 1) / 2) * gap; this.roam = gap < 0.15 ? 0.25 : 0.5;
    a.d = Math.min((gap < 0.15 ? 19 : 15) + a.far * (gap < 0.15 ? 9 : 20), 9.5 / Math.abs(Math.tan(ang) || 0.01));
    a.home.set(Math.tan(ang) * a.d, 0, 4 - a.d);
  }

  centre(a) { return new THREE.Vector3(a.g.position.x, 1.2, a.g.position.z); }
  // Nearest catchable animal to a direction, with a little help for small fingers
  nearest(dir, help = 1) {
    let best = null, bestA = 9;
    for (const a of this.animals) if (!a.out) {
      const ang = dir.angleTo(this.centre(a).sub(this.cam.position));
      const tagAng = dir.angleTo(new THREE.Vector3().copy(a.tag.position).sub(this.cam.position));
      const m = Math.min(ang, tagAng);
      if (m < Math.max(0.045, 1.15 / a.d) * help && m < bestA) { best = a; bestA = m; }
    }
    return best;
  }
  look(dir) { return { yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.asin(dir.y / dir.length()) }; }

  drag(dx, dy) {
    this.goal = null;
    const k = this.cam.fov * Math.PI / 180 / this.ctx.view.h * 1.1;
    this.yaw += dx * k; this.pitch += dy * k; this.clamp();
  }
  clamp() { this.yaw = Math.max(-0.75, Math.min(0.75, this.yaw)); this.pitch = Math.max(-0.4, Math.min(0.25, this.pitch)); }
  tap(x, y) {
    const { w, h } = this.ctx.view;
    const dir = new THREE.Vector3(x / w * 2 - 1, 1 - y / h * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize();
    const a = this.nearest(dir, 1.3);
    if (a) { this.goal = this.look(this.centre(a).sub(this.cam.position)); sfx.tap(); }
  }
  key(e) {
    const s = 0.05 / this.zoom, m = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (m) { this.goal = null; this.yaw += m[0]; this.pitch += m[1]; this.clamp(); e.preventDefault(); }
    if (e.key === ' ') { e.preventDefault(); this.fire(); }
  }

  fire() {
    if (this.busy || this.flying.length) return;
    sfx.shoot();
    const dir = new THREE.Vector3(); this.cam.getWorldDirection(dir);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshLambertMaterial({ color: 0x8ff0ff, transparent: true, opacity: 0.8 }));
    const from = this.cam.position.clone().addScaledVector(dir, 1.5); from.y -= 0.7;
    const to = this.target ? this.centre(this.target) : this.cam.position.clone().addScaledVector(dir, 40);
    this.scene.add(ball); this.flying.push({ ball, from, to, t: 0, hit: this.target });
  }

  land(a) {
    if (!a) return this.ctx.say('Missed! Put the ring on an animal.');
    const q = this.q, right = a.n === q.answer;
    if (this.tries === 0) recordAnswer(q.subject, q.text, right);
    if (right) {
      this.busy = true; sfx.right();
      this.combo = this.tries === 0 ? this.combo + 1 : 0;
      const r = RARITY[a.info.rarity], won = this.tries === 0 ? r.coins + Math.min(this.combo - 1, 5) : Math.ceil(r.coins / 2);
      this.coins += won; this.found.push(a.info.id);
      const isNew = addAnimal(a.info.id);
      this.ctx.say(`${r.name} ${a.info.name}! ${isNew ? 'New friend for your valley' : `+${won} coins`}`, r.color);
      const bub = new THREE.Mesh(new THREE.SphereGeometry(1.7, 20, 14), new THREE.MeshLambertMaterial({ color: 0x9ff3ff, transparent: true, opacity: 0.4 }));
      bub.position.copy(a.g.position); bub.position.y = 1.3; this.scene.add(bub);
      this.burst.pop(this.centre(a), 34, 6);
      a.tag.visible = false; a.out = true; this.floats.push({ a, bub, t: 0 });
      this.el.q.textContent = tr(this.full(q));
    } else {
      sfx.wrong(); this.mistakes++; this.tries++; this.combo = 0;
      a.out = true; a.run = 0;
      a.tag.free(); a.tag = makeTag('✕ ' + a.n, '#ffb3ab', '#8c1d12', 0.75 + a.d * 0.036); this.scene.add(a.tag);
      this.el.tip.textContent = tr(q.tip);
      if (!this.tricky.includes(this.full(q))) this.tricky.push(this.full(q));
      this.ctx.say(`Not ${a.n}. Try again!`, '', q.say);
    }
  }

  update(dt, t) {
    const v = this.ctx.view;
    if (this.goal) {
      const k = Math.min(1, dt * 9);
      this.yaw += (this.goal.yaw - this.yaw) * k; this.pitch += (this.goal.pitch - this.pitch) * k;
      if (Math.abs(this.goal.yaw - this.yaw) + Math.abs(this.goal.pitch - this.pitch) < 0.002) this.goal = null;
    }
    const want = 2 * Math.atan(this.lens() / this.zoom) * 180 / Math.PI;
    this.cam.fov += (want - this.cam.fov) * Math.min(1, dt * 10);
    this.cam.aspect = v.w / v.h; this.cam.rotation.set(this.pitch, this.yaw, 0); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();

    for (const a of this.animals) {
      a.grow = Math.min(1, a.grow + dt * 2.6);
      const s = Math.max(0.001, a.grow < 1 ? a.grow * (1 + 0.35 * Math.sin(a.grow * Math.PI)) : 1);
      a.g.scale.setScalar(1.35 * s);
      if (a.caught) continue;
      if (a.run !== undefined) {              // a wrong animal trots off home, unharmed
        a.run += dt; a.g.position.z -= dt * 5; a.g.rotation.y = Math.PI; walkPose(a.g, t * 1.6);
        if (a.run > 2) { a.g.visible = false; a.tag.visible = false; }
      } else {
        const u = t * a.sp + a.t, dx = Math.cos(u) * 0.8;
        a.g.position.set(a.home.x + Math.sin(u) * this.roam, 0, a.home.z + Math.sin(u * 0.7) * 0.5);
        a.g.rotation.y = dx > 0 ? 0.7 : -0.7; walkPose(a.g, u * 1.2, 0.8);
      }
      a.tag.position.set(a.g.position.x, 2.75 + a.tag.scale.y / 2, a.g.position.z);
    }
    const dir = new THREE.Vector3(); this.cam.getWorldDirection(dir);
    this.target = this.busy ? null : this.nearest(dir);
    this.el.ring.classList.toggle('on', !!this.target);

    this.flying = this.flying.filter(f => {
      f.t += dt / 0.42; f.ball.position.lerpVectors(f.from, f.to, Math.min(1, f.t)); f.ball.position.y += Math.sin(Math.min(1, f.t) * Math.PI) * 1.2;
      if (f.t < 1) return true;
      f.ball.removeFromParent(); this.land(f.hit); return false;
    });
    this.floats = this.floats.filter(f => {
      f.t += dt; f.a.caught = true;
      f.a.g.position.y = f.t * f.t * 2.6; f.a.g.rotation.y += dt * 3; f.bub.position.y = 1.3 + f.a.g.position.y; f.bub.scale.setScalar(1 + Math.sin(t * 8) * 0.03);
      if (f.t < 1.7) return true;
      f.bub.removeFromParent(); this.round++; this.nextRound(); return false;
    });
    this.burst.update(dt);
    this.snow?.fall(dt);
  }
  finish() {
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: this.found, tricky: this.tricky, skill: this.level.skill || 'Mental maths: adding, taking away and counting in jumps.',
      line: `You caught ${this.found.length} animals${this.mistakes ? '' : ' without a single mistake'}.` });
  }
  full(q) { return q.full || `${q.text} = ${q.answer}`; }
  layout() { this.animals.forEach(a => this.place(a)); }      // also when the phone is turned
  dispose() {}
  answerFor() { return this.animals.find(a => a.n === this.q.answer); }
}
