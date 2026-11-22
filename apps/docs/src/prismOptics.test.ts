import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToOklch } from '@moksha-ui/tokens';
import {
  BASE_EDGE,
  BEAM_SOURCE,
  MAX_ROTATION,
  PURPLE_END,
  TABLE_Y,
  cardHit,
  ghosts,
  hueAt,
  nearestRay,
  prismVertices,
  redShare,
  reflectance,
  spectralColor,
  spectrumPosition,
  trace,
  wavelengthAt,
  type Ray,
} from './prismOptics.ts';

const angle = (ray: Ray) => Math.atan2(ray.out[1], ray.out[0]);
const turns = [-MAX_ROTATION, -MAX_ROTATION / 2, 0, MAX_ROTATION / 2, MAX_ROTATION];

test('violet bends more than red, as in a real prism', () => {
  const red = trace(0)!;
  const violet = trace(1)!;
  assert.ok(angle(violet) < angle(red), 'violet should leave pointing further down');
  assert.ok(angle(red) < 0, 'light leaves bent toward the base');
});

test('tipping the prism rocks it on a corner: it never sinks into the table', () => {
  for (const rotation of turns) {
    const lowest = Math.min(...prismVertices(rotation).map(([, y]) => y));
    assert.ok(Math.abs(lowest - TABLE_Y) < 1e-9, `rotation=${rotation}: lowest corner at ${lowest}`);
  }
  assert.ok(BEAM_SOURCE[1] > TABLE_Y, 'the torch sits above the table');
});

test('every colour leaves through the far face and lands on the card, at every allowed tip', () => {
  for (const rotation of turns) {
    for (let i = 0; i <= 20; i += 1) {
      const ray = trace(i / 20, rotation);
      assert.ok(ray, `t=${i / 20} rotation=${rotation} never left the glass`);
      assert.equal(ray.inside.length, 2, 'no internal reflection inside the allowed range');
      assert.ok(ray.exit[0] > ray.entry[0], 'exits on the far side');
      assert.ok(Math.abs(Math.hypot(...ray.out) - 1) < 1e-9, 'direction stays a unit vector');
      assert.notEqual(cardHit(ray), null, `t=${i / 20} rotation=${rotation} misses the card`);
    }
  }
});

test('Fresnel: 4% at normal incidence on n = 1.5, and faint ghosts like real glass', () => {
  assert.ok(Math.abs(reflectance(1, 1, 1.5) - 0.04) < 1e-12);
  assert.equal(reflectance(0.1, 1.6, 1), 1, 'total internal reflection past the critical angle');
  const g = ghosts(0.5)!;
  assert.ok(g.glint.strength > 0.02 && g.glint.strength < 0.15, `glint ${g.glint.strength}`);
  assert.ok(g.base && g.base.strength > 0.01 && g.base.strength < 0.15, 'internal reflection reaches the base');
  const base = prismVertices(0);
  assert.ok(Math.abs(g.base.point[1] - base[BASE_EDGE][1]) < 1e-9, 'and leaves through it, onto the table');
});

test('picking a point on a ray finds that ray', () => {
  const rays = Array.from({ length: 65 }, (_, i) => trace(i / 64));
  const ray = rays[40]!;
  const onRay: [number, number] = [ray.exit[0] + 1.5 * ray.out[0], ray.exit[1] + 1.5 * ray.out[1]];
  assert.equal(nearestRay(onRay, rays).t, 40 / 64);
});

test('every colour has a place: spectrum, purple line, or white light', () => {
  for (const t of [0.1, 0.4, 0.7, 0.95, 1.05, 1.15, 1.22]) {
    assert.ok(Math.abs(spectrumPosition(spectralColor(t))! - t) < 0.02, `t=${t}`);
  }
  const rose = spectrumPosition('#E11D48')!;
  assert.ok(rose > 1 && rose <= PURPLE_END, 'rose is on the purple line');
  assert.ok(redShare(rose) > 0.5, 'rose is mostly red light');
  assert.equal(spectrumPosition('#18181B'), null, 'near-black has no hue: white light');
  assert.ok(hexToOklch(spectralColor(0.42)).l > hexToOklch(spectralColor(0.85)).l, 'yellow is lighter than blue');
  assert.ok(hueAt(wavelengthAt(0)) < hueAt(wavelengthAt(1)));
});
