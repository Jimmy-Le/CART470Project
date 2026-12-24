import { createContext, useContext } from "react";

export const MapTransitionContext = createContext(null);

export function useMapTransition() {
  return useContext(MapTransitionContext);
}
