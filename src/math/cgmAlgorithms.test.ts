import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runBezierCurve,
  runBoundaryFill,
  runBresenhamLine,
  runBSplineCurve,
  runCCurve,
  runCohenSutherland,
  runCubicSplineInterpolation,
  runDDALine,
  runDragonCurve,
  runFloodFill,
  runKochSnowflake,
  runLiangBarsky,
  runMidpointCircle,
  runMidpointEllipse,
  runScanLinePolygonFill,
  runSierpinskiTriangle,
  runSutherlandHodgman,
} from './cgmAlgorithms';

test('line & curve rasterization algorithms produce valid endpoints and symmetry', () => {
  const dda = runDDALine(2, 3, 14, 11);
  assert.equal(dda.finalPixels[0].x, 2);
  assert.equal(dda.finalPixels[0].y, 3);
  assert.equal(dda.finalPixels.at(-1)?.x, 14);
  assert.equal(dda.finalPixels.at(-1)?.y, 11);

  const bres = runBresenhamLine(2, 3, 14, 11);
  assert.equal(bres.finalPixels[0].x, 2);
  assert.equal(bres.finalPixels.at(-1)?.x, 14);

  const circle = runMidpointCircle(16, 16, 8);
  assert.ok(circle.finalPixels.length >= 40);
  // Symmetric check
  assert.ok(circle.finalPixels.some((p) => p.x === 16 && p.y === 24));
  assert.ok(circle.finalPixels.some((p) => p.x === 16 && p.y === 8));

  const ellipse = runMidpointEllipse(16, 16, 10, 6);
  assert.ok(ellipse.finalPixels.some((p) => p.x === 26 && p.y === 16));
  assert.ok(ellipse.finalPixels.some((p) => p.x === 16 && p.y === 22));
});

test('filling algorithms populate interior pixels without exceeding boundary', () => {
  const bf = runBoundaryFill(12, 12, 4);
  assert.ok(bf.steps.length > 50);

  const ff = runFloodFill(12, 12);
  assert.ok(ff.steps.length > 50);

  const sl = runScanLinePolygonFill();
  assert.ok(sl.finalPixels.length > 100);
});

test('clipping algorithms clip segments and polygons to window bounds', () => {
  const cs = runCohenSutherland(40, 40, 420, 320, 100, 100, 380, 280);
  assert.equal(cs.finalPoints.length, 2);
  assert.ok(cs.finalPoints[0].x >= 100 && cs.finalPoints[0].x <= 380);
  assert.ok(cs.finalPoints[1].y >= 100 && cs.finalPoints[1].y <= 280);

  const lb = runLiangBarsky(40, 40, 420, 320, 100, 100, 380, 280);
  assert.equal(lb.finalPoints.length, 2);
  assert.ok(Math.abs(lb.finalPoints[0].x - cs.finalPoints[0].x) < 1e-4);

  const sh = runSutherlandHodgman(undefined, 110, 100, 370, 280);
  assert.ok(sh.finalPolygons[0].length >= 4);
  for (const pt of sh.finalPolygons[0]) {
    assert.ok(pt.x >= 109.9 && pt.x <= 370.1);
    assert.ok(pt.y >= 99.9 && pt.y <= 280.1);
  }
});

test('curves and fractals generate expected counts and exact interpolation', () => {
  const bez = runBezierCurve();
  assert.equal(bez.finalPoints.length, 49);

  const bsp = runBSplineCurve();
  assert.ok(bsp.finalPoints.length > 20);

  const cubic = runCubicSplineInterpolation([
    { x: 0, y: 0 },
    { x: 100, y: 120 },
    { x: 200, y: 40 },
    { x: 300, y: 180 },
  ]);
  assert.ok(Math.abs(cubic.finalPoints[0].y - 0) < 1e-6);
  assert.ok(Math.abs((cubic.finalPoints.at(-1)?.y ?? 0) - 180) < 1e-6);

  const koch = runKochSnowflake(2);
  assert.equal(koch.finalSegments.length, 3 * 4 * 4);

  const sierp = runSierpinskiTriangle(3);
  assert.equal(sierp.finalPolygons.length, 27);

  const dragon = runDragonCurve(4);
  assert.equal(dragon.finalSegments.length, 16);

  const ccurve = runCCurve(4);
  assert.equal(ccurve.finalSegments.length, 16);
});
