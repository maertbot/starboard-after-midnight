# Starboard, After Midnight

A painterly browser microgame about sailing a lone solar clipper through resonance gates above a ringed planet. The target mood is **Outer Wilds awe + Sea of Thieves readability + Homeworld trail choreography**.

## Wave 2 focus

Wave 2 was about making the build feel less like a beautiful self-propelled lane-runner and more like a short authored performance.

The priorities were:

- reduce the semi-autonomous opening feel and create one clearer player-earned first success
- deepen the route language so different figures ask for different kinds of play
- protect ship / corridor hierarchy under motion
- make route choice matter more than simple left-vs-right cosmetics
- add a real audio-feedback pillar instead of purely visual musical language
- author a stronger late-run release without cluttering the piece

## What changed in Wave 2

### 1) The opening is less self-playing
The first phrase now uses a lighter tutorial handoff instead of immediately granting a full meaningful hit.

- the first teaching gate is intentionally low-stakes
- the second opening ask is the first real claimable success
- the intro and status copy now explain that the first bloom still needs a correction from the player
- early debris collisions have mercy framing so the opening teaches lane ownership before it punishes hard

This does **not** completely solve onboarding/mastery tension yet, but it materially reduces the old “the game is kind of playing itself” feel.

### 2) Gate families now ask for different musical behaviors
Wave 2 keeps halos / accents / sustains and adds stronger distinctions:

- **tutorial** — low-stakes handoff into live play
- **halo** — baseline threading
- **accent / crescendo** — tighter reward punctuation with hotter payoff
- **sustain** — longer, steadier held line
- **silence** — restraint windows that reward doing less
- **split + branch ghosts** — route-choice figures that tint the run toward port or starboard voice

The intent is that “good play” is no longer only smoother steering. It now includes precision, restraint, and voice selection.

### 3) Route choice has short-term identity
Branch sections now bias the run toward:

- **Port voice** — cooler, steadier, sustain-friendly
- **Starboard voice** — hotter, riskier, accent-friendly

That route bias affects color, reward emphasis, HUD language, and tonal response for a while after the choice. It is still prototype-scale, but the branches now change feel rather than merely shape.

### 4) The world answers play more specifically
World response is more tightly connected to phrase quality.

- route bias tints the corridor and wake
- better play raises aura / integrity / release readiness
- silence windows punish overworking the controls
- phrase resolutions widen corridor light and reward bands
- late-run release state pushes the sky, wake, and score-like overlay geometry harder

The game still stays disciplined — the point was stronger selective response, not more clutter.

### 5) The ship and live corridor carry more mass
Wave 2 pushes hierarchy toward the playable center.

- ship scale / glow / local corridor emphasis increased again
- planet drift and surrounding spectacle were slightly demoted relative to the playable line
- cathedral-like corridor guides were added to hold the path together under motion
- gates remain luminous, but the ship + immediate route should read first more often than in Wave 1

### 6) Audio is now a real system
There is now a lightweight generative Web Audio layer.

- drone / pad / filtered noise bed starts with the run
- gate families trigger different tonal events
- route bias changes harmonic color
- phrase resolution and chapter transitions get audible punctuation
- damage and broken cadence introduce harsher texture
- the final release stacks a brighter resolving chord gesture

This is intentionally sparse rather than soundtrack-heavy, but the build now feels obviously incomplete when muted.

### 7) The run has a more explicit release target
The late run now tracks **release readiness** and **cadence integrity**.

If the player carries enough phrase quality into the last authored stretch, the game pushes toward a more ceremonial release instead of simply ending because time expired.

## Controls

- `A / D` — rotate
- `W` — thrust
- `Shift` — brake / calm through silence windows
- `Space` — pulse nearby debris away
- `R` — reset the run

## Run locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Build

```bash
npm run build
```

## Current strengths after Wave 2

- The opening asks a little more of the player without becoming brittle.
- The game now has more than one expressive verb: precision, sustain, restraint, and route selection all matter.
- Ship / corridor hierarchy is stronger during active play.
- Branches have prototype-scale meaning instead of being almost purely visual.
- Audio finally participates in the fantasy.
- The final arc points toward a real payoff instead of a simple timeout.

## Still not solved / beyond Wave 2

This is a materially stronger artifact, but it is not “finished masterpiece” territory yet.

- **The opening still needs more tuning.** The self-playing feel is reduced, but first-run clarity vs genuine agency still needs another balancing pass.
- **Branch consequences are still local rather than structural.** Port/starboard voice changes tone and reward emphasis, but they do not yet fork the authored run deeply enough.
- **The finale is stronger, but still prototype-authored rather than bespoke-cinematic.** There is now a real release state, but it could become much more unforgettable with an even more singular last 20 seconds.
- **Audio is generative and responsive, not fully composed.** Good for now; probably not the final answer.
- **Browser automation exposed that headless verification is awkward.** The project still behaves best in an active visible browser tab with real inputs.
- **Desktop-first remains the honest framing.** Portrait/narrow support still reads better than it plays.

## Files most relevant to the experience

- `src/main.js` — simulation, phrase/gate logic, route voice system, Web Audio, climax state, rendering, onboarding
- `src/style.css` — framing, HUD, scoreboard layout, onboarding panel, visual hierarchy
- `WAVE2_PLAN.md` — fresh-eyes critique that drove this wave
- `BRIEF.md` — art/build brief
- `MASTERPIECE_GAP_PLAN.md` — prior critique / direction

## QA notes from this wave

Wave 2 was verified with:

- local production build (`npm run build`)
- local Vite browser run
- console/runtime debugging in browser
- stepped simulation checks for no-input opening, route state, and late-run release state
- local screenshots captured during QA

### Captured screenshots

- `~/.openclaw/media/browser/99108dec-ac1c-4cc8-b4a6-78b47786131f.png`
- `~/.openclaw/media/browser/d88106b1-dafd-4096-bbbf-ad567dc46946.png`
