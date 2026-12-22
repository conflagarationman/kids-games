# Roadmap

What's next, what's still unverified, and how we got here. Conventions and how-to live in [CLAUDE.md](CLAUDE.md).

## Needs checking on a real device

Sessions can only test in a desktop preview browser with simulated touches and no speakers. Still unverified:

- **Sound in every game:** do Little Band's piano, bells, guitar, horn, drum, clap and beat sound good? Is Web Hero's thwip, honk and thud loud enough? Are volumes balanced across games?
- **Web Hero with a 4-year-old:** is pull-to-shoot learnable, is tap-to-throw obvious, and is Easy easy enough? Watch for levels that are too hard to clear.
- **Home-screen installs on iPhone and iPad:** the ⚙️ should sit clear of the status bar, offline play should work, and Magic Paint's Save should open the share sheet.
- **Brick Bash with a 4-year-old:** is Slow slow enough, is Big kid's new-ball mode fun or frustrating next to the bubble floor, and do the bricks look sharp on a real iPad?
- **Little Band's recorded instruments:** are the four instruments about equally loud (each is scaled to a set peak, `SAMPLE_PEAK`), and is the 3-second note length OK for held horn notes?
- **Memory Match on a real iPad:** are 4 cards right for the 2-year-old (or is 2 pairs too many at first), is the slow turn-back slow enough to remember a card, do the animal calls in "Match by sounds" sound different enough on the iPad voice, and does the home-screen install work offline (the game caches all 25 animal faces).
- **Count It on a real iPad:** is Count along clear to the 2-year-old without any words, is ✓ obvious to the 4-year-old in Make the number (or does it need the ghost finger every time), and are the spoken numbers in step with fast tapping.
- **Asset pass on a real iPad:** do the Twemoji pictures look sharp at the biggest stamp size (they are 320px), and does Magic Paint's two-column page strip leave enough room for the picture on a portrait iPad?
- **Emoji fonts:** emoji look different on Android and Windows, especially which way Web Hero's vehicles face.

## Backlog: ideas not built yet

Roughly in priority order. None are committed to. Check with the owner before starting one.

1. **Bubble Pop: a roguelike Adventure mode with a skill tree** (the owner's goal; a third mode next to Little and Big kid). A real roguelike: runs can be lost, which is the deliberate exception to "nothing to fail" (the owner's call).
   - **A run:** about 8 to 10 levels on a little map with a finale boss. Something to lose: for example a few hearts (bubbles that reach the top, or a boss attack you don't pop away in time, cost one), and the run ends at zero. A lost run still gives the stars you earned, and the end screen says how far you got, never that you failed.
   - **Pick a power between levels:** 2 or 3 big picture cards with effects you can see straight away (magnet finger pulls nearby bubbles in, bigger pop blasts, slow-motion bubbles, a bubble buddy that pops on its own, a rainbow chain, an extra heart). Powers stack for the rest of the run.
   - **Skill tree between runs:** stars earned in runs unlock permanent nodes, drawn as a tree of big sticker icons. Nodes add powers to the card pool, add a starting heart, and unlock bubble skins, sky themes and bosses. A grown-up can reset it.
   - **Needs saved progress** (stars, unlocked nodes, best run), a deliberate exception to "only settings are saved". Keep it in its own key, separate from settings, like the Big kid best score.
   - **Build order:** (a) powers as occasional pickups in normal Big kid play (built, see Bubble Pop notes: the `POWERS` table is ready to be dealt as cards); (b) the run structure with hearts and power picks; (c) the skill tree; (d) more bosses and map art.
2. **Web Hero: rescue mini-levels.** Web a falling kitten or ice cream before it lands, for variety between tower levels.
3. **Web Hero: choice of hero,** a few original color and suit variants.
4. **Web Hero: fuller Big levels on portrait iPads.** The narrow screen only fits about 2 vehicles; stack more vertically when tall.
5. **Magic Paint: more pictures** (dinosaur, truck, rocket) and a few with more detail for older kids.
6. **Where's the Cow?** A listening and vocabulary game for ages 3–4: animals shown, "Can you find the cow?" asked. Partly covered now by Bubble Pop's Find it mode.

## Research notes (why the games are built the way they are)

- **Tapping is easiest:** tapping is the most intuitive gesture for preschoolers. Pinching and flicking are hard. Kids rest their wrists on a tablet's bottom edge and trigger anything placed there. Make interactive things look distinct, and give encouraging feedback even on wrong answers.
  [Sesame Workshop, touch screen tips](https://licensinginternational.org/news/sesame-workshop-shares-tips-for-creating-touch-screen-content-for-preschoolers), [Joan Ganz Cooney Center, best practices](https://joanganzcooneycenter.org/?p=19607)
- **Some gestures need care:** 2–3 year olds can manage more than tap and drag (one-finger rotate, two-finger scale up). Double tap, long press, scale down and two-finger rotate cause problems.
  [Multi-touch gestures for pre-kindergarten children](https://ubmr.hds.hebis.de/EdsRecord/edscal%252Cedscal.28891981)
- **Drags break:** under 5, kids often lose contact during drag-and-drop, so prefer tap-and-tap. They are also slow to notice activation and hold touches too long. Avoid double tap, which is a learned interaction.
  [Design Considerations for Little Fingers](https://uxdesign.cc/design-considerations-for-little-fingers-ad2a19ed3816)
- **Toys, not tests:** the best toddler apps are "digital toys" with no levels, no instructions, no winning or losing, and the kid leading. Sago Mini removed a narrator and kids started talking instead of listening passively.
  [Sago Sago on the preschool market](https://kidscreen.com/2015/04/09/sago-sago-dishes-on-developing-for-the-preschool-market)
- **What's popular:** early literacy, counting and shapes, creative play (drawing and music) and character mini-game collections.
  [Common Sense Media, best preschool apps](https://www.commonsensemedia.org/es/node/86253)

## History

- **Bubble Pop:** built in a Claude session on the owner's Linux machine and served from it over Tailscale (a plain Python file server on port 8777). That session broke before pushing anything, so the site was downloaded and committed unchanged. Linux beast's copy is now out of date; GitHub is the source of truth.
- **GitHub Pages:** turned on from `main` root, with a home page of game tiles.
- **Magic Paint and Little Band:** added after research picked open-ended creative play and music as the best companions to Bubble Pop. Little Band started as six animal musicians on a pentatonic scale; the owner asked for "just the instruments" and a real piano, so it became a playable keyboard.
- **Review pass at four screen sizes:**
  - **Bubble Pop:** denser bubbles (the owner's request), a fixed left-side spawn bias, and giant bubbles.
  - **Magic Paint:** kid color buttons, a blank-page hint, brush size, and save via the share sheet.
  - **Little Band:** a portrait layout and follow-the-lights songs.
  - **All games:** safe-area insets and the emoji transparency fix.
- **Illustrated covers:** an SVG cover for every game and a redesigned home page.
- **Second review pass:** the owner asked to make every game "the best you possibly can". Added:
  - **Web Hero:** sticky-web yank (tap a piece), a bigger world on tall screens, vehicles-left row, web trails, dust and screen shake.
  - **Bubble Pop:** Find it mode and drifting clouds.
  - **Magic Paint:** coloring pages with tap-to-fill.
  - **Little Band:** record and play.
  - **Testing:** `?debug` hooks added for testing.
- **Web Hero:** the owner wanted a slingshot game in the style of Spider-Man web shooters and Angry Birds for their 4-year-old, with trucks and cars as targets. It was made with an original masked-kid hero, for trademark reasons. Built from a written plan by a separate Sonnet session; v1 is knock-down only.
- **Code review and cleanup:** four parallel Sonnet sessions, one per game, reviewed the second pass for bugs and bloat. A quick two-finger tap on ⚙️ opened the grown-up panel 1.5s later in every game (`startHold` now clears the old timer), and Bubble Pop's Find it badge ignored the notch. Dead code and copy-paste were folded into small helpers; the games look and play the same.
- **Magic Paint picture strip:** the owner asked for the coloring pages to show down the side on bigger screens, instead of cycling 🖼️. Also fixed taps on thick lines dropping stickers onto coloring pages.
- **Polish and speed pass:** ten recommendations from a review of every game, done by four parallel Sonnet sessions. Bubble Pop draws from cached sprites (game code per frame 3.6ms to 0.3ms) with seamless clouds. Magic Paint got instant fills (425ms to 5ms on a 12.9" iPad), per-page painting memory, a smooth brush plus a crayon option, and idle-frame skipping. Little Band draws its keyboard once and caps voices at 10. Web Hero's vehicles are hand-drawn instead of emoji. Every game got sticker emoji and a sound limiter. A font and a grown-up bedtime timer follow in a second round.
- **Shared bundle (font and play-time timer):** `shared/KidsRounded.woff2` (Nunito ExtraBold, OFL) gives every big glyph a rounded face on iPads, which don't have Arial Rounded. `shared/grownup.js` and `grownup.css` add the grown-up bedtime timer to the home page and every game: a limit chosen by the grown-up, one clock across games, a small ring then moon, a wind-down, and a goodnight scene with a lullaby. This was the "Shared grown-up settings" backlog item; the sound toggle part was left out.
- **Finger lock, way home, saved paintings:** Web Hero no longer ignores every other touch while one finger rests on the screen (the newest finger takes over the aim). Every game's grown-up panel has a 🏠 All games button back to the home page. Magic Paint keeps each page's painting in IndexedDB (PNG blobs) across reloads, cleared with Clear. Not yet checked on a real iPad: a page evicted by iOS, and whether a bare `pagehide` finishes encoding.
- **Three small roadmap items:** one "Sound in every game" switch in the shared grown-up panel (home page and every game). Little Band keeps its last recording across reloads. Web Hero fires a pull the browser cancelled, so a broken drag still does something sensible.
- **Brick Bash:** the owner asked for a brick breaker for the 4-year-old with a low cost of failure and maybe infinite lives. Built 2026-11-27: no lives at all (a bubble floor or a fresh ball), a paddle that follows a finger anywhere, a ball that serves itself after 3s, and a bounce assist so the last bricks don't drag. Art follows open-source brick breakers: Kenney's CC0 "Puzzle Game Art" bricks, paddle and star glints; multiball and a wide paddle are the classic power-ups, kept as bricks that fire straight away (no falling capsule to catch, which a 4-year-old would mostly miss).
- **Open-source assets (2026-11-27):** the owner asked for open-source art and sound. Bubble Pop's animals and Magic Paint's animal stamps became Kenney's CC0 "Animal Pack Redux" faces (cut from the vector sheet, so they're sharp on iPad; shared in `shared/animals/`). The pack has no cat, sheep, lion, bee or dinosaur, so Bubble Pop swapped those for giraffe, panda, zebra, hippo and crocodile. Little Band's keyboard now plays recorded FluidR3 GM notes (CC BY 3.0), the first sound files in the repo, with the old synth as the fallback. Kenney's Physics Assets (cracking crates for Web Hero) were looked at and skipped.
- **Twemoji fill-ins (2026-11-27):** the owner compared Fluent, Twemoji, OpenMoji and Noto for the five animals Kenney lacks and picked Twemoji (flat, no outlines, closest to Kenney). Cat, lion, sheep, bee and dinosaur are back in Bubble Pop; cat, lion and dinosaur back in Magic Paint's stamps.
- **Starter kit and Memory Match (2026-11-30):** the owner picked learning games from GCompris ideas (ideas only: GCompris is GPL and has no iPad version), built on a shared starter kit used by new games only, so the five live games carry no refactor risk. `shared/kidkit.js` packages the conventions; Memory Match is the first game on it (4 to 12 cards, peek for Little, match by sounds for Big kid, nothing to lose). Count It followed the same day (count along for Little, make the number with a ✓ for Big kid; too few or too many just wiggles).
- **Asset pass (2026-11-30, 11pm):** the owner asked to replace stock emoji with open-source art in every game and, in Magic Paint, to keep the drawn pages and add more. Every kid-facing emoji became a bundled Twemoji picture (`shared/art/`, CC BY 4.0, the style the owner picked to match Kenney's faces): hint fingers, stars, crowns, power icons, instrument buttons, stamps, the sticker book. Magic Paint gained 4 stamp sets (33 stamps) and 5 hand-drawn pages (dinosaur, truck, rocket, snowman, whale). OpenMoji was ruled out (CC BY-SA would force share-alike).
- **Trim the Tree (2026-12-22):** a Christmas tree-decorating game on the starter kit, made as a surprise for the holidays: hang hand-drawn ornaments, light the star to Jingle Bells, then open presents with animal friends inside.
