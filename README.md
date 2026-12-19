# Savanna Skies — Ring Run

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Diamondpeter/best-flight-game-entry/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Diamondpeter/best-flight-game-entry/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

An original browser flight game built for the [make.fun best flight game bounty](https://make.fun/bounty/best-flight-game-20261219-1200).

Fly a little bush plane over golden grassland, a river bend and acacia
trees. Thread ten glowing target rings, watch your altitude, speed and
heading on the lit instruments, then bring her down on the dirt strip
past the windsock and hangar.

## Play

Open `game/index.html` in a desktop browser — no build step, no network.
Click or press a key to take off.

- **Steer:** arrow keys / WASD, or move the mouse
- **Throttle:** Shift to spool up, Space to brake
- **Camera:** C toggles chase view and cockpit view
- **Scoring:** 250 per ring, 400 for a bullseye, up to 1000 for a tidy landing

## Layout

- `game/index.html` — the page; loads the modules below, all local files
- `game/src/world.js` — savanna terrain, river, hills, runway, rings
- `game/src/aircraft.js` — the chase-view bush plane and its ground shadow
- `game/src/hud.js` — attitude, airspeed and altimeter dials, heading tape
- `game/src/main.js` — flight model, ring capture, landing, engine sound
- `main.ts` — Node 22 hand-in program; writes the dossier via `vendor/`
- `screenshots/` — real renders of the game (cover first)

MIT licensed — see `LICENSE`.
