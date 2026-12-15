# kids-games: working notes for Claude

Touch web games for the owner's young kids (about 18 months to 5 years; the oldest is 4). Every game is a static folder with no build step, published by GitHub Pages and installable to a phone or tablet home screen.

- Live site: https://conflagarationman.github.io/kids-games/
- Repo: `conflagarationman/kids-games`. Pages serves `main` from the repo root (legacy build, `.nojekyll` present).
- Backlog, ideas and history: [ROADMAP.md](ROADMAP.md). The player-facing game list: [README.md](README.md).

## Layout

```
index.html              home page: one illustrated tile per game, plus its own ⚙️ for Play time
sw.js  manifest.webmanifest  icon-180.png  icon-192.png  icon-512.png
                        the home page's offline cache and home-screen install ("Kids Games")
shared/                 used by every page: KidsRounded.woff2 (+ OFL license), grownup.js, grownup.css;
                        kidkit.js + kidkit.css: the starter kit, used by NEW games only (see below);
                        art/: Twemoji pictures (CC BY 4.0, CREDITS.txt) for everything a kid sees that isn't an animal face;
                        animals/: animal faces used by Bubble Pop and Magic Paint (Kenney CC0; cat, lion, sheep, bee, dinosaur are Twemoji CC BY 4.0; credits in CREDITS.txt)
README.md               game list (keep in sync when adding or changing a game)
ROADMAP.md              backlog, ideas, history, open questions
<game>/index.html       the whole game: inline CSS + JS, one full-screen <canvas>
<game>/manifest.webmanifest
<game>/sw.js            offline cache for that game only
<game>/icon-180.png  icon-192.png  icon-512.png
<game>/cover.svg        800x500 cover for the home-page tile
```

Games: `bubble-pop/`, `magic-paint/`, `little-band/`, `web-hero/`, `brick-bash/`, `memory-match/`, `count-it/` (the two games on the starter kit; web-hero also vendors `matter.min.js`, Matter.js 0.19.0, MIT; brick-bash has sprites in `art/`, Kenney CC0).

## Design rules (from research on toddler touch design; see ROADMAP.md for sources)

- **Tap and swipe only.** Avoid pinch, double tap and long press for kids. Little ones under 5 lose contact mid-drag, so a drag that breaks must still do something sensible.
- **Two players, two modes:** a shared "Who's playing?" switch (`KidsGrownup.who()`: 🧸 `little` for the toddler, about 1–2, or 🚀 `big` for the 4-year-old, about 3–5). Each game picks its own defaults for each mode, and grown-ups can still change single settings.
- **Nothing to fail** (Little and Big kid). No losing, no score that goes down, unlimited tries, and wrong answers just play. Big kid may have a short bonus round with a score that only goes up and a saved best, but never a loss message. The planned roguelike Adventure mode is the deliberate exception: losing a run is part of that genre.
- **Big targets.** Anything a kid touches is at least 44px, with generous hit zones.
- **Keep the bottom edge clear.** Kids rest their wrists along the bottom edge of tablets, so no controls go there.
- **No narration over play.** Kids go passive when narrated at. Bubble Pop's spoken names are the deliberate exception and have a voice toggle.
- **Grown-up settings hide behind a press-and-hold.** The ⚙️ button top-right opens a panel after a 1.5s hold (a ring fills). Use `KidsGrownup.holdGear(button, open)` with the existing markup and CSS. Moving outside the button or more than 20px cancels the hold. It also holds the way home: a `<a class="home" href="../">🏠 All games</a>` above the done button (no game links home from the play screen). Not just "🏠" alone, because Magic Paint's House page uses that icon.
- **Make blank states inviting.** An idle screen shows a hint (Magic Paint's ghost 👆, Web Hero's pull hint).
- **No trademarked characters.** The site is public. No Spider-Man, Paw Patrol and so on, by name, logo or look. Make original characters (Web Hero's masked kid is original on purpose).

## Code conventions (copy from the existing games, don't reinvent)

- **Structure:** one IIFE in `index.html`, with sections marked `// ---------- Name ----------`. Brief "why" comments, the same density as the existing files. 2-space indent.
- **Viewport:** `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`.
- **Safe areas:** offset fixed UI with `env(safe-area-inset-*)`. Canvas layouts read them through CSS vars `--sat/--sab/--sal/--sar` (see `little-band/index.html` `inset()`).
- **Canvas:** size to `innerWidth/innerHeight` times `devicePixelRatio` (capped at 2), and lay out again on `resize`. Base sizes on `unit()` (`Math.min(W, H)` or a variant) so phones, iPads and monitors all work.
- **Loop:** a `requestAnimationFrame` loop with `dt` clamped to 0.05.
- **Input:** pointer events only, `touch-action: none`, with `contextmenu` and `gesturestart` prevented. Every finger counts (track by `pointerId`).
- **Audio:** Web Audio, synthesized. The one exception is Little Band's keyboard, which plays recorded notes (`little-band/sounds/`, FluidR3 GM, CC BY 3.0, credited in its panel) with the synth as the fallback. Create the `AudioContext` on the first pointerdown. Retry resume on later gestures for suspended or interrupted audio. Use the major pentatonic so random notes sound good.
- **Settings:** only settings are saved, in `localStorage` with every read and write in try/catch. Keys:

  | Game | Key |
  |---|---|
  | Bubble Pop | `bubblePop.kids.v1` (settings, `{ little: {...}, big: {...} }`) |
  | Bubble Pop best score | `bubblePop.best.v1` (`{ best }`, progress: a deliberate exception to "only settings are saved") |
  | Bubble Pop sticker book | `bubblePop.stickers.v1` (a list of item ids, progress: the second exception) |
  | Magic Paint | `magicPaint.kids.v1` (`{ little, big }`, old flat settings migrate to `big`) |
  | Little Band | `littleBand.kids.v2` (`{ little, big }`, old flat settings migrate to `big`) |
  | Little Band last recording | `littleBand.take.v1` (the take's event list, progress: another deliberate exception to "only settings are saved") |
  | Web Hero | `webHero.kids.v1` (`{ little, big }`, old flat settings migrate to `big`) |
  | Brick Bash | `brickBash.kids.v1` (`{ little, big }`) |
  | Memory Match | `memoryMatch.kids.v1` (`{ little, big }`, through the kit) |
  | Count It | `countIt.kids.v1` (`{ little, big }`, through the kit) |
  | Magic Paint paintings | IndexedDB `magicPaint.paintings.v1`, store `pages` (PNG blobs per page, progress: the third exception to "only settings are saved") |

  Bump the key's version only if old saved values would break the game. New settings just get a default in the `settings` object.
- **No system emoji for kids (asset pass, 2026-11-30):** anything a kid sees is a bundled picture: an animal face from `shared/animals/` (Kenney CC0, a few Twemoji) or a Twemoji picture from `shared/art/` (CC BY 4.0, named for what it shows). The emoji stays only as the stand-in until the picture loads, and in grown-up panel labels. Each game credits its pictures in its panel and lists the files it uses in its `sw.js`. A new picture: render the Twemoji SVG at 320px, trim, reduce to 128 colors (like the others), and add it to `shared/art/`. Kit games just pass the name to `kit.drawSticker()`.
- **Color emoji on canvas:** set `ctx.fillStyle = '#000'` right before any emoji `fillText`. Chrome applies the fill's transparency to color emoji, and this once made icons look washed out.
- **Sticker emoji:** emoji are pre-rendered once as stickers: a white outline about 6% of the size (the glyph silhouette stamped in white at 16 offsets) and a soft shadow `rgba(43,45,92,.25)`, baked into a sprite. Keep **one master sprite per glyph** at the largest size it's drawn, and scale it down; never cache per size, because per-size caches reached 120MB and iPad Safari kills pages over its canvas memory limit.
- **Sound limiter:** every game puts a `DynamicsCompressorNode` (threshold -12 dB, knee 6, ratio 12, attack 0.003, release 0.25) between its master gain and `actx.destination`, so piles of sounds don't distort on tablet speakers.
- **Offline (`sw.js`):** stale-while-revalidate over a fixed `FILES` list.
  - **Prefix cleanup:** all games share one origin, so `activate` may delete only caches starting with that game's prefix (`k.startsWith('<game>-')`). Never delete other games' caches.
  - **Bump `CACHE` on every change.** Current versions: `bubble-pop-v20`, `magic-paint-v19`, `little-band-v15`, `web-hero-v12`, `brick-bash-v4`, `memory-match-v4`, `count-it-v5`. Bumping gets installed copies to update.
  - **Home page:** the root `sw.js` (cache `home-v8`, prefix `home-`) caches the home page, its covers and tile icons, `shared/` and the unlisted `verses/` page. The home page also registers every game's own worker (`register('<game>/sw.js', { scope: '<game>/' })`), so one visit to the home page online makes every game work offline. Each game's narrower scope wins inside its folder. Bump `home-v*` whenever anything the root `FILES` lists changes.
  - **New files:** add any file the game needs to `FILES`. Every game also lists `../shared/KidsRounded.woff2`, `../shared/grownup.js` and `../shared/grownup.css` (same origin, so the paths work).
- **Look:** soft pastel gradients and white-outlined shapes. Fonts are "Trebuchet MS" for UI and "Kids Rounded" (bundled Nunito ExtraBold, then "Arial Rounded MT Bold") for big glyphs; ink is `#2b2d5c`; the bright palette is `#ff3b3b #ff9a1f #f5c800 #22b84a #2f7bff #a04dff #ff4fb0`.

## Shared font and grown-up timer (`shared/`)

- **Font:** `KidsRounded.woff2` is Nunito ExtraBold (OFL, license beside it), Latin subset, 12KB, family `"Kids Rounded"`. Each page declares it with `@font-face` (`font-display: block`, `../shared/` path) plus a `<link rel="preload">`. Put `"Kids Rounded"` first wherever big glyphs are drawn. Canvas text doesn't wait for fonts, so a game with cached text calls `document.fonts.load('900 64px "Kids Rounded"')` and then its rebuild function (Bubble Pop `buildSprites()`, Little Band `rebuild()`). Nothing waits on it: play starts with the fallback and swaps in.
- **Timer:** `grownup.js` + `grownup.css` need no setup beyond one `<link>`, one `<script>` (before the game's own script), a `<div data-kg-panel></div>` inside the grown-up panel (it renders the Play time controls) and one register call: `KidsGrownup.register({ setVolume(v), pause() })`. `setVolume` multiplies the master gain before the limiter (eased with `setTargetAtTime`); `pause()` ends any drag or held note, cancels speech, and suspends the `AudioContext` (the game keeps an `asleep` flag so `audio()` doesn't resume it). `KidsGrownup.mountPanel(el)` renders the controls anywhere (the home page uses it).
- **Who's playing:** `kidsGames.profile.v1` = `{ who: 'little' | 'big' }` (default `big`). `KidsGrownup.who()` reads it, and a `kidswho` event (`detail` is the new value) fires on `window` when it changes on this page or another tab. The switch is the first row of the shared panel. Bump every game's `CACHE` and `home-v*` when `shared/` changes, since they all cache it.
- **Sound in every game:** `kidsGames.sound.v1` = `{ on: true | false }` (default on). `KidsGrownup.sound()` reads it, and the switch is the second row of the shared panel, so it is on the home page and in every game. Off is sent to the game as `setVolume(0)`, so a game needs nothing new unless it makes sound outside its master gain: Bubble Pop's `say()` checks `KidsGrownup.sound()` because speech has no gain. Each game keeps its own Sounds toggle; this switch wins when it is off. It also silences the goodnight lullaby and tinkles. The unlisted `verses/` page is not covered (reading aloud is its whole point).
- **Storage:** If a shared write fails, the grown-up panel warns that settings may reset on leaving. `kidsGames.grownup.v1` = `{ limit (minutes, 0 off, 1 to 120: 1-minute steps below 5, 5-minute steps above), show ('ring' | 'ring+minutes' | 'hidden'), remainingMs, lastTick, state ('playing' | 'winding' | 'goodnight') }`. One clock for all games; it counts only while a page is visible (delta capped at 1.5s per tick), saves about every 5s and on pagehide, and starts a new session when `lastTick` is more than 6h old or the limit changes.
- **Behavior:** with the limit off nothing is added to the DOM. The ring (`pointer-events: none`) sits left of `#parentBtn`, so don't put game UI in that corner. The wind-down (the last 2 minutes, or the last 40% of a session shorter than 5 minutes, `windMs()`): ring becomes a growing moon, a dusky tint up to 25%, volume to 60%. At zero a full-screen goodnight overlay (z-index 4, under each game's `#panel` at 5) fades in over 3s; a capture-phase listener stops the game from seeing pointer or key events. Its own press-and-hold ⚙️ opens "+5 minutes, +15 minutes, New session, Turn the limit off".
- **Debug:** `?debug` gives `window.__grownup()`; `?debug&fast` makes a minute last a second. (Web Hero's `?debug` also draws body outlines, so use the stored state to screenshot it.)

## Starter kit for new games (`shared/kidkit.js`, `shared/kidkit.css`)

Decided 2026-11-30: games built from now on start from the kit; the five original games keep their own inline copies and are **not** refactored onto it (no risk to what already works). The kit is the conventions above, packaged once:

- **Page:** `<link>` `../shared/kidkit.css` and `../shared/grownup.css` in the head (kidkit.css declares the font, the safe-area vars, the ⚙️ button and the panel styles), plus the font `preload`. In the body: `<script src="../shared/grownup.js">`, then `<script src="../shared/kidkit.js">`, then the game's IIFE. The kit makes the canvas, the ⚙️ button and `#panel` itself (keep that id: grownup.js lets taps inside `#panel` through at goodnight).
- **One call:** `const kit = KidKit.start({ key, defaults: { little, big }, help, credit, controls, resize, update(dt), draw(ctx, now), down(p), move(p), up(p), onSetting(key), onWho(who), onDone(), fonts() })`, then `kit.run()` once the game's own state exists. The header of `kidkit.js` lists everything `kit` gives back.
- **What it does for you:** canvas at `devicePixelRatio` capped at 2 (`kit.W`, `kit.H`, `kit.unit()`, `kit.inset()` from the `--sa*` vars, re-read on resize); rAF loop with `dt` clamped to 0.05, paused while the panel is open or at goodnight; pointer events by `pointerId` with `touch-action: none`, no context menu, no gesture zoom (`p.moved`, `p.cancelled`, `kit.isTap(p)`); Web Audio created on the first pointerdown with the shared limiter, `tone/sweep/noise`, `penta()` and a few ready sounds in `kit.sfx`; `kit.canSay()` and `kit.say()` for short spoken rewards (shared sound on and a local English voice, as in Bubble Pop); settings per mode saved under `key` in try/catch (`kit.settings` is the current mode's object, `kit.save()`); sticker emoji and animal faces with one master sprite per glyph, only scaled down (`kit.drawSticker(ctx, glyph or animal name, x, y, size)`); confetti and bursts drawn after the game (`kit.confetti()`, `kit.burst()`); the grown-up panel with Who's playing, Sound and Play time mounted, the 🏠 All games link, and `KidsGrownup.register` wired to the master gain; and the game's `sw.js` registration.
- **Panel controls:** `{ label, key, options: [[value, text], ...] }` makes a row of choices bound to `kit.settings[key]`; `{ toggle: key, text }` and `{ button: text, onClick }` share an Options grid. A `sound` setting (default true) is what `kit.snd()` checks.
- **sw.js:** list `../shared/kidkit.js` and `../shared/kidkit.css` with the other shared files. For shared changes bump all game caches and the home cache.

## Adding a game (checklist)

1. **Make the folder:** create `<game>/` with `index.html`, the manifest, `sw.js` (new prefix) and icons. Start from the starter kit (above); `memory-match/` is the smallest example. Draw the icons with Python PIL, flat shapes on a gradient like the others, and avoid looking like any brand.
2. **Draw the cover:** `<game>/cover.svg`, 800x500, in the same polished style as the existing covers. Render it in the browser and refine it.
3. **Add the home tile:** in `index.html`, copy an `<a class="game">` tile and set `--accent`/`--tint`, the cover, icon, title and a one-line description. Add the game's folder to the home page's worker list (the Offline section of its script), add its `cover.svg` and `icon-192.png` to the root `sw.js` `FILES`, and bump `home-v*`.
4. **Update the docs:** add the game to `README.md` and to the game notes below. Move its ROADMAP entry to History.
5. **Test** at every size (below), then commit and push.

## Testing

- **Serve locally:** `python3 -m http.server 8777 --bind 127.0.0.1` from the repo root (run it in the background), then open `http://localhost:8777/`.
- **Check every size** in the built-in browser with `resize_window`: phone portrait 375x812, phone landscape 844x390, iPad 768x1024, monitor 1440x900. Reset to `desktop` when done.
- **Simulate play** with dispatched `PointerEvent`s (`pointerdown`/`pointermove`/`pointerup` with `pointerId`, `clientX`, `clientY`). Open the grown-up panel by dispatching `pointerdown` on `#parentBtn` and waiting about 1.7s.
- **Debug hooks:** open a game with `?debug` to get a read-only snapshot. Bubble Pop has `window.__bubblePop()` (Find it target and where those bubbles are, plus `level, phase, pops, popsNeeded, bossHits, bossTaps, look, theme, stars, boss {x,y,r}` for levels); add `&quick` for 3 pops a level and 3 boss hits, `&storm[&score=N]` to start a Bubble Storm right away (optionally with N points), and `&power[=magnet|slowmo|bigpop|buddy]` to bring a power bubble in after about a second. The snapshot also has `who, levelLength, storm {on, phase, score, best, t, nb}, power, powerLeft, stickers, book, skyHue` and `pts` (every bubble's position, with `gold`, `rainbow`, `power`, `leave`). Web Hero has `window.__webHero()` (level, stars, vehicle positions and whether each is knocked) and draws body outlines. Magic Paint has `window.__magicPaint()` (memory per cache).
- **The game loop pauses while a test script awaits.** rAF stops while a `javascript_exec` is waiting, so let time pass with the computer tool's `wait` and query afterwards. Real clicks (`left_click`) run in real time.
- **Ignore one console error:** "An unknown error occurred when fetching the script" is a preview-browser service-worker limit, not a bug. Check service worker behaviour on the live HTTPS site instead.
- **Find what's left untested:** real audio and real fingers can't be checked from a session, so say so in reports.
- **Measure, don't eyeball:** to check things like spawn spread, hook `CanvasRenderingContext2D.prototype.fillText` for a frame and count emoji positions. That is how Bubble Pop's left-side bias was found.

## Deploying

- **Push to deploy:** the owner works directly on `main`. Pushing to `main` deploys.
- **Wait for the build:** `gh api repos/conflagarationman/kids-games/pages/builds/latest --jq '.status+" "+.commit'` until it shows your commit as `built`, then curl the changed URLs on the live site.
- **Commit messages:** a short summary line plus a body explaining what changed per game.

## Game notes

**Bubble Pop** (`bubble-pop/`)
- **Origin:** first built in a session on the owner's Linux machine ("Linux beast") and copied here unchanged.
- **Content modes:** animals, colors, letters, numbers, shapes, mix. Content is dealt from shuffled decks (`deal()`) so it doesn't repeat.
- **Animal art:** `ANIMALS` rows are `[emoji, name, sound, art]`. `art` names a Kenney face in `../shared/animals/` (CC0), loaded up front into `ART`. `paintGlyph()` draws the face (fitted to 1.24x the glyph size) once it has loaded, else the emoji; `itemKey()` includes the art, so a face replaces its emoji stand-in on next use. 25 animals: 20 from Kenney's pack, plus cat, lion, sheep, bee and dinosaur from Twemoji (the owner's pick, 2026-11-27) because Kenney has none.
- **Two modes** (`who`, from `KidsGrownup.who()` and the `kidswho` event): settings are per mode in `bubblePop.kids.v1` as `{ little, big }`, with defaults in `DEFAULTS`. An old flat object migrates into `big`, and the key isn't bumped. `settings` always points at the current mode's object. **Little**: levels off (endless, the party every 12 pops), bubbles 1.2x (`size`), speed 0.4 (Extra slow), voice on, Find it off, no boss, storm or powers, and the sky shift on. **Big kid**: levels on at Standard, boss taps 12, storm and powers on. A switch (`applyWho()`) ends any boss, storm, power or open book, restarts at level 1 and refills the sky. Storm and powers only run in Big (`stormOn()`, `powersOn()`), and the panel hides the rows that belong to the other mode (`data-only`). The panel opens with a line saying which mode it is editing.
- **Bubble count:** `maxBubbles()` covers about 22% of the screen with bubbles (8 to 18), with `baseR()` clamped between 36 and 80px. Rise speed is a share of `H` (`RISE`), so a trip takes the same time on any screen. The spawn timer keeps a steady flow; the cap is only a ceiling.
- **Spawning:** `openX()` picks the most open bottom spot. Its fallback must stay a candidate spot: falling back to 0 caused a left-wall bias.
- **Bubbles apart:** overlapping bubbles nudge apart.
- **Giant bubbles:** every 11th spawn is a giant that bursts into 4 minis. Minis are born under the finger that popped the giant, so `hit()` ignores bubbles younger than `GRACE` (350ms) for swipes; a fresh tap still pops them. Without it a finger's natural jiggle swiped all 4 away at once. The boss's shower of minis gets the same grace.
- **Celebration:** every 12 pops (in free popping).
- **Find it** (`settings.find`): items carry an `id` and an `ask` phrase. `newTarget()` picks one and puts it on at least 2 mid-screen bubbles. `newItem()` makes about 30% of new bubbles the target. The badge at top center shows the target, so it works with the voice off. After 3 misses or 12s, it asks again and the right bubbles shimmer (`hintGlow`). iOS needs a touch before speech, so the first ask is repeated on the first tap.
- **Clouds:** drawn each frame behind the bubbles (`drawClouds`) from opaque cloud sprites with globalAlpha, so overlapping clouds have no seams.
- **Sprites:** bubble bodies (one master per hue or tint, the rim stroked live), glyph stickers and clouds are all cached, so a frame is mostly `drawImage`. `buildSprites()` queues every sprite the current mode can need on startup, resize (`buildSprites(true)` keeps masters if size and DPR didn't change) and mode change, and builds them in small slices after frames; anything not ready yet draws the old uncached way. Blit at whole device pixels. Mix mode's cache is about 18MB.
- **Levels** (`settings.levels`, default on; `settings.bossTaps` 8, 12 default or 20; storage key unchanged): play, boss, break, repeat. The `lv` object holds `phase` (`play|boss|break`), `pops`, `level`, `stars`. A row of 15 pips (5 in Find it, where only correct finds count) is drawn by `drawPips()`, just under the Find it badge and clear of the top-right corner (on phones it sits below the gear row). When it fills, spawning stops, the remaining bubbles get `leave` and speed up and away, and a boss eases in to the upper middle. **A boss never leaves.** Every pointer hits it (`bossHit`), one hit per finger per 120ms; a swipe counts once each time a finger enters (`inBoss`). Hit zone is 1.2x its radius plus 16px. After 8s without a hit a ghost 👆 taps it. Boss pop: minis, confetti, cheer, the celebration voice line; then a 5s break (`BREAK`) with a "Level N" card (pre-rendered sprite, `buildCard()`) and one star per level (this visit only, never goes down). Stars use the shape sticker master. With levels on, the 12-pop celebration is off (the boss is the celebration); with levels off, today's endless flow is unchanged.
- **Boss looks:** odd levels the crowned bubble (current mode's content in a sticker built once per boss by `stickerOnto`, crown, live crack lines from `makeCracks()`), even levels the silly creature (blob, arms, feet and tuft in one master; eyes, cheeks and grin drawn live, spirals and dizzy stars at 55% hits, a pitch-wobbling giggle). Static parts are one master sprite per boss, rebuilt on resize by `buildSprites()`. Both are original designs.
- **Themes:** one per level, cycling day, sunset, underwater, dusk (`THEMES`, `setTheme()`). The gradients are two CSS layers (`#skyA`, `#skyB`) that crossfade over 1s, so the canvas never draws a full-screen background; the canvas draws only the extras (`drawSky()`: clouds, warm clouds, rays from a small cached sprite, tiny light bubbles, twinkles) weighted by `skyW`. **No moon in any theme** (the bedtime timer's moon means bedtime). Levels never change bubble speed or size.
- **Resets and bedtime:** changing mode, Find it or Levels calls `resetLevel()` (a break that was on counts as done). Goodnight and the grown-up panel pause the game loop updates, including powers and delayed prompts.
- **Level length** (`settings.levelLen`: 15 Short, **23 Standard**, 30 Long; Find it 5, 8, 10; `?debug&quick` still 3). The pip row shrinks to fit 30 on a phone.
- **Bubble Storm** (the bonus round, Big kid only, `settings.storm`): after the break that follows levels 5, 10, 15... (`startStorm()`; the level number moves on when the storm ends). Phases `card` (2.4s title) -> `rain` (20s) -> `end` (6s card). Bubbles carry `storm: true` and move in `stormMove()` (they drop toward a height of their own, then wander, so the whole screen fills). A pop is 1, gold (`b.gold`, about 1 in 8, the `GOLD` tint body) is 3, and once a storm a rainbow bubble (`b.rainbow`, its own master body) pops everything on screen in a ripple (`o.ct` delays; each counts). Time is a cloud that shrinks and rains itself empty. The score is big at the top in "Kids Rounded" with a star per 10 points. The voice counts "Ten!", "Twenty!" and that is the only talking (`popBubble` skips names in a storm). Milestones: at 15 rainbow sparkle trails, at 30 fireworks, and beating a saved best (only when one exists) brings a crown by the score, a "New best!" banner and a fireworks show. Trails and fireworks are pooled typed arrays (`makePool`, drawn in batches by color and fade step: no allocation, no shadowBlur, no per-frame gradients). The end card is a cached panel (`makePanel`) with the count-up score, its stars and "New best!" or "Best: N" (the first ever score counts as a new best). A score of 0 says "Nice storm!". Never any wording about losing. The best is saved in `bubblePop.best.v1` at the end of the rain; "Reset best score" in the panel takes two taps. `isPlaying()` is false during a storm, so there are no pips, Find it or level credit.
- **Sticker book** (`settings.book` shows the button; both modes): every distinct item popped (`CATALOG`: animals, colors, letters, numbers, shapes, ids like `aDog`, `cRed`, `lA`, `n7`, `sStar`) goes into `stickers`, saved in `bubblePop.stickers.v1`. A new one flies to the 📖 button (58px, top left, clear of the gear and ring) with a sparkle and chime. The album is a DOM overlay (`#book`, z-index 4) and the game loop skips `update()` and `draw()` while it's open, so it costs nothing. Cells are canvases painted with `stickerOnto()`; missing ones are a gray source-in silhouette (a ? bubble for colors). A tap wiggles a sticker and says its name. The big pink ✖ and the dimmed edge both close it. "Reset sticker book" in the panel takes two taps.
- **Powers** (Big kid levels, `settings.powers`): about every 45 to 60s of play (`powerT`, counts only while playing and frozen at bedtime) a power bubble (`b.power`, a yellow body, bigger icon, shimmer) floats up. Popping it runs `startPower(id)` for `POWER_T` 8s with a banner and a draining ring. `POWERS` is a table of `{ id, icon, name, start(), update(dt), draw(now), end(), onPop(b)? }` so the planned roguelike can deal them as cards: **magnet** (held fingers, tracked in `fingers`, pull bubbles in), **slowmo** (`slow` 0.5 on bubble motion and spawning, a blue `#tint` layer, no canvas cost), **bigpop** (`onPop` pops bubbles within 1.5x the radius, with a ring), **buddy** (a helper with eyes, its own aqua body, zips to the nearest bubble and pops it). Power pops go through `popBubble` so they count toward the pips and the sticker book (a chain skips names). A boss or storm ends the active power, and none are spawned during one.
- **Little sky shift:** each pop in Little turns `#skies` (the wrapper around both sky layers) 14 degrees with a CSS `hue-rotate` (capped at 170), eased by a transition, so the canvas pays nothing. It drifts back at 5 degrees a second after 3 quiet seconds. It never goes dark (a hue turn keeps pastels light). Toggle `settings.skyShift` (Little's panel).
- **Cost** (JS time per frame, 1024x768 at DPR 2, headless Chromium, 0.1ms timer resolution; `main` was 0.20ms median in play): Big play 0.20, Little play 0.10, boss 0.10, storm 0.20 (0.30 with trails and fireworks going), magnet 0.20, slow-mo 0.20, big pop 0.20, buddy 0.40 (p95 0.8: it pops often), open book 0.00 (the loop skips the game).

**Magic Paint** (`magic-paint/`)
- **Painting:** a persistent `paint` layer canvas with live effects drawn on top. Drag paints and a short tap (under 300ms, under 12px of movement) stamps. Stamps animate, then bake into the paint layer.
- **Colors:** the rainbow brush advances with distance painted, so it looks the same on fast and slow screens.
- **Brush:** Little starts with Fat, Big kid with Medium. Strokes are continuous (no bead seams between segments). `settings.brushStyle` is `smooth` (default) or `crayon`, a grainy wax texture, in the grown-up panel.
- **Idle:** when nothing is moving the loop doesn't redraw; the ghost hint still appears on time.
- **Color buttons:** DOM buttons, not canvas. A column on the left in portrait, a row across the top in landscape. `settings.brush` is `rainbow`, `crayons` (surprise colors) or a hex color.
- **Hint:** a ghost 👆 hint shows on a blank page.
- **Saving:** the share sheet when `navigator.canShare({files})`, otherwise a download. The saved picture includes the coloring-page lines.
- **Coloring pages** (`settings.page`, `PAGES`): line art drawn in a -1..1 box with helpers `c e p l a` onto an `outline` canvas that sits on top of the paint. `wall` marks line pixels.
- **Tap to fill:** when a page is drawn, `labelRegions()` labels every open area once with bounding boxes, so a tap just looks up its region (a few ms, even full-screen on a 12.9" iPad). Each region pours in from a canvas the size of its bounding box with a growing clip circle. Above two screens of active fill pixels the oldest fills bake immediately. Only one canvas up to 1 MiB stays pooled. A tap on a page never stamps: a tap on a line fills the nearest open spot (searched out past the line width, `lineW`), and if there is none it just sparkles.
- **Page placement:** `pageBox()` keeps clear of the color buttons. On resize and restore, paint follows the new page box. Blank paper fits centered with its aspect ratio preserved.
- **Page memory:** each page (and blank paper) keeps its own painting, shared between players. Each player remembers their own page. `leavePage()` snapshots new paint to an in-memory PNG blob, and `restorePage()` brings it back. Clear clears only the current page.
- **Saved paintings** (IndexedDB `magicPaint.paintings.v1`, store `pages`, keyPath `name`; a deliberate exception to "only settings are saved"): each row is `{ name ('' = blank paper), box, w, h, blobs[], layerBoxes[] }`, PNG blobs only and no extra canvases. Older rows use `legacyBox()` to recover the page box in device pixels. Three seconds without new paint, `leavePage()` and a hidden or closing page (`visibilitychange` and `pagehide`, via `persistCurrent()`) write rows through `keep()`. Only Clear calls `drop()`. On load `store.all()` fills `saved` for `restorePage()`, so the current page returns at once and the others when switched to. `gens` prevents late encodes from replacing newer saves or reviving a cleared painting. If `createImageBitmap` fails, `decodeLayer()` tries an Image and revokes its object URL. Failed restores retain the original layers. Every IndexedDB call fails silently (private mode, quota), and the game works exactly as before without it. Only a hidden page is certain to finish encoding; a bare `pagehide` may not.
- **Animal stamps:** `STAMPS.animals` holds Kenney face names (`ART` maps each to its emoji stand-in); `sticker()` draws the face once it has loaded, else the emoji.
- **Stickers:** stamps use the shared sticker look from a small least-recently-used cache (about 14MB). `?debug` exposes memory per cache through `window.__magicPaint()`.
- **Picture button:** the 🖼️ button in `#palette` cycles `PAGE_ORDER`. On big screens (`bigStrip()`: shortest side at least 700px, with the color buttons shown) it hides, and `#pages` shows every page as a tile down the right side instead. Thumbnails are drawn once with `drawLines()`, `pageBox()` keeps clear of the strip, and tapping the current page's tile does nothing so it can't wipe the painting.

**Little Band** (`little-band/`)
- **Keyboard:** a real keyboard starting at middle C (MIDI 60), up to 2 octaves (Little defaults to 1, Big kid to auto when `range` is 0). The last recording is shared. White keys need 44px each, so below 352px of usable width the octave wraps after E. Notes hold while the key is down (`startVoice()` returns `{stop}`), and sliding across keys plays a run.
- **Sounds:** the keyboard plays recordings: `sounds/<voice>-<midi>.mp3` (FluidR3 GM by Frank Wen, CC BY 3.0: piano, glockenspiel, nylon guitar, trumpet), one every 3 semitones from 60 to 84 (`SAMPLE_NOTES`), each resampled a semitone up or down. `loadSamples()` fetches all 36 (730KB) when the `AudioContext` is made; each is scaled to a per-voice peak (`SAMPLE_PEAK`) and released with `SAMPLE_RELEASE`. `startVoice(name, midi)` uses `sampleVoice()` when the note is loaded, else the synth `VOICES` (additive oscillators). Recordings last 3.1s, so a held note fades out by then. `PADS` holds drum and clap (still synthesized). The credit line is in the grown-up panel.
- **Layout:** portrait keeps keys piano-shaped (`maxKey = ww*6`) with a 2x3 instrument grid; landscape uses one row sharing the top line with the ⚙️.
- **Key colors:** white keys use classroom bell colors (C red to B pink).
- **Songs:** `SONGS` holds MIDI lists within C4–C5. The next key glows with a ⭐ inside it, and wrong keys just play.
- **Beat:** the play-along beat is scheduled ahead on the audio clock (`scheduleBeat`). Hiding the page pauses the beat, stops playback and silently saves any recording.
- **Static layer:** the background, resting keys and instrument buttons (with their shadows and sticker emoji) are drawn once per layout by `rebuild()`; each frame draws only what moves, and nothing at all when idle. No `shadowBlur` per frame (it's slow on iPad Safari).
- **Voices:** at most `MAX_VOICES` (10) key notes at once; an extra one fades out the oldest.
- **Record and play:** ● and ▶ are `ctrl` buttons in the instrument row (8 buttons: one row when wide, 2×4 when tall). A take is a list of `{ t, kind, midi, voice, dur, id }`. Keys record on press, and their `dur` is set on release. Playback replays on `setTimeout`s and lights keys through the `ghost` map without moving song steps. There's a 20s cap (`MAX_REC`). The last take is saved in `littleBand.take.v1` when recording stops and read back on load through `cleanTake()`, which drops anything that isn't a known pad, voice or sane number, so ▶ works after a reload.

**Web Hero** (`web-hero/`)
- **Built by:** a separate Sonnet session from a written plan.
- **Hero:** original masked kid in a teal suit with a yellow chest star, orange domino mask and yellow cape.
- **Shooting:** pull anywhere to slingshot (a stretchy strand plus 25 aim dots), or tap empty sky to auto-throw a lobbed arc there.
- **One finger never blocks another:** a new `pointerdown` takes over the aim (newest finger wins), so a thumb or palm resting on the screen can't stop a shot; the old pointer's later `pointerup` does nothing because `endAim` checks `pointerId`.
- **A cancelled pull still fires:** when the browser takes the touch away (`pointercancel`, e.g. a system popup), a pull of 12px or more is fired as aimed. A cancelled touch that never moved does nothing (no throw, yank or jump).
- **Sticky web** (`settings.tap = 'yank'`, the default): tapping a crate or vehicle (`Query.point`) adds a Matter `Constraint` from the wrist to that spot. The web shoots out for 0.12s, reels in hard, and lets go at 0.75s. At most 2 at once.
- **Targets:** hand-drawn vehicles on Matter bodies, on crate and girder towers.
- **Physics:** Matter.js `Engine.create({ enableSleeping: true })`, stepped at a fixed 1/60s. No Matter.Runner or Matter.Render: everything is drawn by hand.
- **Knocked rule:** a vehicle counts as knocked when it is rotated more than 60°, falls more than its height, leaves the screen, or is pushed more than 0.9 of its width from its start.
- **Levels:** 3 hand-made tutorials, then a seeded generator (same level number and difficulty always gives the same level). Each level settles in a silent 1s physics run and is regenerated if anything falls on its own.
- **Rotation:** `refitLevel()` fits the original tower plan to the new screen. Knocked vehicles stay ticked in the counter and out of the world. Any size change refits (a browser toolbar too), so the canvas and taps always match the screen.
- **Settings:** both players start on Easy and keep separate choices in `{ diff: 'easy'|'medium'|'big', dots, sound, tap: 'yank'|'throw' }`.
- **Juice:** a web trail behind each shot, dust puffs at hard contacts, a small screen shake on big crashes (the HUD doesn't shake), and a row of the level's vehicles under the star counter, ticked off as they fall.
- **Sizing:** `u = max(min(W, H*1.5)/14, min(W/10, H/16))`. The second term stops tall screens from getting a tiny world under a huge sky.
- **Tuning calls:** ball radius about `0.4*unit`, pull cap about `3.5*unit`, ball density 0.016, hero drawn at 1.15x. Big levels use the right 67% of the width.
- **Vehicles:** drawn by hand (`paintVehicle` to a sprite per type and size, `drawVehicle` adds live spinning wheels), in the city's flat style, always facing the hero. No faces on vehicles (that's a trademarked movie look). Hubcaps pop off when knocked. Bodies and physics are unchanged from the emoji version.

**Brick Bash** (`brick-bash/`)
- **Built:** 2026-11-27 on Linux-beast, for the 4-year-old ("low cost of failure, maybe infinite lives").
- **Nothing to lose:** no lives counter. `settings.floor` is `bubble` (a bubble floor bounces the ball back, default in Little) or `newball` (a missed ball floats off; the last one brings a new ball onto the paddle after 0.7s, default in Big kid). A ball waiting on the paddle launches on a tap or by itself after 3s, so play never stalls.
- **Settings per mode** in `brickBash.kids.v1` as `{ little, big }` (`DEFAULTS`): `speed` (`SPEEDS`: share of the field height per second; slow 0.42, medium 0.6, fast 0.85), `paddle` (`PADDLES`: big 0.28 or huge 0.4 of the field width), `floor`, `powers`, `sound`. Little: slow, huge, bubble, no powers. Big: medium, big, newball, powers. `applyWho()` rebuilds the current picture.
- **Steering:** the newest finger starting above the bottom 24px plus safe inset sets `targetX`, and the paddle eases toward it; when the finger lifts, the paddle stays. A mouse steers by hovering. Where the ball lands on the paddle sets its angle (up to about 60 degrees). `tidy()` keeps every ball at the set speed and no flatter than about 66 degrees from vertical.
- **Assist:** after 8s without a brick hit (4s with 3 or fewer left), the next paddle or bubble-floor bounce aims at a random live brick (`assist()`). Bubble-floor bounces also add a random tilt so a ball can't loop up and down an empty column.
- **Pictures:** `PICTURES` are 10x6 strings, letters are `COLORS` keys, `.` is empty. The rainbow always comes first, then every picture once in shuffled order (`nextPicture()`).
- **Surprise bricks** (`settings.powers`, pictures with more than 8 bricks): two ⭐ (two more balls spin off, at most 6 in play) and one 🌈 (`growT` 12s: the paddle grows 1.5x and turns into sliding rainbow stripes).
- **Sound:** each brick in a rally (`combo`, reset by a paddle or floor bounce) climbs the major pentatonic from G4.
- **Drawing:** the field and bricks are one layer canvas (`lc`), redrawn only when `dirty` (a brick broke, a sprite loaded, a resize). Bricks use `art/brick-<color>.png` (Kenney CC0; orange and pink are hue-shifted red; purple was brightened), stretched to the cell. The paddle is a 3-slice of `art/paddle.png` so its caps keep their shape. Until sprites load, flat fallbacks draw instead. The ball is drawn live (yellow smiley that looks where it's going).
- **Physics:** hand-rolled, sub-stepped to half the ball radius per step; a ball checks only the grid cells it overlaps and breaks one brick per step.
- **Debug:** `?debug` gives `window.__brickBash()` (`who, level, picture, stars, left, serving, clearing, settings, paddle, field, balls`); `&auto` makes the paddle follow the lowest falling ball; `&few` leaves 3 bricks per picture.

**Memory Match** (`memory-match/`)
- **Built:** 2026-11-30 on Linux-beast, the first game on the starter kit (`shared/kidkit.js`), from GCompris's memory and memory-sound ideas (ideas only, no GCompris code or art).
- **Settings per mode** in `memoryMatch.kids.v1`: `cards` (4, 6, 8, 12), `pairs` (`see` pictures or `hear` sounds), `flipBack` (`FLIPBACK`: slow 2.0s, medium 1.2s, fast 0.75s), `peek`, `voice`, `sound`. Little: 4, see, slow, peek on. Big kid: 8, see, medium, peek off. Changing cards, pairs or peek, or switching mode, deals a new board.
- **Turning cards:** a card turns on `pointerdown`, so a drag that breaks or slides off still counts as the tap. A third tap while two different cards are still up turns those two back at once (a kid never waits). Matched cards stay up with a gold edge and two circling sparkles; tapping one says its animal again.
- **Rounds:** `deal()` picks new animals where the pool allows (`lastKinds`). Phases `peek` (all face up for 1.6s plus 0.12s a card; any tap ends it early) or `deal` (cards pop in) -> `play` -> `win` (fanfare, confetti, "Yay!", 3.4s) -> a new deal. Big kid's ⭐ count only goes up and lasts the visit; Little has no score.
- **Match by sounds** (`pairs: 'hear'`): only animals with a real call (`LOUD`); every face shows 🔊 with ripples and `kit.say()` speaks the call (`SAYS`); the faces show once matched. With sound muted or no local English voice, cards show pictures and allow peek without changing the preference.
- **Hints:** after 7s idle (4s in Little) a ghost 👆 points at a face-down card. In Little with one card up, it points at that card's partner, which also glows.
- **Layout:** `layout()` tries every column count and keeps the biggest 0.8-ratio card that fits between the ⚙️ row (`inset.t + 66`) and a clear bottom strip (`max(24px, 6%)`), capped at `0.42 * unit()` so 4 cards on an iPad stay card-sized. A short last row is centered.
- **Debug:** `?debug` gives `window.__memoryMatch()` (`who, phase, stars, round, settings, up, cw, ch, stickerBytes, cards [{ i, kind, x, y, face, matched }]`).

**Count It** (`count-it/`)
- **Built:** 2026-11-30 on Linux-beast on the starter kit, from GCompris's enumerate, learn_quantities and smallnumbers ideas (ideas only).
- **Settings per mode** in `countIt.kids.v1`: `mode` (`count` or `make`), `max` (3, 5, 10), `voice`, `sound`. Little: count, 5. Big kid: make, 10. Changing mode or max, or switching who, starts a new round (`next()`), which never repeats the last number or thing (`THINGS`: emoji plus the Kenney duck and frog).
- **Count along:** `target` things (2 to max) scattered on a jittered grid with spare cells, so they never overlap. A tap gives the next number (`it.n`), which jumps up big and settles as a badge; a counted thing just wiggles. All counted: a hop wave in counting order, the total big in the middle, fanfare, the number said.
- **Make the number:** a card with the number (1 to max), a ✓, a tray of `max` slots (rows of 5) and a pile of `max` things. A pile tap fills the next slot; a tray tap sends it back and the tray closes up (`toPile`), so the running numbers under the slots always read 1, 2, 3. The pile closes its gaps too (`homes()`). ✓ with the right count is the party; otherwise the card and ✓ wiggle and for 2.2s (`nag`) the slots still needed glow green or the extra things shake. Nothing is lost. Wide screens put the card and ✓ in a left column.
- **Taps:** everything acts on `pointerdown` (a broken drag still counts).
- **Hints:** a ghost 👆 after 4s (Little) or 6s idle: an uncounted thing, or the next useful tap (a pile thing, the extra in the tray, or ✓ when the count is right).
- **Debug:** `?debug` gives `window.__countIt()` (`who, mode, phase, target, count, thing, settings, size, slot, items, pile, check, card, tray`).

