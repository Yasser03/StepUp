// Arabic for the Kumon Math pages, added to the shared dictionary that the games also use.
import { addWords, tr, count } from '../games/js/lang.js';

const ltr = t => `\u2066${t}\u2069`;
const table = { '+': 'جمع', '−': 'طرح', '×': 'جدول ضرب', '÷': 'القسمة على' };

addWords({
  Home: 'الرئيسية', Dashboard: 'تقدّمي', Achievements: 'الإنجازات', Games: 'الألعاب', 'day streak': 'أيام متتالية',
  'Main navigation': 'القائمة الرئيسية', 'Kumon Math home': 'رياضيات كومون، الرئيسية', 'Daily streak': 'الأيام المتتالية',
  'Master Maths, One Step at a Time': 'أتقن الرياضيات خطوة بخطوة', 'Build strong foundations with the Kumon method: daily practice, small steps, and mastery before speed.': 'ابنِ أساسًا قويًا بطريقة كومون: تدريب يومي، وخطوات صغيرة، والإتقان قبل السرعة.',
  'Three brain games with sums, coding and building': 'ثلاث ألعاب ذكاء: حساب وبرمجة وبناء', Play: 'العب',
  Addition: 'الجمع', Subtraction: 'الطرح', Multiplication: 'الضرب', Division: 'القسمة', 'Practice addition': 'تدرّب على الجمع', 'Practice subtraction': 'تدرّب على الطرح', 'Practice multiplication': 'تدرّب على الضرب', 'Practice division': 'تدرّب على القسمة',
  Level: 'المستوى', 'Not started': 'لم تبدأ بعد', '← Back': '→ رجوع', 'Choose a level to practice': 'اختر مستوى لتتدرّب عليه', Practice: 'تدريب', Worksheet: 'ورقة عمل',
  'Small sums': 'مجاميع صغيرة', 'Single digits': 'رقم واحد', 'Adding 10s': 'جمع العشرات', 'No carrying': 'بدون حمل', '2-digit + 1-digit': 'رقمان + رقم', '2-digit + 2-digit': 'رقمان + رقمان', '3-digit + 2-digit': '3 أرقام + رقمان',
  'Small differences': 'طرح صغير', 'Subtracting 10s': 'طرح العشرات', 'No borrowing': 'بدون استلاف', '2-digit − 1-digit': 'رقمان − رقم', '2-digit − 2-digit': 'رقمان − رقمان', '3-digit − 2-digit': '3 أرقام − رقمان',
  '×8 & ×9': 'جدول ضرب 8 و9', '÷8 & ÷9': 'القسمة على 8 و9', Mixed: 'منوّع', Extended: 'متقدّم',
  'Number pad': 'لوحة الأرقام', 'Say it again': 'أعد القراءة', Backspace: 'مسح رقم', 'Submit answer': 'أرسل الجواب', 'Correct!': 'صحيح!',
  'Worksheet setup': 'إعداد ورقة العمل', 'Start a Worksheet': 'ابدأ ورقة عمل', 'How many problems?': 'كم مسألة؟', Start: 'ابدأ', Cancel: 'إلغاء',
  'Worksheet Complete!': 'أنهيت ورقة العمل!', 'Star rating': 'عدد النجوم', Score: 'النتيجة', Accuracy: 'الدقة', Time: 'الوقت', 'Try Again': 'حاول ثانية', 'Back to Levels': 'إلى المستويات',
  'Your Dashboard': 'تقدّمي', 'Problems Solved': 'مسائل محلولة', 'Overall Accuracy': 'الدقة العامة', 'Day Streak': 'أيام متتالية', 'Best Streak': 'أفضل سلسلة', 'Subject Progress': 'التقدم في المواد', 'Activity (Last 7 Days)': 'النشاط (آخر 7 أيام)', 'Accuracy Trend': 'تطوّر الدقة', 'Problems solved': 'مسائل محلولة', 'Accuracy %': 'الدقة %',
  'Perfect 10': 'عشرة كاملة', 'Worksheet Warrior': 'بطل أوراق العمل', 'Perfect Score': 'العلامة الكاملة', 'Level Up': 'مستوى جديد', 'All-Rounder': 'متعدد المواهب', Century: 'المئة', 'Speed Demon': 'سريع كالبرق', Dedicated: 'المثابر', 'Math Master': 'بارع الرياضيات', '500 Club': 'نادي الـ500', 'Grand Master': 'الأستاذ الكبير',
  'Solve your first problem': 'حلّ أول مسألة', 'Get 10 in a row correct': 'أجب عن 10 مسائل متتالية بشكل صحيح', 'Complete a worksheet': 'أكمل ورقة عمل', 'Get 100% on a worksheet': 'احصل على 100% في ورقة عمل', 'Master a level (90%+ on 10+ problems)': 'أتقن مستوى (90% أو أكثر في 10 مسائل أو أكثر)', 'Try all 4 subjects': 'جرّب المواد الأربع',
  'Solve 100 problems': 'حلّ 100 مسألة', 'Finish a 10-problem worksheet in under 60s': 'أنهِ ورقة من 10 مسائل في أقل من 60 ثانية', 'Practice 3 days in a row': 'تدرّب 3 أيام متتالية', 'Reach level 5 in any subject': 'صِل إلى المستوى 5 في أي مادة', 'Solve 500 problems': 'حلّ 500 مسألة', 'Reach level 10 in any subject': 'صِل إلى المستوى 10 في أي مادة',
}, [
  [/^([+−×÷])(\d+) (?:facts|table)$/, (_, op, n) => `${table[op]} ${n}`],
  [/^Level (\d+)$/, (_, n) => `المستوى ${n}`], [/^Level (\d+): (.+)$/, (_, n, l) => `المستوى ${n}: ${tr(l)}`],
  [/^(\d+)% accuracy$/, (_, n) => `الدقة ${ltr(n + '%')}`], [/^(\d+) solved · (\d+)% accuracy$/, (_, n, a) => `${count(n, 'مسألة واحدة', 'مسألتان', 'مسائل', 'مسألة')} · الدقة ${ltr(a + '%')}`],
  [/^Correct! (\d.+)$/, (_, s) => `صحيح! ${ltr(s)}`], [/^Answer: (\d+)$/, (_, n) => `الجواب: ${n}`],
  [/^(?:(\d+)m )?(\d+)s$/, (_, m, s) => `${m ? `${m} د ` : ''}${s} ث`],
  [/^Level up! Now on Level (\d+)$/, (_, n) => `أحسنت! وصلت إلى المستوى ${n}`], [/^(\S+) Achievement: (.+)!$/, (_, icon, a) => `${icon} إنجاز جديد: ${tr(a)}!`],
]);
