"""Generates the engraved waterlines drawn around every coast of the map.

Old engraved charts draw a few hand-ruled lines that follow the shore into
the water. This script draws them once, offline, as fixed map geometry:

* Each line sits at a fixed distance from the coast (a buffer of all land).
  Distances form a geometric series, so whatever the zoom, a few of them sit
  at a pleasant spacing on screen; the map fades lines in and out by their
  on-screen distance (see WatercolorShorelines.jsx). Nothing is regenerated
  or swapped while zooming.
* Lines closer than 0.75 world units are only kept around the islands whose
  close-up view needs them, which keeps the file small.
* Every line is resampled and nudged with low-frequency noise, and the pen is
  lifted now and then, so the lines read as hand engraved rather than as
  mechanical offsets. A fixed seed keeps the result stable.

Requires Node.js (for the map projection), Python, NumPy and Shapely:
  pip install numpy shapely
  python generateEngravedShorelines.py

The map only uses the generated data/engravedShorelines.js, so this script
does not need to run when the website is running.
"""
import json
import math
import re
from pathlib import Path
import subprocess

import numpy as np
from shapely.geometry import LineString, MultiLineString, Polygon, box
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / 'data' / 'engravedShorelines.js'
SEED = 1777
WIDTH, HEIGHT = 1400, 900

# World-unit distances from the coast, outermost first (ratio 1.75).
RATIO = 1.75
DISTANCES = [13 / RATIO ** k for k in range(15)]
GLOBAL_MIN_DISTANCE = .75
# Everything outside this box can never be panned into view.
VIEW_BOX = box(-650, -450, 2050, 1350)
# Hand-drawn character, relative to each line's own distance.
SAMPLE_SPACING = 1.0
WOBBLE = [(9.0, .075), (3.1, .038), (1.3, .014)]  # (wavelength, amplitude)
PEN_LIFT_EVERY = 70     # average length between pen lifts
PEN_LIFT_LENGTH = (.7, 2.0)
SIMPLIFY = .05

SOURCE = """
import fs from 'node:fs';
import { fitProjection, polygons } from '../mapGeometry.js';
const read = name => JSON.parse(fs.readFileSync('../data/'+name,'utf8'));
const islands = read('hochelaga-target-islands-filtered.geojson');
const water = read('hochelaga-water-preview-v2.geojson');
const project = fitProjection(islands.features,1400,900);
console.log(JSON.stringify({
  water: water.features.flatMap(f => polygons(f.geometry).map(p => p.map(r => r.map(project)))),
  islands: islands.features.map(f => ({ id: f.properties.projectIslandId,
    polygons: polygons(f.geometry).map(p => p.map(r => r.map(project))) })),
}));
"""


def polygon(rings):
    return Polygon(rings[0], rings[1:]).buffer(0)


def lines_of(geometry):
    if geometry.is_empty:
        return []
    if isinstance(geometry, LineString):
        return [geometry]
    if isinstance(geometry, MultiLineString):
        return list(geometry.geoms)
    return [g for part in getattr(geometry, 'geoms', []) for g in lines_of(part)]


def focus_zoom(bounds):
    """Same framing as useMapCamera.focusBounds."""
    minx, miny, maxx, maxy = bounds
    return min(2048, .62 * min(WIDTH / max(maxx - minx, 1e-6), HEIGHT / max(maxy - miny, 1e-6)))


def needed_region(distance, islands):
    """Where a line at this distance can ever be seen at a useful spacing."""
    if distance >= GLOBAL_MIN_DISTANCE:
        return VIEW_BOX
    areas = []
    for island in islands:
        zoom = focus_zoom(island.bounds)
        # Lines that sit about 3-50 px from the coast in the island's close-up
        # view, kept over roughly one screen around it.
        if 2.4 / zoom <= distance <= 45 / zoom:
            areas.append(box(*island.bounds).buffer(1000 / zoom))
    return unary_union(areas) if areas else None


def engrave(line, distance, rng):
    """Resample, wobble along the normal, then lift the pen now and then."""
    length = line.length
    spacing = max(distance * SAMPLE_SPACING, .004)
    count = max(2, int(math.ceil(length / spacing)) + 1)
    t = np.linspace(0, length, count)
    points = np.array([line.interpolate(v).coords[0] for v in t])
    if len(points) < 3:
        return []
    tangent = np.gradient(points, axis=0)
    norm = np.hypot(tangent[:, 0], tangent[:, 1])
    norm[norm == 0] = 1
    normal = np.stack([-tangent[:, 1] / norm, tangent[:, 0] / norm], axis=1)
    offset = np.zeros(count)
    for wavelength, amplitude in WOBBLE:
        offset += amplitude * distance * np.sin(2 * math.pi * t / (wavelength * distance) + rng.uniform(0, 2 * math.pi))
    # Keep both ends of an open line on the true offset so pieces still meet.
    if not line.is_closed:
        taper = np.minimum(1, np.minimum(t, length - t) / (3 * distance))
        offset *= taper
    points = points + normal * offset[:, None]

    pieces = []
    start = 0
    position = rng.exponential(PEN_LIFT_EVERY * distance)
    while start < count - 1:
        stop = int(np.searchsorted(t, t[start] + position))
        if stop >= count - 1:
            pieces.append(points[start:])
            break
        pieces.append(points[start:stop + 1])
        gap = rng.uniform(*PEN_LIFT_LENGTH) * distance
        start = int(np.searchsorted(t, t[stop] + gap))
        position = rng.exponential(PEN_LIFT_EVERY * distance)
    result = []
    for piece in pieces:
        if len(piece) < 2:
            continue
        simplified = LineString(piece).simplify(distance * SIMPLIFY)
        if simplified.length > distance * .6:
            result.append(np.asarray(simplified.coords))
    return result


def path_data(pieces, decimals):
    """Absolute start, then relative steps computed from rounded points."""
    scale = 10 ** decimals
    out = []
    for piece in pieces:
        q = np.round(piece * scale).astype(np.int64)
        fmt = lambda v: f'{v / scale:.{decimals}f}'.rstrip('0').rstrip('.') or '0'
        steps = np.diff(q, axis=0)
        steps = steps[(steps != 0).any(axis=1)]
        if not len(steps):
            continue
        parts = [f'M{fmt(q[0][0])} {fmt(q[0][1])}l']
        parts.append(' '.join(f'{fmt(dx)} {fmt(dy)}' for dx, dy in steps))
        out.append(''.join(parts))
    # '-' separates numbers on its own; leading zeros are optional in SVG.
    return re.sub(r'(?<=[ \-lM])0\.', '.', ''.join(out).replace(' -', '-'))


def tiles(pieces, size):
    """Group pieces into square tiles so off-screen tiles are skipped."""
    groups = {}
    for piece in pieces:
        x, y = piece.mean(axis=0)
        groups.setdefault((int(x // size), int(y // size)), []).append(piece)
    return [groups[key] for key in sorted(groups)]


def generate():
    source = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', SOURCE], cwd=HERE, encoding='utf-8'))
    water = unary_union([polygon(p) for p in source['water']])
    islands = [unary_union([polygon(p) for p in island['polygons']]) for island in source['islands']]
    extent = box(*water.bounds)
    # Land is everything that is not water, plus the island outlines themselves.
    land = unary_union([extent.difference(water), *islands])
    inner = extent.buffer(-.05)
    rng = np.random.default_rng(SEED)

    lines = []
    total_points = 0
    for distance in DISTANCES:
        region = needed_region(distance, islands)
        if region is None:
            continue
        quad = 8 if distance < 1 else 4
        outline = land.buffer(distance, quad_segs=quad).boundary
        outline = outline.intersection(inner).intersection(region.intersection(VIEW_BOX))
        outline = outline.simplify(distance * .02)
        pieces = [piece for line in lines_of(outline) for piece in engrave(line, distance, rng)]
        if not pieces:
            continue
        decimals = 2 if distance >= .3 else 3 if distance >= .03 else 4
        tile_size = min(400, max(6, distance * 90))
        paths = [path_data(group, decimals) for group in tiles(pieces, tile_size)]
        paths = [p for p in paths if p]
        total_points += sum(len(p) for p in pieces)
        lines.append({'distance': round(distance, 5), 'paths': paths})
        print(f'distance {distance:8.4f}: {len(paths):4d} tiles, {sum(map(len, paths)):8d} chars')

    OUTPUT.write_text(
        '// Generated by textureGenerate/generateEngravedShorelines.py; regenerate after changing geography.\n'
        '// Each entry is one engraved waterline at a fixed world-unit distance from the coast.\n'
        'export default ' + json.dumps(lines, separators=(',', ':')) + ';\n', encoding='utf-8')
    print('Wrote', OUTPUT, OUTPUT.stat().st_size, 'bytes,', total_points, 'points')


if __name__ == '__main__':
    generate()
