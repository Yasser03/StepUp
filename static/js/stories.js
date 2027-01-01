// Short Stories: a few easy lines to read, then three questions about them. english.js plays them.
// A story is [title, [[picture, line] ...], [[question, number of the line with the answer, right, wrong, wrong] ...]].
// An answer that starts with a picture ("🐈 cat") shows both. "?" in place of a line number means he has to think ahead.
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

const LEVELS = [
  ['Who?', [
    ['In the sun', [['🐈☀️', 'The cat is in the sun.'], ['🐕🌳', 'The dog is under the tree.'], ['🐸💦', 'The frog is in the pond.']],
      [['Who is in the pond?', 3, '🐸 frog', '🐈 cat', '🐕 dog'], ['Who is in the sun?', 1, '🐈 cat', '🐸 frog', '🐕 dog'], ['Who is under the tree?', 2, '🐕 dog', '🐸 frog', '🐈 cat']]],
    ['Lunch', [['🐀🥜', 'The rat has a nut.'], ['🐔🌽', 'The hen has corn.'], ['🦊🎂', 'The fox has a cake.']],
      [['Who has a cake?', 3, '🦊 fox', '🐀 rat', '🐔 hen'], ['Who has a nut?', 1, '🐀 rat', '🦊 fox', '🐔 hen'], ['Who has corn?', 2, '🐔 hen', '🐀 rat', '🦊 fox']]],
    ['We can', [['🐕🏃', 'The dog can run.'], ['🐟💦', 'The fish can swim.'], ['🦇🌙', 'The bat can fly.']],
      [['Who can swim?', 2, '🐟 fish', '🐕 dog', '🦇 bat'], ['Who can fly?', 3, '🦇 bat', '🐟 fish', '🐕 dog'], ['Who can run?', 1, '🐕 dog', '🦇 bat', '🐟 fish']]],
    ['Bed time', [['👶🛏️', 'The baby is in bed.'], ['👨📖', 'Dad has a book.'], ['🐈🧺', 'The cat is in the basket.']],
      [['Who has a book?', 2, '👨 Dad', '👶 baby', '🐈 cat'], ['Who is in bed?', 1, '👶 baby', '👨 Dad', '🐈 cat'], ['Who is in the basket?', 3, '🐈 cat', '👶 baby', '👨 Dad']]],
  ]],
  ['Where?', [
    ['Get in!', [['🐕🚐', 'The dog is in the van.'], ['🐔🚌', 'The hen is on the bus.'], ['🐈🚗', 'The cat is in the car.']],
      [['Where is the hen?', 2, '🚌 bus', '🚐 van', '🚗 car'], ['Where is the dog?', 1, '🚐 van', '🚌 bus', '🚗 car'], ['Where is the cat?', 3, '🚗 car', '🚐 van', '🚌 bus']]],
    ['Pip the rat', [['🐀☕', 'Pip the rat is in a cup.'], ['🐀🛏️', 'Pip runs to the bed.'], ['🐀🎩', 'Pip has a nap in a hat.']],
      [['Where is Pip first?', 1, '☕ cup', '🎩 hat', '🛏️ bed'], ['Where does Pip run to?', 2, '🛏️ bed', '☕ cup', '🎩 hat'], ['Where does Pip nap?', 3, '🎩 hat', '🛏️ bed', '☕ cup']]],
    ['Meg is out', [['👧🏪', 'Meg is at the shop.'], ['👧🚌', 'Meg gets on the bus.'], ['👧🏠', 'Now Meg is at home.']],
      [['Where is Meg first?', 1, '🏪 shop', '🏠 home', '🌳 park'], ['What does Meg get on?', 2, '🚌 bus', '🚐 van', '🚗 car'], ['Where is Meg now?', 3, '🏠 home', '🏪 shop', '🚌 bus']]],
    ['The ball', [['⚽📦', 'The ball is not in the box.'], ['⚽👜', 'It is not in the bag.'], ['⚽🌳', 'It is under the tree!']],
      [['Where is the ball?', 3, '🌳 tree', '📦 box', '👜 bag'], ['What is under the tree?', 3, '⚽ ball', '👜 bag', '📦 box'], ['Is the ball in the box?', 1, 'No', 'Yes']]],
  ]],
  ['What?', [
    ['The big bag', [['👦🎒', 'Sam has a big bag.'], ['📖🎒', 'Sam puts a book in it.'], ['🍎🎒', 'Then Sam puts an apple in.']],
      [['What does Sam have?', 1, '🎒 bag', '🎩 hat', '📦 box'], ['What goes in first?', 2, '📖 book', '🍎 apple', '⚽ ball'], ['What goes in next?', 3, '🍎 apple', '📖 book', '🥚 egg']]],
    ['Yum!', [['👩🍲', 'Mum has soup.'], ['👨🐟', 'Dad has fish.'], ['👧🥚', 'I have an egg.']],
      [['What does Dad have?', 2, '🐟 fish', '🍲 soup', '🥚 egg'], ['What do I have?', 3, '🥚 egg', '🐟 fish', '🍲 soup'], ['What does Mum have?', 1, '🍲 soup', '🥚 egg', '🐟 fish']]],
    ['At the shop', [['👦🥛', 'Ben gets milk.'], ['👦🍰', 'Ben gets a cake.'], ['👦🖊️', 'Ben gets a red pen.']],
      [['What can Ben drink?', 1, '🥛 milk', '🍰 cake', '🖊️ pen'], ['What can Ben eat?', 2, '🍰 cake', '🖊️ pen', '🥛 milk'], ['What is red?', 3, '🖊️ pen', '🥛 milk', '🍰 cake']]],
    ['We play', [['👧🎸', 'Meg has a guitar.'], ['👦⚽', 'Tom has a ball.'], ['🐕🦴', 'The dog has a bone.']],
      [['What does Tom have?', 2, '⚽ ball', '🦴 bone', '🎸 guitar'], ['What does the dog have?', 3, '🦴 bone', '🎸 guitar', '⚽ ball'], ['What does Meg have?', 1, '🎸 guitar', '⚽ ball', '🦴 bone']]],
  ]],
  ['Yes or no?', [
    ['Max', [['🐕', 'Max is a dog.'], ['🐕💪', 'Max is very big.'], ['🐕🌊', 'Max can swim.']],
      [['Is Max a cat?', 1, 'No', 'Yes'], ['Is Max big?', 2, 'Yes', 'No'], ['Can Max swim?', 3, 'Yes', 'No']]],
    ['The red hen', [['🐔', 'The hen is red.'], ['🐔📦', 'She sits in a box.'], ['🥚🥚', 'She has two eggs.']],
      [['Is the hen red?', 1, 'Yes', 'No'], ['Is she on a bus?', 2, 'No', 'Yes'], ['Does she have ten eggs?', 3, 'No', 'Yes']]],
    ['Tom gets wet', [['🌧️', 'It is a wet day.'], ['👦👕', 'Tom has no coat.'], ['👦💦', 'Tom gets very wet.']],
      [['Is it a wet day?', 1, 'Yes', 'No'], ['Does Tom have a coat?', 2, 'No', 'Yes'], ['Does Tom get wet?', 3, 'Yes', 'No']]],
    ['Fish for the cat', [['👧🍞', 'Kit has bread.'], ['🐈🐟', 'The cat has fish.'], ['👧😀', 'Kit is happy.']],
      [['Does the cat have bread?', 2, 'No', 'Yes'], ['Is Kit happy?', 3, 'Yes', 'No'], ['Does Kit have fish?', 1, 'No', 'Yes']]],
  ]],
  ['Feelings', [
    ['The lost cat', [['👧😢', 'Meg is sad.'], ['🐈❓', 'Her cat is lost.'], ['🐈🏠', 'Look! The cat is back.'], ['👧😀', 'Now Meg is happy.']],
      [['How does Meg feel first?', 1, '😢 sad', '😀 happy', '😡 cross'], ['What is lost?', 2, '🐈 cat', '🐕 dog', '⚽ ball'], ['How does Meg feel at the end?', 4, '😀 happy', '😢 sad', '😱 scared']]],
    ['Bang!', [['👦🌙', 'Ben is in bed.'], ['💥', 'Bang! What is that?'], ['👦😱', 'Ben is scared.'], ['🐈', 'It is just the cat.']],
      [['Where is Ben?', 1, '🛏️ bed', '🚌 bus', '🏪 shop'], ['How does Ben feel?', 3, '😱 scared', '😡 cross', '😀 happy'], ['Who went bang?', 4, '🐈 cat', '🐕 dog', '👨 Dad']]],
    ['My cake!', [['👦🎂', 'Tom has a cake.'], ['🐕🎂', 'The dog eats it all.'], ['👦😡', 'Tom is cross.'], ['🐕❤️', 'The dog gives him a kiss.']],
      [['Who eats the cake?', 2, '🐕 dog', '👦 Tom', '🐈 cat'], ['How does Tom feel?', 3, '😡 cross', '😀 happy', '😱 scared'], ['What does the dog give him?', 4, '💋 kiss', '🎂 cake', '🦴 bone']]],
    ['A long run', [['👦🏃', 'Sam runs and runs.'], ['👦🥵', 'Sam is hot.'], ['👦🥤', 'Sam has a cold drink.'], ['👦😀', 'Now Sam is happy.']],
      [['What does Sam do?', 1, '🏃 run', '🏊 swim', '😴 sleep'], ['How does Sam feel after the run?', 2, '🥵 hot', '🥶 cold', '😢 sad'], ['What does Sam have?', 3, '🥤 drink', '🍰 cake', '🎩 hat']]],
  ]],
  ['Colours and numbers', [
    ['The red car', [['🚗', 'I see a red car.'], ['🐈🐈🐈🐈🐈', 'Five cats get in.'], ['🐈🐈', 'Two cats get out.'], ['🚗💨', 'Off it goes!']],
      [['What colour is the car?', 1, '🔴 red', '🔵 blue', '🟢 green'], ['How many cats get in?', 2, '5️⃣ five', '2️⃣ two', '3️⃣ three'], ['How many cats get out?', 3, '2️⃣ two', '5️⃣ five', '4️⃣ four']]],
    ['Crack!', [['🥚🥚🥚', 'The hen has three eggs.'], ['🐣', 'One egg cracks.'], ['🐥', 'Out comes a yellow chick.'], ['🐔❤️', 'The hen is happy.']],
      [['How many eggs are there?', 1, '3️⃣ three', '1️⃣ one', '6️⃣ six'], ['How many eggs crack?', 2, '1️⃣ one', '3️⃣ three', '2️⃣ two'], ['What colour is the chick?', 3, '🟡 yellow', '🔵 blue', '🔴 red']]],
    ['My pets', [['🐟', 'Dan has a blue fish.'], ['🐸🐸', 'Meg has two green frogs.'], ['🐞🐞🐞🐞', 'I have four red bugs.'], ['🏠❤️', 'We love our pets.']],
      [['What colour is the fish?', 1, '🔵 blue', '🔴 red', '🟢 green'], ['How many frogs are there?', 2, '2️⃣ two', '4️⃣ four', '1️⃣ one'], ['What colour are the bugs?', 3, '🔴 red', '🟢 green', '🔵 blue']]],
    ['Apples', [['🌳🍏', 'The tree has green apples.'], ['👧🧺', 'Kim picks six apples.'], ['👧🍏', 'She eats two.'], ['🐴🍏', 'The horse eats one.']],
      [['What colour are the apples?', 1, '🟢 green', '🔴 red', '🟡 yellow'], ['How many does Kim pick?', 2, '6️⃣ six', '2️⃣ two', '1️⃣ one'], ['How many does the horse eat?', 4, '1️⃣ one', '2️⃣ two', '6️⃣ six']]],
  ]],
  ['First, next, last', [
    ['Time for bed', [['👦🛁', 'First, Sam has a bath.'], ['👦📖', 'Next, he reads a book.'], ['👦🛏️', 'Last, he gets in bed.']],
      [['What does Sam do first?', 1, '🛁 bath', '📖 read', '🛏️ bed'], ['What does Sam do last?', 3, '🛏️ bed', '🛁 bath', '📖 read'], ['What does Sam do next, after the bath?', 2, '📖 read', '🛏️ bed', '🛁 bath']]],
    ['Make a cake', [['🥚🥛', 'We get eggs and milk.'], ['🥣', 'Then we mix it all up.'], ['🔥', 'The cake gets hot.'], ['🎂😀', 'At the end, we eat it!']],
      [['What do we do first?', 1, '🥚 get eggs', '🥣 mix', '🎂 eat'], ['What do we do at the end?', 4, '🎂 eat', '🥣 mix', '🥚 get eggs'], ['What do we do after we get the eggs?', 2, '🥣 mix', '🎂 eat', '😴 sleep']]],
    ['The seed', [['👧🌰', 'Kim puts a seed in the mud.'], ['🌧️', 'Then the rain comes.'], ['☀️', 'The sun is hot.'], ['🌻', 'At last, a big flower!']],
      [['What comes first?', 1, '🌰 seed', '🌻 flower', '🌧️ rain'], ['What comes after the seed?', 2, '🌧️ rain', '🌻 flower', '🌰 seed'], ['What comes last?', 4, '🌻 flower', '🌰 seed', '☀️ sun']]],
    ['Off to school', [['👧⏰', 'Meg gets up.'], ['👧👟', 'She puts on her shoes.'], ['👧🚌', 'She gets on the bus.'], ['👧🏫', 'Now she is at school.']],
      [['What does Meg do first?', 1, '⏰ get up', '🚌 get on', '👟 shoes'], ['What does Meg put on?', 2, '👟 shoes', '🎩 hat', '🧥 coat'], ['Where is Meg at the end?', 4, '🏫 school', '🚌 bus', '🏪 shop']]],
  ]],
  ['Longer stories', [
    ['The wind', [['💨', 'The wind is strong.'], ['👦🧢', 'Ben has a red cap.'], ['🧢💨', 'The wind takes the cap!'], ['🧢🌳', 'It lands in a tree.'], ['🐦🧢', 'A bird gives it back.']],
      [['What does the wind take?', 3, '🧢 cap', '🌳 tree', '⚽ ball'], ['Where does the cap land?', 4, '🌳 tree', '🏠 home', '🚌 bus'], ['Who gives it back?', 5, '🐦 bird', '👦 Ben', '🐕 dog']]],
    ['The kind duck', [['🐛💦', 'A bug is in the pond.'], ['🐛😱', 'The bug can not swim.'], ['🦆👀', 'A duck sees the bug.'], ['🦆🐛', 'The duck helps it get out.'], ['🦆❤️🐛', 'Now they are friends.']],
      [['Where is the bug?', 1, '💦 pond', '🌳 tree', '🛏️ bed'], ['Can the bug swim?', 2, 'No', 'Yes'], ['Who helps the bug?', 4, '🦆 duck', '🐸 frog', '🐟 fish']]],
    ['In the woods', [['🌳🌳', 'We go to the woods.'], ['👨⛺', 'Dad puts up the tent.'], ['👩🔥', 'Mum makes a fire.'], ['⭐⭐⭐', 'We see lots of stars.'], ['😴', 'Then we go to sleep.']],
      [['Who makes a fire?', 3, '👩 Mum', '👨 Dad', '🐻 bear'], ['What do we see?', 4, '⭐ stars', '🐸 frogs', '🚌 a bus'], ['What do we do last?', 5, '😴 sleep', '🏊 swim', '🏃 run']]],
    ['The sock', [['👧🧦', 'Meg has one red sock.'], ['🧦❓', 'Where is the other one?'], ['🛏️', 'It is not in the bed.'], ['👜', 'It is not in the bag.'], ['🐕🧦', 'Oh no! The dog has it.']],
      [['What is lost?', 2, '🧦 sock', '👜 bag', '🎩 hat'], ['What colour is it?', 1, '🔴 red', '🔵 blue', '🟢 green'], ['Who has it?', 5, '🐕 dog', '👧 Meg', '🐈 cat']]],
  ]],
  ['Why?', [
    ['Mud!', [['👦🌧️', 'Tom is out in the rain.'], ['👦💦', 'He jumps in the mud.'], ['🧦💦', 'His socks get wet.'], ['👩🧦', 'Mum gets him dry socks.']],
      [['What does Tom jump in?', 2, 'the mud', 'the bed', 'the bath'], ['Why are his socks wet?', 2, 'He jumps in the mud.', 'He is in bed.', 'He has a drink.'], ['Who gets him dry socks?', 4, '👩 Mum', '👨 Dad', '🐕 dog']]],
    ['Shh!', [['👶😴', 'The baby is asleep.'], ['👨🤫', 'Dad says, "Shh!"'], ['👧👦🌳', 'We go out to play.'], ['👶😀', 'Then the baby gets up.']],
      [['Who is asleep?', 1, '👶 baby', '👨 Dad', '🐈 cat'], ['Why does Dad say "Shh"?', 1, 'The baby is asleep.', 'The bus is big.', 'It is hot.'], ['Where do we play?', 3, 'out', 'in bed', 'in the van']]],
    ['Ice cream', [['☀️', 'It is a hot day.'], ['👧🍦', 'Kit has an ice cream.'], ['🍦💦', 'It drips and drips!'], ['👧😋', 'Kit eats it up fast.']],
      [['What does Kit have?', 2, '🍦 ice cream', '🍰 cake', '🥚 egg'], ['Why does it drip?', 1, 'It is a hot day.', 'It is in a box.', 'Kit is sad.'], ['How does Kit eat it?', 4, 'fast', 'in bed', 'not at all']]],
    ['The sad fox', [['🦊😢', 'The fox is sad.'], ['🦊🍽️', 'She has no lunch.'], ['🐔🍞', 'The hen gives her bread.'], ['🦊😀', 'The fox says, "Thank you!"']],
      [['Why is the fox sad?', 2, 'She has no lunch.', 'She has no hat.', 'She is wet.'], ['Who helps the fox?', 3, '🐔 hen', '🐈 cat', '🦆 duck'], ['What does the hen give her?', 3, '🍞 bread', '🥚 egg', '🐟 fish']]],
  ]],
  ['What happens next?', [
    ['Look up!', [['👧🏠', 'Meg wants to go out.'], ['☁️', 'The sky is dark.'], ['🌧️', 'Drip, drop! Here comes the rain.']],
      [['What does Meg want to do?', 1, 'go out', 'go to bed', 'eat'], ['What comes down?', 3, '🌧️ rain', '🍎 apples', '⚽ a ball'], ['What will Meg take?', '?', '☂️ umbrella', '🍦 ice cream', '🛏️ bed']]],
    ['The tall tower', [['👦🧱', 'Ben makes a tall tower.'], ['🧱😮', 'It is as tall as Dad!'], ['🐈🧱', 'The cat jumps on top.']],
      [['What does Ben make?', 1, 'a tower', 'a cake', 'a bed'], ['Who jumps on top?', 3, '🐈 cat', '👨 Dad', '👦 Ben'], ['What will happen next?', '?', 'The tower will fall.', 'The tower will sing.', 'The cat will read.']]],
    ['Sleepy Sam', [['👦🛏️', 'Sam is in bed.'], ['👩📖', 'Mum reads him a book.'], ['👦🥱', 'Sam rubs his eyes.']],
      [['Where is Sam?', 1, '🛏️ bed', '🛁 bath', '🚗 car'], ['What does Mum do?', 2, '📖 read', '🏊 swim', '🍳 cook'], ['What will Sam do next?', '?', '😴 sleep', '🏃 run', '⚽ play']]],
    ['The red box', [['👧🎂', 'It is my birthday!'], ['🎁', 'I see a big red box.'], ['👩🎁', 'Mum says, "It is for you!"']],
      [['What colour is the box?', 2, '🔴 red', '🔵 blue', '🟢 green'], ['Who is the box for?', 3, 'me', 'Mum', 'the cat'], ['What will I do next?', '?', 'Open the box.', 'Go to sleep.', 'Sit on the cake.']]],
  ]],
];

const answer = t => { const m = t.match(/^([^A-Za-z]+) (.+)$/); return m ? { pic: m[1], text: m[2] } : { text: t }; };
const PER_ROUND = 2;

// Each round takes two stories he has not just read, so playing again brings new ones
function level([label, stories]) {
  let left = [];
  return {
    label, stories, size: PER_ROUND * 3,
    steps: () => Array.from({ length: PER_ROUND }, () => {
      if (!left.length) left = shuffle(stories);
      const [title, lines, questions] = left.pop(), text = lines.map(l => l[1]);
      return [
        ...lines.map(([pic, line], i) => ({ page: line, pic, title, at: i + 1, of: lines.length })),
        ...questions.map(([question, line, ...choices]) => {
          const all = choices.map(answer);
          return { story: text, from: line === '?' ? text.length : line, question, hint: question, right: all[0].text, guess: line === '?', tell: line === '?' ? all[0].text : text[line - 1],
            choices: all.length === 2 ? ['Yes', 'No'] : shuffle(all.map(a => a.text)), pics: Object.fromEntries(all.map(a => [a.text, a.pic])) };
        }),
      ];
    }).flat(),
  };
}
export const STORIES = Object.fromEntries(LEVELS.map((l, i) => [i + 1, level(l)]));
