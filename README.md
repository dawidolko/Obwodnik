<p align="center">
  <a href="https://obwodnik.dawidolko.pl/"><img src="docs/readme/banner.jpg" alt="Obwodnik: home electrics, from the first circuit to the consumer unit, beside a house cut open at dusk with every lamp on" width="100%"></a>
</p>

# Obwodnik

> Electrical devices to turn in 3D, and circuits you wire on the screen

Obwodnik is a learning site about home electrical installations. You put breakers, switches, sockets and lamps on a board, pull wires between their terminals, and a small simulation works out every voltage and current. If the lamp stays dark, the breaker trips or the circuit works but is dangerous, the site says what is wrong and why. Next to the bench you can plan the installation of a whole flat, measure with a virtual meter and sit a practice exam. A course of 102 short steps starts from zero and goes on to motors, solar panels and car charging, a fault finder goes from a symptom to its cause, and a question bank brings hard questions back on the right day. A safety page, a shelf of official documents and ten sheets to print are at hand, and a search covers all of it. Around it there are 72 tasks, thirteen chapters, six guides, an atlas of 40 parts with a 3D model, both symbols, named terminals and real photographs, six calculators and a glossary. It is free, has no ads, accounts or tracking, and is published in Polish and English.

[![Deploy](https://github.com/dawidolko/Obwodnik/actions/workflows/deploy.yml/badge.svg)](https://github.com/dawidolko/Obwodnik/actions/workflows/deploy.yml)
![Astro 7](https://img.shields.io/badge/Astro-7-2f3b52) ![Svelte 5](https://img.shields.io/badge/Svelte-5-2f3b52) ![TypeScript](https://img.shields.io/badge/TypeScript-5-2f3b52) ![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA_target-16A34A) ![Version](https://img.shields.io/github/v/release/dawidolko/Obwodnik?label=version&color=blue) ![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://obwodnik.dawidolko.pl/)** · [Screenshots](#screenshots) · [Safety](#safety-and-limits) · [Getting started](#getting-started)

## Features

- **A course from zero**: 17 modules in five stages, from a battery and a diode to a three-phase motor, solar panels, a car charger and the way to the certificate. Each step is one photograph, drawing, working circuit or 3D part, a few sentences and one question with every answer explained.
- **A fault finder**: seven symptoms, two or three questions, 25 causes. Each says how urgent it is, what you can do without opening anything and what an electrician will do.
- **Safety first**: what to do when somebody gets a shock or a device burns, the five steps before work, eight ISO 7010 signs, and six real photographs with something wrong in them.
- **Official documents, sorted**: 24 acts, guides, data sheets and exam papers on five shelves, each with what to look for in it, eleven standards with their status, and one data sheet of a breaker read line by line.
- **Ten cheat sheets**: circuits of a flat, colours, current-carrying capacity, results of measurements, bathroom zones, a cable trench and more. Print one or all.
- **A search over the whole site**: chapters, steps, parts, tasks, questions, terms and documents, with or without Polish letters.
- **Questions that come back**: 149 questions from the course, the photographs and the tasks, repeated after 1, 3, 7, 21 and 60 days, and your progress in a file to carry to another browser.
- **A flat to plan**: draw rooms, place sockets, switches, lamps and appliances, divide them into circuits. The site draws the consumer unit flat and in 3D, a single-line diagram, a table of circuits and a list of materials, and its remarks name the reason and the source. Then put the flat under voltage and look for a hidden fault.
- **The bench**: 40 parts, from a supply, an energy meter, B and C breakers, a motor protection switch, fuses, residual-current and surge protective devices and phase lamps to two-way and intermediate switches, a motion sensor, relay, impulse relay, stairwell timer, contactor, a motor with links for star and delta, bell with transformer and a low-voltage set. Drag them, or tap one terminal and then another.
- **A simulation, not an answer key**: nodal analysis of the whole circuit, devices that react to current, leakage and coil voltage, and a separate check for faults that work, such as a switch in the neutral or a missing earth.
- **A board to arrange**: turn a part by 90 degrees or mirror it, select several parts and move, turn or remove them in one step, and lead a wire by hand with corners of your own. The letters stay readable and the wires stay on their terminals.
- **Two drawings of one circuit**: the devices as they look and a diagram.
- **Both symbols of every part**: the installation symbol from a building plan and the circuit symbol from a diagram, drawn to PN-EN 60617 on one scale, with their numbers. They stand on the page of the part, in a table in the atlas, in the chapters and under every task.
- **Drawings that explain**: earthing systems with the earth right at the PEN split, a cable trench to scale, the way from the service connection to the consumer unit, short leads of a surge device, a socket from the front and its terminals in TN-C and TN-S. On a phone their panels stand one under another.
- **72 tasks on eleven paths**: 37 to wire, from a battery and a diode to a motor that turns both ways and a star-delta starter, 12 to solve with a tester, and others to choose, order or read. A wiring task tests what your circuit does, whatever order you wired it in, and gives hints in three steps.
- **A virtual meter**: three circuits with a hidden fault or none, twelve cases in order, and a report to print.
- **A practice room for ELE.02**: a sheet, a clock, a circuit to wire, an assessment card to fill in, and a score with reasons.
- **Your own task**: turn a circuit into a task with a goal and hints and send it as a link. Nothing is stored on a server.
- **Six guides**: one question each, with its sources; five have a circuit that opens on the bench, the sixth a calculator.
- **Wires as in Poland**: line brown, black or grey, neutral blue, protective green and yellow, in five sizes, routed at right angles.
- **Mouse, touch, keyboard, text**: the same circuit can be built and arranged with any of them, and a list of connections says the same as the drawing.
- **Keep and share**: undo, saving in the browser, a link that carries the whole circuit, SVG, PNG and print.
- **Every part in 3D**: a model to turn by hand, with the buttons or the arrow keys. Each terminal has its name and the wire that belongs in it, on the model and in a list beside it.
- **Real photographs**: 93 pictures of real devices with author and licence, and a real consumer unit on the home page with every device named.
- **A page for every part**: what it is for, how it is wired, how to check it, the usual mistake, how to recognise the real device and its symbols.
- **Reviewed by an engineer**: remarks of Łukasz Karpiński, BEng, from December 2026 are worked into the site. They are not an approval of the whole site.
- **Knowledge with sources**: every number names a source that was opened and the day it was checked.
- **Works offline** as an installable app, with a light and a dark theme.

## Screenshots

| Home, light                                           | Home, dark                                          |
| ----------------------------------------------------- | --------------------------------------------------- |
| ![Home page, light theme](docs/readme/home-light.png) | ![Home page, dark theme](docs/readme/home-dark.png) |

| The course from zero                            | The fault finder                                         |
| ----------------------------------------------- | -------------------------------------------------------- |
| ![The course by stages](docs/readme/course.png) | ![Symptoms to choose from](docs/readme/fault-finder.png) |

| Safety first                                        | Reading the original documents                        |
| --------------------------------------------------- | ----------------------------------------------------- |
| ![What to do after a shock](docs/readme/safety.png) | ![A data sheet row by row](docs/readme/documents.png) |

| The project of a flat, light                          | The project of a flat, dark                         |
| ----------------------------------------------------- | --------------------------------------------------- |
| ![A flat, light theme](docs/readme/project-light.png) | ![A flat, dark theme](docs/readme/project-dark.png) |

| Its consumer unit in 3D                             | The virtual meter                       |
| --------------------------------------------------- | --------------------------------------- |
| ![The consumer unit](docs/readme/project-board.png) | ![A measurement](docs/readme/meter.png) |

| A part in 3D, light                                       | A part in 3D, dark                                      |
| --------------------------------------------------------- | ------------------------------------------------------- |
| ![The contactor, light theme](docs/readme/part-light.png) | ![The contactor, dark theme](docs/readme/part-dark.png) |

| Symbols on the page of a part, light                                           | Symbols on the page of a part, dark                                          |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| ![Installation and circuit symbol, light theme](docs/readme/symbols-light.png) | ![Installation and circuit symbol, dark theme](docs/readme/symbols-dark.png) |

| Earthing systems                                   | A cable trench to scale                        |
| -------------------------------------------------- | ---------------------------------------------- |
| ![Four earthing systems](docs/readme/earthing.png) | ![A trench in section](docs/readme/trench.png) |

| Two-way switching, light                                  | Two-way switching, dark                                 |
| --------------------------------------------------------- | ------------------------------------------------------- |
| ![A solved task, light theme](docs/readme/task-light.png) | ![A solved task, dark theme](docs/readme/task-dark.png) |

| A small consumer unit, devices                         | The same circuit, diagram                             |
| ------------------------------------------------------ | ----------------------------------------------------- |
| ![The bench with devices](docs/readme/bench-light.png) | ![The bench with symbols](docs/readme/bench-dark.png) |

| Phone, light                                                        | Phone, dark                                                       |
| ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![A task on a phone, light theme](docs/readme/task-phone-light.png) | ![A task on a phone, dark theme](docs/readme/task-phone-dark.png) |

## Safety and limits

This is a site for learning. Work on a real installation belongs to a person with the required qualifications, with the supply switched off, locked and checked for no voltage, and the installation has to be measured before use. Nothing here encourages work on live parts.

The simulation treats every load as a resistance and every wire as five metres of copper. It leaves out reactance, starting currents, surges, tripping times in milliseconds, selectivity, the way cables are laid, the fault loop of a real installation, the types of residual-current devices, and everything mechanical. "No mistakes found" is a statement about the drawing, not an acceptance of an installation. The full list is on the page [How the simulation works](https://obwodnik.dawidolko.pl/en/about/).

The site describes rules in its own words and does not reproduce the text of any standard. Sources: Polish regulations from Dziennik Ustaw, manufacturers' catalogues, SEP and trade publications, Eurostat. The list with addresses and dates is in [`.docs/data-sources.md`](.docs/data-sources.md) and on the site.

## Technology Stack

| Area       | Choice                                                                   |
| ---------- | ------------------------------------------------------------------------ |
| Framework  | Astro 7, fully static, with Svelte 5 islands for the interactive parts   |
| Simulation | Plain TypeScript without dependencies, tested on its own                 |
| Drawings   | SVG written for this site, two views from the same data                  |
| Models     | three.js, loaded only when a model comes into view; shapes built in code |
| Tests      | Node test runner, Playwright with axe-core                               |
| Hosting    | GitHub Pages, Content-Security-Policy by meta tag                        |

Why this stack: [`.docs/architecture.md`](.docs/architecture.md).

## Design

The site reads like a textbook. The home page opens with a house cut open at dusk: its consumer unit works, every breaker lights a real part of the house and a tap on a room turns its lamp. The pictures come from our own 3D scene in `.tools/house`. Below stand a circuit with one wire missing, the syllabus of the course and three lists of what else there is. Real photographs show real devices, on white paper with black type and square corners. The one accent is the green of the protective conductor; its yellow is only a thin stripe under the header and beside the safety notice. Cable colours keep their meaning in the drawings. A live wire has a yellow halo and moving dashes, and the text list names it in words, so colour never says it alone. Headings are set in the normal width of Mona Sans, the wide cut is the logo alone, and everything else is in Onest; both are cut down to the Polish and English letters (`.tools/fonts/subset.py`) and served from the site. Every photograph names its author and licence next to it.

## Getting Started

```bash
nvm use                # Node 24
npm ci
npm run dev            # http://localhost:4321/
npm run verify         # secrets scan, types, lint, formatting, tests, build, crawl
npm run serve &        # serves dist/ on 4321
npm run test:browser   # the bench, every main feature at two sizes, axe on every page
```

## Accessibility

The target is WCAG 2.2 AA in both themes. axe-core runs on every page, on a desktop and a phone, before each deployment; it is a floor, not a certificate, and the site has not been tested by screen reader users yet. The shared accessibility panel adjusts text and contrast and does not make a site compliant.

## Project Structure

```
Obwodnik/
├── .docs/               Architecture, data sources, roadmap, TODO
├── .github/workflows/   deploy.yml
├── .tools/scripts/      Secrets scan, server, brand assets, screenshots, photographs, stills
├── docs/                Search phrases per page, banner and screenshots
├── lang/                Interface and task texts, Polish and English
├── public/              Icons, theme, service worker, shared panels, photographs, stills of models
├── src/lib/sim/         The simulation and the diagnosis
├── src/lib/three/       The 3D models and their viewer
├── src/lib/draw/        Symbols, pictures, routing, figures
├── src/lib/project/     The flat: plan, circuits, rules, papers, trial
├── src/lib/drills/      Tasks that are not wired
├── src/lib/content/     Chapters, guides, glossary, sources
├── src/components/      Bench, project, meter, exam and page parts
├── src/pages/           Routes for both languages
└── tests/               Unit, crawl, bench, feature and axe tests
```

## Support

Obwodnik is free, without ads and without tracking. You can support it through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko). Corrections from electricians are worth just as much: open an [issue](https://github.com/dawidolko/Obwodnik/issues).

## Credits

Technical review notes: Łukasz Karpiński, BEng.

## License

The code is under MIT, see [LICENSE](LICENSE). Mona Sans and Onest are licensed under the SIL Open Font License. The photographs in `public/photos/` are not covered by MIT: each keeps the licence of its author, listed with links on the page [Sources](https://obwodnik.dawidolko.pl/en/sources/#photos).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
