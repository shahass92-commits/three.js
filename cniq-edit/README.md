# CNIQ edit — Remotion + three.js camera section

A [Remotion](https://www.remotion.dev) project that re-edits the 90 s CNIQ promo and adds a 3D "CNIQ Camera" section rendered with three.js (`@remotion/three`).

## Timeline (1920×1080, 24 fps, 114.6 s)

| Section | Length | Source |
| --- | --- | --- |
| 3D intro: aerial fly-in + "CNIQ" title | 4.5 s | `src/sections/Bookends.tsx` |
| Original footage 0 → 83.25 s (River transport scene cut) | 83.25 s | `src/Main.tsx` |
| CNIQ Camera: Dolly in, Orbit, Crane up, Follow cam, Dolly zoom | 23.3 s | `src/sections/CameraSection.tsx` |
| 3D end card | 5.5 s | `src/sections/Bookends.tsx` |

Sections join with crossfades. The original audio plays under the footage; an ambient pad plays under the 3D parts.

## Setup

Media is not committed. Before rendering:

1. Copy the source video to `public/cniq.mp4`.
2. Generate the ambient pad (needs `ffmpeg`): `npm run pad`

```bash
npm install
npm run pad
npm run studio   # preview and edit
npm run render   # writes out/CNIQ-edit-1080p.mp4
```

To use a local headless Chrome instead of Remotion's download, set `REMOTION_BROWSER` to its path.

## Editing

- **Cut points**: `FOOTAGE_LEN` in `src/Main.tsx` (frames at 24 fps).
- **Camera moves**: each shot in `SHOTS` (`src/sections/CameraSection.tsx`) maps `t ∈ [0, 1]` to a camera position, a look-at target and a field of view.
- **3D world**: `src/scene/World.tsx` (city, road, charging hub) and `src/scene/Car.tsx`.
- **Titles and HUD**: `src/ui/Overlays.tsx`, `src/sections/Bookends.tsx`.
