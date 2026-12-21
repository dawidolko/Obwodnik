# Contributing

Corrections and new tasks are welcome, above all from people who work with installations.

## Before you write

- **Safety first.** The site never encourages work on live parts and never says that a real installation is fine because the simulation is.
- **Facts need a source** that anyone can open. Add it to `src/lib/content/sources.ts` with the date and cite it with `[^id]`. If a number cannot be confirmed, leave it out. Do not copy text from a standard.
- **Both languages.** Every text exists in Polish and English with the same keys, blocks and ids; a test compares them.

## Code

- Each source file opens with one block comment that says what it is for. No line comments and nothing that ships comments to the browser.
- The simulation stays free of the page: no imports from components, no DOM.
- Every new part needs a picture, a symbol, words in both languages and a test of what it does in a circuit.
- Every new task needs a solution that passes its own checks and a wrong wiring that fails.
- Colour is never the only sign of anything.

## Before a pull request

```bash
npm run verify
npm run serve &
npm run test:browser
```

Commit messages are in English, in the imperative, and say why.
