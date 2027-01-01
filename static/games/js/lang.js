// English and Arabic. English text in the code is the key; Arabic lives here.
// tr() looks up the whole text, then the patterns, then goes sentence by sentence.
// Sums keep the worksheet form (3 + 4 = ?), so they always run left to right.
// The worksheets share this file and the chosen language, and add their own words with addWords().
const KEY = 'sullam_language';
const chosen = () => {
  try { return localStorage.getItem(KEY) || JSON.parse(localStorage.getItem('block_valley_v1') || '{}').lang || 'en'; } catch { return 'en'; }   // the games kept it in their own save at first
};
let lang = chosen();

const ltr = t => `\u2066${t}\u2069`;
export const count = (n, one, two, few, many) => (+n === 1 ? one : +n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`);
const coins = n => count(n, 'عملة واحدة', 'عملتان', 'عملات', 'عملة');
const mins = n => count(n, 'دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة');
const times = n => count(n, 'مرة واحدة', 'مرتين', 'مرات', 'مرة');
const jumps = { 2: 'اثنين اثنين', 5: 'خمسة خمسة', 10: 'عشرة عشرة' };
const the = { elephant: 'الفيل', monkey: 'القرد', parrot: 'الببغاء', horse: 'الحصان', alien: 'الكائن الفضائي' };

const AR = {
  // Valley and menus
  'Block Valley': 'وادي المكعبات', 'Block Valley game': 'لعبة وادي المكعبات', 'Waking up the animals…': 'نوقظ الحيوانات…', 'Welcome to Block Valley!': 'أهلًا بك في وادي المكعبات!',
  Animals: 'الحيوانات', Parents: 'للوالدين', 'Sound on': 'الصوت يعمل', 'Sound off': 'الصوت مغلق', Sullam: 'سُلّم', Leave: 'خروج',
  'Animal Range': 'ميدان الحيوانات', 'Sums and sharp eyes': 'حساب وتركيز', 'Find the animal with the answer.': 'ابحث عن الحيوان الذي يحمل الجواب.', 'Tap it, then press Catch.': 'المسه، ثم اضغط على «أمسك».',
  'Robo Rescue': 'إنقاذ الروبوت', 'Plan like a coder': 'خطّط كالمبرمجين', 'Help the robot find its friend.': 'ساعد الروبوت ليصل إلى صديقه.', 'Tap the arrows, then press Go.': 'اضغط على الأسهم، ثم اضغط على «انطلق».',
  'Blueprint Builder': 'البنّاء الماهر', 'Think in 3D': 'فكّر بالأبعاد الثلاثة', 'Look at the picture.': 'انظر إلى الصورة.', 'Build the same shape with blocks.': 'ابنِ الشكل نفسه بالمكعبات.',
  'The animals are asleep.': 'الحيوانات نائمة.', 'Great playing today!': 'أحسنت اللعب اليوم!', 'Come back tomorrow, or': 'عُد غدًا، أو', 'do a worksheet': 'حلّ ورقة عمل', 'Asleep until tomorrow': 'نائمة حتى الغد',
  'Shh, the animals are asleep': 'هدوء، الحيوانات نائمة', 'You have finished your play time for today.': 'انتهى وقت لعبك اليوم.', 'They wake up tomorrow.': 'ستستيقظ غدًا.', OK: 'حسنًا', Back: 'رجوع', 'Coming soon': 'قريبًا',
  'My animals': 'حيواناتي', 'Tap a friend to give it a hat.': 'المس صديقًا لتعطيه قبعة.', 'Back to the valley': 'إلى الوادي', 'Wearing it': 'يلبسها الآن', 'Put it on': 'ألبِسه إياها',
  Cap: 'قبعة رياضية', 'Party hat': 'قبعة حفلة', 'Wizard hat': 'قبعة ساحر', Crown: 'تاج',
  // Level names
  'Green Valley': 'الوادي الأخضر', 'Sandy Dunes': 'الكثبان الرملية', 'Snow Peak': 'قمة الثلج', 'Jungle River': 'نهر الغابة', 'Dino Valley': 'وادي الديناصورات',
  'First Steps': 'الخطوات الأولى', 'Loop Lagoon': 'بحيرة التكرار', 'Gem Mine': 'منجم الجواهر', 'Button Bridge': 'جسر الأزرار', 'Robot City': 'مدينة الروبوتات',
  'Garden Wall': 'سور الحديقة', Treehouse: 'بيت الشجرة', Lighthouse: 'المنارة', 'Castle Gate': 'بوابة القلعة', 'Space Tower': 'برج الفضاء',
  // Animals
  Chicken: 'دجاجة', Duck: 'بطة', Rabbit: 'أرنب', Sheep: 'خروف', Fox: 'ثعلب', Cow: 'بقرة', Panda: 'باندا', Deer: 'غزال', Owl: 'بومة', Penguin: 'بطريق', Lion: 'أسد', Dragon: 'تنين',
  Tortoise: 'سلحفاة', Camel: 'جمل', Meerkat: 'سرقاط', Phoenix: 'عنقاء', Seal: 'فقمة', 'Polar bear': 'دب قطبي', Husky: 'كلب هاسكي', Yeti: 'رجل الثلج',
  'Tree frog': 'ضفدع الشجر', Crocodile: 'تمساح', Tiger: 'نمر', 'Golden gorilla': 'غوريلا ذهبية', Triceratops: 'ترايسيراتوبس', Stegosaurus: 'ستيغوسورس', Pterodactyl: 'تيروداكتيل', 'T. rex': 'تي ركس',
  'Robo-pup': 'جرو آلي', 'Robo-kitten': 'قطة آلية', 'Robo-dino': 'ديناصور آلي', 'Robo-bunny': 'أرنب آلي', 'Robo-dragon': 'تنين آلي',
  Elephant: 'فيل', Monkey: 'قرد', Parrot: 'ببغاء', 'Royal horse': 'حصان ملكي', 'Little alien': 'كائن فضائي صغير',
  Common: 'شائع', Uncommon: 'غير شائع', Rare: 'نادر', Legendary: 'أسطوري',
  // Results
  'Level done!': 'أنهيت المستوى!', 'Great work!': 'عمل رائع!', 'Amazing!': 'مذهل!', 'Valley Champion!': 'بطل الوادي!', 'You finished every level!': 'أنهيت كل المستويات!', 'A gold trophy is waiting in your valley.': 'كأس ذهبية تنتظرك في واديك.',
  'Your brain practised': 'درّبتَ عقلك على', 'Remember these': 'تذكّر هذه', 'That was the last game for today.': 'كانت هذه آخر لعبة اليوم.', 'Time for the valley to sleep.': 'حان وقت نوم الوادي.', 'Play again': 'العب ثانية', 'Next level': 'المستوى التالي',
  'It lives in your valley now.': 'صار في واديك صديق جديد.',
  'Mental maths: adding, taking away and counting in jumps.': 'الحساب الذهني: الجمع والطرح والعدّ بالقفز.', 'Mental maths: tens and ones, making ten, and times as equal groups.': 'الحساب الذهني: العشرات والآحاد، وتكوين العشرة، والضرب كمجموعات متساوية.', 'Mental maths: tens and ones, times as equal groups, and halves as fair shares.': 'الحساب الذهني: العشرات والآحاد، والضرب كمجموعات متساوية، والنصف كقسمة عادلة.',
  'Coding: planning steps in order, then finding and fixing the wrong one.': 'البرمجة: ترتيب الخطوات، ثم إيجاد الخطأ وإصلاحه.', 'Coding: using a loop, so one block does the same job many times.': 'البرمجة: استخدام التكرار، فتقوم خطوة واحدة بالعمل نفسه مرات كثيرة.', 'Coding: debugging.': 'البرمجة: اكتشاف الأخطاء.', 'Watch what happens, find the one wrong step, and fix it.': 'راقب ما يحدث، وجد الخطوة الخاطئة، وأصلحها.',
  'Coding: doing things in the right order, so one action makes the next one possible.': 'البرمجة: ترتيب الأفعال ترتيبًا صحيحًا، فكل خطوة تفتح الطريق لما بعدها.', 'Coding: finding a pattern, so a short plan can do a long job.': 'البرمجة: اكتشاف النمط، فتقوم خطة قصيرة بعمل طويل.',
  'Spatial thinking: turning flat plans into a solid shape, as engineers do.': 'التفكير المكاني: تحويل الرسم إلى مجسّم كما يفعل المهندسون.', 'Spatial thinking: reading a map from above and turning it into a solid shape.': 'التفكير المكاني: قراءة خريطة من الأعلى وتحويلها إلى مجسّم.', 'Patterns and spatial thinking: planning the order of colours from the bottom up.': 'الأنماط والتفكير المكاني: ترتيب الألوان من الأسفل إلى الأعلى.',
  'Symmetry: picturing a shape flipped in a mirror, then building it.': 'التماثل: تخيّل الشكل في المرآة ثم بناؤه.', 'Memory: looking for a pattern, holding it in your head, then building it.': 'الذاكرة: ملاحظة النمط وحفظه ثم بناؤه.',
  // Parents
  'For parents': 'للوالدين', 'Not quite.': 'ليس صحيحًا.', 'Try again.': 'حاول مرة أخرى.', Answer: 'الجواب', Open: 'فتح', 'Play time each day': 'وقت اللعب كل يوم', 'When time runs out, a level in progress can still be finished.': 'عند انتهاء الوقت يمكن إكمال المستوى الجاري.', 'Then the valley sleeps until tomorrow.': 'ثم ينام الوادي حتى الغد.',
  'Give 10 more minutes today': 'أضف 10 دقائق اليوم', 'Sums in Animal Range': 'المسائل في ميدان الحيوانات', 'No sums answered yet.': 'لم تُحلّ أي مسألة بعد.', 'Worth practising:': 'تحتاج إلى تدريب:', 'What each game trains': 'ماذا تنمّي كل لعبة',
  'Animal Range: mental maths.': 'ميدان الحيوانات: الحساب الذهني.', 'These answers also count in the Sullam dashboard.': 'تُحسب هذه الإجابات أيضًا في صفحة «تقدّمي» في سُلّم.', 'Robo Rescue: planning, order and fixing mistakes, the basis of coding.': 'إنقاذ الروبوت: التخطيط والترتيب وإصلاح الأخطاء، وهي أساس البرمجة.', 'Blueprint Builder: spatial thinking.': 'البنّاء الماهر: التفكير المكاني.', 'Progress is saved in this browser only.': 'يُحفظ التقدم في هذا المتصفح فقط.', Done: 'تم',
  'No Arabic voice was found on this device.': 'لم نجد صوتًا عربيًا على هذا الجهاز.', 'You can add one in the text-to-speech settings.': 'يمكنك إضافته من إعدادات تحويل النص إلى كلام.',
  'Last level today': 'آخر مستوى اليوم', 'This device cannot show 3D games.': 'لا يستطيع هذا الجهاز عرض الألعاب ثلاثية الأبعاد.', 'Try another browser, or a newer phone.': 'جرّب متصفحًا آخر أو هاتفًا أحدث.',
  // Animal Range
  'Catch the animal with the answer': 'أمسك الحيوان الذي يحمل الجواب', 'Catch the animal with the answer.': 'أمسك الحيوان الذي يحمل الجواب.', CATCH: 'أمسك', Zoom: 'تكبير', 'Zoom in': 'تكبير', 'Zoom out': 'تصغير', 'Drag to look around.': 'اسحب لتنظر حولك.', 'Move it to another device, and more for parents': 'نقله إلى جهاز آخر، والمزيد للوالدين', 'Help me!': 'ساعدني!', 'Then press Catch.': 'ثم اضغط «أمسك».', 'Tap a blue square to add a block.': 'المس مربعًا أزرق لتضع مكعبًا.', 'Tap it again to go higher.': 'المسه مرة أخرى ليعلو.', 'Copy the picture.': 'قلّد الصورة.',
  'Tap an animal to aim.': 'المس حيوانًا لتصوّب.',
  'Missed!': 'لم تصب!', 'Put the ring on an animal.': 'ضع الدائرة على حيوان.', 'New friend for your valley': 'صديق جديد لواديك', 'Try again!': 'حاول مرة أخرى!', 'How many?': 'كم المجموع؟',
  'Count all the dots.': 'عُدّ كل النقاط.', 'Count the full dots.': 'عُدّ النقاط الملوّنة.', 'Count the empty dots.': 'عُدّ النقاط الفارغة.', 'Count in tens.': 'عُدّ عشرة عشرة.', 'Count the tens.': 'عُدّ العشرات.', 'Count all the tens.': 'عُدّ كل العشرات.', 'Then count the dots.': 'ثم عُدّ النقاط.', 'Then count the full dots.': 'ثم عُدّ النقاط الملوّنة.', 'The first two make ten.': 'أول عددين يكوّنان عشرة.', 'Two fair shares.': 'نصيبان متساويان.', 'How many in one share?': 'كم في النصيب الواحد؟',
  // Word Hop
  'Word Hop': 'قفزة الكلمات', 'Letters and words': 'حروف وكلمات إنجليزية', 'Help the frog cross the water.': 'ساعد الضفدع ليعبر الماء.', 'Listen, then tap the right letter or word.': 'استمع، ثم المس الحرف أو الكلمة الصحيحة.', 'Say it again': 'أعد القراءة',
  'Lily Pond': 'بركة الزنابق', 'Log River': 'نهر الجذوع', 'Rhyme Ice': 'جليد القوافي', 'Moon Marsh': 'بحيرة القمر', 'Star Bridge': 'جسر النجوم',
  'Hop on the first letter.': 'اقفز على الحرف الأول.', 'Hop on the letters to make the word.': 'اقفز على الحروف لتكوّن الكلمة.', 'Hop on the word that rhymes.': 'اقفز على الكلمة التي لها النهاية نفسها.', 'Hop on the word you hear.': 'اقفز على الكلمة التي تسمعها.', 'Hop on the words to make the sentence.': 'اقفز على الكلمات لتكوّن الجملة.',
  'Super hopping!': 'قفز رائع!', 'Great reading!': 'قراءة رائعة!', 'You crossed the water!': 'لقد عبرت الماء!', 'A new friend lives in your valley now.': 'صار في واديك صديق جديد.', 'You crossed the water again!': 'عبرت الماء مرة أخرى!',
  'English: hearing the first sound in a word and finding its letter.': 'الإنجليزية: سماع أول صوت في الكلمة وإيجاد حرفه.', 'English: spelling a word, one sound at a time.': 'الإنجليزية: تهجئة الكلمة صوتًا بعد صوت.', 'English: rhyming words, which end with the same sounds.': 'الإنجليزية: كلمات تنتهي بالأصوات نفسها.', 'English: listening closely, then reading the word quickly.': 'الإنجليزية: الاستماع بانتباه ثم قراءة الكلمة بسرعة.', 'English: putting words in order to make a sentence.': 'الإنجليزية: ترتيب الكلمات لتكوين جملة.',
  Duckling: 'بطة صغيرة', Beaver: 'قندس', Walrus: 'فظ البحر', Flamingo: 'فلامنغو', Unicorn: 'يونيكورن',
  'Words in Word Hop': 'الكلمات في قفزة الكلمات', 'No words answered yet.': 'لم يُجب عن أي كلمة بعد.', 'Word Hop: letter sounds, spelling, rhymes and reading.': 'قفزة الكلمات: أصوات الحروف والتهجئة والقوافي والقراءة.',
  // Robo Rescue
  Forward: 'للأمام', 'Turn left': 'يسارًا', 'Turn right': 'يمينًا', Jump: 'اقفز', Repeat: 'كرّر', Undo: 'تراجع', Clear: 'امسح', 'Start again': 'من البداية', 'Go!': 'انطلق!', 'Your plan': 'خطتك', 'The plan plays again and again': 'الخطة تتكرر مرة بعد مرة',
  'Tap Forward 3 times.': 'اضغط «للأمام» 3 مرات.', 'Then press Go!': 'ثم اضغط «انطلق»!', 'Go forward, then turn right, then go forward.': 'تقدّم، ثم استدر يمينًا، ثم تقدّم.', 'Oh no, a gap!': 'انتبه، فجوة!', 'Jump over it.': 'اقفز فوقها.', 'Pick up the gem on your way.': 'خذ الجوهرة في طريقك.', 'Get the gem first.': 'خذ الجوهرة أولًا.', 'Then find the pup.': 'ثم اذهب إلى الجرو.',
  'Tap Forward.': 'اضغط «للأمام».', 'Then tap Repeat until it says 5.': 'ثم اضغط «كرّر» حتى يظهر الرقم 5.', 'Lots of gaps!': 'فجوات كثيرة!', 'Can you repeat a jump?': 'هل يمكنك تكرار القفزة؟', 'Go up, turn right, then go along.': 'اصعد، ثم استدر يمينًا، ثم تقدّم.', 'Use Repeat two times.': 'استخدم «كرّر» مرتين.', 'Get both gems.': 'خذ الجوهرتين.', 'How many steps is each side?': 'كم خطوة في كل جانب؟', 'The big one!': 'التحدي الكبير!', 'Jump, then walk.': 'اقفز، ثم امشِ.', 'Repeat will help you.': 'زر «كرّر» سيساعدك.',
  'Oh no!': 'يا إلهي!', 'This plan has one wrong step.': 'في هذه الخطة خطوة واحدة خاطئة.', 'Press Go and watch.': 'اضغط «انطلق» وراقب.', 'One step is wrong again.': 'هناك خطوة خاطئة مرة أخرى.', 'Press Go to find it.': 'اضغط «انطلق» لتجدها.', 'Mind the gap!': 'انتبه للفجوة!', 'Which step should be a jump?': 'أي خطوة يجب أن تكون قفزة؟', 'There is a rock in the way.': 'هناك صخرة في الطريق.', 'Fix one step.': 'أصلح خطوة واحدة.', 'Watch closely.': 'راقب جيدًا.', 'Only one step is wrong.': 'خطوة واحدة فقط خاطئة.',
  'Step on the red button.': 'قف على الزر الأحمر.', 'It opens the red bridge!': 'إنه يفتح الجسر الأحمر!', 'Press the button.': 'اضغط الزر.', 'Then turn and cross the bridge.': 'ثم استدر واعبر الجسر.', 'Can you jump onto the button?': 'هل يمكنك القفز على الزر؟', 'Two buttons!': 'زران!', 'Red opens red.': 'الأحمر يفتح الأحمر.', 'Blue opens blue.': 'والأزرق يفتح الأزرق.', 'The bridge is shut.': 'الجسر مغلق.', 'Get to the button first.': 'اذهب إلى الزر أولًا.', 'Press the red button first.': 'اضغط الزر الأحمر أولًا.', 'Press the blue button first.': 'اضغط الزر الأزرق أولًا.', 'Click!': 'تك!', 'The bridge is open.': 'انفتح الجسر.',
  'This plan plays again and again!': 'هذه الخطة تتكرر مرة بعد مرة!', 'You only need one step.': 'تحتاج إلى خطوة واحدة فقط.', 'Walk, then a gap.': 'مشي، ثم فجوة.', 'What is the pattern?': 'ما هو النمط؟', 'Go around the corners.': 'دُر حول الزوايا.', 'Every side is the same!': 'كل الجوانب متشابهة!', 'Stairs!': 'دَرَج!', 'Work out one stair.': 'فكّر في درجة واحدة.', 'The robot does the rest.': 'والروبوت يكمل الباقي.', 'Giant stairs.': 'درج عملاق.', 'Find the pattern.': 'اكتشف النمط.',
  'Now pick a new step.': 'اختر الآن خطوة جديدة.', 'First tap the step you want to change.': 'المس أولًا الخطوة التي تريد تغييرها.', 'Good.': 'جيد.', 'Now press Go!': 'اضغط الآن «انطلق»!', 'Pick a step first.': 'اختر خطوة أولًا.', 'Then tap Repeat.': 'ثم اضغط «كرّر».', 'Tap the red step to change it.': 'المس الخطوة الحمراء لتغيّرها.',
  'Not there yet.': 'لم تصل بعد.', 'Repeat more, or add a step.': 'كرّر أكثر، أو أضف خطوة.', 'Add more steps.': 'أضف خطوات أخرى.', 'Round and round!': 'ندور وندور!', 'Try a different step.': 'جرّب خطوة أخرى.', 'You missed a gem.': 'فاتتك جوهرة.', 'Get the gem first!': 'خذ الجوهرة أولًا!', 'Splash!': 'طش!', 'Bump!': 'طاخ!', 'Which step was wrong?': 'أي خطوة كانت خاطئة؟', 'Which step is wrong?': 'أي خطوة خاطئة؟', 'Tap it.': 'المسها.',
  'Brilliant plan!': 'خطة رائعة!', 'You did it!': 'لقد نجحت!', 'Super thinking!': 'تفكير ممتاز!',
  // Blueprint Builder
  Front: 'الأمام', Side: 'الجانب', Top: 'الأعلى', FRONT: 'الأمام', SIDE: 'الجانب', YOU: 'أنت', blocks: 'مكعبات', 'See front': 'من الأمام', 'See side': 'من الجانب', 'See top': 'من الأعلى', Remove: 'أزِل', Check: 'تحقّق', 'Ready!': 'جاهز!', 'Look again': 'انظر ثانية', Red: 'أحمر', White: 'أبيض', Blue: 'أزرق',
  'Tap the blue squares.': 'المس المربعات الزرقاء.', 'Make it look like the picture.': 'اجعلها مثل الصورة.', 'Now make this one.': 'ابنِ الآن هذا الشكل.', 'How tall is each tower?': 'كم ارتفاع كل برج؟', 'Two pictures now!': 'صورتان الآن!', 'Look from the front and the side.': 'انظر من الأمام ومن الجانب.', 'Match the front and the side.': 'طابق الأمام والجانب.',
  'A bird looks down from the sky.': 'عصفور ينظر من السماء.', 'Put blocks where the bird sees them.': 'ضع المكعبات حيث يراها العصفور.', 'What shape does the bird see now?': 'أي شكل يرى العصفور الآن؟', 'Build it.': 'ابنِه.', 'Top shows where.': 'صورة الأعلى تبيّن المكان.', 'Front shows how tall.': 'وصورة الأمام تبيّن الارتفاع.', 'Look at the top first.': 'انظر إلى صورة الأعلى أولًا.', 'Then make the towers tall.': 'ثم ارفع الأبراج.', 'Three pictures, one shape.': 'ثلاث صور لشكل واحد.',
  'Build the lighthouse!': 'ابنِ المنارة!', 'Pick a colour.': 'اختر لونًا.', 'Start at the bottom.': 'ابدأ من الأسفل.', 'Which colour goes at the bottom?': 'أي لون في الأسفل؟', 'Build from the bottom up.': 'ابنِ من الأسفل إلى الأعلى.', 'Look at the pattern.': 'انظر إلى النمط.', 'Which colour comes next?': 'أي لون يأتي بعد ذلك؟', 'Front shows the colours.': 'وصورة الأمام تبيّن الألوان.', 'Then the colours.': 'ثم الألوان.',
  'Half the castle is done.': 'نصف القلعة جاهز.', 'Build your side like a mirror!': 'ابنِ جانبك كالمرآة!', 'Look in the mirror.': 'انظر في المرآة.', 'Which towers are near it?': 'أي الأبراج قريب منها؟', 'Which are far?': 'وأيها بعيد؟', 'Now with colours!': 'والآن مع الألوان!', 'Match the colours too.': 'طابق الألوان أيضًا.', 'Three towers.': 'ثلاثة أبراج.', 'Find where each one goes in the mirror.': 'جد مكان كل برج في المرآة.', 'Finish the castle.': 'أكمل القلعة.',
  'Look at the tower.': 'انظر إلى البرج.', 'Remember it!': 'احفظه!', 'Then press Ready.': 'ثم اضغط «جاهز».', 'Say the colours out loud.': 'قل الألوان بصوت عالٍ.', 'Remember where each one is.': 'احفظ مكان كل برج.', 'What shape can you see?': 'أي شكل ترى؟', 'That helps you remember.': 'هذا يساعدك على التذكّر.', 'Look for the pattern.': 'ابحث عن النمط.', 'Look again.': 'انظر ثانية.', 'Remember it.': 'احفظه.', 'Whoosh!': 'انطلق إلى الفضاء!', 'Now you build it.': 'والآن ابنِه أنت.',
  'That side is done.': 'هذا الجانب جاهز.', 'Build on your side.': 'ابنِ في جانبك.', 'Three blocks is the tallest.': 'أعلى ارتفاع ثلاثة مكعبات.', 'Tap the blue squares to add blocks.': 'المس المربعات الزرقاء لتضع المكعبات.', 'Not a mirror yet.': 'ليست كالمرآة بعد.', 'Nearly!': 'اقتربت!', 'Plus: add a block.': 'زائد: أضف مكعبًا.', 'Minus: take one away.': 'ناقص: أزِل مكعبًا.', 'Cross: change the colours.': 'علامة الخطأ: غيّر الألوان.',
  'Perfect match!': 'تطابق تام!', 'Great building!': 'بناء رائع!', 'Sharp eyes!': 'نظر ثاقب!', 'Master builder!': 'بنّاء ماهر!', 'Can one tower do two jobs?': 'هل يكفي برج واحد للصورتين؟',
  'Look at the top picture.': 'انظر إلى صورة الأعلى.', 'Plus means add a block.': 'زائد تعني أضف مكعبًا.', 'Cross means take it away.': 'وعلامة الخطأ تعني أزِله.', 'The height is right!': 'الارتفاع صحيح!', 'Now look at the colours.': 'انظر الآن إلى الألوان.', 'Look at the arrows.': 'انظر إلى الأسهم.', 'Make those towers taller or shorter.': 'ارفع تلك الأبراج أو اخفضها.',
};

const RULES = [
  [/^Half of (\d+)( = .+)?$/, (_, n, r = '') => `نصف ${n}${r.replace('?', '؟')}`],
  [/^What is half of (\d+)\?$/, (_, n) => `ما هو نصف ${n}؟`],
  [/^What is (\d.*)\?$/, (_, s) => `كم يساوي ${ltr(s)}؟`],
  [/^(\d+) plus what makes (\d+)\?$/, (_, a, b) => `${a} زائد كم يساوي ${b}؟`],
  [/^(\d+) groups of (\d+)\.$/, (_, k, n) => `${count(k, 'مجموعة واحدة', 'مجموعتان', 'مجموعات', 'مجموعة')}، في كل مجموعة ${n}.`],
  [/^Count in (\d+)s\.$/, (_, n) => `عُدّ ${jumps[n]}.`],
  [/^Count in (\d+)s: (\d+), (\d+) …$/, (_, n, a, b) => `عُدّ ${jumps[n]}: ${a}، ${b} …`],
  [/^Count back in tens, (\d+) times\.$/, (_, n) => `ارجع عشرة عشرة، ${times(n)}.`],
  [/^Not (\d+)\.$/, (_, n) => `ليس ${n}.`],
  [/^(Common|Uncommon|Rare|Legendary) (.+)! (.+)$/, (_, r, a, rest) => `${tr(a)} (${tr(r)})! ${tr(rest)}`],
  [/^\+(\d+) coins$/, (_, n) => `ربحت ${coins(n)}`],
  [/^You caught (\d+) animals( without a single mistake)?\.$/, (_, n, w) => `أمسكت ${count(n, 'حيوانًا واحدًا', 'حيوانين', 'حيوانات', 'حيوانًا')}${w ? ' من دون أي خطأ' : ''}.`],
  [/^You saved the ([\w-]+)( again)?[.!]$/, (_, a, again) => `أنقذت صديقك${again ? ' مرة أخرى' : ''}: ${tr(a)}!`],
  [/^The (\w+) loves what you built\.$/, (_, a) => `${the[a]} يحب ما بنيته.`],
  [/^You earned (\d+) coins\.$/, (_, n) => `ربحت ${coins(n)}.`], [/^You have (\d+) coins\.$/, (_, n) => `لديك ${coins(n)}.`], [/^(\d+) coins(\.?)$/, (_, n, d) => coins(n) + d],
  [/^A hat for (.+)$/, (_, a) => `اختر قبعة: ${tr(a)}`], [/^Finish (.+)$/, (_, l) => `أكمل: ${tr(l)}`], [/^In (.+)$/, (_, l) => `في ${tr(l)}`],
  [/^(\d+) min left$/, (_, n) => `بقي ${mins(n)}`], [/^(\d+) min of play left today$/, (_, n) => `بقي اليوم ${mins(n)}`], [/^(\d+) min$/, (_, n) => mins(n)], [/^Played today: (\d+) min\.$/, (_, n) => `لعب اليوم: ${+n ? mins(n) : 'لا شيء بعد'}.`],
  [/^(\d+) of (\d+) right first time\.$/, (_, a, b) => `${a} من ${b} صحيحة من أول مرة.`], [/^Round (\d+) of (\d+)$/, (_, a, b) => `الجولة ${a} من ${b}`],
  [/^(\d) of 3 stars$/, (_, n) => `${n} من 3 نجوم`],
  [/^Step (\d+): bump!$/, (_, n) => `الخطوة ${n}: طاخ!`], [/^Step (\d+): splash!$/, (_, n) => `الخطوة ${n}: طش!`], [/^Step (\d+): the bridge is shut!$/, (_, n) => `الخطوة ${n}: الجسر مغلق!`],
  [/^Step (\d+): (.+?)(?:, (\d+) times)?\. Tap to (change|remove)$/, (_, n, s, k, what) => `الخطوة ${n}: ${tr(s)}${k ? `، ${times(k)}` : ''}. المسها ${what === 'change' ? 'لتغيّرها' : 'لتزيلها'}`],
  [/^(Forward|Jump|Turn left|Turn right), (\d+) times$/, (_, s, n) => `${tr(s)}، ${times(n)}`],
  [/^Both views match, but you used (\d+) too many\.$/, (_, n) => `الصورتان متطابقتان، لكن لديك ${n} زيادة.`], [/^Both views match!$/, () => 'الصورتان متطابقتان!'], [/^Hide (\d+) more where nobody can see\.$/, (_, n) => `أخفِ ${n} في مكان لا يراه أحد.`],
];

export const missing = new Set();       // English text that has no Arabic yet; tests expect this to stay empty
const seen = new Map();
export const arabic = () => lang === 'ar';
export function toggleLanguage() {
  lang = arabic() ? 'en' : 'ar';
  try { localStorage.setItem(KEY, lang); } catch { /* private mode: lasts until the page closes */ }
}
export function addWords(words, rules) { Object.assign(AR, words); RULES.unshift(...rules); }
// Going back to a page the browser kept in memory: load it again if the language changed meanwhile
addEventListener('pageshow', e => { if (e.persisted && chosen() !== lang) location.reload(); });

const find = t => {
  if (Object.hasOwn(AR, t)) return AR[t];
  for (const [re, f] of RULES) { const m = t.match(re); if (m) return f(...m); }
  return null;
};
export function tr(text) {
  if (!arabic()) return text;
  if (!/[A-Za-z]/.test(text)) return AR[text.trim()] ?? text;
  if (seen.has(text)) return seen.get(text);
  const t = text.trim();
  let out = find(t);
  if (out === null) {
    const parts = t.match(/[^.!?]+(?:[.!?]+|$)/g) || [t];
    out = parts.length < 2 ? (missing.add(t), t) : parts.map(p => { const s = p.trim(), a = find(s); if (a === null && /[A-Za-z]/.test(s)) missing.add(s); return a ?? s; }).join(' ');
  }
  if (seen.size > 400) seen.clear();
  seen.set(text, out);
  return out;
}

// A sum inside a sentence, kept in its own reading direction
export const sumHTML = t => `<bdi dir="${/[A-Za-z]/.test(t) ? 'auto' : 'ltr'}">${t}</bdi>`;

// Translate everything written inside an element. Remembers the English so it can switch back
export function localize(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.parentElement.closest('[data-raw], script, style')) continue;
    if (n.out !== n.nodeValue) n.en = n.nodeValue;                    // new text since last time
    const [, a, mid, b] = n.en.match(/^(\s*)([\s\S]*?)(\s*)$/);
    n.out = mid ? a + tr(mid) + b : n.en;
    if (n.nodeValue !== n.out) n.nodeValue = n.out;
  }
  root.querySelectorAll('[aria-label]').forEach(e => {
    const now = e.getAttribute('aria-label'); if (e.outLabel !== now) e.enLabel = now;
    e.outLabel = tr(e.enLabel); if (e.outLabel !== now) e.setAttribute('aria-label', e.outLabel);
  });
}

// Apply the chosen language to the whole page
const TITLE = document.title;
export async function useLanguage() {
  const ar = arabic(), root = document.documentElement;
  root.lang = ar ? 'ar' : 'en'; root.dir = ar ? 'rtl' : 'ltr';
  document.title = tr(TITLE); localize(document.body);
  // Signs painted on the ground need the Arabic letters loaded first
  if (ar) try { await Promise.race([document.fonts.load('700 92px "Baloo Bhaijaan 2"', 'أمام'), new Promise(r => setTimeout(r, 2000))]); } catch { /* the phone's own font is fine */ }
}
