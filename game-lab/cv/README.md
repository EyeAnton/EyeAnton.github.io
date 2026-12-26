# Case-specific résumés

Use the approved role-specific CV files in English and Russian:
- AI Creative Technologist: Game Lab overview, workflow role, Visual Novels project opened from Game Lab.
- AI Artist: AI Artist role.
- Motion Designer: Motion Designer role, Ad Lab opened from Game Lab.

The main portfolio's original CV is not changed. (The project-specific override is gated by the Game Lab entry query.)

The header downloads the selected CV. The original Figma-style guest cursor (shared `/guest.js`) offers it as a draggable file near the end of each case, with the same clickable CV preview and download. Game Lab overview shows the CV after the same seven-second delay as the main portfolio. On touch screens, the file lands in a fixed reachable location; keyboard and reduced-motion access are retained.

After replacing approved PDFs, regenerate the matching preview files:
```
uv run --with pymupdf python tools/game_lab_cv_thumbs.py
```
