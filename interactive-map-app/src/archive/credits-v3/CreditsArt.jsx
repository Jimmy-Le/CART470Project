// Drawings for the credits voyage, in the map's engraved style: ink outlines,
// paper fills, hatching for shade (Dec 8). Sizes in chart units; the origin
// is the waterline under the boat, and the gull's feet.

// The paper boat, seen from the side like the little ships on old charts.
export function PaperBoat() {
  return (
    <g className="cr-boat-art">
      <defs>
        <clipPath id="cr-sail-shade"><path d="M0 -17 L7.2 -5.2 L0 -5.2 Z" /></clipPath>
        <clipPath id="cr-hull-shade"><path d="M5.2 -5.2 L13.2 -5.2 L9.2 2.4 L5.6 2.4 Z" /></clipPath>
      </defs>
      <g className="cr-boat-water">
        <path d="M-12.5 4.2 h7 M-3.5 4.2 h5 M3.5 4.2 h8.5" />
        <path d="M-9 6 h4.5 M-2 6 h10" />
        <path d="M-5 7.8 h3 M0.5 7.8 h4" />
      </g>
      <path className="cr-paper cr-paper--sail" d="M-7.2 -5.2 L0 -17 L7.2 -5.2 Z" />
      <path className="cr-hatch" clipPath="url(#cr-sail-shade)"
        d="M-2 -1 l9 -9 M-2 -2.6 l9 -9 M-2 -4.2 l9 -9 M-2 -5.8 l9 -9 M-2 -7.4 l9 -9 M-2 -9 l9 -9 M-2 -10.6 l9 -9 M-2 -12.2 l9 -9" />
      <path className="cr-crease" d="M0 -17 L0 -5.2" />
      <path className="cr-paper" d="M-13.2 -5.2 L13.2 -5.2 L9.2 2.4 L-9.2 2.4 Z" />
      <path className="cr-hatch" clipPath="url(#cr-hull-shade)"
        d="M3 4 l10 -10 M3 5.6 l10 -10 M3 2.4 l10 -10 M3 0.8 l10 -10 M3 7.2 l10 -10" />
      <path className="cr-crease" d="M-7.2 -5.2 L-5.2 2.4 M7.2 -5.2 L5.2 2.4" />
      <path className="cr-paper cr-paper--flap" d="M-13.2 -5.2 L-15 -7.2 L-11 -5.2 Z M13.2 -5.2 L15 -7.2 L11 -5.2 Z" />
    </g>
  );
}

// Steven Gull, standing (feet at 0,0), facing left: grey mantle hatched,
// black wingtip, yellow bill with its red spot.
export function Gull() {
  return (
    <g className="cr-gull-art">
      <defs>
        <clipPath id="cr-gull-wing">
          <path d="M-1.8 -7.2 C0.5 -8 3.2 -7.4 5.2 -6.2 L7.6 -4.9 L4.6 -4.6 C2.4 -4.4 0.2 -4.9 -1.4 -5.8 Z" />
        </clipPath>
      </defs>
      <path className="cr-gull-legs" d="M-0.9 -3 L-1.2 0 M0.6 -3 L0.6 0 M-2 0 h1.6 M-0.2 0 h1.6" />
      <path className="cr-gull-body"
        d="M-4.6 -8.6 C-4.5 -9.9 -3.4 -10.6 -2.4 -10.4 C-1.4 -10.2 -0.9 -9.4 -1 -8.4 C0.6 -8.2 3.2 -7.4 5.2 -6.2 L7.6 -4.9 L4.4 -4.6 C3.2 -3.2 1.2 -2.6 -0.6 -2.7 C-2.6 -2.9 -4 -4.4 -4.2 -6.2 C-4.3 -7.1 -4.6 -7.8 -4.6 -8.6 Z" />
      <path className="cr-gull-wing" d="M-1.8 -7.2 C0.5 -8 3.2 -7.4 5.2 -6.2 L7.6 -4.9 L4.6 -4.6 C2.4 -4.4 0.2 -4.9 -1.4 -5.8 Z" />
      <path className="cr-hatch cr-hatch--fine" clipPath="url(#cr-gull-wing)"
        d="M-2 -5 l4 -4 M-.8 -5 l4 -4 M.4 -5 l4 -4 M1.6 -5 l4 -4 M2.8 -5 l4 -4 M4 -5 l4 -4" />
      <path className="cr-gull-tip" d="M4.9 -5.2 L7.6 -4.9 L5.6 -4.55 C5.2 -4.7 5 -4.95 4.9 -5.2 Z" />
      <path className="cr-gull-bill" d="M-4.55 -8.95 L-6.8 -8.6 C-7.2 -8.5 -7.25 -8.05 -6.95 -7.95 L-6.75 -8.1 L-4.5 -8.05" />
      <circle className="cr-gull-spot" cx="-6.05" cy="-8.2" r=".25" />
      <circle className="cr-gull-eye" cx="-3.2" cy="-9.3" r=".3" />
    </g>
  );
}

// A ribbon with folded ends (the "banderole" of old maps) for what the gull
// says. width: of the middle part, in chart units.
export function Banderole({ width, children }) {
  const w = width / 2, h = 3.6, tail = 4.2;
  return (
    <g className="cr-banderole">
      <path className="cr-banderole-back" d={`M${-w - tail} ${-h + 1.6} L${-w + 0.6} ${-h + 1.6} L${-w + 0.6} ${h + 1.6} L${-w - tail} ${h + 1.6} L${-w - tail + 1.8} ${1.6} Z`} />
      <path className="cr-banderole-back" d={`M${w + tail} ${-h + 1.6} L${w - 0.6} ${-h + 1.6} L${w - 0.6} ${h + 1.6} L${w + tail} ${h + 1.6} L${w + tail - 1.8} ${1.6} Z`} />
      <path className="cr-banderole-front" d={`M${-w} ${-h} Q0 ${-h - 1.2} ${w} ${-h} L${w} ${h} Q0 ${h - 1.2} ${-w} ${h} Z`} />
      {children}
    </g>
  );
}
