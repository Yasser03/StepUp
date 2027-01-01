// "Watch, then try": a few moving pictures the first time each kind of activity is opened.
// It can be skipped, and "Show me how" plays it again at any time.
import { addWords, localize, tr } from '../games/js/lang.js';
import { speak, speaking, hush } from '../games/js/sound.js';

const KEY = 'sullam_seen';
const TAP = '<i class="tap">👆</i>', hit = (t, cls = '') => `<b class="hit ${cls}">${t}${TAP}</b>`, row = (...x) => `<p>${x.join('')}</p>`;
const grid = (hits, cls = '') => `<div class="sq">${Array.from({ length: 9 }, (_, i) => (i === 7 && hits ? `<b class="hit">${hits === 2 ? '<s class="up"></s><s></s>' : '<s></s>'}${TAP}</b>` : `<b class="${cls && [4, 6, 7, 8].includes(i) ? cls : ''}"></b>`)).join('')}</div>`;

const SHOW = {
  maths: [
    ['Read the sum.', () => row('<u>2 + 1 =</u>')],
    ['Tap the answer.', () => row('<u>2 + 1 = 3</u>') + row('<b>1</b><b>2</b>', hit('3'))],
    ['Then tap the tick.', () => row('<u>2 + 1 = 3</u>') + row('<b>0</b>', hit('✓', 'tick'))],
  ],
  english: [
    ['Look and listen.', () => row('<u class="pic">🐶</u>')],
    ['Tap the right answer.', () => row('<u class="pic">🐶</u>') + row('<b>s</b>', hit('d'), '<b>p</b>')],
    ['Not right? Try again.', () => row('<b class="no">s ✕</b><b class="yes">d ✓</b>')],
  ],
  stories: [
    ['Read the story. Then tap Next.', () => row('<u class="line">Omar has a cat.</u>') + row(hit(tr('Next'), 'go wide'))],
    ['Read the question. Look back at the story.', () => row('<u class="line here">Omar has a cat.</u>') + row('<u class="line">Who has a cat?</u>')],
    ['Tap the right answer.', () => row('<u class="line">Who has a cat?</u>') + row('<b class="wide">Amal</b>', hit('Omar', 'wide'))],
  ],
  range: [
    ['Work out the sum.', () => row('<u>2 + 1 = ?</u>')],
    ['Tap the animal with the answer.', () => row('<u>2 + 1 = ?</u>') + row('<b>2<em>🐑</em></b>', hit('3<em>🐔</em>'), '<b>5<em>🐰</em></b>')],
    ['Then press Catch.', () => row(hit(tr('CATCH'), 'fire-b'))],
  ],
  robot: [
    ['Tap the arrows to make a plan.', () => row('<u class="pic">🤖🟩🟩🐶</u>') + row('<b class="blue">⬆</b><b class="blue">⬆</b>', hit('⬆', 'blue'))],
    ['Press Go and watch the robot.', () => row('<u class="pic"><span class="walk">🤖</span>🟩🟩🐶</u>') + row(hit(tr('Go!'), 'go wide'))],
    ['Oops? Tap the red step, then try again.', () => row('<b class="blue">⬆</b>', hit('↪', 'red'), '<b class="blue">⬆</b>')],
  ],
  build: [
    ['Look at the picture.', () => grid(0, 'on')],
    ['Tap a blue square to add a block.', () => grid(1)],
    ['Tap it again to go higher.', () => grid(2)],
    ['Then press Check.', () => row(hit(tr('Check'), 'go wide'))],
  ],
  hop: [
    ['Look and listen.', () => row('<u class="pic">🐶</u><u class="line">_og</u>')],
    ['Tap the right pad. The frog hops!', () => row('<b class="pad">s</b>', hit('d', 'pad'), '<b class="pad">p</b>') + row('<u class="pic"><span class="walk">🐸</span></u>')],
    ['Cross the water again and again. Each trip fills a dot.', () => row('<u class="trip"><i class="full"></i><i class="full"></i><i></i><i></i></u>')],
  ],
};

const seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
let box, timer, leave;

export function showHow(key, done) {
  closeHow();
  box = document.createElement('dialog'); box.className = 'how';
  box.innerHTML = '<div class="how-art" dir="ltr" data-raw aria-hidden="true"></div><p class="how-say" aria-live="polite"></p><div class="how-dots"></div><div class="how-row"><button class="how-skip">Skip</button><button class="how-next">Next</button></div>';
  document.body.append(box);
  const $ = s => box.querySelector(s), steps = SHOW[key]; let i = -1, over = false;
  const end = () => {
    if (over) return; over = true;
    try { localStorage.setItem(KEY, JSON.stringify([...new Set([...seen(), key])])); } catch { /* it simply shows again */ }
    closeHow(); done?.();
  };
  const next = () => {
    if (++i >= steps.length) return end();
    const [say, art] = steps[i], last = i === steps.length - 1;
    $('.how-art').innerHTML = art(); $('.how-say').textContent = say;
    $('.how-dots').innerHTML = steps.map((_, k) => `<i class="${k <= i ? 'full' : ''}"></i>`).join('');
    $('.how-next').textContent = last ? 'Now you try!' : 'Next'; $('.how-next').classList.toggle('ready', last); $('.how-skip').hidden = last;
    localize(box); speak(say);
    clearTimeout(timer);
    if (last) return;
    const from = Date.now(), wait = () => { timer = setTimeout(() => (speaking() && Date.now() - from < 9000 ? wait() : next()), 300); };
    timer = setTimeout(wait, 2700);
  };
  $('.how-next').onclick = next; $('.how-skip').onclick = end;
  box.addEventListener('cancel', e => { e.preventDefault(); end(); });
  leave = () => { over = true; };
  box.showModal(); next();
}
// Also used when he leaves the page half-way: then it has not been seen yet
export function closeHow() { clearTimeout(timer); leave?.(); leave = null; if (box) { hush(); box.close(); box.remove(); box = null; } }
// The first time only. Someone who has already played needs no help
export function firstTime(key, played, go) { if (played || seen().includes(key)) go(); else showHow(key, go); }

addWords({
  Skip: 'تخطَّ', 'Now you try!': 'جرّب أنت الآن!', 'Show me how': 'أرني كيف ألعب', Next: 'التالي',
  'Read the sum.': 'اقرأ المسألة.', 'Tap the answer.': 'المس الجواب.', 'Then tap the tick.': 'ثم المس علامة الصح.',
  'Look and listen.': 'انظر واستمع.', 'Tap the right answer.': 'المس الجواب الصحيح.', 'Not right?': 'ليس صحيحًا؟', 'Try again.': 'حاول مرة أخرى.',
  'Read the story.': 'اقرأ القصة.', 'Then tap Next.': 'ثم اضغط «التالي».', 'Read the question.': 'اقرأ السؤال.', 'Look back at the story.': 'ارجع إلى القصة.',
  'Work out the sum.': 'احسب المسألة.', 'Tap the animal with the answer.': 'المس الحيوان الذي يحمل الجواب.', 'Then press Catch.': 'ثم اضغط «أمسك».',
  'Tap the arrows to make a plan.': 'المس الأسهم لتضع خطة.', 'Press Go and watch the robot.': 'اضغط «انطلق» وراقب الروبوت.', 'Oops?': 'أخطأت؟', 'Tap the red step, then try again.': 'المس الخطوة الحمراء، ثم حاول مرة أخرى.',
  'Then press Check.': 'ثم اضغط «تحقّق».', 'Tap the right pad.': 'المس المكان الصحيح.', 'The frog hops!': 'فيقفز الضفدع!', 'Cross the water again and again.': 'اعبر الماء مرة بعد مرة.', 'Each trip fills a dot.': 'كل عبور يملأ نقطة.',
}, []);
