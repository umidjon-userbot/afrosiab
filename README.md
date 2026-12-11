# Afrasiab Memory Museum

An immersive 3D virtual museum of the 7th-century Sogdian wall paintings from Afrasiab (Samarkand), the "Hall of the Ambassadors".

Built with React 19, TypeScript, Three.js via React Three Fiber, Tailwind CSS v4 and Framer Motion, bundled with Vite.

## Run it

```bash
npm install
npm run dev            # local dev server
npm run build          # typecheck + production build in dist/
npm run build:single   # one self-contained index.html in dist-single/
```

## What's inside

| Room | Where in the 3D hall | What it does |
|---|---|---|
| 01 The Discovery | Entrance gallery east of the hall | Wall panels about the mound, the 1965 discovery and the plan of Room 1; opens the timeline |
| 02 The Ambassadors | Facing the west wall | Hotspots for each delegation, the inscription, the lost centre and the sufa bench |
| 03 The Royal World | South wall ↔ north wall | The Nowruz procession and the Chinese court; one button turns the camera between them |
| 04 Daily Life | Hall corner, markers on all walls | Filterable gallery of clothing, music, animals, objects and ritual details |
| 05 The Restoration | Facing the east wall (the entrance wall) | Before/after slider across three evidence layers for any wall |

Controls: drag to look, WASD or arrow keys to walk (an on-screen pad appears on touch devices), scroll to step forward. Click a glowing ring or any part of a wall to open the **wall viewer**: zoom and pan (wheel, pinch, double-click), highlighted hotspot with dimmed surroundings, magnified crop, "what you see" and historical context with sources, previous/next, "Return to the complete mural". Esc closes. The fullscreen button uses the browser Fullscreen API.

## Historical honesty — how the content is built

* **No photographs are included.** Every mural image is generated in code (`src/art/`) as a *schematic rendering* from published descriptions. The renderings are labelled as such everywhere they appear.
* Each wall is drawn from one set of figure data in three ways, so hotspots always line up:
  * **Surviving state**: faded and cracked, with lost areas shown as bare plaster
  * **Documentation**: line tracing with hatched lacunae and a 1 m scale bar
  * **Reconstruction**: lost parts of *known* figures completed, with a dashed outline around them. Areas whose content is unknown (e.g. the centre of the west wall) stay blank and labelled "Lost — content unknown"
* Each hotspot carries an evidence level: *Surviving*, *Survives · reading debated*, *Fragmentary · completed here*, or *Lost*. Interpretations are attributed (Grenet, Compareti, Mode, Al'baum…), and sources are listed with each detail.
* Timeline entries are labelled *Established*, *Approximate* or *Debated*.
* The inscription strokes on the west wall are deliberately abstract and are not legible Sogdian.

Content lives in `src/data/content.ts` (walls, hotspots, rooms, timeline, sources) and can be edited without touching the 3D code.

### Main sources
* Encyclopaedia Iranica, "Afrāsiāb ii. Wall paintings" (M. Compareti)
* Smithsonian, *Sogdians: Influencers on the Silk Roads*: Afrasiab mural paintings
* M. Mode, *Court art of Sogdian Samarqand in the 7th century AD* (Univ. Halle)
* F. Grenet & F. Ory, restitution essay (ENS), following the 1998 mission with A. Barbet
* L. I. Al'baum, *Zhivopis' Afrasiaba* (1975)

## Original photographs

`scripts/fetch-photos.mjs` (`npm run photos`) downloads photographs of the murals from **Wikimedia Commons** into `public/photos/` and writes `public/photos/manifest.json`. The GitHub Pages workflow runs it on every deploy.

* It keeps only files whose licence allows reuse: public domain (including Commons' *PD-Art* tag for faithful photos of 2D public-domain art), CC0, CC BY and CC BY-SA. NC and ND licences are skipped.
* Every photo carries its photographer, licence and a link to its Commons page. These appear in the lightbox, the gallery and on the label under each framed photo in the 3D corridor.
* Photos are linked to hotspots in two ways: a hand-picked list of exact file titles, and keyword matching on the title and description for anything else the search finds.
* A full-width wall photograph (currently the west wall) can replace the schematic texture in 3D ("Photo on walls") and in the wall viewer ("Photograph"). Hotspots are hidden there, because their rectangles are placed on the schematic rendering.
* If Commons can't be reached, the build continues and the museum runs without photographs.
* Note: the Commons PD-Art position follows US law. If you reuse the photos commercially outside the US, check the photographer's rights in your country.

## Languages

O‘zbekcha, Русский, English, 中文 and **中文 + O‘zbekcha** (both languages shown together, Chinese first). Use the globe button in the top bar. In Chinese modes, pinyin is shown above the characters (toggle in the same menu). The choice is remembered in the browser.

All texts live in `src/i18n/` (`en.ts`, `uz.ts`, `ru.ts`, `zh.ts`). Every pack has the same TypeScript type, so a missing translation is a build error. Text drawn inside the 3D panels and the mural canvases is localised too.

## Audio guide, tour and ambient sound

* **Audio guide:** every room and detail has a 🎧 button. Uzbek and Chinese narration is AI-voiced (ElevenLabs: voices "Dilzoda" for Uzbek and "Jade" for Chinese). The MP3s and word timings are in `public/audio/`, and the scripts in `src/data/narration.ts`. English and Russian are read aloud by the browser's own voice. Captions highlight each word as it is spoken.
* **Guided tour:** "Start the tour" flies the camera through 15 stops (rooms and key details) and plays the narration for each. It can be paused, skipped or ended.
* **Ambient sound:** the speaker button turns on a generative soundscape (drone, wind and plucked notes in a Hijaz-like mode), made live with the Web Audio API, with no audio files. It gets quieter while the guide speaks.

## Details on the real photographs

When "Photo on walls" is on, the clickable areas are the hand-placed ones in `src/data/photoSpots.ts`. Each is drawn on a specific Commons photo of each wall, and only things visible in the photograph are marked. They link to the same historical texts as the schematic hotspots.

## 3D relief

Painted figures carry a generated height map (`renderRelief()` in `src/art/murals.ts`), used as a bump map. The plaster, cracks and figures catch the gallery lights and change as you walk past.

## Structure

```
src/
  art/        painter.ts (drawing kit), figures.ts (people, horses, camel, geese…), murals.ts (wall compositions, losses, render modes)
  data/       types.ts, content.ts
  three/      Museum.tsx (hall, corridor, lights, dust, light shafts, markers, camera rig), textures.ts
  components/ Chrome.tsx (loading, top bar, room card, mode switch, move pad), MuralViewer.tsx, Overlays.tsx (timeline, daily life, restoration), ui.tsx
  store.tsx   App state (room, render mode, viewer, panels)
```

## Deploy to GitHub Pages

The repo includes `.github/workflows/deploy.yml`. Push to `main`, then in the repository go to **Settings → Pages → Build and deployment → Source: GitHub Actions**. The site appears at `https://<user>.github.io/<repo>/`. `vite.config.ts` uses `base: './'`, so it works under any sub-path.
