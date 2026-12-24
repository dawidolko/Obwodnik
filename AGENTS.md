# Obwodnik

Plan the wiring of a flat, switch the power on and see what happens. Built with Astro, Svelte, TypeScript, three.js. Live at https://obwodnik.dawidolko.pl/.

## Commands

- `npm ci`
- `npm run dev`: `astro dev`
- `npm run serve`: `node .tools/scripts/serve.mjs 4321`
- `npm run verify`: `npm run check:secrets && npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build && npm run test:crawl`
- `npm run build`: `astro build && node .tools/scripts/stamp-sw.mjs dist`
- `npm run typecheck`: `astro check && svelte-check --tsconfig ./tsconfig.json --threshold error`
- `npm run lint`: `eslint .`
- `npm run test`: `node --test "tests/unit/*.test.ts"`
- `npm run test:browser`: `npm run test:bench && npm run test:features && npm run test:a11y`

The steps in full, with what they need, are under Getting Started in [README.md](README.md).

<!-- standard:start -->

## Shared rules

The same in every repository of the owner. Their source is `standard/` in [dawidolko/dawidolko](https://github.com/dawidolko/dawidolko/tree/main/standard).

- Code, file names, commits and docs are in English. Visible texts live in the language files, with the same keys in every language, where the project has them.
- A source file opens with one block comment that says what it is for. No other comments unless the reason cannot be read from the code, and then as a block.
- Never invent a number, a review, a client or a source. An unknown value stays empty.
- Never commit a secret. Keys come from the environment.
- A change that a user can see updates `README.md`, `CHANGELOG.md` and the docs in the same commit.
- Interface: WCAG 2.2 AA, no sideways scroll at 320 px, reduced motion respected. Look at real pictures before calling it done (skill `ui-review`).
- Commits are short, in the imperative, and carry no trailers of tools.
- Skills for this repository: `release`, `repo-standard`, `ui-review`.

<!-- standard:end -->
