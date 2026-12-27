# Volt Relay

[**Play Volt Relay**](https://corentis-88.github.io/volt-relay/) · Landscape phone or keyboard · Single player

[![Kestrel leaps over a city at sunset](assets/key.webp)](https://corentis-88.github.io/volt-relay/)

The city has gone dark. As Kestrel, chase ten mechanical wardens across the skyways, bring the relays back online and collect their powers.

Pick any stage. For a first run, try **Canopy Ark**, then take Briar into **Jetstream**. Fire towards a green socket to grow a bridge. If you come without the right power, use the high platforms. Both routes reach the same arena.

## Controls

| Action | Landscape touch | Keyboard |
| --- | --- | --- |
| Move | Hold a direction or slide between arrows | Left and right arrows or A and D |
| Jump | Up arrow, hold for height | Z, Space, W or up arrow |
| Fire | Tap Fire, or hold and release | X or J, hold and release to charge |
| Dash | Double chevron | C, K or left Shift |
| Change power | Tap the equipped name, then an icon | V, arrows and Enter. Q and E cycle instantly |
| Pause | Top right | Esc or P |

- Slide from Fire onto Jump to release a shot and jump with one thumb. Every volley takes a release.
- In the sky and orbital ring you get a second jump. In Abyss Dome you can swim with repeated jumps.
- Each weapon can open two shortcuts and deals double damage against its matching weakness. The weapon wheel pauses combat. Numbers 1 through 9 and 0 select unlocked powers in stage order. The backtick restores Pulse.
- The game saves in this browser on this device. Reaching a socket, the middle gauntlet or the arena entrance sets a checkpoint. Clear a stage to bank its three collectible cores. Every six banked cores grant two more health points on future runs.
- Stage Select has an Assist switch for extra health and longer recovery after hits. Toggle camera shake or audio from pause. M toggles sound.

<details>
<summary>The ten wardens and their powers</summary>

| World | Warden | Reward | Use in the next world |
| --- | --- | --- | --- |
| Canopy Ark | Briarhart | Briar | Grow a vine bridge |
| Jetstream | Slipwing | Gale | Spin the turbines |
| Magma Works | Pyrehorn | Cinder | Melt ice walls |
| Aurora Spire | Rimejaw | Frost | Freeze the current |
| Abyss Dome | Pelagos | Tide | Put out the flames |
| Storm Grid | Arcstripe | Spark | Power the rail |
| Copper Pass | Boreback | Auger | Break the crystal |
| Prism Deep | Prismoth | Prism | Form a light bridge |
| Neon Quay | Nyxfang | Phase | Disable the laser grid |
| Helio Ring | Solrex | Solar | Burn the brambles in Canopy Ark |

</details>

## New in 1.1

* Shoot the small lit repair boxes for one health point. They break once per visit, and shots carry through.
* Watch the wardens wind up. Floor chevrons mark a rush, vertical arrows mark falling hazards, and brackets show a landing. The second half of a fight lifts the music.
* Kestrel leans into each stride and recoils on a charged shot. Take the lit shortcut after the relay opens. Reduced motion keeps the tactical cues.

## Running locally

Serve the repository root with `python -m http.server 8080`, then open [localhost](http://localhost:8080). No build step or runtime libraries are required. The game uses Canvas 2D, a fixed 60 Hz simulation and Web Audio. All art, music and sounds are served with the game.

`node tests/verify.cjs` plays all ten routes at three arena widths with Pulse and the recommended power. It also checks manual fire, pickups, shortcuts, saves after death and weakness damage.

`node tests/action.cjs` checks breakable boxes, landings, warning frames and second-phase changes across the ten worlds.

Made with Corentis Studio 4.5. Original generated art and music, hand-coded pixel animation, a Bob and Blender power core, and a mix of jsfxr and synthesized sound effects.
