# Wrapped.exe — ZEYN WRAPPED ’26

An 18-screen story of Zeynep's 2026 at `zeynstudio.com/wrapped/`. It opens from the **Wrapped.exe** icon on the Zeyn XP desktop. Data cut-off: **2026-12-03**.

**Her real work is the hero.** Every project image is a real screenshot, render or project file. AI-assisted steps are labelled. Decorative Y2K pieces only support the work.

The project manifest (sources, 2026 evidence, permissions, gaps) is kept **locally** in `source/PROJECTS.md` — git-ignored on purpose, because it names private repos and excluded work.

```
wrapped/
  index.html      shell: stage, HUD, VCR player, Export studio
  data.js         ALL text, links, images (edit this for content)
  art.js          decoration resolver (sliced kit → else SVG stand-in)
  wrapped.js      story engine + one renderer per screen
  export.js       Social Studio (PNG / ZIP / PDF / Reel mode)
  wrapped.css     art direction, one block per screen (+ portrait fixes at the end)
  assets/work/    REAL WORK, optimised: games/ aiko/ products/ 3d/ tools/
  assets/shots/   screenshots of the live portfolio
  assets/kit/     decoration sliced from the 6 reference sheets (63 files)
  tools/          export.cjs · slice_kit.py · test-wrapped.cjs · test-site.cjs
  source/         (git-ignored) reference sheets, mockups, PROJECTS.md manifest
```

## Screens

| # | Screen | Medium | Real work on it |
|---|---|---|---|
| 01 | Booting 2026 | BIOS on a CRT | — |
| 02 | Cover (mockup 14) | Y2K poster + 6 program windows | GUSTO, Pockety, Midnight Ramen, Ninja Path 3D, Mood Battery Studio, Zeyn Cinema |
| 03 | Level 5 Unlocked (mockup 13) | Achievement | CV timeline 2021–2026 |
| 04 | Creative Genres | Pure typography | — (unranked) |
| 05 | Hall of Fame (mockup 12) | Museum wall | Ninja Path · SushiCo · METBIC · MarineSentry · Maneki · Mood Battery Studio |
| 06 | Game Library | Console + cartridges | Maneki, Ninja Path, LOVE.exe, Designer Quest, Archive Solitaire, Games.exe |
| 07 | Character Lab: Aiko | Character pipeline | concept → 3D model → Mixamo run → 2D sprites → in engine; Midnight Ramen cast |
| 08 | Objects With a Purpose | Industrial design exhibition | MarineSentry, METBIC, WorkFlex, LiftRack, MobSit, GUSTO, FIREBOX, CoffeeForm + six 2026 Blender objects |
| 09 | Worlds I Imagined | 90s video store | 6 real films |
| 10 | I Didn't Just Use Tools. I Built Them. | Boxed software + Properties window | Mood Battery Studio, Invitation Studio, TwoFold, Pusula, Zeyn Cinema, Archive.exe |
| 11 | What if…? | Draggable XP windows | Zeyn XP, Maneki |
| 12 | Side Quest | Phosphor terminal mini-game | QA practice (no company data) |
| 13 | Creative Inventory (mockup 11) | Tools window + NOTES.LOG | each skill → real projects |
| 14 | Just One More Version | Spawning files | — |
| 15 | Nostalgic Futurist (mockup 10) | Holographic share card | — |
| 16 | Portfolio → OS | XP tour window | live-site screenshots, icons open real apps |
| 17 | Creative Universe | Orbiting real work | 16 pieces across every discipline |
| 18 | 2027.exe (mockup 9) | XP installer | LinkedIn · CV · Portfolio · Contact |

GTA content is removed everywhere.

## Real motion (final polish, 2026-12-03)
**Gameplay and tool recordings.** `assets/work/video/` holds 9 genuine screen recordings (6.7 MB in total). They were recorded with Playwright inside the real builds and encoded to H.264 by Blender, so they play on iPhone too:
- Games: Maneki, LOVE.exe (demo order), Designer Quest, Archive Solitaire. Ninja Path is shown with screenshots only.
- Tools: Mood Battery Studio, Pusula (local demo data), Zeyn Cinema, Archive.exe.

They are muted, inline and looped, and they play only while their screen is open.

**Aiko turntable.** `assets/work/aiko/spin/`: 36 frames rendered in Blender 5.1 from `aiko_master.blend` (1.35 MB). The model rotates by itself, and you can drag to rotate it.

**Film previews.** The VHS store cycles real storyboard frames of the focused tape.

**Social cover.** `assets/og.png` (1200×630) and `assets/social-cover.png` (1080×1350) are made from the Creative Universe screen, which is built only from real work.

**Performance.**
- Images on far screens and all videos load lazily. First load is about 3.3 MB.
- Text has an 11 px floor on phones.

## Art direction
- **Palette:** Electric Blue `#1455F5`, Lime `#82CE25`, Lavender `#C7A6FF`, Yellow `#FFF16B`, Hot Pink `#FF77B0`, Cream `#F5F3E9`, plus Ink `#0b0b20`.
- **Type:** Archivo (variable width) for display, Instrument Serif italic for the voice, Silkscreen for system UI, VT323 for terminals.
- **Motion:** every animation plays *into* the base style. So the final frame = the export frame = the reduced-motion frame.

## Controls
- **Navigation:** ← → / Space, Home/End. On mobile: swipe, or tap the left/right side.
- **Toggles:** M = sound (off by default), R = replay, E = export. The motion button follows the OS setting.
- **Deep links:** `#7` opens screen 7. On the main site, `?open=cinema|archive|games|…` opens that window after login.

## Export
**In the browser:** Export button.
- **Formats:** LinkedIn / Instagram 1080×1350, Stories / Reels 1080×1920, OG 1200×630.
- **Outputs:** PNG / ZIP / PDF carousel, and Reel mode (a clean auto-playing tab to screen-record).

**Batch:**
```
python3 -m http.server 8765 --bind 127.0.0.1          # repo root
PLAYWRIGHT_CORE=/path/to/playwright-core node wrapped/tools/export.cjs
```

**Re-slice the decoration:**
```
python3 wrapped/tools/slice_kit.py --objects source/retro-objects.png --stickers source/holo-stickers.png \
  --sprites source/pixel-sprites.png --badges source/badges.png --backgrounds source/backgrounds.png
```
Transparent sheets are cut by alpha islands; opaque ones by a magic-wand from the border.

## Tests (2026-12-03)
- `tools/test-wrapped.cjs`: **81/81** (+ gameplay video plays, tool recording plays, Aiko turntable drag, exhibition counter, cinema preview, lazy first load, 107 internal paths 200).
- previous run: Navigation, a11y, sound default, VCR with each real film, no GTA, game library, Aiko flipbook, exhibition, software library, inventory NOTES.LOG, all images load on all 18 screens, export PNG 1080×1350 / OG 1200×630 / 18-page PDF, mobile swipe and tap, reduced motion, reel mode.
- `tools/test-site.cjs`: **19/19**. Icon, Start menu, `?open=`, 11 existing windows, no new 404s.
- **Safe area:** all key text sits inside the margins in 1080×1920, except a few small decorative labels (cover window tags, Universe hover labels) that touch the edge.
- **Not tested:** real phones, Safari, Firefox.
