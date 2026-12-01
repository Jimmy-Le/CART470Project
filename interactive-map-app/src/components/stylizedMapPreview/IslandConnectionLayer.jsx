// Draws connections between islands using their IDs
// and existing projected map coordinates.



export default function IslandConnectionLayer({

    // Connection data from findIslandConnections.js
    connections = [],

    // Island records from the frontend map
    islands = []

}) {
    //debugging
    // console.log("Received connections:", connections);
    // console.log("Is Array:", Array.isArray(connections));

    const connectionLines = createConnectionLines(connections, islands);

    return (
        <g
            className="smp-connections"
            aria-hidden="true"
            pointerEvents="none"
        >
            {connectionLines}
        </g>
    );
}


// ==================== Helper Functions ====================


// Create a line for each connection
function createConnectionLines(connections, islands) {

    const lines = [];

    for (const connection of connections) {

        // Get connection information
        const connectionID = connection.connectionID;
        const sourceMapID = connection.sourceMapID;
        const targetMapID = connection.targetMapID;

        // Find both islands in the frontend map records
        const sourceIsland = findIslandByID(islands, sourceMapID);
        const targetIsland = findIslandByID(islands, targetMapID);

        // Check whether both islands exist
        if (!sourceIsland || !targetIsland) {
            continue;
        }

        // Get their existing map coordinates
        const source = sourceIsland.anchor;
        const target = targetIsland.anchor;

        // Check whether both coordinates exist
        if (!source || !target) {
            continue;
        }

        // Create a straight connection line
        const line = (
            <line
                key={connectionID}
                x1={source[0]}
                y1={source[1]}
                x2={target[0]}
                y2={target[1]}
                stroke="#4B4338"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
            />
        );

        lines.push(line);
    }

    return lines;
}


// Find an island by its ID in the frontend map records
function findIslandByID(islands, mapID) {

    for (const island of islands) {

        if (island.id === mapID) {
            return island;
        }
    }

    return undefined;
}