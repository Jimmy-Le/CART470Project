# CART470Project

### A wonderful project with a wonderful team

An interactive map of the Hochelaga Archipelago (the islands around Montréal), drawn in the style of an old engraved chart. Click an island to fly to it and open its page; the content of each island (descriptions, images, audio, connections) is managed in the admin page.

---

## Browser support

**Use Chrome or Edge (Chromium-based browsers).**

The map relies on SVG blend modes and textures that Chromium renders as designed. Firefox draws some of these layers differently (for example the mainland can look grey and grainy, and the woods look blurred). This is a browser difference, not a bug in your setup: if the map looks strange, open it in Chrome or Edge first.

---

## Setup

Requirements: [Node.js](https://nodejs.org/) (LTS) and access to the project's MongoDB database.

1. Install everything (root, front end and back end):

   ```
   npm run setup
   ```

2. Create `server/.env`. It is **not** in git (it holds passwords), so ask a teammate for the values. The server reads:

   | Variable                                                           | Used for                                                                                                                                                              |
   | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | `MONGODB_URI`                                                      | MongoDB connection string (required, the server will not start without it)                                                                                            |
   | `PORT`                                                             | Optional, defaults to `3001`                                                                                                                                          |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | Google Drive access for images and audio                                                                                                                              |
   | `ISLAND_PICTURES_FOLDER_ID`, `ISLAND_AUDIO_FOLDER_ID`              | Drive folders for island pictures and audio                                                                                                                           |
   | `SESSION_SECRET`                                                   | Signs admin sign-in sessions: a random string of at least 32 characters (see _Admin accounts_ below). Without it, everyone is signed out whenever the server restarts |
   | `COOKIE_SECURE`                                                    | Optional: `true` to send the sign-in cookie over HTTPS only (automatic when `NODE_ENV=production`)                                                                    |

   Never commit `.env`.

---

## Running

From the project root:

```
npm run dev
```

This starts both parts:

- Front end (Vite): http://localhost:5173 (the map is at http://localhost:5173/map, the admin page at `/admin`)
- Back end (Express + MongoDB): http://localhost:3001

The front end forwards `/api/...` requests to the back end. If every island says "Île non-disponible", the back end is not running or could not connect to MongoDB: check the terminal for `Connected to MongoDB`. The most common cause is a missing or empty `server/.env`.

### Admin accounts

The admin page (`/admin`) asks for a username and password. Anyone can read the islands (the map needs them), but adding, changing, deleting or uploading needs a signed-in admin; the server checks this on every request (`server/auth.mjs`).

- Passwords are never stored, only a salted scrypt hash, in MongoDB (`AdminUser`).
- Signing in sets an HttpOnly cookie, signed with `SESSION_SECRET`, valid for 8 hours.
- After 20 wrong attempts from one address, sign-in is locked for 15 minutes; the sign-in page shows how many attempts are left.

Accounts are managed from a terminal, in the `server` folder (never through the website):

```
npm run create-admin -- <username>              # type a password (hidden, at least 12 characters)
npm run create-admin -- <username> --generate   # a random six-word passphrase, shown once
npm run create-admin -- <username> --delete
npm run create-admin -- --list
```

Running it again for an existing username resets that password, which also signs that account out everywhere. To make a `SESSION_SECRET`:

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

The password only travels encrypted if the site is served over HTTPS: make sure the deployed site uses HTTPS.

### Credits

The credits page (`/credits`) reads its text from the database (`GET /api/credits`). Edit it on the admin page, **Credits** tab: sections, people, the opening and ending lines, each in French and English. Saving needs a signed-in admin. The first time the server finds no credits in the database, it writes the starting content from `server/creditsDefault.mjs`. If the server cannot answer, the credits page says so instead of showing an old list.

Going from the map's compass to **Crédits**, the map folds into the paper boat; **Back to map** unfolds it again. The folding sheet is a picture of the map at its opening view, without frame or compass: `interactive-map-app/src/components/credits/fold-map.webp` (the map's 1400 × 900 view, rendered at 2.4×) and `fold-map-wide.webp` (the same with as much again all around, viewBox `-700 -450 2800 1800`, at 1×). If the map's look changes, render both again from `/map` (hide everything in `.smp-map` but its `svg[role="group"]`) so the picture still lines up with the live map.

The street (`components/credits/paperCity.js`, pieces drawn in `paperArt.js`) grows with the number of sections, so any number can be added on the admin page. Behind each street and between streets stands a landmark, taken in turn from the list `ROUND` in `paperCity.js` (it starts again when there are more streets than landmarks): Habitat 67, the Seaway lift bridge (its span goes up and down), downtown, the Montréal-Est refinery (with smoke), the Biosphère, the port's container cranes, the Olympic Stadium, the Rivière-des-Prairies generating station and the Vieux-Port silos. At street level: the Café de la Maison ronde (Square Cabot) near the start, and the Native Friendship Centre after the land acknowledgement section; two map turtles on a log sit in the water at that section and pull their heads in when the boat goes by. The land acknowledgement is found by its heading (a label containing *land*, *territ*, *autochton* or *indig*); without one, the centre and the turtles go to the second and first streets.

Also on the street: people walking both ways, a dog walker and cyclists (their wheels turn), two people waiting at the café window, paper clouds in two layers. Tapping the turtles makes them pull their heads in and say a line (the lines are in `creditsData.js`, `UI.FR.turtleLines` / `UI.EN.turtleLines`). At the end, with the snow, evening falls: the windows light up one building after another, the lamps come on and the river carries the light. The **Sound** button (top right, off by default) plays the river, gulls now and then, a low industrial hum near the refinery and the port, and the wind in the snow (`creditsSound.js`, using the opening's recordings in `src/assets/audio/Opening/`).

### Production build

To check the real (deployed) speed, which is much faster than the dev server:

```
cd interactive-map-app
npm run build
npm run preview
```

Then open http://localhost:4173/map (keep the back end running).

---

## Where the map lives

`interactive-map-app/src/components/stylizedMapPreview/`

| Path                                       | What it is                                                           |
| ------------------------------------------ | -------------------------------------------------------------------- |
| `StylizedMapPreview.jsx`                   | Main map component: layers, camera, island selection, folio          |
| `mapGeometry.js`                           | Projection (`MAP_BOUNDS`, `mapProjection`) and path simplification   |
| `baseMapCoastlines.js`, `coastlinePlan.js` | Keeps island and water coastlines aligned at every level of detail   |
| `StylizedWaterLayer.jsx`                   | Water with the watercolor texture                                    |
| `WatercolorShorelines.jsx`                 | Engraved waterlines around the coasts                                |
| `LandOrnamentLayer.jsx`                    | Woods, fields, hills, roads and villages on the mainland             |
| `MapPaperLayer.jsx`                        | Paper grain                                                          |
| `IslandLabelLayer.jsx`, `islandGroups.js`  | Island names and the "Détail" groups of small islands                |
| `IslandFolio.jsx`                          | The island page that slides in                                       |
| `data/`                                    | Geography (GeoJSON from OpenStreetMap) and generated decoration data |
| `textures/`                                | Generated texture images used by the map                             |
| `textureGenerate/`                         | Offline Python generators (see below)                                |

---

## Offline generators (Python and Node scripts)

Much of the map's decoration is **generated once, offline**, and saved as data files. The website only loads the results; none of these scripts run in the browser or need to run while the site is running.

Run them **only when the geography changes** (islands or water added or edited) or when you want to change how a decoration looks.

All of them use the same fixed projection, `mapProjection()` in `mapGeometry.js`, so their output lines up exactly with the map.

| Script                                                                     | Generates                                                            | Read by                    | Needs                                             |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------- | ------------------------------------------------- |
| `generateCoastlinePlan.mjs`                                                | `coastlinePlan.js`                                                   | `baseMapCoastlines.js`     | Node                                              |
| `textureGenerate/generateEngravedShorelines.py`                            | `data/engravedShorelines.js`                                         | `WatercolorShorelines.jsx` | Node, Python, NumPy, Shapely                      |
| `textureGenerate/generateLandOrnaments.py`                                 | `data/landOrnaments.js`                                              | `LandOrnamentLayer.jsx`    | Node, Python, NumPy, SciPy, scikit-image, Shapely |
| `textureGenerate/generateWatercolorTexture.py` (uses `watercolorEdges.py`) | `textures/watercolor-wash.webp`, `textures/water-wash-metadata.json` | `StylizedWaterLayer.jsx`   | Node, Python, NumPy, Pillow                       |
| `textureGenerate/generatePaperTexture.py`                                  | `textures/paper-grain.webp`, `textures/paper-grain-metadata.json`    | `MapPaperLayer.jsx`        | Python, NumPy, Pillow                             |

Install the Python packages once:

```
pip install numpy scipy scikit-image shapely pillow
```

### How to run them

From `interactive-map-app/`:

```
node src/components/stylizedMapPreview/generateCoastlinePlan.mjs
```

From `interactive-map-app/src/components/stylizedMapPreview/textureGenerate/`:

```
python generateEngravedShorelines.py
python generateLandOrnaments.py
python generateWatercolorTexture.py
python generatePaperTexture.py
```

Each script uses a fixed random seed, so running it again on the same data gives the same result.

**Watercolor strength.** `generateWatercolorTexture.py` reads the optional `WATERCOLOR_STRENGTH` environment variable: `intermediate` (default), `strong` or `very-strong`. For example, in PowerShell:

```
$env:WATERCOLOR_STRENGTH = "strong"; python generateWatercolorTexture.py
```

### After adding or editing islands or water

Regenerate in this order, then rebuild and check the map:

1. `generateCoastlinePlan.mjs`
2. `generateWatercolorTexture.py`
3. `generateEngravedShorelines.py`
4. `generateLandOrnaments.py`

If you forget step 1, the map still works but checks every coastline live in the browser, which gets slow. In development the browser console then shows a warning: `[map] coastlinePlan.js is out of date`.

### The map extent is fixed (`MAP_BOUNDS`)

The projection no longer depends on which islands are loaded: it uses the fixed `MAP_BOUNDS` in `mapGeometry.js` (the exact extent of the original 23 islands). This means adding islands never moves or rescales the map, and the generated files stay aligned.

If new islands fall outside the current extent (for example Îles de la Paix or Îles de Varennes) and the map needs to show a wider area: change `MAP_BOUNDS` once, then regenerate **all** of the files above.

### Known issue: two generators still use their old paths

`generateWatercolorTexture.py` and `generatePaperTexture.py` were written to live directly in `stylizedMapPreview/` and still use paths from there. Inside `textureGenerate/` they:

- write their output to `textureGenerate/textures/` instead of `stylizedMapPreview/textures/` (the map would keep using the old texture), and
- for the watercolor script, look for `mapGeometry.js` and `data/` in the wrong folder, so it stops with an error.

Until their paths are updated, copy the output into `stylizedMapPreview/textures/` by hand (paper texture), or fix the paths before running the watercolor script.

---

## Performance notes

Things that were measured and changed, so they are not undone by accident:

- **Water texture is a clipped image, not a pattern fill.** The watercolor used to be an SVG `pattern` on every water path. Chrome re-rendered the whole 2170×2575 texture at the new scale on every frame of a zoom (3–5 fps). It is now one `<image>` clipped to the water shapes (`StylizedWaterLayer.jsx`), which the browser can scale directly (about 20 fps). It looks the same.
- **Island data is loaded once.** The map loads `/api/islands` once and shares it with the island page through `islandDataContext.js`, instead of fetching again every time a page opens. If the back end was down when the map loaded, refresh the page after starting it.
- **Fixed projection** (`MAP_BOUNDS`), see above.
- How it was measured: hide one layer at a time in the browser and record the frame rate of the same flight (overview → Île Perrot → overview). Measure the production build (`npm run preview`) with the browser window visible; the dev server and hidden windows give much worse numbers.

---

## On the use of AI

This is a content-led project. AI tools were used as assistants during development, not as authors.

### How AI was used

- **Code:** AI coding assistants (Claude, ChatGPT and Gemini) helped debug problems, suggest solutions and write parts of the code. All code was reviewed, tested and adapted by the developer.

### What was done by people

- The concept, the research, the choice of islands, stories and places, and all editorial decisions.
- The content of each island (descriptions, stories and connections), written by Liz Miller and the team.
- The Indigenous content and land acknowledgement, guided by Liz Miller.

No AI-generated images or audio were used.
