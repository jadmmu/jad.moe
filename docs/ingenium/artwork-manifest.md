# Artwork manifest

Every historical image on the site, where it came from, its rights status, and where it is used. The runtime registry is `src/content/artworks.ts`; this file is its documentation.

All reproductions were downloaded once from Wikimedia Commons on 2026-12-08 using the Commons `Special:FilePath` endpoint, after reading each file's metadata (`LicenseShortName`, `Artist`, `DateTimeOriginal`, `Credit`) through the Commons API. Nothing is hotlinked. Originals are not committed; `public/` holds resized WebP derivatives only.

## Rights basis

All nine works are two-dimensional and their authors died more than 400 years ago. Commons tags each file "Public domain" (PD-Art: a faithful photographic reproduction of a public-domain 2D work attracts no new copyright under US law, *Bridgeman v. Corel*, 1999). Some holding institutions assert reproduction rights under other jurisdictions' rules; no institution's own image server was used.

## Works

| ID | Artist | Work | Date | Collection | Source file (Commons) | Rights | Local assets | Treatment | Used for |
|---|---|---|---|---|---|---|---|---|---|
| `forge` | Diego Velázquez | Apollo in the Forge of Vulcan | 1630 | Museo Nacional del Prado | `Velázquez - La Fragua de Vulcano (Museo del Prado, 1630).jpg` | Public domain | `/art/forge-{900,1600}.webp` (left 64% crop) | Colour, brightness 0.9, bottom fade | Home; Studiolo · Mechanica preview |
| `ribera` | Jusepe de Ribera | Archimedes | c. 1630 | Prado (P001120) | `Ribera - Arquímedes, P001120.jpg` | Public domain | `/art/ribera-{700,1200}.webp` (1.4% border trimmed) | Colour, longer fade | About |
| `zurbaran` | Francisco de Zurbarán | Saint Francis in Meditation | 1635–39 | The National Gallery, London | `Francisco de Zurbarán 053.jpg` | Public domain | `/art/zurbaran-{700,1200}.webp` (top 90%) | Colour, untouched, clipped to the arch opening | Contact |
| `athens` | Raphael | The School of Athens | 1509–11 | Stanza della Segnatura, Vatican | `"The School of Athens" by Raffaello Sanzio da Urbino.jpg` | Public domain | `/art/athens-{900,1600}.webp` (fresco field, frame removed) | Colour, brightness 0.78, lunette clip | Studiolo · Philosophia preview |
| `jerome` | Michelangelo Merisi da Caravaggio | Saint Jerome Writing | c. 1605–06 | Galleria Borghese, Rome | `Caravaggio - Saint Jerome - Galleria Borghese.jpg` (credit: Galleria Borghese collection) | Public domain | `/art/jerome-{900,1600}.webp` (full field) | Colour, brightness 0.96, contrast 1.1, edge fades | Writings (home scene and chapter band) |
| `water` | Leonardo da Vinci | Studies of water, and a seated old man (RCIN 912579) | c. 1510–13 | Royal Collection Trust | `Leonardo da Vinci - RCIN 912579, Recto Studies of water, and a seated old man.jpg` | Public domain | `/art/water-{ink,paper}-{900,1600}.webp` | Ink extracted to an alpha mask, tinted `--dv-art-line` | Research, Interests; Studiolo · Scientia preview |
| `birds` | Leonardo da Vinci | Codex on the Flight of Birds (page) | c. 1505 | Biblioteca Reale, Turin | `Leonardo da vinci, Codex on the flight of birds.jpg` | Public domain | `/art/birds-{ink,paper}-800.webp` | Ink mask | Projects |
| `atlanticus` | Leonardo da Vinci | Codex Atlanticus, f. 1069 recto | c. 1482 | Biblioteca Ambrosiana, Milan | `Codex Atlanticus f1069 recto.png` | Public domain | `/art/atlanticus-{ink,paper}-{900,1600}.webp` | Ink mask (paper variant used only by exploration A) | Reports |
| `botticelli` | Sandro Botticelli | Chart of Hell | c. 1480–90 | Biblioteca Apostolica Vaticana | `Sandro Botticelli - La Carte de l'Enfer.jpg` | Public domain | `/art/botticelli-{900,1600}.webp` | Colour, brightness 0.74 | 404 page |

## Reserved, not shipped

Rembrandt, *Philosopher in Meditation*, 1632, Musée du Louvre (INV 1740). Commons `Rembrandt Harmensz. van Rijn 038.jpg` (The Yorck Project, PD-Art), 2024×1735. It was evaluated as a Writings candidate and is reserved as a reference for the Philosophia interior. Its derivatives and pipeline entry are at tag `archive/writings-candidates`. The Louvre photograph on Commons (`Rembrandt-Philosophe en méditation-1632-Louvre.jpg`) is CC BY 3.0 and must not be used.

Commons metadata notes worth keeping:

- **Ribera.** The Prado reproduction on Commons is titled *Archimedes* (Prado P001120), and that is the title used here. Some sources identify the sitter as Democritus; a Commons photograph of the same canvas is titled "Démocrite (1630)". The caption follows the Prado/Commons title.
- **Codex Atlanticus f. 1069 r.** Commons describes the sheet as "a device for breathing under water; machines that raise and pump water; two devices intended to draw the water of a river; a bucket with a siphon". No claim beyond that is made on the site.
- **RCIN 912579.** The Commons file has no `DateTimeOriginal`; c. 1510–13 is the conventional dating for Leonardo's late water studies and should be checked against the Royal Collection catalogue entry before deployment.

Processing (`tooling/art/process_art.py <downloads> public/art public/identity`; `tooling/art/touch_icon.py` for the touch icon): Pillow 13 + NumPy, Lanczos resize, WebP q70 (paintings) / q68 (paper). Ink masks: grey / Gaussian-blurred grey ratio against a per-drawing threshold (0.84–0.88), gain 5.5, gamma 0.85, written as white RGB with ink in alpha, q72. Total committed: 2.4 MB in `public/art/`; a visitor downloads only the plates they view (Home: one 45 KB WebP at 1× density).

## Identity illustrations

| ID | Subject | Artist | Date | Source | Rights status | Local assets | Used for |
|---|---|---|---|---|---|---|---|
| `stirner` (active) | Max Stirner | Friedrich Engels | 1892 (drawn from memory) | Reproduction **supplied by the site owner**. The drawing matches Commons `Friedrich Engels - Max Stirner (1892) V02-1.2 raw.jpg` (original: RGASPI F.1 Op.1 D.5220; first published in Mackay's Stirner biography, 1898). | Underlying work public domain (Engels d. 1895). Provenance of the supplied file itself unknown. | `/identity/stirner.png` (original, 220×231), `/identity/stirner-ink.webp` (alpha mask, 2× upscale), `/identity/apple-touch-icon.png` | Home signature, rail wordmark, article byline, About composition panel, touch icon |
| `voltaire` (alternate) | Voltaire | **Unattributed** | Unknown | Reproduction **supplied by the site owner**; artist and source not identified. | **Unresolved.** Do not make it the active avatar before the artist and date are established. | `/identity/voltaire.png`, `/identity/voltaire-ink.webp` | Comparison only via `?avatar=voltaire`; never requested otherwise (tested) |

Recommendation before deployment: replace `stirner.png` with a derivative of the Commons/RGASPI scan so the published file has a documented chain, and either attribute the Voltaire drawing or remove it.

## Quotation

| Text | Translation | Source | Status |
|---|---|---|---|
| *La meccanica è il paradiso delle scienze matematiche* | Mechanics is the paradise of the mathematical sciences | Leonardo da Vinci, Manuscript E (Institut de France), fol. 8v; J. P. Richter, *The Literary Works of Leonardo da Vinci*, §1155 | Not re-checked against a facsimile in this phase; verify the folio before deployment |

The Dante line used in Phase 1A (*Inferno* I.1) is no longer on the homepage.

## Not used

Leonardo's *Design for a Flying Machine* (Commons files at 620×450 and smaller) was rejected for resolution. Contemporary photographs of the School of Athens under CC BY-SA licences were rejected in favour of the public-domain stitched reproduction. No AI-generated imagery is used anywhere.
