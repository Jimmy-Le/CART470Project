import { useState } from 'react';
import { DETAIL_STAR_PATH } from './mapStar.js';

import { zoneLabel } from './explorationPlacement.js';

export default function ExplorationZones({ groups, zoom, interactive, onOpen, lang = "FR" }) {
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  return <g className="smp-zones" aria-label={lang === "EN" ? "Exploration groups" : "Zones d’exploration"}>
    {groups.map(group => {
      const { starX } = group;
      const faceRight = starX > 0;
      const [[startX, startY], [endX, endY]] = group.leader;
      const outline = group.outline ?? group.outlineSegments.join(' ');
      function open(event) {
        event.stopPropagation();
        if (!interactive) return;
        setHovered(null);
        setFocused(null);
        onOpen(group);
      }

      const emphasized = hovered === group.id || focused === group.id;
      return <g key={group.id} className={'smp-zone' + (emphasized ? ' is-emphasized' : '')}>
        {emphasized && <path aria-hidden="true" className="smp-zone-members" fillRule="evenodd"
          d={group.members.map(island => island.path).join(' ')} />}
        {emphasized && outline &&
          <path className={'smp-zone-outline' + (group.highlightWater ? ' smp-zone-outline--water' : '')}
            d={outline} vectorEffect="non-scaling-stroke" aria-hidden="true" />}
        <g className="smp-region-seal" transform={`translate(${group.x} ${group.y})`}>
          <g data-label-scale="" transform={`scale(${1 / zoom})`}>
            <path className="smp-detail-rule" aria-hidden="true"
              d={`M${startX - group.px},${startY - group.py}L${endX - group.px},${endY - group.py}`} />
            <g className="smp-zone-button" data-zone-id={group.id} role="button"
              tabIndex={interactive ? 0 : -1}
              aria-label={lang === "EN" ? `Explore · ${group.name} · ${group.ids.length} islands`
                : `Explorer · ${group.name} · ${group.ids.length} îles`}
              onPointerEnter={() => setHovered(group.id)} onPointerLeave={() => setHovered(null)}
              onFocus={() => setFocused(group.id)} onBlur={() => setFocused(null)}
              onClick={open} onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  open(event);
                }
              }}>
              <rect x={-group.half} y="-13" width={group.half * 2} height="26" fill="transparent" stroke="none" />
              <g className="smp-zone-art" aria-hidden="true">
                <path className="smp-detail-star" d={DETAIL_STAR_PATH} transform={`translate(${starX} 0)`} />
                <text className="smp-overview-name" x={starX + (faceRight ? -12 : 12)}
                  textAnchor={faceRight ? 'end' : 'start'} dominantBaseline="central">{zoneLabel(group, lang)}</text>
              </g>
            </g>
          </g>
        </g>
      </g>;
    })}
  </g>;
}
