export const DETAIL_STAR_PATH = "M0,-7 L1.8,-1.8 6,0 1.8,1.8 0,7 -1.8,1.8 -6,0 -1.8,-1.8 Z";
export const DETAIL_STAR_PATH_HEIGHT = 14;
const ISLAND_STAR_OUTLINE_COLOR = 'var(--smp-island, #E0D6BC)';
const ISLAND_STAR_OUTLINE_WIDTH = 2.2; // SVG path units before marker scaling.
export const STAR_OUTLINE_STYLE = {
  stroke: ISLAND_STAR_OUTLINE_COLOR,
  strokeWidth: ISLAND_STAR_OUTLINE_WIDTH,
  strokeLinejoin: 'round',
  paintOrder: 'stroke fill',
};
