# Afrosiyob · Journey Through Time

A virtual visit to the Hall of the Ambassadors in Samarkand. The mural viewer, puzzle, tour and WebXR scenes use documented images from Wikimedia Commons. The east wall uses NAHF digital restoration. The comparison tool pairs photographs of three walls with NAHF restorations. The virtual room, lighting and excavation props are interpretive.

## Development

Use Node 22.12 or later. Run `npm ci`, then `npm run photos` to fetch the reviewed Commons photographs and credits. The main wall images and selected details are bundled with attribution in scripts/wall-backup.json in case Commons is unavailable. Run `npm run dev` for local development, `npm run build` for GitHub Pages or `npm run build:portable` for a standalone browser file.

See AFROSIYOB-UZ.md for the optional guide API and offline instructions.
