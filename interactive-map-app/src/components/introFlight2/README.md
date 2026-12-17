# The Hochelaga Archipelago • IntroFlight 2

In interactive-map-app, run node install-intro-v2.mjs "path/to/Hochelaga-intro-astra-package.zip" with the project's existing React, Vite and three.js. The installer accepts the extracted directory too. It writes new files under src/components/introFlight2, src/pages/Opening.flight2.jsx and public/intro/v2. It leaves your existing route and intro intact.

For a lightweight test you can instead pass a directory with just the three uploaded .base64.txt files. The installer includes the five JSON datasets and uses matching files from the package when available. This test uses the small texture, the JPEG reference and fallback fonts. Use a separate checkout for the quick test if you plan to switch to the zip. The installer preserves existing files with different contents. Use the complete package for the 5600 chart, original PNGs and typography.

## Integration
See src/pages/Opening.flight2.jsx. Place IntroFlight in the existing Opening wrapper. Pass the current en or fr language, onReady={openingReady}, onExplore={start}, onSkip and onCue. Keep the language selector and check the transition hook imports against your branch. Skip and Escape advance to the title. Explore, an ordinary key or a click clears the title and paints the clean map before calling start. Reduced motion or WebGL failure goes directly to the title. Sounds are hooks only. The cues are rotor, river, landmark, connect and arrive.

## Tuning
Edit flightConfig.js. Eye and target use km east/up/south from the Montréal anchor. The flight takes 40 seconds or about 30 at low quality. Force /intro?quality=high, medium or low. By default phones use low. Desktop probes frame intervals for 890 ms. High requests 5600 after 2800 when supported. Medium removes shafts and uses smaller shadows and five focus samples. Low omits the lens pass and shadow maps.

The chart uses xMidYMid meet. The 1920 × 1080 and 1440 × 900 plates provide the controls and names at handoff. Other ratios centre the nearer reference at chart scale with paper margins. The references show the French map UI. Check other sizes and the English map in the actual app. Notre-Dame has no edge, so it lights just after Sainte-Hélène. The bridge anchors and landmark silhouettes are interpretive. Habitat has 354 boxes.

## Browser checks
For QA only, run npm.cmd install --no-save --package-lock=false playwright and npx.cmd playwright install chromium. Start npm.cmd run dev. From another terminal in the same directory, use the Vite origin in this command.

node src/components/introFlight2/capture.mjs http://localhost:5173/ en all visible

Use fr for French or stills-only instead of all to omit timings. The script removes its temporary entry and writes 21 full HD frames plus a lock close-up at 11 s under intro-stills-en or intro-stills-fr. handoff-50.png compares the clean composite and the reference. orthographic-50.png compares the raw chart and the reference so the UI and margins will differ. report.json records pixel differences, texture size, median and p95 frame intervals and CPU submission time. Test on the exhibition laptop.

## Credits
Keep the project's chart credits and font licences. Simplified shores come from hochelaga-target-islands-filtered.geojson and hochelaga-extra-islands.geojson. © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright.
