# Local story style gallery

The three locale HTML entrypoints load the same gallery.js + gallery.css. The gallery is inserted just before #gift, after the existing mobile book/movie samples. It uses the established product order dialog. No new analytics code or third-party requests were added; the new order button uses the existing data-order-product attribute.

The three original sample styles use fictional children and artwork without baked type. They are illustration samples, not complete print-ready books. Their native cover and spread files stay intact. Small 660 × 440 WebP composites are loaded near the hero; originals only load when a reader opens an example. Film style concepts are posters only for now, with small thumbnails and no play controls. The full poster files are stored to support future video.

Local assets:
- castle / space / family: -cover.webp, -spread.webp, -preview.webp
- rescue / family-film: -poster.webp, -thumb.webp
- Future paid video: rescue.mp4, family-film.mp4 (not generated or published here). Once a real approved video exists and plays correctly, place it beside the artwork and set the corresponding motion flag to true in gallery.js. Verify playback and update the cache version in all three entrypoints. Update the static test to match the approved real-video inventory.

The localized labels, titles, plot descriptions, tab/CTA text are defined in gallery.js. Tests: node --test tests/*.cjs from new-year/fairytale.
