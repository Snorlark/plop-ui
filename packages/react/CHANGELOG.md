# @plop-ui/react

## 0.17.0

### Minor Changes

- 679f3b4: Add Dialog, a native modal with an alert-dialog variant, accessible title and description, focus restoration, and an opacity-only entrance in reduced motion.

## 0.16.0

### Minor Changes

- b4cb0d8: Add a native Accordion with single and multiple disclosure modes, controlled and uncontrolled values, and a hand-drawn chevron. The panels work before JavaScript loads and respect reduced-motion preferences.

## 0.15.1

### Patch Changes

- 1aca706: `StampCard`'s header, title, count, slots and stamps are styled by its CSS Module again instead of inline styles, so apps can restyle them with a class. Only the per-card values stay inline: the column count and each stamp's seeded ink, pressure and tilt. Nothing changes visually.

## 0.15.0

### Minor Changes

- 998a0e4: Add `StampCard`, a loyalty punch card: a row of paper slots that fill with rubber stamps. Pass `total` and `filled`, and optionally your own `stamp`; each stamp gets a seeded tilt and ink, and the newest thunks on (still under reduced motion). Screen readers hear a list like "Matcha Corner, 3 of 8 stamps". A Server Component. Also exports `STAMP_INKS`.

## 0.14.0

### Minor Changes

- e6e4833: `NumberStepper` gains `onRemove`: when it's passed, the − button turns into a trash button at `min` instead of disabling, so a cart row can remove an item from its stepper. Name it with `removeLabel` (default "Remove item"). Pressing it announces `removedMessage` (default "Item removed"), even if the row unmounts. The trash button also turns tomato on hover and press. Without `onRemove`, nothing changes.

## 0.13.1

### Patch Changes

- 9ff1cf1: `NumberStepper` at `size="sm"`: the input is now 44px tall (was 40px), so every part of the control meets the 44px target at both sizes.

## 0.13.0

### Minor Changes

- 3473e8e: Add `NumberStepper`, a quantity stepper (− 2 +) for carts and counters: a native number input between two small round stickers, with ArrowUp/ArrowDown, Home/End, limits that disable − and +, and announced changes. Also adds `MinusIcon`.

## 0.12.0

### Minor Changes

- 6f92339: Add Pagination with small sticker controls, native links or buttons, current-page semantics, Previous/Next bounds, and ellipses for long page ranges. The changelog now paginates release groups with shareable page and package URLs, retaining navigation to older release anchors. Pagination also has a `compact` variant ("2 of 17" with `formatCount`), `showEnds` for First/Last controls, and a `loading` state that puts a spinner in the current page.

## 0.11.1

### Patch Changes

- 4a89075: Slider draws its full marker track in Safari and on iPhone. With the hand-drawn wobble on, WebKit squashed the track to a hairline; the wobble now sits on a wrapper around the track, so it looks the same in every browser.

## 0.11.0

### Minor Changes

- 3dae498: Select and MultiSelect take a `name` prop, so they work in a plain `<form>` and in a Next.js Server Action. The picked value is submitted through a hidden input: `formData.get(name)` for a Select (an empty string while nothing is picked), `formData.getAll(name)` for a MultiSelect. A disabled field submits nothing.

## 0.10.0

### Minor Changes

- 83e2bbe: Slider takes a `tone` for its marker fill and `ticks` for hand-drawn ruler marks under the track. Breadcrumb now letters its trail like the site nav, with hand-drawn chevrons between levels instead of slashes: a highlighter swipe on hover and focus, and a tomato underline under the current page.

## 0.9.0

### Minor Changes

- f8f3df4: Add Slider: a native range input with a wobbly marker track, a paper-edged sticker thumb, token-based press and spring feedback, optional formatted values, and controlled/uncontrolled form support. Replace the Playground's radius and numeric controls with the library slider.

## 0.8.0

### Minor Changes

- cc7c314: Add Breadcrumb with native navigation and ordered-list semantics, marker slash separators, router link adapters, and keyboard-accessible disclosure of intermediate pages in narrow containers. Use it above docs page titles.

## 0.7.1

### Patch Changes

- a693483: Bix, the error Buddy, now wears a tomato-red beanie instead of a mint one, so the character reads as "error" at a glance. Thanks to a Reddit commenter for the catch.

## 0.7.0

### Patch Changes

- Updated dependencies [1afb77c]
  - @plop-ui/tokens@0.7.0

## 0.6.0

### Minor Changes

- 99c35d1: Lighter imports, no API changes:

  - A Button's click particles load the first time a burst fires, and are preloaded while idle on stickers that use `burst`.
  - `buddyMood` characters other than Pip load only when asked for.
  - Spinner's `buddy` kind ships only Hum, and Select and SearchField no longer import the whole Spinner for their busy dots.
  - A plain Button drops from 7.7 kB to 5.6 kB gzipped; Select and MultiSelect from 10.2 kB to 7.6 kB.

  New: `AvatarSymbol` and `Avatar faceHref`, which draw a repeated face once as an SVG symbol and reuse it, for crowds of avatars.

## 0.5.1

### Patch Changes

- 3e78f61: npm keywords now include `plopui` and `plop-ui`, so the packages turn up for every spelling of the name.
- Updated dependencies [3e78f61]
  - @plop-ui/tokens@0.5.1

## 0.5.0

### Minor Changes

- f0861b1: Loading, drawn by hand:

  - `Spinner`: an ink loop, hopping dots, a stop-motion scribble, a coin-flip sticker and Hum.
  - `Progress indeterminate` and `ProgressRing`.
  - `Skeleton` and `SkeletonText`.
  - `Loader`: says when a wait is slow and offers Cancel; the card version sits on paper and has a close button.
  - `useDelayedLoading`.

  Every loop runs on the compositor. `Button loading` and `SearchField`'s busy state use the new Spinner.

## 0.4.0

### Minor Changes

- 1b87d02: Roundness: one number that makes every corner sharper or softer. Set `--plop-roundness` in CSS (default `1`, `0` is square, `2` is very round) or `<PlopProvider roundness={0.5}>` for one part of the page. The radius tokens and every component corner follow it; circles stay circles. At `1` nothing changes.

### Patch Changes

- 2ca8cff: Checkbox: the indeterminate state comes only from the native `indeterminate` property, which screen readers announce as "mixed". The extra `aria-checked="mixed"` is gone: in server-rendered HTML it contradicted the input until hydration.
- bbe0808: Ruled TextArea draws thin notebook lines in Firefox instead of thick bands.
- 56e4b48: Real-app fixes from a stress test:

  - Button, ButtonLink and IconButton keep their own size inside a stretching grid or flex parent (a `display: grid; min-height: 100vh` page made them giant). Give one a width to make it wider.
  - Buttons, the Select and Menu triggers and tabs no longer shake when the pointer rests near their edge while they lift on hover.
  - A focused Select, SearchField or TextField label stays readable in dark mode: the highlight now sits behind the whole word, with matching ink.

- Updated dependencies [1b87d02]
  - @plop-ui/tokens@0.4.0

## 0.3.6

### Patch Changes

- 8a7a50c: Checkbox: the indeterminate state comes only from the native `indeterminate` property, which screen readers announce as "mixed". The extra `aria-checked="mixed"` is gone: in server-rendered HTML it contradicted the input until hydration.

## 0.3.5

### Patch Changes

- Updated dependencies [5e42264]
  - @plop-ui/tokens@0.3.5

## 0.3.4

### Patch Changes

- 62e2c59: READMEs on npm: install, a quick start, what's inside and links, for all three packages.
- Updated dependencies [62e2c59]
  - @plop-ui/tokens@0.3.4

## 0.3.3

### Patch Changes

- b9f580f: Fix: in Firefox and Safari, clicking the face on a Switch's knob toggled it twice, so it seemed to do nothing. Clicks now go to the switch itself.

## 0.3.2

### Patch Changes

- b73543f: Fix: in Firefox and Safari, pressing a sticker no longer loses keyboard focus or cancels its squish. The iOS haptics fallback is now used only on touch devices, and it hands focus straight back. Tooltips and search results no longer close when haptics tick.
- 71c7283: StatusTimeline: when forced horizontal in a narrow box (a card on a phone), its labels get smaller so neighbouring steps never overlap.

## 0.3.1

### Patch Changes

- 3cdcdce: Select's and Menu's sheets now open right under their button, even inside a grid or flex layout that stretches them, and below a Select that shows a hint or error.

## 0.3.0

### Minor Changes

- 5e5cb89: New: `Select` (with a searchable people-picker mode), `MultiSelect` (picks stick on as washi tape) and `Menu` (icons, keycap hints, separators, a red danger item), plus `MoreIcon`, `EditIcon` and `TrashIcon`. Full keyboard support: arrows, Home, End, type-to-jump, Enter, Space and Escape.

## 0.2.1

### Patch Changes

- 8b94e11: New description, keywords and homepage (https://plopui.com): PlopUI is hand-drawn UI, imperfect on purpose. No code changes.
- Updated dependencies [8b94e11]
  - @plop-ui/tokens@0.2.1

## 0.2.0

### Minor Changes

- b856d1f: Bursts are now opt-in and come in seven styles. **Breaking:** `Button`, `ButtonLink` and `IconButton` no longer throw ink marks on every press; add `burst` to the presses worth it (`burst` alone picks confetti, or a poof on `tomato`). Name a style to celebrate (`"confetti"`, `"stars"`, `"sparkle"`, `"hearts"`) or to mark something that went wrong (`"poof"`, `"zap"`, `"drops"`, which also shake the sticker). Toasts can burst too when they land: `toast.success("Saved!", { burst: true })` throws confetti, `toast.error(…, { burst: true })` puffs dust and shakes, or name any style. The wash behind a live toast now takes its kind: red for an error, green for success. New exports: `BURST_STYLES` and `BURST_PRESETS`.

## 0.1.0

### Minor Changes

- 476aa70: New `Buddy` and `BuddyPeek`: six characters that each stand for a state (`success`, `error`, `stale`, `congrats`, `preview`, `thinking`), standalone or peeking over any component. `Toast`, `toast()` and `Callout` take `buddy` (`true` picks the character for the kind or tone, or pass a mood). `BUDDY_CAST` lists each character's name and purpose.
- 476aa70: `Button` and `ButtonLink` take `buddy="peek"`: the buddy hides behind the sticker and pops up on hover or keyboard focus. New hand-drawn icons: `CopyIcon`, `LinkIcon`, `SearchIcon`, `ArrowDownIcon`, `ArrowRightIcon`, `ExternalIcon`, `MenuIcon`, `HapticsIcon` and `SoundIcon` (the last two take `off`).
- 476aa70: `Button` and `ButtonLink` take `buddyMood`, so any character can be the buddy (e.g. Bix on a Retry button). Toasts now lift off the page with a soft ink wash rising behind them, so they read apart from what's underneath.
- 476aa70: Nested `PlopProvider`s now inherit `haptics`, `sound` and `reducedMotion` from their parent unless passed, so one haptics/sound switch at the root covers the whole page. `Tooltip` adds `side="bottom"` and opens on keyboard focus (`:focus-visible`) rather than any focus. Fixes duplicate React keys in `Avatar`.
- First public release.
- 476aa70: `SearchField` is now a full combobox: grouped results on a taped sheet (avatar, status-dot or icon leads, washi-tape meta), highlighter matches, arrow keys and Enter, Escape to clear then close, recent searches (`recentKey`), loading dots, keycap shortcuts (`shortcut="/"`), a Hum empty state, and a wobbly marker outline that boils on focus. New `CommandPalette` (⌘K / Ctrl K) built on it, and `useIsMac`.
- 476aa70: Stickers now default to a `soft` flat shadow (the crayon `stripes` are still one prop away: `shadow="stripes"`). `tomato` stickers (cancel, delete) shake their head and puff dust (`burst="poof"`) instead of throwing confetti. New `SearchField`: a paper-sticker search box with a wiggling lens, a key-press squish, an eraser and a character that peeks while it has focus and reacts to `results`.
- 476aa70: `PlopProvider` without a `surface` now keeps the surrounding one (a parent provider's, or `data-plop-surface` on the page) instead of resetting to poster, so a page-level paper/mat switch reaches every provider. New `PaperIcon` and `CuttingMatIcon`.
- 5d6954e: `Toast` gets a die-cut paper edge and flat shadow like every other sticker. What shows behind a live toast is now a choice: `PlopProvider` takes `toastBackdrop` (`"solid"`, the default, a faint gradient wash; `"dots"`, a comic halftone screen over it; or `"none"`), and `Toaster` takes it as `backdrop`. With a `buddy`, the character and the toast now tilt together, so the hands grip the edge on long messages too.
- 476aa70: New `WordSticker` (die-cut Sketchpop lettering with a paper border, offset fill and ink edge) and `Doodle` (star, heart, sparkle, burst). Stickers (`Button`, `ButtonLink`, `IconButton`) take `shadow`: `"soft"` (default), `"solid"`, `"stripes"`, `"outline"` or `"none"`, and `PlopProvider` takes `stickerShadow` to set it for everything inside.

### Patch Changes

- Updated dependencies
- Updated dependencies [8cf9e12]
  - @plop-ui/tokens@0.1.0
