# Haya's portfolio: the website + the little world

Two doors, one set of content:

- **The normal website** (`/`): Home, Work, project pages, About, Blog, Contact. Fast, readable, works everywhere.
- **The village** (`/world/`): a small painted planet you walk around. Buildings link to the real project pages,
  and the house door opens a walkable room (desk = About, bookshelf = Blog, counter = Shop, trophy shelf = Awards).
- **One content file**, `content/content.mjs`, feeds both. Add a project there once and the website page and the
  village building both update. Everything marked PLACEHOLDER needs your real words.
- The December skin (parol night) switches on by date. Preview with `?season=parol` or `?season=fiesta`.
- Village deep links: `/world/?to=campus` drops visitors next to that building.

Folders: `content/` (your words), `site/` (website look), `scripts/generate.mjs` (builds the website HTML from content),
`world/` + `src/` (the village), `src/room.js` (house interior).

---

## About the village

A portfolio you walk around: a small painted planet, a Filipino village on top of it,
and a kid with headphones you steer around the curve of the world.

Flow: **title globe -> enter -> hand-drawn loading screen -> the camera flies down behind the kid.**

## Run it on Windows

You need Node.js and (optionally) VS Code. You already have both.

1. Unzip this folder somewhere easy, for example `C:\Users\jh\Desktop\village-world`.
2. Open the folder in VS Code (File > Open Folder).
3. Open a terminal inside VS Code (Terminal > New Terminal) and run:

```
npm install
npm run dev
```

4. Open the address it prints (usually http://localhost:5173) for the website, and add `/world/` for the village.
   Add `?play` to the village address to skip the title and loading screens while you work.

If PowerShell says scripts are disabled, run this once:
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

## Controls

| Input | What it does |
|---|---|
| W / Arrow up | walk forward |
| S / Arrow down | walk backward (slower) |
| A D / Arrow left right | turn |
| Drag on screen | up = walk, left/right = turn (works on phones) |
| List button (top right) | pick a place and the kid walks there by themselves |

## Where to change things

| I want to... | Edit this file |
|---|---|
| Write projects, About, awards, email | `content/content.mjs` |
| Change the website look | `site/site.css` |
| Change the title text on the globe | `src/data/site.js` |
| Change the house interior | `src/room.js` |
| Rename places, change descriptions, add a project link | `src/data/places.js` |
| Move a building | `src/data/places.js` (x = east, z = south, 0,0 = plaza) |
| Change the loading doodle | `world/index.html` (the `<svg>` inside `#loading`) |
| Change colours, button style | `src/style.css` |
| Change the shape of buildings | `src/buildings.js` |
| Change the ink-line look | `src/post.js` |
| Change planet size | `R` in `src/sphere.js` |

To add a project: copy the `campus` entry in `src/data/places.js`, change `id`, `name`, `x`, `z`,
`desc` and `link`. Put it on an empty plot in one of the four lanes.

## Scale guide (what changed in v2)

Kid about 1.05 tall, doors 1.4, ground floor 1.6. Keep new buildings at scale 1.0 or more so doors
stay taller than the kid. Planet radius is `R = 34`. The plaza is a full basketball court (17.6 x 10.2)
with hoops, keys, three-point arcs, a centre circle, benches and a ball. Name tags were replaced by
in-world signboards (`sign` field in `src/data/places.js`). Lanes sit at x = 14 and x = 22.
The ink outlines now also draw inner corners (normal pass in `src/post.js`).

## How the sphere works (short version)

Every place is described with flat village coordinates. `src/sphere.js` bends them onto the planet.
The kid is not on a flat floor: they are a point on a sphere (`player.n`) with a facing direction
(`player.f`). Walking rotates that point around the planet, and the camera follows behind and above,
always tilted so "up" points away from the planet's centre. That is why the world feels continuous.

## Put it online (free)

```
npm run build
```

This makes a `dist` folder. Upload its contents to GitHub Pages, or drag the folder into Netlify.
Works from a subfolder because `base` is `./` in `vite.config.js`.

## What is still placeholder

- Buildings and the kid are simple shapes. Replace them with Blender models (export as .glb, load with Three.js `GLTFLoader`).
- The "painted" look is the first version: three flat tones plus depth-based ink lines.
  Messenger's hand-painted textures and brush edges still need real art.
- The house interior (about / blog / shop / awards) is not wired in yet.
- Project and contact links are empty.
- No sound yet. The enter button is where music will start, since browsers need a click first.
- Tested in desktop Chrome only. A real phone test is still needed.
