// Find all connections related to the selected island.

export default async function findIslandConnections(selectedId, islands, lang) {
  // Original check: if (!selectedId) { return []; }
  // Also wait for a valid database array.
  if (!selectedId || !Array.isArray(islands)) {
    return [];
  }

  //find the specific island we need from the database islands (compares the id in the database to the islandID prop)
  const databaseIsland = islands.find(
    //loops through the array off islands and finds the one that matches the condition
    function (island) {
      return island?.mapID === selectedId;
    },
  );

  // Original: let databaseConnections = databaseIsland[lang].connections;
  // The island or language record may not exist yet.
  if (!databaseIsland || !databaseIsland[lang]) {
    return [];
  }
  const databaseConnections = databaseIsland[lang].connections;

  //make the required connection object format with the data from the database
  const connections = [];

  //make sure there are connections
  // Original: if (databaseConnections != []) {
  // Arrays must be checked by type, not compared with a new empty array.
  if (Array.isArray(databaseConnections)) {
    //for every enabled connection, make a new connection object and give it the correct data
    databaseConnections.forEach(makeConnection);
  }

  //for every enabled connection, make a new connection object and give it the correct data
  function makeConnection(item) {
    // Keep the original enabled check, but skip missing entries.
    if (item && item.enabled == true) {
      const targetMapID = getMapID(item.linkedIsland);
      // Do not send connections without a valid target map ID.
      if (!targetMapID) {
        return;
      }

      const newConnection = {
        connectionID: item._id,
        sourceMapID: databaseIsland.mapID,
        // Original: targetMapID: getMapID(item.linkedIsland),
        targetMapID: targetMapID,
        category: item.category,
      };
      // Use a real connection name only when the database provides one.
      if (typeof item.name === "string" && item.name.trim()) {
        newConnection.name = item.name;
      }
      connections.push(newConnection);
    }
  }

  //receives _id of an island and returns its map id
  function getMapID(targetIslandID) {
    if (targetIslandID == null) {
      return;
    }
    let targetIsland = islands.find(
      //loops through the array off islands and finds the one that matches the condition
      function (island) {
        return island?._id === targetIslandID;
      },
    );
    if (!targetIsland) {
      return;
    }
    return targetIsland.mapID;
  }

  // Connection data has already been retrieved by useDatabase().

  // Expected return format:
  // [
  //     {
  //         connectionID: "connection-001",
  //         sourceMapID: "montreal",
  //         targetMapID: "jesus",
  //         category: "Paths"
  //     }
  // ]

  // console.log(connections); // Enable temporarily for debugging.

  return connections;
}
