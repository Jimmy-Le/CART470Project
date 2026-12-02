export default function MapGuideIcon() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g transform="translate(50 50)">
        <g fill="none" stroke="var(--mg-ink)">
          <circle r="45" strokeWidth="1.6" />
          <circle r="42" strokeWidth=".8" />
          <circle r="35.5" strokeWidth=".7" />
        </g>
        {[0, 90, 180, 270].map(angle => (
          <path key={angle} transform={`rotate(${angle})`}
            fill={angle === 0 ? 'var(--mg-accent)' : 'currentColor'}
            d="M0 -44 L2.3 -39.5 L0 -35 L-2.3 -39.5 Z" />
        ))}
        <text x="-1" y="20" fontSize="57" fontStyle="italic"
          textAnchor="middle" fill="currentColor">?</text>
      </g>
    </svg>
  );
}

