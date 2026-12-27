# Provenance and extraction boundaries

Selected from the local Thimblekeep Combat source snapshot dated December 26, 2026. The normal game and QA-controller source trees were read only. This package starts a new Git history, not a fork or export of the original game repository. Each digest is the first 16 hexadecimal characters of SHA-256 of the selected source lines before wrapping or projection; it is not a deployment identifier. Line numbers refer to that snapshot.

| Example | Source tree / module | Lines | Excerpt digest | Adaptation |
|---|---|---:|---|---|
| `enemy-decisions.mjs` | normal / `goblin-tactics.js` | 1–14 | `389489c0cb55432c` | Unchanged logic; selected excerpt. |
| `enemy-decisions.mjs` | normal / `goblin-tactics.js` | 37–44 | `c0cee687f7020cc1` | Unchanged logic; selected excerpt. |
| `enemy-decisions.mjs` | normal / `goblin-tactics.js` | 98–121 | `b7a40d6cffafc8ca` | Unchanged logic; selected excerpt. |
| `enemy-decisions.mjs` | normal / `goblin-tactics.js` | 123–152 | `d460d706c2203fec` | Unchanged logic; selected excerpt. |
| `squad-formation.mjs` | normal / `army.js` | 6–13 | `9aad7b0ac632a3e4` | Nested production functions wrapped in a fixture factory; no renderer or knight assets. |
| `squad-formation.mjs` | normal / `army.js` | 41–56 | `441a82072a17690b` | Nested production functions wrapped in a fixture factory; no renderer or knight assets. |
| `squad-formation.mjs` | normal / `army.js` | 63–76 | `ba3cb67ab1e009fb` | Nested production functions wrapped in a fixture factory; no renderer or knight assets. |
| `boss-decisions.mjs` | normal / `boss-signatures.js` | 79–106 | `920d21976b2cb86c` | Decision functions are unchanged except removing the nested export keyword inside the adapter. |
| `boss-decisions.mjs` | normal / `champions.js` | 194–201 | `0b04ebb6f0b28760` | Decision functions are unchanged except removing the nested export keyword inside the adapter. |
| `boss-decisions.mjs` | normal / `champions.js` | 202–209 | `26268f762630779f` | Decision functions are unchanged except removing the nested export keyword inside the adapter. |
| `defense-timing.mjs` | normal / `main.js` | 3103–3103 | `e27c7b9ca688b9a7` | Live closure dependencies injected. Vector3 replaced by a coordinate-only adapter; no contact or save mutation except roll-perfect marker. |
| `defense-timing.mjs` | normal / `main.js` | 3489–3495 | `e5b2efc8ee3f7c72` | Live closure dependencies injected. Vector3 replaced by a coordinate-only adapter; no contact or save mutation except roll-perfect marker. |
| `defense-timing.mjs` | normal / `main.js` | 3486–3488 | `e9a647a2b24f6362` | Live closure dependencies injected. Vector3 replaced by a coordinate-only adapter; no contact or save mutation except roll-perfect marker. |
| `defense-timing.mjs` | normal / `main.js` | 1139–1144 | `678d137371d5a8e2` | Live closure dependencies injected. Vector3 replaced by a coordinate-only adapter; no contact or save mutation except roll-perfect marker. |
| `defense-timing.mjs` | normal / `main.js` | 3136–3144 | `29fc9c01d883b80e` | Live closure dependencies injected. Vector3 replaced by a coordinate-only adapter; no contact or save mutation except roll-perfect marker. |
| `boss-powers.mjs` | normal / `relics.js` | 12–13 | `1b9af7b27034ceb3` | Only cooldown, mastery and whitelisted public-facing data. Complete unlock/save logic intentionally omitted. |
| `boss-powers.mjs` | normal / `relics.js` | 15–15 | `c6b2e7cfd42de766` | Only cooldown, mastery and whitelisted public-facing data. Complete unlock/save logic intentionally omitted. |
| `boss-powers.mjs` | normal / `relics.js` | 27–28 | `745a4f33e683203e` | Only cooldown, mastery and whitelisted public-facing data. Complete unlock/save logic intentionally omitted. |
| `boss-powers.mjs` | normal / `relics.js` | 4–11 | `007d31da67356c24` | Data projection: omit SVG paths, places and campaign logic. |
| `power-effects.mjs` | normal / `relic-mesh.js` | 45–45 | `22b4a9748463233c` | Actual ribbon tessellation; an injected triangle sink stands in for the GPU buffer. |
| `power-effects.mjs` | normal / `relic-mesh.js` | 49–65 | `7f2be38a28130d91` | Actual ribbon tessellation; an injected triangle sink stands in for the GPU buffer. |
| `navigation.mjs` | normal / `ground-navigation.js` | 1–54 | `acd0358f49e8aee1` | Production-derived search, revised for full edge checks, tighter sampling, optional continuous sweep, safe corner pruning and duplicate goal suppression. |
| `navigation.mjs` | normal / `terrain-contact.js` | 39–59 | `6103d591e0f76b70` | Unchanged logic; selected excerpt. |
| `navigation.mjs` | normal / `terrain-contact.js` | 64–73 | `73393558077e9b10` | Unchanged logic; selected excerpt. |
| `qa-pilot.mjs` | ai / `pilot-powers.js` | 1–26 | `b60708621666dc20` | Original QA power selection and threat decision branch; does not run the full campaign. |
| `qa-pilot.mjs` | ai / `ai-playtest.js` | 50–65 | `68ff38b5517f5a50` | Original QA power selection and threat decision branch; does not run the full campaign. |
| `combat-audio.mjs` | normal / `battle-audio.js` | 1–35 | `9c11bd0ec7b5cd99` | Real cue dispatch and score-mode hysteresis; injected bank, duck sink, and scene snapshot. No audio assets. |
| `combat-audio.mjs` | normal / `score.js` | 1–34 | `1996aad7025f6902` | Real cue dispatch and score-mode hysteresis; injected bank, duck sink, and scene snapshot. No audio assets. |

Wrappers, fixtures and tests are newly authored portfolio scaffolding. They are not represented as pre-existing production code. The tests exercise extracted functions, not the full renderer, physics loop, content or campaign. No source tree, game build, GLB asset, original SVG artwork, sound bank, level layout, deployment configuration, local save, environment variable, or full conversation transcript is included.

**Review-stage change:** The thin-obstacle fix in `navigation.mjs` adapts the extracted search logic. The analytic rectangle-sweep adapter is newly authored showcase code, not an original world collision routine. The source digests above describe the pre-adaptation production ranges. No changes were applied to production or the normal game save.
