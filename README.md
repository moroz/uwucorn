# uwucorn

A zero-dependency, framework-agnostic galloping unicorn cursor companion with sparkly glitter physics and a kickable dust pile along the bottom of the viewport.

Extracted from [moroz.dev](https://moroz.dev).

## Features

- **Four-beat transverse gallop**: Articulated SVG unicorn with synchronized leg, tail, body bounce, and pitch animation.
- **Glitter particle physics**: Sparkles fall under gravity, bounce, slide down slopes, settle into a height-mapped pile, and kick back up like road dust when hooves pass through.
- **Shadow DOM isolation**: Host page CSS resets (like Tailwind preflight) cannot break the unicorn artwork or keyframes.
- **Optional toggle UI & icon**: Includes the unicorn toggle button with European prohibition-sign disabled state and `sessionStorage` persistence.
- **Framework-agnostic**: Imperative TypeScript API, Web Components (`<uwucorn-trail>`, `<uwucorn-toggle>`), and a drop-in `<script>` bundle.
- **Accessible by default**: Respects `prefers-reduced-motion` and desktop fine-pointer media queries out of the box, and is safe to import during SSR.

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
<uwucorn-trail scale="1.2" palette="#ff4fd8,#ffd43b,#38d9f5"></uwucorn-trail>

<!-- Or link a toggle button to a specific trail element -->
<uwucorn-trail id="hero-unicorn" storage-key="uwucorn"></uwucorn-trail>
<uwucorn-toggle for="hero-unicorn"></uwucorn-toggle>
```

### 4. Drop-in `<script>` tag

Load `dist/uwucorn.global.js` (e.g. from jsDelivr or self-hosted) and add `data-auto-mount`:

```html
<script
  src="https://cdn.jsdelivr.net/npm/uwucorn/dist/uwucorn.global.js"
  data-auto-mount
  data-scale="1"
></script>
```

The global bundle also registers `<uwucorn-trail>` / `<uwucorn-toggle>` and exposes `window.Uwucorn`.

## Options (`UnicornTrailOptions`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `container` | `HTMLElement` | `document.body` | Parent element where the fixed overlay host is appended. |
| `zIndex` | `number \| string` | `30` | CSS `z-index` of the overlay layer. |
| `scale` | `number` | `1` | Scale multiplier for the unicorn (`1` = `58x48px`). |
| `palette` | `readonly string[]` | `DEFAULT_PALETTE` | Glitter particle colors. |
| `glitter` | `boolean` | `true` | Emit glitter particles and accumulate the settled dust pile. |
| `persistPile` | `boolean` | `true` | Preserve the settled glitter pile in memory across toggles/remounts. |
| `maxActiveParticles` | `number` | `420` | Max simultaneous airborne/sliding glitter particles. |
| `maxSettledFlakes` | `number` | `5500` | Max settled flakes kept in the pile. |
| `gallopDuration` | `number` | `0.54` | Four-beat gallop cycle duration in seconds. |
| `followOffsetY` | `number` | `34` | Vertical offset below cursor in px. |
| `idleFadeDelay` | `number` | `1.0` | Seconds before fading out when idle (`Infinity` disables fade-out). |
| `respectReducedMotion` | `boolean` | `true` | Disables the trail when `prefers-reduced-motion: reduce` is active. |
| `mediaQuery` | `string \| false` | `DEFAULT_MEDIA_QUERY` | Availability media query (desktop fine-pointer, `>= 50rem`). Pass `false` to disable. |
| `enabled` | `boolean` | `true` | Initial enabled state when not overridden by storage. |
| `storageKey` | `string \| false` | `false` (`"uwucorn"` in toggle) | Persist `"on"` / `"off"` in Web Storage. |
| `storage` | `Storage \| null` | `window.sessionStorage` | Storage backend for `storageKey`. |
| `onRunningChange` | `(running: boolean) => void` | — | Callback when galloping starts/stops. |
| `onAvailableChange` | `(available: boolean) => void` | — | Callback when media query / motion availability changes. |
| `onEnabledChange` | `(enabled: boolean) => void` | — | Callback when enabled state changes. |

## Local Development

```bash
pnpm install
pnpm run build
pnpm test
pnpm run demo
```

## License

MIT
