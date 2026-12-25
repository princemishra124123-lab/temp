# Cute Birthday Digital Gift Game 🎀

A multi-screen pastel retro-window **interactive birthday gift game** — no single scrolling page, no framework build step, and super easy to customize in 2 minutes!

## Game Screens
1. **Start Gate (`Surprise.exe ♡`)** — Cozy pastel window with playful chrome buttons and floating petals.
2. **Mini-Game (`Perfect Match ♡`)** — 3×3 memory matching game (4 pairs + live center counter). Unlocks the **Verify & Open Gifts** button and confetti celebration!
3. **Gift Hub (`Birthday Gifts ♡`)** — Pick any of the 3 surprises to unwrap:
   - **Our Song ♫** — Spinning vinyl record with animated tonearm, dark mini-player, and built-in music-box melodies (or your own MP3 / Spotify link!).
   - **My Letter ♡** — Lined notebook paper letter with cherry blossom branch and tappable heart-cat sticker.
   - **Flowers ♡** — Interactive tulip bouquet where each tulip blooms a birthday wish + a petal shower button.
4. **Bonus Finale (`Make a Wish 🎂`)** — Unlocks after opening the 3 gifts: tap each flickering candle (or click the button) to blow them out, trigger confetti, and reveal your keepsake summary card!

## How to Personalize (2 Minutes)
Open [`config.js`](./config.js) in any text editor and update:
- `friendName` and `senderName` (auto-fills everywhere `{friendName}` and `{senderName}` appear)
- `matchGame.photos` — drop 4 real photos of your friend into `assets/photos/` and change the `src` paths (e.g. `"assets/photos/1.jpg"`)
- `songs.tracks` — leave `audioSrc: ""` to keep the built-in lo-fi music box melodies, **or** drop an `.mp3` into `assets/` and set `audioSrc: "assets/our-song.mp3"` (and optionally paste a `spotifyUrl`)
- `letter.paragraphs` — write your own heartfelt friendship note
- `flowers.wishes` — add your own inside jokes and birthday wishes!

## How to Run
- **Easiest:** Just double-click `index.html` in your browser!
- **Or share online for free:** Drag-and-drop this folder onto Netlify Drop, Vercel, or GitHub Pages, then send the link to your friend!
