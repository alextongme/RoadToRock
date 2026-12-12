# Road to Rock

[![CI](https://github.com/alextongme/RoadToRock/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/alextongme/RoadToRock/actions/workflows/ci.yml)

A classic rock music trivia game. Listen to song clips and name the artist: 10 rounds, 3 strikes, and you're out.

**Live demo: [alextong.me/road-to-rock](https://alextong.me/road-to-rock?utm_source=github&utm_medium=bio&utm_campaign=evergreen&utm_content=footer)**

![Road to Rock's start screen: the title in gold over blurred concert footage, a name field and three difficulty levels](./docs/landing.jpg)

## How to play

1. Enter your name and pick a difficulty level.
2. Press play to hear a song clip. You can pause it and replay it as often as you like until you answer.
3. Type the artist's name and submit.
4. Three wrong answers and the game is over. Get through all 10 to win.

<p>
  <img src="./docs/game.jpg" width="49%" alt="A round in progress: score 3, no strikes, a waveform showing how much of the clip is left, and a box to name the artist" />
  <img src="./docs/result.jpg" width="49%" alt="The result screen: a ticket stub reading Game Over, 3 out of 10, beside tonight's setlist with a tick or a cross for each song" />
</p>

## Difficulty levels

- **Easy:** Led Zeppelin, Pink Floyd, the Rolling Stones and more household names
- **Medium:** AC/DC, Jimi Hendrix, The Who and other devoted-listener picks
- **Hard:** Cream, Golden Earring, Steppenwolf and deep cuts for true connoisseurs

## How it works

It's a one-page app: a single `index.html` switches between the start, game and result screens, with no page loads in between. On a desktop, each screen fits the window without scrolling, because the title and the spacing scale with the window's height.

Answers are checked against a hand-written list of spellings for each artist, not a fuzzy match. Every song in [`app.js`](./app.js) carries the names a player might really type, misspellings included (`LYNARD SKYNARD`, `JIMMY HENDRIX`, `ACDC`). The input is trimmed and uppercased, accents are folded (`Ö` counts as `O`), trailing punctuation is dropped and spaces are collapsed, and a leading "The" is optional either way. A fuzzy matcher could pass a near miss that names a different band, while a list says exactly which answers count, and a missed spelling is a one-line fix.

## Run it locally

No build step and no dependencies. Clone the repository and open `index.html`, or serve the folder:

```bash
git clone https://github.com/alextongme/RoadToRock.git && cd RoadToRock
npx serve .
```

## Tests

```
node --test tests/*.test.js
```

The tests check the song list (ten songs per level, every clip file present with the exact letter case, every answer stored the way the check compares it, and the name the game shows for each band accepted as an answer) and the answer check itself. They load `app.js` unchanged in a Node sandbox and need no dependencies. CI runs them on Node 24.

## Built with

Vanilla JavaScript (ES6+), HTML5 and CSS3, with the HTML5 Audio API for the clips. No framework, no dependencies. Hosted on Vercel and played at alextong.me/road-to-rock, which frames it.

## Status

Finished and live. First built in October 2016 as a first web development project, rebuilt and restyled in 2026.

## License

[MIT](./LICENSE) for the code. The song clips and the video footage belong to their owners and are not covered.

---

Built by [Alex Tong](https://alextong.me/?utm_source=github&utm_medium=bio&utm_campaign=evergreen&utm_content=footer).
