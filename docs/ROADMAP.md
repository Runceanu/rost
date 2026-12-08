# Roadmap

What I'm doing next with Rost, in order. Each item says what "done" looks like, so I can tick it off instead of arguing with myself about it.

Where the apps stood on 2026-10-26 (`npm run audit` on both):

| | Raw hex | Undefined vars | Token names the kit doesn't have |
|---|---|---|---|
| The accounting app | 0 | 0 | 0 |
| The portfolio site | 0 | 0 | 0 |

On 2026-10-22 the portfolio site still had 99 raw hex values, 2 undefined vars and 78 unknown token names. On 2026-10-26 it got to zero on all three, and since then its CI runs the strict audit on every push, the way the accounting app's does.

Since 2026-12-07 these numbers live in [Adoption](ADOPTION.md), with more than the audit: how many components each app copied and uses, how many copies are behind Rost, and its deviations. The first measurement found the portfolio site's audit failing again, since 2026-12-02: a pitch deck under `public/` brought its own tokens. Its CI skips that folder now (`--skip`), and it's back at zero.

## Done: the freeze

On 2026-10-20 the contracts became the source. The import was finished: 22 contracts and 192 screenshots from Figma (every variant, the 17 icons and the 24 illustrations). `bin/freeze.mjs` turned all 122 suggestions into tokens (every one of them a token that already existed) and stamped each contract with the date. The Figma read skips them now, and I won't edit Figma to match. If I ever need Figma again for one component, `--unfreeze` is there, on purpose.

On 2026-10-23 I edited Figma for the first time since the freeze, through Figma's own write connector, to bring it in line with Rost:

- Projects' hovered details were stuck on #d3d9d5 although their variable says #ededed. They're rebound, and the test passes.
- Testimonials' sample quote is "This is where the testimonial goes", so the test compares it again.
- Thumbs' sample client is "Client", so `baseline/thumbs/` is public now and nothing is masked.
- The Button set (20:14) is just "button". The label-only set had already gone.
- Hero Media is a component in the portfolio file (793:2345): 1440 by 630, the 16px frame, the 24px corners, both surfaces bound to the kit's variables, and two empty slots, `media` and `content`.
- TestimonialPicture is one 56px component with an image slot (438:72). The old set of eight real people's photos is deleted, so `baseline/testimonials-pics/` is public too.

Still open from Figma:

- ~~The Menu effect's blur.~~ Read on 2026-12-07: Figma's "Menu" style is a Glass effect that bends light, with no blur at all. CSS can't draw that, so code keeps the nav's 12px blur, written down as a deviation. Decided the same day: the blur stays.
- ~~A few values have no token and no reason yet.~~ None left since 2026-12-07: each one has a token or says why in [Token coverage](TOKENS.md).

## Done: a real website

On 2026-10-20 rost.build became a proper site: a homepage, a page per component, tokens, icons, and these docs. It's built with Astro from `web/`, straight from the contracts, so it can't drift from them. Every component card on it is a Thumbs, with a glimpse of the component inside. Components that are in code show up live on their cards and pages, with a Code tab. Since 2026-11-30 the interactive ones also have a working example to try at the top of their page. The rest say "Not in code yet" on their card, and their pages show Figma's own renders until they're built. Button has none to show (its renders came back empty), and TestimonialPicture's stay private.

## Done: the first components in code

How the first twenty-one got built, all from their contracts and checked against Figma in the visual test. Everything since is in [Next: grow the kit](#next-grow-the-kit) and the [release notes](CHANGELOG.md).

- **InlineBanner**, all 8 variants, with Figma's own icons.
- **Badge**, all 8 variants. Figma gave it a small size since August: just the coloured dot. The dot in front of the label on the medium size is optional now.
- **Thumbs**, all 6 states. It's the first one with hover, pressed and focus, so the visual test now forces those through Chrome's DevTools protocol. The "Coming soon" pill on a disabled card is the Badge.
- **Divider, Tag, Chip, Button, IconButton, Toggle.** 61 variants, all matching. Chip Pressed was the last one over the line (2.62% against 2.5%). Chrome spreads a border on a fully round box over two pixels at each end, where Figma draws one, and Pressed is the state where the outline is solid. Since 2026-10-27 Chip draws its edge as an inset shadow, like Button and Toggle, and Pressed is at 0.68%.
- **Carousel, Projects, Testimonials, Menu.** 26 variants, all matching. Testimonials is a disclosure: its header is the button, so the contract says which part its focus and disabled states come from (`stateSelectors`).
- **Button** is PillButton's set with the icon made optional. Figma has the same button twice (20:14 with an icon slot, 39:38 without), so on 2026-10-23 I made them one.
- **Input**, all 14 variants. A press anywhere in the field puts the caret in it, since the empty input is 0px tall under its label. The clear button is Rost's IconButton.
- **TestimonialPicture.** The photo is a slot, in code and in Figma. The test compares the empty 56px frame, and the site shows landscapes.
- **Tabs and its TabItem**, designed in Figma on 2026-10-23 with their own `tabs/*` tokens: a label, optional icons before and after, and a green underline on the selected tab. All 11 variants match, and rost.build's Preview and Code tabs use them. They're one page on rost.build: a contract can say it's `partOf` another, and then it's shown under that one instead of on its own. The visual test now rounds every component inside another up to whole pixels, the way Figma does, so a bar of tabs is as wide as Figma's.
- **Tooltip**, from the UI Kit's own (138:276). Rost draws the bubble; the page decides where and when it shows. rost.build's nav uses it to say "You're already here" on the current page, which now wears Button's pressed look (`aria-current="page"`) instead of looking disabled.
- **ListItem**, all 10 variants, from the UI Kit's list page (346:3364). It brought Figma's `interactive/*` colours into Rost: `active` for the picked row, `inactive` for the rest. On a picked row Figma switches the status dot to the light theme, so the dot is its own part here. Since 2026-10-26 the dot can carry a status too (`badgeStatus`), in Badge's own colours. rost.build's sidebar is built from ListItems: a row gets a dot only when its component needs looking at, red when a variant fails the visual test and amber when it's not in code, its contract is a draft or its guidance isn't signed off. Hovering the dot says which. The visual test writes what failed to `baseline/results.json` for that.
- **Hero Media**, with two slots: the artwork behind and what sits on top. The artwork pins itself, as on the portfolio site. Its frame matches Figma's component exactly.
- **Navigation**, both variants, from the UI Kit's navigation page (356:949): a side nav on frosted glass, collapsed to icons or open with labels, made of ListItems and an IconButton or Button. ListItem learned an icon-only form for it, and the conformance check now names camelCase props the way the CSS does.

The effects are in code too, as tokens: Thumb, Menu, Lock frame and Floating each show on the site applied to real components. The Paper effect isn't. It's a canvas animation that lives in the portfolio site, and only its numbers are tokens.

Building them turned up four things to fix:

- **The parser took the wrong branch.** Where Figma guards a layer per state, it kept Default's values for every state. Toggle's off side said hover, pressed and disabled all look like Default. The pixels and the raw read say otherwise, so I fixed Toggle by hand. Projects and Menu had the same problem, and Carousel had lost its description line. Each one now reads its values from its own branch of the Figma read. Input had it too: read again on 2026-10-23, every variant now comes from its own branch.
- **Some Figma reads were never reads.** Carousel's Default came back as a Code Connect prompt and was saved as if it were code. Its values came from the other states' reads, which all carry Default's branch. Input's icons were never saved before their links expired. They're saved now.
- **ListItem's selected label was the wrong weight, and the parser had a bug.** On 2026-10-27 I read all 148 component variants again, node by node with `get_design_context`, and compared every value with what its contract resolves to. Where the read and the contract disagreed on a token, `get_variable_defs` on that node settled it. Two contracts were wrong. ListItem's selected label is paragraph medium, not regular. Input's label, while it sits large in an empty field, uses the paragraph weight token (also 400). ListItem, Navigation, Tabs, TabItem and Tooltip had never been read this way before. The reason the rest needed checking: `bin/parse.mjs` kept `selected=False` from the variant name as the string "False", which is truthy, so every off variant read the on branch. Toggle, Input, Testimonials, ListItem and Navigation all have a boolean axis. Their contracts had been put right by hand, but nothing caught it. The visual test didn't either: 400 against 500 at 14px stays under its line.
- **Figma's code and Figma's render disagree, twice.** Menu's description renders at 14px in four states while the code says 16px, and Projects' hovered details render #d3d9d5 while the code says #ededed. Both look like variable modes on those frames. I followed the render for Menu, where it matches a token exactly. For Projects Hover I kept #ededed, the same as Thumbs and Carousel. The frame turned out to hold a stale copy of the colour, and on 2026-10-23 I rebound it in Figma; it matches now.
- **Text sat about a pixel higher in Chrome than in Figma.** General Sans' metrics (ascent 1010, descent 240, line gap 100) get split differently. Since 2026-10-23 Rost ships its own `@font-face` (`tokens/fonts.css`) with `ascent-override: 106%` and `descent-override: 28%`, measured across every built component. The share of pixels that differ from Figma halved, and the accounting app and the portfolio site use the same three lines.

Next:

- **~~Both apps on Rost's components.~~** Done by 2026-12-03, with `npm run add`. The accounting app draws nothing of its own any more: the last two pieces, its lock icon and the rows of its payment schedule, became Icon's `lock` and ListRow. The portfolio site uses Button, Chips, Divider, Hero Media, Carousel, Projects, Testimonials, TestimonialPicture, Thumbs, Tooltip and a few more. What's left there are sections only that site has (the hero, the footer, the availability bar), and those are pages, not components. The npm package is `@runceanu/rost`, so `npx @runceanu/rost add` works once it's published.

## Now: make the contracts something I can trust

1. **~~Go through the accounting app's conformance findings.~~** Done by 2026-10-26: The accounting app's contract test passes for Badge, Button, Divider, InlineBanner and Toggle with no findings left, and what it does differently is written down as deviations. On 2026-10-26 I moved all five to `stable`. What it was, against the YAML contracts on 2026-10-19: Badge 0, InlineBanner 10, Input 15, Toggle 36, PillButton (Button now) 47. I know two of the causes:
   - **Real drift.** The primary PillButton (Button now) has no 1px top and left edge (`border-top-width: spacing/outline/small`, `border-color: actions/primary/*/outline`). Only the secondary one shipped. The contracts couldn't show it until the parser stopped dropping `border-t` and rgba borders.
   - **A limit of the check.** the accounting app draws the selected Toggle's edge on `::before`, and the check only reads the root selector. `implementations.*.parts` needs a way to point a root property at a pseudo-element.

   *Done when* every finding left is either fixed or written down as a deviation. Each component that gets to zero can go stable.
2. **~~Export every Figma variable.~~** Done on 2026-10-26. Until then I added variables by hand when a contract needed one, and three times a colour got called "no token" when Figma had one. Now I've read the variables from Figma one last time, all 661 of them with both theme modes, into `registry/figma-variables.json`. `npm run tokens` (`bin/build-tokens.mjs`) builds `tokens.css` and `tokens.json` from that read, keyed on the Figma names, so `non-interactive` keeps its hyphen. The colour primitives, the whole typography scale and the spacing primitives are in. Every token that was there kept its name and value, with one exception: `--spacing-base-8` was 8px in code and is 16px in Figma, so it's 16px now. `--effect-lock-frame` is a plain `blur(8px)` instead, which is what it was before (Figma's blur radius is twice CSS's, which is where the 8 came from). Rost's own tokens (the effects, the shadow, the hero height and two old names) are listed in the script. `npm run validate` fails when `tokens/` is out of date. The read doesn't make Figma the source again. On 2026-10-30 I read it again, after Rost's light values and the motion variables went into Figma, and the tokens came out the same. Since then `tokens.css` has the light theme too: Figma's light mode, with Rost's corrections where it failed contrast ([Two themes](TOKENS.md#two-themes)). Thumbs' panel, Badge's and InlineBanner's icons and the illustrations all follow the theme since 2026-10-31.
3. **~~One list of components.~~** Done on 2026-10-26. `registry/component-sets.json` holds each set and its variants, and `variant-nodes.json` is gone.
4. **~~Variants as layers.~~** Done on 2026-10-26. A variant list used to repeat what one axis decides: Toggle's unselected background showed up five times, once per state. Now a `when` can leave axes out. `when: { selected: false }` says it once, `when: { state: Disabled }` goes on top, and the most specific entry wins ([how it's read](CONTRACT.md#variants-as-layers)). The CSS build, the check, validation and the site all apply layers through the same function. Toggle, Button, Badge, IconButton, InlineBanner and Testimonials are written in layers now, 415 lines shorter between them, and the CSS they generate is the same as before: the same rules in the same order, only the declarations inside a rule can come out in another order. Input and ListItem would only lose a few lines each, so I left them. Two things are left. The accounting app's test loops over `yaml.variants`, so once its copies come from these files it'll also run a test for each layer, which only checks the fixed values. It should loop over `forApp`'s variants instead. And the Figma read still writes variants out in full, which matters only if I ever unfreeze a contract.
5. **~~One copy of the contracts.~~** Done on 2026-10-26. `npm run add` copies each contract's YAML into the app as it is, and the accounting app's test parses that, so there are no JSON copies left to drift. The app still has a copy, but it's the same file, and the next `add` replaces it. All 52 tests pass.
6. **Guidance for the new components.** Every contract's guidance is signed off now. ListItem, Navigation, Tabs, TabItem and Tooltip were the last, on 2026-10-26, once they covered element, name, keyboard and focus. They can go stable as soon as an app uses them. TestimonialPicture has proposed guidance since 2026-10-27, waiting for me. The deviations were decided on 2026-12-03: what every app needed went into Rost (wrapping on a narrow screen, the slide's motion), and the rest stay the apps' own, written down as decided.

## Next: grow the kit

Where it stands on 2026-11-30: 87 contracts, and every one of them is built. 82 are components in code, matching Figma variant for variant, in the registry and in the pen.dev library. The other 5 are effects, which are tokens. On top of them, three blocks. Each batch since 2026-11-16 is in the [release notes](CHANGELOG.md).

Nothing the apps have asked for is missing now. What comes next is putting the new components to work in them.

~~DropdownMenu~~, with MenuItem, ~~Combobox~~, with ComboboxOption, and ~~Command~~: done on 2026-11-17. ~~Sorting and picking rows in Table~~, with Checkbox's half-ticked state and the plus, minus, search and star icons: done on 2026-11-30. ~~SearchField, NumberField and Rating~~: done on 2026-11-30 too, and so are ~~Banner, ContextMenu and date ranges~~ in Calendar and DateField. ~~Blocks~~ (Sidebar, Login, Dashboard): done on 2026-11-30, in code and on the site. They're in Figma too, drawn from the component instances, desktop and phone. ~~The portfolio site and the accounting app on the kit's token names.~~ Done on 2026-10-26. ~~Icons as a component, Table, Switch, Textarea, Menu's current page.~~ All done, and in the apps.

## Later

Ideas from a workshop board I sat in on, shrunk down to a personal kit with two apps. I skipped the team-process ones.

| The idea | What it means here |
|---|---|
| Spec templates for every kind of issue | Done on 2026-12-06: GitHub asks which of three it is, *new component*, *deviation* or *token change*, and each form asks for what I need to act on it. The template contract and `npm run validate` do the rest |
| One place for docs, docs in markdown, a docs skill | Done on 2026-11-30: `docs/components/*.md` is markdown an agent can read, and `npx @runceanu/rost skill` puts Rost's skill in an app ([Rost for agents](AGENTS.md)) |
| Motion in the contract | Done on 2026-11-16: a contract can hold `keyframes`, transitions and what changes for someone who asks for less motion (`reducedMotion`). Skeleton, Spinner, Progress and ProgressRing use it. On 2026-12-03 Projects' and Testimonials' 16px slide moved out of the portfolio site's deviations and into their contracts |
| A better changelog | Done on 2026-12-06. The [release notes](CHANGELOG.md) are written by hand at every deploy, and under each date `bin/changes.mjs` adds what changed in the contracts, read from git: values and their tokens, props, variants, parts, motion, apps and deviations |
| Spec-driven work, PR checks | Both apps run the strict audit in CI. Since 2026-10-26 Rost has its own (`.github/workflows/check.yml`): the contracts validate, the docs and the generated CSS match them, the site builds. Since 2026-12-07 the visual test runs on every push and pull request too, on GitHub's Mac (`.github/workflows/visual.yml`): all 362 variants against Figma, about four minutes, with the side by sides kept when one fails |
| Designers working in code | The "Adding a component" steps in [CONTRACT.md](CONTRACT.md), down to one command each |
| Charts | Started on 2026-11-17: BarChart, Sparkline, ProgressRing and Legend, for the accounting app's dashboard, in the kit's grey and green. On 2026-12-06 eight series colours for a chart with more than two, checked for colour blindness, and Legend takes them ([Chart colours](TOKENS.md#chart-colours)). On 2026-12-07 LineChart, the first chart that draws several series itself, in Figma and in code. No app uses it yet |
| Device-specific work | Breakpoints done on 2026-12-07: four widths, in Figma and in code, and the audit lists the widths that aren't on them ([Breakpoints](TOKENS.md#breakpoints)). Both apps moved onto them the same day, and the audit fails on any other width unless it's marked `off-scale:` with a reason (4 on the portfolio site). Density done the same day: a compact mode for rows (TableRow, TableItem, ListItem), in Figma as a mode and in code as `data-density="compact"` ([Density](TOKENS.md#density)). Fields wait for a design, since their label sits inside the box |
| Measuring it | Done on 2026-12-07: `node bin/measure.mjs` counts, per app, the components it copied and uses, the copies behind Rost, its deviations and the audit, and keeps them by date. [Adoption](ADOPTION.md) shows them over time |
