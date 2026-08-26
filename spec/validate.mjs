#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
  console.error('usage: node spec/validate.mjs FILE.json [--index spec/artifacts-index.json]');
  process.exit(2);
}
let flags = { index: null, plan: null };
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--index') flags.index = args[i + 1];
  if (args[i] === '--plan') flags.plan = args[i + 1];
}

const errors = [];
const bad = (msg) => errors.push(msg);
const isPt = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`FAIL ${file}: unparseable JSON (${e.message})`);
  process.exit(1);
}

let indexById = null;
if (flags.index) {
  try {
    const idx = JSON.parse(readFileSync(flags.index, 'utf8'));
    indexById = new Map(idx.artworks.map((a) => [a.id, a]));
  } catch (e) {
    console.error(`FAIL: cannot load index ${flags.index}: ${e.message}`);
    process.exit(2);
  }
}

function validateWallRefs(entry, wallById, label, spanM = entry.widthM ?? 0) {
  const w = wallById.get(entry.wallId);
  if (!w) return bad(`${label} "${entry.id ?? entry.ref}": unknown wallId "${entry.wallId}"`);
  const len = dist(w.a, w.b);
  const halfSpan = spanM / 2;
  if (!Number.isFinite(entry.offsetM) || entry.offsetM < 0)
    bad(`${label} "${entry.id ?? entry.ref}": offsetM must be >=0`);
  else if (entry.offsetM - halfSpan < -1e-9 || entry.offsetM + halfSpan > len + 1e-9)
    bad(`${label} "${entry.id ?? entry.ref}": span ${spanM} at offset ${entry.offsetM} exceeds wall length ${len.toFixed(3)}`);
}

function validateArtwork(a) {
  if (typeof a.ref !== 'string' || !a.ref) return bad('artwork: missing ref');
  if (!(Number.isFinite(a.centerYCm) && a.centerYCm >= 80 && a.centerYCm <= 220))
    bad(`artwork "${a.ref}": centerYCm ${a.centerYCm} outside 80–220 (unit mixup?)`);
}

const isPlacements = Array.isArray(data.placements);

if (isPlacements) {
  if (!flags.plan) {
    console.error('FAIL: placements file requires --plan <floor-plan.json>');
    process.exit(2);
  }
  let plan;
  try {
    plan = JSON.parse(readFileSync(flags.plan, 'utf8'));
  } catch (e) {
    console.error(`FAIL: cannot load plan ${flags.plan}: ${e.message}`);
    process.exit(2);
  }
  data.walls = plan.walls ?? [];
  data.openings = plan.openings ?? [];
}

if (!data.walls && !Array.isArray(data.placements)) {
  bad('missing required arrays: walls (or placements with --plan)');
}

if (data.version !== undefined && data.version !== '1.0') bad(`unsupported version ${data.version}`);
if (data.units && data.units !== 'meters') bad(`units must be meters, got "${data.units}"`);

const wallById = new Map();
for (const w of data.walls ?? []) {
  if (!w.id) { bad('wall missing id'); continue; }
  if (wallById.has(w.id)) bad(`duplicate wall id "${w.id}"`);
  wallById.set(w.id, w);
  if (!isPt(w.a) || !isPt(w.b)) bad(`wall "${w.id ?? '?'}": a/b must be [x,y] points`);
  if (!(Number.isFinite(w.heightM) && w.heightM > 0)) bad(`wall "${w.id ?? '?'}": heightM must be >0`);
  if (!(Number.isFinite(w.thicknessM) && w.thicknessM > 0)) bad(`wall "${w.id ?? '?'}": thicknessM must be >0`);
}

const Kinds = new Set(['doorway', 'passage', 'window', 'vitrine']);
for (const o of data.openings ?? []) {
  if (!o.id) bad('opening missing id');
  if (!Kinds.has(o.kind)) bad(`opening "${o.id ?? '?'}": kind "${o.kind}" not in ${[...Kinds]}`);
  if (!(Number.isFinite(o.heightM) && o.heightM > 0)) bad(`opening "${o.id ?? '?'}": heightM must be >0`);
  if (!(Number.isFinite(o.sillM) && o.sillM >= 0)) bad(`opening "${o.id ?? '?'}": sillM must be >=0`);
  validateWallRefs(o, wallById, 'opening');
}

for (const f of data.floors ?? []) {
  if (!f.id) bad('floor missing id');
  if (!Array.isArray(f.polygon) || f.polygon.length < 3 || !f.polygon.every(isPt))
    bad(`floor "${f.id ?? '?'}": polygon needs >=3 [x,y] points`);
}

const arts = data.artworks ?? data.placements ?? [];
for (const a of arts) {
  validateArtwork(a);
  const art = indexById?.get(a.ref);
  const frameWidthM = art?.dimensionsCm?.[1] ? art.dimensionsCm[1] / 100 : 1.2;
  validateWallRefs(a, wallById, 'artwork', frameWidthM);
  if (indexById && !art)
    bad(`artwork "${a.ref}": not found in artworks-index.json`);

  const wall = wallById.get(a.wallId);
  if (!wall) continue;
  const len = dist(wall.a, wall.b);
  const artStart = a.offsetM - frameWidthM / 2;
  const artEnd = a.offsetM + frameWidthM / 2;
  if (artStart < 0.4 || artEnd > len - 0.4)
    bad(`artwork "${a.ref}": requires 0.4m corner clearance on wall "${a.wallId}"`);
  for (const opening of data.openings.filter((o) => o.wallId === a.wallId)) {
    const openingStart = opening.offsetM - opening.widthM / 2;
    const openingEnd = opening.offsetM + opening.widthM / 2;
    if (artStart < openingEnd + 0.4 && artEnd > openingStart - 0.4)
      bad(`artwork "${a.ref}": overlaps clearance zone for opening "${opening.id}"`);
  }
}

if (data.meta?.fidelity === 'proportional' && !(Array.isArray(data.meta.assumptions) && data.meta.assumptions.length))
  bad('fidelity=proportional requires meta.assumptions to list documented assumptions');

if (errors.length) {
  console.error(`FAIL ${file}`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`PASS ${file}`);
