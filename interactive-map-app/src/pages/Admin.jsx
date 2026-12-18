import { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import App from "../App.jsx";
import IslandRow from "../components/admin/IslandRow.jsx";
import LanguagePanel from "../components/admin/LanguagePanel.jsx";
import AdminLogin from "../components/admin/AdminLogin.jsx";
import AdminCredits, {
  useCreditsEditor,
} from "../components/admin/AdminCredits.jsx";
import { islandMapName } from "../components/stylizedMapPreview/islandCatalog.js";
import { rowId } from "../components/admin/rowId.js";
import { photosOf } from "../components/islandPhotos.js";
import { soundsOf } from "../components/islandSounds.js";
import "../components/admin/admin.css";

// Dec 7: the page is set in the map's paper and lettering (admin.css), with a
// search box, filters and a sort order to find a record quickly, and a map
// island that already has a record can no longer be chosen for another.
// Original: a bare table in the order the records were added. (The unused
// imports CreateConnection, ImagePicker, AudioUploader and AudioGallery were
// removed.)

// Lower case without accents, so "helene" finds "Hélène".
function fold(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Temporary IDs for rows not saved yet (see components/admin/rowId.js).
let localCount = 0;
function newLocalId() {
  localCount += 1;
  return `local-${Date.now()}-${localCount}`;
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "shown", label: "Shown" },
  { id: "hidden", label: "Hidden" },
  { id: "unsaved", label: "Unsaved" },
  { id: "unlinked", label: "No map island" },
];

function createEmptyConnection() {
  return {
    category: "",
    name: "",
    description: "",
    linkedIsland: "",
    enabled: true,
  };
}

function createEmptyLanguage() {
  return {
    name: "",
    description: "",
    connections: [createEmptyConnection()],
    enabled: true,
  };
}

function createEmptyAudio() {
  return {
    name: "",
    driveFileId: "",
  };
}

// This function will normalize (set the information in the right position) the data
// Dec 18: the photographs are a list (images, see islandPhotos.js); a record
// from before only has imageID, which becomes its first photograph. The
// unused islandImageID and svgImageID are dropped.
function normalizeIsland(raw) {
  // eslint-disable-next-line no-unused-vars
  const { islandImageID, svgImageID, ...data } = raw;
  const images = photosOf(data);
  return {
    ...data,
    _id: data._id,
    mapID: data.mapID,
    identifier: data.identifier ?? "New Island",
    images,
    imageID: images[0]?.driveFileId ?? "",
    decorationImageID: data.decorationImageID ?? "",
    enabled: data.enabled ?? true,
    audio: data.audio ?? createEmptyAudio(),
    // The recordings as a list (Dec 18, see islandSounds.js).
    sounds: soundsOf(data),
    x: data.x ?? 0,
    y: data.y ?? 0,
    width: data.width ?? 300,
    height: data.height ?? 300,
    EN: data.EN ?? createEmptyLanguage(),
    FR: data.FR ?? createEmptyLanguage(),
    IN: data.IN ?? createEmptyLanguage(),
  };
}

export default function Admin() {
  const [islands, setIslands] = useState([]);
  const [savedIslands, setSavedIslands] = useState([]);

  const [loading, setLoading] = useState(true);
  // Sign-in (server/auth.mjs): "checking" while asking the server, "out"
  // (the sign-in card), or "in". expired: the session ended while editing;
  // the page keeps its unsaved changes behind the sign-in card (Dec 7).
  const [auth, setAuth] = useState("checking");
  const [adminName, setAdminName] = useState("");
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!active) return;
        if (response.ok) {
          setAdminName((await response.json()).username);
          setAuth("in");
        } else {
          setAuth("out");
        }
      })
      .catch(() => {
        if (active) setAuth("out");
      });
    return () => {
      active = false;
    };
  }, []);
  // A write answered 401: the session ended (or the account was reset).
  function sessionEnded() {
    setExpired(true);
    setAuth("out");
  }
  // Two views (Dec 8): the island records, and the credits page's text
  // (components/admin/AdminCredits.jsx). The credits draft lives here so it
  // survives the sign-in card.
  const [view, setView] = useState("islands");
  const credits = useCreditsEditor({ onSessionEnded: sessionEnded });
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setExpired(false);
    setAuth("out");
  }
  const [openIslandId, setOpenIslandId] = useState(null);
  const [panelLanguage, setPanelLanguage] = useState("EN");
  // One file input each: they used to share one ref, so the image button
  // opened the audio input. Original: a single fileInputRef.
  const imageInputRef = useRef(null);
  const audioInputRef = useRef(null);
  // Finding a record: search text, filter and sort order.
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("added");
  const searchRef = useRef(null);
  // "/" jumps to the search box (unless already typing somewhere).
  useEffect(() => {
    function onKey(event) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(
        document.activeElement?.tagName ?? "",
      );
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // -------------------------------- Images ----------------------------------------
  function handleImageClick() {
    imageInputRef.current?.click();
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/image", {
      method: "POST",
      body: formData,
    });

    if (response.status === 401) return sessionEnded();
    if (!response.ok) {
      alert("Could not upload image.");
      return;
    } else {
      alert("Image is Uploaded!");
    }
  }

  // ------------------------------------ Audio -------------------------------------------

  function handleAudioClick() {
    audioInputRef.current?.click();
  }

  async function handleAudioFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("audio", file);

    const response = await fetch("/api/audio", {
      method: "POST",
      body: formData,
    });

    if (response.status === 401) return sessionEnded();
    if (!response.ok) {
      alert("Could not upload audio.");
      return;
    } else {
      alert("Audio is Uploaded!");
    }
  }
  // ----------------------------------------------- Data -----------------------------------

  // Load stored islands
  useEffect(() => {
    async function loadIslands() {
      try {
        const response = await fetch("/api/islands");
        const data = await response.json();
        const normalizedData = data.map(normalizeIsland);

        setIslands(normalizedData);
        setSavedIslands(normalizedData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadIslands();
  }, []);

  // This function will add a new empty row (New Island)
  function addRow() {
    const newRow = normalizeIsland({
      identifier: "New Island",
      images: [],
      sounds: [],
      decorationImageID: "",
      x: 0,
      y: 0,
      width: 300,
      height: 300,
      enabled: true,
      audio: createEmptyAudio(),
    });
    newRow._localId = newLocalId();

    setIslands((prev) => [...prev, newRow]);
  }

  // This function will either add or update a row into the database
  async function saveIsland(island, showAlert = true) {
    const isNew = !island._id;

    const response = await fetch(
      isNew ? "/api/islands" : `/api/islands/${island._id}`,
      {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        // The temporary ID stays here; the database gives the real one.
        // imageID follows the first photograph (Dec 18).
        body: JSON.stringify({
          ...island,
          imageID: island.images?.[0]?.driveFileId ?? "",
          _localId: undefined,
        }),
      },
    );

    // Checked first: an error answer used to be read as the saved island and
    // replaced the row. Original: the check came after updating the list.
    if (response.status === 401) {
      sessionEnded();
      return null;
    }
    if (!response.ok) {
      alert("Could not save island.");
      return false;
    }

    const answer = await response.json();
    // A server started before Dec 18 does not know the photographs list and
    // drops it without an error, keeping only the first one: say so.
    if (
      ((island.images?.length ?? 0) > 0 && !Array.isArray(answer.images)) ||
      ((island.sounds?.length ?? 0) > 0 && !Array.isArray(answer.sounds))
    ) {
      alert(
        "The server is still running its old version, so only the first photograph and the first recording were saved. " +
          "Restart the server, then save this island again.",
      );
    }
    const savedIsland = normalizeIsland(answer);
    // A new row's text editor stays open on it under its new ID.
    if (isNew && island._localId) {
      setOpenIslandId((open) =>
        open === island._localId ? savedIsland._id : open,
      );
    }

    // Update the island list
    setIslands((prev) =>
      prev.map((row) => (row === island ? normalizeIsland(savedIsland) : row)),
    );

    // Update the saved snapshot
    setSavedIslands((prev) => {
      const existingSavedIsland = prev.find(
        (row) => row._id === savedIsland._id,
      );

      // Island already existed: replace its snapshot
      if (existingSavedIsland) {
        return prev.map((row) =>
          row._id === savedIsland._id ? savedIsland : row,
        );
      }

      // Island was newly created: add its first snapshot
      return [...prev, savedIsland];
    });

    if (showAlert) {
      alert("Save Successful!");
    }

    return true;
  }

  async function saveAllIslands() {
    let success = true;

    for (const island of islands) {
      let status = await saveIsland(island, false);
      // The session ended: stop here; the sign-in card is shown.
      if (status === null) return;
      if (!status) {
        success = false;
      }
    }

    if (success) {
      alert("All Islands Saved Successfully!");
    } else {
      alert("There was an error saving one or more entries.");
    }
  }

  /***
   * This function will update the selected Island's fields
   */
  function updateIsland(islandId, field, value) {
    setIslands((prev) =>
      prev.map((island) =>
        rowId(island) === islandId ? { ...island, [field]: value } : island,
      ),
    );
  }

  /***
   * This function will update the nested fields
   */
  function updateLanguage(islandId, language, field, value) {
    setIslands((prev) =>
      prev.map((island) => {
        if (rowId(island) !== islandId) {
          return island;
        }

        return {
          ...island,
          [language]: {
            ...island[language],
            [field]: value,
          },
        };
      }),
    );
  }

  /***
   * This function will remove any entries from the database that were removed here.
   */
  async function deleteIsland(island) {
    if (!island._id) {
      // Row was never saved; remove it locally only.
      setIslands((prev) => prev.filter((row) => row !== island));
      return;
    }

    const response = await fetch(`/api/islands/${island._id}`, {
      method: "DELETE",
    });

    if (response.status === 401) {
      sessionEnded();
    } else if (response.ok) {
      setIslands((prev) => prev.filter((row) => row._id !== island._id));
    } else {
      alert("Could not delete island.");
    }
  }

  function isIslandUnsaved(island) {
    if (!island) {
      return false;
    }

    const savedIsland = savedIslands.find((row) => row._id === island._id);

    if (!savedIsland) {
      return true;
    }

    return JSON.stringify(island) !== JSON.stringify(savedIsland);
  }

  // Map islands that already have a record: mapID -> that record's name.
  const usedMapIDs = useMemo(() => {
    const used = new Map();
    for (const island of islands)
      if (island.mapID)
        used.set(island.mapID, island.identifier || island.mapID);
    return used;
  }, [islands]);

  // The rows to show, with their place in `islands` (for the React keys).
  const counts = {
    all: islands.length,
    shown: 0,
    hidden: 0,
    unsaved: 0,
    unlinked: 0,
  };
  for (const island of islands) {
    counts[island.enabled ? "shown" : "hidden"] += 1;
    if (isIslandUnsaved(island)) counts.unsaved += 1;
    if (!island.mapID) counts.unlinked += 1;
  }
  const words = fold(query).split(/\s+/).filter(Boolean);
  const rows = islands
    .map((island, index) => ({ island, index }))
    .filter(({ island }) => {
      if (filter === "shown" && !island.enabled) return false;
      if (filter === "hidden" && island.enabled) return false;
      if (filter === "unsaved" && !isIslandUnsaved(island)) return false;
      if (filter === "unlinked" && island.mapID) return false;
      if (!words.length) return true;
      const haystack = fold(
        [
          island.identifier,
          island.mapID,
          islandMapName(island.mapID),
          island.EN?.name,
          island.FR?.name,
          island.IN?.name,
        ].join(" "),
      );
      return words.every((word) => haystack.includes(word));
    });
  const byText = (pick) => (a, b) =>
    (pick(a.island) || "\uffff").localeCompare(
      pick(b.island) || "\uffff",
      "fr",
      { sensitivity: "base" },
    );
  if (sort === "name") rows.sort(byText((island) => island.identifier));
  if (sort === "map")
    rows.sort(byText((island) => islandMapName(island.mapID)));

  // Not signed in: only the sign-in card (the islands state stays, so
  // nothing unsaved is lost when a session ends).
  if (auth !== "in") {
    return (
      <div className="flex flex-col">
        <App />
        <div className="adm">
          {auth === "checking" ? (
            <p className="adm-empty">Checking sign-in…</p>
          ) : (
            <AdminLogin
              expired={expired}
              onSignedIn={(name) => {
                setAdminName(name);
                setExpired(false);
                setAuth("in");
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // If the tables are still loading, return a placeholder
  if (loading) {
    return (
      <div className="flex flex-col">
        <App />
        <div className="adm">
          <p className="adm-empty">Loading islands…</p>
        </div>
      </div>
    );
  }

  // ---------------------------------- Edit Panel ----------------------------------

  function openLanguagePanel(islandId) {
    setOpenIslandId(islandId);
    setPanelLanguage("EN");
  }

  function closeLanguagePanel() {
    setOpenIslandId(null);
  }

  const openIsland = islands.find((island) => rowId(island) === openIslandId);

  // ----------------------------------- Edit Connections -------------------------------------

  function addConnection(islandId, language) {
    console.log("addConnection islandId:", islandId);
    console.log("addConnection language:", language);

    setIslands((prev) =>
      prev.map((island) => {
        if (rowId(island) !== islandId) {
          return island;
        }

        return {
          ...island,
          [language]: {
            ...island[language],
            connections: [
              ...island[language].connections,
              {
                category: "",
                name: "",
                description: "",
                linkedIsland: "",
                enabled: true,
              },
            ],
          },
        };
      }),
    );
  }

  function updateConnection(islandId, language, connectionIndex, field, value) {
    setIslands((prev) =>
      prev.map((island) => {
        if (rowId(island) !== islandId) {
          return island;
        }

        const updatedConnections = island[language].connections.map(
          (connection, index) =>
            index === connectionIndex
              ? { ...connection, [field]: value }
              : connection,
        );

        return {
          ...island,
          [language]: {
            ...island[language],
            connections: updatedConnections,
          },
        };
      }),
    );
  }

  function removeConnection(islandId, language, connectionIndex) {
    setIslands((prev) =>
      prev.map((island) => {
        if (rowId(island) !== islandId) {
          return island;
        }

        const updatedConnections = island[language].connections.filter(
          (_, index) => index !== connectionIndex,
        );

        return {
          ...island,
          [language]: {
            ...island[language],
            connections: updatedConnections,
          },
        };
      }),
    );
  }

  return (
    <div className="flex flex-col">
      <App />
      <div className="adm">
        {openIsland && (
          <LanguagePanel
            island={openIsland}
            islands={islands}
            language={panelLanguage}
            onLanguageChange={setPanelLanguage}
            onUpdateLanguage={updateLanguage}
            onClose={closeLanguagePanel}
            onAddConnection={addConnection}
            onUpdateConnection={updateConnection}
            onRemoveConnection={removeConnection}
            onSave={saveIsland}
          />
        )}

        <header className="adm-head">
          <div>
            <p className="adm-kicker">Archipel d’Hochelaga</p>
            <h1 className="adm-title">
              {view === "credits" ? "Credits" : "Island records"}
            </h1>
            <div className="adm-views" role="group" aria-label="Edit">
              <button
                type="button"
                className="adm-chip"
                aria-pressed={view === "islands"}
                onClick={() => setView("islands")}
              >
                Islands
                {counts.unsaved > 0 && <span>{counts.unsaved} unsaved</span>}
              </button>
              <button
                type="button"
                className="adm-chip"
                aria-pressed={view === "credits"}
                onClick={() => setView("credits")}
              >
                Credits
                {credits.dirty && <span>unsaved</span>}
              </button>
            </div>
          </div>
          <div className="adm-head-actions">
            {/* Back to the main (stylized) map. */}
            <Link to="/map" className="adm-back">
              Back to the map
            </Link>
            <span className="adm-user">
              Signed in as <b>{adminName}</b>
            </span>
            <button type="button" className="adm-btn" onClick={signOut}>
              Sign out
            </button>
            {view === "islands" && (
              <>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  className="adm-btn"
                  onClick={handleImageClick}
                >
                  Upload image
                </button>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={handleAudioClick}
                >
                  Upload audio
                </button>
                <button type="button" className="adm-btn" onClick={addRow}>
                  Add island
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  onClick={saveAllIslands}
                  disabled={counts.unsaved === 0}
                >
                  Save all{counts.unsaved > 0 ? ` (${counts.unsaved})` : ""}
                </button>
              </>
            )}
          </div>
        </header>

        {view === "credits" ? (
          <AdminCredits editor={credits} />
        ) : (
          <>
            <div className="adm-toolbar">
              <label className="adm-search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.5 15.5 21 21" />
                </svg>
                <span className="sr-only">Search islands</span>
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  placeholder="Search by name, map island or ID"
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setQuery("");
                  }}
                />
                {query ? (
                  <button
                    type="button"
                    className="adm-clear"
                    onClick={() => setQuery("")}
                  >
                    Clear
                  </button>
                ) : (
                  <kbd aria-hidden="true">/</kbd>
                )}
              </label>
              <div className="adm-filters" role="group" aria-label="Show">
                {FILTERS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    className="adm-chip"
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                    <span>{counts[id]}</span>
                  </button>
                ))}
              </div>
              <label className="adm-sort">
                Sort by
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="added">Order added</option>
                  <option value="name">Record name</option>
                  <option value="map">Map island</option>
                </select>
              </label>
            </div>
            <p className="adm-count" aria-live="polite">
              {rows.length === islands.length
                ? `${islands.length} islands`
                : `${rows.length} of ${islands.length} islands`}
            </p>

            <div className="adm-sheet">
              {rows.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Shown</th>
                      <th>Record</th>
                      <th>Map island</th>
                      <th>Image</th>
                      <th>Audio</th>
                      <th>State</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(({ island, index }) => (
                      <IslandRow
                        key={rowId(island) ?? `new-island-${index}`}
                        island={island}
                        onUpdate={updateIsland}
                        onUpdateNested={updateLanguage}
                        openLanguagePanel={openLanguagePanel}
                        onSave={saveIsland}
                        onDelete={deleteIsland}
                        isDirty={isIslandUnsaved(island)}
                        usedBy={
                          new Map(
                            [...usedMapIDs].filter(
                              ([mapID]) => mapID !== island.mapID,
                            ),
                          )
                        }
                      />
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="adm-empty">
                  {islands.length === 0
                    ? "No island records yet."
                    : "No island matches this search."}
                  <div>
                    {islands.length === 0 ? (
                      <button
                        type="button"
                        className="adm-btn"
                        onClick={addRow}
                      >
                        Add island
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="adm-btn"
                        onClick={() => {
                          setQuery("");
                          setFilter("all");
                        }}
                      >
                        Show all islands
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
