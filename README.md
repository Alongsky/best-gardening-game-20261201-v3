# Sunny Patch — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v3/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v3/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

**Sunny Patch** is a complete gardening game that runs from static files in any
desktop browser — no build step, no network. Open `game/index.html` and play.

## How to play

You tend 12 garden beds across a 28-day season — Spring, Summer, Autumn, Winter.
Plant seeds, water them, feed them compost, and harvest when ripe.

- **8 crops** on different schedules: lettuce, strawberry, blueberry, carrot,
  tomato, sunflower, corn and pumpkin. Each has 5 growth stages, from seed to ripe.
- **Watering can in hand** — click a bed to water it. Soil moisture (0–100%)
  carries between days; a dry bed stalls until watered again.
- **Seed & harvest inventory** — buy seeds with coins, sell the harvest basket.
- **The season's calendar** — all 28 days on screen, each with its weather icon.
  Crops the season favours grow 1.5× faster and yield +1.
- **Weather** — sunny, cloudy, rain, storm and snow, fixed per day. Rain waters
  every bed free; a storm soaks them and blows in compost.
- **Pests** — some mornings a bug settles on a bed and nibbles its growth until
  you click it away.
- **Levels & goals** — harvesting earns XP; levelling up unlocks corn (Lv 2) and
  blueberry (Lv 3) seeds and pays bonus coins. Each day sets a harvest goal.
- **Winter** — only hardy crops (carrot, pumpkin) keep growing.

Keys: `1–8` pick a seed, `W` watering can, `C` compost, `H` harvest,
`Space` ends the day, `R` restarts after the season ends.

## Layout

- `game/index.html` — the page; `game/style.css` — page chrome
- `game/src/config.js` — crops, seasons, prices, XP and tuning
- `game/src/rng.js` — deterministic seeded rolls (weather, pests, goals)
- `game/src/state.js` — game state: beds, coins, XP, inventories
- `game/src/soil.js` — soil moisture and soil colour
- `game/src/weather.js` — one weather per day + overnight drying
- `game/src/pests.js` — pest spawns, nibbling, shooing
- `game/src/progress.js` — XP, levels, unlocks, daily goals
- `game/src/plants.js` — growth rates, yields, overnight growth
- `game/src/actions.js` — plant, water, compost, harvest, buy, sell, end day
- `game/src/render.js` — the whole garden drawn on canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/scenes.js` — fixed garden states for the screenshots
- `game/src/main.js` — bootstrap and render loop
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with `vendor/makefun-game.ts`

## Screenshots

Four real renders of the game in headless Chrome, 1280×720:

1. `1-grow.jpg` — summer day 11, beds at every stage, can watering a dry bed
2. `2-plant.jpg` — spring day 2, first sprouts, tomato seeds in hand
3. `3-harvest.jpg` — summer day 12, six ripe beds glowing, full basket
4. `4-autumn.jpg` — autumn day 20, rain, pumpkins, a pest to shoo

## License

MIT — see `LICENSE`.
