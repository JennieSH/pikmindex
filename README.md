# Pikmin Decor Dex

English | [繁體中文](README.zh-TW.md)

A collection tracker for Decor Pikmin in Pikmin Bloom. It is for players who want to see at a glance which decor and colors they have and which are still missing. The interface is in Traditional Chinese, with English names next to the Chinese ones.

**[Open the app](https://jenniesh.github.io/pikmindex/)**

## Features

- **See what is missing**: collected decor appears in color and the rest in gray, with progress per category and overall.
- **Find decor quickly**: search in Chinese or English, filter by Pikmin color, or jump straight to a category.
- **Track rare and elite decor**: rare variants are listed separately, and you can star the elite Pikmin you own.
- **Keep your own records**: no account needed. Export your collection to back it up or move it to another device.

## Screenshots

![Desktop view: collected decor in color, missing decor in gray](docs/screenshots/desktop.png)

| Collection | Search | Categories |
|---|---|---|
| ![Collection on a phone-sized screen](docs/screenshots/mobile-collection.png) | ![Search results for sushi](docs/screenshots/mobile-search.png) | ![Category menu with completed categories checked](docs/screenshots/mobile-categories.png) |

The screenshots use sample data.

## Getting started

The app runs in a web browser, with nothing to install. It needs an internet connection to load the decor images.

1. Open [Pikmin Decor Dex](https://jenniesh.github.io/pikmindex/).
2. Tap a category heading to open it.
3. Tap a decor card to mark it as collected. Your progress is saved automatically.

## How to use it

**Mark decor.** Tap a card to mark it as collected, and tap it again to undo. A collected card shows a ★ in the corner; tap it to mark that Pikmin as elite. Undoing a collected card also removes its star.

**Search and filter.** Type a location or decor name in the search box. Tap one or more color dots to show only those colors, and tap a dot again to turn it off.

**Jump to a category.** Tap the round button at the bottom right, then choose `地點` (Locations) or `特殊` (Special). Categories you have completed have a check mark.

**Back up and restore.** Tap `匯出` (Export) to download a backup file. To restore it, tap `匯入` (Import) and choose the file. The app shows both collected counts and asks you to confirm before replacing anything.

## Before you rely on it

- Your collection is stored only in the browser you use and is never uploaded. It does not sync between browsers or devices.
- Clearing your browser data deletes your collection. Export a backup first.
- Importing a file replaces the current collection. It does not merge the two.

## FAQ

**How do I move my collection to another device?**
Export it on the old device, send the file to the new one, and import it there.

**Why is my collection empty?**
You may be in a different browser or a private window, or the browser data may have been cleared. If you have a backup, import it.

**Can I use it offline?**
No. The page and the decor images are loaded from the internet.

**Which browsers does it work in?**
It has been checked in Chrome on macOS, at desktop and phone screen sizes. Safari, Firefox, and physical phones have not been tested for this guide.

## How it is built

- **React 19, TypeScript, Vite, and Tailwind CSS 4**: a single-page app with one layout that adapts to desktop and phone screens.
- **No backend**: decor data is a static JSON file, and collections stay in the browser's localStorage. GitHub Actions deploys the site to GitHub Pages.
- **Wiki sync that protects reviewed data**: a Python script using only the standard library finds new decor on Pikipedia. It only adds entries, so reviewed content stays intact.
- **Stable IDs**: saved collections depend on category and variant IDs. When the wiki renames a category, an alias maps it to the existing ID so that no progress is lost.
- **Checked backups**: an imported file is validated first, and an invalid file leaves the current collection unchanged.

## Development

See the [development guide](docs/DEVELOPMENT.md) for local setup, project structure, deployment, and updating the decor data.

## Disclaimer

This is an unofficial, non-commercial fan project. It is not affiliated with Nintendo, Niantic, or Scopely. Game images and names belong to their respective owners.

Decor data and images come from [Pikipedia](https://www.pikminwiki.com/Decor_Pikmin). Its text is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and has been adapted and translated for this project.
