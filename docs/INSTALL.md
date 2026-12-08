# Install

Rost's components get copied into your app. You own the copy, under [MIT-0](../LICENSE): no notice to keep, no credit owed. Nothing to import from a package, nothing to keep in step with a version number.

Rost has its own installer, `bin/rost.mjs`. It reads the registry on rost.build, where every component that's in code is a file at `https://rost.build/r/<id>.json` (the list is at [`/r/registry.json`](https://rost.build/r/registry.json)). It's on npm as `@runceanu/rost`. Run it in your app's folder:

```sh
npx @runceanu/rost add button input
npx @runceanu/rost list
```

Add as many as you like in one go. A component brings what it needs: Input brings IconButton, Tabs brings TabItem.

Run `add` with no names to bring every component the app already has up to the current version.

Blocks install the same way. A block is a whole screen made only of Rost's components: `sidebar`, `login` and `dashboard` so far ([Blocks](https://rost.build/blocks/)). `npx @runceanu/rost add dashboard` brings the Dashboard, the Sidebar block it sits in, and every component either uses. It lands in `src/rost/dashboard/`, next to them, and it's yours to change from there.

So does the Paper effect, the sheet of dots behind rost.build's home page: `npx @runceanu/rost add effect-paper` puts `paper.ts` in `src/rost/effect-paper/`. It's a script, not a component. Call `mountPaper(canvas, ...)` on a canvas behind your hero ([Paper](https://rost.build/components/effect-paper/)). The other effects are only token values, and those come with `tokens.css`.

The name has my scope because npm wouldn't take plain `rost`: too close to other packages' names. `npx github:Runceanu/rost` still works too, straight from GitHub.

## What lands where

- `src/rost/<id>/` holds the component, its CSS and its icons.
- `src/rost/tokens.css` and `src/rost/fonts.css` are the tokens, in dark and light, and General Sans. `src/rost/brands.css` holds the blue and violet brands, for an app that isn't green ([Brands](TOKENS.md#brands)). `npx @runceanu/rost brand <name> <hex>` makes one of your own.
- `src/rost/conform.ts` is the check that a copy still matches its contract. The apps run it in their tests.
- `contracts/rost/<id>.contract.yaml` is the contract, the same file as in this repo.

Import the two stylesheets once, at the root of the app:

```ts
import './rost/fonts.css'
import './rost/tokens.css'
```

The components are React (19 or later) with plain CSS. No Tailwind, no CSS-in-JS. Each one imports its own stylesheet, so your bundler has to handle a CSS import. Vite, Next and Astro all do.

## Changing a component

You can, it's your copy. But the next `add` puts Rost's version back. If the change is right for Rost, make it in the contract here and every app gets it. If it's only right for one app, write it down as a deviation in that app's contract copy, so the conformance check knows it's on purpose.

## What isn't right yet

- The files go into `src/`. An app without one gets a `src/` folder anyway. I'll add an option when an app needs it.
- A file Rost deletes from a component stays in your copy. `bin/add.mjs`, the older script for apps that sit next to this repo, replaces the whole folder and doesn't have that problem.
