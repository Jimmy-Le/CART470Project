"""Generates the engraved decoration on the mainland around the archipelago.

Old charts of Montréal show the country around the islands much as it was:
farms in long narrow lots running back from the river around each parish,
forest behind them, a few hills, the old roads and the villages. This script
draws a quiet, single-ink version of that once, offline, as fixed map
geometry (data/landOrnaments.js), drawn by LandOrnamentLayer.jsx.

What is real and what is drawn freely:
* Villages: approximate positions of the towns and of the Kanien'kehá:ka
  (Mohawk) communities of Kahnawà:ke and Kanehsatà:ke, all marked with the
  mark: a small house for towns and a traditional longhouse for the
  communities, with no religious symbol.
* Hills: real positions and names of the Oka hills, Mont Saint-Bruno,
  Mont Saint-Hilaire and Mont Rigaud, each drawn from a profile that
  follows its real silhouette (ragged peaks, low dome, long ridge...).
* Fields: the seigneurial long lots ("rangs") that still shape the land:
  narrow parallel strips running back from the shore, only along the
  settled shore around each village.
* Woods: concentrated where real forests remain (Oka, Saint-Lazare,
  Saint-Bruno, Saint-Hilaire, Rigaud, Mirabel, the Grand Coteau...), with a
  few scattered stands elsewhere. Individual trees are placed freely, and
  isolated trees are dropped so the woods read as stands.
* Roads: the historic routes (Chemin du Roy, Chemin de Chambly, the shore
  roads between parishes). Their course is traced over land by the script
  and only follows the real one roughly.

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
from scipy.spatial import cKDTree
from shapely import contains_xy
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import nearest_points, unary_union
from skimage.graph import route_through_array

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / 'data' / 'landOrnaments.js'
VILLAGES_OUTPUT = HERE.parent / 'data' / 'villages.js'
SEED = 1761

# Area that can be panned into view (map units; the viewBox is 1400 x 900).
EXTENT = box(-520, -320, 1920, 1220)
CORE = Point(700, 450)            # scattered stands thin out away from the islands
SHORE_CLEARANCE = 3.0             # keep marks off the water's edge
TILE = 160

# Same scale as the island forests drawn by MapOrnamentLayer.jsx.
TREE_SPACING = 3.3
TREE_SIZE = 1.05
FIELD_SPACING = 1.15              # kept for hatch(); long lots use LOT_WIDTH

# Long lots: strip width along the shore, depth inland, reach of a parish.
LOT_WIDTH = 2.6
LOT_DEPTH = (9, 12)
PARISH_REACH = 55
LOT_MIN_RUN = 6        # shorter runs read as stray lines, so they are dropped
LOT_SMOOTHING = 14     # lots follow the general line of the shore, not each cove

# name, (lon, lat)[, 'community' for Kanien'kehá:ka communities, drawn with a
# different mark]; positions are approximate, the drawing is decorative.
PLACES = [
    ('Longueuil', (-73.5181, 45.5312)),
    ('La Prairie', (-73.5000, 45.4167)),
    ('Boucherville', (-73.4361, 45.5910)),
    ('Varennes', (-73.4333, 45.6833)),
    ('Repentigny', (-73.4500, 45.7422)),
    ('Terrebonne', (-73.6333, 45.7000)),
    ('Saint-Eustache', (-73.9050, 45.5650)),
    ('Oka', (-74.0890, 45.4650)),
    ('Kanehsatà:ke', (-74.1300, 45.4850), 'community'),
    ('Vaudreuil', (-74.0333, 45.4000)),
    ('Châteauguay', (-73.7500, 45.3800)),
    ('Kahnawà:ke', (-73.6890, 45.4060), 'community'),
    ('Beauharnois', (-73.8730, 45.3150)),
    ('Chambly', (-73.2870, 45.4490)),
]
# Hills: (lon, lat), width, height, profile. Profiles follow each hill's
# real silhouette: Saint-Hilaire's ragged peaks, Saint-Bruno's low dome,
# Rigaud's long flat-topped ridge, the rolling Oka hills.
HILLS = [
    ((-74.030, 45.480), 1.3, .8, 'knoll'), ((-74.062, 45.491), 1.0, .65, 'knoll'),
    ((-74.000, 45.489), .8, .55, 'knoll'),                                         # Oka hills
    ((-73.330, 45.549), 1.9, .75, 'dome'),                                          # Mont Saint-Bruno
    ((-73.150, 45.555), 2.0, 1.25, 'peaks'),                                        # Mont Saint-Hilaire
    ((-74.315, 45.468), 2.6, .8, 'ridge'),                                          # Mont Rigaud
]
# Names of the best-known heights, placed under them: (name, lon, lat).
HILL_NAMES = [
    ('Collines d’Oka', (-74.030, 45.468)),
    ('Mont Saint-Bruno', (-73.330, 45.540)),
    ('Mont Saint-Hilaire', (-73.150, 45.545)),
    ('Mont Rigaud', (-74.315, 45.459)),
]
PROFILES = {
    'knoll': [(-1, 0), (-.45, .75), (0, 1), (.45, .7), (1, 0)],
    'dome': [(-1, 0), (-.6, .5), (-.2, .88), (.15, 1), (.5, .78), (1, 0)],
    'peaks': [(-1, 0), (-.65, .42), (-.38, .78), (-.18, .66), (.02, 1), (.2, .84), (.42, .62), (1, 0)],
    'ridge': [(-1, 0), (-.78, .62), (-.45, .86), (0, .9), (.42, .88), (.76, .58), (1, 0)],
}
# Real wooded areas: (lon, lat), radius in map units, strength.
WOODS = [
    ((-74.020, 45.478), 46, 1.0),   # Oka hills and park
    ((-74.130, 45.395), 55, .95),   # Saint-Lazare woods
    ((-73.325, 45.550), 30, 1.0),   # Mont Saint-Bruno
    ((-73.155, 45.555), 34, 1.0),   # Mont Saint-Hilaire
    ((-74.300, 45.468), 44, .95),   # Mont Rigaud
    ((-74.020, 45.655), 48, .85),   # Bois de Belle-Rivière, Mirabel
    ((-73.660, 45.745), 50, .8),    # Grand Coteau, Terrebonne–Mascouche
    ((-73.435, 45.560), 22, .75),   # Boisé du Tremblay
    ((-73.880, 45.290), 40, .7),    # woods south of Beauharnois
    ((-73.600, 45.340), 38, .6),    # Saint-Constant / Saint-Isidore
]
# Historic roads, as chains of villages or (lon, lat) waypoints.
ROADS = [
    ['Beauharnois', 'Châteauguay', 'Kahnawà:ke', 'La Prairie', 'Longueuil', 'Boucherville', 'Varennes'],
    ['Longueuil', 'Chambly'],                          # Chemin de Chambly
    ['Repentigny', (-73.300, 45.835)],                 # Chemin du Roy, towards Québec
    ['Repentigny', 'Terrebonne', 'Saint-Eustache', 'Oka'],
]

SOURCE = """
import fs from 'node:fs';
import { mapProjection, polygons } from '../mapGeometry.js';
const read = name => JSON.parse(fs.readFileSync('../data/'+name,'utf8'));
const islands = read('hochelaga-target-islands-filtered.geojson');
const water = read('hochelaga-water-preview-v2.geojson');
const project = mapProjection(1400,900);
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


def hill(x, y, width, height, profile, rng):
    """Hachured hill drawn from a profile: a smooth ridge line, long close
    strokes on the shaded (east) slope and a few short ones on the lit side,
    the usual convention of engraved maps."""
    w, h = 16 * width, 8 * height
    control = [(x + u * w / 2, y - v * h) for u, v in PROFILES[profile]]
    # Catmull-Rom through the control points for a hand-drawn ridge.
    ridge = []
    pts = [control[0], *control, control[-1]]
    for k in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[k - 1], pts[k], pts[k + 1], pts[k + 2]
        for t in np.linspace(0, 1, 7, endpoint=False):
            ridge.append(tuple(.5 * ((2 * p1[c]) + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t
                                     + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t ** 3) for c in (0, 1)))
    ridge.append(control[-1])
    d = 'M' + ' L'.join(f'{fmt(px)} {fmt(py)}' for px, py in ridge)
    for k in range(1, len(ridge) - 1):
        (ax, ay), (px, py), (bx, by) = ridge[k - 1], ridge[k], ridge[k + 1]
        rise = y - py
        if rise < h * .12:
            continue
        shaded = by > ay  # descending to the east
        if not shaded and k % 3:
            continue
        drop = rise * (rng.uniform(.5, .75) if shaded else rng.uniform(.18, .3))
        d += f'M{fmt(px)} {fmt(py + .35)}l{fmt(drop * (.18 if shaded else -.12))} {fmt(drop)}'
    d += f'M{fmt(x - w * .62)} {fmt(y + .4)}h{fmt(w * .4)}M{fmt(x + w * .05)} {fmt(y + .8)}h{fmt(w * .5)}'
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
    waypoints = [w for chain in ROADS for w in chain if not isinstance(w, str)]
    lonlat = ([p[1] for p in PLACES] + [h[0] for h in HILLS] + [w[0] for w in WOODS] + waypoints
              + [n[1] for n in HILL_NAMES])
    source = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', SOURCE, json.dumps(lonlat)], cwd=HERE, encoding='utf-8'))
    points = iter(source['points'])
    place_points = [next(points) for _ in PLACES]
    hill_points = [next(points) for _ in HILLS]
    wood_points = [next(points) for _ in WOODS]
    waypoint_points = {tuple(w): next(points) for w in waypoints}
    hill_name_points = [next(points) for _ in HILL_NAMES]

    water = unary_union([polygon(p) for p in source['water']])
    islands = unary_union([polygon(p) for p in source['islands']])
    wet = unary_union([water, islands])
    land = EXTENT.intersection(box(*water.bounds)).difference(wet)
    usable = land.difference(wet.buffer(SHORE_CLEARANCE))
    rng = np.random.default_rng(SEED)

    # Distance to the water on a grid: drives the long lots and the roads.
    cell = 2.0
    ox, oy, ex, ey = EXTENT.bounds
    cols, rows = int((ex - ox) / cell), int((ey - oy) / cell)
    mx, my = np.meshgrid(ox + (np.arange(cols) + .5) * cell, oy + (np.arange(rows) + .5) * cell)
    dry = contains_xy(land, mx, my)
    inland = ndimage.distance_transform_edt(dry) * cell
    grad_y, grad_x = np.gradient(ndimage.gaussian_filter(inland, 1.5))

    def inward(x, y):
        c = min(cols - 1, max(0, int((x - ox) / cell)))
        r = min(rows - 1, max(0, int((y - oy) / cell)))
        n = np.array([grad_x[r, c], grad_y[r, c]])
        length = np.hypot(*n)
        return n / length if length > 1e-6 else None

    # Villages: church mark and name, with a clearing around them.
    villages = []
    clearings = []
    # Village marks keep a clear margin from the water, so a house never
    # sits on the shore or in the river.
    inland_margin = usable.buffer(-4)
    for name, (x, y) in zip(names, place_points):
        if not contains_xy(inland_margin, x, y):
            px, py = nearest_points(inland_margin, Point(x, y))[0].coords[0]
            dx, dy = px - x, py - y
            step = math.hypot(dx, dy) or 1
            x, y = px + dx / step, py + dy / step
        village = {'name': name, 'at': [round(x, 2), round(y, 2)]}
        if len(PLACES[len(villages)]) > 2:
            village['kind'] = PLACES[len(villages)][2]
        villages.append(village)
        clearings.append(box(x - 5, y - 5, x + 5 + len(name) * 3.2, y + 7))
    hills = []
    for (x, y), (_, width, height, profile) in zip(hill_points, HILLS):
        if contains_xy(usable, x, y):
            hills.append((x, y, hill(x, y, width, height, profile, rng)))
            clearings.append(box(x - 10 * width, y - 9 * height, x + 10 * width, y + 3))
    hill_names = []
    for (name, _), (x, y) in zip(HILL_NAMES, hill_name_points):
        hill_names.append({'name': name, 'at': [round(x, 2), round(y, 2)]})
        clearings.append(box(x - len(name) * 1.7, y - 3, x + len(name) * 1.7, y + 4))
    clear = unary_union(clearings)

    # Long lots: parallel strips running inland from the shore around each
    # parish. Their direction follows a smoothed shore line, so neighbouring
    # lots stay parallel instead of fanning round every cove; lots that would
    # cross, and runs too short to read as a seigneury, are left out.
    parishes = unary_union([Point(v['at']).buffer(PARISH_REACH) for v in villages])
    shore = usable.boundary.intersection(parishes).intersection(wet.buffer(SHORE_CLEARANCE + .6))
    shore_lines = [shore] if isinstance(shore, LineString) else [g for g in getattr(shore, 'geoms', []) if isinstance(g, LineString)]
    lots = []
    settled = []
    for line in shore_lines:
        if line.length < LOT_WIDTH * LOT_MIN_RUN:
            continue
        run, previous, misses = [], None, 0
        depth = rng.uniform(*LOT_DEPTH)
        def close_run():
            if len(run) >= LOT_MIN_RUN:
                for strip in run:
                    (x0, y0), (x1, y1) = strip.coords
                    lots.append((x0, y0, f'M{fmt(x0)} {fmt(y0)}L{fmt(x1)} {fmt(y1)}'))
                    settled.append(strip.buffer(2.2))
        for t in np.arange(LOT_WIDTH / 2, line.length, LOT_WIDTH):
            x, y = line.interpolate(t).coords[0]
            a = line.interpolate(max(0, t - LOT_SMOOTHING)).coords[0]
            b = line.interpolate(min(line.length, t + LOT_SMOOTHING)).coords[0]
            tx, ty = b[0] - a[0], b[1] - a[1]
            length = math.hypot(tx, ty)
            strip = None
            if length > 1e-6:
                nx, ny = -ty / length, tx / length
                # Point the strip inland, and only where it faces open water.
                if not contains_xy(usable, x + nx * 1.5, y + ny * 1.5):
                    nx, ny = -nx, -ny
                faces_water = contains_xy(water, x - nx * (SHORE_CLEARANCE + 3.5), y - ny * (SHORE_CLEARANCE + 3.5))
                reach = depth + rng.uniform(-.4, .4)
                end = (x + nx * reach, y + ny * reach)
                candidate = LineString([(x, y), end])
                on_land = contains_xy(usable, [x + nx * reach * f for f in (.15, .5, 1)],
                                      [y + ny * reach * f for f in (.15, .5, 1)]).all()
                if (faces_water and on_land and not candidate.intersects(clear)
                        and (previous is None or not candidate.intersects(previous))):
                    strip = candidate
            if strip is None:
                # One missing lot does not break a seigneury; two do.
                misses += 1
                if misses > 1:
                    close_run()
                    run, previous, misses = [], None, 0
                    depth = rng.uniform(*LOT_DEPTH)
                continue
            run.append(strip)
            previous, misses = strip, 0
        close_run()
    blocked = unary_union([clear, *settled])

    # Woods: where real forests stand, plus a few scattered stands.
    noise = value_noise(rng, 55)
    detail = value_noise(rng, 12)
    minx, miny, maxx, maxy = usable.bounds
    xs = np.arange(minx, maxx, TREE_SPACING)
    ys = np.arange(miny, maxy, TREE_SPACING * .86)
    gx, gy = np.meshgrid(xs, ys)
    gx = gx + (np.arange(len(ys))[:, None] % 2) * TREE_SPACING / 2 + rng.uniform(-1, 1, gx.shape) * TREE_SPACING * .3
    gy = gy + rng.uniform(-1, 1, gy.shape) * TREE_SPACING * .3
    gx, gy = gx.ravel(), gy.ravel()
    density = np.zeros_like(gx)
    for (wx, wy), (_, radius, strength) in zip(wood_points, WOODS):
        # Each wood is a stretched, tilted stand rather than a round patch.
        angle, stretch = rng.uniform(0, math.pi), rng.uniform(1.3, 1.9)
        dx, dy = gx - wx, gy - wy
        u = (dx * math.cos(angle) + dy * math.sin(angle)) / (radius * 1.5 * math.sqrt(stretch))
        v = (-dx * math.sin(angle) + dy * math.cos(angle)) / (radius * 1.5 / math.sqrt(stretch))
        density = np.maximum(density, strength * np.exp(-(u * u + v * v)))
    scattered = .64 * np.clip(1.1 - np.hypot(gx - CORE.x, gy - CORE.y) / 900, 0, 1)
    density = np.maximum(density, scattered)
    # Noise breaks the edges up so woods never read as round blobs.
    texture = .7 * noise(gx, gy) + .3 * detail(gx, gy)
    # Soft threshold: trees thin out towards the edge of a wood instead of
    # stopping at a hard outline.
    score = density * (.25 + 1.1 * texture)
    t = np.clip((score - .4) / .3, 0, 1)
    keep = rng.random(gx.shape) < t * t * (3 - 2 * t) * .9
    gx, gy = gx[keep], gy[keep]
    inside = contains_xy(usable, gx, gy) & ~contains_xy(blocked, gx, gy)
    gx, gy = gx[inside], gy[inside]
    # Drop lone trees so every wood reads as a stand.
    tree_index = cKDTree(np.column_stack([gx, gy]))
    neighbours = np.array([len(n) for n in tree_index.query_ball_point(np.column_stack([gx, gy]), 7.5)])
    gx, gy = gx[neighbours >= 4], gy[neighbours >= 4]
    order = np.argsort(gy)  # draw back to front
    trees = [(x, y, tree(x, y, rng)) for x, y in zip(gx[order], gy[order])]

    # Roads: least-cost tracks over land, preferring to stay a little inland.
    cost = np.where(dry, 1 + 4 * np.exp(-inland / 6) + .03 * np.maximum(0, inland - 20), 4000)
    lookup = {v['name']: v['at'] for v in villages}
    def at(stop):
        return lookup[stop] if isinstance(stop, str) else waypoint_points[tuple(stop)]
    roads = []
    for chain in ROADS:
        for a, b in zip(chain, chain[1:]):
            line = route(at(a), at(b), cost, (ox, oy), cell)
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
        'fields': tiled(lots),
        'hills': [d for _, _, d in hills],
        'roads': roads,
        'villages': villages,
        'hillNames': hill_names,
    }
    OUTPUT.write_text(
        '// Generated by textureGenerate/generateLandOrnaments.py; regenerate after changing geography.\n'
        '// Engraved woods, long lots, hills, roads and villages on the mainland, in map units.\n'
        'export default ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    VILLAGES_OUTPUT.write_text(
        '// Generated by textureGenerate/generateLandOrnaments.py, with landOrnaments.js.\n'
        '// The villages and communities on the mainland, in map units, once more in a\n'
        '// file of their own: the names of the islands keep clear of theirs from the\n'
        '// start (IslandLabelLayer.jsx), and landOrnaments.js is large and comes later.\n'
        'export default [\n'
        + ''.join('  ' + json.dumps(village, ensure_ascii=False) + ',\n' for village in villages)
        + '];\n', encoding='utf-8')
    print(f'{len(trees)} trees, {len(lots)} lots, {len(hills)} hills, {len(roads)} roads, '
          f'{len(villages)} villages; {OUTPUT.stat().st_size} bytes')


if __name__ == '__main__':
    generate()
