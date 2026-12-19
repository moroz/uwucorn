# uwucorn

A zero-dependency, framework-agnostic unicorn cursor companion with four gaits, an optional rainbow trail, sparkly glitter physics and a kickable dust pile along the bottom of the viewport.

Extracted from [moroz.dev](https://moroz.dev).

## Features

- **Four gaits**: The unicorn walks, trots, canters, or gallops depending on how far it is from its target. The animated legs and glitter kicks share the same footfall timing.
- **Rainbow trail**: A tapered ribbon follows the tail and fades when the unicorn stops. It works independently of glitter.
- **Glitter particle physics**: Sparkles fall under gravity, bounce, slide down slopes, settle into a height-mapped pile, and kick back up like road dust when hooves pass through.
- **Shadow DOM isolation**: Host page CSS resets (like Tailwind preflight) cannot break the unicorn artwork or keyframes.
- **Optional toggle UI & icon**: Includes the unicorn toggle button with European prohibition-sign disabled state and `sessionStorage` persistence.
- **Framework-agnostic**: Imperative TypeScript API, Web Components (`<uwucorn-trail>`, `<uwucorn-toggle>`), and a drop-in `<script>` bundle.
- **Accessible & touch-friendly**: Works with mouse, pen, and touch (taps and drags, offset above your fingertip without blocking scroll), respects `prefers-reduced-motion` out of the box, and is safe to import during SSR.

## Install

```bash
pnpm add uwucorn
# or
npm install uwucorn
```

Or install directly from GitHub:

```bash
pnpm add github:moroz/uwucorn
```

## Usage

### 1. Imperative API (any framework or vanilla JS)

```ts
import { mountUnicornTrail } from "uwucorn";

const trail = mountUnicornTrail({
  scale: 1,
  zIndex: 30,
  storageKey: "uwucorn",
});

// Control programmatically
trail.toggle();
trail.clearPile();

// Clean up on unmount (e.g. React useEffect / Svelte $effect)
trail.destroy();
```

### Gaits and colors

By default, `gait: "auto"` measures the distance to the follow target (including the vertical cursor offset). The unicorn starts at a walk and shifts to trot at 36 px, canter at 90 px, and gallop at 170 px. It slows down at 135, 70, and 26 px to avoid switching back and forth near a boundary.

Set a fixed gait to keep the same pace at any distance.

```ts
import { mountUnicornTrail } from "uwucorn";
import { TRANSGENDER } from "uwucorn/palettes";

const trail = mountUnicornTrail({
  gait: "trot",
  rainbow: true,
  palette: TRANSGENDER,
});
```

Import any preset constant directly from `uwucorn/palettes`:

```ts
import { mountUnicornTrail } from "uwucorn";
import { PROGRESS_PRIDE } from "uwucorn/palettes";

mountUnicornTrail({ palette: PROGRESS_PRIDE });
```

The [palette catalog](src/palettes.ts) exports each preset as its own tree-shakeable `SCREAMING_SNAKE_CASE` constant—including `CONFETTI`, `GOLD_AND_AMBER`, `CYBER_NEON`, `PRIDE`, `ORIGINAL_PRIDE`, `PHILADELPHIA_PRIDE`, `PROGRESS_PRIDE`, `INTERSEX_INCLUSIVE_PROGRESS`, and individual community flags. See [Pride Palette](https://github.com/TRezendes/pride_palette) for color references.

You can also pass your own array such as `["#ffafcc", "#a2d2ff", "#ffffff"]`. Each entry is equally likely, so repeating a color gives it more weight. The palette controls glitter only. For a rainbow alone, set `rainbow: true` and `glitter: false`.

The default stride takes 1.15 seconds for walk, 0.76 for trot, 0.66 for canter, and 0.54 for gallop. The existing `gallopDuration` option overrides the stride duration for any gait.

### 2. Built-in toggle button

```ts
import { createUnicornToggle } from "uwucorn";

const toggle = createUnicornToggle({
  target: document.querySelector("#nav-actions")!,
});

// Later, on unmount:
toggle.destroy();
```

You can also bind `createUnicornToggle` to an existing `controller` returned by `mountUnicornTrail()`, or grab just the SVG icon with `createUnicornIcon({ enabled, size })` / `renderUnicornIconMarkup({ enabled, size })`.

### 3. Web Components

```ts
import "uwucorn/element";
```

```html
<!-- Self-contained navbar toggle button + unicorn trail -->
<uwucorn-toggle scale="1" z-index="30"></uwucorn-toggle>

<!-- Or headless trail only -->
<uwucorn-trail gait="canter" rainbow scale="1.2" palette="#ff4fd8,#ffd43b,#38d9f5"></uwucorn-trail>

<!-- Or link a toggle button to a specific trail element -->
<uwucorn-trail id="hero-unicorn" storage-key="uwucorn"></uwucorn-trail>
<uwucorn-toggle for="hero-unicorn"></uwucorn-toggle>
```

To use a preset with a Web Component, set its palette before adding it to the page.

```ts
import "uwucorn/element";
import { CYBER_NEON } from "uwucorn/palettes";

const trail = document.createElement("uwucorn-trail");
trail.setAttribute("palette", CYBER_NEON.join(","));
document.body.append(trail);
```

### 4. Drop-in `<script>` tag

Load `dist/uwucorn.global.js` (e.g. from jsDelivr or self-hosted) and add `data-auto-mount`:

```html
<script
  src="https://cdn.jsdelivr.net/npm/uwucorn/dist/uwucorn.global.js"
  data-auto-mount
  data-scale="1"
  data-gait="walk"
  data-rainbow
  data-palette="#ffafcc,#a2d2ff,#ffffff"
></script>
```

The global bundle also registers `<uwucorn-trail>` / `<uwucorn-toggle>` and exposes `window.Uwucorn`.

## Embedding the playground

The optional `uwucorn/demo` entry point includes a live trail, controls, palette editor and scoped styles. It works with plain HTML or inside a framework mount hook.

```ts
import { mountUnicornDemo } from "uwucorn/demo";

const demo = mountUnicornDemo(document.querySelector<HTMLElement>("#demo")!, {
  storageKey: "uwucorn-demo",
  onChange(settings, active) {
    // Use these trail options to generate a matching code example.
    console.log(settings, active);
  },
});

// When the page or component unmounts:
demo.destroy();
```

Pass a `messages` dictionary to localize demo labels, hints, and palette names. For example, `messages: { "Walk": "Pas", "Clear pile": "Balayer" }` changes two controls. Missing translations fall back to English. Palette search accepts both the original and localized names.

The palette picker previews each set of colors. Search by nickname or flag name, then use the arrow keys and Enter to choose a palette. Editing a swatch creates a custom copy.

The panel owns its trail and renders inside a shadow root. The optional callback runs on mount, when controls change, and when motion availability changes. `active` indicates whether the demo is enabled and available. Omit `storageKey` to avoid saving the switch state.

## Standalone palettes

Import only the color arrays you need from `uwucorn/palettes` without loading the cursor or playground:

```ts
import { BISEXUAL, CONFETTI, CYBER_NEON } from "uwucorn/palettes";
```

## Options (`UnicornTrailOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `container` | `HTMLElement` | `document.body` | Parent element where the fixed overlay host is appended. |
| `zIndex` | `number \| string` | `30` | CSS `z-index` of the overlay layer. |
| `scale` | `number` | `1` | Scale multiplier for the unicorn (`1` = `58x48px`). |
| `gait` | `UnicornGait` | `"auto"` | Follow distance automatically or select `walk`, `trot`, `canter`, or `gallop`. |
| `rainbow` | `boolean` | `false` | Draw a fading rainbow behind the unicorn. |
| `palette` | `readonly string[]` | `DEFAULT_PALETTE` | Glitter particle colors. |
| `glitter` | `boolean` | `true` | Emit glitter particles and accumulate the settled dust pile. |
| `persistPile` | `boolean` | `true` | Preserve the settled glitter pile in memory across toggles/remounts. |
| `maxActiveParticles` | `number` | `420` | Max simultaneous airborne/sliding glitter particles. |
| `maxSettledFlakes` | `number` | `16000` | Max settled flakes kept in the pile. |
| `maxPileHeight` | `number` | Full viewport | Optional maximum height of the glitter pile in px. |
| `gallopDuration` | `number` | Gait default | Override the stride duration in seconds. |
| `followOffsetY` | `number` | `34` | Vertical offset below cursor in px. |
| `idleFadeDelay` | `number` | `1.0` | Seconds before fading out when idle (`Infinity` disables fade-out). |
| `touch` | `boolean` | `true` | Follow primary touch taps and drags (offset above fingertip). |
| `respectReducedMotion` | `boolean` | `true` | Disables the trail when `prefers-reduced-motion: reduce` is active. |
| `mediaQuery` | `string \| false` | `DEFAULT_MEDIA_QUERY` | Availability media query (defaults to `prefers-reduced-motion: no-preference`). Pass e.g. `"(hover: hover) and (pointer: fine)"` for desktop-only, or `false` to disable. |
| `enabled` | `boolean` | `true` | Initial enabled state when not overridden by storage. |
| `storageKey` | `string \| false` | `false` (`"uwucorn"` in toggle) | Persist `"on"` / `"off"` in Web Storage. |
| `storage` | `Storage \| null` | `window.sessionStorage` | Storage backend for `storageKey`. |
| `onRunningChange` | `(running: boolean) => void` | — | Callback when movement starts/stops. |
| `onAvailableChange` | `(available: boolean) => void` | — | Callback when media query / motion availability changes. |
| `onEnabledChange` | `(enabled: boolean) => void` | — | Callback when enabled state changes. |

## Local Development

Node, pnpm and Hugo versions are pinned in `mise.toml`. Run `mise install` to install them. Hugo builds the separate landing site. The library demo uses the same `uwucorn/demo` module directly.

```bash
pnpm install
pnpm run build
pnpm test
pnpm run demo
```

## License

MIT
