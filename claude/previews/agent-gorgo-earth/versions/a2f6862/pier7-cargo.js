// Static I1 visual manifest. This is simulated cargo, never an AIS cargo report.
import {CARGO_SLOTS, SHIP_SPACE} from './data/pier7-ship-space.js';
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function fleetOf(identity, explicit) {
  if (explicit != null) {
    if (!['PANDA', 'KYOWA', 'GENERIC'].includes(explicit)) throw Error('Unknown cargo fleet: ' + explicit);
    return explicit;
  }
  const name = String(identity.name || '').toUpperCase();
  return /PANDA/.test(name) ? 'PANDA' : /KYOWA/.test(name) ? 'KYOWA' : 'GENERIC';
}
export function createCargoManifest(identity, {seed = 1, load = 'half', fleet} = {}) {
  fleet = fleetOf(identity, fleet ?? identity.fleet);
  const random = seededRandom(seed), columns = new Map();
  for (const slot of CARGO_SLOTS) {
    if (fleet === 'KYOWA' && slot.zone === 'H07') continue;
    const key = slot.zone + '-R' + slot.row;
    if (!columns.has(key)) columns.set(key, {slots: [], split: fleet === 'KYOWA' && random() < .3, height: 0});
    columns.get(key).slots.push(slot);
  }
  const cols = [...columns.values()], capacity = cols.reduce((n, c) => n + c.slots.length * (c.split ? 2 : 1), 0);
  const target = load === 'empty' ? 0 : load === 'full' ? Math.min(fleet === 'KYOWA' ? 350 : capacity, capacity) : 200 + Math.floor(random() * (Math.min(capacity, 270) - 199));
  const cargo = [];
  // Grow columns bottom-up, including both halves of a split cell atomically.
  while (cargo.length < target) {
    const available = cols.filter(c => c.height < c.slots.length && cargo.length + (c.split ? 2 : 1) <= target);
    if (!available.length) break;
    const col = available[Math.floor(random() * available.length)], slot = col.slots[col.height++];
    const brand = fleet === 'PANDA' ? 'PANDA EXPRESS LINE' : fleet === 'KYOWA' ? (random() < .5 ? 'KYOWA' : 'MATSON') : 'GORGO';
    const colors = brand === 'PANDA EXPRESS LINE' ? ['#245b9a', '#306fb1', '#19487f'] : brand === 'MATSON' ? ['#345d91', '#637a92'] : brand === 'KYOWA' ? ['#96503b', '#b76143'] : ['#2c68ab', '#4b8657', '#b94a2c'];
    const color = colors[Math.floor(random() * colors.length)];
    for (let half = 0; half < (col.split ? 2 : 1); half++) cargo.push({
      id: `${identity.mmsi || identity.name}:${slot.id}${col.split ? '-' + half : ''}`, slotId: slot.id, zone: slot.zone,
      supportedBy: slot.supportedBy ? `${identity.mmsi || identity.name}:${slot.supportedBy}${col.split ? '-' + half : ''}` : null,
      centre: [slot.centre[0], slot.centre[1], col.split ? slot.half20ftCentresZ[half] : slot.centre[2]],
      size: [2.438, 2.591, col.split ? 6.058 : 12.192], lengthFt: col.split ? 20 : 40, brand, color,
    });
  }
  const bulk = fleet === 'KYOWA' && load !== 'empty' ? SHIP_SPACE.bulkAabbs.map((b, i) => ({...b,
    id: `${identity.mmsi || identity.name}:${b.id}`, type: i % 2 ? 'cratedGeneralCargo' : 'bundledSteel'})) : [];
  return {fleet, seed, source: 'simulated-static-I1', capacity, cargo, bulk};
}
