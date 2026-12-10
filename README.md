# Road to Rock

A classic rock music trivia game. Listen to song clips and name the artist — 10 rounds, 3 strikes, and you're out.

**Live demo: https://alextongme.github.io/RoadToRock/**

![Road to Rock's start screen: the title over concert footage, a name field and three difficulty levels](./images/screenshot.jpg)

## How to Play

1. Enter your name and select a difficulty level
2. Click the play button to hear a song clip (one listen only!)
3. Type the artist's name and submit
4. Get 3 wrong and it's game over — make it through all 10 to win

## Difficulty Levels

- **Easy** — Led Zeppelin, Pink Floyd, Rolling Stones, and more household names
- **Medium** — AC/DC, Jimi Hendrix, The Who, and other devoted-listener picks
- **Hard** — Cream, Golden Earring, Steppenwolf, and deep cuts for true connoisseurs

## Tech Stack

- Vanilla JavaScript (ES6+)
- HTML5 / CSS3
- HTML5 Audio API
- No frameworks or dependencies

## Running Locally

Just open `index.html` in a browser, or serve with any static file server:

```bash
npx serve .
```

## Architecture

See [REVAMP.md](./REVAMP.md) for detailed architecture decisions, design system, and technical tradeoffs.

## License

[MIT](./LICENSE) for the code. The song clips and the video footage belong to their owners and are not covered.
