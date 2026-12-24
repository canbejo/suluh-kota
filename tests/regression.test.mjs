// Regression tests for the causal loop: light beacons -> district glows,
// fog lifts, golden route retargets; walk/ride/interact; dawn and win.
import assert from 'node:assert/strict';
import { createRandom } from '../game/src/random.js';
import {
  createWorld, districtLit, lightBeacon, litDistricts, scoreOf, stepWorld,
} from '../game/src/world.js';
import { BEACONS, DISTRICTS, LANDMARKS } from '../game/src/config.js';

assert.equal(BEACONS.length, 12);
assert.equal(DISTRICTS.length, 6);
assert.equal(LANDMARKS.length, 10);

const world = createWorld(createRandom(1));
const state = world.state;
state.phase = 'play';

// Deterministic city: same seed, same buildings.
const again = createWorld(createRandom(1)).state;
assert.equal(state.city.buildings.length, again.city.buildings.length);
assert.equal(state.city.buildings[0].x, again.city.buildings[0].x);

// Walking east moves the player; fog district slows the keeper.
const startX = state.player.x;
for (let i = 0; i < 60; i++) stepWorld(world, { moveX: 1, moveY: 0 }, 1 / 60);
assert.ok(state.player.x > startX, 'player walks east');

// Interact beside a beacon lights it and raises the glow meter.
state.player.x = state.beacons[0].x + 30;
state.player.y = state.beacons[0].y;
stepWorld(world, { moveX: 0, moveY: 0, interact: true }, 1 / 60);
assert.equal(state.beacons[0].lit, true);
assert.equal(state.glow, 8);
assert.equal(districtLit(state, 'harbor'), false, 'one beacon is not a district');

// Second harbor beacon: district lit, route retargets to an unlit beacon.
lightBeacon(state, state.beacons[1]);
assert.equal(districtLit(state, 'harbor'), true);
assert.equal(litDistricts(state), 1);
assert.ok(state.targetBeacon && !state.targetBeacon.lit);
assert.ok(state.route.length >= 2);

// Mount the scooter and ride: speed builds, position follows.
state.player.x = state.scooter.x + 20;
state.player.y = state.scooter.y;
stepWorld(world, { moveX: 0, moveY: 0, interact: true }, 1 / 60);
assert.equal(state.player.riding, true);
const rideX = state.scooter.x;
for (let i = 0; i < 90; i++) stepWorld(world, { moveX: 0, moveY: -1 }, 1 / 60);
assert.ok(state.scooter.speed > 200, 'scooter accelerates');
assert.ok(state.scooter.x > rideX + 100, 'scooter crosses the avenue');
stepWorld(world, { moveX: 0, moveY: 0, interact: true }, 1 / 60);
assert.equal(state.player.riding, false);

// Lighting everything wins; score counts beacons, districts, fireflies.
for (const beacon of state.beacons) if (!beacon.lit) lightBeacon(state, beacon);
assert.equal(state.won, true);
assert.equal(state.glow, 100);
assert.ok(scoreOf(state) >= 12 * 250 + 6 * 400);

// Dawn ends an unfinished night.
const night = createWorld(createRandom(2));
night.state.phase = 'play';
night.state.dawnLeft = 0.01;
stepWorld(night, { moveX: 0, moveY: 0 }, 1 / 60);
assert.equal(night.state.phase, 'end');
assert.equal(night.state.won, false);

console.log('all regression tests pass');
