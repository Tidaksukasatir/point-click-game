# The Keeper's Lamp

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tidaksukasatir/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tidaksukasatir/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click tale for [make.fun's best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): one cottage room at dusk, one keeper, one apprentice, and a lamp that must be lit before the ships come in.

## The story

Pip the apprentice has one job tonight: light the great lamp. The oil is in
Maro's sea chest — but Maro has lost the key. Talk to Maro, look under the
rug, unlock the chest, pour the oil, and strike the match. Maro remembers
every step, and his words change as the lamp gets closer to burning.

## How to play

- **Click** where Pip should walk. Click a glowing spot to talk, search, unlock or light.
- **Click an inventory item**, then click where it belongs: the brass key fits the sea chest, the lamp oil fits the great lamp.
- **Arrow keys / A / D** walk. **E** talks to whatever is near. **Escape** puts an item back.
- Light the lamp to win. Click anywhere to tend the lamp again.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network
requests, all art drawn in code. Sounds are synthesized with WebAudio.

## Layout

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` — the page; `game/src/` holds one job per file: `config` (tuning, palette, dialogue), `random` (seeded sky), `world` (state and the puzzle), `input` (mouse and keys), `render` (every pixel), `sound` (synthesized tones), `shots` (screenshot scenes), `main` (boot and the loop).
- `screenshots/` — real renders of the game's own code.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
