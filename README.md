# 🐍 Snakes & Ladders — Multiplayer (Next.js)

A local **hotseat** Snakes & Ladders game for **2 to 8 players** on a single screen. Built with Next.js (App Router) and React — no backend required.

## Features

- 2–8 players, each with a name and color
- Classic 10×10 board (100 squares) with 9 ladders and 10 snakes
- Animated dice roll, turn rotation, and token movement
- Snake/ladder connector lines drawn over the board
- "Must land exactly on 100" win rule
- Live scoreboard with current-turn highlight
- Play again / new setup controls

## Getting started

```bash
cd snakes-and-ladders
npm install
npm run dev
```

Then open http://localhost:3000.

To build for production:

```bash
npm run build
npm start
```

## How to play

1. On the setup screen, pick the number of players (2–8) and optionally name them.
2. Click **Start Game**.
3. Each player clicks **Roll Dice** on their turn.
4. Land on a ladder 🪜 to climb up, or a snake 🐍 to slide down.
5. First player to land **exactly** on square 100 wins. Overshooting forfeits the move.

## Project structure

```
app/
  page.js        # Setup + game screen, turn/roll logic
  Board.js       # Board grid, snake/ladder lines, tokens, dice face
  game-data.js   # Board size, snakes/ladders maps, coordinate helpers
  layout.js      # Root layout
  globals.css    # Styles
```

## Customizing the board

Edit `LADDERS` and `SNAKES` in `app/game-data.js` (keys are square numbers). Player colors live in `COLORS`.
