"""Finds positions for the historic landmarks and their names (mapOrnaments.js).

Each drawing and its name must sit fully on land, at least a map unit from any
coast, clear of island names, village marks and names, river and lake names,
and of each other. A landmark moves only as far as needed from its
OpenStreetMap point (MARKS below). Prints the lines to paste into
data/mapOrnaments.js (landmarks and landNames).

Run from stylizedMapPreview/:  python textureGenerate/placeLandmarks.py
Needs shapely (pip install shapely) and node (to read data/riverNames.js).
"""
import json, math, subprocess
from pathlib import Path
from shapely.geometry import shape, box, Point, LineString
from shapely.ops import unary_union, transform
from shapely.prepared import prep

S = str(Path(__file__).resolve().parent.parent) + '/'
W, H, PAD = 1400, 900, 90
B = dict(west=-74.0009248, east=-73.4039926, south=45.3453023, north=45.7576752)
lf = math.cos((B['north'] + B['south']) / 2 * math.pi / 180)
sx, sy = (B['east'] - B['west']) * lf, B['north'] - B['south']
SC = min((W - 2 * PAD) / sx, (H - 2 * PAD) / sy)
LEFT, TOP = (W - sx * SC) / 2, (H - sy * SC) / 2
def P(lon, lat): return (LEFT + (lon - B['west']) * lf * SC, TOP + (B['north'] - lat) * SC)
def INV(x, y): return (B['west'] + (x - LEFT) / (lf * SC), B['north'] - (y - TOP) / SC)

water = unary_union([transform(lambda x, y, z=None: P(x, y), shape(f['geometry'])).buffer(0)
                     for f in json.load(open(S + 'data/hochelaga-water-preview-v2.geojson'))['features']])
water_p = prep(water)
coast = water.boundary

isl = json.load(open(S + 'data/hochelaga-target-islands-filtered.geojson'))['features'] + \
      json.load(open(S + 'data/hochelaga-extra-islands.geojson'))['features']
# Island name footprints near their anchors (names keep a fixed screen size;
# this is about their size at zoom ~2.6 on a large screen, ~1.2 px per unit).
names = []
# Small islands whose name always sits beside them on a leader (never on the
# island), so their landmarks may use the island itself.
NAME_BESIDE = {'sainte-helene'}
for f in isl:
    p = f['properties']
    if p.get('referenceLon') is None or p.get('projectIslandId') in NAME_BESIDE: continue
    x, y = P(p['referenceLon'], p['referenceLat'])
    w = len(p.get('projectName', '')) * 6.5 / (1.2 * 2.6) / 2 + 1
    names.append(box(x - w, y - 3, x + w, y + 3))
_land = open(S + 'data/landOrnaments.js', encoding='utf-8').read()
places = json.loads(_land[_land.index('{'):_land.rindex('}') + 1])
for v in places['villages']:
    x, y = v['at']
    names.append(box(x - 3, y - 3, x + 3 + len(v['name']) * 6 / (1.2 * 2.6), y + 3))
for v in places['hillNames']:
    x, y = v['at']; w = len(v['name']) * 6 / (1.2 * 2.6) / 2
    names.append(box(x - w, y - 2.5, x + w, y + 2.5))
# River names (RiverNames.jsx): their curves, as wide as the lettering.
rivers = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import { waterways } from './data/riverNames.js'; console.log(JSON.stringify(waterways))"], cwd=S, encoding='utf-8'))
for r in rivers:
    pts = [P(*q) for q in r['points']]
    line = LineString(pts)
    font = line.length * 1.02 * r.get('size', 1) / len(r['name'])
    names.append(line.buffer(font * .7))
blocked = prep(unary_union(names))

FOOT = {  # symbol extents in symbol units (x0, y0, x1, y1), scaled by size/10
    'windmill': (-4.7, -11.1, 4.7, .3), 'watermill': (-5.7, -7.5, 5.7, 1.5),
    'towers': (-5.7, -9.3, 5.7, .1), 'ruin': (-5.9, -7, 5.5, .1),
    'village': (-5.5, -6.6, 5.5, .7), 'manor': (-5.9, -7.2, 5.9, .1),
    'fort4': (-5.7, -10.1, 5.7, .1), 'stonefort': (-6.4, -7.7, 6.4, .1), 'millruin': (-5.7, -2.5, 5.9, 1.5),
    'biosphere': (-5.7, -9.1, 5.7, .1), 'stadium': (-6.1, -10.3, 6.1, .1), 'arsenal': (-6.3, -7.5, 6.6, .1),
    'ramezay': (-6.3, -7.3, 5.9, .1),
    # Added Dec 7: present-day landmarks and the town vignettes.
    'habitat': (-6, -5.8, 5.6, .1), 'clocktower': (-2.4, -10.3, 2.4, .1), 'airport': (-6.4, -8.8, 6.4, .8),
    'skyline': (-7.1, -12.7, 7.1, .1), 'rowhouses': (-6.2, -4.4, 6.2, .1), 'suburb': (-6.2, -5.4, 6.2, .1),
    # Added Dec 15 (Liz's list): today's infrastructure.
    'powerstation': (-5, -5.7, 5, .1), 'wastewater': (-6.6, -4.6, 6.6, .1), 'refinery': (-6.6, -10.4, 6.6, .1),
    'containerport': (-6.6, -6.9, 6.6, .9), 'seaway': (-6.8, -5.6, 7.0, .9),
}
MARGIN = 1.0

def footprint(sym, size, x, y):
    x0, y0, x1, y1 = FOOT[sym]; k = size / 10
    return box(x + x0 * k, y + y0 * k, x + x1 * k, y + y1 * k)

def name_box(name, cx, cy, vertical=False):
    w = 1.223 * len(name) * .89 / 2 + .4
    # vertical: the name runs up the map (along a narrow north-south island).
    return box(cx - .9, cy - w, cx + .9, cy + w) if vertical else box(cx - w, cy - .9, cx + w, cy + .9)

def on_land(geom, margin=MARGIN):
    g = geom.buffer(margin)
    return not water_p.intersects(g)

def name_spots(name, sym, size, x, y):
    x0, y0, x1, y1 = FOOT[sym]; k = size / 10
    w = 1.223 * len(name) * .89 / 2 + .4
    # Right next to the drawing first, then further out (past a narrow
    # island's coast and its channel), nearest spots first.
    for gap in (1, 3, 5, 7, 10, 13):
        yield 'below', x, y + y1 * k + .5 + gap
        yield 'above', x, y + y0 * k - .5 - gap
        yield 'right', x + x1 * k + w + gap, y + (y0 + y1) * k / 2
        yield 'left', x + x0 * k - w - gap, y + (y0 + y1) * k / 2
    # Running up the map beside the drawing (marks with vertical_name only).
    for gap in (.8, 2, 3.5):
        for dy in (0, -w / 2, w / 2):
            yield 'up-right', x + x1 * k + .9 + gap, y + (y0 + y1) * k / 2 + dy
            yield 'up-left', x + x0 * k - .9 - gap, y + (y0 + y1) * k / 2 + dy

# Each taken shape keeps the eras it is drawn in: marks of different eras
# never show together, so they may overlap. Original: every mark blocked
# every other.
taken = []
ALL_ERAS = ('1535', 'nf', 'today')
current_eras = set(ALL_ERAS)
def free(g): return not blocked.intersects(g) and not any(
    g.intersects(t) for t, eras in taken if eras & current_eras)

_inner_water = {}
def in_water(geom, margin=.6):
    # The shrunken water is computed once per margin (it is slow to build).
    if margin not in _inner_water:
        _inner_water[margin] = prep(water.buffer(-margin))
    return _inner_water[margin].contains(geom)

def fixed_name(mark):
    # A name with fixed points (name_points in MARKS) may sit in the water, as
    # long as it is fully in it: it never crosses a coast.
    line = LineString([P(*q) for q in mark['name_points']])
    return line.buffer(.9)

def place(mark):
    ox, oy = P(*mark['at'])
    best = None
    # max_move (map units): give up rather than move a landmark off its island.
    for r in [0] + [1.2 * i for i in range(1, 22) if 1.2 * i <= mark.get('max_move', 99)]:
        for a in range(0, 360, 15 if r else 360):
            x, y = ox + r * math.cos(math.radians(a)), oy + r * math.sin(math.radians(a))
            fp = footprint(mark['symbol'], mark['size'], x, y)
            # margin: distance kept from the coast (narrow islands may use less).
            if not on_land(fp, mark.get('margin', MARGIN)) or not free(fp.buffer(.5)): continue
            # A town vignette has no name.
            if not mark.get('name'):
                best = (r, x, y, 'none', x, y, fp, fp); break
            if 'name_points' in mark:
                nb = fixed_name(mark)
                if (on_land(nb, .6) or in_water(nb)) and free(nb) and not nb.intersects(fp.buffer(.5)):
                    cx, cy = nb.centroid.x, nb.centroid.y
                    best = (r, x, y, 'fixed', cx, cy, fp, nb); break
                continue
            for side, cx, cy in name_spots(mark['name'], mark['symbol'], mark['size'], x, y):
                vertical = side.startswith('up')
                if vertical and not mark.get('vertical_name'): continue
                if not vertical and mark.get('vertical_name') == 'only': continue
                nb = name_box(mark['name'], cx, cy, vertical)
                # name_in_water: the name may also lie fully in the water.
                ok = on_land(nb, .6) or (mark.get('name_in_water') and in_water(nb))
                if ok and free(nb) and not nb.intersects(fp):
                    best = (r, x, y, side, cx, cy, fp, nb); break
            if best: break
        if best: break
    return best

# OpenStreetMap (Nominatim) points; Hochelaga at its commemorative stone.
MARKS = [
  {"id": "pointe-du-moulin", "symbol": "windmill", "size": 6, "at": [-73.85826, 45.36631], "name": "Pointe-du-Moulin", "name_points": [[-73.84886, 45.36373], [-73.84068, 45.36316], [-73.8325, 45.36373]]},
  {"id": "hochelaga", "symbol": "village", "size": 7, "at": [-73.577, 45.5045], "name": "Hochelaga"},
  {"id": "fort-montagne", "symbol": "towers", "size": 6.5, "at": [-73.58573, 45.49392], "name": "Fort de la Montagne"},
  # Fort Senneville: placed by hand on its real point (Dec 7). The drawing (and
  # the New France stonefort) covers the point and may touch the shore, so the
  # usual one-unit margin is dropped: base at [-73.9715, 45.42569] in
  # data/mapOrnaments.js. A rerun puts it 0.3 km inland again; keep the hand spot.
  # Landmarks still drawn away from their point (the other shore buildings)
  # carry a "site" in data/mapOrnaments.js: a circle on the real point.
  {"id": "senneville", "symbol": "ruin", "size": 6.5, "at": [-73.97428, 45.42586], "name": "Fort Senneville"},
  {"id": "sault-au-recollet", "symbol": "watermill", "size": 6.5, "at": [-73.66111, 45.57488], "name": "Sault-au-Récollet"},
  {"id": "pointe-claire", "symbol": "windmill", "size": 6, "at": [-73.82559, 45.42509], "name": "Moulin de Pointe-Claire"},
  {"id": "ile-des-moulins", "symbol": "watermill", "size": 6.5, "at": [-73.63985, 45.69369], "name": "Île-des-Moulins"},
  {"id": "pointe-aux-trembles", "symbol": "windmill", "size": 6, "at": [-73.49235, 45.6345], "name": "Moulin de Pointe-aux-Trembles"},
  {"id": "le-ber-le-moyne", "symbol": "manor", "size": 6.5, "at": [-73.66636, 45.42999], "name": "Maison Le Ber-Le Moyne"},
  {"id": "ramezay", "symbol": "ramezay", "size": 6, "at": [-73.55317, 45.50876], "name": "Château Ramezay"},
  # Biosphère: placed by hand between the fort and the island's name (the
  # island name sits at the reference point, see NAME_BESIDE): its drawing at
  # [-73.53307, 45.51552] and its name, letters closer, at [-73.53643, 45.5173]
  # in data/mapOrnaments.js. Its fixed name points here keep a rerun in place.
  # Original: "at": [-73.53143, 45.51409], name placed by the script.
  {"id": "biosphere", "symbol": "biosphere", "size": 4.5, "at": [-73.53307, 45.51552], "name": "Biosphère",
   "name_points": [[-73.53643, 45.51512], [-73.53678, 45.5173], [-73.53643, 45.51948]], "max_move": 2, "margin": .5, "vertical_name": "only"},
  {"id": "fort-sainte-helene", "symbol": "arsenal", "size": 4.5, "at": [-73.53597, 45.51985], "name": "Fort de l’Île Sainte-Hélène",
   # Fixed in the channel south of the Jacques-Cartier bridge: this script does
   # not know the bridges, and its own spot ran across it. Original: name_in_water.
   "name_points": [[-73.54093, 45.5023], [-73.54128, 45.5114], [-73.54093, 45.5205]], "max_move": 14, "margin": .6, "vertical_name": "only"},
  {"id": "stade-olympique", "symbol": "stadium", "size": 6.5, "at": [-73.55165, 45.5578], "name": "Stade olympique"},
]
# Added Dec 7 (eras: today only). Present-day landmarks (OpenStreetMap /
# Wikipedia points), then unnamed vignettes standing for built-up areas:
# downtown towers, rows of plexes, suburban houses.
MARKS += [
  {"id": "habitat-67", "symbol": "habitat", "size": 4, "at": [-73.5437, 45.4997], "name": "Habitat 67", "name_in_water": True, "max_move": 16, "margin": .3, "eras": ["today"]},
  {"id": "tour-horloge", "symbol": "clocktower", "size": 4.5, "at": [-73.5458, 45.5125], "name": "Tour de l’Horloge", "name_in_water": True, "max_move": 10, "margin": .6, "eras": ["today"]},
  {"id": "aeroport", "symbol": "airport", "size": 6.5, "at": [-73.7408, 45.4706], "name": "Aéroport Montréal-Trudeau", "eras": ["today"]},
  {"id": "centre-ville", "symbol": "skyline", "size": 9, "at": [-73.5690, 45.5015], "eras": ["today"]},
  {"id": "plateau", "symbol": "rowhouses", "size": 8, "at": [-73.5800, 45.5260], "eras": ["today"]},
  {"id": "verdun", "symbol": "rowhouses", "size": 8, "at": [-73.5700, 45.4580], "eras": ["today"]},
  {"id": "ahuntsic", "symbol": "rowhouses", "size": 8, "at": [-73.6600, 45.5530], "eras": ["today"]},
  {"id": "laval-des-rapides", "symbol": "rowhouses", "size": 8, "at": [-73.7000, 45.5550], "eras": ["today"]},
  {"id": "saint-laurent", "symbol": "suburb", "size": 8, "at": [-73.6950, 45.5050], "eras": ["today"]},
  {"id": "pointe-claire-town", "symbol": "suburb", "size": 8, "at": [-73.8000, 45.4600], "eras": ["today"]},
  {"id": "pierrefonds", "symbol": "suburb", "size": 8, "at": [-73.8600, 45.4900], "eras": ["today"]},
  {"id": "montreal-nord", "symbol": "suburb", "size": 8, "at": [-73.6100, 45.6000], "eras": ["today"]},
  {"id": "chomedey", "symbol": "suburb", "size": 8, "at": [-73.7500, 45.5400], "eras": ["today"]},
  {"id": "laval-est", "symbol": "suburb", "size": 8, "at": [-73.6500, 45.6250], "eras": ["today"]},
]
# Added Dec 15 (eras: today only), from Liz's notes: the infrastructure of
# the archipelago today. Points: Wikipedia (the generating station; drawn on the Montréal end of its dam, which
# data/mapOrnaments.js draws across the river as a 'dam' in bridges) and the
# places' addresses (the wastewater plant, 12001 boul. Maurice-Duplessis;
# the Montréal-Est refinery; the port's container terminals by Viau; the
# Saint-Lambert lock of the Seaway on the south shore).
MARKS += [
  {"id": "centrale-rdp", "symbol": "powerstation", "size": 5.5, "at": [-73.6512, 45.5852], "name": "Centrale de la Rivière-des-Prairies", "max_move": 10, "eras": ["today"]},
  {"id": "jean-r-marcotte", "symbol": "wastewater", "size": 5.5, "at": [-73.5108, 45.6735], "name": "Station Jean-R.-Marcotte", "max_move": 14, "eras": ["today"]},
  {"id": "raffinerie", "symbol": "refinery", "size": 5.5, "at": [-73.513, 45.640], "name": "Raffinerie de Montréal-Est", "max_move": 14, "eras": ["today"]},
  {"id": "port", "symbol": "containerport", "size": 5.5, "at": [-73.5265, 45.5655], "name": "Port de Montréal", "max_move": 14, "margin": .5, "eras": ["today"]},
  {"id": "voie-maritime", "symbol": "seaway", "size": 5.5, "at": [-73.5113, 45.5000], "name": "Voie maritime du Saint-Laurent", "max_move": 16, "margin": .5, "name_in_water": True, "eras": ["today"]},
]
# Eras of the earlier marks, as in data/mapOrnaments.js.
EARLIER_ERAS = {'hochelaga': ['1535'], 'fort-montagne': ['today'], 'senneville': ['today'],
  'sault-au-recollet': ['nf'], 'biosphere': ['today'], 'fort-sainte-helene': ['today'], 'stade-olympique': ['today']}
marks = MARKS
out = []
for m in marks:
    current_eras = set(m.get('eras') or EARLIER_ERAS.get(m['id'], ['nf', 'today']))
    res = place(m)
    if not res:
        print('NO SPOT', m['id']); out.append(None); continue
    r, x, y, side, cx, cy, fp, nb = res
    taken += [(fp.buffer(1), current_eras), (nb.buffer(.6), current_eras)]
    lon, lat = INV(x, y); nlon, nlat = INV(cx, cy)
    print(f"{m['id']:22s} moved {r:4.1f} units  name {side:5s}")
    out.append(dict(id=m['id'], side=side, at=[round(lon, 5), round(lat, 5)], name=m.get('name'), nameAt=[round(nlon, 5), round(nlat, 5)],
                    box=list(fp.bounds), nameBox=list(nb.bounds)))
print()
for m, p in zip(marks, out):
    if p: print(f"  {{ id: '{m['id']}', symbol: '{m['symbol']}', at: [{p['at'][0]},{p['at'][1]}], size: {m['size']} }},")
print()
for p in out:
    if p and p['name']: print(f"    ['{p['name']}', [{p['nameAt'][0]},{p['nameAt'][1]}]]," + ("  // up" if p['side'].startswith('up') else ""))
