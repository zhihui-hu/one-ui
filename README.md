One UI is a shadcn registry built with Next.js, Tailwind CSS, and TypeScript. Every component is animated with Motion, honors `prefers-reduced-motion`, and installs straight into your codebase. You own the code: no package to depend on, restyle anything.

One UI is free. For sponsorship inquiries, visit [ui.huzhihui.com/sponsors](https://ui.huzhihui.com/sponsors).

## Quick start

Install any component with the shadcn CLI:

```bash
npx shadcn@latest add https://ui.huzhihui.com/r/<component-name>.json
```

For example:

```bash
npx shadcn@latest add https://ui.huzhihui.com/r/fluid-orb.json
```

Browse every component, with live previews and props, at [ui.huzhihui.com/components](https://ui.huzhihui.com/components).

To use the short `@one-ui/<component-name>` form, add the registry to your `components.json`:

```json
{
  "registries": {
    "@one-ui": "https://ui.huzhihui.com/r/{name}.json"
  }
}
```

Then:

```bash
npx shadcn@latest mcp init --client claude
# or: --client cursor | vscode
```

Ask: `add @one-ui/fluid-orb`

Or just: `Add the fluid orb from One UI`

Not `add fluid-orb` on its own. That looks in the default shadcn registry.

Full steps: [ui.huzhihui.com/mcp](https://ui.huzhihui.com/mcp).

## Blocks and AI components

Browse [blocks](https://ui.huzhihui.com/blocks) to try a layout at desktop and mobile widths. Use **Code** to browse and copy individual files, including local registry dependencies. Use **Install** to include the full dependency tree.

```bash
npx shadcn@latest add https://ui.huzhihui.com/r/ai-agent-01.json
```

The agent console combines a task plan with an expandable tool log. The examples use local data. Connect your own service to run tasks or authorize actions. For a single control, install [Action Approval](https://ui.huzhihui.com/components/action-approval) on its own.

```bash
npx shadcn@latest add https://ui.huzhihui.com/r/action-approval.json
```

## Sounds and effects

[Sounds](https://ui.huzhihui.com/sounds) lets you audition Web Audio cues and copy the settings. [Effects](https://ui.huzhihui.com/effects) includes interactive particles, image transitions and split-flap text. Each collection installs on its own.

```bash
npx shadcn@latest add https://ui.huzhihui.com/r/sounds.json
npx shadcn@latest add https://ui.huzhihui.com/r/visual-effect.json
```

```tsx
"use client"

import { playSound } from "@/lib/sounds"
import { VisualEffect } from "@/components/ui/visual-effect"

export function Scene() {
  return (
    <VisualEffect
      effect="image-ripple"
      aria-label="Make a ripple"
      onClick={() => playSound("waveRipple", { volume: 0.6 })}
    />
  )
}
```

Select **Install only this cue** to install one preset and the shared player, for example `npx shadcn@latest add https://ui.huzhihui.com/r/sounds/glint.json`. The matching snippet imports `playGlint` from `@/lib/sound-glint`. Trigger playback from a user action.

Use `setSoundEnabled(false)` to mute interface cues. The setting is stored locally. Explicit previews on the Sounds page play without changing that preference. The switch accepts `sound={false}`, `"mechanical"`, `"glass"` and `"bubble"` alongside the default tone.

The upload queue, approval workflow and image generation examples simulate their services locally. Recording starts only after a user action and microphone permission. The voice recorder, WAV trimmer and PNG signature export keep data in the browser.

## Running locally

```bash
git clone https://github.com/zhihui-hu/one-ui.git
cd one-ui
pnpm install
make
make dev
```

Open http://127.0.0.1:27552. Before starting Next.js, `make dev` stops processes you own that are listening on this port or holding this checkout's Next.js development lock. This also handles a One UI server started on another port.

Components live in `components/ui`. Block previews and source downloads share the files in `components/blocks/examples`. To add a block, register its ID in `lib/blocks.ts`, its preview in `components/blocks/previews.ts` and its files and dependencies in `registry.json`. Rebuild the registry output with `make registry` after changing components, blocks or registry entries.

<div align="center">
  <br />
  <img src="public/logos/oneui-stack.svg" alt="" width="28" />
</div>
