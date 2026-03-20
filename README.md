# Human Space 3D Map

Interactive 3D map for the *To the Stars* human space setting, built with Three.js + Vite.

![Human Space Navigator screenshot](docs/screenshot.png)

## Features (v1)

- 3D star/system map with orbit + zoom controls
- Click-to-inspect details panel
- Search + sector/status filters
- Always-visible major labels with hover/click reveal for minor labels
- Toggleable incursion overlay
- Responsive mobile read-only layout
- Markdown-to-JSON data pipeline

## Project Structure

- `human_space_map.md`: lore source
- `human_space_projection.svg`: simplified non-authoritative top-down projection
- `scripts/build_data.mjs`: parses markdown and generates runtime JSON
- `src/data/z_offsets.json`: optional fallback z-axis offsets for legacy markdown schemas
- `src/data/systems.generated.json`: generated runtime data
- `src/main.js`: app wiring (scene, picking, UI state)
- `src/scene/layers/*`: rendering layers
- `src/ui/*`: panel, filters, search

## Commands

```bash
npm install
npm run dev
```

Build production assets:

```bash
npm run build
npm run preview
```

Regenerate data only:

```bash
npm run data:build
```

## Data Pipeline Notes

- `human_space_map.md` is the source of truth.
- `human_space_projection.svg` is only a quick-reference projection and intentionally omits `z`.
- The incursion catalog also lives in `human_space_map.md`; the generator only keeps rendering geometry and styling in code.
- If the system table includes `z (ly)`, markdown values are used directly as authoritative 3D coordinates.
- `z_offsets.json` is only used as fallback when `z` is missing for a system row.
- The generator validates required system coordinates and prevents duplicate IDs.
- Incursion paths are structured in the generator and emitted into `systems.generated.json`.

## Deployment

`vite.config.js` uses `base: "./"` so static output in `dist/` can be hosted on GitHub Pages, Netlify, or any static file server.
