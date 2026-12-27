<div align="center">

# THIMBLEKEEP
### Engineering showcase · 12 Days of Astra

**A small knight. A Royal Guard. Six earned powers. A world worth defending.**

![Real gameplay: the player knight faces the Black Guard and an Earthsplitter shockwave](media/black-guard.jpg)

[**Play Thimblekeep**](https://thimblekeep.netlify.app/) ·
[**Astra Games submission**](https://astra-games.ycombinator.com/g/thimblekeep-1xe) ·
[**Watch the 35-second gameplay trailer**](https://x.com/nathenk83s/status/2136962932873613707) ·
[**Frostbound gameplay**](https://x.com/nathenk83s/status/2136965459287343612)

`9 extracted examples` · `39 passing tests` · `6 boss powers` · `0 runtime dependencies`

</div>

> **Scope:** This is a deliberately narrow engineering portfolio extracted from the real Thimblekeep browser game. The executable excerpts and fixture tests are included so reviewers can inspect decisions, not just screenshots. It is neither the complete game source nor a runnable copy of the 3D campaign. The game and original assets remain proprietary.

## The game

Thimblekeep is a real-time, third-person 3D action adventure built with GPT-6.3 Astra in ChatGPT Work. The player commands a Royal Guard, fights garrisons and distinctive bosses, earns six elemental powers and travels between kingdoms. The world, animation rigs, combat feedback, companion formation, checkpoints and controller input interact in one continuously playable browser experience.

The creative objective was not merely a beautiful scene: **make the knight's sword combat responsive, encounters readable and progress meaningful.** The accompanying footage comes from actual gameplay recordings, not a prerendered concept of mechanics that do not exist.

| The Black Guard & Earthsplitter | Emberdrake's telegraph |
|:---:|:---:|
| [![Black Guard fight and Earthsplitter effect](media/black-guard.jpg)](https://x.com/nathenk83s/status/2136963349296697435) | [![Emberdrake marks the arena with a warning ring](media/emberdrake.jpg)](https://x.com/nathenk83s/status/2136962932873613707) |
| **Frostbound squad encounter** | **Rimewing riposte** |
| [![Player and allied knight fight Black Guard in Frostbound](media/frostbound.jpg)](https://x.com/nathenk83s/status/2136965459287343612) | [![A riposte strikes an ice dragon](media/rimewing.jpg)](https://x.com/nathenk83s/status/2136962932873613707) |

<sub>Frames selected from gameplay footage published on December 26, 2026. They illustrate the running game; the reproducible tests below are separate.</sub>

## What can you inspect and run?

| System | Selected implementation | Engineering question |
|---|---|---|
| Enemy intelligence | [enemy-decisions.mjs](examples/enemy-decisions.mjs) | Can a goblin read repeated attacks, flank around obstacles and act with nearby support without deciding randomly every frame? |
| Royal Guard coordination | [squad-formation.mjs](examples/squad-formation.mjs) | Can knights reserve separated, reachable positions and narrow into pairs on a bridge? |
| Boss patterns & scaling | [boss-decisions.mjs](examples/boss-decisions.mjs) | Can bosses change the next attack after a defense and scale at encounter start without reapplying multipliers or healing wounded bosses? |
| Parry, dodge & riposte | [defense-timing.mjs](examples/defense-timing.mjs) | Does the defensive window follow animation contact; does the counter reject blocked and airborne targets? |
| Six powers & mastery | [boss-powers.mjs](examples/boss-powers.mjs) | Can a small data table consistently drive cooldowns, controller bindings and mastery? |
| Geometric visual effects | [power-effects.mjs](examples/power-effects.mjs) | Can a feathered, tapered world-space ribbon generate triangles without requiring a scene, model or texture? |
| Terrain navigation | [navigation.mjs](examples/navigation.mjs) | Can bounded local A* escape a cul-de-sac, reject obstructed segments and account for elevation? |
| AI-controlled testing | [qa-pilot.mjs](examples/qa-pilot.mjs) | Can the QA agent select normal roll, parry, guard and power input instead of mutating game progress? |
| Dynamic combat audio | [combat-audio.mjs](examples/combat-audio.mjs) | Can audio react to combat mode, prevent cue spam, vary impacts and duck the score on major events? |

## Run the examples

Requires Node.js 20 or newer. No npm install, network access, API keys, game assets, or GPU are required.

```sh
npm test
npm run demo
```

Or use Node directly:

```sh
node --test tests/*.test.mjs
node demo.mjs
```

The fixture tests execute selected production-derived decision logic and the review-stage navigation fix through small adapters where production closures normally supply state. They cover collision-aware routing, squad spacing, boss scaling, animation timings, counter reachability, powers, procedural geometry, QA input selection and audio dispatch.

**Recorded test result (corrected showcase):** 39 passed, 0 failed on Node.js 24.24.0. [Validation and scope](docs/VALIDATION.md) · [Full test cases](tests/systems.test.mjs).

## Technical architecture

The architecture below summarizes the actual system boundaries. Green nodes are represented in the examples; gray nodes remain part of the private game.

```mermaid
flowchart TD
  P["Human player<br/>keyboard · controller · touch"]
  Q["Opt-in QA pilot<br/>input intents only"]:::shared
  S["Read-only QA snapshot"]
  I["Input and movement intent"]
  C["Combat state<br/>animation contact &amp; recovery"]
  D["Defense timing<br/>parry · roll · riposte"]:::shared
  AI["Enemy decisions &amp; boss patterns"]:::shared
  A["Royal Guard formation &amp; reservation"]:::shared
  N["Swept movement · local detours<br/>height-aware contact"]:::shared
  R["Powers &amp; mastery"]:::shared
  F["Visual effects · geometric ribbon"]:::shared
  W["Dynamic combat audio"]:::shared
  X["Private campaign, save, renderer &amp; assets"]
  P --> I
  S --> Q --> I
  I --> C
  D --> C
  AI --> C
  A --> C
  A --> N
  AI --> N
  C --> N
  C --> R
  C --> F
  C --> W
  C --> X
  X --> S
  classDef shared fill:#d3efdd,stroke:#2a7458,color:#162d24;
```

A key design principle: **a target and a visible animation are not proof of contact.** Both ground distance and the segment between combatants must be valid. A timed defense opens a finite counter window; the follow-up still checks whether the target can be reached.

```mermaid
stateDiagram-v2
  [*] --> Intent
  Intent --> ContactCheck: authored animation marker
  ContactCheck --> Rejected: out of reach or obstructed
  ContactCheck --> DefenseWindow: valid incoming contact
  DefenseWindow --> CounterOpportunity: timed parry or precision roll
  DefenseWindow --> ShortCounter: normal block
  DefenseWindow --> Recovery: missed timing
  CounterOpportunity --> ContactCheck: follow-up attack
  ShortCounter --> ContactCheck: quick follow-up
  CounterOpportunity --> Recovery: window expires
  ShortCounter --> Recovery: window expires
  Rejected --> Recovery
  Recovery --> Intent
```

For the complete explanation of the design trade-offs and what remains private, see [ENGINEERING.md](docs/ENGINEERING.md).

## Six earned boss powers

On Xbox, press **D-pad Down** to open the Powers selection, then press the marked controller button. The assignments below are the selections, not standalone combat shortcuts.

| Power | Xbox selection after D-pad Down | Gameplay role |
|---|---:|---|
| Flameblade | X | Ignites sword strikes for a limited duration |
| Frost Nova | Y | Freezes nearby foes; a heavy strike can shatter the ice |
| Skyfall | A | Leaping attack that closes distance and evades a hit |
| Earthsplitter | RT | Ground impact that breaks guards and scatters groups |
| Shield Rush | LB | Rush through guards and create a counter opportunity |
| Shadowstep | RB | Rapid gap-closing series of cuts |

The included data is a projection of the six real power definitions. It omits original rune artwork, quest geography and campaign unlock/save logic.

## How Astra was used

The development approach was iterative human direction, AI-assisted implementation and gameplay feedback, rather than a single prompt or a one-shot generated scene:

1. Define the target experience: a responsive little knight, an intelligent squad and meaningful progression.
2. Ask Astra to integrate real character animations, enemies, world and combat systems incrementally.
3. Play the build and identify concrete failures: shields that stalled combat, squad separation, terrain/bridge obstruction and cameras obscured by allies.
4. Implement and test targeted changes; isolate an AI-controlled test run from the normal player save.
5. Review actual gameplay clips, repeat and preserve working mechanics.

[Authentic development prompt excerpts](docs/PROMPTS.md) · [Source provenance and adaptation notes](docs/PROVENANCE.md) · [Showcase scope](docs/SCOPE.md).

![The hero approaches the fortress in an actual Thimblekeep gameplay recording](media/skyreach.jpg)

## Review & intellectual property

This repository is a deliberately limited technical showcase. It contains selected JavaScript logic, fixture tests, documentation, and five gameplay stills. No GLB files, proprietary models, original sound banks, textures, full world files, bundled engine, full game source, deployment configuration, credentials, or private conversation exports are included. There is no open-source license. Copyright and all rights in Thimblekeep are reserved; no license to copy, redistribute or use this code is granted by this showcase.

The full game remains separate at the existing public play URL. The selected source snippets are provided as engineering evidence and do not include the production game, build or assets.
