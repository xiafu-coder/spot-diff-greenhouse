# spot-diff-greenhouse

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiafu-coder/spot-diff-greenhouse/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xiafu-coder/spot-diff-greenhouse/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Greenhouse Sabotage — a two-panel spot-the-difference game. A greenhouse potting
bench scene is drawn twice side by side with ten seeded differences between the
panels (color swaps, size changes, missing or extra objects, moved objects and
count changes). Click a difference in either panel to mark it with a ring; a
counter tracks how many of the ten remain, a 100-second timer pressures each
level, and a hint button (or the H key) flashes one unfound spot for an 8-second
penalty. Three levels with different seeds, confetti on a level clear, and a
final win screen.

## Run it

```sh
node serve.ts   # serves game/ at http://127.0.0.1:8081 - open it in desktop Chrome
```

The entry point is `main.ts` at the repository root: it copies `game/` and
`screenshots/` and writes `dossier.json` with the vendored kit library
(`MAKEFUN_OUTPUT_DIR=out node main.ts` for a local run).

---

<sub>Entered on [make.fun](https://make.fun/?ref=z4yjx7ej&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
