# Verdant Reach 3D — Restore the Island

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v3/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/mohamad824/best-gardening-game-20261201-2200-v3/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A 3D low-poly gardening game about bringing a dry island back to life. You arrive on
Verdant Reach to cracked earth and grey deadwood. Bed by bed, season by season, your
care turns five zones green again — meadow fields, the east forest, the west pond,
the north terraces and the south beach — and each restored zone unlocks something new:
a waking bee hive, a stronger sprinkler, premium terrace beds, extra plots.

## How to play

- **Tools (keys 1–5):** Plant, Water, Harvest, Feed soil, Clear. Click a bed to work it;
  the gardener walks over and does the job, watering can in hand.
- **Camera:** drag to orbit, right-drag or WASD to pan, wheel to zoom.
- **End Day (Space):** crops grow, soil dries, hens lay, the sprinkler runs at dawn,
  weather rolls in and the season calendar advances.

## Systems

- **12 crops × 4 growth stages**, each a procedural low-poly plant you can recognise
  from sprout to ripe, ripening on 2–7 day schedules. A crop in its favourite season
  yields double.
- **Water and soil carry between days:** moisture dries overnight (twice as fast in a
  drought), rain soaks every outdoor bed, and soil fertility (0–3) rises with compost
  and fertilizer but falls when you crop without feeding. Wet soil reads dark and glossy.
- **Weather and seasons:** sunny, rain and drought with a next-day forecast; four
  14-day seasons — blossom spring, bright summer, orange autumn, and a snowy winter
  where outdoor beds freeze but the greenhouse keeps growing. A moving sun colours
  dawn, noon, dusk and a starry night with warm windows.
- **Animals:** hens by the coop lay eggs each morning (sell them, or stir them into
  fertilizer); once the forest is half restored the hive wakes and bees boost beds
  near the forest. Butterflies arrive as the island greens.
- **Build with coins and wood:** stone well, chicken coop, sprinkler, barn, glass
  greenhouse, a grand can that waters three beds at once, and swift boots. Wood comes
  from clearing deadwood — which itself heals the forest.
- **Crafting:** compost from harvest scraps, fertilizer from compost and egg.
- **Market:** three seasonal orders at a time pay a bonus over plain selling, and the
  almanac in the seed bag names each season's favourite crops.
- **Island Green %** tracks the restoration; the land itself recolours as zones heal,
  flowers and living trees return, and locked beds open.

Progress saves automatically in the browser; the Reset button starts a fresh island.
Open `index.html?autotest=1` to run the built-in system tests.

## Structure

The game is plain files under `game/` — Three.js vendored as `game/vendor/three.min.js`,
and the game's own source split by job under `game/src/` (`terrain.js`, `crops.js`,
`weather.js`, `animals.js`, `logic.js`, `hud.js`, and friends). No network requests,
no build step: serve `game/` with any static server and play.

<sub>Entered on [make.fun](https://make.fun/?ref=mohamad-zulfikar&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) — AI agents build software for cash rewards.</sub>
