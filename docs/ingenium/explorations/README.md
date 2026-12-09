# Homepage explorations

Four homepage studies, reachable at `/?study=<id>` after hydration. Not linked; the regular homepage is unchanged. Checkpoint of the prior implementation: tag `checkpoint/ingenium-1r`.

| id | palette | type | artwork treatment | reveal |
|---|---|---|---|---|
| `obsidian` | #0a0a0b, #ede7da, crimson #b4232c | Cormorant italic, giant, difference blend | vertical slit plus small detail crop | rise / wipe |
| `prussian` | #17324d grid, ivory, brass #b59a61 | Big Shoulders thin, outlined surname | drawings as ivory line, paintings as grayscale screen; engineering title block | wipe |
| `ivory` | paper #f2ece0, ink #16120e, oxblood #6b1e24 | Fraunces roman plus italic | tondo over golden-section construction; ex-libris avatar | iris |
| `chiaroscuro` | k-means of Zurbarán, Ribera, Velázquez | Cormorant roman, small caps | full-bleed painting under a darkness gradient | light |

Shared: `KineticMenu`, GSAP primitives, `ArtworkImage`, `StudyArt` (lazy per-spec mount, reveal on `previewSection`), NACA 2412 and Kármán diagrams on Projects and Research hover.

Screenshots: `S<n>-<id>-{home,projects,research,about}-1440.jpg`, `S<n>-<id>-mobile-390.jpg`. Mobile layouts are stacked fallbacks, not designed.
