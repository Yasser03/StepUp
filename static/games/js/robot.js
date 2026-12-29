// Robo Rescue: plan the whole route first, then press Go and watch the robot follow it.
import { THREE, box, makeScene, makeAnimal, walkPose, makeRobot, makeTree, makeCloud, shadow, frame, Burst } from './voxel.js';
import { addAnimal } from './store.js';
import { sfx } from './sound.js';

// S start  G pup  # path  * gem  R rock (jump it)  . gap
// Levels are data. To open level 2, give it `maps`.
export const LEVELS = [
  { name: 'First Steps', maps: [
    { rows: ['G', '#', '#', 'S'], tell: 'Tap Forward to build a plan. Then press Go!' },
    { rows: ['##G', '#..', 'S..'], tell: 'The robot turns on the spot. Turn, then go forward.' },
    { rows: ['G#.', '.#.', '...', '.#.', 'S#.'], tell: 'Jump leaps over one square. Can he cross the gap?' },
    { rows: ['##G', '#R#', 'S#*'], tell: 'Pick up the gem before you reach the pup.' },
    { rows: ['*#.#G', '#....', 'S*...'], tell: 'Two gems and a gap. Plan it all before you press Go.' },
  ] },
  { name: 'Loop Lagoon' }, { name: 'Gem Mine' }, { name: 'Button Bridge' }, { name: 'Robot City' },
];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];       // north, east, south, west
const ICON = {
  F: '<path d="M24 40V10M11 22 24 9l13 13"/>', L: '<path d="M37 40V26a8 8 0 0 0-8-8H10M19 8 9 18l10 10"/>',
  R: '<path d="M11 40V26a8 8 0 0 1 8-8h19M29 8l10 10-10 10"/>', J: '<path d="M8 36c2-24 27-28 31-7M29 25l10 5 5-10"/>',
};
const NAME = { F: 'Forward', L: 'Turn left', R: 'Turn right', J: 'Jump' };
const svg = k => `<svg viewBox="0 0 48 48">${ICON[k]}</svg>`;

export function parse(rows) {
  const m = { cells: {}, gems: [], w: rows[0].length, h: rows.length };
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '.') return;
    m.cells[`${x},${y}`] = c;
    if (c === 'S') m.start = [x, y]; if (c === 'G') m.goal = [x, y]; if (c === '*') m.gems.push(`${x},${y}`);
  }));
  return m;
}
// One command. `ok` false means a bump or a fall.
export function step(m, s, cmd) {
  if (cmd === 'L') return { ...s, d: (s.d + 3) % 4, ok: true };
  if (cmd === 'R') return { ...s, d: (s.d + 1) % 4, ok: true };
  const n = cmd === 'J' ? 2 : 1, x = s.x + DIRS[s.d][0] * n, y = s.y + DIRS[s.d][1] * n, c = m.cells[`${x},${y}`];
  return { x, y, d: s.d, ok: !!c && c !== 'R', rock: c === 'R' };
}
// Shortest plan, used for how many slots to offer
export function solve(m) {
  const start = { x: m.start[0], y: m.start[1], d: 0, got: 0, path: '' }, all = (1 << m.gems.length) - 1, seen = new Set(), q = [start];
  while (q.length) {
    const s = q.shift(), k = [s.x, s.y, s.d, s.got].join();
    if (seen.has(k)) continue; seen.add(k);
    if (s.x === m.goal[0] && s.y === m.goal[1]) { if (s.got === all) return s.path; continue; }
    for (const c of 'FLRJ') {
      const n = step(m, s, c); if (!n.ok) continue;
      const g = m.gems.indexOf(`${n.x},${n.y}`);
      q.push({ x: n.x, y: n.y, d: n.d, got: g < 0 ? s.got : s.got | (1 << g), path: s.path + c });
    }
  }
  return null;
}

export class Robo {
  constructor(ctx, level) {
    this.ctx = ctx; this.maps = LEVELS[level].maps; this.i = 0; this.mistakes = 0; this.coins = 0;
    this.scene = makeScene(0x35c3e8); this.cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.yaw = 0.42; this.burst = new Burst(this.scene);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1fa9d6 }));
    sea.position.y = -3; this.scene.add(sea);
    for (const [x, z, k] of [[-9, -9, 1], [9, -13, 1.3], [-13, 3, 1.2], [12, 1, 0.9]]) {
      const isle = new THREE.Group(); box(isle, 5, 1, 4.4, 0, 0, 0, 0xf6d98a); box(isle, 4, 0.7, 3.4, 0, 0.8, 0, 0x7ad326);
      const t = makeTree(0.8); t.position.y = 1.15; isle.add(t); isle.position.set(x, -3, z); isle.scale.setScalar(k); this.scene.add(isle);
    }
    this.clouds = [[-10, 5, -22], [11, 7, -26]].map(p => { const c = makeCloud(0.9); c.position.set(...p); this.scene.add(c); return c; });
    ctx.ui.innerHTML = `
      <div class="panel" id="b-panel">
        <p class="tell" id="b-tell" aria-live="polite"></p>
        <div class="plan" id="b-plan" aria-label="Your plan"></div>
        <div class="keys">${Object.keys(NAME).map(k => `<button data-c="${k}" aria-label="${NAME[k]}">${svg(k)}<span>${NAME[k]}</span></button>`).join('')}</div>
        <div class="row"><button class="soft" id="b-undo">Undo</button><button class="soft" id="b-clear">Clear</button><button class="go" id="b-go">Go!</button></div>
      </div>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { panel: $('b-panel'), tell: $('b-tell'), plan: $('b-plan'), go: $('b-go') };
    ctx.ui.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => this.push(b.dataset.c); });
    $('b-undo').onclick = () => this.edit(() => this.plan.pop());
    $('b-clear').onclick = () => this.edit(() => { this.plan = []; });
    this.el.go.onclick = () => this.run();
    this.el.plan.onclick = e => { const n = e.target.closest('[data-i]'); if (n) this.edit(() => this.plan.splice(+n.dataset.i, 1)); };
    this.load();
  }
  load() {
    this.ctx.progress(this.i, this.maps.length);
    if (this.i >= this.maps.length) return this.finish();
    const L = this.maps[this.i], m = this.m = parse(L.rows);
    this.slots = solve(m).length + 3; this.plan = []; this.bad = -1; this.running = false;
    this.world?.removeFromParent();
    const g = this.world = new THREE.Group(); this.scene.add(g);
    this.at = (x, y) => new THREE.Vector3((x - (m.w - 1) / 2) * 1.5, 0, (y - (m.h - 1) / 2) * 1.5);
    this.gemMesh = {};
    for (const [k, c] of Object.entries(m.cells)) {
      const [x, y] = k.split(',').map(Number), p = this.at(x, y);
      box(g, 1.42, 0.5, 1.42, p.x, -0.25, p.z, c === 'S' ? 0xffd02b : c === 'G' ? 0xff8fb0 : (x + y) % 2 ? 0x86e02e : 0x74cc22);
      box(g, 1.3, 0.8, 1.3, p.x, -0.9, p.z, 0xa97a3c); box(g, 0.9, 0.6, 0.9, p.x, -1.55, p.z, 0x8d632e);
      if (c === 'R') { box(g, 1.05, 0.7, 1.05, p.x, 0.35, p.z, 0x9aa8bd); box(g, 0.65, 0.4, 0.65, p.x + 0.1, 0.85, p.z, 0xb3bfd1); }
      if (c === '*') { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshLambertMaterial({ color: 0xff3d8b, emissive: 0x7a0f3f })); d.position.set(p.x, 0.65, p.z); g.add(d); shadow(g, 0.3, p.x, p.z); this.gemMesh[k] = d; }
    }
    this.pup = makeAnimal('robodog'); this.pup.scale.setScalar(0.75); this.pup.position.copy(this.at(...m.goal)); this.pup.rotation.y = 0.4; g.add(this.pup);
    this.bot = makeRobot(); g.add(this.bot); this.home();
    this.el.tell.textContent = L.tell; this.draw(); this.layout();
  }
  home() {
    const [x, y] = this.m.start; this.s = { x, y, d: 0 }; this.got = [];
    this.bot.position.copy(this.at(x, y)); this.bot.rotation.set(0, Math.PI, 0); this.bot.visible = true;
    Object.values(this.gemMesh).forEach(d => { d.visible = true; });
  }
  edit(f) { if (this.running) return; f(); this.bad = -1; sfx.tap(); this.draw(); }
  push(c) { if (!this.running && this.plan.length < this.slots) this.edit(() => this.plan.push(c)); }
  draw(now = -1) {
    this.el.plan.innerHTML = Array.from({ length: this.slots }, (_, i) => this.plan[i]
      ? `<button data-i="${i}" class="${i === now ? 'now' : i === this.bad ? 'bad' : ''}" aria-label="Step ${i + 1}: ${NAME[this.plan[i]]}. Tap to remove">${svg(this.plan[i])}</button>` : '<span></span>').join('');
    this.el.go.disabled = this.running || !this.plan.length;
  }
  key(e) {
    const c = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R', j: 'J', J: 'J' }[e.key];
    if (c) { e.preventDefault(); this.push(c); }
    if (e.key === 'Backspace') this.edit(() => this.plan.pop());
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') this.run();
  }
  run() { if (this.running || !this.plan.length) return; this.home(); this.running = true; this.bad = -1; this.pc = -1; this.next(); }
  next() {
    this.pc++;
    if (this.pc >= this.plan.length) {
      return this.fail(this.pc - 1, `He stopped before the pup. What comes after step ${this.pc}?`);
    }
    this.draw(this.pc); sfx.step();
    const c = this.plan[this.pc], n = step(this.m, this.s, c), from = this.bot.position.clone(), r = this.bot.rotation.y;
    this.move = { t: 0, c, n, from, to: this.at(n.x, n.y), r, r2: c === 'L' ? r + Math.PI / 2 : c === 'R' ? r - Math.PI / 2 : r, len: c === 'J' ? 0.6 : 0.42 };
  }
  fail(i, why, falling = false) { this.falling = falling; this.mistakes++; sfx.wrong(); this.bad = i; this.running = false; this.move = null; this.el.tell.textContent = why; this.reset = 0.9; this.draw(); }
  arrive() {
    const { n } = this.move; this.move = null;
    if (!n.ok) return this.fail(this.pc, n.rock ? `Step ${this.pc + 1}: bump! There is a rock. Tap that step to change it.` : `Step ${this.pc + 1}: splash! No path there. Tap that step to change it.`, !n.rock);
    this.s = n; const k = `${n.x},${n.y}`, d = this.gemMesh[k];
    if (d?.visible) { d.visible = false; this.got.push(k); sfx.gem(); this.burst.pop(d.position, 12, 3); }
    if (n.x === this.m.goal[0] && n.y === this.m.goal[1]) {
      if (this.got.length < this.m.gems.length) return this.fail(this.pc, 'You found the pup, but a gem is still out there. Get every gem first.');
      sfx.right(); this.coins += 12; this.won = 1.5; this.burst.pop(this.pup.position, 40, 5); this.ctx.say(['Brilliant plan!', 'You did it!', 'Super thinking!'][this.i % 3], '#2f8f1f');
      return;
    }
    this.next();
  }
  update(dt, t) {
    const mv = this.move;
    if (mv) {
      mv.t = Math.min(1, mv.t + dt / mv.len); const u = mv.t;
      if (mv.c === 'L' || mv.c === 'R') this.bot.rotation.y = mv.r + (mv.r2 - mv.r) * u;
      else {
        const stop = mv.n.rock && mv.c === 'F' ? 0.35 : 1;
        this.bot.position.lerpVectors(mv.from, mv.to, u * stop); this.bot.position.y = mv.c === 'J' ? Math.sin(u * Math.PI) * 1.2 : 0;
        walkPose(this.bot, t * 1.6);
      }
      if (u >= 1) this.arrive();
    }
    if (this.reset > 0) {
      this.reset -= dt;
      if (this.falling) { this.bot.position.y -= dt * 7; this.bot.rotation.x += dt * 4; }
      if (this.reset <= 0) this.home();
    }
    if (this.won > 0) {
      this.won -= dt; this.bot.position.y = Math.abs(Math.sin(t * 9)) * 0.35; this.pup.position.y = Math.abs(Math.cos(t * 9)) * 0.35; this.pup.position.x = this.at(...this.m.goal).x + 0.45; this.bot.position.x = this.at(...this.m.goal).x - 0.45;
      if (this.won <= 0) { this.i++; this.load(); }
    }
    Object.values(this.gemMesh).forEach(d => { d.rotation.y = t * 2; });
    this.clouds.forEach((c, i) => { c.position.x += dt * 0.25; if (c.position.x > 20) c.position.x = -20 - i * 4; });
    this.burst.update(dt);
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: -0.2, z: 0 }, Math.max(this.m.w, this.m.h, 3) * 0.75 + 0.9, this.yaw, 0.82);
  }
  drag(dx) { this.yaw = Math.max(-0.7, Math.min(0.7, this.yaw - dx * 0.006)); }
  tap() {}
  layout() { this.inset = this.ctx.panelInset(this.el.panel); }
  finish() {
    const isNew = addAnimal('robodog');
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? ['robodog'] : [], tricky: [], skill: 'Coding: planning steps in order, then finding and fixing the wrong one.',
      line: isNew ? 'You saved the Robo-pup! It lives in your valley now.' : 'You saved the Robo-pup again.' });
  }
  dispose() {}
}
