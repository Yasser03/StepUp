// English: letter sounds, first words and short sentences in rounds of ten, and short stories with six questions.
// A device voice cannot say single sounds ("b" comes out as "bee"), so it only ever says whole words.
// Single sounds come from a parent's own recordings (lettersounds.js), when there are any.
import { localize } from '../games/js/lang.js';
import { speakMix } from '../games/js/sound.js';
import { SENTENCES } from './sentences.js';
import { STORIES } from './stories.js';

export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const list = t => t.trim().split(/\s+/).map(p => { const [word, pic] = p.split(':'); return { word: word.replace('_', '-'), pic }; });

// Words that start with each letter's first taught sound
export const STARTS = Object.fromEntries(Object.entries({
  s: 'sun:☀️ sock:🧦 snake:🐍 spoon:🥄 star:⭐', a: 'apple:🍎 ant:🐜 avocado:🥑', t: 'tiger:🐯 tomato:🍅 taxi:🚕 tent:⛺ ten:🔟', p: 'pen:🖊️ pizza:🍕 pear:🍐 panda:🐼 penguin:🐧',
  i: 'insect:🐜 ink:🖋️ ill:🤒', n: 'nose:👃 nut:🥜 nine:9️⃣ net:🥅 night:🌃', m: 'monkey:🐵 moon:🌙 mouse:🐭 milk:🥛 mushroom:🍄 map:🗺️', d: 'dog:🐶 duck:🦆 door:🚪 dolphin:🐬 dinosaur:🦕',
  g: 'goat:🐐 grapes:🍇 guitar:🎸 gorilla:🦍 gift:🎁', o: 'octopus:🐙 orange:🍊 ox:🐂', c: 'cat:🐱 car:🚗 cow:🐮 cake:🍰 camel:🐫 carrot:🥕', k: 'key:🔑 king:🤴 kiwi:🥝 koala:🐨',
  e: 'egg:🥚 elephant:🐘 envelope:✉️ elf:🧝', u: 'umbrella:☂️ up:⬆️ uncle:👨', r: 'rabbit:🐰 rocket:🚀 ring:💍 rainbow:🌈 robot:🤖 rose:🌹',
  h: 'hat:🎩 house:🏠 horse:🐴 hand:✋ heart:❤️ hen:🐔', b: 'ball:⚽ bear:🐻 banana:🍌 bus:🚌 bee:🐝 book:📖 bed:🛏️', f: 'fish:🐟 fox:🦊 frog:🐸 foot:🦶 fire:🔥', l: 'lion:🦁 lemon:🍋 leaf:🍃 leg:🦵 lollipop:🍭',
  j: 'jeans:👖 jigsaw:🧩 jacket:🧥', v: 'van:🚐 violin:🎻 volcano:🌋', w: 'watch:⌚ whale:🐳 web:🕸️ wolf:🐺 watermelon:🍉', y: 'yellow:💛 yacht:⛵ yes:👍', z: 'zebra:🦓 zero:0️⃣', q: 'queen:👸 question:❓ quiet:🤫',
}).map(([k, v]) => [k, list(v)]));
const ENDS = list('cat:🐱 hat:🎩 nut:🥜 dog:🐶 bag:👜 bug:🐛 sun:☀️ pen:🖊️ bin:🗑️ bed:🛏️ hand:✋ map:🗺️ cup:☕ lamp:💡 fox:🦊 box:📦 six:6️⃣ bus:🚌 web:🕸️ crab:🦀 drum:🥁 leaf:🍃');
const WORDS = {
  a: list('cat:🐱 hat:🎩 bat:🦇 map:🗺️ bag:👜 van:🚐 ant:🐜 man:👨 rat:🐀'), i: list('pin:📌 six:6️⃣ bin:🗑️ lips:👄 win:🏆 kid:🧒 zip:🤐'),
  o: list('dog:🐶 fox:🦊 box:📦 pot:🍲 ox:🐂 frog:🐸'), u: list('sun:☀️ bus:🚌 cup:☕ nut:🥜 bug:🐛 hug:🤗 run:🏃 up:⬆️'), e: list('bed:🛏️ hen:🐔 pen:🖊️ leg:🦵 net:🥅 web:🕸️ ten:🔟 red:🔴'),
};
const ALL = Object.values(WORDS).flat();
export const SHORT = ALL.filter(w => w.word.length === 3 && w.word !== 'ant');                 // consonant, vowel, consonant
const PAIRS = list('ship:🚢 shop:🏪 shell:🐚 sheep:🐑 fish:🐟 chick:🐤 chips:🍟 cherry:🍒 cheese:🧀 teeth:🦷 bath:🛁 three:3️⃣ thumb:👍');
export const QUICK = 'the I go no to he she we me is my you was are said'.split(' ');
const ANIMALS = list('cat:🐱 dog:🐶 duck:🦆 hen:🐔 fox:🦊 bug:🐛 bat:🦇 rat:🐀 frog:🐸');

// Letters that sound alike are never offered together
const ALIKE = ['ck', 'cq', 'kq', 'sz', 'sx', 'gj', 'gk', 'gc', 'td', 'pb', 'fv', 'mn', 'ie'];
const alike = (a, b) => ALIKE.includes(a + b) || ALIKE.includes(b + a);
export const letters = (right, pool) => {
  const out = [right];
  for (const l of shuffle(pool)) if (out.length < 3 && !out.includes(l) && !alike(l, right)) out.push(l);
  return shuffle(out);
};

const startsWith = (now, pool) => () => {
  const right = pick(now), w = pick(STARTS[right]);
  return { ...w, key: w.word, ask: 'Which letter does it start with?', right, choices: letters(right, pool), after: [right, w.word.slice(1)] };
};
const findWord = pool => () => {
  const w = pick(pool), same = shuffle(pool.filter(x => x.word !== w.word)).sort((a, b) => (b.word[0] === w.word[0]) - (a.word[0] === w.word[0]));
  return { ...w, key: w.word, ask: 'Find the word.', right: w.word, choices: shuffle([w.word, ...same.slice(0, 2).map(x => x.word)]) };
};
const TAUGHT = 'satpinmdgockeurhbfljvwyzq'.split('');
const L = (label, make, raw) => ({ label, make, raw });

export const ENGLISH = {
  letters: {
    1: L('s a t p', startsWith([...'satp'], [...'satp']), true), 2: L('i n m d', startsWith([...'inmd'], TAUGHT.slice(0, 8)), true), 3: L('g o c k', startsWith([...'gock'], TAUGHT.slice(0, 12)), true),
    4: L('e u r', startsWith([...'eur'], TAUGHT.slice(0, 15)), true), 5: L('h b f l', startsWith([...'hbfl'], TAUGHT.slice(0, 19)), true), 6: L('j v w y z q', startsWith([...'jvwyzq'], TAUGHT), true),
    7: L('All letters', startsWith(TAUGHT, TAUGHT)),
    8: L('Big and small', () => {
      const pool = [...'abdefghijlmnqrty'], right = pick(pool);
      const near = { b: 'd', d: 'b', q: 'g', g: 'q', n: 'm', m: 'n', i: 'j', j: 'i' }[right];
      return { big: right.toUpperCase(), key: right, ask: 'Find the small letter.', right, choices: shuffle([right, ...(near ? [near] : []), ...shuffle(pool.filter(l => l !== right && l !== near))].slice(0, 3)) };
    }),
    9: L('Last sound', () => { const w = pick(ENDS), right = w.word.at(-1); return { ...w, key: w.word, ask: 'Which letter does it end with?', right, choices: letters(right, [...'tgndpxsbmf']), after: [w.word.slice(0, -1), right] }; }),
    10: L('Middle sound', () => { const w = pick(SHORT), right = w.word[1]; return { ...w, key: w.word, ask: 'Which letter is in the middle?', gap: [w.word[0], null, w.word[2]], right, choices: letters(right, [...'aeiou']) }; }),
  },
  words: {
    1: L('cat, hat', findWord(WORDS.a), true), 2: L('six, bin', findWord(WORDS.i), true), 3: L('dog, fox', findWord(WORDS.o), true), 4: L('sun, bus', findWord(WORDS.u), true), 5: L('bed, hen', findWord(WORDS.e), true),
    6: L('All mixed', findWord(ALL)),
    7: L('Build words', () => {
      const w = pick(SHORT), extra = pick([...'satpinmdgoeurhbfl'].filter(l => !w.word.includes(l)));
      return { ...w, key: w.word, ask: 'Build the word.', parts: [...w.word], choices: shuffle([...w.word, extra]) };
    }),
    8: L('sh, ch, th', () => { const w = pick(PAIRS), right = w.word.match(/sh|ch|th/)[0], i = w.word.indexOf(right); return { ...w, key: w.word, ask: 'Which letters are missing?', gap: [w.word.slice(0, i), null, w.word.slice(i + 2)].filter(t => t !== ''), right, choices: ['sh', 'ch', 'th'] }; }, true),
    9: L('Quick words', () => { const right = pick(QUICK); return { word: right, pic: '👂', key: right, ask: 'Listen and find the word.', right, choices: shuffle([right, ...shuffle(QUICK.filter(x => x !== right)).slice(0, 2)]) }; }),
    10: L('Read and match', () => {
      const [a, b, c, d] = shuffle(ANIMALS), say = (x, y) => `a ${x.word} and a ${y.word}`, pics = (x, y) => x.pic + y.pic;
      return { read: say(a, b), key: say(a, b), ask: 'Read it. Find the picture.', right: pics(a, b), choices: shuffle([pics(a, b), pics(a, c), pics(d, b)]), pictures: true };
    }),
  },
  sentences: SENTENCES,
  stories: STORIES,
};

const SIZE = 10;
const spoken = text => (text ? [{ en: text }] : []);
const $ = id => document.getElementById(id);

// `app` gives the parts of the main app that a round needs: sound, saving, moving on and the page names
export function createEnglish(app) {
  let round = null;

  // `auto` is a new screen; otherwise he asked to hear it
  const ask = auto => {
    const q = round?.q;
    if (!q || $('en-play').hidden) return;
    if (q.pic === '👂' && !app.hears()) { flash(q); return; }
    // He reads the story himself first. A tap reads the line to him
    if (q.page) { if (auto !== true) app.say(null, 0, { en: q.page }); else app.say(null, 0, ...(round.opened ? [] : ['Read the story.', 'Then tap Next.'])); round.opened = true; }
    else if (q.story) app.say(null, 0, { en: q.question });
    else app.say(null, 0, q.ask, ...(q.word || q.hint ? [{ en: q.word || q.hint }] : []));
  };

  // A listening question with the sound off: the word shows for a moment instead. A tap shows it again
  let hide;
  const flash = q => {
    clearTimeout(hide); $('en-ask').textContent = 'Look quickly and find the word.'; localize($('en-ask'));
    $('en-pic').textContent = q.word; $('en-pic').className = 'en-pic en-big';
    hide = setTimeout(() => { if (round?.q === q) { $('en-pic').textContent = '👀'; $('en-pic').className = 'en-pic'; } }, 1600);
  };

  function start(subject, level) {
    const L = ENGLISH[subject][level];
    round = { subject, level, size: L.size || SIZE, steps: L.steps?.(), n: 0, right: 0, recent: [], begun: Date.now(), q: null };
    $('en-subject').textContent = app.name(subject);
    $('en-subject').style.color = app.color(subject);
    $('en-level').textContent = `Level ${level}`;
    $('en-play').hidden = false; $('en-done').hidden = true;
    next();
  }

  function next() {
    const { make } = ENGLISH[round.subject][round.level];
    let q = round.steps ? round.steps.shift() : make();
    for (let i = 0; i < 40 && make && round.recent.includes(q.key); i++) q = make();       // no quick repeats
    round.recent = [...round.recent, q.key].slice(-4);
    Object.assign(round, { q, slips: 0, filled: 0, waiting: false });
    $('en-progress').textContent = `${round.n + 1} / ${round.size}`;
    $('en-fill').style.width = `${round.n / round.size * 100}%`;
    $('en-note').textContent = '';
    $('en-turn').hidden = !q.page;
    if (q.page || q.story) { drawStory(q); localize($('english')); ask(true); return; }
    $('en-ask').textContent = q.ask;
    const pic = $('en-pic');
    if (q.picture) pic.replaceChildren(q.scene(q.picture)); else pic.textContent = q.pic || q.big || q.read;
    pic.className = `en-pic${q.big ? ' en-big' : ''}${q.read ? ' en-read' : ''}`;
    drawWord(q.parts ? q.parts.map(() => null) : q.line || q.gap || (q.after && []));      // [] keeps the space, so the buttons never jump
    const box = $('en-choices');
    const scenes = q.scene && !q.picture;
    $('en-progress').hidden = false;
    $('en-word').className = `en-word${q.picture ? ' en-line' : ''}`;
    box.className = `en-choices${q.pictures ? ' en-pictures' : ''}${scenes ? ' en-scenes' : ''}${q.picture && q.parts ? ' en-tiles' : q.picture ? ' en-short' : ''}`;
    box.replaceChildren(...q.choices.map((c, i) => {
      const b = document.createElement('button');
      b.className = 'en-choice';
      if (scenes) b.append(q.scene(c)); else b.textContent = c;
      b.dataset.c = c;
      if (q.pictures || scenes) b.setAttribute('aria-label', `Picture ${i + 1}`);
      b.onclick = () => choose(b, c);
      return b;
    }));
    localize($('english'));
    ask(true);
  }

  // One line of the story with its picture, or the whole text with a question about it
  function drawStory(q) {
    const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    const pic = $('en-pic'), word = $('en-word'), box = $('en-choices');
    $('en-progress').hidden = Boolean(q.page);
    if (q.page) {
      $('en-ask').textContent = 'Read the story.';
      pic.className = 'en-pic en-page';
      pic.replaceChildren(el('small', '', `${q.title}  ${q.at}/${q.of}`), el('span', 'en-art', q.pic), el('b', '', q.page));
      word.hidden = true; box.replaceChildren();
      return;
    }
    $('en-ask').textContent = q.guess ? 'What do you think?' : 'Look back and find the answer.';
    pic.className = 'en-pic en-story';
    pic.replaceChildren(...q.story.map(line => { const b = el('button', '', line); b.onclick = e => { e.stopPropagation(); app.say(null, 0, { en: line }); }; return b; }));
    word.hidden = false; word.className = 'en-word en-question'; word.replaceChildren(el('span', '', q.question));
    const list = q.choices.length > 2 && !Object.values(q.pics).some(Boolean);
    box.className = `en-choices ${list ? 'en-list' : 'en-answers'}`;
    box.replaceChildren(...q.choices.map(c => {
      const b = el('button', 'en-choice', '');
      if (q.pics[c]) b.append(el('span', 'en-face', q.pics[c]));
      b.append(el('span', '', c)); b.dataset.c = c; b.onclick = () => choose(b, c);
      return b;
    }));
  }
  const point = () => { const q = round.q; if (q.story) $('en-pic').children[q.from - 1].classList.add('en-here'); };

  // The word being built or completed: a null part shows as a gap
  function drawWord(parts, full) {
    $('en-word').hidden = !parts;
    $('en-word').replaceChildren(...(parts || []).map((t, i) => {
      const s = document.createElement('span');
      s.textContent = t ?? '\u00a0'; s.className = t !== null ? (full === i ? 'en-key' : '') : 'en-gap';
      return s;
    }));
  }

  function choose(button, c) {
    if (round.waiting || button.disabled) return;
    const q = round.q;
    if (q.parts) {
      if (c !== q.parts[round.filled]) return slip(button, c);
      button.disabled = true; button.classList.add('en-used');
      round.filled++;
      drawWord(q.parts.map((l, i) => (i < round.filled ? l : null)));
      if (round.filled < q.parts.length) { app.sound.playClick(); return q.hint ? app.say(null, 0, { en: c }) : app.say(c, 0); }
      return solved();
    }
    if (c !== q.right) { button.disabled = true; return slip(button, c); }
    button.classList.add('en-right');
    point();
    if (q.after) drawWord(q.after, q.after.indexOf(q.right));
    const open = q.gap || q.line;
    if (open) drawWord(open.map((t, i) => t ?? q.right + (q.line && i === open.length - 1 ? '.' : '')), open.indexOf(null));
    solved();
  }

  // c is the letter, or the word, that was tapped
  function slip(button, c) {
    round.slips++;
    point();
    app.sound.playIncorrect();
    button.classList.remove('en-wrong'); void button.offsetWidth; button.classList.add('en-wrong');
    $('en-note').textContent = 'Try again.'; $('en-note').className = 'en-note en-oops';
    localize($('en-note'));
    app.say(c, 250, 'Try again.', ...spoken(round.q.word || round.q.hint || (round.q.help && round.q.read)));
  }

  function solved() {
    const mine = round, { subject, level, q } = round;
    round.waiting = true;
    const first = round.slips === 0;
    if (first) round.right++;
    app.sound.playCorrect();
    $('en-note').textContent = 'Correct!'; $('en-note').className = 'en-note en-yes';
    localize($('en-note'));
    app.say(q.parts && !q.hint ? q.parts.at(-1) : q.right, 300, ...spoken(q.word || q.tell || q.read));
    app.record(subject, level, first);
    round.n++;
    app.then(q.read || q.parts || q.after || q.line || q.story ? 1400 : 1000, () => {
      if (round !== mine || !app.showing()) return;
      if (round.n < round.size) next(); else finish();
    });
  }

  function finish() {
    const { subject, level, size, right, begun } = round;
    round.q = null;
    $('en-play').hidden = true; $('en-done').hidden = false;
    const stars = right >= size - 1 ? 3 : right >= size * 0.6 ? 2 : 1;
    $('en-stars').replaceChildren(...[0, 1, 2].map(i => {
      const s = document.createElement('span');
      s.className = `result-star${i < stars ? ' filled' : ''}`; s.textContent = '★';
      return s;
    }));
    $('en-stars').setAttribute('aria-label', `${stars} of 3 stars`);
    $('en-score').textContent = `${right} of ${size} right first time.`;
    $('en-next').hidden = level >= 10;
    $('en-next').onclick = () => app.go(`#english/${subject}/${level + 1}`);
    $('en-again').onclick = () => start(subject, level);
    $('en-levels').onclick = () => app.go(`#levels/${subject}`);
    app.finish({ subject, level, correct: right, total: size, time: Math.round((Date.now() - begun) / 1000) });
    localize($('english'));
    speakMix('Well done!');
  }

  $('en-turn').onclick = () => { if (round?.q?.page) { app.sound.playClick(); next(); } };

  return { start, ask, stop: () => { round = null; } };
}
