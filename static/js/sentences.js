// Short Sentences: what each level can ask. english.js plays the questions.
// A picture answer is a short key such as "cat on bed"; scene() turns it into a drawing made of emoji.
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const table = t => Object.fromEntries(t.trim().split(/\s+/).map(p => p.split(':')));

const PICS = table('cat:🐈 dog:🐕 duck:🦆 rat:🐀 frog:🐸 hen:🐔 fox:🦊 bug:🐛 bed:🛏️ bus:🚌 box:📦 van:🚐 drum:🥁 tree:🌳 bin:🗑️ bag:👜 sun:☀️ hat:🎩 cup:☕ fish:🐟 car:🚗 ball:⚽ egg:🥚 key:🔑');
const FEEL = table('sad:😢 hot:🥵 cold:🥶 ill:🤒 happy:😀 angry:😡');
const CAN = table('run:🏃 swim:🏊 sing:🎤 read:📖 sleep:😴 cook:🍳 dance:💃 hug:🤗');
const ANIMALS = ['cat', 'dog', 'duck', 'rat', 'frog', 'hen', 'fox'];
const NUMBERS = ['one', 'two', 'three', 'four', 'five'];
const YES = ['A fish can swim.', 'A dog can run.', 'The sun is hot.', 'A frog can jump.', 'A bus is big.', 'A bug is small.', 'A hen has two legs.', 'A cat has a tail.', 'You can sleep in a bed.', 'You can sit on a chair.', 'An egg can crack.', 'You can kick a ball.'];
const NO = ['A dog can fly.', 'A cat can drive a van.', 'The sun is cold.', 'A fish has legs.', 'A dog has ten legs.', 'You can sit on the sun.', 'You can eat a box.', 'A bed can run.', 'A hen can read.', 'A rat is as big as a bus.', 'You can sleep in a cup.', 'A frog can cook an egg.'];

const others = (list, ...not) => shuffle(list.filter(x => !not.includes(x)));
const a = w => (/^[aeiou]/.test(w) ? 'an' : 'a');

// Reading a sentence and finding its picture
const read = (sentence, right, wrong) => ({ read: sentence, key: sentence, ask: 'Read it. Find the picture.', help: true, right, choices: shuffle([right, ...wrong]), scene });
const place = (preps, things) => {
  const who = pick(ANIMALS), where = pick(things), prep = pick(preps);
  return { who, where, prep, key: `${who} ${prep} ${where}`, text: `The ${who} is ${prep} the ${where}.` };
};
const placed = (preps, things) => () => {
  const p = place(preps, things), prep2 = pick(others(preps, p.prep));
  const last = pick([`${pick(others(ANIMALS, p.who))} ${p.prep} ${p.where}`, `${p.who} ${p.prep} ${pick(others(things, p.where))}`]);
  return read(p.text, p.key, [`${p.who} ${prep2} ${p.where}`, last]);
};
const BIG = ['bed', 'bus', 'box', 'van', 'drum', 'tree'], HOLD = ['box', 'bin', 'van'];      // flat tops, so "on" never looks like "in"

const L = (label, make, raw) => ({ label, make, raw });
export const SENTENCES = {
  1: L('I see a cat', () => { const all = Object.keys(PICS), w = pick(all); return read(`I see ${a(w)} ${w}.`, w, others(all, w).slice(0, 2)); }, true),
  2: L('I am sad', () => { const all = Object.keys(FEEL), w = pick(all), close = { hot: 'ill', ill: 'hot' }[w]; return read(`I am ${w}.`, w, others(all, w, close).slice(0, 2)); }, true),
  3: L('I can run', () => { const all = Object.keys(CAN), w = pick(all); return read(`I can ${w}.`, w, others(all, w).slice(0, 2)); }, true),
  4: L('Big and small', () => { const w = pick(ANIMALS), size = pick(['big', 'small']), no = size === 'big' ? 'small' : 'big'; return read(`The ${w} is ${size}.`, `${size} ${w}`, [`${no} ${w}`, `${no} ${pick(others(ANIMALS, w))}`]); }),
  5: L('How many?', () => {
    const list = ['cat', 'dog', 'duck', 'rat', 'frog', 'hen', 'bug'], w = pick(list), n = pick(NUMBERS);
    return read(`I see ${n} ${w}${n === 'one' ? '' : 's'}.`, `${n} ${w}`, [`${pick(others(NUMBERS, n))} ${w}`, `${n} ${pick(others(list, w))}`]);
  }),
  6: L('On and under', placed(['on', 'under'], BIG)),
  7: L('In, on, under', placed(['in', 'on', 'under'], HOLD)),
  8: L('Missing word', () => {
    const p = place(['in', 'on', 'under'], HOLD), words = p.text.slice(0, -1).split(' ');
    const [at, list] = pick([[1, ANIMALS], [3, ['in', 'on', 'under']], [5, HOLD]]), right = words[at];
    return { picture: p.key, scene, key: p.key, ask: 'Which word is missing?', line: words.map((w, i) => (i === at ? null : i === 5 ? `${w}.` : w)), right, tell: p.text, choices: shuffle([right, ...others(list, right).slice(0, 2)]) };
  }),
  9: L('Yes or no?', () => { const yes = Math.random() < 0.5, s = pick(yes ? YES : NO); return { read: s, key: s, ask: 'Is it true?', help: true, right: yes ? 'Yes' : 'No', choices: ['Yes', 'No'] }; }),
  10: L('Build sentences', () => { const p = place(['in', 'on', 'under'], HOLD), parts = p.text.split(' '); return { picture: p.key, scene, key: p.key, ask: 'Build the sentence.', hint: p.text, tell: p.text, parts, choices: shuffle(parts) }; }),
};

export function scene(key) {
  const el = document.createElement('span'), put = (pic, cls) => { const s = document.createElement('span'); s.textContent = pic; s.className = cls; el.append(s); };
  const [x, y, z] = key.split(' ');
  el.className = 'scene';
  if (z) { el.classList.add(`scene-${y}`); put(PICS[x], 'who'); put(PICS[z], 'where'); }
  else if (x === 'big' || x === 'small') put(PICS[y], x);
  else if (y) { el.classList.add('scene-many'); for (let i = 0; i <= NUMBERS.indexOf(x); i++) put(PICS[y], 'many'); }
  else put(PICS[x] || FEEL[x] || CAN[x], 'one');
  return el;
}
