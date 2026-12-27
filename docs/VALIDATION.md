# Validation

## Reproduction

```sh
node --test tests/*.test.mjs
node demo.mjs
```

- Environment used: Node.js 24.24.0, macOS arm64.
- All nine example modules passed Node syntax checks.
- Fixture suite: **39 tests passed; 0 failed; 0 skipped**.
- Demo ran to completion without installing dependencies or making any network calls.
- One initial assertion treated JavaScript's numeric `-0` as different from `0` on an input direction. The test was corrected to compare magnitudes. Production-derived code was not changed to satisfy the test.

| Area | Reproduced fixture evidence |
|---|---|
| Enemy | stable temperament, conditional feint, legal cached flanking, no valid station case, single beat per swing, supported brace |
| Guard | six walkable separated slots, paired columns, bound on enlistment, rejected unavailable placement |
| Boss | next-choice response, range/phase decision, pressure ceiling, no repeat health scaling |
| Defense | marker tolerance, heavy roll cue, single-use evade, blocked/airborne counter rejection, shorter normal block window |
| Powers / geometry | six unique IDs and assignments, mastery thresholds, cooldown reduction; four triangles per ribbon segment, finite vertices |
| Terrain | swept collision rejection, local route around obstacle, no invented route when blocked, retained corner, height and ridge occlusion, valid attack station |
| QA | reachable power selection, input snapshots preserved, heavy roll, light parry or guard |
| Audio | cue variation, pan, duck, unknown/inaudible cue rejection, score-mode hold |

The review-stage test reproduced the original straight route through a thin fence at x=0.20–0.25: grid endpoints and the midpoint were clear. Revised edges use denser segment sampling plus an optional analytical continuous sweep. Five added regressions cover the thin fence, a 0.001-unit barrier, the final goal connection, near-corner pruning, and clearance-boundary contact. The correction is to the portfolio example only.

These fixtures use synthetic state, collision predicates and mock event sinks, not original levels, models, physics, audio or the full save. The suite is new portfolio scaffolding; only the identified excerpts derive from the running game. No test claims a full campaign run or a measured improvement over an earlier release.

## Gameplay evidence

The README stills are extracted from the owner's published gameplay trailers. They have been resized and stripped of metadata; no footage has been fabricated. The trailer links resolve to the actual public X posts. See [media/README.md](../media/README.md) for the frame origins.

## Not tested by this package

Full game load or completion, GPU performance, network performance, physical Xbox/touch hardware, granular animation fidelity, balance across all difficulty settings, third-party asset license compatibility, and any live deployment. The source game, live site and saves are untouched.
