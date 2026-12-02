"""Generates the engraved decoration on the mainland around the archipelago.

Old charts of Montréal fill the surrounding country with woods, cleared
fields, a few hills, roads and villages. This script draws a quiet,
single-ink version of that once, offline, as fixed map geometry
(data/landOrnaments.js), drawn by LandOrnamentLayer.jsx:

* Woods: a few larger forests of small hand-drawn trees with clear open
  ground between them, thinning out away from the islands so the map centre
  stays the focus. Trees match the size of the island forests.
* Fields: a few hatched plots on the settled shore near the villages.
* Hills: a few hachured hills where the real ones stand (Oka, Saint-Bruno).
* Roads: dotted tracks between villages, routed over land only.
* Villages: a small church mark and a name (positions only; the layer draws
  them at a fixed screen size).

Nothing is placed on water, on the interactive islands, or right at the
shore. Marks inside one tile are merged into a single path, so the browser
draws a few dozen elements instead of thousands. A fixed seed keeps the
result stable.

Requires Node.js (for the map projection), Python, NumPy, SciPy,
scikit-image and Shapely:
  pip install numpy scipy scikit-image shapely
  python generateLandOrnaments.py

The map only uses the generated data/landOrnaments.js, so this script does
not need to run when the website is running.
"""
import json
import math
from pathlib import Path
import re
import subprocess

import numpy as np
from scipy import ndimage
from shapely import contains_xy
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from skimage.graph import route_through_array

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / 'data' / 'landOrnaments.js'
SEED = 1761

# Area that can be panned into view (map units; the viewBox is 1400 x 900).
EXTENT = box(-520, -320, 1920, 1220)
CORE = Point(700, 450)            # density falls off away from the islands
SHORE_CLEARANCE = 3.0             # keep marks off the water's edge
TILE = 160

# Same scale as the island forests drawn by MapOrnamentLayer.jsx.
TREE_SPACING = 3.3
TREE_SIZE = 1.05                  # crown radius
FIELD_SPACING = 1.15              # hatch spacing inside a field

# name, (lon, lat), kind; positions are real, the drawing is decorative.
PLACES = [
    ('Longueuil', (-73.5181, 45.5312), 'village'),
    ('La Prairie', (-73.5000, 45.4167), 'village'),
    ('Boucherville', (-73.4361, 45.5910), 'village'),
    ('Varennes', (-73.4333, 45.6833), 'village'),
    ('Repentigny', (-73.4500, 45.7422), 'village'),
    ('Terrebonne', (-73.6333, 45.7000), 'village'),
    ('Saint-Eustache', (-73.9050, 45.5650), 'village'),
    ('Oka', (-74.0890, 45.4650), 'village'),
    ('Vaudreuil', (-74.0333, 45.4000), 'village'),
    ('Châteauguay', (-73.7500, 45.3800), 'village'),
    ('Kahnawà:ke', (-73.6890, 45.4060), 'village'),
    ('Beauharnois', (-73.8730, 45.3150), 'village'),
]
HILLS = [
    ((-74.030, 45.480), 1.6), ((-74.065, 45.492), 1.2), ((-73.995, 45.490), 1.0),
    ((-73.320, 45.550), 1.7), ((-73.350, 45.544), 1.1),
]
ROADS = [
    ['Beauharnois', 'Châteauguay', 'Kahnawà:ke', 'La Prairie', 'Longueuil', 'Boucherville', 'Varennes'],
    ['Repentigny', 'Terrebonne', 'Saint-Eustache', 'Oka'],
]

SOURCE = """
import fs from 'node:fs';
import { fitProjection, polygons } from '../mapGeometry.js';
const read = name => JSON.parse(fs.readFileSync('../data/'+name,'utf8'));
const islands = read('hochelaga-target-islands-filtered.geojson');
const water = read('hochelaga-water-preview-v2.geojson');
const project = fitProjection(islands.features,1400,900);
const input = JSON.parse(process.argv[1]);
console.log(JSON.stringify({
  water: water.features.flatMap(f => polygons(f.geometry).map(p => p.map(r => r.map(project)))),
  islands: islands.features.flatMap(f => polygons(f.geometry).map(p => p.map(r => r.map(project)))),
  points: input.map(project),
}));
"""


def polygon(rings):
    return Polygon(rings[0], rings[1:]).buffer(0)


def fmt(value):
    text = f'{value:.2f}'.rstrip('0').rstrip('.')
    return re.sub(r'^(-?)0\.', r'\1.', text) or '0'


def value_noise(rng, scale, size=64):
    """Smooth random field sampled in map units (bilinear value noise)."""
    grid = rng.random((size, size))
    def sample(x, y):
        gx = (np.asarray(x) / scale) % (size - 1)
        gy = (np.asarray(y) / scale) % (size - 1)
        x0, y0 = np.floor(gx).astype(int), np.floor(gy).astype(int)
        tx, ty = gx - x0, gy - y0
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        a, b = grid[y0, x0], grid[y0, x0 + 1]
        c, d = grid[y0 + 1, x0], grid[y0 + 1, x0 + 1]
        return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty
    return sample


def tree(x, y, rng):
    """A small tufted crown left slightly open, a trunk and a ground tick."""
    r = TREE_SIZE * rng.uniform(.8, 1.2)
    if rng.random() < .22:  # conifer
        h = r * 2.3
        return (f'M{fmt(x - r * .8)} {fmt(y - r * .2)}l{fmt(r * .8)} {fmt(-h)} {fmt(r * .8)} {fmt(h)}'
                f'M{fmt(x)} {fmt(y - r * .2)}v{fmt(r * .9)}')
    cy = y - r * 1.25
    start = rng.uniform(.35, .7) * math.pi
    sweep = rng.uniform(1.55, 1.8) * math.pi
    sx, sy = x + r * math.cos(start), cy + r * math.sin(start)
    ex, ey = x + r * math.cos(start + sweep), cy + r * math.sin(start + sweep)
    path = f'M{fmt(sx)} {fmt(sy)}A{fmt(r)} {fmt(r * .92)} 0 1 1 {fmt(ex)} {fmt(ey)}'
    path += f'M{fmt(x + rng.uniform(-.1, .1) * r)} {fmt(cy + r * .7)}L{fmt(x)} {fmt(y + r * .25)}'
    if rng.random() < .45:
        path += f'M{fmt(x - r * .55)} {fmt(y + r * .25)}h{fmt(r * 1.1)}'
    return path


def hill(x, y, size, rng):
    """Hachured hill: a ridge line with short strokes on the shaded side."""
    w, h = 16 * size, 7 * size
    ridge = [(x - w / 2, y), (x - w * .22, y - h * .7), (x, y - h), (x + w * .25, y - h * .65), (x + w / 2, y)]
    d = 'M' + ' L'.join(f'{fmt(px)} {fmt(py)}' for px, py in ridge)
    line = LineString(ridge)
    for t in np.linspace(.48, .96, int(9 * size) + 3):
        px, py = line.interpolate(t, normalized=True).coords[0]
        drop = (y - py) * rng.uniform(.45, .7)
        d += f'M{fmt(px)} {fmt(py + .4)}l{fmt(drop * .25)} {fmt(drop)}'
    d += f'M{fmt(x - w * .6)} {fmt(y + .4)}h{fmt(w * .35)}M{fmt(x + w * .1)} {fmt(y + .8)}h{fmt(w * .45)}'
    return d


def hatch(field, angle):
    """Parallel lines across a field polygon."""
    cx, cy = field.centroid.coords[0]
    upright = rotate(field, -angle, origin=(cx, cy))
    minx, miny, maxx, maxy = upright.bounds
    lines = []
    y = miny + FIELD_SPACING / 2
    while y < maxy:
        lines.append(LineString([(minx - 1, y), (maxx + 1, y)]))
        y += FIELD_SPACING
    cut = unary_union(lines).intersection(upright)
    cut = rotate(cut, angle, origin=(cx, cy))
    parts = [cut] if isinstance(cut, LineString) else list(getattr(cut, 'geoms', []))
    return ''.join(f'M{fmt(a[0])} {fmt(a[1])}L{fmt(b[0])} {fmt(b[1])}'
                   for part in parts if isinstance(part, LineString) and part.length > .6
                   for a, b in [(part.coords[0], part.coords[-1])])


def tiled(marks):
    """Merge marks (x, y, path) into one path string per tile."""
    groups = {}
    for x, y, d in marks:
        groups.setdefault((int(x // TILE), int(y // TILE)), []).append(d)
    return [''.join(groups[key]) for key in sorted(groups)]


def route(a, b, cost, origin, cell):
    start = (int((a[1] - origin[1]) / cell), int((a[0] - origin[0]) / cell))
    end = (int((b[1] - origin[1]) / cell), int((b[0] - origin[0]) / cell))
    path, _ = route_through_array(cost, start, end, fully_connected=True, geometric=True)
    points = [(origin[0] + (c + .5) * cell, origin[1] + (r + .5) * cell) for r, c in path]
    return LineString(points).simplify(cell * 1.5)


def generate():
    names = [p[0] for p in PLACES]
    lonlat = [p[1] for p in PLACES] + [h[0] for h in HILLS]
    source = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', SOURCE, json.dumps(lonlat)], cwd=HERE, encoding='utf-8'))
    water = unary_union([polygon(p) for p in source['water']])
    islands = unary_union([polygon(p) for p in source['islands']])
    wet = unary_union([water, islands])
    land = EXTENT.intersection(box(*water.bounds)).difference(wet)
    usable = land.difference(wet.buffer(SHORE_CLEARANCE))
    place_points = source['points'][:len(PLACES)]
    hill_points = source['points'][len(PLACES):]
    rng = np.random.default_rng(SEED)

    # Village labels and church marks keep a clearing around them.
    villages = []
    clearings = []
    for name, (x, y) in zip(names, place_points):
        if not contains_xy(land, x, y):
            # Nudge onto land if the reference point falls in the water.
            px, py = land.boundary.interpolate(land.boundary.project(Point(x, y))).coords[0]
            x, y = px + (px - x) * .1, py + (py - y) * .1
        villages.append({'name': name, 'at': [round(x, 2), round(y, 2)]})
        clearings.append(box(x - 5, y - 5, x + 5 + len(name) * 3.2, y + 7))
    hills = []
    for (x, y), (_, size) in zip(hill_points, HILLS):
        if contains_xy(usable, x, y):
            hills.append((x, y, hill(x, y, size, rng)))
            clearings.append(box(x - 10 * size, y - 8 * size, x + 10 * size, y + 3 * size))

    # Fields: hatched plots on the settled shore around each village.
    fields = []
    field_shapes = []
    near_shore = usable.intersection(wet.buffer(26))
    for _, (vx, vy) in zip(names, place_points):
        for _ in range(22):
            x, y = vx + rng.normal(0, 24), vy + rng.normal(0, 24)
            w, h = rng.uniform(9, 18), rng.uniform(6, 11)
            angle = rng.uniform(-35, 35)
            plot = rotate(box(x - w / 2, y - h / 2, x + w / 2, y + h / 2), angle)
            if plot.difference(near_shore).area > .08 * plot.area or any(plot.intersects(c) for c in clearings):
                continue
            plot = plot.intersection(near_shore)
            if plot.geom_type != 'Polygon':
                continue
            if any(plot.distance(other) < 1.2 for other in field_shapes):
                continue
            field_shapes.append(plot)
            d = hatch(plot, angle + rng.choice([0, 90]))
            if d:
                fields.append((x, y, d))
    blocked = unary_union(clearings + [f.buffer(1.5) for f in field_shapes])

    # Woods: jittered grid, kept where a smooth noise field forms clumps.
    noise = value_noise(rng, 70)
    detail = value_noise(rng, 14)
    minx, miny, maxx, maxy = usable.bounds
    xs = np.arange(minx, maxx, TREE_SPACING)
    ys = np.arange(miny, maxy, TREE_SPACING * .86)
    gx, gy = np.meshgrid(xs, ys)
    gx = gx + (np.arange(len(ys))[:, None] % 2) * TREE_SPACING / 2 + rng.uniform(-1, 1, gx.shape) * TREE_SPACING * .3
    gy = gy + rng.uniform(-1, 1, gy.shape) * TREE_SPACING * .3
    gx, gy = gx.ravel(), gy.ravel()
    distance = np.hypot(gx - CORE.x, gy - CORE.y)
    falloff = np.clip(1.1 - distance / 800, .15, 1)
    field = .78 * noise(gx, gy) + .22 * detail(gx, gy)
    # Only the crests of the noise become forest, so woods form a few
    # separate stands with open country between them.
    keep = field > 1 - .36 * falloff
    keep &= rng.random(gx.shape) < .5 + .35 * falloff
    gx, gy = gx[keep], gy[keep]
    inside = contains_xy(usable, gx, gy) & ~contains_xy(blocked, gx, gy)
    order = np.argsort(gy[inside])  # draw back to front
    trees = [(x, y, tree(x, y, rng)) for x, y in zip(gx[inside][order], gy[inside][order])]

    # Roads: least-cost tracks over land, preferring to stay a little inland.
    cell = 2.0
    ox, oy, ex, ey = EXTENT.bounds
    cols, rows = int((ex - ox) / cell), int((ey - oy) / cell)
    cx = ox + (np.arange(cols) + .5) * cell
    cy = oy + (np.arange(rows) + .5) * cell
    mx, my = np.meshgrid(cx, cy)
    dry = contains_xy(land, mx, my)
    inland = ndimage.distance_transform_edt(dry) * cell
    # Cheapest a few units inland, so tracks follow the shore like old roads.
    cost = np.where(dry, 1 + 4 * np.exp(-inland / 6) + .03 * np.maximum(0, inland - 20), 4000)
    lookup = {v['name']: v['at'] for v in villages}
    roads = []
    for chain in ROADS:
        for a, b in zip(chain, chain[1:]):
            line = route(lookup[a], lookup[b], cost, (ox, oy), cell)
            coords = list(line.coords)
            # Gentle hand wobble, then corner cutting so the track curves.
            coords = [coords[0], *[(x + rng.normal(0, .8), y + rng.normal(0, .8)) for x, y in coords[1:-1]], coords[-1]]
            for _ in range(3):
                smooth = [coords[0]]
                for (x0, y0), (x1, y1) in zip(coords, coords[1:]):
                    smooth += [(.75 * x0 + .25 * x1, .75 * y0 + .25 * y1), (.25 * x0 + .75 * x1, .25 * y0 + .75 * y1)]
                coords = smooth + [coords[-1]]
            roads.append('M' + ' L'.join(f'{fmt(x)} {fmt(y)}' for x, y in coords))

    data = {
        'trees': tiled(trees),
        'fields': tiled(fields),
        'hills': [d for _, _, d in hills],
        'roads': roads,
        'villages': villages,
    }
    OUTPUT.write_text(
        '// Generated by textureGenerate/generateLandOrnaments.py; regenerate after changing geography.\n'
        '// Engraved woods, fields, hills, roads and villages on the mainland, in map units.\n'
        'export default ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    print(f'{len(trees)} trees, {len(fields)} fields, {len(hills)} hills, {len(roads)} roads, '
          f'{len(villages)} villages; {OUTPUT.stat().st_size} bytes')


if __name__ == '__main__':
    generate()
