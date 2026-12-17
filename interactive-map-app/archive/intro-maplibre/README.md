# Archived: the MapLibre intro (until Dec 17, 2026)

The first intro of the site: a MapLibre map of the archipelago that zooms
out while lines connect 12 islands, with sound (bell, wind, river, gulls,
a passing car) and an attract screen. Replaced on Dec 17, 2026 by
IntroFlight (`src/components/introFlight2/`, a 3D flight over the chart).

These files are kept as they were, at their old paths under this folder.
They are no longer built (nothing imports them).

- `pages/Opening.jsx` was `src/pages/Opening.jsx`
- `components/opening/*` were in `src/components/opening/`
  (`introLanguage.js` stayed there: the map and the new intro use it)
- `components/opening/Opening.css` is the full old stylesheet; the live
  `src/components/opening/Opening.css` keeps only the `.opening-page` rule
  (the full-screen layer the new intro also uses).

To bring it back: copy the files back to their old paths, put
`import "maplibre-gl/dist/maplibre-gl.css";` back in `src/allStyles.js`
(before Opening.css), and in `src/main.jsx` load `./pages/Opening.jsx`
for `Opening` again. The audio files are still in
`src/assets/audio/Opening/` and `maplibre-gl` is still in package.json.
