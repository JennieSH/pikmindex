# Development guide

[Back to the README](../README.en.md)

## Local development

The deployment workflow uses Node.js 24. The data scripts need Python 3 and no extra packages.

```bash
npm install
npm run dev      # http://localhost:5173/
npm run lint
npm run build
npm run preview  # http://localhost:4173/pikmindex/
```

The dev server runs at `/`. Production builds and the preview server use `/pikmindex/`, the path GitHub Pages serves the site from. The base path is set in [`vite.config.ts`](../vite.config.ts).

## Project structure

| Path | Contents |
|---|---|
| `src/App.tsx` | Page layout, search, color filter, and collection state |
| `src/components/Pikmin/` | Category sections and decor cards |
| `src/components/FloatingButton/` | Category menu and scroll-to-top button |
| `src/components/BackupControls.tsx` | Export and import buttons |
| `src/utils/collection.ts` | Reading and writing the collection in localStorage |
| `src/utils/backup.ts` | Creating and validating backup files |
| `src/types.ts` | Data types |
| `public/data/decor.json` | Decor data |
| `scripts/scrape_wiki.py` | Wiki sync script |

## Deployment

Every push to `master` runs [`deploy.yml`](../.github/workflows/deploy.yml), which lints, builds, and deploys to GitHub Pages. It can also be started manually.

## Updating the data

The data lives in `public/data/decor.json`. A Python script that uses only the standard library collects it from Pikipedia.

```bash
npm run scrape        # preview new categories, variants, and colors on the wiki
npm run scrape:apply  # write them to decor.json
python3 .claude/skills/update-decor/scripts/check_decor.py
```

- **Additive updates**: the script only adds new entries, so reviewed content stays intact. Chinese names are filled in separately and checked against official announcements and the game.
- **Stable IDs**: category and variant IDs are the keys of each saved collection. When the wiki renames a category, an alias maps it to the existing ID so that no progress is lost.
- **Data checks**: the check script finds missing Chinese names, duplicate categories, mismatched colors, and removed IDs.

The whole workflow is also available as a Claude Code skill, [`update-decor`](../.claude/skills/update-decor/SKILL.md) (written in Chinese).

## Technical constraints

- Collections are stored in localStorage under `pikmin-collection`, with keys in the form `{categoryId}__{variantId}__{color}`. There is no migration, so changing an ID loses its saved progress.
- A variant is shown as rare when its ID contains `rare`.
- A color is shown only if it is in both the category's `availablePikminColors` and the variant's `imageUrls`.
- Decor images load from the Pikipedia image host, and interface icons load through Iconify. Both need an internet connection.

## Manual test checklist

There are no automated tests. Before a release, check that:

- Collecting a card, starring it, and undoing it updates the category and overall progress.
- The collection is still there after a reload.
- Chinese search, English search, and the color filter show the right decor.
- The category menu scrolls to the chosen category.
- An exported file can be imported again, and cancelling the confirmation changes nothing.
- An invalid file shows an error and leaves the collection unchanged.
- The layout works at desktop and phone widths.
