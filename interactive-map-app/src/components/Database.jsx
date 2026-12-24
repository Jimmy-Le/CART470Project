import { useContext, useEffect, useMemo, useState } from "react";
import { IslandDataContext } from "./islandDataContext.js";
import { photosOf } from "./islandPhotos.js";
import { soundsOf } from "./islandSounds.js";


function createEmptyConnection() {
	return {
		_id: "",
		category: "",
		name: "",
		description: "",
		linkedIsland: "",
		enabled: true,
	}
}

function createEmptyLanguage() {
	return {
		name: "",
		description: "",
		connections: [createEmptyConnection()],
		enabled: true,
	}
}

function createEmptyAudio() {
	return {
		name: "",
		driveFileId: "",
	}
}


// This function will normalize (set the information in the right position) the data
function normalizeIsland(data) {
  return {
		...data,
		_id: data._id,
		mapID: data.mapID,
		identifier: data.identifier ?? "New Island",
		// The photographs as a list (Dec 18, see islandPhotos.js). Original:
		// islandImageID, imageID and svgImageID.
		images: photosOf(data),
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



export function useDatabase() {
  // Records shared by a parent, if any (see islandDataContext.js).
  const shared = useContext(IslandDataContext);
  const hasShared = shared !== null;
  const[islands,setIslands] = useState([]);
  const[loading, setLoading] = useState(true);

  // Load stored islands
  useEffect(() => {
    // A parent already loaded them: nothing to fetch.
    if (hasShared) return;
    async function loadIslands() {
      try {
        const response = await fetch("/api/islands");
        const data = await response.json();
        const normalizedData = data.map(normalizeIsland);

        setIslands(normalizedData);


      } catch (error) {
        console.error(error);
      }  finally {
				setLoading(false);
			}
    }
    loadIslands();
  }, [hasShared]);

  // This returns the list of islands and wheter or not the islands finished loading
  // (the same object between renders, so it can be shared through the provider).
  const own = useMemo(() => ({islands, loading}), [islands, loading]);
  return shared ?? own;
}
