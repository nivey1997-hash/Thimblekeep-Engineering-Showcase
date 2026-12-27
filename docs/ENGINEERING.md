# Engineering notes

## 1 · Enemy reads instead of random difficulty
Goblin behavior retains a deterministic temperament and temporary flank plan. A flank station must be free and adequately separated from other enemies. Repeated blade contacts can be observed by nearby grunts, but the same swing increments the read only once even if several combatants were struck. The brace response requires nearby support and clears its read when it commits, with a recovery period before it can repeat.

**Why:** opponents should pressure the knight without stacking on the same point or reacting on every frame.
**Trade-off:** bounded local decisions are inexpensive and readable, but are not a global group planner. The examples do not export the complete enemy catalogue or combat loop.

## 2 · Formation is a ground reservation problem
The guard's desired positions are built around the leader or hold anchor. On relevant bridge crossings they become a paired column. A desired position is accepted only if ground clearance and distance from the player and already reserved positions allow it; otherwise the solver tries a retained position and nearby candidates. Returning null is preferable to inventing a position in solid or wet terrain.

**Why:** playtests showed units stalled at bridge railings, cages and water. Separating desired formation from valid placement makes the boundary explicit. The excerpt tests a synthetic bridge, not the original world.

## 3 · Boss choice, pressure and contact
Boss reactions consume the player's last defense once and choose an alternative for the next move; they avoid replacing an already-chosen special with the same reply. Dragons respond to separation and phase. Pressure combines gear, earned powers, mastery and chapter progression, with a capped tier. Adaptation applies only once to a combatant, and a wounded opponent is not refilled by a scaling update.

**Why:** harder encounters should reward skilled timing and give recognizable patterns, rather than just repeatedly increasing health.
**Trade-off:** the package deliberately excludes full boss animation tables and secret encounters.

## 4 · Defense timing belongs to the animation
A parry uses seconds relative to the authored contact marker, with a bounded tolerance and margin for a physics step. A precision dodge is valid once within the roll's travel window. A subsequent riposte tests the foe's health, remaining counter window, elevation, reachability and open segment. Standard blocks create a shorter opportunity rather than the stronger perfect defense.

**Why:** visual feedback should follow the blade contact. The opponent must be physically reachable before a ready counter can execute. The test adapter uses a coordinate-only Vector3 and synthetic clip markers; actual GLBs and timing tables are not included.

## 5 · Powers separate public data from private world rules
The production power table has fixed identifiers and controller bindings. Press D-pad Down first on Xbox, then the marked power button. Three mastery levels and recharge adjustments are evaluated consistently. This portfolio projects only safe power metadata, and includes the actual cooldown/mastery calculations. A separate geometry example tessellates feathered ribbons into triangles for visual effects; injected sinks let the geometry be tested without original effects assets or the render engine.

**Why:** UI, controls and combat decisions must agree on powers. Visuals should respond to the gameplay event rather than become an alternative physics engine.

## 6 · Terrain navigation and weapon contact are different checks
The selected local search uses a bounded weighted A* with an eight-direction grid, a priority queue, cell validity caching and checks that prevent diagonal corner cutting. During showcase review, a thin fence exposed a midpoint-only edge-check bug. The revised example checks all traversed edges and final connections using tighter sampling, and accepts an exact swept-predicate callback. The new rectangle-sweep adapter analytically clips a segment against a conservative expanded rectangle, including boundary touches. Waypoint pruning uses the same check. Sampling by itself cannot guarantee detection of arbitrarily thin geometry; use a continuous collision predicate for that case. Height-aware weapon contact includes the height difference and a sampled ray at weapon height, so a crest or prop cannot be bypassed just because endpoints are near each other.

**Why:** the test controller previously got stuck on a bridge, near ice/water and by terrain props. The same walkability predicate must guide movement and route planning. The solver deliberately limits work and may return the closest reachable partial route under its budget; it is not a guarantee of global navigation. These are corrections to the isolated published example, not a claim of a production game fix.

## 7 · Autonomous QA supplies ordinary game inputs
The separate pilot inspects observable threats, chooses roll for heavy attacks or depleted guard, uses the authored light-attack timing cue for parry/guard, and selects a ready power only for eligible reachable foes. The included defensive branch and tactical power selector are real excerpts, isolated from the normal save. The fixture invokes only the decision boundary and verifies the input snapshot is not quietly modified. Full controller routing, campaign integration, snapshots and save namespaces remain private.

**Why:** a regression agent that teleports or modifies HP can conceal the very bugs it is supposed to find. In the running game, the actual game owns contact, damage, rewards and progression.

## 8 · Audio is driven by events and encounter state
Combat cue dispatch uses distinct gain, spacing, panning, variation and tags. Major parries, ripostes, guard breaks and impacts trigger a score duck only if the cue plays. The score selector prefers siege/battle/war over ambient modes and retains a musical mode briefly to avoid flickering during disengagement. The example injects a test bank and duck callback; no actual soundtrack, SFX, recordings, or audio asset rights are transferred.

## What we can and cannot claim

The repository demonstrates selected functions and their behavior on reproducible data. It verifies neither an entire game completion nor universal device performance. The public game and gameplay recordings demonstrate broader integration; screenshots do not by themselves prove specific mechanics or measured frame rates. The fixture suite is independent of Netlify and the running game.
