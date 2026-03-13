# Starboard, After Midnight — Wave 2 Plan

## Basis for this plan

This is a **fresh-eyes critique of the actual post–Wave 1 build in hand**, not a response to the original brief alone.

What I reviewed:
- `README.md`
- `BRIEF.md`
- `MASTERPIECE_GAP_PLAN.md`
- `src/main.js`
- `src/style.css`
- live build in browser at local Vite dev server

What I actually walked through in the browser:
- cold open / intro panel review
- launch into the current opening phrase
- no-input drift test
- minimal-corrections test
- aggressive-thrust test
- pulse-near-debris test
- narrow mobile-ish viewport resize test (390×844)

Key live observations that materially shaped this plan:
- The build is **more authored and legible than a generic prototype**. The chapter spine, intro panel, phrase bar, and route language are real improvements.
- The build is currently **much more forgiving than the copy implies** in the opening. In a no-input drift test, the run kept awarding success and combo growth. That helps first-run accessibility, but it also means the opening can verge on self-playing.
- The game still reads more like **beautiful lane-threading** than **musical navigation with expressive choices**.
- The ship/lane readability is better than a rough prototype, but the **planet and gates still own too much emotional mass** relative to the ship in active play.
- On narrow portrait framing, the ceremony survives surprisingly well, but the play corridor feels **compressed and more poster-like than playable**.

---

## Executive verdict

**Wave 1 worked.** It meaningfully improved the artifact.

The current build is no longer just "nice concept art with controls." It now has:
- a clearer first-run frame
- stronger chapter language
- more intentional route patterning
- a better sense of authored cadence
- more coherent HUD restraint

But the biggest remaining truth is this:

> **Wave 1 improved the experience without yet changing the category of the experience.**

Right now, this is a **tasteful, memorable prototype microgame**.
Wave 2 should aim to make it an **unforgettable authored microgame performance**.

That means the next leap is **not** more ambient beauty, more glows, or more gate variety for its own sake.
The next leap is to make the player feel like they are truly **performing a score through navigation**, inside a run that has a stronger beginning, escalation, climax, and release.

---

## Biggest remaining ceilings after Wave 1

## 1) The game still promises more than it mechanically delivers
The framing says: *conduct the stars, sail a nocturne, hold the phrase alive.*
The lived interaction still mostly says: *thread rings, avoid debris, manage combo/hull.*

That gap matters. The language and art direction imply a richer verb set than the system currently cashes out.

### Consequence
The player respects the game before they become obsessed with it.

### Wave 2 mandate
Add mechanics that make line quality, choice, restraint, timing, and route identity feel musically distinct — not just cleaner vs sloppier ring hits.

## 2) The opening is improved, but now risks being too passive
Wave 1 intentionally made the first 20 seconds forgiving. Good call.
But in the actual live build, the opening sometimes drifts into **forgiving enough to feel semi-autonomous**.

### Actual browser evidence
In a no-input drift test, the run continued for ~4 seconds, preserved full hull, and had already climbed to combo > 2.0 with score accumulation. That means the first phrase currently teaches safety, but it can undersell agency.

### Consequence
The player may think "beautiful" before they think "I did that."

### Wave 2 mandate
Keep first-run generosity, but anchor it to one clearly authored, unmistakably player-earned early success.

## 3) The live frame is still prettier than it is forceful
The composition is elegant. The ship is better. The HUD is restrained. The phase/status writing has personality.
But the live visual hierarchy still occasionally favors:
- the giant planet
- luminous gates
- atmospheric wash

…over the ship as hero and the route as musical line.

### Consequence
The art is strong, but the emotional center of play still diffuses outward.

### Wave 2 mandate
Protect the ship and immediate navigational corridor as the unquestioned focal anchor under motion.

## 4) Route variety exists, but decision depth still does not
Wave 1 introduced phrase families and chapter labels. That was the right move.
The current artifact still has only a light version of branching, and the decision space remains relatively shallow.

### Consequence
A strong second run does not yet feel radically different from a strong first run.

### Wave 2 mandate
Turn route variation into real expressive choice: safety vs flourish, sustain vs accent, left-voice vs right-voice, stability vs crescendo.

## 5) The game still lacks the one unforgettable payoff moment
There are pretty moments. There is atmosphere. There is a run arc.
There is not yet a single sequence where the player thinks:

> "Oh wow — *that* is what this game is." 

### Consequence
The build is impressive, but not yet viral in the "you have to play this little thing" sense.

### Wave 2 mandate
Author one climax where mechanics, color, sky response, writing, and audio/feedback all lock together into a memorable release.

## 6) Audio is still not optional anymore — it is now the largest missing limb
Wave 1 made the game more musical in structure and language. That increases the pressure on actual audio/feedback.

### Consequence
The game now calls attention to the absence of sonic consequence.

### Wave 2 mandate
Make sound a first-class system, not decorative garnish.

---

## What Wave 2 should try to accomplish

Wave 2 should do **one thing** above all:

> **Convert the current build from a beautiful lane-runner into a short, authored performance game where the player feels like they are shaping a living nocturne.**

More concretely, Wave 2 should:
1. preserve the current elegance and restraint
2. deepen the decision space without bloating content
3. make success feel authored and audible
4. create one memorable 3–5 minute run arc worth replaying and sharing

---

## Concrete 10x Wave 2 improvement plan

## Pillar A — Re-author the first 45 seconds

### Goal
Make the opening both **forgiving** and **agentic**.

### Changes
- Start with a soft-guided first gate that is hard to miss but clearly feels like the player hit it.
- Follow immediately with a second gate requiring a small but readable correction.
- Delay harsher punishment language until the player has completed one real phrase.
- Add a tiny first-run camera or light cue that visually teaches the lane center.
- Rewrite one or two opening status lines to be more mechanically concrete.

### Why this matters
Right now the intro explains the fantasy better, but the game still teaches with a mix of poetry, drift forgiveness, and inference. Wave 2 should make the player feel: **I understand the lane, and I earned the glow.**

### Success metric
A new player should understand the loop and get one satisfying earned hit in the first 10–15 seconds on most runs.

---

## Pillar B — Upgrade gates from targets into musical asks

### Goal
Different gates should ask for different *kinds* of play, not just different positions.

### Add / deepen gate families
- **Halo** — baseline clean threading
- **Accent** — precise center hit for sharp reward
- **Sustain arc** — hold a stable line across a longer shape
- **Split voice** — choose left/right phrase branch with different emotional and scoring implications
- **Silence window** — restraint zone where over-thrusting or over-correcting costs quality
- **Crescendo gate** — higher-risk payoff event that should feel ceremonial, not just larger

### Why this matters
This is the cleanest way to make the game feel musical without adding sprawling systems.

### Success metric
A good player should be able to say, "I played that phrase delicately," or "I chose the dangerous branch," not just "I threaded the rings better."

---

## Pillar C — Make the world answer the player more specifically

### Goal
Feedback should evolve from pretty juice into **meaningful world response**.

### Changes
- Better phrasing brightens the starboard lantern, wake geometry, and corridor light in visibly distinct ways.
- Poor phrasing should disturb harmony: dimmer wake coherence, rougher sky response, harsher environmental tension.
- Branch choices should tint the world differently for a few seconds.
- Phrase completion should feel like a cadential resolution, not just score feedback.

### Why this matters
The fantasy is not "collect points in a nice sky." The fantasy is that the sky is listening.

### Success metric
Muted GIFs should still show different emotional states for clean, messy, and exceptional play.

---

## Pillar D — Protect live composition harder

### Goal
Ensure the game is beautiful while being played, not only in screenshots.

### Changes
- Increase ship presence on screen modestly.
- Lower local background contrast around the ship corridor during dense moments.
- Reduce gate dominance so gates support route reading rather than stealing the eye.
- Simplify debris into fewer, stronger silhouette families with clearer threat intent.
- Make high-intensity states more selective, not more uniformly bright.

### Why this matters
The planet is gorgeous, but the ship must remain the emotional protagonist.

### Success metric
In grayscale or squint tests, eye order should usually be: ship → route → immediate hazard/opportunity → spectacle.

---

## Pillar E — Build one unforgettable climax, not ten more systems

### Goal
Author one short run that ends with a real release.

### Proposed run arc
1. **Moonlit Approach** — elegance, tutorialized confidence, first phrase
2. **Choral Wake** — route choices appear, harmony and confidence build
3. **Cathedral Rings** — stronger architecture, longer sustains, more sacred pressure
4. **Midnight Tack** — dangerous but legible final ascent
5. **Release** — if the player holds enough phrase integrity, the sky resolves in a memorable luminous payoff

### Release idea
The final sustained phrase should cause a visible re-orchestration of the sky: ring light widening, horizon bands blooming, wake lines resolving into a brief score-like geometry, with a short line of text that feels earned.

### Why this matters
Microgames become unforgettable when they culminate.

### Success metric
Players spontaneously describe a specific late-run moment, not just the general vibe.

---

## Pillar F — Add audio as a structural system

### Goal
Sound should validate the game's central metaphor.

### Minimum viable Wave 2 audio approach
- Clean hits trigger tonal layers, not generic pickups
- Sustains generate held harmonic texture
- Broken phrases introduce dissonance/noise or thinning texture
- Branches bias different musical colors
- Final release resolves accumulated tension

### Why this matters
The current build is already begging for audible consequence.

### Success metric
Muted play should feel obviously incomplete.

---

## Builder-facing Wave 2 roadmap

## Step 1 — First-minute rework
Do this first.
- tighten opening lane teaching
- guarantee one clearly earned success
- reduce self-playing feel without making it brittle
- revise tutorial/status messaging for clarity

## Step 2 — Gate family differentiation
Do this second.
- deepen gate asks
- make branch choices meaningful
- make sustain and accent play feel different in the hands

## Step 3 — World-response feedback pass
Do this third.
- connect phrase quality to sky, wake, lantern, and corridor behavior
- make good and bad play visibly different beyond score/hull/combo

## Step 4 — Authored climax slice
Do this fourth.
- build one strong 3–5 minute run with a real finale
- resist scope creep

## Step 5 — Audio integration
Do this in parallel where possible, but do not leave it for "later polish"
- even a minimal but intentional audio layer will change the category of the artifact

## Step 6 — Supportive polish only after the above
- tuning
- accessibility
- session flow
- end-state/retry flow
- optional progression hooks

---

## At least 12 incremental tests for Wave 2

These mix system/code checks and simulated user experiences. Several are directly informed by the walkthroughs I actually performed on the current build.

## 1) Cold-open comprehension test
**How to run:** open the game, read only the title + first body line, then click Begin immediately.

**Question:** can the player explain what they should do within 10 seconds of live play?

**Current build note:** mood lands instantly; mechanics lag slightly behind the mood.

## 2) No-input opening drift test
**How to run:** start a run and touch nothing for 4 seconds.

**Question:** does the player survive? Do they gain score/combo? Does it feel too automatic?

**Current build note:** yes — on my live pass, the opening remained safe and even accrued meaningful combo. Good for kindness; dangerous for agency.

## 3) Minimal-corrections first phrase test
**How to run:** make only two or three tiny steering/thrust corrections in the opening.

**Question:** does the run reward slight intentionality more clearly than passive drift?

**Current build note:** yes, but not emphatically enough. It still needs a stronger "you did that" moment.

## 4) Aggressive-thrust punishment test
**How to run:** over-thrust and over-steer through the opening.

**Question:** does the game punish greed in a readable, fair, tonally coherent way?

**Current build note:** yes, more clearly than before. My aggressive pass dropped hull hard. But the failure lesson is still more physical than musical.

## 5) Pulse-near-debris clarity test
**How to run:** place the ship near debris and pulse.

**Question:** is the function of pulse dramatically obvious and strategically meaningful?

**Current build note:** pulse works, but still feels more like a utility button than a signature expressive verb.

## 6) First-earned-success test
**How to run:** instrument the first 15 seconds and record whether average users get one clearly earned gate success.

**Question:** do they feel ownership of the first glow event?

**Success target:** >80% of first-time users should experience one clear earned success in the opening.

## 7) Ship-focus hierarchy screenshot test
**How to run:** capture a screenshot every 2 seconds across three runs and inspect them in grayscale.

**Question:** where does the eye go first?

**Success target:** the ship and immediate route should win most frames.

## 8) Chapter identity differentiation test
**How to run:** play or simulate entry into each chapter and capture a still + 10-second clip.

**Question:** could a viewer tell the chapters apart from visuals and mechanics alone?

**Success target:** each chapter has distinct emotional and navigational identity.

## 9) Branch choice meaning test
**How to run:** in branch sections, intentionally take different routes across multiple runs.

**Question:** do the choices meaningfully alter feel, reward, or future phrase shape?

**Success target:** branch choice changes play meaningfully, not just cosmetically.

## 10) Beauty-under-pressure test
**How to run:** reach or simulate a high-combo state in a dense section.

**Question:** does the scene intensify without collapsing into visual soup?

**Success target:** crescendos feel selective, not uniformly brighter.

## 11) Portrait / narrow-viewport truth test
**How to run:** resize to 390×844 and play for 2 minutes.

**Question:** is this honestly supported, or should the game declare itself desktop-first?

**Current build note:** it still looks lovely, but play space feels compressed. The artifact reads better than it plays in portrait.

## 12) Poetry-vs-clarity copy test
**How to run:** list every intro/status line and map each to a concrete mechanical meaning.

**Question:** is any line beautiful but functionally vague at the wrong moment?

**Success target:** all tutorial-adjacent copy is both stylish and actionable.

## 13) Audio necessity test
**How to run:** play the same strong run muted and unmuted once audio exists.

**Question:** does sound materially change comprehension and emotional payoff?

**Success target:** yes, decisively.

## 14) Memorability interview test
**How to run:** after one run, ask the player: "What moment do you remember?"

**Question:** do they name a specific set-piece or only describe atmosphere?

**Success target:** they remember a concrete moment.

## 15) Mastery-ceiling test
**How to run:** have a systems-minded player do 5 runs and describe what advanced play consists of.

**Question:** is mastery more than smoother steering?

**Success target:** they can describe route choice, phrase management, restraint, and risk timing.

---

## User personas and disappointment modes

## Persona 1 — The art-forward indie player
**What they want:** taste, coherence, a singular mood, no generic juice.

**What they love now:** palette, typography restraint, title screen, painterly sky, seriousness of tone.

**Disappointment mode:**
> "This is beautiful, but the play depth still hasn’t caught up to the premise."

**Wave 2 answer:** make mechanics feel as authored as the frame.

## Persona 2 — The curious normal player
**What they want:** to feel cool quickly, without reading too much.

**What they love now:** immediate beauty and low-friction start.

**Disappointment mode:**
> "I kind of get it, but I’m not sure what I did right vs what the game did for me."

**Wave 2 answer:** engineer one unmistakably player-earned first success.

## Persona 3 — The mastery player
**What they want:** expressive depth, route choice, advanced technique, replay value.

**What they love now:** there is enough structure to see the outline of skill.

**Disappointment mode:**
> "Nice feel, but the optimal play still looks too close to just steering cleaner."

**Wave 2 answer:** deepen gate types, branch consequences, and phrase strategy.

## Persona 4 — The streamer / social sharer
**What they want:** one or two moments worth reacting to out loud.

**What they love now:** strong screenshots and obvious vibe.

**Disappointment mode:**
> "It looks awesome, but where’s the moment I clip and send to a friend?"

**Wave 2 answer:** author a shareable climax and more visible run escalation.

## Persona 5 — The music-sensitive player
**What they want:** the game’s language about phrasing and harmony to be real, not decorative.

**What they love now:** the conceptual ambition.

**Disappointment mode:**
> "You keep telling me I’m playing a nocturne, but I can’t hear or truly shape one yet."

**Wave 2 answer:** make audio/feedback structurally inseparable from play.

---

## What NOT to build yet

This matters. Wave 2 should stay sharp.

Do **not** build these yet:

### 1) Broad content sprawl
Do not add many new levels, many environments, or lots of cosmetic variants before one run arc is unforgettable.

### 2) Heavy meta-progression
No upgrade tree, unlock grind, currency layer, or broad roguelite scaffolding yet.
It will dilute the artifact.

### 3) Fleet systems / multiplayer / ghost fleets
Interesting later, wrong now. The singularity of one ship against one enormous world is part of the magic.

### 4) Boss fights or conventional combat
That risks collapsing the game into a more generic genre grammar.

### 5) Dense narrative exposition
Keep the project lyrical. It needs sharper authored moments, not more lore.

### 6) Full mobile-first redesign unless you explicitly choose that platform
Either support mobile honestly later or state desktop-first now. Do not half-support both.

### 7) More HUD complexity
The quiet instrument-panel framing is one of the game's strengths. Protect it.

### 8) Random polish explosions
No cycle of "more particles, more bloom, more ring art" as a substitute for deeper structure.

---

## What would make this cross into unforgettable microgame territory

The threshold is not just polish.
It becomes unforgettable when all of these are true at once:

## 1) The player earns one early moment of grace
Not passive drift. Not accidental luck. A small, readable, elegant success they feel in their hands.

## 2) The middle of the run introduces a beautiful choice
A branch, sustain, or restraint moment where the player senses that style matters, not just survival.

## 3) The sky clearly answers the quality of play
The world should feel conducted. It should not merely decorate a scoring loop.

## 4) There is one late-run climax that recontextualizes the whole artifact
A moment where the phrase, the visuals, the sound, and the route all suddenly make sense as one system.

## 5) The run ends on release, not exhaustion
The best short artful games do not just stop; they resolve.

If Wave 2 can deliver:
- an authored first minute
- 2–3 truly distinct phrase asks
- stronger live composition
- meaningful world response
- one memorable final release

…then this stops being **"a very tasteful browser prototype"** and becomes **"a singular little game people remember, replay, and send around."**

---

## Bottom line

Wave 1 was a real upgrade.
Wave 2 should not be about making the same thing prettier.

It should be about making the current beauty finally feel **earned, expressive, and climactic**.

That is the shortest path to 10x.
