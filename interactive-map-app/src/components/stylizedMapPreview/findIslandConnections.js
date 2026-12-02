// Find all connections related to the selected island.
import { useDatabase } from "../Database.jsx";

export default async function findIslandConnections(selectedId) {
  // No island is selected
  if (!selectedId) {
    return [];
  }

  // gets the islands records from the database, and keeps track with a boolean if it is still searching or not (loading)
  const { islands, loading } = useDatabase();

  //find the specific island we need from the database islands (compares the id in the database to the islandID prop)
  const databaseIsland = islands.find(
    //loops through the array off islands and finds the one that matches the condition
    function (island) {
      return island.mapID === selectedId;
    },
  );

  //get the connections from the database
  let databaseConnections = [];
  if (loading) {
    databaseConnections = [];
  } else if (databaseIsland?.[lang]?.connections) {
    databaseConnections = databaseIsland[lang].connections;
  }

  //make the required connection object format with the data from the database
  let connections = [];

  //make sure there are connections
  if (databaseConnections != []) {
    //for every enabled connection, make a new connection object and give it the correct data
    databaseConnections.forEach(makeConnection);
  }

  //for every enabled connection, make a new connection object and give it the correct data
  function makeConnection(item) {
    if (item.enabled == true) {
      let newConnection = {
        connectionID: item._id,
        sourceMapID: databaseIsland.mapID,
        targetMapID: getMapID(item.linkedIsland),
        category: item.category,
      };
      connections.push(newConnection);
    } else {
      return;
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
        return island._id === targetIslandID;
      },
    );

    return targetIsland.mapID;
  }

  // TODO: Retrieve and process connection data from the backend.

  // Expected return format:
  // [
  //     {
  //         connectionID: "connection-001",
  //         sourceMapID: "montreal",
  //         targetMapID: "jesus",
  //         category: "Paths"
  //     }
  // ]

  console.log(connections);

  return connections;
}
