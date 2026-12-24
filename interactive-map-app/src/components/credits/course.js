// The paper boat's course on the real St. Lawrence, in the main map's own
// coordinates (StylizedMapPreview: 1400 x 900, mapProjection() in
// stylizedMapPreview/mapGeometry.js). Downstream from Lac Saint-Louis past
// Ile Perrot, along the south shore of Montreal through the Lachine rapids,
// past the Vieux-Port and Ile Sainte-Helene, between Montreal and the
// Boucherville and Varennes islands, past Repentigny and off the north-east
// edge of the chart. Traced on the map by a path search through the water,
// then smoothed (Dec 8).
export const COURSE = [[433.4,891.1],[437.8,884.3],[442.1,877.5],[446.2,870.6],[450.1,863.5],[453.9,856.4],[457.8,849.3],[462.2,842.6],[467.3,836.3],[472.8,830.4],[478.7,824.9],[484.8,819.7],[491.2,814.7],[497.7,810.0],[504.4,805.4],[511.0,800.8],[517.4,795.9],[523.4,790.4],[529.1,784.7],[534.7,778.9],[540.6,773.3],[546.7,768.1],[553.1,763.2],[559.8,758.7],[566.6,754.4],[573.3,749.8],[579.7,744.9],[585.6,739.4],[591.3,733.7],[596.6,727.6],[601.8,721.4],[606.9,715.2],[612.2,709.0],[617.6,703.1],[623.4,697.4],[629.5,692.2],[636.2,687.6],[643.4,684.1],[651.2,681.9],[659.1,680.6],[667.1,679.5],[675.1,678.3],[683.1,677.0],[691.1,676.0],[699.1,675.3],[707.2,675.1],[715.3,675.2],[723.3,675.5],[731.4,676.2],[739.3,677.5],[747.1,679.7],[754.6,682.6],[762.0,686.0],[769.3,689.4],[776.9,692.1],[784.8,693.7],[792.9,694.3],[800.9,693.8],[808.8,692.1],[816.2,689.0],[823.1,684.8],[829.4,679.8],[835.4,674.3],[841.3,668.8],[847.3,663.4],[853.4,658.1],[859.8,653.2],[866.6,648.9],[873.8,645.2],[881.3,642.3],[888.9,639.6],[896.3,636.4],[903.1,632.0],[909.1,626.6],[914.0,620.2],[917.6,613.0],[919.2,605.1],[918.6,597.1],[916.4,589.3],[913.8,581.7],[912.4,573.8],[912.3,565.7],[911.6,557.6],[909.5,549.9],[906.4,542.4],[903.0,535.1],[900.1,527.6],[898.1,519.8],[897.1,511.8],[897.2,503.7],[898.8,495.8],[901.7,488.3],[905.7,481.2],[910.2,474.5],[914.7,467.9],[919.1,461.1],[923.0,454.0],[926.8,446.9],[930.7,439.8],[934.5,432.7],[938.0,425.4],[941.0,417.9],[943.4,410.3],[945.3,402.4],[946.7,394.5],[947.5,386.4],[947.7,378.4],[947.4,370.3],[947.1,362.2],[947.5,354.2],[949.0,346.2],[951.7,338.6],[955.1,331.3],[958.7,324.1],[962.4,316.9],[965.9,309.6],[969.0,302.2],[971.3,294.4],[972.3,286.4],[971.7,278.4],[970.2,270.5],[975.5,265.6],[982.3,261.3],[987.7,255.3],[992.2,248.6],[996.0,241.5],[999.3,234.1],[1002.3,226.6],[1004.9,218.9],[1007.2,211.2],[1009.6,203.5],[1012.4,195.9],[1015.7,188.6],[1019.2,181.3],[1022.6,174.0],[1025.4,166.4],[1027.5,158.6],[1029.5,150.8],[1032.4,143.3],[1036.9,136.6],[1042.6,130.9],[1048.6,125.5],[1054.2,119.7],[1059.4,113.5],[1064.5,107.2],[1069.6,101.0],[1074.8,94.8],[1080.0,88.6],[1085.1,82.4],[1090.2,76.2],[1095.5,70.0],[1100.9,64.0],[1106.4,58.1],[1112.1,52.4],[1117.8,46.7],[1123.6,41.1],[1129.8,35.9],[1136.2,31.1],[1142.4,25.8],[1147.6,19.7],[1151.9,12.9],[1172,-28],[1196,-60],[1222,-95]];

// Cumulative length along the course, and a point / direction at a distance.
const cum = [0];
for (let i = 1; i < COURSE.length; i++) {
  const [ax, ay] = COURSE[i - 1], [bx, by] = COURSE[i];
  cum.push(cum[i - 1] + Math.hypot(bx - ax, by - ay));
}
export const TOTAL = cum[cum.length - 1];
// Where the course leaves the chart (first point above its top edge).
const exitIndex = COURSE.findIndex(([, y]) => y < 0);
export const EXIT = exitIndex > 0 ? cum[exitIndex - 1] : TOTAL;
export const CUMULATIVE = cum;

export function pointAt(d) {
  d = Math.max(0, Math.min(TOTAL, d));
  let lo = 0, hi = cum.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= d) lo = mid; else hi = mid; }
  const t = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
  return [COURSE[lo][0] + (COURSE[hi][0] - COURSE[lo][0]) * t, COURSE[lo][1] + (COURSE[hi][1] - COURSE[lo][1]) * t];
}
// Direction of travel (radians) averaged over a short stretch.
export function directionAt(d, reach = 7) {
  const [ax, ay] = pointAt(d - reach), [bx, by] = pointAt(d + reach);
  return Math.atan2(by - ay, bx - ax);
}
// The course from distance a to b as an SVG path.
export function pathBetween(a, b) {
  const [sx, sy] = pointAt(a);
  let d = `M${sx.toFixed(1)} ${sy.toFixed(1)}`;
  for (let i = 1; i < COURSE.length; i++) if (cum[i] > a && cum[i] < b) d += `L${COURSE[i][0]} ${COURSE[i][1]}`;
  const [ex, ey] = pointAt(b);
  return d + `L${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

// Kilometres per chart unit, from the map's projection (mapGeometry.js:
// MAP_BOUNDS fitted into 1400 x 900 with 90 of padding).
const B = { west: -74.0009248, east: -73.4039926, south: 45.3453023, north: 45.7576752 };
const latFactor = Math.cos((B.north + B.south) / 2 * Math.PI / 180);
const unitsPerDegree = Math.min((1400 - 180) / ((B.east - B.west) * latFactor), (900 - 180) / (B.north - B.south));
export const KM_PER_UNIT = 111.2 / unitsPerDegree;
