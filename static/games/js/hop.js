// Word Hop: a frog crosses the water by hopping on the right letters and words.
import { THREE, box, makeScene, makeAnimal, makeTree, makePine, makeJungleTree, makeCrystal, makeFlower, makeSnowman, makeTag, walkPose, frame, Burst } from './voxel.js';
import { store, addAnimal, recordAnswer } from './store.js';
import { sfx, speaking } from './sound.js';
import { tr } from './lang.js';
import { STARTS, SHORT, QUICK, letters, pick, shuffle } from '../../js/english.js';
import { say, stop, busy } from '../../js/lettersounds.js';

// ----- Questions. One row of pads is one question:
//   show    what the card on top reads, null = gap     pic     its picture
//   right   the pad to hop on                          choices the three pads
//   sound   a letter the parent may have recorded      prompt / praise  what is said before and after
//   hint    written out after a mistake, and whenever the sound is off
// A word is never used twice in one level, so `left` is a shuffled pile that is taken from.
const pile = a => { let left = []; return () => { if (!left.length) left = shuffle(a); return left.pop(); }; };

const FIRST = 'satpinmdgocbhflr'.split('');
const firstLetters = () => {
  const next = pile(FIRST);
  return () => Array.from({ length: 3 }, () => {
    const right = next(), w = pick(STARTS[right]);
    return { pic: w.pic, key: w.word, right, sound: right, choices: letters(right, FIRST), show: [null, w.word.slice(1)], after: [right, w.word.slice(1)], prompt: [{ en: w.word }], praise: [{ en: w.word }] };
  });
};
const spell = () => {
  const next = pile(SHORT);
  return () => {
    const { word, pic } = next();
    return [...word].map((right, i) => ({
      pic, key: word, right, sound: right, choices: letters(right, i === 1 ? [...'aeiou'] : [...'bcdfghlmnprstx']),
      show: [word.slice(0, i), null, ...Array(2 - i).fill(null)], after: i < 2 ? [word.slice(0, i + 1), ...Array(2 - i).fill(null)] : [word],
      prompt: i ? [] : [{ en: word }], again: [{ en: word }], praise: i < 2 ? [] : [{ en: word }],
    }));
  };
};
// The first word of each family has the picture
export const RHYMES = ['cat:🐱 hat bat rat mat', 'dog:🐶 log fog frog', 'hen:🐔 pen ten men', 'zip:🤐 lip dip sip', 'bug:🐛 hug mug rug', 'sun:☀️ run fun bun', 'bed:🛏️ red fed shed', 'bin:🗑️ pin fin win', 'map:🗺️ cap tap nap', 'pot:🍲 hot dot cot', 'net:🥅 wet jet pet']
  .map(f => { const [head, ...rest] = f.split(' '), [word, pic] = head.split(':'); return { word, pic, rest }; });
const rhyme = () => {
  const next = pile(RHYMES);
  return () => {
    const f = next(), end = f.word.slice(-2), others = RHYMES.filter(o => o !== f).flatMap(o => o.rest);
    return shuffle(f.rest).slice(0, 3).map((right, i) => {
      // one wrong word starts like the right one, so he has to read to the end
      const near = pick(others.filter(w => w[0] === right[0] && w.slice(-2) !== end)) || pick(others);
      return { pic: f.pic, key: right, right, choices: shuffle([right, near, pick(others.filter(w => w !== near && w !== right))]), show: [f.word], after: [f.word], prompt: [{ en: f.word }], praise: [{ en: right }], first: !i };
    });
  };
};
const TRIOS = ['cat cot cut', 'hat hot hut', 'bag big bug', 'pan pen pin', 'bat bit bet', 'ten tin tan', 'net nut not', 'leg log lap', 'cap cup cop'].map(t => t.split(' '));
const listen = () => {
  const quick = pile(QUICK), trio = pile(TRIOS);
  return () => shuffle([0, 0, 1]).map(k => {
    const t = k ? trio() : null, right = k ? pick(t) : quick();
    return { pic: '👂', key: right, right, choices: shuffle(k ? t : [right, ...shuffle(QUICK.filter(w => w !== right)).slice(0, 2)]), show: [null], after: [right], prompt: [{ en: right }], praise: [{ en: right }], hint: right };
  });
};
export const LINES = ['The cat is on the bed:🐱🛏️', 'I can see a dog:🐶', 'The duck is in the van:🦆🚐', 'We like the sun:☀️', 'The frog can hop:🐸', 'I like my red bus:🚌', 'The hen is in the box:🐔📦', 'We can see a fox:🦊', 'The bug is on my leg:🐛🦵', 'I can run to the bus:🏃🚌']
  .map(l => { const [text, pic] = l.split(':'); return { text, pic, words: text.split(' ') }; });
const STARTERS = ['The', 'I', 'We', 'My', 'You'], REST = [...new Set(LINES.flatMap(l => l.words.slice(1)))];
const sentence = () => {
  const next = pile(LINES);
  return () => {
    const { text, pic, words } = next(), full = text + '.';
    return words.map((right, i) => ({
      pic, key: right, right, long: true, hint: full,
      choices: shuffle([right, ...shuffle((i ? REST : STARTERS).filter(w => w !== right)).slice(0, 2)]),
      show: [words.slice(0, i).join(' '), null], after: [i < words.length - 1 ? words.slice(0, i + 1).join(' ') : full],
      prompt: i ? [] : [{ en: full }], again: [{ en: full }], praise: [{ en: i < words.length - 1 ? right : full }],
    }));
  };
};

const lily = (g, leaf = 0x3fc24a, petal = 0xff8fc0) => { box(g, 1.5, 0.16, 1.1, 0, 0, 0, leaf); box(g, 1.1, 0.16, 1.5, 0, 0, 0, leaf); box(g, 1.3, 0.17, 1.3, 0, 0.01, 0, leaf); box(g, 0.26, 0.16, 0.26, 0.5, 0.16, 0.42, petal); box(g, 0.12, 0.12, 0.12, 0.5, 0.28, 0.42, 0xffe27a); };
export const LEVELS = [
  { name: 'Lily Pond', rounds: 4, subject: 'letters', make: firstLetters, friend: 'duckling', ask: 'Hop on the first letter.', skill: 'English: hearing the first sound in a word and finding its letter.',
    look: { sky: 0x5cc2ff, sea: 0x2f9fe0, land: 0x86e02e, plant: () => makeTree(0.9), pad: g => lily(g) } },
  { name: 'Log River', rounds: 5, subject: 'words', make: spell, friend: 'beaver', ask: 'Hop on the letters to make the word.', skill: 'English: spelling a word, one sound at a time.',
    look: { sky: 0xffc98a, sea: 0x2a86b8, land: 0x9ccc3c, plant: () => makePine(0.9), pad: g => { box(g, 1.6, 0.34, 0.5, 0, -0.05, -0.28, 0x9a6233); box(g, 1.6, 0.34, 0.5, 0, -0.05, 0.28, 0xb0733f); for (const x of [-0.82, 0.82]) for (const z of [-0.28, 0.28]) box(g, 0.06, 0.24, 0.36, x, -0.05, z, 0xf0cf98); } } },
  { name: 'Rhyme Ice', rounds: 4, subject: 'words', make: rhyme, friend: 'walrus', ask: 'Hop on the word that rhymes.', skill: 'English: rhyming words, which end with the same sounds.',
    look: { sky: 0xa8dcff, sea: 0x3b8fd6, land: 0xffffff, plant: () => Math.random() < 0.4 ? makeSnowman(0.9) : makePine(0.8), pad: g => { box(g, 1.5, 0.26, 1.3, 0, -0.03, 0, 0xffffff); box(g, 1.2, 0.3, 1.5, 0.05, -0.05, 0, 0xe3f4ff); } } },
  { name: 'Moon Marsh', rounds: 4, subject: 'words', make: listen, friend: 'flamingo', ask: 'Hop on the word you hear.', skill: 'English: listening closely, then reading the word quickly.',
    look: { sky: 0x1c2a66, sea: 0x1c3f86, land: 0x4fae6c, plant: () => makeJungleTree(0.8), pad: g => lily(g, 0x35b08a, 0xffe27a) } },
  { name: 'Star Bridge', rounds: 4, subject: 'sentences', make: sentence, friend: 'unicorn', ask: 'Hop on the words to make the sentence.', skill: 'English: putting words in order to make a sentence.',
    look: { sky: 0x3a2078, sea: 0x2a1560, land: 0xc79bff, plant: () => makeCrystal(0.9), pad: g => { box(g, 1.5, 0.22, 0.6, 0, 0, 0, 0xffd02b); box(g, 0.6, 0.22, 1.5, 0, 0, 0, 0xffd02b); box(g, 1.05, 0.24, 1.05, 0, 0, 0, 0xffe27a); } } },
];

const GAP_X = 1.95, GAP_Z = 2.6, TOP = 0.1, FONT = '700 84px Andika, Fredoka, sans-serif';
const noVoice = () => !store.sound || !('speechSynthesis' in window);

export class Hop {
  constructor(ctx, level) {
    this.ctx = ctx; this.level = LEVELS[level]; this.i = 0; this.mistakes = 0; this.coins = 0; this.tricky = [];
    const next = this.level.make(); this.rounds = Array.from({ length: this.level.rounds }, next);
    const look = this.level.look;
    this.scene = makeScene(look.sky); this.scene.fog = new THREE.Fog(look.sky, 22, 46);
    this.cam = new THREE.PerspectiveCamera(36, 1, 0.1, 200); this.burst = new Burst(this.scene);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: look.sea })); sea.position.y = -0.12; this.scene.add(sea);
    this.frog = makeAnimal('frog', store.hats.frog); this.scene.add(this.frog);
    ctx.ui.innerHTML = `
      <div class="ask hop-ask"><small>${this.level.ask}</small><b id="h-q" data-raw dir="ltr" lang="en" aria-live="polite"></b><i id="h-tip" data-raw dir="ltr" lang="en"></i></div>
      <button class="hop-again" id="h-again">Say it again</button>`;
    const $ = id => ctx.ui.querySelector('#' + id);
    this.el = { ask: ctx.ui.querySelector('.ask'), q: $('h-q'), tip: $('h-tip') };
    $('h-again').onclick = () => { if (this.row && !this.hop && !this.rest) this.prompt(true); };
    this.load();
  }
  load() {
    this.ctx.progress(this.i, this.rounds.length);
    if (this.i >= this.rounds.length) return this.finish();
    const look = this.level.look, rows = this.rows = this.rounds[this.i], end = this.end = -(rows.length + 1) * GAP_Z - 0.5;
    this.clearTags(); this.world?.removeFromParent();
    const g = this.world = new THREE.Group(); this.scene.add(g);
    for (const z of [0.7, end - 0.7]) { box(g, 6.4, 0.4, 3.2, 0, TOP - 0.2, z, look.land); box(g, 6.8, 0.3, 3.6, 0, -0.14, z, 0xf0d79a); }
    for (let z = 1, k = 0; z > end - 3; z -= 3.4, k++) for (const s of [-1, 1]) {
      const p = look.plant(), x = s * (5.3 + (k * 7 % 3) * 0.5); box(g, 2.4, 0.4, 2.6, x, -0.1, z, look.land); p.position.set(x, 0.1, z); g.add(p);
    }
    for (let k = 0; k < 6; k++) { const f = makeFlower([0xff5a8a, 0xffffff, 0xffd02b][k % 3]); f.position.set((k % 3 - 1) * 2.5 + 0.6, TOP, (k < 3 ? 1.4 : end - 1.6)); g.add(f); }
    this.pads = rows.map((_, r) => [-1, 0, 1].map(x => { const p = new THREE.Group(); look.pad(p); p.position.set(x * GAP_X, 0, -(r + 1) * GAP_Z); p.bob = r * 2 + x; g.add(p); return p; }));
    this.friend = makeAnimal(this.level.friend); this.friend.position.set(0.8, TOP, end - 0.5); g.add(this.friend);
    this.home = new THREE.Vector3(0, TOP, 0); this.frog.position.copy(this.home); this.frog.rotation.y = Math.PI; this.look = 0;
    this.r = -1; this.won = 0; this.rest = null; this.hop = null; this.layout(); this.nextRow();
  }
  clearTags() { this.tags?.forEach(t => t?.free()); this.tags = []; }
  nextRow() {
    this.r++; this.row = this.rows[this.r] || null; this.slips = 0;
    if (!this.row) {
      this.jump(new THREE.Vector3(-0.5, TOP, this.end - 0.4), () => {
        sfx.win(); this.coins += 12; this.won = 1.7; this.burst.pop(this.friend.position, 36, 5); this.ctx.show(['You did it!', 'Super hopping!', 'Great reading!'][this.i % 3], '#2f8f1f');
      });
      return;
    }
    this.tags = this.row.choices.map((c, k) => {
      const t = makeTag(c, '#ffffff', '#1d2a5b', 1, FONT), h = Math.min(1.15, 1.8 / t.aspect);
      t.scale.set(h * t.aspect, h, 1); t.position.set((k - 1) * GAP_X, 0.62, -(this.r + 1) * GAP_Z); this.scene.add(t); return t;
    });
    this.write(this.row.show); this.el.tip.textContent = noVoice() ? this.row.hint || '' : '';
    this.prompt(false);
  }
  write(parts) {
    const { q } = this.el; q.textContent = ''; q.classList.toggle('long', !!this.row.long);
    const pic = document.createElement('span'); pic.className = 'hop-pic'; pic.textContent = this.row.pic; q.append(pic);
    const w = document.createElement('span'); w.className = 'hop-word'; q.append(w);
    parts.forEach(p => { if (p === null) w.append(document.createElement('u')); else if (p) w.append(p); });
  }
  // The task is said in full for the first row of the first river, and whenever he asks
  prompt(asked) {
    const { prompt, again } = this.row, full = asked || (!this.i && !this.r);
    const parts = asked ? again || prompt : prompt;
    if (parts.length) say(null, 0, ...(full ? [this.level.ask] : []), ...parts);
  }
  jump(to, then) { this.hop = { from: this.frog.position.clone(), to, t: 0, then }; sfx.step(); }
  choose(k) {
    if (!this.row || this.hop || this.rest || this.won || !this.tags[k]) return;
    const row = this.row, pad = this.pads[this.r][k], word = row.choices[k], ok = word === row.right;
    if (!this.slips) recordAnswer(this.level.subject, row.key, ok, 'words');
    this.jump(new THREE.Vector3(pad.position.x, TOP, pad.position.z), ok ? () => {
      sfx.right(); this.home.copy(this.frog.position); this.clearTags(); this.write(row.after); this.el.tip.textContent = ''; this.burst.pop(pad.position, 10, 3);
      say(row.sound || null, 150, ...row.praise);
      this.rest = { min: 0.45, max: 3, then: () => this.nextRow() };
    } : () => {
      sfx.wrong(); this.mistakes++; this.slips++; if (!this.tricky.includes(row.key)) this.tricky.push(row.key);
      pad.sunk = true; this.tags[k].free(); this.tags[k] = null; this.splash(pad.position);
      if (row.hint) this.el.tip.textContent = row.hint;
      this.rest = { min: 0.35, max: 0.35, then: () => this.jump(this.home.clone(), () => {
        const heard = this.level.subject === 'letters' || row.sound ? [] : [{ en: word }];
        say(row.sound ? word : null, 0, ...heard, 'Try again.', ...(row.again || row.prompt));
      }) };
    });
  }
  splash(p) { this.burst.pop(p, 18, 4, [0xffffff, 0x8fd8ff, 0x4fb4f0]); }
  update(dt, t) {
    const h = this.hop;
    if (h) {
      h.t = Math.min(1, h.t + dt / 0.5); this.frog.position.lerpVectors(h.from, h.to, h.t); this.frog.position.y = h.from.y + (h.to.y - h.from.y) * h.t + Math.sin(h.t * Math.PI) * 1.25;
      walkPose(this.frog, t * 1.4); if (h.t >= 1) { this.hop = null; h.then(); }
    } else if (this.rest) {
      const r = this.rest; r.min -= dt; r.max -= dt;
      if (r.min <= 0 && (r.max <= 0 || !(busy() || speaking()))) { this.rest = null; r.then(); }
    } else if (this.won > 0) {
      this.won -= dt; this.frog.rotation.y += (0.3 - this.frog.rotation.y) * Math.min(1, dt * 6);
      this.frog.position.y = TOP + Math.abs(Math.sin(t * 9)) * 0.4; this.friend.position.y = TOP + Math.abs(Math.cos(t * 9)) * 0.4;
      if (this.won <= 0) { this.i++; this.load(); }
    }
    this.pads?.flat().forEach(p => { p.position.y += ((p.sunk ? -1.2 : Math.sin(t * 1.6 + p.bob) * 0.03) - p.position.y) * Math.min(1, dt * 6); });
    const sunk = this.rest && this.row && this.pads[this.r]?.some(p => p.sunk && Math.abs(p.position.x - this.frog.position.x) < 0.1 && Math.abs(p.position.z - this.frog.position.z) < 0.1);
    if (sunk) this.frog.position.y -= dt * 1.6;
    this.look += (Math.min(0, this.frog.position.z) - this.look) * Math.min(1, dt * 4);
    this.burst.update(dt);
    const { w, h: vh } = this.ctx.view;
    frame(this.cam, this.ctx.view, this.inset, { x: 0, y: 0.4, z: this.look - 1.7 }, w > vh ? 2.5 : 3.05, 0, 0.66);
  }
  drag() {}
  release() {}
  // Small fingers miss: the nearest pad of the row counts, as long as the touch is near the row
  tap(x, y) {
    if (!this.row || !this.tags.length) return;
    const at = k => { const v = new THREE.Vector3((k - 1) * GAP_X, 0.5, -(this.r + 1) * GAP_Z).project(this.cam); return [(v.x + 1) / 2 * this.ctx.view.w, (1 - v.y) / 2 * this.ctx.view.h]; };
    const wide = at(1)[0] - at(0)[0], k = [0, 1, 2].map(i => [i, Math.abs(at(i)[0] - x)]).sort((a, b) => a[1] - b[1])[0];
    if (k[1] < wide * 0.55 && Math.abs(at(1)[1] - y) < wide * 0.75) this.choose(k[0]);
  }
  key(e) { const k = '123'.indexOf(e.key); if (e.key.length === 1 && k >= 0) this.choose(k); }
  layout() { this.inset = { top: this.el.ask.getBoundingClientRect().bottom - 6, right: 0, bottom: this.ctx.view.h > this.ctx.view.w ? 70 : 0 }; }
  finish() {
    this.row = null; const isNew = addAnimal(this.level.friend);
    this.ctx.done({ mistakes: this.mistakes, coins: this.coins, found: isNew ? [this.level.friend] : [], tricky: [], words: this.tricky.slice(0, 5), skill: this.level.skill,
      line: isNew ? 'You crossed the water! A new friend lives in your valley now.' : 'You crossed the water again!' });
  }
  dispose() { stop(); this.clearTags(); }
}
