# Academic identity and content refinement

Branch `feature/chiaroscuro`. No change to layout, type, navigation or transitions. Screenshots: `academic/before/`, `academic/after/`, `writings-candidates/`.

## Academic content changes

| Surface | Before | After |
|---|---|---|
| Home About metadata | `B.S. Mathematics · YSU` | `Philosophy & Mech. Eng.` (the full phrase wrapped in the desktop readout and reached the edge at 320px) |
| Home meta / og:description (`profile.intro`) | B.S. in Mathematics, systems software list | Undergraduate student at YSU, working toward a dual major in Philosophy and Mechanical Engineering; interests; software background |
| About lead | analysis, PDEs, compilers… | philosophy, mechanical and aerospace engineering, fluid dynamics, natural science |
| About, Study | `B.S. in Mathematics @ Youngstown State University.` | `Undergraduate student at Youngstown State University, working toward a dual major in Philosophy and Mechanical Engineering.` |
| About, Direction (new) | – | philosophy subfields; fluid mechanics, CFD, turbulence, wake dynamics, propulsion; compilers, verification, HPC remain active |
| About, Background | language/tool list | same list, prefaced by “Most of what I have built so far is software, and that work continues.” |
| About, Interests | one flat technical list | four groups: Philosophy, Engineering, Mathematics and physics, Computing. Every earlier item is kept. |
| Domains (Interests, Studiolo) | Philosophia incl. Ethics and Intellectual history; Mechanica incl. software engineering; Scientia “Mathematics and physics” | exactly the three lists in the brief; Scientia's plain name is “Natural science” to match the homepage line |
| Research intro | “Research in computational physics, compiler verification…” | describes the three bodies of work and points to Areas of Interest for directions without finished work |

The academic facts live in one object, `academic` in `src/content/about.ts`. “Working toward” is used everywhere; nothing says the dual major is declared or approved.

## Research, interests, reports

- **Audit vocabulary replaced.**

  | Before | After |
  |---|---|
  | “manifests only” | “planned, with goals written down but no code yet” (the Menagerie post defines a Manifest as goals and objectives, nothing else) |
  | “Status not stated” | “Working software: The solver runs; no written report accompanies it.” |
  | “no artifacts claimed” | a description of what the page holds |
  | “Not stated” (project status) | omitted when unknown |

- **Interests.**
  - The page now leads with *Exploratory directions* (Philosophia, Mechanica, Scientia), each listing the projects filed under it by name. Philosophia says “Reading so far; no projects or essays yet.”
  - The four original technical areas follow as *Established practice*, each linking the projects that show it.
  - Mechanica lists its projects by title rather than a count, because the projects filed there are mostly software.
- **Reports inconsistency.**
  - Research linked `/assets/phi.pdf` as a full report while Reports said none were published.
  - The PDF is an 8-page technical report: *A Verified Compiler from a Small LISP to a Stack Machine in Lean 4*, 26 July 2026.
  - It is now listed on Reports. A unit test requires every report linked from Research to appear there.
  - The “Reports coming soon” note and its promised topics were removed.
- **AQUADESIC report.**
  - `aquadesic_thesis.pdf` was linked in `16a36f9` (“View Full Thesis (PDF)”) and unlinked in `4dff74f`, a commit about the Menagerie post and the degree line. The commit message gives no reason.
  - It stays unlinked.
- Historical articles were not edited. The résumé PDF was not touched.

## Writings artwork

Selected: Caravaggio, *Saint Jerome Writing*. It is the only Writings artwork on the home scene and the chapter band. The `?writings=` preview switch is removed, and the parameter is now ignored.

- **Raphael.** *The School of Athens* still ships, because the Studiolo · Philosophia composition uses it. It is no longer a Writings artwork.
- **Rembrandt.** Its assets, registry entry and pipeline entry were removed from the build. They are reserved as a reference for the future Philosophia interior (see `docs/ingenium/immersive-direction.md`).
- **Archive.** The three-way study (switch, Rembrandt assets, specs) is kept at tag `archive/writings-candidates` (6e2ceef). The comparison screenshots stay in `writings-candidates/`.
- **Build check.** `verify-dist` now fails if `dist/art` holds a file that no registered artwork references.

**Provenance.** Rechecked through the Commons API on 2026-12-09:
- File: `Caravaggio_-_Saint_Jerome_-_Galleria_Borghese.jpg`, 4000×2914.
- Metadata: Artist "Caravaggio"; LicenseShortName "Public domain"; Copyrighted false; Credit links to the Galleria Borghese collection entry (`collezionegalleriaborghese.it/opere/san-girolamo`).
- Date: Commons gives 1606; the museum and the literature give 1605–06, which the credit line uses as “c. 1605–06”.

**Contrast over the artwork.** `tests/e2e/art-contrast.spec.ts` captures the page with text made transparent. For each text box it takes the 95th-percentile luminance of the painting behind the text, then requires WCAG AA against the text colour. It covers the home Writings state and the chapter band at 1440 and 390.
- Two failures were found and fixed by adjusting masks only; composition, focal points, tone and reveal are unchanged.
- **Home, desktop:** “Natural Science” over the skull measured 3.38:1. The left fade was moved from `0–26%` to `6–36%`; it now measures 5.11:1.
- **Chapter, 390:** the credit over Jerome's head measured 1.81:1, and “Chapter IV” 4.49:1. The mobile top fade was moved to `14–50%` and the bottom fade to `0–58%`; they now measure 4.74:1 and above.

### Candidate comparison (archived)

| | Rembrandt, *Philosopher in Meditation*, 1632 | Caravaggio, *Saint Jerome Writing*, c. 1605–06 |
|---|---|---|
| Collection | Musée du Louvre (INV 1740) | Galleria Borghese, Rome |
| Source | Commons `Rembrandt_Harmensz._van_Rijn_038.jpg` (The Yorck Project, PD-Art), 2024×1735 | Commons `Caravaggio_-_Saint_Jerome_-_Galleria_Borghese.jpg` (museum reproduction), 4000×2914 |
| Rejected source | `Rembrandt-Philosophe_en_méditation-1632-Louvre.jpg`: a CC BY 3.0 photograph, not PD-Art | – |
| Home crop | `46% 56%`, scale 1.06; mobile `36% 62%` (philosopher and window) | `58% 48%`, scale 1.04; mobile `74% 40%` (head and book) |
| Chapter crop | `50% 64%`: window, philosopher, stair base; dark lower left under the title | `50% 44%`: skull, quill, arm, head; extra top-right fade removes the cloth behind the title |
| Tone | `saturate(0.6) brightness(0.92) contrast(1.06)`: the Yorck scan is strongly yellow | `brightness(0.96) contrast(1.1)`: the museum file is slightly flat |
| Reveal | light settle from the window (`origin 28% 46%`) | light settle from the upper-left source (`origin 18% 14%`) |
| Files | `rembrandt-900.webp` 47 KB, `-1600` 122 KB | `jerome-900.webp` 15 KB, `-1600` 41 KB |

Observations at the time of review:

- **Caravaggio** has a black ground, a single raking light, and horizontal action across the band. It reads as part of the same series as Zurbarán and Ribera.
- **Rembrandt** has the stronger subject for a library, plus the window light. The reproduction's colour needs more correction, and the spiral stair competes with the figure at desktop width.

## Global audit

| Area | Result |
|---|---|
| Homepage metadata, About, Research, Interests, Reports | updated |
| Studiolo | uses `DOMAIN_INFO`; subjects now follow the new lists. Placeholder text unchanged. |
| Project detail pages | the Menagerie status was reworded; unknown status omitted; domain plain names follow `DOMAIN_INFO` |
| Titles, descriptions, Open Graph | home and About descriptions come from the updated content; no other page carried academic claims |
| Structured data | none exists on the site |
| RSS channel description | “Systems software, compilers, and low-level programming”. It describes the existing articles, so it was left. |
| Historical posts | unchanged |
| Résumé PDF | unchanged; its contents were not verified (text could not be extracted) |

## Remaining factual uncertainties

1. Whether to say “working toward” or “intending” for the dual major. The current wording avoids implying approval, but you may prefer different phrasing.
2. The résumé PDF may still state the earlier degree. It was not changed.
3. The four Current Reading entries are carried over from the legacy site and may be out of date.
4. Domain tags on projects (for example compilers under Mechanica) predate the new definitions. They are shown by name, not re-filed.
5. The AQUADESIC report remains unlinked, reason unknown.

## Validation

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `vitest run` | 114 passed |
| `pnpm build` + `verify-dist` | passed |
| `playwright test` | 120 passed, including overflow at 320–1920, contrast, academic identity, reports, and candidate switching |
