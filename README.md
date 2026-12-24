[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/canbejo/suluh-kota/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/canbejo/suluh-kota/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Built for [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000).

# SULUH KOTA — Relight the Coast

An open-world night coast in a desktop browser, no network, no libraries.
The sea fog has put out every district beacon (*suluh*). You are the
keeper with the hand lantern, and dawn is eight minutes away.

**One causal mechanic runs the whole city: light a district's two
beacons and the district glows warm, its fog lifts (you walk at full
speed again, windows light, market stalls string their lamps), the
city-glow meter rises, and a golden route draws itself to the next
beacon.** Every decision after that — foot or scooter, bridge or
shortcut, firefly detour or straight line — is yours.

## The world, counted

- **2400×1600** coast, **6 districts** (Pelabuhan, Pasar Malam, Kota
  Lama, Taman Kaca, Stasiun, Bukit Bintang), each dark and fog-slowed
  until both its beacons burn
- **12 beacons**, **10 named landmarks** (lighthouse with a sweeping
  beam, turning ferris wheel, clock tower, harbor crane, market arch,
  glass dome, coastal station, windmill, observatory, golden bridge)
- A **river with 3 bridges** and 9 sailing boats; roads with 8 traffic
  scooters; 14 citizens who tell you where the fog hurts most
- **30 fireflies** to catch, a parked **orange scooter** to ride
  (W gas, A/D steer, S brake, E mount/dismount), minimap + full map (M)
  with the golden route, procedural WebAudio (gamelan plucks, bell, pad)
- Fixed-timestep deterministic simulation, seeded city, local best score

## Play

Serve this folder statically and open `game/index.html`, or:

```sh
node serve.ts   # then open http://localhost:8080
```

WASD/arrows or hold mouse to move · Shift sprint · E light / mount /
talk · M map · Esc pause. Light all 12 beacons before dawn.

`node tests/regression.test.mjs` checks the causal loop headlessly.
`MAKEFUN_OUTPUT_DIR=out node main.ts` builds the judge dossier.
