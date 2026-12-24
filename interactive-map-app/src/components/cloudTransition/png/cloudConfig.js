import far from './assets/cloud-4.png';
import high from './assets/cloud-3.png';
import middle from './assets/cloud-2.png';
import near from './assets/cloud-1.png';

export const cloudDefaults = Object.freeze({
  openingLeadMs: 450,
  enterMs: 1050,
  holdMs: 200,
  exitMs: 1300,
  readyTimeoutMs: 5000,
  speed: .75,
  size: 1.35,
  horizontal: 0,
  vertical: 0,
  opacity: .5,
});

// Layers are painted back to front. Horizontal positions mirror with direction.
export const cloudLayers = [
  { image: middle, width: 82, y: 6, x: -33, lift: -4, travel: .88, opacity: .96, enter: 'cubic-bezier(.19,.49,.41,.94)', exit: 'cubic-bezier(.31,.28,.63,.93)' },
  { image: near, width: 78, y: 13, x: 30, lift: 7, travel: .97, opacity: .93, enter: 'cubic-bezier(.24,.53,.43,.95)', exit: 'cubic-bezier(.37,.27,.65,.92)' },
  { image: middle, width: 88, y: 40, x: -35, lift: 8, travel: 1.12, opacity: .94, enter: 'cubic-bezier(.23,.45,.48,.94)', exit: 'cubic-bezier(.36,.24,.66,.92)' },
  { image: near, width: 85, y: 46, x: 35, lift: -8, travel: 1.19, opacity: .93, enter: 'cubic-bezier(.20,.49,.44,.96)', exit: 'cubic-bezier(.35,.20,.62,.89)' },
  { image: far, width: 104, y: 28, x: 15, lift: -7, travel: 1.08, opacity: .62, enter: 'cubic-bezier(.15,.52,.39,.93)', exit: 'cubic-bezier(.27,.33,.66,.91)' },
  { image: high, width: 91, y: 32, x: -19, lift: -15, travel: .94, opacity: .79, enter: 'cubic-bezier(.23,.44,.44,.96)', exit: 'cubic-bezier(.34,.22,.61,.91)' },
  { image: middle, width: 112, y: 66, x: 25, lift: 8, travel: 1.25, opacity: .9, enter: 'cubic-bezier(.12,.54,.40,.92)', exit: 'cubic-bezier(.34,.22,.58,.91)' },
  { image: near, width: 118, y: 82, x: -22, lift: -11, travel: 1.38, opacity: .98, enter: 'cubic-bezier(.27,.46,.47,.95)', exit: 'cubic-bezier(.40,.17,.63,.74)' },
];

