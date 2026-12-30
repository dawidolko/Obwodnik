# Architecture

## Why Astro with Svelte islands

Most of the site is text and drawings that never change after the build, and a few parts, the bench and the flat project above all, are small applications. Astro sends the text pages as plain HTML with almost no script. Svelte compiles the bench into a small bundle and its fine-grained updates suit a drawing where one wire changes at a time. A full application framework (Next, SvelteKit) would have sent a router and hydration to every page for no gain. There is no server, no database and no third-party request.

## The simulation (`src/lib/sim/`)

Pure TypeScript with no dependency on the page.

| File          | Job                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------- |
| `types.ts`    | A circuit (parts, wires), its state (what is on, tripped, damaged) and a result             |
| `catalog.ts`  | Every part: size, terminals, settings                                                       |
| `solver.ts`   | Nodal analysis with real sources; three right-hand sides give both parts of a phasor and DC |
| `engine.ts`   | Turns parts into resistors, solves, lets devices react, and repeats until nothing changes   |
| `nets.ts`     | Which terminals are joined by wires, connectors and closed contacts                         |
| `diagnose.ts` | Findings with a severity: faults that trip something and faults that work but are dangerous |

A wire also has a direction: `back` in the result of `engine.ts` says that the current runs against the way the wire was drawn, so the dashes move the right way. For alternating current this is the way power flows.

`simulate(circuit, state)` settles a circuit, `act(circuit, state, action)` is a hand on a lever or a button, `advance(circuit, state, seconds)` moves timers and overloads. The model's constants are in `MODEL` in `engine.ts` and are printed on the About page from the same object.

A supply that feeds a short trips the device whose rating is exceeded the most. An overload is accepted between 1.13 and 1.45 times the rating with a note, as a real breaker may hold it for a long time.

## Tasks (`src/lib/lessons.ts`)

A task has parts, an example solution and checks. A check runs the simulation through every switch position and compares what the loads do, so any wiring that behaves correctly passes. The tests prove that each stored solution passes, that the empty board does not, and that typical wrong wirings fail with the right explanation.

`src/lib/drills/` holds the tasks that are not wired: choose, order, read, find a fault, judge a measurement. Every text is a pair, Polish and English, in the type itself, so neither can be forgotten. `tasks.ts` joins both kinds on eleven paths and `stars.ts` turns the result into one to three stars.

A visitor's own task (`own-task.ts`) travels after `#z=`: the finished circuit, the goal and hints. The link leaves the wires out of the start. An answer passes when every load behaves as in the author's circuit in each position of the switches, buttons and breakers.

## The course, the fault finder and the question bank (`src/lib/content/`)

`course/` holds five stages of modules. A step has a picture (`Show`: a photograph, a figure of the chapters, a circuit of a task or a part in 3D), a text of at most 330 characters and one question. `advisor.ts` is a tree: a symptom, questions, and the id of a cause; the unit test walks every way to its end. `questions.ts` joins the questions of the course and of the tasks to choose into one list by subject, and `src/lib/repeat.ts` counts when each comes back. `storage.ts` keeps the answers and writes or opens the whole memory of the site as one file. `names.ts` turns a path kept in data into the name of the page and stops the build at one that does not exist.

`chapters.ts` cuts a chapter into sections and names the photograph of each heading and three questions for the end; `Prose.astro` lays them out and `ProseBlock.astro` draws one block.

`safety.ts`, `documents.ts` and `cheat-sheets.ts` are the data of the three pages of the same names; every row names a source, and `tests/unit/shelf.test.ts` checks it. `src/lib/search-index.ts` gathers entries from all the data files, `search-[lang].json.ts` writes them at build time as one file per language, and `src/lib/search.ts` ranks them in the browser.

## The flat project (`src/lib/project/`)

A project is plain data in centimetres (`types.ts`): rectangular rooms and points. `plan.ts` has the geometry, `circuits.ts` divides points into circuits and derives the devices of the consumer unit, `rules.ts` gives remarks, each with a reason and a source from `sources.ts`, `papers.ts` draws the plan, the single-line diagram, the board, the table and the list of materials, and `live.ts` puts the flat under voltage. `store.ts` keeps a project in the browser and in a link after `#p=` and drops the whole of it if any field is wrong. `FlatHero.svelte` on the home page runs `live.ts` on a small flat.

## The meter and the exam

`meter.ts` reads the simulated circuit through two probes and a dial, and can hide a fault. `report.ts` writes the measurement report. `exam.ts` has the exam sheets and counts the score; the wired part uses the same checks as a task.

## Drawings (`src/lib/draw/`)

`picture.ts` and `symbol.ts` return SVG markup for a part; `router.ts` finds right-angled paths on a 10 unit grid with A* and prices for bends, crossings and shared runs; `scene.ts` puts a circuit together and keeps the letters readable on a part that is turned or mirrored. The bench, the static pictures on the pages and the exported files all use the same functions. `figures.ts` and `figures-install.ts` hold the explanatory drawings of the chapters. A drawing with `panels` lays them side by side or, on a phone, one under another; no panel is wider than 440 units, which a test checks.

`standard.ts` holds the printed symbols: for each part the installation symbol of a plan and the circuit symbol of a diagram, at rest, on one scale, with their numbers in PN-EN 60617. `PartSymbols.astro` shows them. They are apart from `symbol.ts`, which has to keep to the outline and terminals of the bench.

## Models (`src/lib/three/`)

`kit.ts` has the materials and the small shapes, `models.ts` builds each of the 38 parts from them in centimetres, with an anchor at every terminal, and `viewer.ts` holds the light, the camera and the turning. No model file is loaded and no maker's name is printed. The viewer draws only when something moves. It is a chunk of its own, imported when a stage comes near the window, so a page without a model does not pay for three.js.

`src/components/model/Device3D.svelte` is the stage. It starts as a still picture and puts the names of the terminals beside the model as HTML with leader lines; the canvas and these names are hidden from screen readers, which read the list in `Endings.svelte`. The words come from `content/terminals.ts`. `npm run posters` draws the stills to `public/models/`; run it after every change to a model.

## Photographs (`public/photos/`)

`npm run photos` fetches the files listed in `content/photos.ts` from Wikimedia Commons and keeps two scaled WebP copies of each. `RealBoard.astro` puts numbered areas over one of them; the areas and the words are in `content/board.ts`.

## The bench (`src/components/bench/`)

`model.svelte.ts` holds the circuit, history, result, findings and the last sentence said aloud. `Board.svelte` handles pointers and keys: a press goes to the nearest terminal within reach, then a lever, a part, a wire or the background. `ListPanel.svelte` is the text equivalent. `Hero.svelte` on the home page is the same board with one wire missing.

With Shift, or while "Select several" is on, a press looks at whole parts only: a tap adds or takes away, a selected part drags the group and anything else draws a frame. One selected thing lives in `selected`, a group in `several`, and `chosen` gives the parts in both cases. A finger has to tap a wire before it can bend it, so that scrolling over a full board changes nothing. Everything a drag does has a button too (WCAG 2.5.7): `Steps.svelte` moves a part, a group or a corner by one step.

The connector is the one part whose terminals depend on a setting, so anything that needs the terminals of a part asks `specOf(part)`, not `CATALOG[type]`. Whatever draws or measures a part on the board asks `placed(part)` from `src/lib/pose.ts`, which gives the size and the terminals as the part lies: mirrored left to right first (`flip`), then turned clockwise by quarters (`turn`). The simulation never sees either. `edit.ts` changes several parts as one body, and four turns of a group end exactly where they began.

A wire may carry `via`, up to six corners on the grid from its first end to its second. The router then searches leg by leg, so the wire passes each corner and still goes round the parts between them. Corners go along when both ends of the wire move and stay when only one does.

A shared circuit travels in the address after `#c=` as compressed JSON. `share.ts` keeps its own fixed order of parts, so links made earlier stay valid. A turn and the corners are an extra number and an extra list at the end of a row, left out when not used, so a circuit without them packs as before; `tests/unit/links-2.3.1.json` holds links of version 2.3.1 with the circuits and wire paths they gave, and the tests compare. Reading checks every field on the way in and drops the whole link if anything is unknown, too large or malformed.

## Pages

`src/pages/[...lang]/` builds Polish at `/` and English at `/en/` with the same slugs. Interface texts are in `lang/`, chapters are typed blocks in `src/lib/content/` with inline marks for links and sources. Each part has a page at `symbols/<part>/`, built from `catalog.ts`, `content/parts.pl.ts`, `content/parts.en.ts` and `content/photos.ts`. The six guides are blocks of the same kind in `content/guides.pl.ts` and `content/guides.en.ts`; five carry a circuit that opens on the bench, the sixth a calculator. `tie.ts` puts a hard space between a number and its unit and after one-letter Polish words, so tests that compare texts have to accept both spaces. Every path goes through `at()` or `link()` in `src/lib/site.ts`, so the site works under a project path or on its own domain.

## Security and privacy

Content-Security-Policy with hashes comes from Astro: scripts and styles only from the site, no inline styles in the markup. The names on a model are placed through the style object from script, which the policy allows. Saved circuits and progress stay in `localStorage`. The service worker is written by hand (`public/sw.js`) and stamped with a version after each build.

## Address

The site is published at `https://obwodnik.dawidolko.pl/`, the custom domain of the repository's Pages; GitHub redirects the former address `dawidolko.github.io/Obwodnik/`. `SITE_URL` and `BASE_PATH` move the build to another address, and the server, the crawl and the browser tests read the same two variables.

## Tests in a browser

`tests/crawl.spec.mjs` follows every link, checks titles and descriptions and fails on a page that no other page links to. `bench.spec.mjs` builds and arranges circuits by mouse, touch and keyboard. `features.spec.mjs` goes through every main feature at 1440 and 390 pixels. `a11y.spec.mjs` runs axe on every page of the site map.
