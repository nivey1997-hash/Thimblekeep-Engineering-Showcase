# Authentic development prompts

The following short excerpts are the same three selected texts already published on the [Astra Games submission](https://astra-games.ycombinator.com/g/thimblekeep-1xe). They are provided verbatim for context, not as a complete transcript, reconstruction prompt, or claim that every proposed feature shipped. No additional private conversation is included.

### Combat design
> Upgrade the combat system to make fights feel weighty, readable, responsive, and rewarding. Keep the existing core loop (third-person knight + Royal Guard squad vs. goblin garrisons, parries, ripostes, perfect dodges, ground telegraphs, outpost captures), but overhaul the combat feel, clarity, enemy behavior, and UI polish across the areas below.

### Squad behavior and encounters
> bro my knights  should follow me not just run into battle always because there more them then us and donet make them all spawn just at the map we should see goblins on the road aspechually near getting close to enemy camps

### End-to-end QA direction
> restart the game all the way over. I want you to play it all the way through and beat the whole game

The development pattern was: human reviews the playable build → gives concrete corrective direction → Astra implements changes in the existing game → human or isolated QA pilot tests → defects become the next focused iteration. See the selected code and tests for implemented excerpts, not merely intended design.
