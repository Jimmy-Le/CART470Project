# Intermediate target-island watercolor shorelines

## Current experiment (2026-11-29)

The selected **intermediate** treatment combines a regenerated world-aligned wash
with `WatercolorShorelines.jsx`. Only the 23 existing target-island records
receive the new emphasis. Background shoreline decoration is unchanged.
All effects are decorative, not measured bathymetry.

This refinement reduces pale bloom opacity by 30% and width by 20% relative to
the strong experiment, both offline and in the existing SVG bands. Blue-gray
diffusion and pigment settings are unchanged. Only the pale offline wash gets
extra channel restraint and mild intensity variation; this adds no rendering
layers, DOM, filters or per-frame work. The intent is a less cut-out edge while
retaining the target-island affordance. All original palette colors are retained.

The previous 1.6-world-unit / 26% bloom was both faint and shared by all shores.
Magnification also made its fixed-resolution detail locally uniform. The new
offline pass measures distance to the target mask separately, uses fixed-seed
variation at two spatial scales, and blends pale ivory into an intermediate
wash and blue-gray diffusion. Local water coverage narrows and weakens the
wash in channels. It never changes the geographic data or rendered paths.

`watercolorEdges.py` contains `TARGET_SETTINGS`:

| Control | Selected value |
| --- | --- |
| Pale / intermediate / diffusion | `#DFDCD0` / `#B8C8C3` / `#91AAA9` |
| Bloom / diffusion reach | 3.6 / 11 projected world units, before local variation |
| Bloom / diffusion / pigment opacity | .644 / .56 / .16 |
| Water-coverage radius / restraint | 9 world units / .75 |
| Target variation seed | 4703 |
| Pale-only channel restraint | .4: reach and opacity multiply by `1 - .4*(1-openness)` |
| Pale intensity variation | .2: existing variation field modulates intensity, no new noise field |
| Intermediate wash opacity | .55 (previously .65) |

Run the existing generator to reproduce the default asset:

```sh
python -B src/components/stylizedMapPreview/generateWatercolorTexture.py
```

For the exaggerated comparison, set environment variable
`WATERCOLOR_STRENGTH=very-strong` before running it. This uses 7.5 / 18 world-unit
reach and .99 / .80 / .24 opacities. Clear that variable and regenerate to restore
the selected default. `WATERCOLOR_STRENGTH=strong` reproduces the previous
offline strong settings. The recoverable strong backup also contains its CSS
and complete production build. NumPy, Pillow and Node are offline tools only.

The SVG companion reuses the current repaired island paths, clips against the
current repaired water paths with evenodd holes, and paints below island fills
and paper. Five low-opacity non-scaling bands provide a bounded near-shore
accent when baked pixels become too coarse. It adds no filters or animations.
Ink remains `#4B4338`, 1.5 px default / 1.8 hover / 2.5 keyboard focus.

CSS controls `--smp-shore-width` (2.6) and `--smp-shore-strength` (1), plus the
five band colors, opacities and widths. Width uses a .65 overview multiplier,
rising logarithmically to 1 at zoom 8, then remaining constant through 2048.
The pale bloom extends at most 6.24 screen px outside the coast (previously 7.8);
its two band opacities are .378 / .49 (previously .54 / .70). The intermediate
SVG wash uses width 8.1 and opacity .27 (previously 9 / .32). The faintest
diffusion extends 26 px. These bounds do not grow with geographic zoom.
The exaggerated screenshot variant used width 4.2 and strength 1.3.

Decoration has no pointer targets. Its own small culling controller reuses
`visibleWorldRect` and `intersects`, restores groups during navigation, and
hides offscreen island groups after settling. Existing water culling is
unchanged. There is no new RAF loop or per-frame React state: width and culling
update on existing camera commits, LOD changes, resize, scroll and transitions.

Measured resource cost: **239 additional SVG elements**, including 73 water
clip paths, 23 reusable island paths and 115 band uses. There is one additional
clipped decorative group, not five full-screen raster layers. One clip may
require an implementation-dependent browser surface; no explicit filter or
blend pass is added. Only visible groups paint; definitions remain mounted.
The existing single 3452 x 4096 WebP is **390,060 bytes**, down from 409,896 in
the strong experiment (the earlier subtle version was 370,812 bytes).
RGBA decoding remains 53.94 MiB, with no additional image resource. Geometry
strings and clipping introduce additional CPU/memory cost; no speedup is claimed.

Limitations: baked variation still becomes broad at extreme zoom. The bounded
SVG accent maintains a readable rim but is smoother and more regular than
hand-painted pigment; the exaggerated version exposes its layered construction.
Subpixel channels can still lose visible blue separation in overview. The
offline channel restraint is an artistic approximation, not a local hydraulic
width model. The committed-camera width adjustment can step during navigation;
it deliberately adds no animation or camera-frame work. Reliable device FPS
and peak GPU-memory measurements remain outside this browser verification.

Integration: copy `WatercolorShorelines.jsx`, `StylizedMapPreview.jsx`, the new
shoreline CSS block, `textures/watercolor-wash.webp` and
`textures/water-wash-metadata.json`. Include both Python water-generation files
and this document for reproduction. Do not overwrite teammates' Folio files or
unrelated CSS. Paper, typography, geographic sources, repair helpers, LOD,
camera algorithms and existing interaction handlers were not edited.

## Earlier implementation and data-investigation notes

The sections below document the preceding first-pass implementation. Their
zero-extra-path cost figures and subtle edge settings are historical; current
settings and runtime costs are given above. The data investigation remains
applicable: no measured depths are used.

# Shore-distance water zones and quiet ivory islands

This is geography-guided decoration (Approach C), not a bathymetric chart. No
depths, inferred depth surface, or measured-data validity mask are supplied.
All pixels are artistic. The current version replaces random washes with light
shoreline zones and darker open-water zones. Target islands use a subtle ivory
gradient; surrounding land stays unchanged. Original GeoJSON, coastlines,
projection, camera and Folio are untouched.

## Why this approach

Investigated on 2026-11-29:

- [CHS NONNA](https://www.cartes-charts.gc.ca/data-gestion/nonna/index-eng.html)
  and its [Open Canada record](https://open.canada.ca/data/en/dataset/d3881c4c-650d-4070-bf9b-1e00aabf0a1d):
  published 10 m / 100 m grids, WGS84, Chart Datum, GeoTIFF/BAG/CSAR/ASCII,
  WMS/WCS. A GetCapabilities request to the published WMS returned HTTP 503.
  Actual local cells, survey quality, coverage gaps, tile sizes and download
  licensing were therefore not verified. No CHS data was downloaded or shipped.
  Published resolution does not establish complete coverage of our waterways.
- [Quebec GBLQ](https://www.donneesquebec.ca/recherche/dataset/bathymetries-lacs):
  CC BY 4.0, public downloads. The downloaded index is NAD83 / Quebec Lambert,
  EPSG:32198. Local entries 02017 (Deux Montagnes) and 02244 (Saint-Louis) list
  PDFs only, with no point/contour/model downloads. Their original spatial
  resolution and vertical reference were not established from those scans.
  Entry 00229 is a different Saint-Louis lake at roughly 46.567 N, 73.805 W:
  its 1977 digitized contours and pit point must not be used for Montreal.
  Its producer marks quality unknown; it is not a modern measured-depth grid.
  The downloaded Quebec index ZIP was 41,767,147 bytes; the wrong-lake sample
  ZIP was 1,903,248 bytes. Research files stay outside the repository.
- No usable continuous depth grid was obtained for the St. Lawrence, Prairies,
  Mille Iles or either local lake. This is an access/format limitation of this
  investigation, not a claim that surveys do not exist.

Approach A would provide the strongest geographic tonal guidance if validated
depth cells become available. Approach B needs real covered cells plus an
explicit validity mask; none were obtained. Approach C is practical now without
inventing depths or georeferencing historical scans by guesswork. Ordinary land
elevation was not substituted for depth. No third-party bathymetry is redistributed.

## Regenerate

From `interactive-map-app`, run:

```sh
python -B src/components/stylizedMapPreview/generateWatercolorTexture.py
```

Requires Node.js on PATH and Python with NumPy and Pillow. The verified versions
are recorded in `textures/water-wash-metadata.json`. If these offline packages
are absent, install `numpy==1.26.4` and `Pillow==10.4.0` in a separate Python
environment; they are not frontend dependencies. No installation is needed for
normal app development or builds. Keep the tool versions fixed for byte-for-byte
reproduction. The broad water zones are deterministic geometry calculations;
the added shoreline decoration uses fixed seed 4702.

The generator calls the unchanged JavaScript `fitProjection` directly. It fits
the same 1400 x 900 world with padding 90, projects all source water, rasterizes
water polygons with their holes, and explicitly excludes target land. Two
eight-neighbour chamfer sweeps approximate distance to non-water pixels in
projected world units. Smoothstep interpolation between five color stops gives
soft shallow-to-deep-looking zones. Narrow channels have little room for large
distances, so stay in the lighter zones with weaker variation. A 0.65-pixel
offline blur softens raster steps. There is no procedural cloud field, paper
grain or separate runtime shoreline overlay. Shore distance is artistic, never depth.

## First-pass watercolor edges

`watercolorEdges.py` adds a restrained milky bloom and weak broken pigment rim
to the existing RGB image before its final offline blur. Both are restricted to
water within 6.4 projected world units of source shorelines; open-water colors
beyond that distance are untouched before smoothing. Slowly varying, fixed-seed
modulation changes bloom reach/intensity along real coasts. The pigment line
sits just outside the light bloom and fades with local water occupancy, so
narrow channels do not receive a strong dark stripe. This is decorative paint,
not depth information. The original five-zone algorithm remains intact.

`EDGE_SETTINGS` controls seed, width, milky/pigment colors and their opacities.
The wash is baked into the existing texture: no extra asset, runtime filter,
clip, path or compositing pass is added. Existing repaired SVG water paths
remain the exact boundaries at every LOD, so decoration cannot cover land.
The offline raster is a styling guide, not a replacement coastline.

The source-mask raster resolution limits small shoreline detail. At very high
zoom the wash grows with geographic features and can become nearly uniform
locally; it does not invent fine paint details. Paper grain remains a separate
constant-size surface. This first pass intentionally keeps pigment subtle.

The chamfer metric approximates Euclidean distance and has some directional
bias. Small shorelines below raster resolution cannot receive distinct zones.
Source water coverage boundaries can also act as zone boundaries. The texture
is not a scientific depth model and has no units of measured water depth.

Regenerate after changing bundled geography, projection or world dimensions.
The metadata includes source hashes and all 23 reference anchors for alignment
checks. Custom component datasets receive the plain water fill automatically.

## Runtime alignment and cost

The image covers the full water-source world bounds, including negative world
coordinates. One SVG pattern translates to that origin; it does not use screen
coordinates. Its single tile contains all water geometry, so it never repeats
across distinct waterways. The existing paths are the fill boundaries at every
LOD, including coastline repairs and land holes. The raster mask is only an
offline styling guide, not a rendered coastline.

Pattern definitions are siblings of `.smp-water`, whose children remain only
water paths. This preserves the existing index-based culling. No extra path,
clip, mask, filter, animation, or per-frame calculation is introduced. Four SVG
definition elements are added per water layer; during the existing outline
crossfade each layer has its own pattern ID. Each pattern includes an opaque
base-color rectangle, so crossfading does not stack translucent washes.

One lossless RGB WebP is 3452 x 4096, 370,812 bytes transferred and
54 MiB when decoded as RGBA. Browser pattern surfaces/GPU copies can cost more;
that figure is not a measured peak. The same asset URL is shared by both
crossfade patterns. Only the WebP and small imported metadata are new runtime
data; no remote bathymetry requests occur. Islands add one shared gradient
definition with three stops (five SVG elements including its defs wrapper).
Each existing island path uses that object-bounds gradient; hover and keyboard
focus still use solid feedback colors. The outline crossfade uses the same
fill. No island texture image, extra island paths or runtime filters are added.

Smooth image sampling is retained. At extreme zoom, broad washes become nearly
uniform local colors; no extra detail is fabricated. No zoom-dependent fade or
camera change was necessary. This is a fixed-resolution visual experiment, not
a source of high-resolution depth information.

## Artistic controls

- `stylizedMapPreview.css`: `--smp-water-wash-opacity` (currently 0.82).
  Set to 0 to return to the original water color.
- `generateWatercolorTexture.py`: `LONG_EDGE`, `SHORE_DISTANCES`, `TONES`,
  `BASE` and the final offline blur. Distances are SVG world units, not metres.
- `watercolorEdges.py`: `EDGE_SETTINGS` for shoreline width, wash intensity,
  pigment intensity, colors and fixed seed. Regenerate the water image afterward.
- CSS island controls: `--smp-island-light`, `--smp-island`,
  `--smp-island-shade`, `--smp-coast`, `--smp-hover`, `--smp-focused`.
  Labels keep their existing font families and dark brown ink.
- `StylizedWaterLayer.jsx`: `image-rendering` comes from CSS; pattern placement
  comes from generated metadata. Do not move it into screen coordinates or
  put definitions among `.smp-water` children.

The source geometry is existing OpenStreetMap-derived project data. Preserve
the existing OpenStreetMap attribution and applicable ODbL obligations when
redistributing the project or derived assets. No CHS/Quebec attribution is
required for this generated image because none of their depth data is used.

For integration into the previous refactored map, copy updated water WebP and
metadata, plus the paper CSS/assets described in PAPER_GRAIN.md. Include the
water generator and `watercolorEdges.py` to reproduce the shoreline treatment.
The existing SVG renderer, camera, culling and Folio files do not need changes.
