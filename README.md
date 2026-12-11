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

## Adding licensed photographs (next step)

If you obtain photographs whose licence allows it (e.g. museum-supplied images, or Wikimedia Commons files under CC BY-SA with attribution), add a fourth `RenderMode` that draws the photo onto the canvas in `renderMural()` (`src/art/murals.ts`). Hotspot rectangles in `content.ts` are in normalised mural coordinates, so they will need re-measuring against each photograph. Show the photographer and licence in the viewer's caption.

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
