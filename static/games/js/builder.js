// Blueprint Builder: read flat plans (front and side) and build the solid shape.
import { THREE, box, makeScene, makeAnimal, makeTree, makeTreehouse, makeLighthouse, makePalm, makeCloud, brickTexture, frame, Burst } from './voxel.js';
import { addAnimal } from './store.js';
import { sfx, speak } from './sound.js';

// Each plan is one answer: rows go back to front, numbers are tower heights.
// Any build with the same views is right. `views` lists the pictures shown (front and side if left out); `exact` also asks for the same number of blocks.
// Levels are data. To open level 4, give it `plans`.
export const LEVELS = [
  { name: 'Garden Wall', friend: 'elephant', plans: [
    { views: ['front'], grid: [[0, 0, 0], [0, 0, 0], [1, 2, 1]], tell: 'Tap the blue squares. Make it look like the picture.' },
    { views: ['front'], grid: [[0, 0, 0], [0, 0, 0], [3, 1, 2]], tell: 'Now make this one. How tall is each tower?' },
    { grid: [[0, 0, 0], [0, 0, 0], [2, 1, 2]], tell: 'Two pictures now! Look from the front and the side.' },
    { grid: [[1, 0, 0], [1, 0, 0], [2, 1, 1]], tell: 'The big one! Match the front and the side.' },
  ] },
  // New idea: the bird's-eye view, a map of which squares have a tower
  { name: 'Treehouse', friend: 'monkey', look: { sky: 0x86dcf2, fog: 0xa9e6dc, ground: ['#5fc23c', '#54b233'], blocks: [0xc88d4f, 0x34c759, 0xffd02b, 0xff8a1f], house: true }, plans: [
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
  { name: 'Castle Gate' }, { name: 'Space Tower' },
];
const GARDEN = { sky: 0xffb347, fog: 0xffc46b, ground: ['#86e02e', '#7ad326'], blocks: [0xff5a2b, 0xffd02b, 0x2f9bff, 0x34c759] };
const PAINT = { R: ['Red', '#e8322a', 0xe8322a], W: ['White', '#ffffff', 0xffffff], B: ['Blue', '#2f7bff', 0x2f7bff] };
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
    for (let i = 0; i < (K.sea ? 7 : 9); i++) { const a = i / 9 * 6.28 + 0.3, t = K.sea ? makePalm(0.9) : makeTree(0.8 + (i % 3) * 0.2); t.position.set(Math.sin(a) * (10 + i % 2 * 3), -0.25, Math.cos(a) * (10 + i % 2 * 3)); this.scene.add(t); }
    if (K.house) for (const [x, z, a] of [[-6, -8.5, 0.5], [-9, 6, 1.9]]) { const h = makeTreehouse(); h.position.set(x, -0.25, z); h.rotation.y = a; this.scene.add(h); }
    for (let i = 0; i < 4; i++) { const c = makeCloud(1); c.position.set(Math.sin(i * 1.6) * 24, 8, Math.cos(i * 1.6) * 24); c.lookAt(0, 8, 0); this.scene.add(c); }
    this.elly = makeAnimal(this.level.friend); this.elly.scale.setScalar(0.8); this.elly.position.set(-3.6, -0.25, 1.2); this.elly.rotation.y = 0.9; this.scene.add(this.elly);
    box(this.scene, 4.3, 0.2, 4.3, 0, -0.12, 0, 0xffffff);
    this.sign('FRONT', 0); this.sign('SIDE', Math.PI / 2);
    this.pads = []; this.blocks = new THREE.Group(); this.scene.add(this.blocks);
    for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) { const p = box(this.scene, 1.24, 0.12, 1.24, (x - 1) * 1.32, 0.02, (z - 1) * 1.32, (x + z) % 2 ? 0x9bd7ff : 0x7cc6fb); p.cell = [x, z]; this.pads.push(p); }
    ctx.ui.innerHTML = `
      <div class="panel" id="p-panel">
        <p class="tell" id="p-tell" aria-live="polite"></p>
        <div class="plans"><figure id="p-frontfig"><div class="bp" id="p-front"></div><figcaption>Front</figcaption></figure><figure id="p-sidefig"><div class="bp" id="p-side"></div><figcaption>Side</figcaption></figure><figure id="p-topfig"><div class="bp map" id="p-top"></div><figcaption>Top</figcaption></figure>
          <div class="cnt"><b id="p-n"></b><span>blocks</span></div></div>
        ${this.level.colors ? `<div class="row paints">${Object.entries(PAINT).map(([k, [n, c]]) => `<button data-p="${k}" aria-pressed="${k === 'R'}" style="--p:${c}">${n}</button>`).join('')}</div>` : ''}
        <div class="row look"><button class="soft" data-v="front">See front</button><button class="soft" data-v="side">See side</button><button class="soft" data-v="top">See top</button></div>
        <div class="row"><button class="soft" id="p-mode" aria-pressed="false">Remove</button><button class="soft" id="p-clear">Clear</button><button class="go" id="p-check">Check</button></div>
      </div>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { panel: $('p-panel'), tell: $('p-tell'), front: $('p-front'), side: $('p-side'), top: $('p-top'), n: $('p-n'), mode: $('p-mode') };
    this.el.mode.onclick = () => { this.taking = !this.taking; this.el.mode.setAttribute('aria-pressed', this.taking); sfx.tap(); };
    $('p-clear').onclick = () => { if (!this.won) { this.grid = this.empty(); this.paint = this.blank(); this.marks = null; sfx.tap(); this.draw(); } };
    $('p-check').onclick = () => this.check();
    this.color = 'R';
    ctx.ui.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { this.color = b.dataset.p; if (this.taking) this.el.mode.click(); ctx.ui.querySelectorAll('[data-p]').forEach(o => o.setAttribute('aria-pressed', o === b)); sfx.tap(); speak(PAINT[this.color][0]); }; });
    ctx.ui.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { this.aim = { ...EYES[b.dataset.v] }; sfx.tap(); }; });
    this.load();
  }
  sign(text, a) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d');
    x.font = '700 96px Fredoka, "Arial Rounded MT Bold", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1d2a5b'; x.fillText(text, 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true })), g = new THREE.Group();
    p.position.set(0, -0.2, 2.65); g.add(p); g.rotation.y = a; this.scene.add(g);
  }
  tell(text) { this.el.tell.textContent = text; speak(text); }
  blank() { return [0, 1, 2].map(() => ['', '', '']); }
  empty() { return [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; }
  load() {
    this.ctx.progress(this.i, this.plans.length);
    if (this.i >= this.plans.length) return this.finish();
    const p = this.plans[this.i]; p.grid ||= p.tower.map(r => r.map(t => t.length));
    this.want = { front: front(p.grid), side: side(p.grid), top: top(p.grid), n: count(p.grid) }; this.views = p.views || ['front', 'side'];
    const hide = (id, h) => { this.ctx.ui.querySelector(id).hidden = h; };
    for (const v of ['front', 'side', 'top']) { hide(`#p-${v}fig`, !this.views.includes(v)); hide(`[data-v=${v}]`, !this.views.includes(v)); }
    hide('.look', this.views.join() === 'front'); this.ctx.ui.querySelector('.plans').classList.toggle('three', this.views.length === 3); hide('.cnt', !p.exact);
    this.want.skin = p.tower && skin(p.tower); this.paint = this.blank();
    this.grid = this.empty(); this.marks = null; this.won = 0; this.yaw ??= 0.55; this.aim = { yaw: 0.55, pitch: 0.62 }; this.pitch ??= 0.62;
    this.tell(p.tell); this.draw(); this.layout();
  }
  plan(want, marks, colors) {
    if (colors) return want.map((h, i) => `<div class="col">${[2, 1, 0].map(y => `<i class="${y < h ? 'f' : ''}" ${y < h ? `style="background:${PAINT[colors[i][y]][1]}"` : ''}></i>`).join('')}<em>${marks ? { 0: '✓', 1: '↓', '-1': '↑', 2: '✕' }[marks[i]] : ''}</em></div>`).join('');
    return want.map((h, i) => `<div class="col ${marks ? (marks[i] === 0 ? 'ok' : 'no') : ''}">${[3, 2, 1].map(y => `<i class="${y <= h ? 'f' : ''}"></i>`).join('')}<em>${marks ? (marks[i] === 0 ? '✓' : marks[i] > 0 ? '↓' : '↑') : ''}</em></div>`).join('');
  }
  map(want, marks) { return want.map((f, i) => `<i class="${f ? 'f' : ''} ${marks ? (marks[i] ? 'no' : f ? 'ok' : '') : ''}">${marks?.[i] ? (marks[i] < 0 ? '+' : '✕') : ''}</i>`).join(''); }
  draw(fresh) {
    const COLORS = this.look.blocks, tint = (x, y, z) => (this.level.colors ? PAINT[this.paint[z][x][y]][2] : COLORS[(x + z * 2 + y) % 4]);
    this.blocks.clear();
    this.grid.forEach((r, z) => r.forEach((h, x) => { for (let y = 0; y < h; y++) {
      const b = box(this.blocks, 1.18, 1.0, 1.18, (x - 1) * 1.32, 0.58 + y * 1.04, (z - 1) * 1.32, tint(x, y, z));
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (y === h - 1) box(this.blocks, 0.28, 0.1, 0.28, b.position.x + sx * 0.28, b.position.y + 0.55, b.position.z + sz * 0.28, tint(x, y, z));
      b.cell = [x, z]; if (fresh && fresh[0] === x && fresh[1] === z && y === h - 1) this.drop = { b, y: b.position.y, t: 0 };
    } }));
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
    const h = this.grid[z][x];
    if (this.taking ? h === 0 : h === 3) { if (!this.taking) this.ctx.say('Three blocks is the tallest.'); return; }
    this.grid[z][x] += this.taking ? -1 : 1;
    this.paint[z][x] = this.taking ? this.paint[z][x].slice(0, -1) : this.paint[z][x] + this.color; this.marks = null; sfx.place(); this.draw(this.taking ? null : [x, z]);
  }
  check() {
    if (this.won) return;
    if (!count(this.grid)) { this.tell('Tap the blue squares to add blocks.'); return; }
    const diff = (a, b) => a.map((v, i) => Math.sign(v - b[i]));
    const seen = { front, side, top }, marks = {}, n = count(this.grid);
    for (const v of this.views) marks[v] = diff(seen[v](this.grid), this.want[v]);
    if (this.want.skin) { const now = skin(this.paint); marks.front = marks.front.map((m, i) => m || (now[i] === this.want.skin[i] ? 0 : 2)); }
    this.marks = marks; this.draw();
    const viewsOk = Object.values(marks).flat().every(v => v === 0);
    if (viewsOk && (n === this.want.n || !this.plans[this.i].exact)) {
      sfx.right(); this.won = 1.9; this.coins += 15; this.burst.pop(new THREE.Vector3(0, 3, 0), 44, 6); this.aim = { yaw: this.yaw + 1.6, pitch: 0.5 };
      this.ctx.say(['Perfect match!', 'Great building!', 'Sharp eyes!', 'Master builder!'][this.i % 4], '#2f8f1f'); return;
    }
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
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: 1.15, z: 0 }, 3.7, this.yaw, this.pitch);
  }
  layout() { this.inset = this.ctx.panelInset(this.el.panel); }
  finish() {
    const isNew = addAnimal(this.level.friend), name = this.level.friend;
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? [name] : [], tricky: [], skill: this.level.skill || (name === 'monkey' ? 'Spatial thinking: reading a map from above and turning it into a solid shape.' : 'Spatial thinking: turning flat plans into a solid shape, as engineers do.'),
      line: isNew ? `The ${name} loves what you built. It lives in your valley now.` : `The ${name} loves what you built.` });
  }
  dispose() {}
}
