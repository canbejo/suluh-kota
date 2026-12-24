// World state and simulation. Entities are plain data in arrays; systems
// (walk, ride, light, collect, wander, traffic) are functions over them.
// Render reads this state and never mutates it. Input arrives as commands.

import {
  BEACONS, BRIDGES_X, CITIZEN_COUNT, CITIZEN_LINES, CITIZEN_NAMES,
  DAWN_SECONDS, DISTRICTS, FIREFLY_COUNT, LANDMARKS, PLAYER, RIVER,
  ROADS_X, ROADS_Y, SCOOTER, TRAFFIC_COUNT, WORLD_H, WORLD_W,
} from './config.js';
import { pick, range } from './random.js';

export const EVENT_LIT = 'lit';
export const EVENT_DISTRICT = 'district';
export const EVENT_FIREFLY = 'firefly';
export const EVENT_MOUNT = 'mount';
export const EVENT_TALK = 'talk';
export const EVENT_WIN = 'win';
export const EVENT_DAWN = 'dawn';

const ROOFS = ['#274b5c', '#2e5a68', '#3a4a6b', '#5c3a4a', '#6b4a2e', '#2e6b5a'];

function nearRoad(x, y, pad) {
  for (const rx of ROADS_X) if (Math.abs(x - rx) < pad) return true;
  for (const ry of ROADS_Y) if (Math.abs(y - ry) < pad) return true;
  return false;
}

function buildCity(rand) {
  const buildings = [];
  const trees = [];
  const stalls = [];
  for (let i = 0; i < 260; i++) {
    const x = range(rand, 40, WORLD_W - 120);
    const y = range(rand, 40, WORLD_H - 110);
    if (y > RIVER.y0 - 30 && y < RIVER.y1 + 10) continue; // river band
    if (nearRoad(x + 35, y + 30, 78)) continue;
    if (BEACONS.some((b) => Math.hypot(b.x - x, b.y - y) < 120)) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 110)) continue;
    buildings.push({
      x, y, w: range(rand, 52, 96), h: range(rand, 44, 78),
      roof: pick(rand, ROOFS), tall: range(rand, 10, 34),
      windows: Math.floor(range(rand, 3, 9)), seed: rand(),
    });
  }
  for (let i = 0; i < 190; i++) {
    const x = range(rand, 30, WORLD_W - 30);
    const y = range(rand, 30, WORLD_H - 30);
    if (y > RIVER.y0 && y < RIVER.y1) continue;
    if (nearRoad(x, y, 46)) continue;
    trees.push({ x, y, r: range(rand, 13, 26), seed: rand() });
  }
  // Night-market stalls cluster in Pasar Malam around the ferris wheel.
  for (let i = 0; i < 26; i++) {
    stalls.push({
      x: 900 + (i % 7) * 92 + range(rand, -14, 14),
      y: 1330 + Math.floor(i / 7) * 64 + range(rand, -10, 10),
      hue: pick(rand, ['#ff7a59', '#ffd166', '#7be0a3', '#6ec6ff', '#ff9ecb']),
      seed: rand(),
    });
  }
  const boats = [];
  for (let i = 0; i < 9; i++) {
    boats.push({ x: range(rand, 90, WORLD_W - 90), y: range(rand, RIVER.y0 + 45, RIVER.y1 - 45), dir: rand() < 0.5 ? 1 : -1, speed: range(rand, 14, 30), seed: rand() });
  }
  return { buildings, trees, stalls, boats };
}

export function districtAt(x, y) {
  for (const d of DISTRICTS) {
    if (x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h) return d;
  }
  return null;
}

export function createWorld(rand) {
  const city = buildCity(rand);
  const state = {
    phase: 'title', // title | play | paused | end
    time: 0,
    tick: 0,
    dawnLeft: DAWN_SECONDS,
    won: false,
    player: {
      x: 1200, y: 1250, vx: 0, vy: 0, angle: -Math.PI / 2,
      riding: false, walkPhase: 0, moving: false,
    },
    scooter: { x: 1265, y: 1250, angle: 0, speed: 0, parked: true },
    beacons: BEACONS.map((b) => ({ ...b, lit: false, litAt: 0 })),
    litCount: 0,
    glow: 0, // city-glow percent, the causal meter
    fireflies: [],
    firefliesCaught: 0,
    citizens: [],
    traffic: [],
    particles: [],
    popups: [],
    talk: null, // {name, line, until}
    message: '',
    messageUntil: 0,
    events: [],
    city,
    route: [], // golden route points to the nearest unlit beacon
    targetBeacon: null,
  };
  for (let i = 0; i < FIREFLY_COUNT; i++) {
    state.fireflies.push({
      x: range(rand, 60, WORLD_W - 60), y: range(rand, 60, WORLD_H - 60),
      phase: rand() * Math.PI * 2, caught: false,
    });
  }
  for (let i = 0; i < CITIZEN_COUNT; i++) {
    const d = DISTRICTS[i % DISTRICTS.length];
    state.citizens.push({
      name: CITIZEN_NAMES[i], line: CITIZEN_LINES[i % CITIZEN_LINES.length],
      x: d.x + range(rand, 90, d.w - 90), y: d.y + range(rand, 90, d.h - 90),
      angle: rand() * Math.PI * 2, speed: range(rand, 26, 44),
      hue: pick(rand, ['#ffd166', '#7be0a3', '#6ec6ff', '#ff9ecb', '#ffb454']),
      walkPhase: rand() * 6, district: d.id,
    });
  }
  for (let i = 0; i < TRAFFIC_COUNT; i++) {
    const horizontal = i % 2 === 0;
    state.traffic.push({
      horizontal,
      lane: horizontal ? pick(rand, ROADS_Y) : pick(rand, ROADS_X),
      pos: range(rand, 80, horizontal ? WORLD_W - 80 : WORLD_H - 80),
      dir: rand() < 0.5 ? 1 : -1,
      speed: range(rand, 120, 190),
      hue: pick(rand, ['#ff7a59', '#ffd166', '#6ec6ff', '#7be0a3', '#e8e8f0']),
    });
  }
  updateRoute(state);
  return { state, rand };
}

export function districtLit(state, districtId) {
  return state.beacons.filter((b) => b.district === districtId).every((b) => b.lit);
}

export function litDistricts(state) {
  return DISTRICTS.filter((d) => districtLit(state, d.id)).length;
}

// The golden route: an L-shaped road route from the player to the nearest
// unlit beacon, recomputed whenever a beacon lights. This is the visible
// "next decision" the causal mechanic hands the player.
export function updateRoute(state) {
  const p = state.player;
  let best = null;
  let bestDist = Infinity;
  for (const b of state.beacons) {
    if (b.lit) continue;
    const dist = Math.hypot(b.x - p.x, b.y - p.y);
    if (dist < bestDist) { bestDist = dist; best = b; }
  }
  state.targetBeacon = best;
  if (!best) { state.route = []; return; }
  const roadX = ROADS_X.reduce((a, rx) => (Math.abs(rx - best.x) < Math.abs(a - best.x) ? rx : a), ROADS_X[0]);
  state.route = [
    { x: p.x, y: p.y },
    { x: roadX, y: p.y },
    { x: roadX, y: best.y },
    { x: best.x, y: best.y },
  ];
}

function blocked(state, x, y, radius) {
  if (x < radius + 8 || x > WORLD_W - radius - 8 || y < radius + 8 || y > WORLD_H - radius - 8) return true;
  // River: only the three bridges cross it.
  if (y > RIVER.y0 + 6 && y < RIVER.y1 - 6) {
    const onBridge = BRIDGES_X.some((bx) => Math.abs(x - bx) < 52);
    if (!onBridge) return true;
  }
  for (const b of state.city.buildings) {
    if (x > b.x - radius && x < b.x + b.w + radius && y > b.y - radius && y < b.y + b.h + radius) return true;
  }
  return false;
}

function burst(state, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + state.tick * 0.01;
    state.particles.push({
      x, y, vx: Math.cos(a) * (60 + (i % 5) * 22), vy: Math.sin(a) * (60 + (i % 5) * 22) - 30,
      life: 0.9, color,
    });
  }
}

function popup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color, life: 2.2 });
}

export function nearestBeacon(state, maxDist) {
  const p = state.player;
  let best = null;
  let bestDist = maxDist;
  for (const b of state.beacons) {
    if (b.lit) continue;
    const dist = Math.hypot(b.x - p.x, b.y - p.y);
    if (dist < bestDist) { bestDist = dist; best = b; }
  }
  return best;
}

export function lightBeacon(state, beacon) {
  beacon.lit = true;
  beacon.litAt = state.time;
  state.litCount += 1;
  state.glow = Math.round((state.litCount / state.beacons.length) * 100);
  burst(state, beacon.x, beacon.y - 30, '#ffd166', 42);
  popup(state, beacon.x, beacon.y - 86, `${beacon.name} MENYALA`, '#ffd166');
  state.events.push({ type: EVENT_LIT, beacon });
  const district = DISTRICTS.find((d) => d.id === beacon.district);
  if (districtLit(state, beacon.district)) {
    state.message = `Distrik ${district.name} terang! Kabut terangkat.`;
    state.messageUntil = state.time + 4;
    popup(state, district.x + district.w / 2, district.y + 120, `${district.name.toUpperCase()} TERANG`, district.hue);
    state.events.push({ type: EVENT_DISTRICT, district });
  } else {
    state.message = `${beacon.name} menyala — ikuti rute emas ke suluh berikutnya.`;
    state.messageUntil = state.time + 3.5;
  }
  updateRoute(state);
  if (state.litCount === state.beacons.length) {
    state.won = true;
    state.phase = 'end';
    state.events.push({ type: EVENT_WIN });
  }
}

// command: {moveX, moveY, sprint, interact, bell}
export function stepWorld(world, command, dt) {
  const state = world.state;
  state.events.length = 0;
  if (state.phase !== 'play') return;
  state.time += dt;
  state.tick += 1;
  state.dawnLeft -= dt;
  if (state.dawnLeft <= 0) {
    state.dawnLeft = 0;
    state.phase = 'end';
    state.events.push({ type: EVENT_DAWN });
    return;
  }

  const p = state.player;
  const here = districtAt(p.x, p.y);
  const inFog = here && !districtLit(state, here.id);

  if (p.riding) {
    const s = state.scooter;
    const throttle = -command.moveY; // W accelerates along facing
    if (throttle > 0) s.speed = Math.min(SCOOTER.maxSpeed, s.speed + SCOOTER.accel * dt);
    else if (throttle < 0) s.speed = Math.max(-140, s.speed - SCOOTER.brake * dt);
    else s.speed *= Math.pow(0.35, dt);
    s.angle += command.moveX * SCOOTER.turnRate * dt * (s.speed < 0 ? -1 : 1) * Math.min(1, Math.abs(s.speed) / 160 + 0.25);
    const nx = s.x + Math.cos(s.angle) * s.speed * dt;
    const ny = s.y + Math.sin(s.angle) * s.speed * dt;
    if (!blocked(state, nx, ny, SCOOTER.radius)) { s.x = nx; s.y = ny; }
    else s.speed *= 0.3;
    p.x = s.x; p.y = s.y; p.angle = s.angle; p.moving = Math.abs(s.speed) > 8;
    if (command.interact) {
      p.riding = false;
      s.parked = true;
      s.speed = 0;
      p.x = s.x + Math.cos(s.angle + Math.PI / 2) * 34;
      p.y = s.y + Math.sin(s.angle + Math.PI / 2) * 34;
      state.events.push({ type: EVENT_MOUNT, riding: false });
    }
  } else {
    const len = Math.hypot(command.moveX, command.moveY);
    p.moving = len > 0.01;
    if (p.moving) {
      const base = command.sprint ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
      const speed = base * (inFog ? PLAYER.fogSpeedFactor : 1);
      const vx = (command.moveX / len) * speed;
      const vy = (command.moveY / len) * speed;
      p.angle = Math.atan2(vy, vx);
      p.walkPhase += dt * (command.sprint ? 13 : 9);
      if (!blocked(state, p.x + vx * dt, p.y, PLAYER.radius)) p.x += vx * dt;
      if (!blocked(state, p.x, p.y + vy * dt, PLAYER.radius)) p.y += vy * dt;
    }
    if (command.interact) {
      const beacon = nearestBeacon(state, 78);
      const s = state.scooter;
      if (beacon) {
        lightBeacon(state, beacon);
      } else if (Math.hypot(s.x - p.x, s.y - p.y) < 62) {
        p.riding = true;
        s.parked = false;
        state.events.push({ type: EVENT_MOUNT, riding: true });
      } else {
        const citizen = state.citizens.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < 58);
        if (citizen) {
          state.talk = { name: citizen.name, line: citizen.line, until: state.time + 3.6 };
          state.events.push({ type: EVENT_TALK, citizen });
        }
      }
    }
  }

  // Fireflies drift toward lit beacons; catching one is pure score.
  for (const f of state.fireflies) {
    if (f.caught) continue;
    f.phase += dt * 2.2;
    f.x += Math.cos(f.phase) * 14 * dt;
    f.y += Math.sin(f.phase * 1.3) * 11 * dt;
    if (Math.hypot(f.x - p.x, f.y - p.y) < 30) {
      f.caught = true;
      state.firefliesCaught += 1;
      popup(state, f.x, f.y - 24, '+1 kunang-kunang', '#b8ff9e');
      burst(state, f.x, f.y, '#b8ff9e', 10);
      state.events.push({ type: EVENT_FIREFLY });
    }
  }

  for (const c of state.citizens) {
    c.walkPhase += dt * 7;
    c.x += Math.cos(c.angle) * c.speed * dt;
    c.y += Math.sin(c.angle) * c.speed * dt;
    const d = DISTRICTS.find((q) => q.id === c.district);
    if (c.x < d.x + 40 || c.x > d.x + d.w - 40 || c.y < d.y + 40 || c.y > d.y + d.h - 40 || blocked(state, c.x, c.y, 10)) {
      c.angle += Math.PI * (0.7 + ((state.tick + c.name.length) % 5) * 0.12);
      c.x = Math.min(Math.max(c.x, d.x + 44), d.x + d.w - 44);
      c.y = Math.min(Math.max(c.y, d.y + 44), d.y + d.h - 44);
    }
  }

  for (const t of state.traffic) {
    t.pos += t.dir * t.speed * dt;
    const limit = t.horizontal ? WORLD_W : WORLD_H;
    if (t.pos < 40 || t.pos > limit - 40) {
      t.dir *= -1;
      t.pos = Math.min(Math.max(t.pos, 44), limit - 44);
    }
  }

  for (const boat of state.city.boats) {
    boat.x += boat.dir * boat.speed * dt;
    if (boat.x < 70 || boat.x > WORLD_W - 70) boat.dir *= -1;
  }

  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 130 * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((q) => q.life > 0);
  for (const pop of state.popups) { pop.y -= 26 * dt; pop.life -= dt; }
  state.popups = state.popups.filter((q) => q.life > 0);

  // Keep the golden route anchored to the moving player.
  if (state.targetBeacon && state.route.length) {
    state.route[0] = { x: p.x, y: p.y };
  }
}

export function scoreOf(state) {
  const timeBonus = state.won ? Math.round(state.dawnLeft) * 2 : 0;
  return state.litCount * 250 + litDistricts(state) * 400
    + state.firefliesCaught * 40 + timeBonus;
}
