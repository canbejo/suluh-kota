// SULUH KOTA — Relight the Coast. All tuning numbers and the named world
// data live here so iteration never hunts magic numbers through the code.

export const STEP = 1 / 60;
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const DAWN_SECONDS = 480; // eight minutes of night to relight the coast
export const BEST_KEY = 'suluh-kota-best-v1';

export const PLAYER = {
  walkSpeed: 215,
  sprintSpeed: 320,
  fogSpeedFactor: 0.45, // unlit districts are wrapped in slow sea fog
  radius: 14,
};

export const SCOOTER = {
  maxSpeed: 520,
  accel: 620,
  brake: 900,
  turnRate: 3.4,
  radius: 20,
};

// Six districts tile the coast. A district is dark and foggy until BOTH of
// its beacons (suluh) are lit; then it glows warm and the fog lifts.
export const DISTRICTS = [
  { id: 'harbor', name: 'Pelabuhan', x: 0, y: 980, w: 800, h: 620, hue: '#ffb454' },
  { id: 'market', name: 'Pasar Malam', x: 800, y: 980, w: 800, h: 620, hue: '#ff7a59' },
  { id: 'oldtown', name: 'Kota Lama', x: 1600, y: 980, w: 800, h: 620, hue: '#ffd166' },
  { id: 'gardens', name: 'Taman Kaca', x: 0, y: 0, w: 800, h: 700, hue: '#7be0a3' },
  { id: 'station', name: 'Stasiun', x: 800, y: 0, w: 800, h: 700, hue: '#6ec6ff' },
  { id: 'hill', name: 'Bukit Bintang', x: 1600, y: 0, w: 800, h: 700, hue: '#c39bff' },
];

// Twelve beacons, two per district. Lighting one paints its light pool,
// raises the city-glow meter and draws the golden route to the next.
export const BEACONS = [
  { id: 'b1', district: 'harbor', name: 'Suluh Dermaga', x: 240, y: 1330 },
  { id: 'b2', district: 'harbor', name: 'Suluh Mercusuar', x: 620, y: 1180 },
  { id: 'b3', district: 'market', name: 'Suluh Gerbang Pasar', x: 980, y: 1400 },
  { id: 'b4', district: 'market', name: 'Suluh Bianglala', x: 1420, y: 1200 },
  { id: 'b5', district: 'oldtown', name: 'Suluh Menara Jam', x: 1830, y: 1350 },
  { id: 'b6', district: 'oldtown', name: 'Suluh Alun-Alun', x: 2220, y: 1150 },
  { id: 'b7', district: 'gardens', name: 'Suluh Kubah Kaca', x: 330, y: 330 },
  { id: 'b8', district: 'gardens', name: 'Suluh Danau', x: 640, y: 560 },
  { id: 'b9', district: 'station', name: 'Suluh Peron', x: 1050, y: 300 },
  { id: 'b10', district: 'station', name: 'Suluh Jembatan Rel', x: 1460, y: 560 },
  { id: 'b11', district: 'hill', name: 'Suluh Observatorium', x: 1900, y: 260 },
  { id: 'b12', district: 'hill', name: 'Suluh Kincir Angin', x: 2240, y: 540 },
];

// Ten named landmarks, drawn as little extruded icons on the map and world.
export const LANDMARKS = [
  { kind: 'lighthouse', name: 'Mercusuar Tua', x: 660, y: 1090 },
  { kind: 'ferris', name: 'Bianglala Pasar', x: 1470, y: 1110 },
  { kind: 'clock', name: 'Menara Jam', x: 1880, y: 1260 },
  { kind: 'crane', name: 'Derek Pelabuhan', x: 180, y: 1210 },
  { kind: 'arch', name: 'Gerbang Pasar Malam', x: 930, y: 1310 },
  { kind: 'dome', name: 'Kubah Kaca', x: 280, y: 250 },
  { kind: 'station', name: 'Stasiun Pesisir', x: 1000, y: 210 },
  { kind: 'windmill', name: 'Kincir Bukit', x: 2290, y: 470 },
  { kind: 'observatory', name: 'Observatorium', x: 1960, y: 190 },
  { kind: 'bridge', name: 'Jembatan Emas', x: 1200, y: 840 },
];

// Roads: horizontal avenues and vertical streets the scooters follow and
// the player crosses the city on. The river band sits between y 700-980.
export const ROADS_X = [400, 800, 1200, 1600, 2000];
export const ROADS_Y = [350, 840, 1250];
export const RIVER = { y0: 700, y1: 980 };
export const BRIDGES_X = [400, 1200, 2000];

export const FIREFLY_COUNT = 30;
export const CITIZEN_COUNT = 14;
export const TRAFFIC_COUNT = 8;

export const CITIZEN_NAMES = [
  'Joko', 'Sari', 'Budi', 'Rina', 'Agus', 'Dewi', 'Bambang',
  'Tuti', 'Eko', 'Wulan', 'Rudi', 'Maya', 'Dedi', 'Laras',
];

export const CITIZEN_LINES = [
  'Kabutnya tebal sekali malam ini.',
  'Suluh di distrik kami sudah mati tiga hari.',
  'Kalau kotanya terang, pasar buka lagi!',
  'Naik skuter lewat jembatan lebih cepat.',
  'Kunang-kunang berkumpul dekat lampu.',
  'Fajar datang, suluh harus menyala.',
];
