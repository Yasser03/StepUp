# Sullam

Sullam (سُلّم, Arabic for "ladder") helps children climb in maths one small step at a time, with more subjects to come. It teaches addition, subtraction, multiplication, and division. Built for KS2 students with progressive difficulty, worksheets, achievements, and a dashboard.

## Features

- **Four subjects**: Addition, Subtraction, Multiplication, Division — each with 10 progressive levels
- **Practice mode**: Solve problems one at a time with instant feedback, streak tracking, and auto-advance
- **Worksheet mode**: Complete batches of 5–20 problems, timed and scored like a paper worksheet
- **Number pad**: Touch-friendly on-screen keypad (also responds to keyboard input)
- **Dashboard**: Overall stats, per-subject progress cards, 7-day activity chart, accuracy trend
- **12 achievements**: From "First Steps" to "Grand Master" — with confetti and sound effects
- **Daily streak**: Tracks consecutive days of practice
- **Mastery system**: Step-by-step progression — 90%+ accuracy on 10+ problems to advance
- **Sound effects**: Synthesised audio feedback via Web Audio API
- **Responsive**: Works on desktop, tablet, and mobile

## English

`static/js/english.js` holds four subjects of 10 levels: **Letter Sounds** (first, last and middle sounds, capitals), **First Words** (short-vowel words, building, sh/ch/th, quick words, reading and matching) and **Short Sentences** (`static/js/sentences.js`: reading a sentence and finding its picture, missing words, yes or no, putting words in order) and **Short Stories** (`static/js/stories.js`: three to five lines to read, then three questions, two stories a round). The device voice only ever says whole words, because it cannot say single letter sounds. Parents can record those on the `#record` page (`static/js/lettersounds.js`); the recordings stay in the browser's IndexedDB. English words stay in English when the app is in Arabic.

## Block Valley

`/games` has four 3D games with five levels each: **Animal Range** (sums), **Robo Rescue** (planning), **Blueprint Builder** (spatial thinking) and **Word Hop** (`static/games/js/hop.js`: first letters, spelling, rhymes, listening and building sentences). Play time is limited each day, and the limit can be changed in the Parents panel.

## Progress, without accounts

Progress is saved only in the browser. To carry on with another device, the For parents page makes a **progress link** (`static/js/progress.js`): the save is packed after the `#`, which browsers never send to a server. Opening it offers to add the progress, keeping whichever side is further ahead. Everything in a link is checked before it is used.

Lesson answers (`total`) and game answers (`games`) are counted apart: subject cards show lessons only, the dashboard shows both, and `days` feeds its charts.

The first time each kind of activity is opened, `static/js/intro.js` shows how it works. "Show me how" plays it again.

## How it teaches

Each subject moves in small, incremental steps:

| Level | Addition | Subtraction | Multiplication | Division |
|-------|----------|-------------|----------------|----------|
| 1 | +1 facts | −1 facts | ×1 facts | ÷1 facts |
| 2 | +2 facts | −2 facts | ×2 facts | ÷2 facts |
| 3 | +3 facts | −3 facts | ×3 table | ÷3 facts |
| 4 | Small sums | Small differences | ×4 table | ÷4 facts |
| 5 | Single digits | Single digits | ×5 table | ÷5 facts |
| 6 | Adding 10s | Subtracting 10s | ×6 table | ÷6 facts |
| 7 | 2d + 1d | 2d − 1d | ×7 table | ÷7 facts |
| 8 | No carrying | No borrowing | ×8 & ×9 | ÷8 & ÷9 |
| 9 | 2d + 2d | 2d − 2d | Mixed | Mixed |
| 10 | 3d + 2d | 3d − 2d | Up to 12×12 | Up to ÷12 |

## Getting Started

### Prerequisites

- Python 3.6 or later

### Installation

```bash
git clone https://github.com/Yasser03/ks2_time_table.git
cd ks2_time_table
pip install -r requirements.txt
```

### Running the App

```bash
python app.py
```

Visit `http://localhost:5000` in your browser.

## Tech Stack

- **Backend**: Flask
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Charts**: Chart.js 4.4.1 (bundled)
- **Fonts**: Fredoka, Nunito, Andika, Baloo Bhaijaan 2 (in `static/fonts`, OFL), so no page loads anything from another website
- **Storage**: localStorage (no database required)

## License

This project is licensed under the MIT License.

## Block Valley (`/games`)

Three 3D brain games in `static/games`, built with Three.js (vendored, no build step):

| Game | File | Trains |
| --- | --- | --- |
| Animal Range | `js/range.js` | Mental maths; answers also count in the Sullam dashboard |
| Robo Rescue | `js/robot.js` | Planning and debugging |
| Blueprint Builder | `js/builder.js` | Spatial thinking |

The worksheets and the games are in English by default, with a shared button for Arabic (both read the sums aloud in the chosen language). The games' Arabic lives in `static/games/js/lang.js` and the worksheets' in `static/js/arabic.js`, keyed by the English text; `blockValley.missing` in the console lists anything untranslated.

Each game has five levels listed in its `LEVELS` array, with all 5 levels ready, pitched at ages 5 to 6. A level opens as soon as it has
content (`rounds` and `ask`, `maps`, or `plans`). Parents set the daily play time from the Parents button.
