// Robo Rescue: plan the whole route first, then press Go and watch the robot follow it.
import { THREE, box, makeScene, makeAnimal, walkPose, makeRobot, makeTree, makePalm, makeCrystal, makeSkyscraper, makeCloud, makeTag, shadow, frame, Burst } from './voxel.js';
import { addAnimal } from './store.js';
import { sfx, speak } from './sound.js';
import { tr, localize } from './lang.js';

// S start  G pup  # path  * gem  R rock (jump it)  . gap
// B red button opens = red bridge   C blue button opens - blue bridge
// Levels are data.
// `loop` adds the Repeat button. A loop map sets `slots` so the plan only fits when he uses it.
export const LEVELS = [
  { name: 'First Steps', friend: 'robodog', pet: 'pup', maps: [
    { rows: ['G', '#', '#', 'S'], tell: 'Tap Forward 3 times. Then press Go!' },
    { rows: ['##G', '#..', 'S..'], tell: 'Go forward, then turn right, then go forward.' },
    { rows: ['G', '#', '.', '#', 'S'], tell: 'Oh no, a gap! Jump over it.' },
    { rows: ['G##', '..#', '..*', '..S'], tell: 'Pick up the gem on your way.' },
    { rows: ['##G', '#R#', 'S#*'], tell: 'Get the gem first. Then find the pup.' },
  ] },
  { name: 'Loop Lagoon', friend: 'robocat', pet: 'kitten', loop: true, look: { sky: 0x6fd8ff, sea: 0x18c5c0, tiles: [0xffe09a, 0xffd076], plant: () => makePalm(0.85) }, maps: [
    { slots: 2, rows: ['G', '#', '#', '#', '#', 'S'], tell: 'Tap Forward. Then tap Repeat until it says 5.' },
    { slots: 2, rows: ['G', '.', '#', '.', '#', '.', 'S'], tell: 'Lots of gaps! Can you repeat a jump?' },
    { slots: 4, rows: ['###G', '#...', '#...', '#...', 'S...'], tell: 'Go up, turn right, then go along. Use Repeat two times.' },
    { slots: 4, rows: ['G*##', '...#', '...*', '...S'], tell: 'Get both gems. How many steps is each side?' },
    { slots: 6, rows: ['#*##', '...#', '#..G', '....', 'S...'], tell: 'The big one! Jump, then walk. Repeat will help you.' },
  ] },
  // Bug hunt: `bug` is a ready-made plan with exactly one wrong step to find and change
  { name: 'Gem Mine', friend: 'robodino', pet: 'dino', fix: true, look: { sky: 0x3a2a78, sea: 0x241a55, tiles: [0x9db4e0, 0x86a0d2], isle: 0x6a58b8, plant: () => makeCrystal(1), dark: true }, maps: [
    { rows: ['G', '#', '#', 'S'], bug: 'FRF', tell: 'Oh no! This plan has one wrong step. Press Go and watch.' },
    { rows: ['##G', '#..', 'S..'], bug: 'FFLFF', tell: 'One step is wrong again. Press Go to find it.' },
    { rows: ['G', '#', '.', '#', 'S'], bug: 'FFF', tell: 'Mind the gap! Which step should be a jump?' },
    { rows: ['*#RG', '#...', 'S...'], bug: 'FFRFF', tell: 'There is a rock in the way. Fix one step.' },
    { rows: ['##*#', '#..#', '#..G', 'S...'], bug: 'FFFRFFFLFF', tell: 'The big one! Watch closely. Only one step is wrong.' },
  ] },
  // New idea: order matters. A bridge stays shut until the robot lands on its button.
  // Bridges are two squares long, so a jump cannot skip a shut one
  { name: 'Button Bridge', friend: 'robobunny', pet: 'bunny', skill: 'Coding: doing things in the right order, so one action makes the next one possible.', look: { sky: 0xffc98a, sea: 0x2f62c9, tiles: [0xe6f3d2, 0xd2e6b8], plant: () => makeTree(0.9) }, maps: [
    { rows: ['G', '=', '=', 'B', 'S'], tell: 'Step on the red button. It opens the red bridge!' },
    { rows: ['G==#', '...B', '...S'], tell: 'Press the button. Then turn and cross the bridge.' },
    { rows: ['G', '=', '=', 'B', '.', '#', 'S'], tell: 'Can you jump onto the button?' },
    { rows: ['G--C', '...=', '...=', '...B', '...S'], tell: 'Two buttons! Red opens red. Blue opens blue.' },
    { rows: ['G.', '=.', '=.', '##', '#B', 'S.'], tell: 'The big one! The bridge is shut. Get to the button first.' },
  ] },
  // New idea: spot the pattern. The whole plan plays again and again until the robot arrives, falls, or goes in a circle
  { name: 'Robot City', friend: 'robodragon', pet: 'dragon', cycle: true, skill: 'Coding: finding a pattern, so a short plan can do a long job.', look: { sky: 0x2b2f6b, sea: 0x1c2350, tiles: [0x9fb2dc, 0x8a9dca], isle: 0x55628a, plant: () => makeSkyscraper(0.8), dark: true }, maps: [
    { slots: 1, rows: ['G', '#', '#', '#', '#', 'S'], tell: 'This plan plays again and again! You only need one step.' },
    { slots: 2, rows: ['G', '.', '#', '#', '.', '#', 'S'], tell: 'Walk, then a gap. Walk, then a gap. What is the pattern?' },
    { slots: 4, rows: ['####', '#..#', '#..#', 'S..G'], tell: 'Go around the corners. Every side is the same!' },
    { slots: 4, rows: ['..#G', '.##.', '##..', 'S...'], tell: 'Stairs! Work out one stair. The robot does the rest.' },
    { slots: 4, rows: ['..#G', '....', '.#*.', '....', '#*..', '....', 'S...'], tell: 'The big one! Giant stairs. Find the pattern.' },
  ] },
];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];       // north, east, south, west
const ICON = {
  F: '<path d="M24 40V10M11 22 24 9l13 13"/>', L: '<path d="M37 40V26a8 8 0 0 0-8-8H10M19 8 9 18l10 10"/>',
  R: '<path d="M11 40V26a8 8 0 0 1 8-8h19M29 8l10 10-10 10"/>', J: '<path d="M8 36c2-24 27-28 31-7M29 25l10 5 5-10"/>',
};
const NAME = { F: 'Forward', L: 'Turn left', R: 'Turn right', J: 'Jump' };
const LOOP = '<svg viewBox="0 0 48 48"><path d="M10 26a14 14 0 0 1 25-9M38 22a14 14 0 0 1-25 9M36 7v11H25M12 41V30h11"/></svg>';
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
  const on = s.on || '';
  if (cmd === 'L') return { ...s, d: (s.d + 3) % 4, ok: true };
  if (cmd === 'R') return { ...s, d: (s.d + 1) % 4, ok: true };
  const n = cmd === 'J' ? 2 : 1, x = s.x + DIRS[s.d][0] * n, y = s.y + DIRS[s.d][1] * n, c = m.cells[`${x},${y}`];
  const shut = (c === '=' && !on.includes('B')) || (c === '-' && !on.includes('C'));
  return { x, y, d: s.d, on: 'BC'.includes(c || '?') && !on.includes(c) ? on + c : on, ok: !!c && c !== 'R' && !shut, rock: c === 'R', shut };
}
export const MAX_REPEAT = 5;
// Fewest blocks when each block can repeat
export function solveLoop(m) {
  const all = (1 << m.gems.length) - 1, seen = new Set();
  let edge = [{ x: m.start[0], y: m.start[1], d: 0, got: 0, plan: [] }];
  while (edge.length) {
    const next = [];
    for (const s of edge) {
      const k = [s.x, s.y, s.d, s.got, s.on].join(); if (seen.has(k)) continue; seen.add(k);
      for (const c of 'FLRJ') for (let n = 1, at = s; n <= MAX_REPEAT; n++) {
        const t = step(m, at, c); if (!t.ok) break;
        const g = m.gems.indexOf(`${t.x},${t.y}`);
        at = { ...t, got: g < 0 ? at.got : at.got | (1 << g), plan: [...s.plan, { c, n }] };
        if (t.x === m.goal[0] && t.y === m.goal[1]) { if (at.got === all) return at.plan; break; }
        next.push(at);
      }
    }
    edge = next;
  }
  return null;
}
// Shortest plan, used for how many slots to offer
export function solve(m) {
  const start = { x: m.start[0], y: m.start[1], d: 0, got: 0, path: '' }, all = (1 << m.gems.length) - 1, seen = new Set(), q = [start];
  while (q.length) {
    const s = q.shift(), k = [s.x, s.y, s.d, s.got, s.on].join();
    if (seen.has(k)) continue; seen.add(k);
    if (s.x === m.goal[0] && s.y === m.goal[1]) { if (s.got === all) return s.path; continue; }
    for (const c of 'FLRJ') {
      const n = step(m, s, c); if (!n.ok) continue;
      const g = m.gems.indexOf(`${n.x},${n.y}`);
      q.push({ x: n.x, y: n.y, d: n.d, on: n.on, got: g < 0 ? s.got : s.got | (1 << g), path: s.path + c });
    }
  }
  return null;
}

export class Robo {
  constructor(ctx, level) {
    this.ctx = ctx; this.level = LEVELS[level]; this.maps = this.level.maps; this.look = this.level.look || { sky: 0x35c3e8, sea: 0x1fa9d6, tiles: [0x86e02e, 0x74cc22], plant: () => makeTree(0.8) }; this.i = 0; this.mistakes = 0; this.coins = 0;
    this.scene = makeScene(this.look.sky); this.cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.yaw = 0.42; this.burst = new Burst(this.scene);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.look.sea }));
    sea.position.y = -3; this.scene.add(sea);
    for (const [x, z, k] of [[-9, -9, 1], [9, -13, 1.3], [-13, 3, 1.2], [12, 1, 0.9]]) {
      const isle = new THREE.Group(); box(isle, 5, 1, 4.4, 0, 0, 0, 0xf6d98a); box(isle, 4, 0.7, 3.4, 0, 0.8, 0, this.look.isle || 0x7ad326);
      const t = this.look.plant(); t.position.y = 1.15; isle.add(t); isle.position.set(x, -3, z); isle.scale.setScalar(k); this.scene.add(isle);
    }
    this.clouds = (this.look.dark ? [] : [[-10, 5, -22], [11, 7, -26]]).map(p => { const c = makeCloud(0.9); c.position.set(...p); this.scene.add(c); return c; });
    ctx.ui.innerHTML = `
      <div class="panel" id="b-panel">
        <p class="tell" id="b-tell" aria-live="polite"></p>
        <div class="plan" id="b-plan" aria-label="Your plan"></div>
        <div class="keys">${Object.keys(NAME).map(k => `<button data-c="${k}" aria-label="${NAME[k]}">${svg(k)}<span>${NAME[k]}</span></button>`).join('')}${this.level.loop ? '<button class="loop" id="b-loop">' + LOOP + 'Repeat</button>' : ''}</div>
        <div class="row">${this.level.fix ? '<button class="soft" id="b-again">Start again</button>' : '<button class="soft" id="b-undo">Undo</button><button class="soft" id="b-clear">Clear</button>'}<button class="go" id="b-go">Go!</button></div>
      </div>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { panel: $('b-panel'), tell: $('b-tell'), plan: $('b-plan'), go: $('b-go') };
    ctx.ui.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => this.push(b.dataset.c); });
    if (this.level.loop) $('b-loop').onclick = () => this.again();
    if (this.level.fix) $('b-again').onclick = () => this.edit(() => { this.plan = this.broken(); this.sel = -1; });
    else {
      $('b-undo').onclick = () => this.edit(() => this.plan.pop());
      $('b-clear').onclick = () => this.edit(() => { this.plan = []; });
    }
    this.el.go.onclick = () => this.run();
    this.el.plan.onclick = e => { const n = e.target.closest('[data-i]'); if (n) this.edit(() => { if (this.level.fix) { this.sel = +n.dataset.i; this.tell('Now pick a new step.'); } else this.plan.splice(+n.dataset.i, 1); }); };
    this.load();
  }
  load() {
    this.ctx.progress(this.i, this.maps.length);
    if (this.i >= this.maps.length) return this.finish();
    const L = this.maps[this.i], m = this.m = parse(L.rows);
    this.slots = L.bug ? L.bug.length : L.slots || solve(m).length + 3; this.plan = L.bug ? this.broken() : []; this.sel = -1; this.bad = -1; this.running = false;
    this.world?.removeFromParent();
    const g = this.world = new THREE.Group(); this.scene.add(g);
    this.at = (x, y) => new THREE.Vector3((x - (m.w - 1) / 2) * 1.5, 0, (y - (m.h - 1) / 2) * 1.5);
    this.gemMesh = {}; this.bridges = []; this.buttons = [];
    for (const [k, c] of Object.entries(m.cells)) {
      const [x, y] = k.split(',').map(Number), p = this.at(x, y);
      if (c === '=' || c === '-') {               // planks wait under the water until the button is pressed
        const b = new THREE.Group(), col = c === '=' ? 0xe8322a : 0x2f7bff; b.position.copy(p); b.key = c === '=' ? 'B' : 'C';
        for (const i of [-1, 0, 1]) { box(b, 0.42, 0.24, 1.42, i * 0.48, -0.12, 0, 0xc88d4f); box(b, 0.42, 0.06, 0.4, i * 0.48, 0.02, 0, col); }
        g.add(b); this.bridges.push(b);
        for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.16, 0.9, 0.16, p.x + sx * 0.66, -0.2, p.z + sz * 0.66, col);
        continue;
      }
      box(g, 1.42, 0.5, 1.42, p.x, -0.25, p.z, c === 'S' ? 0xffd02b : c === 'G' ? 0xff8fb0 : this.look.tiles[(x + y) % 2]);
      box(g, 1.3, 0.8, 1.3, p.x, -0.9, p.z, 0xa97a3c); box(g, 0.9, 0.6, 0.9, p.x, -1.55, p.z, 0x8d632e);
      if (c === 'B' || c === 'C') { box(g, 1.05, 0.12, 1.05, p.x, 0.04, p.z, 0x33415f); const b = box(g, 0.8, 0.24, 0.8, p.x, 0.18, p.z, c === 'B' ? 0xe8322a : 0x2f7bff); b.key = c; this.buttons.push(b); }
      if (c === 'R') { box(g, 1.05, 0.7, 1.05, p.x, 0.35, p.z, 0x9aa8bd); box(g, 0.65, 0.4, 0.65, p.x + 0.1, 0.85, p.z, 0xb3bfd1); }
      if (c === '*') { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.34), new THREE.MeshLambertMaterial({ color: 0xff3d8b, emissive: 0x7a0f3f })); d.position.set(p.x, 0.65, p.z); g.add(d); shadow(g, 0.3, p.x, p.z); this.gemMesh[k] = d; }
    }
    this.pup = makeAnimal(this.level.friend); this.pup.scale.setScalar(0.75); this.pup.position.copy(this.at(...m.goal)); this.pup.rotation.y = 0.4; g.add(this.pup);
    this.help?.free(); this.help = makeTag(tr('Help me!'), '#ffffff', '#1d2a5b', 0.5, '700 70px Fredoka, "Baloo Bhaijaan 2", "Arial Rounded MT Bold", sans-serif');
    this.help.position.copy(this.at(...m.goal)).setY(1.95); this.scene.add(this.help);
    this.bot = makeRobot(); g.add(this.bot); this.home();
    this.tell(L.tell); this.draw(); this.layout();
  }
  broken() { return [...this.maps[this.i].bug].map(c => ({ c, n: 1 })); }
  tell(text) { this.el.tell.textContent = tr(text); speak(text); }
  home() {
    const [x, y] = this.m.start; this.s = { x, y, d: 0, on: '' }; this.got = [];
    this.bot.position.copy(this.at(x, y)); this.bot.rotation.set(0, Math.PI, 0); this.bot.visible = true;
    Object.values(this.gemMesh).forEach(d => { d.visible = true; });
  }
  edit(f) { if (this.running) return; f(); this.bad = -1; sfx.tap(); this.draw(); }
  push(c) {
    if (this.level.fix) {
      if (this.running) return;
      if (this.sel < 0) return this.tell('First tap the step you want to change.');
      return this.edit(() => { this.plan[this.sel] = { c, n: 1 }; this.sel = -1; this.tell('Good. Now press Go!'); });
    }
    if (!this.running && this.plan.length < this.slots) this.edit(() => this.plan.push({ c, n: 1 }));
  }
  // Repeat makes the last block run one more time: x2, x3 ... x5, then back to once
  again() {
    if (this.running) return;
    const last = this.plan[this.plan.length - 1];
    if (!last) return this.tell('Pick a step first. Then tap Repeat.');
    this.edit(() => { last.n = last.n % MAX_REPEAT + 1; });
    speak(last.n > 1 ? `${NAME[last.c]}, ${last.n} times` : NAME[last.c]);
  }
  draw(now = -1) {
    this.el.plan.innerHTML = Array.from({ length: this.slots }, (_, i) => this.plan[i]
      ? `<button data-i="${i}" class="${i === now ? 'now' : i === this.sel ? 'sel' : i === this.bad ? 'bad' : ''}" aria-label="Step ${i + 1}: ${NAME[this.plan[i].c]}${this.plan[i].n > 1 ? `, ${this.plan[i].n} times` : ''}. Tap to ${this.level.fix ? 'change' : 'remove'}">${svg(this.plan[i].c)}${this.plan[i].n > 1 ? `<b>${i === now ? this.rep + 1 : '×' + this.plan[i].n}</b>` : ''}</button>` : '<span></span>').join('') + (this.level.cycle ? `<em aria-label="The plan plays again and again">${LOOP}</em>` : '');
    localize(this.el.plan);
    this.el.go.disabled = this.running || !this.plan.length;
  }
  key(e) {
    const c = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R', j: 'J', J: 'J' }[e.key];
    if (c) { e.preventDefault(); this.push(c); }
    if (e.key === 'x' && this.level.loop) this.again();
    if (e.key === 'Backspace' && !this.level.fix) this.edit(() => this.plan.pop());
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') this.run();
  }
  run() { if (this.running || !this.plan.length) return; this.reset = 0; this.sel = -1; this.home(); this.running = true; this.bad = -1; this.pc = -1; this.rep = 0; this.laps = new Set(); this.next(); }
  next() {
    if (this.pc >= 0 && this.rep + 1 < this.plan[this.pc].n) this.rep++; else { this.pc++; this.rep = 0; }
    if (this.pc >= this.plan.length && this.level.cycle) {
      const k = [this.s.x, this.s.y, this.s.d].join();
      if (this.laps.has(k) || !this.plan.some(p => p.c === 'F' || p.c === 'J')) return this.fail(this.pc - 1, 'Round and round! Try a different step.');
      this.laps.add(k); this.pc = 0;
    }
    if (this.pc >= this.plan.length) {
      return this.fail(this.pc - 1, this.level.loop ? 'Not there yet. Repeat more, or add a step.' : 'Not there yet. Add more steps.');
    }
    this.draw(this.pc); sfx.step();
    const c = this.plan[this.pc].c, n = step(this.m, this.s, c), from = this.bot.position.clone(), r = this.bot.rotation.y;
    this.move = { t: 0, c, n, from, to: this.at(n.x, n.y), r, r2: c === 'L' ? r + Math.PI / 2 : c === 'R' ? r - Math.PI / 2 : r, len: c === 'J' ? 0.6 : 0.42 };
  }
  fail(i, why, falling = false) {
    // Watching the broken plan go wrong is part of the puzzle, so it costs nothing
    const first = this.level.fix && this.plan.map(p => p.c).join('') === this.maps[this.i].bug;
    if (this.level.fix) why = falling ? 'Splash! Which step was wrong? Tap it.' : why.includes('bump') ? 'Bump! Which step was wrong? Tap it.' : 'Not there yet. Which step is wrong? Tap it.';
    this.falling = falling; if (!first) this.mistakes++; sfx.wrong(); this.bad = i; this.running = false; this.move = null; this.tell(why); this.reset = 0.9; this.draw();
  }
  arrive() {
    const { n } = this.move; this.move = null;
    if (n.shut) return this.fail(this.pc, `Step ${this.pc + 1}: the bridge is shut! Press the ${this.m.cells[`${n.x},${n.y}`] === '=' ? 'red' : 'blue'} button first.`, true);
    if (!n.ok) return this.fail(this.pc, n.rock ? `Step ${this.pc + 1}: bump! Tap the red step to change it.` : `Step ${this.pc + 1}: splash! Tap the red step to change it.`, !n.rock);
    if (n.on !== this.s.on) { sfx.place(); this.ctx.say('Click! The bridge is open.', '#2f8f1f'); }
    this.s = n; const k = `${n.x},${n.y}`, d = this.gemMesh[k];
    if (d?.visible) { d.visible = false; this.got.push(k); sfx.gem(); this.burst.pop(d.position, 12, 3); }
    if (n.x === this.m.goal[0] && n.y === this.m.goal[1]) {
      if (this.got.length < this.m.gems.length) return this.fail(this.pc, 'You missed a gem. Get the gem first.');
      sfx.right(); this.coins += 12; this.won = 1.5; this.help.visible = false; this.burst.pop(this.pup.position, 40, 5); this.ctx.say(['Brilliant plan!', 'You did it!', 'Super thinking!'][this.i % 3], '#2f8f1f');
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
    const ease = Math.min(1, dt * 9), on = this.s?.on || '';
    this.bridges.forEach(b => { b.position.y += ((on.includes(b.key) ? 0 : -1.15) - b.position.y) * ease; });
    this.buttons.forEach(b => { b.position.y += ((on.includes(b.key) ? 0.06 : 0.18) - b.position.y) * ease; });
    this.clouds.forEach((c, i) => { c.position.x += dt * 0.25; if (c.position.x > 20) c.position.x = -20 - i * 4; });
    this.burst.update(dt);
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: -0.2, z: 0 }, Math.max(this.m.w, this.m.h, 3) * 0.75 + 0.9, this.yaw, 0.82);
  }
  drag(dx) { this.yaw = Math.max(-0.7, Math.min(0.7, this.yaw - dx * 0.006)); }
  tap() {}
  layout() { this.inset = this.ctx.panelInset(this.el.panel); }
  finish() {
    const isNew = addAnimal(this.level.friend), name = `Robo-${this.level.pet}`;
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? [this.level.friend] : [], tricky: [], skill: this.level.skill || (this.level.fix ? 'Coding: debugging. Watch what happens, find the one wrong step, and fix it.' : this.level.loop ? 'Coding: using a loop, so one block does the same job many times.' : 'Coding: planning steps in order, then finding and fixing the wrong one.'),
      line: isNew ? `You saved the ${name}! It lives in your valley now.` : `You saved the ${name} again.` });
  }
  dispose() {}
}
