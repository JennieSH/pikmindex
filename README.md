# Pikmin Decor Dex

A collection tracker for Decor Pikmin in Pikmin Bloom. Look up decor in Chinese or English and record which colors you have collected. The interface is in Traditional Chinese.

![The collection view, with collected decor shown in color](docs/screenshot.png)

## Features

- Browse decor by location or special event, with rare variants listed separately
- Search in Chinese or English, and filter by Pikmin color
- Mark decor as collected or elite (★), with progress per category and overall
- Export and import your collection to back it up or move it to another device

Your collection is stored only in the browser's localStorage and is never uploaded. Export a backup before clearing your browser data. Importing a file replaces the current collection.

## Tech stack

React 19, TypeScript, Vite, and Tailwind CSS 4, deployed to GitHub Pages with GitHub Actions. There is no backend: the decor data is a static JSON file.

## Local development

```bash
npm install
npm run dev      # http://localhost:5173/
npm run build
npm run preview  # http://localhost:4173/pikmindex/
```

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

The whole workflow is also available as a Claude Code skill, [`update-decor`](.claude/skills/update-decor/SKILL.md) (written in Chinese).

## Disclaimer

This is an unofficial, non-commercial fan project. It is not affiliated with Nintendo, Niantic, or Scopely. Game images and names belong to their respective owners.

Decor data and images come from [Pikipedia](https://www.pikminwiki.com/Decor_Pikmin). Its text is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and has been adapted and translated for this project.
