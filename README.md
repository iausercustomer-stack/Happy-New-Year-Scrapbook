# Happy New Year — 2026 Wrap Up Scrapbook

A romantic, single-page digital scrapbook website featuring a warm cream graph-paper canvas, scalloped pastel side borders, a tilted taped Polaroid hero with interactive memory search, a **"Play the song"** vinyl + YouTube player spread, an alternating 12-month **"2026 WRAP UP"** timeline, and an icy light-blue watercolor closing collage.

## Project Structure

- `index.html` — Main semantic markup for all 4 sections, lightbox, and customization drawer
- `css/styles.css` — Graph-paper theme, watercolor layout, responsive breakpoints, and animations
- `js/app.js` — Editable `DEFAULT_SCRAPBOOK_DATA` config, timeline/collage rendering, YouTube + Web Audio/MP3 player, and live editor
- `assets/photos/` — Sample couple photography (replace with your own photos)
- `assets/stickers/` — Transparent hand-painted watercolor & photo-cutout stickers

## How to Run & Customize

1. Open `index.html` directly in any modern browser (or serve locally / deploy to Netlify, Vercel, or GitHub Pages).
2. **In-browser editing:** Click the subtle pencil icon in the top-right corner to replace photos, edit any month's handwritten reflection, paste a custom YouTube song link, or upload an MP3 track.
3. **Permanent edits for deployment:** Replace image files in `assets/photos/` and update `DEFAULT_SCRAPBOOK_DATA` (text, `youtubeVideoId`, and photo paths) at the top of `js/app.js`.
