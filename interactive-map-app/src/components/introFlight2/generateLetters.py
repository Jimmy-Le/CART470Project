"""Letter outlines for the intro's 3D names (Dec 19).

Writes letters.generated.json next to this script: the glyphs of IM Fell
English (public/intro/v2/fell.ttf, the chart's "Intro Fell") that the names
use, in three.js's typeface format, for TextGeometry. Run from
interactive-map-app:  python3 src/components/introFlight2/generateLetters.py
Needs fontTools. Add characters to CHARS if a new name needs them.
"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
FONT = TTFont(os.path.join(ROOT, 'public', 'intro', 'v2', 'fell.ttf'))
CHARS = ("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
         "àâçèéêëîïôûùÀÉÈ'’-.:, ")


TOLERANCE = 9  # font units (of 2048): IM Fell's rough edges are simplified


def simplify(points, tol):
    """Douglas-Peucker on a closed contour."""
    if len(points) < 4:
        return points
    def rdp(pts):
        (x0, y0), (x1, y1) = pts[0], pts[-1]
        dx, dy = x1 - x0, y1 - y0
        n = (dx * dx + dy * dy) ** .5 or 1
        best, idx = 0, 0
        for i in range(1, len(pts) - 1):
            d = abs(dy * (pts[i][0] - x0) - dx * (pts[i][1] - y0)) / n
            if d > best:
                best, idx = d, i
        if best <= tol:
            return [pts[0], pts[-1]]
        return rdp(pts[:idx + 1])[:-1] + rdp(pts[idx:])
    # Split at the point farthest from the first, so both halves are open.
    far = max(range(len(points)), key=lambda i: (points[i][0] - points[0][0]) ** 2 + (points[i][1] - points[0][1]) ** 2)
    out = rdp(points[:far + 1])[:-1] + rdp(points[far:] + [points[0]])[:-1]
    return out if len(out) >= 3 else points


class Outline(BasePen):
    """Records a glyph as straight-line contours (curves sampled, then simplified)."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.contours, self.cur, self.last = [], [], None

    def _moveTo(self, p):
        self.cur = [p]; self.last = p

    def _lineTo(self, p):
        self.cur.append(p); self.last = p

    def _qCurveToOne(self, c, p):
        (x0, y0) = self.last
        for k in (1, 2, 3, 4):
            t = k / 4
            self.cur.append(((1 - t) ** 2 * x0 + 2 * t * (1 - t) * c[0] + t * t * p[0],
                             (1 - t) ** 2 * y0 + 2 * t * (1 - t) * c[1] + t * t * p[1]))
        self.last = p

    def _curveToOne(self, c1, c2, p):
        (x0, y0) = self.last
        for k in (1, 2, 3, 4):
            t = k / 4
            m = 1 - t
            self.cur.append((m ** 3 * x0 + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t ** 3 * p[0],
                             m ** 3 * y0 + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t ** 3 * p[1]))
        self.last = p

    def _closePath(self):
        if self.cur:
            pts = self.cur[:-1] if self.cur[-1] == self.cur[0] else self.cur
            self.contours.append(simplify(pts, TOLERANCE))
        self.cur = []

    _endPath = _closePath

    @property
    def out(self):
        o = []
        for c in self.contours:
            o += ['m', round(c[0][0]), round(c[0][1])]
            for x, y in c[1:]:
                o += ['l', round(x), round(y)]
        return o


glyphset = FONT.getGlyphSet()
cmap = FONT.getBestCmap()
hmtx = FONT['hmtx']
glyphs = {}
for ch in CHARS:
    name = cmap.get(ord(ch))
    if name is None:
        print('missing', ch)
        continue
    pen = Outline(glyphset)
    glyphset[name].draw(pen)
    xs = pen.out
    nums = [v for v in xs if not isinstance(v, str)]
    glyphs[ch] = {'ha': hmtx[name][0], 'x_min': min(nums[0::2]) if nums else 0,
                  'x_max': max(nums[0::2]) if nums else 0, 'o': ' '.join(str(v) for v in xs)}

head, hhea = FONT['head'], FONT['hhea']
data = {
    'glyphs': glyphs, 'familyName': 'IM Fell English', 'ascender': hhea.ascent, 'descender': hhea.descent,
    'underlinePosition': -100, 'underlineThickness': 50,
    'boundingBox': {'xMin': head.xMin, 'yMin': head.yMin, 'xMax': head.xMax, 'yMax': head.yMax},
    'resolution': head.unitsPerEm, 'original_font_information': {'note': 'Subset by generateLetters.py (Dec 19). IM Fell, SIL OFL.'},
    'cssFontWeight': 'normal', 'cssFontStyle': 'normal',
}
with open(os.path.join(HERE, 'letters.generated.json'), 'w', newline='\n') as f:
    json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
print(len(glyphs), 'glyphs')
