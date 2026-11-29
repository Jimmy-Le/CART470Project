import { useEffect, useMemo, useRef, useState } from "react";
import { fitProjection, geometryPath } from "./mapGeometry.js";
import "./islandFolio.css";
import { useDatabase } from "../Database.jsx";
import IslandFolioConnections from "./IslandFolioConnections.jsx";

export default function IslandFolio({ feature, islands, water, onClose }) {
  const closeButtonRef = useRef(null);
  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });
  }, []);

  //---------description--------------
  const [lang, setLang] = useState("FR");

  // gets the islands records from the database, and keeps track with a boolean if it is still searching or not (loading)
  const { islands: databaseIslands, loading } = useDatabase();
  // renames the islands record to databaseIslands so we don't get mixedup with the props

  //gets the island ID passed on in the props
  const islandId = feature.properties.projectIslandId;

  //find the specific island we need from the database islands (compares the id in the database to the islandID prop)
  const databaseIsland = databaseIslands.find(
    //loops through the array off islands and finds the one that matches the condition
    function (island) {
      console.log(island.mapID);
      console.log(islandId);
      return island.mapID === islandId;
    },
  );

  // DISABLED ISLANDS

  let islandEnabled = false;

  if (loading) {
    islandEnabled = false;
  } else if (
    databaseIsland &&
    databaseIsland[lang] &&
    databaseIsland[lang].enabled
  ) {
    console.log(databaseIsland);
    islandEnabled = databaseIsland.enabled && databaseIsland[lang].enabled;
  }

  const unavailable = {
    EN: "Island unavailable",
    FR: "Île non-disponible",
  };

  //#region
  // ----------DRAWS THE MAP IMAGE IN THE PREVIEW---------------
  const plate = useMemo(() => {
    if (!feature) return null;
    const project = fitProjection([feature], 340, 220, 77);
    const { referenceLon: lon, referenceLat: lat } = feature.properties;
    const origin = project([lon, lat]);
    // One thousandth of a degree of latitude is approximately 111.2 metres.
    const unitsPerMetre =
      Math.abs(project([lon, lat + 0.001])[1] - origin[1]) / 111.2;
    const maxMetres = 74 / unitsPerMetre;
    const decade = 10 ** Math.floor(Math.log10(maxMetres));
    const metres = [5, 2, 1].map((n) => n * decade).find((n) => n <= maxMetres);
    const scaleWidth = metres * unitsPerMetre;
    const neighbours = islands.features
      .filter((other) => other !== feature)
      .flatMap((other) => {
        const { referenceLon, referenceLat, projectName } = other.properties;
        if (
          !projectName ||
          !Number.isFinite(referenceLon) ||
          !Number.isFinite(referenceLat)
        )
          return [];
        const [x, y] = project([referenceLon, referenceLat]);
        const outside = x < 2 || x > 338 || y < 2 || y > 218;
        const outline =
          other.geometry.type === "Polygon"
            ? other.geometry.coordinates[0]
            : other.geometry.coordinates[0][0];
        const points = outline.map(project);
        const xx = points.reduce((a, p) => a + (p[0] - x) ** 2, 0);
        const yy = points.reduce((a, p) => a + (p[1] - y) ** 2, 0);
        const xy = points.reduce((a, p) => a + (p[0] - x) * (p[1] - y), 0);
        const tilt = Math.max(
          -10,
          Math.min(10, (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI),
        );
        return [
          {
            name: projectName,
            x,
            y,
            tilt,
            outside,
            distance: Math.hypot(x - origin[0], y - origin[1]),
          },
        ];
      })
      .sort((a, b) => a.distance - b.distance);
    const occupied = [
      [3, 3, 78, 76],
      [223, 183, 339, 218],
      [115, 70, 225, 150],
    ];
    if (feature.properties.projectIslandId === "deslauriers")
      occupied.push([12, 156, 90, 211]);
    const chartLabels = [];
    for (const candidate of neighbours) {
      if (candidate.outside) continue;
      const half = candidate.name.length * 3.7 + 4;
      for (const offset of [0, -12, 13]) {
        const x = candidate.x,
          y = candidate.y + offset;
        const box = [x - half, y - 17, x + half, y + 9];
        if (box[0] < 5 || box[1] < 5 || box[2] > 335 || box[3] > 215) continue;
        if (
          occupied.some(
            ([l, t, r, b]) =>
              box[0] < r && box[2] > l && box[1] < b && box[3] > t,
          )
        )
          continue;
        occupied.push(box);
        chartLabels.push({ ...candidate, y });
        break;
      }
      if (chartLabels.length === 3) break;
    }
    const neighbour = chartLabels[0] ?? neighbours.find((n) => n.outside);
    let bearing;
    if (neighbour?.outside) {
      const dx = neighbour.x - origin[0],
        dy = neighbour.y - origin[1];
      const t = Math.min(
        (dx > 0 ? 315 - origin[0] : 25 - origin[0]) / dx || Infinity,
        (dy > 0 ? 178 - origin[1] : 23 - origin[1]) / dy || Infinity,
      );
      bearing = {
        x: origin[0] + dx * t,
        y: origin[1] + dy * t,
        angle: (Math.atan2(dy, dx) * 180) / Math.PI,
      };
    }
    const waves = [],
      marks = [];
    const polygons =
      feature.geometry.type === "Polygon"
        ? [feature.geometry.coordinates]
        : feature.geometry.coordinates;
    for (const polygon of polygons) {
      const ring = polygon[0].map(project);
      // Equally spaced samples make the engraving independent of vertex density.
      const samples = [];
      let distance = 0,
        next = 0;
      let winding = 0;
      for (let i = 1; i < ring.length; i++) {
        const [x, y] = ring[i - 1],
          [ex, ey] = ring[i];
        const dx = ex - x,
          dy = ey - y,
          length = Math.hypot(dx, dy);
        winding += x * ey - ex * y;
        while (next < distance + length) {
          const t = (next - distance) / length;
          samples.push([x + t * dx, y + t * dy]);
          next += 2.6;
        }
        distance += length;
      }
      const n = samples.length;
      if (n < 6) continue;
      const side = winding >= 0 ? 1 : -1;
      const points = samples.map(([x, y], i) => {
        const before = samples[(i + n - 2) % n],
          after = samples[(i + 2) % n];
        const dx = after[0] - before[0],
          dy = after[1] - before[1];
        const length = Math.hypot(dx, dy) || 1;
        return { x, y, nx: (side * dy) / length, ny: (-side * dx) / length };
      });
      let i = 1;
      while (i < n - 5) {
        const p = points[i],
          q = points[i + 4];
        const bend = Math.hypot(q.nx - p.nx, q.ny - p.ny);
        const count = Math.min(n - i - 1, bend > 0.52 ? 5 : 10);
        const tone = 0.5 + 0.5 * Math.sin(p.x * 0.043 + p.y * 0.071);
        // Little wavelets are placed in the water beside the sampled shore.
        const reach = 6 + tone * 4;
        const x = p.x + reach * p.nx,
          y = p.y + reach * p.ny;
        const width = 2.2 + tone * 1.6,
          lift = 1.1 + Math.min(bend, 1);
        waves.push(
          `M${x - width * 2} ${y}q${width} ${-lift} ${2 * width} 0t${2 * width} -.3`,
        );
        if (tone > 0.22)
          waves.push(`M${x - 2} ${y + 2.4}q2 -1.25 4 .1t3.2 -.2`);
        if (tone > 0.75) waves.push(`M${x + 2} ${y + 4.7}q1.6 -.8 3.2 -.2`);
        if (tone > 0.48) {
          points.slice(i, i + Math.min(count, 5)).forEach((v, k) => {
            const depth = 1.4 + 2 * Math.sin((k + 1) * 0.55);
            marks.push(
              `M${v.x} ${v.y}l${v.nx * depth + v.ny * 0.8} ${v.ny * depth - v.nx * 0.8}`,
            );
          });
        }
        i += count + 1 + Math.round(tone * 3);
      }
    }
    return {
      metres,
      scaleWidth,
      chartLabels,
      neighbour,
      bearing,
      waves: waves.join(""),
      marks: marks.join(""),
      coast: geometryPath(feature.geometry, project),
      water: water.features
        .map((f) => geometryPath(f.geometry, project, 0.8))
        .join(""),
      land: islands.features
        .filter((f) => f !== feature)
        .map((f) => geometryPath(f.geometry, project, 0.8))
        .join(""),
    };
  }, [feature, islands, water]);
  const coast = plate?.coast;
  // -------------end of map drawing-----------------
  //#endregion

  if (!islandEnabled) {
    return (
      <aside className="smp-folio" aria-labelledby="smp-folio-title">
        <p className="text-center">{unavailable[lang]}</p>
      </aside>
    );
  }

  //get the descrciption from th database for the specific island
  let islandDescription;

  if (loading) {
    islandDescription = "...";
  } else if (
    databaseIsland &&
    databaseIsland[lang] &&
    databaseIsland[lang].description
  ) {
    islandDescription = databaseIsland[lang].description;
  } else {
    islandDescription = ":(";
  }
  // connections
  let databaseConnections;
  if (loading) {
    databaseConnections = [];
  } else if (databaseIsland[lang].connections) {
    databaseConnections = databaseIsland[lang].connections;
  } else {
    databaseConnections = [];
  }

  return (
    <aside className="smp-folio" aria-labelledby="smp-folio-title">
      {/* -------TOP NAV BAR------ */}
      <div className="smp-folio-top">
        <i>Archipel d’Hochelaga</i>
        <button type="button" ref={closeButtonRef} onClick={onClose}>
          Fermer ×
        </button>
      </div>
      {/* Island Name as title and subtitle? */}
      <h2 id="smp-folio-title">{feature.properties.projectName}</h2>
      {feature.properties.projectIslandId === "deslauriers" && (
        <i lang="en">Seagull Island</i>
      )}
      {/* --------MAP SVG IMAGE------- */}
      <svg
        viewBox="0 0 340 220"
        role="img"
        aria-label={`Carte de ${feature.properties.projectName}`}
      >
        <rect
          x="2"
          y="2"
          width="336"
          height="216"
          fill="#e7dcc0"
          stroke="#a49b78"
        />
        <svg
          x="3"
          y="3"
          width="334"
          height="214"
          viewBox="3 3 334 214"
          overflow="hidden"
        >
          <path
            d={plate.water}
            fill="#dadcc8"
            fillRule="evenodd"
            stroke="#a5ad96"
            strokeWidth=".65"
          />
          <path
            d={plate.land}
            fill="#dfd5b6"
            stroke="#939779"
            strokeWidth=".8"
          />
        </svg>
        <g stroke="#8b7259" strokeWidth=".6" opacity=".14">
          {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((a) => (
            <path
              key={a}
              d="M-450 0H450"
              transform={`translate(50 48) rotate(${a})`}
            />
          ))}
        </g>
        <path d="M3 3H337" stroke="#984b3c" strokeWidth="1.4" />
        <path d={plate.marks} fill="none" stroke="#6e6954" strokeWidth=".65" />
        <g
          clipPath="url(#smp-water-clip)"
          fill="none"
          stroke="#969b83"
          opacity=".57"
        >
          <path
            d={plate.land}
            transform="translate(1.6 1.3)"
            strokeDasharray="24 17 9 33"
            strokeWidth=".65"
          />
        </g>
        <path
          d={plate.waves}
          fill="none"
          stroke="#788477"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth=".65"
          clipPath="url(#smp-water-clip)"
        />
        <defs>
          <clipPath id="smp-water-clip">
            <path d={plate.water} clipRule="evenodd" />
          </clipPath>
        </defs>
        {/* Seagull svg */}
        {feature.properties.projectIslandId === "deslauriers" && (
          <g
            transform="translate(25 172)"
            fill="#f3ead2"
            stroke="#615c49"
            strokeWidth="1"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 14Q15 12 22 11Q34 9 42 4Q46 0 50 3L57 6L50 7Q47 16 36 19Q25 22 12 16L4 18Z" />
            <path
              d="M9 14Q25 9 40 9Q30 17 20 16ZM14 14L29 12M18 15L31 13M30 20L29 25L24 26M35 20L34 24L38 25"
              fill="none"
            />
            <circle cx="48" cy="4" r=".8" />
            <path d="M53 5L53 6.5" />
            <path
              d="M17 28q5 -2 10 0t10 0m-14 3q4 -1.5 9 0M23 14l5-2m0 2 5-2"
              fill="none"
              strokeWidth=".6"
            />
          </g>
        )}
        <path
          d={coast}
          fill="#c9c5a2"
          stroke="#555440"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <g
          transform="translate(50 48) scale(.8)"
          fill="#884d37"
          stroke="#884d37"
          strokeWidth=".7"
        >
          <circle r="14" fill="#eee4c9" />
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0 -22L4 0H0Z" />
              <path d="M0 -22L-4 0H0Z" fill="#eee4c9" />
            </g>
          ))}
          <text y="-26" textAnchor="middle" stroke="none" fontSize="11">
            N
          </text>
        </g>
        {plate.bearing && (
          <g transform={`translate(${plate.bearing.x} ${plate.bearing.y})`}>
            <path
              d="M-5 0H6l-3 -2m3 2-3 2"
              transform={`rotate(${plate.bearing.angle})`}
              fill="none"
              stroke="#774d37"
            />
            <text
              className="smp-script"
              x={plate.bearing.x > 170 ? -9 : 9}
              y="4"
              textAnchor={plate.bearing.x > 170 ? "end" : "start"}
            >
              Vers {plate.neighbour.name}
            </text>
          </g>
        )}
        {plate.chartLabels.map((label) => (
          <text
            key={label.name + label.x}
            className="smp-script"
            transform={`rotate(${label.tilt / 2} ${label.x} ${label.y})`}
            x={label.x}
            y={label.y}
            textAnchor="middle"
          >
            {label.name}
          </text>
        ))}
        {Number.isFinite(plate.scaleWidth) && (
          <g
            transform={`translate(${326 - plate.scaleWidth} 201)`}
            fill="#67523d"
            stroke="#67523d"
            strokeWidth=".75"
          >
            <rect width={plate.scaleWidth} height="3" fill="#eee4ca" />
            {[0, 2].map((i) => (
              <rect
                key={i}
                x={(i * plate.scaleWidth) / 4}
                width={plate.scaleWidth / 4}
                height="3"
              />
            ))}
            <path d={`M0 -3v8 M${plate.scaleWidth} -3v8`} />
            <text
              x={plate.scaleWidth}
              y="-5"
              textAnchor="end"
              fontFamily="Georgia, serif"
              fontSize="9"
              stroke="none"
            >
              {plate.metres >= 1000
                ? plate.metres / 1000 + " km"
                : plate.metres + " m"}
            </text>
          </g>
        )}
      </svg>
      {/* Coordinates */}
      <div className="smp-coordinates">
        {[feature.properties.referenceLat, feature.properties.referenceLon]
          .map((v, i) =>
            Number.isFinite(v)
              ? Math.abs(v).toFixed(4).replace(".", ",") +
                "° " +
                (i ? (v < 0 ? "O" : "E") : v < 0 ? "S" : "N")
              : "",
          )
          .filter(Boolean)
          .join(" · ")}
      </div>

      {/* Description */}
      <p className="smp-folio-copy">
        {loading === false && (
          <img
            className="float-right w-1/2"
            src={`/api/images/${databaseIsland.decorationImageID}`}
          ></img>
        )}
        {islandDescription}
      </p>
      {/* {feature.properties.projectIslandId === "deslauriers" && (
        <p className="smp-folio-copy">
          À l’est de Montréal, l’île Deslauriers se trouve dans le fleuve
          Saint-Laurent. Les goélands à bec cerclé y viennent nicher.
        </p>
      )} */}
      {/* Beautiful image of the island */}
      {loading === false && (
        <img src={`/api/images/${databaseIsland.imageID}`}></img>
      )}

      {/* CONNECTIONS */}
      {databaseConnections.map(function (connection) {
        if (!connection.enabled) {
          return null;
        }

        return (
          <IslandFolioConnections
            key={connection._id}
            connectionName={connection.name}
            connectionDescription={connection.description}
            connectionCategory={connection.category}
          />
        );
      })}
    </aside>
  );
}
