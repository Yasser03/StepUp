// Arabic for the worksheets, added to the shared dictionary that the games also use.
import { addWords, tr, count } from '../games/js/lang.js';

const ltr = t => `\u2066${t}\u2069`;
const table = { '+': 'جمع', '−': 'طرح', '×': 'جدول ضرب', '÷': 'القسمة على' };

addWords({
  Home: 'الرئيسية', Dashboard: 'تقدّمي', Achievements: 'الإنجازات', Games: 'الألعاب', 'day streak': 'أيام متتالية',
  'Main navigation': 'القائمة الرئيسية', 'Sullam home': 'سُلّم، الرئيسية', 'Daily streak': 'الأيام المتتالية',
  'Maths and English, One Step at a Time': 'الرياضيات والإنجليزية خطوة بخطوة', Maths: 'الرياضيات', English: 'اللغة الإنجليزية', 'Build strong foundations with daily practice, small steps, and mastery before speed.': 'ابنِ أساسًا قويًا: تدريب يومي، وخطوات صغيرة، والإتقان قبل السرعة.',
  'Four brain games: sums, words, coding and building': 'أربع ألعاب ذكاء: حساب وكلمات وبرمجة وبناء', Play: 'العب',
  Addition: 'الجمع', Subtraction: 'الطرح', Multiplication: 'الضرب', Division: 'القسمة', 'Practice addition': 'تدرّب على الجمع', 'Practice subtraction': 'تدرّب على الطرح', 'Practice multiplication': 'تدرّب على الضرب', 'Practice division': 'تدرّب على القسمة',
  Level: 'المستوى', 'Not started': 'لم تبدأ بعد', '← Back': '→ رجوع', 'Choose a level to practice': 'اختر مستوى لتتدرّب عليه', Practice: 'تدريب', Worksheet: 'ورقة عمل',
  'Small sums': 'مجاميع صغيرة', 'Single digits': 'رقم واحد', 'Adding 10s': 'جمع العشرات', 'No carrying': 'بدون حمل', '2-digit + 1-digit': 'رقمان + رقم', '2-digit + 2-digit': 'رقمان + رقمان', '3-digit + 2-digit': '3 أرقام + رقمان',
  'Small differences': 'طرح صغير', 'Subtracting 10s': 'طرح العشرات', 'No borrowing': 'بدون استلاف', '2-digit − 1-digit': 'رقمان − رقم', '2-digit − 2-digit': 'رقمان − رقمان', '3-digit − 2-digit': '3 أرقام − رقمان',
  '×8 & ×9': 'جدول ضرب 8 و9', '÷8 & ÷9': 'القسمة على 8 و9', Mixed: 'منوّع', Extended: 'متقدّم',
  'Letter Sounds': 'أصوات الحروف', 'First Words': 'الكلمات الأولى', 'Practice letter sounds': 'تدرّب على أصوات الحروف', 'Practice first words': 'تدرّب على الكلمات الأولى',
  'All letters': 'كل الحروف', 'Big and small': 'كبير وصغير', 'Last sound': 'الصوت الأخير', 'Middle sound': 'الصوت الأوسط', 'All mixed': 'كلمات منوّعة', 'Build words': 'ركّب الكلمات', 'Quick words': 'كلمات سريعة', 'Read and match': 'اقرأ وطابق',
  'Which letter does it start with?': 'بأي حرف تبدأ؟', 'Which letter does it end with?': 'بأي حرف تنتهي؟', 'Which letter is in the middle?': 'أي حرف في الوسط؟', 'Find the small letter.': 'جِد الحرف الصغير.', 'Find the word.': 'جِد الكلمة.', 'Build the word.': 'ركّب الكلمة.',
  'Which letters are missing?': 'أي حرفين ناقصان؟', 'Listen and find the word.': 'استمع وجِد الكلمة.', 'Read it. Find the picture.': 'اقرأ، ثم جِد الصورة.', 'Well done!': 'أحسنت!', 'Next level': 'المستوى التالي', 'Play again': 'العب ثانية',
  'Short Sentences': 'جمل قصيرة', 'Practice short sentences': 'تدرّب على الجمل القصيرة', 'How many?': 'كم العدد؟', 'On and under': 'فوق وتحت', 'In, on, under': 'في، فوق، تحت', 'Missing word': 'الكلمة الناقصة', 'Yes or no?': 'نعم أم لا؟', 'Build sentences': 'ركّب الجمل',
  'Short Stories': 'قصص قصيرة', 'Practice short stories': 'تدرّب على القصص القصيرة', 'Read the story.': 'اقرأ القصة.', 'Then tap Next.': 'ثم اضغط «التالي».', 'What do you think?': 'ما رأيك؟', 'Look back and find the answer.': 'ارجع إلى القصة وجِد الجواب.',
  'Who?': 'مَن؟', 'Where?': 'أين؟', 'What?': 'ماذا؟', Feelings: 'المشاعر', 'Colours and numbers': 'ألوان وأعداد', 'First, next, last': 'أولًا، ثم، أخيرًا', 'Longer stories': 'قصص أطول', 'Why?': 'لماذا؟', 'What happens next?': 'ماذا سيحدث بعد ذلك؟',
  'Which word is missing?': 'أي كلمة ناقصة؟', 'Is it true?': 'هل هذا صحيح؟', 'Build the sentence.': 'ركّب الجملة.',
  'For parents': 'للوالدين', 'Record the letter sounds in your own voice': 'سجّل أصوات الحروف بصوتك', 'Record the letter sounds': 'تسجيل أصوات الحروف', 'This page is for grown-ups.': 'هذه الصفحة للكبار.', 'Please answer the sum.': 'من فضلك أجب عن المسألة.', Answer: 'الجواب', Open: 'افتح',
  Record: 'سجّل', 'Record again': 'سجّل من جديد', Stop: 'توقّف', Listen: 'استمع', Delete: 'احذف', Previous: 'السابق', Next: 'التالي',
  'Say the sound at the end of this word.': 'انطق الصوت الأخير في هذه الكلمة.', 'Hold the sound for a moment.': 'مُدّ الصوت قليلًا.', 'Keep it short, with no "uh" at the end.': 'اجعله قصيرًا، دون حركة في آخره.',
  'Get ready...': 'استعدّ...', 'Say it now!': 'انطق الآن!', 'Saved! Listen to it.': 'حُفظ! استمع إليه.', 'Deleted.': 'حُذف.', 'We could not hear you. Try again, a little closer.': 'لم نسمعك. حاول مرة أخرى واقترب قليلًا.', 'Not quite. Try again.': 'ليس صحيحًا. حاول مرة أخرى.',
  'This browser cannot record. Try Chrome or Safari.': 'هذا المتصفح لا يستطيع التسجيل. جرّب Chrome أو Safari.', 'The microphone is blocked. Allow it for this site in your browser settings.': 'الميكروفون محظور. اسمح به لهذا الموقع من إعدادات المتصفح.', 'No microphone was found.': 'لم نجد ميكروفونًا.', 'That did not work. Please try again.': 'لم ينجح ذلك. حاول مرة أخرى.',
  'Your recordings stay on this device. They are never sent anywhere.': 'تبقى تسجيلاتك على هذا الجهاز، ولا تُرسل إلى أي مكان.',
  'Number pad': 'لوحة الأرقام', 'Say it again': 'أعد القراءة', Backspace: 'مسح رقم', 'Submit answer': 'أرسل الجواب', 'Correct!': 'صحيح!',
  'Worksheet setup': 'إعداد ورقة العمل', 'Start a Worksheet': 'ابدأ ورقة عمل', 'How many problems?': 'كم مسألة؟', Start: 'ابدأ', Cancel: 'إلغاء',
  'Worksheet Complete!': 'أنهيت ورقة العمل!', 'Star rating': 'عدد النجوم', Score: 'النتيجة', Accuracy: 'الدقة', Time: 'الوقت', 'Try Again': 'حاول ثانية', 'Back to Levels': 'إلى المستويات',
  'Play a lesson or a game to see it here.': 'تدرّب أو العب لترى نشاطك هنا.', 'Accuracy by Day': 'الدقة يومًا بيوم',
  'Your Dashboard': 'تقدّمي', 'Problems Solved': 'مسائل محلولة', 'Overall Accuracy': 'الدقة العامة', 'Day Streak': 'أيام متتالية', 'Best Streak': 'أفضل سلسلة', 'Subject Progress': 'التقدم في المواد', 'Activity (Last 7 Days)': 'النشاط (آخر 7 أيام)', 'Accuracy Trend': 'تطوّر الدقة', 'Problems solved': 'مسائل محلولة', 'Accuracy %': 'الدقة %',
  'Perfect 10': 'عشرة كاملة', 'Worksheet Warrior': 'بطل أوراق العمل', 'Perfect Score': 'العلامة الكاملة', 'Level Up': 'مستوى جديد', 'All-Rounder': 'متعدد المواهب', Century: 'المئة', 'Speed Demon': 'سريع كالبرق', Dedicated: 'المثابر', 'Math Master': 'بارع الرياضيات', '500 Club': 'نادي الـ500', 'Grand Master': 'الأستاذ الكبير',
  'Solve your first problem': 'حلّ أول مسألة', 'Get 10 in a row correct': 'أجب عن 10 مسائل متتالية بشكل صحيح', 'Complete a worksheet': 'أكمل ورقة عمل', 'Get 100% on a worksheet': 'احصل على 100% في ورقة عمل', 'Master a level (90%+ on 10+ problems)': 'أتقن مستوى (90% أو أكثر في 10 مسائل أو أكثر)', 'Try all 4 maths subjects': 'جرّب مواد الرياضيات الأربع',
  'Solve 100 problems': 'حلّ 100 مسألة', 'Finish a 10-problem worksheet in under 60s': 'أنهِ ورقة من 10 مسائل في أقل من 60 ثانية', 'Practice 3 days in a row': 'تدرّب 3 أيام متتالية', 'Reach level 5 in any maths subject': 'صِل إلى المستوى 5 في أي مادة رياضيات', 'Solve 500 problems': 'حلّ 500 مسألة', 'Reach level 10 in any subject': 'صِل إلى المستوى 10 في أي مادة',
}, [
  [/^([+−×÷])(\d+) (?:facts|table)$/, (_, op, n) => `${table[op]} ${n}`],
  [/^(\d+) of (\d+) recorded$/, (_, a, b) => `سُجّل ${a} من ${b}`],
  [/^Picture (\d)$/, (_, n) => `الصورة ${n}`],
  [/^In the games: (\d+) of (\d+) right$/, (_, a, b) => `في الألعاب: ${a} من ${b} صحيحة`],
  [/^Level (\d+)$/, (_, n) => `المستوى ${n}`], [/^Level (\d+): (.+)$/, (_, n, l) => `المستوى ${n}: ${tr(l)}`],
  [/^(\d+)% accuracy$/, (_, n) => `الدقة ${ltr(n + '%')}`], [/^(\d+) solved · (\d+)% accuracy$/, (_, n, a) => `${count(n, 'مسألة واحدة', 'مسألتان', 'مسائل', 'مسألة')} · الدقة ${ltr(a + '%')}`],
  [/^Correct! (\d.+)$/, (_, s) => `صحيح! ${ltr(s)}`], [/^Answer: (\d+)$/, (_, n) => `الجواب: ${n}`],
  [/^(?:(\d+)m )?(\d+)s$/, (_, m, s) => `${m ? `${m} د ` : ''}${s} ث`],
  [/^Level up! Now on Level (\d+)$/, (_, n) => `أحسنت! وصلت إلى المستوى ${n}`], [/^(\S+) Achievement: (.+)!$/, (_, icon, a) => `${icon} إنجاز جديد: ${tr(a)}!`],
]);
