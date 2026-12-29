// Blueprint Builder: read flat plans (front and side) and build the solid shape.
import { THREE, box, makeScene, makeAnimal, makeTree, makeCloud, brickTexture, frame, Burst } from './voxel.js';
import { addAnimal } from './store.js';
import { sfx, speak } from './sound.js';

// Each plan is one answer: rows go back to front, numbers are tower heights.
// Any build with the same views is right. `frontOnly` hides the side view; `exact` also asks for the same number of blocks.
// Levels are data. To open level 2, give it `plans`.
export const LEVELS = [
  { name: 'Garden Wall', plans: [
    { frontOnly: true, grid: [[0, 0, 0], [0, 0, 0], [1, 2, 1]], tell: 'Tap the blue squares. Make it look like the picture.' },
    { frontOnly: true, grid: [[0, 0, 0], [0, 0, 0], [3, 1, 2]], tell: 'Now make this one. How tall is each tower?' },
    { grid: [[0, 0, 0], [0, 0, 0], [2, 1, 2]], tell: 'Two pictures now! Look from the front and the side.' },
    { grid: [[1, 0, 0], [1, 0, 0], [2, 1, 1]], tell: 'The big one! Match the front and the side.' },
  ] },
  { name: 'Treehouse' }, { name: 'Lighthouse' }, { name: 'Castle Gate' }, { name: 'Space Tower' },
];
const COLORS = [0xff5a2b, 0xffd02b, 0x2f9bff, 0x34c759];
export const front = g => [0, 1, 2].map(x => Math.max(g[0][x], g[1][x], g[2][x]));
export const side = g => [2, 1, 0].map(z => Math.max(...g[z]));       // seen from the right: front row is on the left
export const count = g => g.flat().reduce((a, b) => a + b, 0);

export class Builder {
  constructor(ctx, level) {
    this.ctx = ctx; this.plans = LEVELS[level].plans; this.i = 0; this.mistakes = 0; this.coins = 0;
    this.scene = makeScene(0xffb347); this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 200); this.burst = new Burst(this.scene);
    const land = new THREE.Mesh(new THREE.CircleGeometry(70, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: brickTexture('#86e02e', '#7ad326', 40, 40) }));
    land.position.y = -0.25; this.scene.add(land); this.scene.fog = new THREE.Fog(0xffc46b, 26, 70);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.3, t = makeTree(0.8 + (i % 3) * 0.2); t.position.set(Math.sin(a) * (10 + i % 2 * 3), -0.25, Math.cos(a) * (10 + i % 2 * 3)); this.scene.add(t); }
    for (let i = 0; i < 4; i++) { const c = makeCloud(1); c.position.set(Math.sin(i * 1.6) * 24, 8, Math.cos(i * 1.6) * 24); c.lookAt(0, 8, 0); this.scene.add(c); }
    this.elly = makeAnimal('elephant'); this.elly.scale.setScalar(0.8); this.elly.position.set(-3.6, -0.25, 1.2); this.elly.rotation.y = 0.9; this.scene.add(this.elly);
    box(this.scene, 4.3, 0.2, 4.3, 0, -0.12, 0, 0xffffff);
    this.sign('FRONT', 0); this.sign('SIDE', Math.PI / 2);
    this.pads = []; this.blocks = new THREE.Group(); this.scene.add(this.blocks);
    for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) { const p = box(this.scene, 1.24, 0.12, 1.24, (x - 1) * 1.32, 0.02, (z - 1) * 1.32, (x + z) % 2 ? 0x9bd7ff : 0x7cc6fb); p.cell = [x, z]; this.pads.push(p); }
    ctx.ui.innerHTML = `
      <div class="panel" id="p-panel">
        <p class="tell" id="p-tell" aria-live="polite"></p>
        <div class="plans"><figure><div class="bp" id="p-front"></div><figcaption>Front</figcaption></figure><figure id="p-sidefig"><div class="bp" id="p-side"></div><figcaption>Side</figcaption></figure>
          <div class="cnt"><b id="p-n"></b><span>blocks</span></div></div>
        <div class="row look"><button class="soft" data-v="front">See front</button><button class="soft" data-v="side">See side</button></div>
        <div class="row"><button class="soft" id="p-mode" aria-pressed="false">Remove</button><button class="soft" id="p-clear">Clear</button><button class="go" id="p-check">Check</button></div>
      </div>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { panel: $('p-panel'), tell: $('p-tell'), front: $('p-front'), side: $('p-side'), n: $('p-n'), mode: $('p-mode') };
    this.el.mode.onclick = () => { this.taking = !this.taking; this.el.mode.setAttribute('aria-pressed', this.taking); sfx.tap(); };
    $('p-clear').onclick = () => { if (!this.won) { this.grid = this.empty(); this.marks = null; sfx.tap(); this.draw(); } };
    $('p-check').onclick = () => this.check();
    ctx.ui.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { this.aim = { yaw: b.dataset.v === 'front' ? 0 : Math.PI / 2, pitch: 0.1 }; sfx.tap(); }; });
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
  empty() { return [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; }
  load() {
    this.ctx.progress(this.i, this.plans.length);
    if (this.i >= this.plans.length) return this.finish();
    const p = this.plans[this.i];
    this.want = { front: front(p.grid), side: side(p.grid), n: count(p.grid) };
    const hide = (id, h) => { this.ctx.ui.querySelector(id).hidden = h; };
    hide('#p-sidefig', !!p.frontOnly); hide('.look', !!p.frontOnly); hide('.cnt', !p.exact);
    this.grid = this.empty(); this.marks = null; this.won = 0; this.yaw ??= 0.55; this.aim = { yaw: 0.55, pitch: 0.62 }; this.pitch ??= 0.62;
    this.tell(p.tell); this.draw(); this.layout();
  }
  plan(want, marks) {
    return want.map((h, i) => `<div class="col ${marks ? (marks[i] === 0 ? 'ok' : 'no') : ''}">${[3, 2, 1].map(y => `<i class="${y <= h ? 'f' : ''}"></i>`).join('')}<em>${marks ? (marks[i] === 0 ? '✓' : marks[i] > 0 ? '↓' : '↑') : ''}</em></div>`).join('');
  }
  draw(fresh) {
    this.blocks.clear();
    this.grid.forEach((r, z) => r.forEach((h, x) => { for (let y = 0; y < h; y++) {
      const b = box(this.blocks, 1.18, 1.0, 1.18, (x - 1) * 1.32, 0.58 + y * 1.04, (z - 1) * 1.32, COLORS[(x + z * 2 + y) % 4]);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (y === h - 1) box(this.blocks, 0.28, 0.1, 0.28, b.position.x + sx * 0.28, b.position.y + 0.55, b.position.z + sz * 0.28, COLORS[(x + z * 2 + y) % 4]);
      b.cell = [x, z]; if (fresh && fresh[0] === x && fresh[1] === z && y === h - 1) this.drop = { b, y: b.position.y, t: 0 };
    } }));
    this.el.front.innerHTML = this.plan(this.want.front, this.marks?.front); this.el.side.innerHTML = this.plan(this.want.side, this.marks?.side);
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
    this.grid[z][x] += this.taking ? -1 : 1; this.marks = null; sfx.place(); this.draw(this.taking ? null : [x, z]);
  }
  check() {
    if (this.won) return;
    if (!count(this.grid)) { this.tell('Tap the blue squares to add blocks.'); return; }
    const diff = (a, b) => a.map((v, i) => Math.sign(v - b[i]));
    const f = diff(front(this.grid), this.want.front), s = this.plans[this.i].frontOnly ? [0, 0, 0] : diff(side(this.grid), this.want.side), n = count(this.grid);
    this.marks = { front: f, side: s }; this.draw();
    const viewsOk = [...f, ...s].every(v => v === 0);
    if (viewsOk && (n === this.want.n || !this.plans[this.i].exact)) {
      sfx.right(); this.won = 1.9; this.coins += 15; this.burst.pop(new THREE.Vector3(0, 3, 0), 44, 6); this.aim = { yaw: this.yaw + 1.6, pitch: 0.5 };
      this.ctx.say(['Perfect match!', 'Great building!', 'Sharp eyes!', 'Master builder!'][this.i % 4], '#2f8f1f'); return;
    }
    this.mistakes++; sfx.wrong();
    this.tell(viewsOk ? (n > this.want.n ? `Both views match, but you used ${n - this.want.n} too many. Can one tower do two jobs?` : `Both views match! Hide ${this.want.n - n} more where nobody can see.`)
      : 'Look at the arrows. Make those towers taller or shorter.');
  }
  key(e) { if (e.key === 'ArrowLeft') this.drag(-30, 0); if (e.key === 'ArrowRight') this.drag(30, 0); }
  drag(dx, dy) { this.aim = null; this.yaw -= dx * 0.008; this.pitch = Math.max(0.1, Math.min(1.2, this.pitch + dy * 0.006)); }
  update(dt, t) {
    if (this.aim) { const k = Math.min(1, dt * 6); let d = this.aim.yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * k; this.pitch += (this.aim.pitch - this.pitch) * k; if (Math.abs(d) < 0.003) this.aim = null; }
    if (this.drop) { this.drop.t = Math.min(1, this.drop.t + dt * 5); this.drop.b.position.y = this.drop.y + (1 - this.drop.t) ** 2 * 1.6; if (this.drop.t === 1) this.drop = null; }
    this.elly.head.rotation.x = Math.sin(t * 1.4) * 0.08; this.elly.position.y = -0.25 + (this.won > 0 ? Math.abs(Math.sin(t * 9)) * 0.5 : 0);
    if (this.won > 0) { this.won -= dt; if (this.won <= 0) { this.i++; this.load(); } }
    this.burst.update(dt);
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: 1.15, z: 0 }, 3.7, this.yaw, this.pitch);
  }
  layout() { this.inset = this.ctx.panelInset(this.el.panel); }
  finish() {
    const isNew = addAnimal('elephant');
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? ['elephant'] : [], tricky: [], skill: 'Spatial thinking: turning flat plans into a solid shape, as engineers do.',
      line: isNew ? 'The elephant loves its garden. It lives in your valley now.' : 'Another fine garden for the elephant.' });
  }
  dispose() {}
}
