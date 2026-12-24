// Steven Gull for the credits page, in the map's engraved style: ink
// outlines, paper fills, hatching for shade (Dec 8). Standing (feet at 0,0)
// and flying (body at 0,0, two wing frames shown in turn by credits.css).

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

// Steven Gull flying, facing left. Both wing frames are drawn; credits.css
// shows one, then the other, so he flaps.
export function FlyingGull() {
  const body = 'M-7.6 -1.6 C-7.4 -2.9 -6.3 -3.5 -5.2 -3.2 C-3.4 -2.6 1 -2.6 4.6 -2.2 L9.4 -2.6 L6.4 -0.6 C3.4 0.6 -2.6 0.8 -5.2 -0.2 C-6.3 -0.6 -7.4 -0.8 -7.6 -1.6 Z';
  const head = (
    <>
      <path className="cr-gull-body" d={body} />
      <path className="cr-gull-bill" d="M-7.55 -1.9 L-10.2 -1.5 C-10.5 -1.4 -10.5 -1.05 -10.25 -1 L-7.4 -1.2" />
      <circle className="cr-gull-eye" cx="-6.2" cy="-2.2" r=".28" />
    </>
  );
  return (
    <g className="cr-gull-art cr-flying">
      <g className="cr-wings-up">
        <path className="cr-gull-wing cr-gull-wing--far" d="M-1 -2.2 C0 -6 2.5 -9.5 6.5 -11.8 C5 -8.4 4.2 -5.6 3.2 -2.6 Z" />
        {head}
        <path className="cr-gull-wing" d="M-2.2 -1.6 C-1.8 -5.4 0.2 -9 3.8 -12.6 C4.4 -9.4 3.6 -5.6 2.4 -2 Z" />
        <path className="cr-gull-tip" d="M2.9 -10.9 C3.3 -11.6 3.6 -12.1 3.8 -12.6 C4.2 -11.4 4.2 -10.3 4 -9.3 Z" />
      </g>
      <g className="cr-wings-down">
        <path className="cr-gull-wing cr-gull-wing--far" d="M-1 -1.4 C0.6 0.6 2.6 2.6 5.8 4.2 C4.8 2 4 0 3 -1.6 Z" />
        {head}
        <path className="cr-gull-wing" d="M-2.4 -1.8 C-1.6 0.8 0 3.4 3 5.6 C3.2 3.2 2.8 0.6 2 -1.6 Z" />
        <path className="cr-gull-tip" d="M2.5 4.2 C2.7 4.7 2.85 5.2 3 5.6 C3.2 4.9 3.25 4.2 3.2 3.4 Z" />
      </g>
    </g>
  );
}
