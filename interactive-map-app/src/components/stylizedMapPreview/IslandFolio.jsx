import { useEffect, useLayoutEffect, useRef, useState } from "react";
import InkScroll from "./InkScroll.jsx";
import IslandChart from "./IslandChart.jsx";
import "./islandFolio.css";
import { useDatabase } from "../Database.jsx";
import IslandFolioConnections from "./IslandFolioConnections.jsx";

export default function IslandFolio({
  feature,
  islands,
  water,
  closing,
  onClosed,
  onClose,
}) {
  const panelRef = useRef(null);
  useLayoutEffect(() => {
    if (!closing) return;
    let active = true;
    const motion = panelRef.current
      .getAnimations()
      .filter((a) => a.transitionProperty === "transform");
    Promise.allSettled(motion.map((a) => a.finished)).then(() => {
      if (active) onClosed();
    });
    return () => {
      active = false;
    };
  }, [closing, onClosed]);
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
    islandEnabled = databaseIsland.enabled && databaseIsland[lang].enabled;
  }

  const unavailable = {
    EN: "Island unavailable",
    FR: "Île non-disponible",
  };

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
  } else if (databaseIsland?.[lang]?.connections) {
    databaseConnections = databaseIsland[lang].connections;
  } else {
    databaseConnections = [];
  }

  return (
    <>
      <aside
        ref={panelRef}
        data-closing={closing || undefined}
        className="smp-folio"
        aria-labelledby="smp-folio-title"
      >
        {/* -------TOP NAV BAR------ */}
        <div className="smp-folio-top">
          <i>Archipel d’Hochelaga</i>
          <button type="button" ref={closeButtonRef} onClick={onClose}>
            Fermer ×
          </button>
        </div>
        {/* Island Name as title and subtitle? */}
        <h2 id="smp-folio-title">{feature.properties.projectName}</h2>
        {!islandEnabled && (
          <p role="status">{loading ? "Chargement…" : unavailable[lang]}</p>
        )}
        {islandEnabled && (
          <>
            {feature.properties.projectIslandId === "deslauriers" && (
              <i lang="en">Seagull Island</i>
            )}
            <IslandChart feature={feature} islands={islands} water={water} />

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
          </>
        )}
      </aside>
      <InkScroll />
    </>
  );
}
