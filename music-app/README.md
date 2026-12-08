# Crate — your own music player

A personal music app for your phone. You add your own song files, they are saved **on the device**, and they play **offline**, like downloaded music in a big-name music app, but you own all of it.

It's a Progressive Web App (PWA): a website that installs to your home screen and behaves like an app. No app store, developer account or subscription needed.

## Features
- **Add music:** pick files (or a whole folder on a computer), drag and drop, or download from a direct link
- **Reads song info automatically:** title, artist, album, genre, track number, year and cover art from MP3, M4A/AAC/ALAC and FLAC files. Untagged files fall back to the "Artist - Title" file name
- **Library:** Songs, Albums, Artists, Genres
- **Playlists:** create, rename, add and remove songs, delete. Smart lists that update themselves: Recently Added, Most Played, Recently Played
- **Player:** mini player, full-screen Now Playing, seek bar, shuffle, repeat (all/one), Up Next queue with Play Next and Play Last
- **Lock-screen, headphone and car controls** through the Media Session API
- **Edit Info:** fix tags and change artwork
- **Remembers where you left off:** queue, song and position
- **Search** across songs, artists, albums and genres
- **Storage screen:** space used, protect music from automatic cleanup, delete everything

## Run it locally
```bash
cd music-app
python3 -m http.server 8000
```
Open http://localhost:8000.

## Put it on your phone
The app must be served over **HTTPS** to install. Any static host works, for example GitHub Pages, Netlify or Cloudflare Pages. Upload the contents of this folder; there is no build step.

On iPhone: open the site in Safari → Share → **Add to Home Screen**. Open Crate from the home screen, then add music. iOS keeps music added in Safari separate from music added in the installed app.

## How it's built
| File | Purpose |
|---|---|
| `index.html`, `styles.css` | Layout and design |
| `app.js` | Library views, player, queue, playlists, importing |
| `tags.js` | Reads song info and artwork from MP3/M4A/FLAC files |
| `db.js` | Stores songs and playlists in the browser's IndexedDB |
| `sw.js` | Service worker, so the app opens offline |
| `manifest.webmanifest`, `icons/` | Home-screen install |

## Known limits (iPhone)
- Volume is controlled by the phone's buttons only (iOS doesn't let web apps set volume).
- OGG/Opus files need iOS 17.4 or later.
- Apple controls how much storage a web app gets. It is usually plenty for a large library, and installing to the Home Screen helps.
- Background playback works, but iOS can occasionally pause a web app that has been paused on the lock screen for a long time.

## Ideas for next versions
Crossfade and gapless playback (Web Audio), loudness leveling like "Sound Check", lyrics display, playlist reordering by drag, backup/export of the library, sorting by album artist and compilations.
