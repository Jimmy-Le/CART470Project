import { createContext } from "react";

// Lets a parent share island records it already loaded with its children,
// so they don't fetch /api/islands again (see StylizedMapPreview -> IslandFolio).
// useDatabase() in Database.jsx reads it.
export const IslandDataContext = createContext(null);
