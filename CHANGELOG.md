# Changelog

## Unreleased

## 3.4.0 (2027-01-02)

A motor protection switch, and residual-current devices with their types.

- Types AC, A and B on two-pole and four-pole residual-current devices, with smooth direct-current leaks (above and up to 6 mA) on sockets and heaters: type AC may not trip when any direct residual current flows, type A tolerates smooth direct current up to 6 mA without losing sensitivity to alternating leaks, type B trips on both alternating and smooth direct residual currents at 30 mA in the model, and the bench explains when a direct-current leak may keep a type AC or A device from tripping.
- Motor protection switch on the bench, in 3D and in the atlas: three poles, a setting dial with model positions from 1.1 to 18 A, instantaneous short-circuit tripping from 11 times the setting, overload tripping above the setting in the model, and tripping on phase loss.
- Development packages without known advisories: newer css-select, css-what and domutils under svgo, and minimatch under the linter. The site does not ship any of them.

## 3.3.0 (2026-12-30)

A house you can switch on.

- The home page opens with a house cut open at dusk and its consumer unit. The main switch goes up, the breakers follow, a pulse runs along the cables behind the walls and the rooms light up one after another.
- Every breaker is a switch: lights downstairs and upstairs, sockets, kitchen and bathroom each feed what they would feed at home. A tap on a room turns its own lamp, and when the circuit is off the page says why the lamp stays dark.
- It works from the keyboard and with a screen reader, and with reduced motion the lights simply are on.
- The circuit with one missing wire has a section of its own right below.
- The 3D scene is our own, with CC0 furniture and textures from Poly Haven; the scripts that render it are in `.tools/house`.

## 3.2.0 (2026-12-30)

Motors in star and delta, and wires with a length.

- A motor with six terminals: both ends of every winding are on the board, the links go in star or in delta, and the plate says 400/690 V or 230/400 V. The wrong pair burns the windings or leaves a third of the power, and the bench says which.
- Every wire has a length. The longer and thinner it is, the more voltage it takes, and above 3% the bench says so.
- Three new tasks, 72 in all: join two motors with different plates to one network, build a star-delta starter from three contactors whose interlock is put to the test, and choose the size of a 40 m cable to a garage.
- The modules about motors and wires lead to these tasks.
- The pictures under shared links show every page in its present, calmer look.
- On a phone, a button reached from the keyboard is never left half under the bar at the bottom of the bench.

## 3.1.0 (2026-12-30)

A calmer look, read like a textbook.

- The home page opens with a plain title and a circuit that works, instead of a photograph under a heavy headline: one wire is missing, and putting it in lights the lamp.
- Under it the syllabus of the whole course: five stages with a photograph each and all 17 modules by name.
- Exercises, tools and knowledge stand in three lists, each line with a few words on what waits there, instead of a wall of photographs.
- The planner of a flat has a section of its own, and the 69 tasks fill the width in three columns.
- Headings on every page are smaller and set in the normal width of Mona Sans; the wide, heavy cut is left to the logo. Numbers of chapters and steps are plain, not outlined.
- On the narrowest phones three pages no longer scroll sideways: one cheat sheet and two tasks about the right order.

## 3.0.0 (2026-12-30)

Learning from zero, in short steps.

- A course of 17 modules and 102 steps: current, the supply, cables, light, sockets, rooms, protection, the consumer unit, control, special devices, the three-phase motor, solar panels, car charging, safe work, measurements, finding faults and the way into the trade. A step is one picture, a few sentences and one question, and every answer is explained. The picture is a photograph, a drawing, a working circuit or a device to turn. The browser remembers where you stopped.
- A fault finder. Choose a symptom, answer two or three questions and see the likely cause, how urgent it is, what a resident may do and what an electrician will do. All 25 causes also stand in one list.
- A question bank with repeats. 149 questions by subject; a bad answer comes back in the same round, a good one after 1, 3, 7, 21 and 60 days.
- A safety page: a shock and a fire step by step, the five steps before work, what current does to a body, eight signs, and six photographs of real faults to judge.
- A page of documents: 24 acts, guides, data sheets and exam papers on five shelves with what to look for in each, eleven standards with their status, and one data sheet read line by line.
- Chapters in sections: the words on the left, a drawing or a photograph on the right, terms as a list of definitions, steps with large numbers, and three questions at the end. The texts stay the same.
- The menu folds below 1152 px, where its entries would run into the name.
- Ten cheat sheets to print, one at a time or all together.
- A search over chapters, steps, parts, tasks, questions, terms and documents. It forgives missing Polish letters and works offline.
- Eight new drawings: star and delta on a motor, its nameplate, a star start, the place of a thermal relay, types of residual current, a solar installation, the place of an inverter and the circuit of a car charger.
- Eleven new photographs, ten of them in the public domain or CC0.
- Progress in a file: the course, tasks, questions and circuits can be saved and opened in another browser. The site still has no accounts.
- The home page opens with the way to the course, and its wall of photographs leads to the new parts.

Arranging the bench. Saved boards and links made earlier open exactly as they were.

- A part can be turned by 90 degrees and mirrored, with a button or the R and M keys. Its wires stay on their terminals, the marks of the terminals go along and no text ends up mirrored or upside down. A rail takes the devices on it along, and a standing rail catches devices that stand.
- Several parts can be selected at once and moved, turned, mirrored or removed together, as one step of undo: Shift and a click, or Shift and a frame drawn with the mouse; "Select several" for a finger, which then taps parts or draws the frame; Shift with Enter and Ctrl+A on the keyboard.
- A wire can be led by hand. Drag it and a corner appears, up to six on one wire; on a phone tap the wire first. The panel of the wire adds, moves and removes corners and brings the automatic path back; on the keyboard W picks a wire, C adds a corner and Shift with the arrows moves it.
- Arrow buttons move the selected part, group or corner without dragging.
- Shift with an arrow can lift a device off its rail. Before, the rail pulled it back at every step.
- Delete acts on the part that was clicked last, not on the first one on the board.
- On a phone the board stays in place when a part is selected. Before, the page jumped down by the height of the panel that opened.

## 2.3.1 (2026-12-26)

New pictures for shared links.

- Every shared page has a new picture: the page itself above a band with the logo, the name and the address.

## 2.3.0 (2026-12-24)

- The home page opens with a photograph across the whole window: an electrician with a meter at a control cabinet, with the title on the dark sleeve. A phone gets its own crop. The cut-out cable is gone.
- The header stays at the top on every page. Before, it scrolled away on the home page, on the bench and in the flat project.
- The section about the reviewer is gone from the home page, with the portrait. A short note stays on the page about the site and one line in the footer.
- Sharing pictures and the README banner show the new photograph.

## 2.2.0 (2026-12-24)

- The home page opens with one large photograph: a five-core cable with its cores marked L1, L2, L3, N and PE, next to a short title and two buttons. The photograph of a switchboard with labels is gone.
- Sharing pictures and the README banner show the same cable.

## 2.1.0 (2026-12-24)

- The home page opens with a photograph of an open switchboard with its parts named, then a wall of photographs leads to every part of the site. The mounting plate with drawn wires is gone.
- A new look on every page: white paper, black type, square corners and one accent, the green of the protective conductor, with its yellow only as a thin stripe. The dark theme follows it.
- Headings are set in Mona Sans in place of Unbounded.
- Sections stand closer together. The home page is about a fifth shorter on a computer and a third shorter on a phone.
- The portrait of the reviewer is shown at the size its file allows, next to a photograph of the trade.
- Title and description of the home page name what people look for: wiring diagrams, the consumer unit and the residual-current device.
- New icons, sharing pictures and README banner in the same look.

## 2.0.0 (2026-12-24)

New ways to practise:

- Flat project: draw rooms, place sockets, switches, lamps and appliances, divide them into circuits, and get the consumer unit flat and in 3D, a single-line diagram, a table of circuits and a list of materials. Remarks come with the reason and the source. A trial puts the flat under voltage, with one hidden fault to find if you want one. A project stays in the browser, in a file or in a link.
- The home page opens with a small flat under voltage: switch the light and the heaters on until the breaker trips.
- 69 tasks on eleven paths with stars in place of eighteen: 34 to wire, 12 to solve with a tester, and others to choose, order or read. Star-delta starting is a question, not a circuit, because the motor on the bench has no six terminals.
- Measurements: a virtual meter, three circuits with a hidden fault or none, twelve cases in order, and a report to print.
- Practical part of the ELE.02 exam: sheets with a clock, a circuit to wire, an assessment card to fill in and a score with reasons.
- Your own task: turn a circuit from the bench into a task with a goal and hints, and send it as a link. Any wiring that behaves like yours passes.
- Six guides that answer one question each, from wiring a socket to choosing a cable, five with a circuit that opens on the bench and one with a calculator.
- Impulse relay on the bench with its 3D model, and a break contact on the contactor, so a motor can be turned both ways.
- Navigation in groups, at the top while you scroll. Each page can be reached from the text of another one.
- The dashes on a wire move the way the current runs; before, some ran against it.
- Numbers stay on one line with their units. New sharing pictures for the guides, the meter, the exam and the project.
- A search plan with the phrase each page answers, in `docs/seo.md`.

Technical review, December 2026. Remarks by Łukasz Karpiński, BEng, worked into the site:

- Installation and circuit symbols of every part drawn anew after PN-EN 60617, large, on one scale and with their numbers. They stand side by side on the page of the part, in a table in the atlas, in the chapters and under every task. The symbols on the bench and on the plan of a flat follow them.
- Socket: the line on the left as recommended practice, the order PEN, protective contact, bridge to N in an old TN-C installation, why the bridge is a fault in TN-S, and a socket controlled by a switch, which the site had wrongly ruled out.
- One installation connector with 2, 3, 4, 5 or 8 ways in place of two parts. Old links, saved circuits and page addresses still open.
- In the drawing of TN-C-S the earth hangs from the very point where PEN is split.
- New chapters: energy meter and pre-meter protection, surge protection, flush and surface-mounted accessories, cables in the ground, phase presence lamps. New parts on the bench, each with a 3D model: energy meter, surge protective device, phase lamps.
- Texts of all parts written anew with a new section on how to check each one; chapters, tasks, messages and glossary corrected in both languages.
- Drawings of the chapters fit a phone without scrolling sideways.
- A section about the reviewer on the page about the site and a line in the footer.

Also since 1.0.0:

- New type: Unbounded for headings and Onest for text, together about 56 kB, in place of Encode Sans.
- Behind the heroes there is a mounting plate with wires. Light runs along the live and the neutral wire, lamps light up when it passes and the plate glows round the pointer. It stands still for visitors who ask for less motion and rests when it is out of sight.
- The update notice fits a phone: the words and the close button on one row, "Refresh" over the full width below.
- Every part is a 3D model that can be turned by hand, with buttons or with the arrow keys. Its terminals carry their names and the wire that belongs in them, on the model, in a list and on the bench. Without WebGL a still picture of the model stays.
- Real photographs on the pages: 81 pictures from Wikimedia Commons, scaled and kept with the site, each with its author and licence. The home page opens with seven of them and shows a real consumer unit with every device named.
- A new look in the greys of an electrical cabinet, with yellow for what to press and a matching dark theme. The language switch, the theme and the icons of the sections are always in sight.
- Every part has its own page: where it is used, how it is wired, how to recognise the real device, the most common mistake, its symbol and the tasks that use it.
- The bench fills the window. Parts can be searched by name, an empty board offers three ready circuits, a line under the board says what to do next and holds the actions of the chosen part, and buttons are at least 44 pixels large.
- On narrow screens the support and accessibility buttons wait at the end of the page, so they cover nothing.
- The site has its own address, https://obwodnik.dawidolko.pl/. The former one redirects to it. Circuits and progress saved in the browser belong to an address, so they start empty at the new one.

## 1.0.0 (2026-12-22)

First public version.

- Bench with 35 parts, wires in the Polish colours and five sizes, tidy right-angled paths, undo, zoom, saving, sharing by link, SVG, PNG and print.
- Simulation of voltages, currents, breakers, residual-current devices, relays, timers and motors, with explanations of what is wrong.
- Two views of the same circuit: devices and a diagram.
- Eighteen guided tasks with checks, hints and saved progress.
- Eight chapters, an atlas of symbols, six calculators with their working, a glossary and a page of sources.
- Mouse, touch, keyboard and a text list; light and dark theme; installable and usable offline; Polish and English.
