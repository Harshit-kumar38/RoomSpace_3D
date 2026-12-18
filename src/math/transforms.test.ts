import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeTransformMatrix4,
  evaluateCubicBezier3D,
  hexToRgb,
  hsvToRgb,
  interpolateKeyframes,
  projectPointToSegment2D,
  rgbToHex,
  rgbToHsv,
  snapValue,
  transformPoint3D,
} from './transforms';

test('composite 3D matrix applies scale, rotation, and translation in T*R*S order', () => {
  const { composite } = composeTransformMatrix4(
    { x: 2, y: 0, z: -3 },
    { x: 0, y: 90, z: 0 },
    { x: 2, y: 1, z: 1 },
  );
  // Point (1, 0, 0) scaled by 2 -> (2, 0, 0), rotated +90 deg around Y -> (0, 0, -2), translated by (2, 0, -3) -> (2, 0, -5)
  const out = transformPoint3D(composite, { x: 1, y: 0, z: 0 });
  assert.ok(Math.abs(out.x - 2) < 1e-6);
  assert.ok(Math.abs(out.y - 0) < 1e-6);
  assert.ok(Math.abs(out.z - -5) < 1e-6);
});

test('RGB <-> HSV <-> HEX color conversions round-trip accurately', () => {
  const rgb = hexToRgb('#14B8A6');
  assert.deepEqual(rgb, { r: 20, g: 184, b: 166 });
  assert.equal(rgbToHex(rgb.r, rgb.g, rgb.b), '#14B8A6');

  const hsv = rgbToHsv(20, 184, 166);
  const back = hsvToRgb(hsv.h, hsv.s, hsv.v);
  assert.ok(Math.abs(back.r - 20) <= 2);
  assert.ok(Math.abs(back.g - 184) <= 2);
  assert.ok(Math.abs(back.b - 166) <= 2);
});

test('keyframe interpolation tweens position, rotation, and scale smoothly', () => {
  const frames = [
    {
      id: 'k1',
      objectId: 'sofa-1',
      time: 0,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      easing: 'linear' as const,
    },
    {
      id: 'k2',
      objectId: 'sofa-1',
      time: 2,
      position: { x: 4, y: 0, z: -2 },
      rotation: { x: 0, y: 90, z: 0 },
      scale: { x: 2, y: 2, z: 2 },
      easing: 'linear' as const,
    },
  ];
  const mid = interpolateKeyframes(frames, 'sofa-1', 1);
  assert.ok(mid !== null);
  assert.equal(mid.position.x, 2);
  assert.equal(mid.position.z, -1);
  assert.equal(mid.rotation.y, 45);
  assert.equal(mid.scale.x, 1.5);
});

test('snapValue and wall projection calculate offsets accurately', () => {
  assert.equal(snapValue(1.37, 0.25), 1.25);
  assert.equal(snapValue(1.38, 0.25), 1.5);

  const proj = projectPointToSegment2D(
    { x: 1.5, y: 0.4 },
    { x: 0, y: 0 },
    { x: 4, y: 0 },
  );
  assert.equal(proj.closest.x, 1.5);
  assert.equal(proj.closest.y, 0);
  assert.equal(proj.offsetAlongWall, 1.5);
});

test('evaluateCubicBezier3D hits endpoints at t=0 and t=1', () => {
  const p0 = { x: 0, y: 1, z: 2 };
  const p3 = { x: 5, y: 3, z: -4 };
  assert.deepEqual(
    evaluateCubicBezier3D(p0, { x: 1, y: 2, z: 0 }, { x: 4, y: 2, z: -2 }, p3, 0),
    p0,
  );
  assert.deepEqual(
    evaluateCubicBezier3D(p0, { x: 1, y: 2, z: 0 }, { x: 4, y: 2, z: -2 }, p3, 1),
    p3,
  );
});
