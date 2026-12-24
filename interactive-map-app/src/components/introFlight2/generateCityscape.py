"""Paper town, parks and moving things for the intro flight (Dec 18).

Writes cityscape.generated.js next to this script. Run from
interactive-map-app:  python3 src/components/introFlight2/generateCityscape.py
Needs numpy and Pillow. Reads public/intro/v2/land-mask.png (the chart's land)
and campath.json (the camera path, written by dumpCameraPath.mjs).

Coordinates are km east/south of the Montréal anchor (channels.js).
"""
import json, math, os, random
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
M = np.array(Image.open(os.path.join(ROOT, 'public', 'intro', 'v2', 'land-mask.png')).convert('L'))
EAST, NORTH = 77.8663024839, 111.195
KM = 1745.99252 / NORTH
ORIGIN = (764.1392922083269, 504.97912138950085)
random.seed(1218)


def xy(lon, lat):
    return ((lon + 73.65) * EAST, (45.52 - lat) * NORTH)


def land(x, z):
    u = int((ORIGIN[0] + KM * x) * 2)
    v = int((ORIGIN[1] + KM * z) * 2)
    return 0 <= u < M.shape[1] and 0 <= v < M.shape[0] and M[v, u] > 127


def inland(x, z, margin):
    """Land here and all around, margin km away."""
    if not land(x, z):
        return False
    for k in range(8):
        a = k * math.pi / 4
        if not land(x + margin * math.cos(a), z + margin * math.sin(a)):
            return False
    return True


# Landmarks and things to keep clear of: centre, radius (km).
# Dec 19: the Stade and the refinery left the flight, so their ground is
# open to the town again. (8.08, 3.00) is Habitat 67's old place.
KEEP_CLEAR = [
    ((9.61, -5.05), .80),   # Port
    ((9.97, -4.87), .62),   # Port: the container terminal on the shore
    ((8.08, 3.00), .45),    # Habitat 67 (old place)
    ((10.84, -17.07), .55), # Station Jean-R.-Marcotte
    ((-.12, -7.24), .3),    # Centrale de la Rivière-des-Prairies
]
CARTIER = (8.4796, -0.1557, -.205)  # centre x, z and yaw of the bridge


def near_bridge(x, z, width=.16):
    cx, cz, yaw = CARTIER
    ux, uz = math.cos(yaw), -math.sin(yaw)
    dx, dz = x - cx, z - cz
    along = dx * ux + dz * uz
    across = -dx * uz + dz * ux
    return abs(along) < 2.4 and abs(across) < width


def clear(x, z):
    if near_bridge(x, z):
        return False
    return all(math.hypot(x - c[0], z - c[1]) > r for c, r in KEEP_CLEAR)


# Parks: centre, radius. Parc Maisonneuve and the Jardin botanique, beside
# the Stade; the Promenade Bellerive on the shore before Montréal-Est.
PARKS = [((7.02, -4.78), .62), ((10.02, -8.05), .42)]


def in_park(x, z):
    return any(math.hypot(x - c[0], z - c[1]) < r for c, r in PARKS)


# The camera: when a place first comes near what it looks at.
PATH = json.load(open(os.path.join(HERE, 'campath.json')))
# Dec 19: the low flight now goes on round the island's east end and up the
# Rivière des Prairies to the dam, and climbs from there (it ended at 20.3,
# climbing from 20.5 to 22.9; the town only stood from Cartier to the port).
LOW_END = 27.9


def first_seen(x, z, look=2.6, eye=1.9):
    for t, ex, ey, ez, lx, lz in PATH:
        if t < 13.4 or t > LOW_END:
            continue
        if math.hypot(x - lx, z - lz) < look or math.hypot(x - ex, z - ez) < eye:
            return t
    return None


def path_distance(x, z):
    """How close the low flight's camera comes (km), or where it looks."""
    best = 99.
    for t, ex, ey, ez, lx, lz in PATH:
        if 13.4 <= t <= LOW_END + .2:
            best = min(best, math.hypot(x - ex, z - ez), .8 * math.hypot(x - lx, z - lz))
    return best


def noise(x, z):
    """Smooth 0..1 value noise, so the town comes in neighbourhoods."""
    def h(i, j):
        n = math.sin(i * 127.1 + j * 311.7) * 43758.5453
        return n - math.floor(n)
    i, j = math.floor(x), math.floor(z)
    u, v = x - i, z - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v


# Montréal's street grid runs along the river (about 7 degrees east of north
# here) and across it.
ANGLE = math.atan2(.117, -.993)  # along the river, measured like a yaw
AX = (math.sin(ANGLE), -math.cos(ANGLE))     # along: x, z
CX = (math.cos(ANGLE), math.sin(ANGLE))      # across
BLOCK_ALONG, BLOCK_ACROSS, STREET = .21, .085, .032

houses, trees, spires = [], [], []
X0, X1, Z0, Z1 = -1.5, 13.2, -18.8, .35  # Dec 19; was 5.7, 10.5, -13.3, .35
# Block grid in (along, across) coordinates covering the box.
corners = [(X0, Z0), (X1, Z0), (X0, Z1), (X1, Z1)]
alongs = [x * AX[0] + z * AX[1] for x, z in corners]
acrosses = [x * CX[0] + z * CX[1] for x, z in corners]
a = min(alongs)
blocks = []
while a < max(alongs):
    c = min(acrosses)
    while c < max(acrosses):
        bx = (a + BLOCK_ALONG / 2) * AX[0] + (c + BLOCK_ACROSS / 2) * CX[0]
        bz = (a + BLOCK_ALONG / 2) * AX[1] + (c + BLOCK_ACROSS / 2) * CX[1]
        if X0 <= bx <= X1 and Z0 <= bz <= Z1:
            blocks.append((a, c, bx, bz))
        c += BLOCK_ACROSS + STREET
    a += BLOCK_ALONG + STREET

for a, c, bx, bz in blocks:
    if not inland(bx, bz, .14) or not clear(bx, bz) or in_park(bx, bz):
        continue
    # Only around the low flight (Dec 18, afternoon): dense near it, in
    # neighbourhoods (noise), thinning out gradually to nothing about 2.4 km
    # from the camera's path, so the town has no hard edge. Before: blocks
    # far from the flight were kept too (7%), to be seen from the climb,
    # and the town ended in a line.
    density = noise(bx * .9, bz * .9)
    near = path_distance(bx, bz)
    keep = max(0., min(1., 1 - (near - .7) / 1.7)) * (.3 + .45 * density)
    seen = first_seen(bx, bz)
    # Dec 19: thinner along the new stretch past the port (the camera is
    # higher there and the stretch is long), to keep the triangle count down.
    if seen is not None and seen > 19.3:
        keep *= .42
    if seen is None or random.random() > keep:
        continue
    lod = 1 if random.random() < .45 else 0  # 1: also on phones
    # Houses along both long sides of the block.
    for side in (-1, 1):
        u = .006
        while u < BLOCK_ALONG - .02:
            w = random.choice([.024, .028, .032, .036, .046])
            if u + w > BLOCK_ALONG:
                break
            if random.random() < .12:  # a gap: a yard, a lane
                u += w
                continue
            d = random.uniform(.026, .034)
            off = c + BLOCK_ACROSS / 2 + side * (BLOCK_ACROSS / 2 - d / 2 - .002)
            mid = a + u + w / 2
            x = mid * AX[0] + off * CX[0]
            z = mid * AX[1] + off * CX[1]
            if land(x, z) and clear(x, z):
                tall = random.random()
                h = .022 if tall < .55 else .03 if tall < .85 else .042
                roof = 0 if random.random() < .72 else 1 if random.random() < .6 else 2  # flat plex, pitched, mansard
                houses.append([round(x, 4), round(z, 4), w, round(d, 4), h, roof, lod])
            u += w + .002
    # Now and then a church with its steeple (Montréal's skyline of spires).
    if random.random() < .045 and all(math.hypot(bx - s[0], bz - s[1]) > .9 for s in spires):
        spires.append([round(bx, 4), round(bz, 4), round(random.uniform(.11, .15), 3)])
    # Street trees at some corners.
    if random.random() < .35:
        tx = (a - STREET / 2) * AX[0] + (c - STREET / 2) * CX[0]
        tz = (a - STREET / 2) * AX[1] + (c - STREET / 2) * CX[1]
        if land(tx, tz) and clear(tx, tz):
            trees.append([round(tx, 4), round(tz, 4), round(random.uniform(.016, .024), 4), 0])

# Keep houses clear of the spires' churches.
houses = [h for h in houses if all(math.hypot(h[0] - s[0], h[1] - s[1]) > .07 for s in spires)]

for (cx, cz), r in PARKS:
    n = int(320 * r * r / .38)
    for _ in range(n * 3):
        if n <= 0:
            break
        ang, rad = random.uniform(0, 2 * math.pi), r * math.sqrt(random.random())
        x, z = cx + rad * math.cos(ang), cz + rad * math.sin(ang)
        # Clumps: skip some open lawns.
        if noise(x * 6, z * 6) < .33:
            continue
        if not inland(x, z, .03) or not clear(x, z):
            continue
        trees.append([round(x, 4), round(z, 4), round(random.uniform(.022, .042), 4), 1 if random.random() < .5 else 0])
        n -= 1

# When each thing rises: as the low flight comes near it, a little after
# its neighbours further from the camera (a ripple ahead of the flight).
def rise(x, z):
    return round(max(13.6, first_seen(x, z) - .35) + random.uniform(0, .3), 2)


# When it folds back into the chart (Dec 18, afternoon): once the camera
# has gone past it (it is 0.25 km behind), unseen; and as the camera climbs
# away from the river, whatever still stands folds back, the furthest first
# and the nearest last, so the town is gone before the whole map shows.
CLIMB = (28.0, 30.4)  # Dec 19; was (20.5, 22.9)
_CLIMB_EYE = next((ex, ez) for t, ex, ey, ez, lx, lz in PATH if t >= CLIMB[0])


def leave(x, z, risen):
    for t, ex, ey, ez, lx, lz in PATH:
        if t < risen + 1.4 or t >= CLIMB[0]:
            continue
        fx, fz = lx - ex, lz - ez
        n = math.hypot(fx, fz) or 1
        if ((x - ex) * fx + (z - ez) * fz) / n < -.25:
            return round(t, 2)
    far = math.hypot(x - _CLIMB_EYE[0], z - _CLIMB_EYE[1])
    k = 1 - min(1, far / 9.0)  # far: 0, near: 1
    return round(CLIMB[0] + k * (CLIMB[1] - CLIMB[0]) + random.uniform(0, .15), 2)


for items in (houses, trees, spires):
    keep = []
    for item in items:
        if first_seen(item[0], item[1]) is None:
            continue
        r = rise(item[0], item[1])
        item += [r, leave(item[0], item[1], r)]
        keep.append(item)
    items[:] = keep

# A laker coming up the river towards the camera as it passes the port,
# and going by on its right (stays in the water).
SHIP = [(12.55, -12.1), (12.05, -10.6), (11.62, -9.1), (11.85, -7.6)]
for (x0, z0), (x1, z1) in zip(SHIP, SHIP[1:]):
    for s in np.linspace(0, 1, 30):
        x, z = x0 + (x1 - x0) * s, z0 + (z1 - z0) * s
        assert not land(x, z), ('ship on land', x, z)

data = {
    'note': 'Generated by generateCityscape.py (Dec 18). km east/south of the anchor.',
    'house': '[x, z, width, depth, height, roof 0 flat/1 pitched/2 mansard, on phones, rises at (s), folds back at (s)]',
    'tree': '[x, z, size, on phones, rises at, folds back at]',
    'spire': '[x, z, height, rises at, folds back at]',
    'angle': round(ANGLE, 5),
    'houses': houses,
    'trees': trees,
    'spires': spires,
    'ship': {'path': [list(p) for p in SHIP], 'time': [16.9, 22.1]},  # Dec 19: 0.7 s later
}
with open(os.path.join(HERE, 'cityscape.generated.js'), 'w', newline='\n') as f:
    f.write('// Generated by generateCityscape.py (Dec 18). Do not edit by hand.\n')
    f.write('export default ' + json.dumps(data, separators=(',', ':')) + '\n')
print(len(houses), 'houses', len(trees), 'trees', len(spires), 'spires')
print('phones:', sum(h[6] for h in houses), 'houses', sum(t[3] for t in trees), 'trees')
starts = sorted(h[-2] for h in houses)
ends = sorted(h[-1] for h in houses)
print('rise from', starts[0], 'to', starts[-1], 'median', starts[len(starts) // 2])
print('fold back from', ends[0], 'to', ends[-1], 'median', ends[len(ends) // 2])
