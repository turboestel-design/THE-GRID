# THE GRID — developer notes

Player-facing instructions live in [README.md](README.md): download a release, open `dist/the-grid.html`.

A first-person horror shooter that runs from a single HTML file. No image or audio assets, no build
step — every texture, sound and enemy is generated at runtime, and Three.js is vendored so it works
completely offline.

**Play:** open `index.html`, or `npm start` and open <http://localhost:3000>.

```
WASD      move            CLICK   shoot          E    interact
SHIFT     run             Q / 1-3 switch weapon  P    pause
SPACE     jump            M       mute           ESC  pause (releases mouse)
```

## The game

Four worlds, each behind the death of the one before it:

| World | Place | Who is waiting |
|---|---|---|
| 1 | The Dead Forest — a cabin, a pistol, a forest that will not end | **The Tall Man** |
| 2 | The Hollow Glow — a fungus forest under a ringed planet | **The Bloom** |
| 3 | The Ashen Waste — bone fields, a black sun, a pack | **The Cinder Hounds** |
| 4 | The Eclipse — a circular arena built to keep something in | **The Hollow King** |

Between the fighting: shards to collect, a Forge in every world to spend them at, twelve lore
fragments, and a Cloud Stairs purgatory that returns you to whichever world killed you.

Dying costs you time, not progress. Beating the King starts a new cycle with everything angrier.

## Project layout

```
dist/the-grid.html      the built, self-contained game — this is the release artefact
index.html              markup + the script load order
vendor/three.min.js     Three.js r128, vendored so the game needs no network
css/style.css           all styling, including the menus and HUD
js/
  00-core.js            renderer, scene, camera, lights, ground, trees
  10-forest.js          world 1 scenery: the cabin, its door, the E-prompt
  15-hud.js             HUD element handles
  20-heaven.js          the Cloud Stairs
  25-tall-man.js        boss: THE TALL MAN
  30-world-2-glow.js    world 2 scenery + boss: THE BLOOM
  35-gun.js             pistol view model + the shared raycaster
  36-knife.js           the V knife: blade, one-second swing, one hit at arm's length
  40-weapons.js         weapon table, switching, ammo, gunshot audio
  45-world-3-ash.js     world 3 scenery + Cinder Hounds
  50-world-4-eclipse.js world 4 arena + boss: THE HOLLOW KING
  55-pickups.js         floating weapons, ammo and health
  57-dim-shop.js        the hut: dimension-only weapons, grenades, the bomb
  60-enemies.js         husks, spitters, wisps, zombies, the horde, the Congregation
  52-zombie-dimension.js the fifth place: graveyard, the arena cover, rounds, the rift home
  53-dim-atmos.js       the dimension's weather: mist, embers, braziers, crows, the bell,
                        the ruined city on the horizon
  64-dim-mobs.js        the six things that live out there: crawler, hound, rattle,
                        screamer, bloat, brute, and the mix a round is built from
  66-gore.js            the blood/dirt particle pool
  61-shards.js          shard currency
  62-forge.js           the Forge and its upgrades
  63-lore.js            the twelve lore fragments
  64-interact.js        prompt scanning, world-entry dispatch
  65-dim-visitors.js    the guests from worlds 1–4 and heaven, one at a time
  67-almanac.js         the Almanac: portraits, stats, and the pages you have to earn
  70-combat-realms.js   shot resolution, boss bar, portals, realm switching
  75-qol.js             objective compass, regen, save/load, hit markers
  76-cheats.js          the cheat block, its $5 price, the code, and the dollars
  80-settings.js        settings schema, settings UI, applying settings
  85-input.js           keyboard, mouse, touch look, joystick
  90-audio.js           procedural audio engine (no sound files)
  95-pause.js           title screen, pause menu and its panels
  99-loop.js            movement, jump, head bob, the frame loop, boot
tools/
  harness.mjs           boots the game headless (jsdom + real Three.js)
  smoke.mjs             regression suite          -> npm test
  build.mjs             bundles back to one file  -> npm run build
  split.mjs             the one-off script that produced this layout
```

The 32 scripts are **classic scripts, not modules**: they share one global scope and run in the
order listed in `index.html`. That means files can be edited independently, but a file may only use
something declared in a file loaded *before* it. Moving a script tag earlier can break the game —
if you reorder, run `npm test`.

## Development

```
npm install
npm test                # headless regression suite (all realms, weapons, bosses, forge, lore, NG+)
npm run build           # bundles everything into dist/the-grid.html (single file)
npm start               # static server on :3000
```

`tools/smoke.mjs` boots the real game in jsdom with Three.js and stubbed WebGL, then drives every
realm and menu path — so changes can be verified without a browser.

See [ROADMAP.md](ROADMAP.md) for where this is going and why.
