// Blueprint Builder: read flat plans (front and side) and build the solid shape.
import { THREE, box, makeScene, makeAnimal, makeTree, makeTreehouse, makeLighthouse, makeCastle, makeRocket, makeRock, makePalm, makeCloud, makeTag, brickTexture, frame, Burst } from './voxel.js';
import { addAnimal } from './store.js';
import { sfx, speak } from './sound.js';
import { tr } from './lang.js';

// Each plan is one answer: rows go back to front, numbers are tower heights.
// Any build with the same views is right. `views` lists the pictures shown (front and side if left out); `exact` also asks for the same number of blocks.
// Levels are data.
export const LEVELS = [
  { name: 'Garden Wall', friend: 'elephant', plans: [
    { views: ['front'], grid: [[0, 0, 0], [0, 0, 0], [1, 2, 1]], tell: 'Tap a blue square to add a block. Tap it again to go higher. Copy the picture.' },
    { views: ['front'], grid: [[0, 0, 0], [0, 0, 0], [3, 1, 2]], tell: 'Now make this one. How tall is each tower?' },
    { grid: [[0, 0, 0], [0, 0, 0], [2, 1, 2]], tell: 'Two pictures now! Look from the front and the side.' },
    { grid: [[1, 0, 0], [1, 0, 0], [2, 1, 1]], tell: 'The big one! Match the front and the side.' },
  ] },
  // New idea: the bird's-eye view, a map of which squares have a tower
  { name: 'Treehouse', friend: 'monkey', look: { sky: 0x86dcf2, fog: 0xa9e6dc, ground: ['#5fc23c', '#54b233'], blocks: [0xd9a066, 0xc0854a], house: true }, plans: [
    { views: ['top'], grid: [[1, 0, 0], [1, 0, 0], [1, 1, 1]], tell: 'A bird looks down from the sky. Put blocks where the bird sees them.' },
    { views: ['top'], grid: [[0, 1, 0], [1, 1, 1], [0, 1, 0]], tell: 'What shape does the bird see now? Build it.' },
    { views: ['front', 'top'], grid: [[0, 2, 0], [0, 0, 0], [1, 0, 3]], tell: 'Top shows where. Front shows how tall.' },
    { views: ['front', 'top'], grid: [[0, 0, 2], [0, 1, 0], [3, 0, 2]], tell: 'Look at the top first. Then make the towers tall.' },
    { views: ['front', 'side', 'top'], grid: [[0, 0, 0], [1, 3, 1], [0, 1, 0]], tell: 'The big one! Three pictures, one shape.' },
  ] },
  // New idea: colours in order. Each word is a tower from the bottom up: R red, W white, B blue
  { name: 'Lighthouse', friend: 'parrot', colors: true, skill: 'Patterns and spatial thinking: planning the order of colours from the bottom up.', look: { sky: 0x7fd4ff, fog: 0xbfeaff, ground: ['#ffe2a0', '#f8d583'], blocks: [], sea: true }, plans: [
    { views: ['front'], tower: [['', '', ''], ['', '', ''], ['', 'RWR', '']], tell: 'Build the lighthouse! Pick a colour. Start at the bottom.' },
    { views: ['front'], tower: [['', '', ''], ['', '', ''], ['B', 'WRW', 'B']], tell: 'Which colour goes at the bottom? Build from the bottom up.' },
    { views: ['front'], tower: [['', '', ''], ['', '', ''], ['WB', 'BWB', 'WB']], tell: 'Look at the pattern. Which colour comes next?' },
    { views: ['front', 'top'], tower: [['', 'RWR', ''], ['', '', ''], ['BW', '', 'WB']], tell: 'Top shows where. Front shows the colours.' },
    { views: ['front', 'top'], tower: [['RW', '', 'WR'], ['', 'BWR', ''], ['', '', '']], tell: 'The big one! Look at the top first. Then the colours.' },
  ] },
  // New idea: symmetry. `half` is the finished left side (outer tower, then inner tower); he builds its mirror image. S is plain stone
  { name: 'Castle Gate', friend: 'horse', mirror: true, colors: true, skill: 'Symmetry: picturing a shape flipped in a mirror, then building it.', look: { sky: 0x9fd0ff, fog: 0xc9e4ff, ground: ['#7ccf4a', '#70c140'], blocks: [], castle: true }, plans: [
    { half: [['', ''], ['', ''], ['SS', 'S']], tell: 'Half the castle is done. Build your side like a mirror!' },
    { half: [['SSS', ''], ['', ''], ['', 'SS']], tell: 'Look in the mirror. Which towers are near it? Which are far?' },
    { half: [['', ''], ['', ''], ['RWR', 'B']], tell: 'Now with colours! Match the colours too.' },
    { half: [['WB', ''], ['', 'R'], ['BW', '']], tell: 'Three towers. Find where each one goes in the mirror.' },
    { half: [['BWB', 'R'], ['', ''], ['WR', 'W']], tell: 'The big one! Finish the castle.' },
  ] },
  // New idea: memory. He studies the finished build, it flies away, and he builds it again. Looking again is free
  { name: 'Space Tower', friend: 'alien', colors: true, memory: true, skill: 'Memory: looking for a pattern, holding it in your head, then building it.', look: { sky: 0x17163f, fog: 0x2a2860, ground: ['#a9acc4', '#9ea1ba'], blocks: [], space: true }, plans: [
    { tower: [['', '', ''], ['', 'RWB', ''], ['', '', '']], tell: 'Look at the tower. Remember it! Then press Ready.' },
    { tower: [['', '', ''], ['', '', ''], ['R', 'BB', 'R']], tell: 'Say the colours out loud. Then press Ready.' },
    { tower: [['', 'BWR', ''], ['', '', ''], ['R', '', 'R']], tell: 'Three towers. Remember where each one is.' },
    { tower: [['W', '', 'W'], ['', 'RB', ''], ['W', '', 'W']], tell: 'What shape can you see? That helps you remember.' },
    { tower: [['', 'R', ''], ['R', 'WBW', 'R'], ['', 'R', '']], tell: 'The big one! Look for the pattern.' },
  ] },
];
const GARDEN = { sky: 0xffb347, fog: 0xffc46b, ground: ['#86e02e', '#7ad326'], blocks: [0xff7a45, 0xff5a2b] };      // two shades of one colour: here only the height counts
const PAINT = { R: ['Red', '#e8322a', 0xe8322a], W: ['White', '#ffffff', 0xffffff], B: ['Blue', '#2f7bff', 0x2f7bff] };
const TINT = { ...PAINT, S: ['Stone', '#b9c4d6', 0xb9c4d6] };
// The colours you see from the front: one word per column, bottom to top
export const skin = p => [0, 1, 2].map(x => [0, 1, 2].map(y => { for (let z = 2; z >= 0; z--) if (p[z][x][y]) return p[z][x][y]; return ''; }).join(''));
const EYES = { front: { yaw: 0, pitch: 0.1 }, side: { yaw: Math.PI / 2, pitch: 0.1 }, top: { yaw: 0, pitch: 1.5 } };
export const front = g => [0, 1, 2].map(x => Math.max(g[0][x], g[1][x], g[2][x]));
export const side = g => [2, 1, 0].map(z => Math.max(...g[z]));       // seen from the right: front row is on the left
export const top = g => g.flat().map(h => (h ? 1 : 0));                   // back row first, like a map
export const count = g => g.flat().reduce((a, b) => a + b, 0);

export class Builder {
  constructor(ctx, level) {
    this.ctx = ctx; this.level = LEVELS[level]; this.plans = this.level.plans; const K = this.look = this.level.look || GARDEN; this.i = 0; this.mistakes = 0; this.coins = 0;
    this.scene = makeScene(K.sky); this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 200); this.burst = new Burst(this.scene);
    const land = new THREE.Mesh(new THREE.CircleGeometry(70, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: brickTexture(...K.ground, 40, 40) }));
    land.position.y = -0.25; this.scene.add(land); this.scene.fog = new THREE.Fog(K.fog, 26, 70);
    if (K.sea) {
      land.scale.setScalar(0.2); const sea = new THREE.Mesh(new THREE.CircleGeometry(90, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x28b6e6 })); sea.position.y = -0.5; this.scene.add(sea);
      const l = makeLighthouse(); l.position.set(-5.5, -0.25, -8); this.scene.add(l);
    }
    if (K.space) {
      const r = makeRocket(); r.position.set(-4, -0.25, -9); this.scene.add(r);
      for (let i = 0; i < 110; i++) { const a = i * 2.4, y = 2 + (i * 7.3) % 42; box(this.scene, 0.3, 0.3, 0.3, Math.sin(a) * 60, y, Math.cos(a) * 60, new THREE.MeshBasicMaterial({ color: 0xfff3c0, fog: false })); }
    }
    if (K.castle) { const c = makeCastle(); c.position.set(-3, -0.25, -11); c.rotation.y = 0.35; this.scene.add(c); }
    for (let i = 0; i < (K.sea ? 7 : 9); i++) { const a = i / 9 * 6.28 + 0.3, t = K.space ? makeRock(1 + (i % 3) * 0.4) : K.sea ? makePalm(0.9) : makeTree(0.8 + (i % 3) * 0.2); t.position.set(Math.sin(a) * (10 + i % 2 * 3), -0.25, Math.cos(a) * (10 + i % 2 * 3)); this.scene.add(t); }
    if (K.house) for (const [x, z, a] of [[-6, -8.5, 0.5], [-9, 6, 1.9]]) { const h = makeTreehouse(); h.position.set(x, -0.25, z); h.rotation.y = a; this.scene.add(h); }
    for (let i = 0; i < (K.space ? 0 : 4); i++) { const c = makeCloud(1); c.position.set(Math.sin(i * 1.6) * 24, 8, Math.cos(i * 1.6) * 24); c.lookAt(0, 8, 0); this.scene.add(c); }
    this.elly = makeAnimal(this.level.friend); this.elly.scale.setScalar(0.8); this.elly.position.set(this.level.mirror ? -4.3 : -3.6, -0.25, 1.2); this.elly.rotation.y = 0.9; this.scene.add(this.elly);
    const W = this.w = this.level.mirror ? 4 : 3;
    box(this.scene, W * 1.32 + 0.34, 0.2, 4.3, 0, -0.12, 0, 0xffffff);
    if (this.level.mirror) {
      this.sign('YOU', 0, 1.35);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 3.5).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
      glass.position.set(0, 1.75, 0); this.scene.add(glass); box(this.scene, 0.1, 0.1, 4.3, 0, 3.5, 0, 0xffd02b); for (const z of [-2.1, 2.1]) box(this.scene, 0.1, 3.5, 0.1, 0, 1.75, z, 0xffd02b);
    } else { this.sign('FRONT', 0); this.sign('SIDE', Math.PI / 2); }
    this.pads = []; this.blocks = new THREE.Group(); this.scene.add(this.blocks);
    for (let z = 0; z < 3; z++) for (let x = 0; x < W; x++) { const p = box(this.scene, 1.24, 0.12, 1.24, this.px(x), 0.02, (z - 1) * 1.32, W === 4 && x < 2 ? 0xd5dbe6 : (x + z) % 2 ? 0x9bd7ff : 0x7cc6fb); p.cell = [x, z]; this.pads.push(p); }
    ctx.ui.innerHTML = `
      <div class="panel" id="p-panel">
        <p class="tell" id="p-tell" aria-live="polite"></p>
        <div class="plans"><figure id="p-frontfig"><div class="bp" id="p-front"></div><figcaption>Front</figcaption></figure><figure id="p-sidefig"><div class="bp" id="p-side"></div><figcaption>Side</figcaption></figure><figure id="p-topfig"><div class="bp map" id="p-top"></div><figcaption>Top</figcaption></figure>
          <div class="cnt"><b id="p-n"></b><span>blocks</span></div></div>
        ${this.level.colors ? `<div class="row paints">${Object.entries(PAINT).map(([k, [n, c]]) => `<button data-p="${k}" aria-pressed="${k === 'R'}" style="--p:${c}">${n}</button>`).join('')}</div>` : ''}
        <div class="row look"><button class="soft" data-v="front">See front</button><button class="soft" data-v="side">See side</button><button class="soft" data-v="top">See top</button>${this.level.memory ? '<button class="soft" id="p-peek">Look again</button>' : ''}</div>
        <div class="row"><button class="soft" id="p-mode" aria-pressed="false">Remove</button><button class="soft" id="p-clear">Clear</button><button class="go" id="p-check">Check</button></div>
      </div>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { panel: $('p-panel'), tell: $('p-tell'), front: $('p-front'), side: $('p-side'), top: $('p-top'), n: $('p-n'), mode: $('p-mode') };
    this.el.mode.onclick = () => { this.taking = !this.taking; this.el.mode.setAttribute('aria-pressed', this.taking); sfx.tap(); };
    $('p-clear').onclick = () => { if (!this.won) { this.grid = this.empty(); this.paint = this.blank(); this.marks = null; sfx.tap(); this.draw(); } };
    $('p-check').onclick = () => this.check();
    if (this.level.memory) $('p-peek').onclick = () => { if (!this.won) { sfx.tap(); this.study(true); this.tell('Look again. Then press Ready.'); } };
    this.color = 'R';
    ctx.ui.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { this.color = b.dataset.p; if (this.taking) this.el.mode.click(); ctx.ui.querySelectorAll('[data-p]').forEach(o => o.setAttribute('aria-pressed', o === b)); sfx.tap(); speak(PAINT[this.color][0]); }; });
    ctx.ui.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { this.aim = { ...EYES[b.dataset.v] }; sfx.tap(); }; });
    this.load();
  }
  px(x) { return (x - (this.w - 1) / 2) * 1.32; }
  sign(text, a, dx = 0) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d');
    x.font = '700 96px Fredoka, "Baloo Bhaijaan 2", "Arial Rounded MT Bold", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1d2a5b'; x.fillText(tr(text), 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true })), g = new THREE.Group();
    p.position.set(dx, -0.2, 2.65); g.add(p); g.rotation.y = a; this.scene.add(g);
  }
  tell(text) { this.el.tell.textContent = tr(text); speak(text); }
  blank() { const half = this.plans[this.i].half; return half ? half.map(r => [...r, '', '']) : [0, 1, 2].map(() => ['', '', '']); }
  empty() { return this.blank().map(r => r.map(t => t.length)); }
  load() {
    this.ctx.progress(this.i, this.plans.length);
    if (this.i >= this.plans.length) return this.finish();
    const p = this.plans[this.i]; p.grid ||= (p.tower || p.half).map(r => r.map(t => t.length)); this.half = p.half;
    this.want = p.half || this.level.memory ? {} : { front: front(p.grid), side: side(p.grid), top: top(p.grid), n: count(p.grid) }; this.views = p.half || this.level.memory ? [] : p.views || ['front', 'side'];
    const hide = (id, h) => { this.ctx.ui.querySelector(id).hidden = h; };
    for (const v of ['front', 'side', 'top']) { hide(`#p-${v}fig`, !this.views.includes(v)); hide(`[data-v=${v}]`, !this.views.includes(v)); }
    hide('.look', this.views.join() === 'front'); this.ctx.ui.querySelector('.plans').classList.toggle('three', this.views.length === 3); hide('.cnt', !p.exact);
    if (p.half) {
      const stone = p.half.flat().join('').includes('S'); hide('.plans', true); hide('.paints', stone); hide('[data-v=front]', false); hide('[data-v=top]', false);
      this.color = stone ? 'S' : 'R'; this.ctx.ui.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === this.color));
    }
    this.want.skin = p.tower && skin(p.tower); this.paint = this.blank();
    this.grid = this.empty(); this.marks = null; this.won = 0; this.yaw ??= 0.55; this.aim = { yaw: 0.55, pitch: 0.62 }; this.pitch ??= 0.62;
    if (this.level.memory) { hide('.plans', true); hide('[data-v=front]', false); hide('[data-v=top]', false); this.study(true); }
    this.tell(p.tell); this.draw(); this.layout();
  }
  plan(want, marks, colors) {
    if (colors) return want.map((h, i) => `<div class="col">${[2, 1, 0].map(y => `<i class="${y < h ? 'f' : ''}" ${y < h ? `style="background:${PAINT[colors[i][y]][1]}"` : ''}></i>`).join('')}<em>${marks ? { 0: '✓', 1: '↓', '-1': '↑', 2: '✕' }[marks[i]] : ''}</em></div>`).join('');
    return want.map((h, i) => `<div class="col ${marks ? (marks[i] === 0 ? 'ok' : 'no') : ''}">${[3, 2, 1].map(y => `<i class="${y <= h ? 'f' : ''}"></i>`).join('')}<em>${marks ? (marks[i] === 0 ? '✓' : marks[i] > 0 ? '↓' : '↑') : ''}</em></div>`).join('');
  }
  map(want, marks) { return want.map((f, i) => `<i class="${f ? 'f' : ''} ${marks ? (marks[i] ? 'no' : f ? 'ok' : '') : ''}">${marks?.[i] ? (marks[i] < 0 ? '+' : '✕') : ''}</i>`).join(''); }
  draw(fresh) {
    const COLORS = this.look.blocks, tint = (x, y, z) => (this.level.colors ? TINT[this.paint[z][x][y]][2] : COLORS[y % 2]);
    this.blocks.clear();
    this.grid.forEach((r, z) => r.forEach((h, x) => { for (let y = 0; y < h; y++) {
      const b = box(this.blocks, 1.18, 1.0, 1.18, this.px(x), 0.58 + y * 1.04, (z - 1) * 1.32, tint(x, y, z));
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (y === h - 1) box(this.blocks, 0.28, 0.1, 0.28, b.position.x + sx * 0.28, b.position.y + 0.55, b.position.z + sz * 0.28, tint(x, y, z));
      b.cell = [x, z]; if (fresh && fresh[0] === x && fresh[1] === z && y === h - 1) this.drop = { b, y: b.position.y, t: 0 };
    } }));
    this.tags?.forEach(t => { t.free(); t.removeFromParent(); }); this.tags = [];
    if (this.half || this.level.memory) return;
    this.el.front.innerHTML = this.plan(this.want.front, this.marks?.front, this.want.skin); this.el.side.innerHTML = this.plan(this.want.side, this.marks?.side); this.el.top.innerHTML = this.map(this.want.top, this.marks?.top);
    const n = count(this.grid); this.el.n.textContent = `${n} / ${this.want.n}`; this.el.n.classList.toggle('over', n > this.want.n);
  }
  tap(x, y) {
    if (this.won) return;
    const { w, h } = this.ctx.view, ray = new THREE.Raycaster();
    this.cam.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2(x / w * 2 - 1, 1 - y / h * 2), this.cam);
    const hit = ray.intersectObjects([...this.pads, ...this.blocks.children]).find(o => o.object.cell);
    if (hit) this.put(...hit.object.cell);
  }
  put(x, z) {
    if (this.looking) { this.ctx.say('Remember it. Then press Ready.'); return; }
    if (this.half && x < 2) { this.ctx.say('That side is done. Build on your side.'); return; }
    const h = this.grid[z][x];
    if (this.taking ? h === 0 : h === 3) { if (!this.taking) this.ctx.say('Three blocks is the tallest.'); return; }
    this.grid[z][x] += this.taking ? -1 : 1;
    this.paint[z][x] = this.taking ? this.paint[z][x].slice(0, -1) : this.paint[z][x] + this.color; this.marks = null; sfx.place(); this.draw(this.taking ? null : [x, z]);
  }
  // Show the finished build (his own is kept safe), or go back to his own
  study(on) {
    this.looking = on; const $ = id => this.ctx.ui.querySelector(id);
    if (on) { this.mine = { grid: this.grid, paint: this.paint }; this.paint = this.plans[this.i].tower.map(r => [...r]); this.grid = this.paint.map(r => r.map(t => t.length)); }
    else { Object.assign(this, this.mine); this.burst.pop(new THREE.Vector3(0, 2, 0), 30, 6); }
    for (const id of ['.paints', '#p-mode', '#p-clear', '#p-peek']) $(id).hidden = on;
    $('#p-check').textContent = tr(on ? 'Ready!' : 'Check'); this.aim = { yaw: 0.55, pitch: 0.62 }; this.draw(); this.layout();
  }
  // Plus, minus or cross floats over every tower that does not match yet
  checkTowers() {
    const xs = this.half ? [2, 3] : [0, 1, 2], goal = (z, x) => (this.half ? this.half[z][3 - x] : this.plans[this.i].tower[z][x]);
    if (!this.paint.some(r => xs.some(x => r[x]))) return this.tell('Tap the blue squares to add blocks.');
    this.draw(); const seen = new Set();
    this.paint.forEach((r, z) => xs.forEach(x => {
      const want = goal(z, x), got = r[x]; if (want === got) return;
      const c = got.length < want.length ? '+' : got.length > want.length ? '−' : '✕'; seen.add(c);
      const t = makeTag(c, '#ffb02e', '#1d2a5b', 0.8); t.position.set(this.px(x), got.length * 1.04 + 0.75, (z - 1) * 1.32); this.scene.add(t); this.tags.push(t);
    }));
    if (!seen.size) return this.win();
    this.mistakes++; sfx.wrong();
    this.tell([this.half ? 'Not a mirror yet.' : 'Nearly!', seen.has('+') && 'Plus: add a block.', seen.has('−') && 'Minus: take one away.', seen.has('✕') && 'Cross: change the colours.'].filter(Boolean).join(' '));
  }
  win() {
    sfx.right(); this.won = 1.9; this.coins += 15; this.burst.pop(new THREE.Vector3(0, 3, 0), 44, 6); this.aim = { yaw: this.yaw + 1.6, pitch: 0.5 };
    this.ctx.say(['Perfect match!', 'Great building!', 'Sharp eyes!', 'Master builder!'][this.i % 4], '#2f8f1f');
  }
  check() {
    if (this.won) return;
    if (this.looking) { sfx.shoot(); this.study(false); return this.tell('Whoosh! Now you build it.'); }
    if (this.half || this.level.memory) return this.checkTowers();
    if (!count(this.grid)) { this.tell('Tap the blue squares to add blocks.'); return; }
    const diff = (a, b) => a.map((v, i) => Math.sign(v - b[i]));
    const seen = { front, side, top }, marks = {}, n = count(this.grid);
    for (const v of this.views) marks[v] = diff(seen[v](this.grid), this.want[v]);
    if (this.want.skin) { const now = skin(this.paint); marks.front = marks.front.map((m, i) => m || (now[i] === this.want.skin[i] ? 0 : 2)); }
    this.marks = marks; this.draw();
    const viewsOk = Object.values(marks).flat().every(v => v === 0);
    if (viewsOk && (n === this.want.n || !this.plans[this.i].exact)) return this.win();
    this.mistakes++; sfx.wrong();
    this.tell(viewsOk ? (n > this.want.n ? `Both views match, but you used ${n - this.want.n} too many. Can one tower do two jobs?` : `Both views match! Hide ${this.want.n - n} more where nobody can see.`)
      : marks.top?.some(Boolean) ? 'Look at the top picture. Plus means add a block. Cross means take it away.' : marks.front?.includes(2) && !marks.front.some(m => m === 1 || m === -1) ? 'The height is right! Now look at the colours. Start at the bottom.' : 'Look at the arrows. Make those towers taller or shorter.');
  }
  key(e) { if (e.key === 'ArrowLeft') this.drag(-30, 0); if (e.key === 'ArrowRight') this.drag(30, 0); }
  drag(dx, dy) { this.aim = null; this.yaw -= dx * 0.008; this.pitch = Math.max(0.1, Math.min(1.2, this.pitch + dy * 0.006)); }
  update(dt, t) {
    if (this.aim) { const k = Math.min(1, dt * 6); let d = this.aim.yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * k; this.pitch += (this.aim.pitch - this.pitch) * k; if (Math.abs(d) < 0.003 && Math.abs(this.aim.pitch - this.pitch) < 0.003) this.aim = null; }
    if (this.drop) { this.drop.t = Math.min(1, this.drop.t + dt * 5); this.drop.b.position.y = this.drop.y + (1 - this.drop.t) ** 2 * 1.6; if (this.drop.t === 1) this.drop = null; }
    this.elly.head.rotation.x = Math.sin(t * 1.4) * 0.08; this.elly.position.y = -0.25 + (this.won > 0 ? Math.abs(Math.sin(t * 9)) * 0.5 : 0);
    if (this.won > 0) { this.won -= dt; if (this.won <= 0) { this.i++; this.load(); } }
    this.burst.update(dt);
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: 1.15, z: 0 }, this.w === 4 ? 4.1 : 3.7, this.yaw, this.pitch);
  }
  layout() { this.inset = this.ctx.panelInset(this.el.panel); }
  finish() {
    const isNew = addAnimal(this.level.friend), name = this.level.friend;
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? [name] : [], tricky: [], skill: this.level.skill || (name === 'monkey' ? 'Spatial thinking: reading a map from above and turning it into a solid shape.' : 'Spatial thinking: turning flat plans into a solid shape, as engineers do.'),
      line: isNew ? `The ${name} loves what you built. It lives in your valley now.` : `The ${name} loves what you built.` });
  }
  dispose() {}
}
