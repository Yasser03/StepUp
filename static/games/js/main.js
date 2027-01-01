// Block Valley: the home valley, menus, daily play time and the loop that runs each game.
import { THREE, box, makeScene, makeAnimal, makeRobot, makeTree, makeRock, makeFlower, makeCloud, brickTexture, walkPose, frame, ANIMALS, RARITY, HATS, animalInfo, makeTrophy } from './voxel.js';
import { store, save, msLeft, addPlay, addBonus, playedMinutes, addCoins, setStars, starsFor } from './store.js';
import { sfx, speak, noArabicVoice } from './sound.js';
import { firstTime, showHow } from '../../js/intro.js';
import { tr, arabic, localize, useLanguage, sumHTML, missing, toggleLanguage } from './lang.js';
import { Range, LEVELS as RANGE } from './range.js';
import { Robo, LEVELS as ROBO } from './robot.js';
import { Builder, LEVELS as BUILD } from './builder.js';
import { Hop, LEVELS as HOP } from './hop.js';

const $ = id => document.getElementById(id);
const canvas = $('stage'), hub = $('hub'), play = $('play'), dlg = $('dlg');
const view = { w: innerWidth, h: innerHeight };
const GAMES = [
  { id: 'range', name: 'Animal Range', skill: 'Sums and sharp eyes', make: Range, levels: RANGE, c: '#ffd02b', d: '#c98f00', how: 'Find the animal with the answer. Tap it, then press Catch.' },
  { id: 'robot', name: 'Robo Rescue', skill: 'Plan like a coder', make: Robo, levels: ROBO, c: '#5fe0f0', d: '#1b93a8', how: 'Help the robot find its friend. Tap the arrows, then press Go.' },
  { id: 'build', name: 'Blueprint Builder', skill: 'Think in 3D', make: Builder, levels: BUILD, c: '#ff9a5c', d: '#c25a1c', how: 'Look at the picture. Build the same shape with blocks.' },
  { id: 'hop', name: 'Word Hop', skill: 'Letters and words', make: Hop, levels: HOP, c: '#8fe36b', d: '#4b9a2c', how: 'Help the frog cross the water. Listen, then tap the right letter or word.' },
];
// Ignore anything in the save that this version does not know
store.animals = store.animals.filter(id => ANIMALS.some(a => a.id === id));
for (const id in store.hats) if (!HATS.some(h => h.id === store.hats[id])) delete store.hats[id];
const wordHTML = t => `<bdi dir="ltr" lang="en" data-raw>${t}</bdi>`;       // English words stay in English
const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2l3 6.6 7.1.8-5.300 4.800 1.500 7L12 17.600 5.700 21.200l1.500-7L1.900 9.400 9 8.600z" stroke-linejoin="round"/></svg>`;
const stars = n => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => star(i <= n)).join('')}</div>`;

let renderer, game = null, current = null, valley, pics = {};

// ----- Pictures of the models, drawn once by the same renderer -----
function takePictures() {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  s.add(new THREE.HemisphereLight(0xffffff, 0xb9c9e8, 2.3));
  const d = new THREE.DirectionalLight(0xfff1d0, 2); d.position.set(-3, 6, 6); s.add(d);
  renderer.setPixelRatio(1); renderer.setSize(200, 200, false); renderer.setClearColor(0, 0);
  const shot = (o, r = 1.15, y = 0.85) => {
    s.add(o); const k = r / Math.tan(14 * Math.PI / 180);
    cam.position.set(k * 0.5, y + k * 0.32, k * 0.82); cam.lookAt(0, y, 0); renderer.render(s, cam); s.remove(o);
    return canvas.toDataURL();
  };
  for (const a of ANIMALS) pics[a.id] = shot(makeAnimal(a.id), a.id === 'elephant' ? 1.4 : 1.2);
  pics.range = shot(makeAnimal('lion'), 1.15, 0.95);
  pics.robot = shot(makeRobot(), 0.75, 0.62);
  const b = new THREE.Group();
  [[0, 0, 0, 0xff5a2b], [1, 0, 0, 0xffd02b], [0, 1, 0, 0x2f9bff], [0, 0, 1, 0x34c759], [0, 2, 0, 0xffd02b], [1, 0, 1, 0x2f9bff]].forEach(([x, y, z, c]) => {
    box(b, 0.62, 0.55, 0.62, (x - 0.5) * 0.66, 0.28 + y * 0.58, (z - 0.5) * 0.66, c);
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(b, 0.15, 0.07, 0.15, (x - 0.5) * 0.66 + i * 0.15, 0.58 + y * 0.58, (z - 0.5) * 0.66 + j * 0.15, c);
  });
  pics.build = shot(b, 1.1, 0.8);
  pics.hop = shot(makeAnimal('frog'), 0.85, 0.45);
}

const finished = games => games.every(g => g.levels.every((_, i) => starsFor(g.id, i + 1)));
// A trophy won when there were only three games is kept
if (store.champ === undefined) { store.champ = finished(GAMES.slice(0, 3)); save(); }
const champion = () => finished(GAMES);

// ----- The home valley -----
class Valley {
  constructor(night) {
    this.night = night; this.scene = makeScene(night ? 0x1c2a66 : 0x5cc2ff, night);
    this.cam = new THREE.PerspectiveCamera(34, 1, 0.1, 300); this.yaw = 0.35; this.spin = 0;
    const s = this.scene, top = new THREE.MeshLambertMaterial({ map: brickTexture('#86e02e', '#7ad326', 4, 4) });
    box(s, 17, 1, 17, 0, -0.5, 0, top); box(s, 17.2, 1.2, 17.2, 0, -1.55, 0, 0xa97a3c); box(s, 14, 1.6, 14, 0.4, -2.9, 0.3, 0x8d632e); box(s, 9, 1.6, 9, -0.5, -4.4, 0, 0x75501f); box(s, 4, 1.4, 4, 0.5, -5.8, 0.4, 0x5f4018);
    box(s, 5, 0.06, 4, -4.2, 0.02, 4.2, 0x49b9f2); box(s, 4, 0.06, 5, -4.2, 0.025, 4.2, 0x49b9f2);
    const house = new THREE.Group();
    box(house, 3.4, 2.2, 2.8, 0, 1.1, 0, 0xffe7b0); [3.9, 3, 2, 1].forEach((w, i) => box(house, w, 0.5, 3.4, 0, 2.45 + i * 0.5, 0, i % 2 ? 0xe04322 : 0xff5a2b));
    box(house, 0.9, 1.4, 0.1, 0.7, 0.7, 1.42, 0x8a5428); box(house, 0.9, 0.8, 0.1, -0.8, 1.2, 1.42, night ? 0xffe27a : 0x7cc6fb);
    box(house, 0.6, 1.4, 0.6, -1.1, 3.8, -0.6, 0x9aa8bd); house.position.set(4.6, 0, -5); house.rotation.y = -0.25; s.add(house);
    for (const [x, z, k] of [[-6.5, -6.2, 1.2], [-3.3, -7, 0.9], [7, 2, 1], [-7.200, 0, 0.8], [6.6, 6.8, 0.9]]) { const t = makeTree(k); t.position.set(x, 0, z); s.add(t); }
    for (const [x, z, k] of [[0.5, -6.8, 1], [-7.2, 7.2, 0.8]]) { const r = makeRock(k); r.position.set(x, 0, z); s.add(r); }
    for (let i = 0; i < 18; i++) { const f = makeFlower([0xff5a8a, 0xffffff, 0xffd02b, 0x8d4bff][i % 4]); f.position.set(Math.sin(i * 2.4) * (3 + i * 0.28), 0, Math.cos(i * 2.4) * (3 + i * 0.28)); s.add(f); }
    this.clouds = night ? [] : [[-16, 5, -20, 1.2], [14, 8, -24, 1.4], [2, -9, -20, 1.6], [-14, -7, 2, 0.9]].map(([x, y, z, k]) => { const c = makeCloud(k); c.position.set(x, y, z); s.add(c); return c; });
    if (night) for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, y = Math.random() * 50 - 12; box(s, 0.25, 0.25, 0.25, Math.sin(a) * 60, y, Math.cos(a) * 60, new THREE.MeshBasicMaterial({ color: 0xfff3c0 })); }
    this.folk = [];
    this.populate();
  }
  populate() {
    this.folk.forEach(f => f.g.removeFromParent());
    if ((store.champ || champion()) && !this.trophy) { this.trophy = makeTrophy(); this.trophy.scale.setScalar(1.7); this.trophy.position.set(0, 0, 0.6); this.scene.add(this.trophy); }
    this.folk = store.animals.map((id, i) => {
      const g = makeAnimal(id, store.hats[id]), a = i * 2.4 + 0.4, r = 2.3 + Math.sqrt(i) * 0.8;
      g.scale.setScalar(1.1); g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r + 0.6); g.rotation.y = 0.35 + (Math.random() - 0.5); this.scene.add(g);
      return { g, home: g.position.clone(), to: null, wait: 1 + Math.random() * 5, hop: 0 };
    });
  }
  update(dt, t) {
    this.spin += dt; if (!this.held) this.yaw += (0.35 + Math.sin(this.spin * 0.12) * 0.35 - this.yaw) * dt * 0.5;
    for (const f of this.folk) {
      if (f.hop > 0) { f.hop -= dt; f.g.position.y = Math.abs(Math.sin(f.hop * 7)) * 0.9; if (f.hop <= 0) f.g.position.y = 0; continue; }
      if (this.night) { f.g.head.rotation.x = 0.45 + Math.sin(t * 1.2 + f.home.x) * 0.05; continue; }
      if (!f.to) { f.wait -= dt; walkPose(f.g, 0, 0); if (f.wait < 0) f.to = f.home.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2)); continue; }
      const d = f.to.clone().sub(f.g.position); d.y = 0;
      if (d.length() < 0.08) { f.to = null; f.wait = 2 + Math.random() * 6; continue; }
      const want = Math.atan2(d.x, d.z); f.g.rotation.y += Math.atan2(Math.sin(want - f.g.rotation.y), Math.cos(want - f.g.rotation.y)) * Math.min(1, dt * 6);
      f.g.position.addScaledVector(d.normalize(), dt * 0.7); walkPose(f.g, t, 0.8);
    }
    this.clouds.forEach((c, i) => { c.position.x += dt * (0.3 + i * 0.08); if (c.position.x > 28) c.position.x = -28; });
    frame(this.cam, view, this.inset || { right: 0, top: 0, bottom: 0 }, { x: 0, y: 0, z: 0 }, view.w > view.h ? 6.4 : 9.6, this.yaw, 0.42);
  }
  layout() { this.inset = { right: 0, top: hub.querySelector('header').getBoundingClientRect().bottom, bottom: view.h - hub.querySelector('.deck').getBoundingClientRect().top }; }
  drag(dx) { this.held = true; this.yaw -= dx * 0.006; }
  release() { this.held = false; }
  tap(x, y) {
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x / view.w * 2 - 1, 1 - y / view.h * 2), this.cam);
    const f = this.folk.find(f => ray.intersectObject(f.g, true).length); if (f) { f.hop = 0.9; sfx.gem(); }
  }
}

function showHub() {
  speak('');
  game?.dispose(); game = null; current = null;
  $('ui').innerHTML = ''; play.hidden = true; hub.hidden = false;
  const night = msLeft() <= 0;
  if (!valley || valley.night !== night) valley = new Valley(night); else valley.populate();
  document.body.classList.toggle('night', night);
  $('coins').textContent = store.coins; $('n-animals').textContent = `${store.animals.length}/${ANIMALS.length}`;
  $('sound').textContent = store.sound ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', store.sound);
  $('sleepy').hidden = !night;
  if (night) $('sleepy').innerHTML = 'The animals are asleep. Great playing today! Come back tomorrow, or <a href="/">do a worksheet</a>.';
  $('left').textContent = night ? 'Asleep until tomorrow' : `${Math.ceil(msLeft() / 60000)} min of play left today`;
  $('cards').innerHTML = GAMES.map((g, i) => `<button class="card" data-g="${i}" style="--c:${g.c};--d:${g.d}"><img src="${pics[g.id]}" alt=""><strong>${g.name}</strong><span>${g.skill}</span>${stars(g.levels.reduce((best, _, k) => starsFor(g.id, k + 1) || best, 0))}</button>`).join('');
  $('lang').textContent = arabic() ? 'English' : 'العربية'; $('lang').lang = arabic() ? 'en' : 'ar';
  localize(hub); valley.layout();
}

// ----- Dialogs -----
function open(html) { dlg.innerHTML = html; localize(dlg); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const on = (sel, f) => dlg.querySelectorAll(sel).forEach(b => { b.onclick = () => { sfx.tap(); f(b); }; });

function levelMenu(g) {
  if (msLeft() <= 0) return open(`<h2>Shh, the animals are asleep</h2><p>You have finished your play time for today. They wake up tomorrow.</p><div class="row"><button class="main" data-x>OK</button></div>`), on('[data-x]', () => dlg.close());
  open(`<h2>${g.name}</h2><p>${g.how}</p><div class="lv">${g.levels.map((l, i) => {
    const ready = l.rounds || l.maps || l.plans;
    return `<button data-l="${i}" ${ready ? '' : 'disabled'}><b>${i + 1}</b>${l.name}${ready ? stars(starsFor(g.id, i + 1)) : '<span>Coming soon</span>'}</button>`;
  }).join('')}</div><div class="row"><button class="soft" data-x>Back</button><button class="soft" data-how>Show me how</button></div>`);
  speak(g.how); on('[data-x]', () => dlg.close()); on('[data-how]', () => showHow(g.id)); on('[data-l]', b => start(g, +b.dataset.l));
}

function animalBook() {
  open(`<h2>My animals</h2><p>${store.coins} coins. Tap a friend to give it a hat.</p><div class="zoo">${ANIMALS.map(a => {
    const have = store.animals.includes(a.id), r = RARITY[a.rarity];
    return `<button data-a="${a.id}" class="${have ? '' : 'no'}" ${have ? '' : 'disabled'}><img src="${pics[a.id]}" alt="">${have ? a.name : '???'}<small style="color:${r.color}">${have ? r.name : a.from || a.where || r.name}</small></button>`;
  }).join('')}</div><div class="row"><button class="main" data-x>Back to the valley</button></div>`);
  on('[data-x]', () => { dlg.close(); showHub(); }); on('[data-a]', b => hatShop(b.dataset.a));
}
function hatShop(id) {
  const a = animalInfo(id);
  open(`<h2>A hat for ${a.name}</h2><p>You have ${store.coins} coins.</p><div class="pics"><img src="${pics[id]}" alt="" style="width:120px;height:120px"></div><div class="hats">${HATS.map(h => {
    const own = store.owned.includes(`${id}:${h.id}`), wear = store.hats[id] === h.id;
    return `<button data-h="${h.id}" class="${wear ? 'on' : ''}" ${own || store.coins >= h.price ? '' : 'disabled style="opacity:.55"'}>${h.name}<small>${wear ? 'Wearing it' : own ? 'Put it on' : `${h.price} coins`}</small></button>`;
  }).join('')}</div><div class="row"><button class="soft" data-x>Back</button></div>`);
  on('[data-x]', animalBook);
  on('[data-h]', b => {
    const h = HATS.find(x => x.id === b.dataset.h), key = `${id}:${h.id}`;
    if (store.hats[id] === h.id) delete store.hats[id];
    else { if (!store.owned.includes(key)) { store.coins -= h.price; store.owned.push(key); sfx.win(); } store.hats[id] = h.id; }
    save(); valley.populate(); $('coins').textContent = store.coins; hatShop(id);
  });
}

function parentGate() {
  const a = 13 + Math.floor(Math.random() * 6), b = 14 + Math.floor(Math.random() * 5);
  open(`<h2>For parents</h2><p>What is ${a} × ${b}?</p><form id="gate"><input id="gate-n" inputmode="numeric" autocomplete="off" aria-label="Answer"><p id="gate-m" role="status"></p><div class="row"><button type="button" class="soft" data-x>Back</button><button class="main">Open</button></div></form>`);
  on('[data-x]', () => dlg.close());
  $('gate').onsubmit = e => { e.preventDefault(); if (+$('gate-n').value === a * b) parents(); else $('gate-m').textContent = tr('Not quite. Try again.'); };
}
function parents() {
  const L = store.log, tricky = Object.entries(L.tricky).sort((a, b) => b[1] - a[1]).slice(0, 6), W = store.words, hard = Object.entries(W.tricky).sort((a, b) => b[1] - a[1]).slice(0, 6);
  open(`<h2>For parents</h2><h3>Play time each day</h3><div class="pick">${[10, 15, 20, 30].map(m => `<button data-m="${m}" class="${m === store.limit ? 'on' : ''}">${m} min</button>`).join('')}</div>
    <p style="margin-top:8px">Played today: ${playedMinutes()} min. When time runs out, a level in progress can still be finished. Then the valley sleeps until tomorrow.</p><button class="soft" data-b style="min-height:46px;border-radius:12px;padding:0 16px">Give 10 more minutes today</button>
    <h3>Sums in Animal Range</h3><p>${L.answers ? `${L.right} of ${L.answers} right first time.` : 'No sums answered yet.'}${tricky.length ? ` <span>Worth practising:</span> ${tricky.map(t => sumHTML(t[0])).join(' &nbsp; ')}` : ''}</p>
    <h3>Words in Word Hop</h3><p>${W.answers ? `${W.right} of ${W.answers} right first time.` : 'No words answered yet.'}${hard.length ? ` <span>Worth practising:</span> ${hard.map(t => wordHTML(t[0])).join(' &nbsp; ')}` : ''}</p>
    <h3>What each game trains</h3><p>Animal Range: mental maths. These answers also count in the Sullam dashboard.<br>Robo Rescue: planning, order and fixing mistakes, the basis of coding.<br>Blueprint Builder: spatial thinking.<br>Word Hop: letter sounds, spelling, rhymes and reading.</p><p>Progress is saved in this browser only.</p><p><a href="/#parents">Move it to another device, and more for parents</a></p>${arabic() && noArabicVoice() ? '<p>No Arabic voice was found on this device. You can add one in the text-to-speech settings.</p>' : ''}
    <div class="row"><button class="main" data-x>Done</button></div>`);
  on('[data-x]', () => { dlg.close(); showHub(); });
  on('[data-m]', b => { store.limit = +b.dataset.m; save(); parents(); }); on('[data-b]', () => { addBonus(10); parents(); });
}

// ----- Playing -----
let sayTimer;
const ctx = {
  ui: $('ui'), view,
  progress(i, n) { $('dots').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join(''); $('dots').setAttribute('aria-label', tr(`Round ${Math.min(i + 1, n)} of ${n}`)); },
  say(text, color, extra = '') { speak(text, extra); this.show(text, color); },
  show(text, color) { const e = $('say'); e.textContent = tr(text); e.style.color = color || ''; e.classList.add('on'); clearTimeout(sayTimer); sayTimer = setTimeout(() => e.classList.remove('on'), 1500); },
  panelInset(p) { const r = p.getBoundingClientRect(), tall = r.width >= view.w - 2; return { top: 60, right: tall ? 0 : r.width, bottom: tall ? r.height : 0 }; },
  done(r) {
    const { g, level } = current, n = r.mistakes <= 1 ? 3 : r.mistakes <= 4 ? 2 : 1;
    const before = champion(); addCoins(r.coins); setStars(g.id, level + 1, n); sfx.win();
    const champ = !before && champion(); if (champ) r.line = `You finished every level! A gold trophy is waiting in your valley. ${r.line}`;
    setTimeout(() => speak(r.line), 900); game.over = true;
    const more = msLeft() > 0, nx = g.levels[level + 1], next = more && nx && (nx.rounds || nx.maps || nx.plans);
    open(`<div class="win"><h2>${champ ? 'Valley Champion!' : ['Level done!', 'Great work!', 'Amazing!'][n - 1]}</h2>${stars(n)}<p>${r.line} You earned ${r.coins} coins.</p>
      ${r.found.length ? `<div class="pics">${[...new Set(r.found)].map(id => `<img src="${pics[id]}" alt="${tr(animalInfo(id).name)}">`).join('')}</div>` : ''}
      <div class="learn"><p><b>Your brain practised</b><br>${r.skill}</p>${r.tricky.length || r.words?.length ? `<p><b>Remember these</b><br>${[...r.tricky.map(sumHTML), ...(r.words || []).map(wordHTML)].join(' &nbsp; ')}</p>` : ''}</div>
      ${more ? '' : '<p style="margin-top:10px">That was the last game for today. Time for the valley to sleep.</p>'}
      <div class="row">${more ? '<button class="soft" data-r>Play again</button>' : ''}<button class="${next ? 'soft' : 'main'}" data-x>Back to the valley</button>${next ? '<button class="main" data-n>Next level</button>' : ''}</div></div>`);
    on('[data-x]', leave); on('[data-r]', () => start(g, level)); on('[data-n]', () => start(g, level + 1));
  },
};
function start(g, level) {
  if (dlg.open) dlg.close();
  firstTime(g.id, g.levels.some((_, i) => starsFor(g.id, i + 1)), () => begin(g, level));
}
function begin(g, level) {
  if (history.state?.g !== g.id) history.pushState({ g: g.id }, '', '#' + g.id);
  hub.hidden = true; play.hidden = false; $('say').classList.remove('on');
  current = { g, level }; game?.dispose(); game = new g.make(ctx, level); localize($('ui')); game.layout(); canvas.focus({ preventScroll: true });
}
const leave = () => { if (dlg.open) dlg.close(); if (history.state?.g) history.back(); else showHub(); };
addEventListener('popstate', () => { if (dlg.open) dlg.close(); if (game) showHub(); });
// Escape or the Android back gesture on the result card must not strand the player on a finished level
dlg.addEventListener('close', () => { if (game?.over && !dlg.open) setTimeout(() => { if (game?.over && !dlg.open) leave(); }, 0); });

$('leave').onclick = () => { sfx.tap(); leave(); };
$('cards').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { sfx.tap(); levelMenu(GAMES[b.dataset.g]); } };
$('open-animals').onclick = () => { sfx.tap(); animalBook(); };
$('open-parents').onclick = () => { sfx.tap(); parentGate(); };
$('sound').onclick = () => { store.sound = !store.sound; save(); showHub(); sfx.tap(); };
$('lang').onclick = async () => { toggleLanguage(); sfx.tap(); showHub(); useLanguage(); speak('Welcome to Block Valley!'); valley.layout(); };

// ----- Touch, mouse and keys -----
let grab = null;
canvas.addEventListener('pointerdown', e => { if (grab) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
canvas.addEventListener('pointermove', e => {
  if (grab?.id !== e.pointerId) return;
  if (!grab.moved && Math.hypot(e.clientX - grab.sx, e.clientY - grab.sy) < 8) return;
  grab.moved = true; (game || valley).drag(e.clientX - grab.x, e.clientY - grab.y); grab.x = e.clientX; grab.y = e.clientY;
});
canvas.addEventListener('pointerup', e => { if (grab?.id !== e.pointerId) return; if (!grab.moved) (game || valley).tap(e.clientX, e.clientY); grab = null; valley.release(); });
canvas.addEventListener('pointercancel', () => { grab = null; valley.release(); });
addEventListener('keydown', e => { if (game && !game.over && !dlg.open && e.target.tagName !== 'INPUT') { if (e.key === ' ' && e.target.tagName === 'BUTTON') return; game.key(e); } });

function resize() {
  view.w = innerWidth; view.h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(view.w, view.h, false);
  if (game) game.layout(); else if (!hub.hidden) valley?.layout();
}
let last = 0, tick = 0;
function loop(now) {
  const ms = Math.min(now - last, 1000), dt = Math.min(ms / 1000, 0.05); last = now;
  const s = game || valley;
  if (game && !game.over && !document.hidden) {
    addPlay(ms); tick += ms;
    if (tick > 1000) { tick = 0; save(); }
    const left = msLeft(); $('clock').textContent = tr(left > 0 ? `${Math.ceil(left / 60000)} min left` : 'Last level today');
  }
  if (!game?.over) s.update(dt, now / 1000);
  renderer.render(s.scene, s.cam);
}

async function boot() {
  const ready = useLanguage();
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  } catch {
    $('boot-msg').textContent = tr('This device cannot show 3D games. Try another browser, or a newer phone.'); return;
  }
  try { await Promise.race([Promise.all([document.fonts.load('700 92px Fredoka'), document.fonts.load('600 17px Fredoka'), document.fonts.load('700 84px Andika')]), new Promise(r => setTimeout(r, 2500))]); } catch { /* fallback font is fine */ }
  await ready;
  if (location.hash) history.replaceState(null, '', location.pathname);
  takePictures(); resize(); showHub(); $('boot').remove();
  addEventListener('resize', resize);
  renderer.setAnimationLoop(loop);
}
boot();
window.blockValley = { get game() { return game; }, get valley() { return valley; }, store, missing };   // handy in the console
