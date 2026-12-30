# Floorcery Home Designer (個人家居設計版)

A personal web app for planning a home in 2D and 3D, built as a fork of the open-source
[Floorcery](https://github.com/kafk3d/floorcery) editor (MIT). It runs entirely in the browser,
stores everything on the device, needs no backend or AI service, and can be installed on an
iPad as an offline-friendly web app from GitHub Pages.

## What this fork adds

- **Centaline (中原地產) floor plan import mode** — _File → Trace a floor plan_ now has a
  **Plan style** option. _Centaline colour plan (grey walls)_ ignores red dimension lines,
  yellow room fills and watermarks, detects only grey wall bands, and merges paired wall
  faces into wall centre lines. _General black-and-white plan_ keeps the original detector.
- **Custom furniture workshop (自訂傢俬)** — the hammer button in the top bar opens a builder
  with 12 parametric templates (wardrobe, TV stand, bookshelf, storage cabinet, shoe cabinet,
  console table, desk, dining table, bed, sofa, base cabinet, counter). Set exact width, depth,
  height, colour and options (drawers, countertop, upper cabinets, sink/hob, handles), preview
  in 3D, save to **My furniture**, then place it on the plan and move it freely. Saved pieces
  appear in the normal furniture library and can be exported/imported as a JSON list.
- **Traditional Chinese first** — browsers set to `zh-HK`, `zh-TW`, `zh-MO` or `zh-Hant` start in
  Traditional Chinese; all new controls are translated into all 20 interface languages.
- **iPad / GitHub Pages** — PWA manifest, icons and an offline service worker are included.
  `.github/workflows/deploy-pages.yml` builds and deploys the static site to GitHub Pages on
  every push to `main`.
- **Simplified static build** — the developer-only "Connect agents" button is hidden in
  production builds; there are no cloud, account or AI features.

## Your Home starter plan

The digitised plan of your own flat is bundled at `src/data/my-home.json` and is the app's
default project: a fresh browser opens it automatically, and browsers that already hold an
older starter plan get a one-time "My Home" plan added and selected (starter version `v3`,
which adds the small-bedroom furniture layouts). A copy is also kept at `..\my-home.json`
in the parent folder. Note that this public repository therefore contains the digitised
layout and the source `public/design.png` floor plan image. The plan is generated from the
Centaline floor plan `design.png` in the parent folder:

- Dimensions are taken from the printed millimetre chains on the drawing (overall
  `9250 × 7050 mm` interior footprint plus balcony, U.P. and A/C platform).
- Rooms: Master bedroom (`主人房 MBR`), bedroom 2 (`睡房 2 BR2`), bedroom 3 (`睡房 3 BR3`),
  living/dining (`客飯廳 LIV. & DIN.`), open kitchen (`開放式廚房 OPEN KIT.`), hallway (`走廊`),
  bathroom (`浴室 BATH.`), master bathroom (`主人浴室 M.BATH`), balcony (`露台 BAL.`),
  utility platform (`工作平台 U.P.`, uncounted) and A/C platform (`冷氣平台`, uncounted).
- Doors, windows, sliding balcony door and railings are placed with wall thicknesses 75–250 mm.
- Site is set to Hong Kong with a `45°` north angle so the main balcony/window façade faces
  south-east (向東南/南). Sunrise, sunset and sunlight patches follow this setting. Adjust it in
  Settings → Project if your unit's true orientation differs.
- Ceiling height defaults to `2800 mm`; change it in Settings → Project → Heights.
- Walls are modelled as they appear on the plan. Do not demolish or move structural walls; keep
  the plan as a record of the existing condition and furnish it instead.

The starter now furnishes BR2 and BR3 with the two compact children's-room layouts (see
`..\small-rooms-design.md` and `..\br2-br3-layout.png`): a loft bed with a guard rail along
the side wall, a five-step drawer staircase cabinet beside its foot, a desk under the loft
facing the wall, and a rug and floor cushion by the window. The two bedroom swing doors are
shown as sliding doors so the entry lane beside the staircase stays clear. The loft bed and
staircase cabinet use two dedicated furniture types, `loftbed` and `stairdrawers`, rendered
in 2D and 3D by `src/furniture/models/kidsRoomFurniture.ts`.

### Import it again on any device

The app already opens **My Home (我的單位)** on first visit. To restore a backup or add another
copy:

1. Open the app (local dev URL or your GitHub Pages URL).
2. Open **File** (檔案) → **Import plan** (匯入圖則) and choose `my-home.json`
   (on iPad, save it in iCloud Drive / Files first).
3. The plan opens as a new local project, saved in that browser's storage (IndexedDB).

Projects are stored per device. To continue on another device, use **File → Export project
JSON** and import the exported file there. Export a backup from time to time: browser storage
can be cleared by the system.

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub (for example `home-designer`) and push this
   repository to it (`main` branch).
2. In the repository open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the _Deploy to GitHub Pages_ workflow manually). The workflow runs
   `npm ci`, `npm test`, builds with `BASE_PATH=/<repository-name>/` and publishes `dist/`.
4. Your app is available at `https://<your-account>.github.io/<repository-name>/`.
5. On the iPad: open that URL in Safari → **Share → Add to Home Screen**. After the first load
   the service worker caches the app shell so it opens offline.

The workflow only deploys the static application plus whatever is already in `public/` and
`src/data/` (currently `public/design.png` and `src/data/my-home.json`).

## Local development

Requires Node 22.18 or newer (`.nvmrc` selects Node 24).

```sh
npm ci
npm run dev      # local development server
npm test         # source, types, unit tests and translation checks
npm run build    # static build in dist/
npm run test:e2e # Playwright browser tests
```

To preview a GitHub Pages style sub-path build locally:

```sh
BASE_PATH=/home-designer/ npm run build
npm run preview
```

## Credits and licence

Forked from [kafk3d/floorcery](https://github.com/kafk3d/floorcery), itself a fork of
[wy51ai/floorplan-3d](https://github.com/wy51ai/floorplan-3d). MIT licensed; the original
licence and copyright notice are preserved in [LICENSE](LICENSE). Third-party assets keep
their own licences (see `public/catalog/ATTRIBUTION.md`). Product names and marks belong to
their owners.
