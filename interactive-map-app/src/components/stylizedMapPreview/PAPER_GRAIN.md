# Map-bound paper grain

This is an original procedural surface texture, separate from the geographic
water wash. It does not change water zones, colors, island gradients or geometry.
No third-party photographs or texture resources are used.

## Reproduce the asset

From `interactive-map-app`:

```sh
python -B src/components/stylizedMapPreview/generatePaperTexture.py
```

Requires Python, NumPy and Pillow, already used by the offline water workflow.
Verified versions are recorded in `textures/paper-grain-metadata.json`.
No frontend dependency or runtime generation is needed. For byte-identical
outputs, keep the recorded tool versions and generation constants fixed.

The 512 x 512 lossless RGB WebP combines periodic Fourier-filtered fine grain,
soft medium absorption, very weak broad variation and short fibers. These
are continuous periodic fields, so the tile wraps without a hard seam. Seed
4701 makes it reproducible. Contrast is centered on neutral gray rather than
sepia. There are no stains, scratches, folds, vignettes or large clouds.

512 pixels is sufficient for the chosen material; 1024 would add memory
without a demonstrated benefit in the current views.

The previous asset used a dominant nonlinear pigment-cluster field (weight
0.52, contrast 48). Displaying its 512px image at 384px also suppressed fine
tooth through minification while leaving mottling visible. The revised material
removes that nonlinear field: weights are 0.52 tooth, 0.28 short fibers, 0.17
soft absorption and 0.03 broad variation, at contrast 32. These are mixing
weights, not percentages of the final variance. The original 512px overview
size preserved native detail; the current 128px size deliberately trades some
overview detail for finer grain during focus. Weak broad patterns and seamless
periodic generation make repeated tiles less noticeable without a larger asset.

## Fully map-bound rendering (2026-11-30)

`MapPaperLayer.jsx` renders one repeating SVG pattern and one blended rectangle
as the final child of the existing geographic camera, after labels and the LOD
crossfade. The paper therefore receives exactly the same camera transform as
water, islands, coastlines and labels. No independent paper transform, offset
accumulation, partial scaling, zoom compensation or texture LOD remains.

The unchanged 512 x 512 asset, opacity 0.35 and soft-light blend are preserved.
At mount, the initial SVG fit and letterboxing convert the configured 128 CSS-pixel
tile and container-relative origin into fixed world coordinates. This is only
initial overview calibration, not ongoing zoom compensation. At the tested
1280 x 720 viewport the world tile is approximately 160 units, with origin
(-100, 0), producing the selected 128-screen-pixel overview tile. This is 25%
of the preceding map-bound version's period, with the same anchored origin.

Once calibrated, tile size and origin never change during navigation or resize.
A zoom round trip to the same camera and viewport restores the same alignment,
independently of the route taken. A fresh mount at another viewport calibrates
its own overview; a live resize scales the existing map-bound material naturally.
A ResizeObserver updates only the rectangle's overscan coverage, including
letterboxing and the existing bounded pan range. It does not track camera
movement or modify the texture grid. Initially hidden SVGs wait for valid layout.

`paperMotion.js` is no longer required and has been removed. Its import,
controller refs, setup effect, camera-frame updates and settled-camera updates
were removed from `StylizedMapPreview.jsx`. The original hybrid version is
recoverable in the workspace-root backup `refactor-backups/map-bound-paper-20261130`,
outside the repository. It kept grain size constant by accumulating compensated
background offsets, so zoom round trips could drift in phase.

## Layering and interaction

The paper stays above water, islands, watercolor shorelines and labels, and
outside the temporary outline crossfade. It is not repeated in either crossfade
layer. It has no pointer events, role or focus target. Credit, Explore controls
and IslandFolio remain HTML siblings outside the SVG, and do not receive paper.
The existing SVG shift when Folio opens carries the paper along with the map.
No Folio file, prop, style, typography or behavior is changed.

## Controls and reproduction

- Keep `--smp-paper-grain-opacity: 0.35` and blend `soft-light` for this experiment.
- `--smp-paper-grain-size: 128px` specifies the initial overview tile size.
  Reload after changing it; this is no longer a constant size at every zoom.
- The asset, generator and texture metadata are unchanged. Reproduction steps
  and generator parameters above still apply; no asset regeneration is needed.

## Cost and visual limitations

- The same one WebP: 215,978 bytes, 512 x 512, approximately 1 MiB RGBA decoded.
- Five SVG elements (group, defs, pattern, image, rectangle) replace one HTML div:
  four net additional DOM elements, no additional geographic paths or images.
- One blended surface remains. SVG pattern caches and browser compositing may
  allocate additional backing memory; peak GPU memory has not been measured.
- No paper work in the camera frame callback, background-position writes,
  transition listeners, paper RAF sampler or per-frame React state remains.
- The only paper layout work is initial calibration and SVG resize coverage.
  This reduces paper-specific JavaScript work; it is not a measured FPS claim.
- Grain enlarges fully with zoom. It looks coarser at moderate zoom and becomes
  a broad, nearly uniform local tint in small-island and extreme-zoom views.
  At zoom 2048 the selected 128-screen-pixel repeat spans 262,144 screen pixels.
  Fine paper detail is intentionally not retained with compensation or LOD.
- Pixel sampling may differ very slightly between the old CSS background and
  SVG image, despite matching tile size, origin, asset and blend. Browser image
  sampling and screenshot compression also affect comparisons.
- Existing labels retain their sizing behavior, while the material above them
  scales geographically. The texture remains printed over their final pixels.

For integration copy `MapPaperLayer.jsx`, the paper-related changes in
`StylizedMapPreview.jsx`, and the replacement `.smp-paper-grain` CSS rule. Remove
`paperMotion.js` and include this document. Do not replace assets, geographic,
watercolor, label, camera, culling or Folio files. WATER_WASH.md describes the
unchanged water/shoreline artwork; its earlier paper-motion references describe
the preceding hybrid version.

## Fixed map-bound size comparison

The 2026-11-30 experiment compared 100% / 50% / 25% linear tile sizes:
512 / 256 / 128 overview CSS pixels. In a 1280 x 720 viewport these calibrate
to approximately 640 / 320 / 160 map units. Origin (-100, 0), image, opacity
0.35, soft-light blend and direct camera attachment were identical. The
percentages apply to each tile dimension, not opacity or image resolution.

The experiment recommended **50% (256px)**: a recognizable overview paper surface
with smaller, less cloudy grain around zoom 4-5. At 25%, overview paper becomes
quieter through minification; medium/focused-island detail is finer, but this
does not solve small-island or extreme zoom. At about zoom 105 all versions
still enlarge the texture substantially; visible mottling depends on the
sampled part of the image. At zoom 2048 all become broad local variation/tint.
No fixed size in this comparison retains fine paper across the whole range.

The user subsequently selected **25% (128px)** as the current default. Smaller
values produce finer grain; larger values produce coarser grain. Adjust
`--smp-paper-grain-size` in `stylizedMapPreview.css` and reload to recalibrate.
The fully map-bound behavior, origin, opacity and blending remain unchanged.

A diagnostic paper-disabled capture retains the existing water image and
shoreline bands. Coastal blue-gray/milky gradients remain: those are the
unchanged watercolor artwork. Surface variation added over both water and land
comes from paper; the island fill gradient also remains without paper.
Paper-disabled views and size overrides exist only in the external QA server,
not in shipped application code. No water image or shoreline effect was edited.

For just this size refinement, copy the single CSS value (currently 128px) and
this updated document. The change in MapPaperLayer.jsx is a comment correction
only; its anchoring, calibration, coverage and camera behavior are unchanged.
The 100% version is recoverable outside Git in `refactor-backups/paper-size-20261130`.
