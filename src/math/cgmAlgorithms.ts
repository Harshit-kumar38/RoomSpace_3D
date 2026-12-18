export type CGMAlgorithmId =
  | 'dda'
  | 'bresenham'
  | 'midpoint-circle'
  | 'midpoint-ellipse'
  | 'boundary-fill'
  | 'flood-fill'
  | 'scanline-fill'
  | 'cohen-sutherland'
  | 'liang-barsky'
  | 'sutherland-hodgman'
  | 'bezier'
  | 'b-spline'
  | 'cubic-spline'
  | 'koch'
  | 'sierpinski'
  | 'dragon'
  | 'c-curve';

export type CGMCategory =
  | 'Primitives'
  | 'Filling'
  | 'Clipping'
  | 'Curves'
  | 'Fractals';

export interface GridPoint {
  x: number;
  y: number;
  color?: string;
}

export interface LineSegment2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  dashed?: boolean;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface AlgorithmStep {
  index: number;
  note: string;
  values: Record<string, string | number>;
  pixels?: GridPoint[];
  segments?: LineSegment2D[];
  polygons?: Point2D[][];
  points?: Point2D[];
}

export interface AlgorithmResult {
  id: CGMAlgorithmId;
  name: string;
  category: CGMCategory;
  mode: 'grid' | 'continuous';
  gridSize?: number;
  formula: string[];
  summary: string;
  steps: AlgorithmStep[];
  finalPixels: GridPoint[];
  finalSegments: LineSegment2D[];
  finalPolygons: Point2D[][];
  finalPoints: Point2D[];
  clipWindow?: { xmin: number; ymin: number; xmax: number; ymax: number };
  controlPoints?: Point2D[];
  seedShape?: Point2D[];
}

// =========================================================
// 1. GRAPHICS PRIMITIVES
// =========================================================

export function runDDALine(x1: number, y1: number, x2: number, y2: number): AlgorithmResult {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const stepsCount = Math.max(Math.abs(dx), Math.abs(dy));
  const xInc = stepsCount === 0 ? 0 : dx / stepsCount;
  const yInc = stepsCount === 0 ? 0 : dy / stepsCount;

  const steps: AlgorithmStep[] = [];
  const pixels: GridPoint[] = [];

  let x = x1;
  let y = y1;
  for (let k = 0; k <= stepsCount; k++) {
    const px = Math.round(x);
    const py = Math.round(y);
    const pt: GridPoint = { x: px, y: py, color: '#14B8A6' };
    pixels.push(pt);
    steps.push({
      index: k,
      note: `Step ${k}: x=${x.toFixed(2)}, y=${y.toFixed(2)} -> plot (${px}, ${py})`,
      values: { k, x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), px, py },
      pixels: [pt],
    });
    x += xInc;
    y += yInc;
  }

  return {
    id: 'dda',
    name: 'DDA Line Drawing',
    category: 'Primitives',
    mode: 'grid',
    gridSize: 32,
    formula: [
      'dx = x2 - x1,  dy = y2 - y1',
      'steps = max(|dx|, |dy|)',
      'x_inc = dx / steps,  y_inc = dy / steps',
      'x_{k+1} = x_k + x_inc,  y_{k+1} = y_k + y_inc,  plot(round(x), round(y))',
    ],
    summary: `dx=${dx}, dy=${dy}, steps=${stepsCount}, xInc=${xInc.toFixed(3)}, yInc=${yInc.toFixed(3)}`,
    steps,
    finalPixels: pixels,
    finalSegments: [{ x1, y1, x2, y2, color: '#F59E0B', dashed: true }],
    finalPolygons: [],
    finalPoints: [],
  };
}

export function runBresenhamLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): AlgorithmResult {
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const ix2 = Math.round(x2);
  const iy2 = Math.round(y2);

  const dx = Math.abs(ix2 - ix1);
  const dy = Math.abs(iy2 - iy1);
  const sx = ix1 < ix2 ? 1 : -1;
  const sy = iy1 < iy2 ? 1 : -1;

  const steps: AlgorithmStep[] = [];
  const pixels: GridPoint[] = [];

  let x = ix1;
  let y = iy1;
  let err = dx - dy;
  let k = 0;

  while (true) {
    const pt: GridPoint = { x, y, color: '#0EA5E9' };
    pixels.push(pt);
    const e2 = 2 * err;
    steps.push({
      index: k,
      note: `k=${k}: plot (${x}, ${y}), p=${err}, 2p=${e2}`,
      values: { k, x, y, decisionP: err, twoP: e2 },
      pixels: [pt],
    });
    if (x === ix2 && y === iy2) break;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
    k++;
    if (k > 256) break;
  }

  return {
    id: 'bresenham',
    name: 'Bresenham Line Drawing',
    category: 'Primitives',
    mode: 'grid',
    gridSize: 32,
    formula: [
      'dx = |x2 - x1|,  dy = |y2 - y1|',
      'p_0 = 2*dy - dx  (for |m| <= 1)',
      'If p_k < 0: next = (x_k + 1, y_k),  p_{k+1} = p_k + 2*dy',
      'Else: next = (x_k + 1, y_k + 1),  p_{k+1} = p_k + 2*dy - 2*dx',
    ],
    summary: `Integer-only rasterization from (${ix1},${iy1}) to (${ix2},${iy2}) in ${pixels.length} pixels`,
    steps,
    finalPixels: pixels,
    finalSegments: [{ x1: ix1, y1: iy1, x2: ix2, y2: iy2, color: '#F59E0B', dashed: true }],
    finalPolygons: [],
    finalPoints: [],
  };
}

export function runMidpointCircle(xc: number, yc: number, r: number): AlgorithmResult {
  const radius = Math.max(1, Math.round(r));
  let x = 0;
  let y = radius;
  let p = 1 - radius;

  const steps: AlgorithmStep[] = [];
  const pixels: GridPoint[] = [];
  const seen = new Set<string>();

  const plotOctants = (ox: number, oy: number): GridPoint[] => {
    const pts = [
      [xc + ox, yc + oy],
      [xc - ox, yc + oy],
      [xc + ox, yc - oy],
      [xc - ox, yc - oy],
      [xc + oy, yc + ox],
      [xc - oy, yc + ox],
      [xc + oy, yc - ox],
      [xc - oy, yc - ox],
    ];
    const added: GridPoint[] = [];
    for (const [px, py] of pts) {
      const key = `${px},${py}`;
      if (!seen.has(key)) {
        seen.add(key);
        const gp = { x: px, y: py, color: '#14B8A6' };
        pixels.push(gp);
        added.push(gp);
      }
    }
    return added;
  };

  let k = 0;
  while (x <= y) {
    const added = plotOctants(x, y);
    steps.push({
      index: k,
      note: `k=${k}: octant (${x}, ${y}), p=${p} -> plotted 8-way symmetry`,
      values: { k, x, y, p, plotted: added.length },
      pixels: added,
    });
    x++;
    if (p < 0) {
      p += 2 * x + 1;
    } else {
      y--;
      p += 2 * (x - y) + 1;
    }
    k++;
  }

  return {
    id: 'midpoint-circle',
    name: 'Midpoint Circle Drawing',
    category: 'Primitives',
    mode: 'grid',
    gridSize: 32,
    formula: [
      'Initial: (x_0, y_0) = (0, r),  p_0 = 1 - r',
      'If p_k < 0: (x_{k+1}, y_{k+1}) = (x_k + 1, y_k),  p_{k+1} = p_k + 2*x_{k+1} + 1',
      'Else: (x_{k+1}, y_{k+1}) = (x_k + 1, y_k - 1),  p_{k+1} = p_k + 2*(x_{k+1} - y_{k+1}) + 1',
      'Reflect (x, y) across all 8 octants around (x_c, y_c)',
    ],
    summary: `Center (${xc},${yc}), Radius ${radius} -> ${pixels.length} unique perimeter pixels`,
    steps,
    finalPixels: pixels,
    finalSegments: [],
    finalPolygons: [],
    finalPoints: [{ x: xc, y: yc }],
  };
}

export function runMidpointEllipse(
  xc: number,
  yc: number,
  rxInput: number,
  ryInput: number,
): AlgorithmResult {
  const rx = Math.max(1, Math.round(rxInput));
  const ry = Math.max(1, Math.round(ryInput));
  const rx2 = rx * rx;
  const ry2 = ry * ry;

  const steps: AlgorithmStep[] = [];
  const pixels: GridPoint[] = [];
  const seen = new Set<string>();

  const plot4 = (ox: number, oy: number): GridPoint[] => {
    const pts = [
      [xc + ox, yc + oy],
      [xc - ox, yc + oy],
      [xc + ox, yc - oy],
      [xc - ox, yc - oy],
    ];
    const added: GridPoint[] = [];
    for (const [px, py] of pts) {
      const key = `${px},${py}`;
      if (!seen.has(key)) {
        seen.add(key);
        const gp = { x: px, y: py, color: '#38BDF8' };
        pixels.push(gp);
        added.push(gp);
      }
    }
    return added;
  };

  let x = 0;
  let y = ry;
  let dx = 2 * ry2 * x;
  let dy = 2 * rx2 * y;
  let p1 = ry2 - rx2 * ry + 0.25 * rx2;
  let k = 0;

  while (dx < dy) {
    const added = plot4(x, y);
    steps.push({
      index: k++,
      note: `Region 1: (${x}, ${y}), p1=${p1.toFixed(1)}`,
      values: { region: 1, x, y, p: Number(p1.toFixed(2)) },
      pixels: added,
    });
    x++;
    dx = 2 * ry2 * x;
    if (p1 < 0) {
      p1 += dx + ry2;
    } else {
      y--;
      dy = 2 * rx2 * y;
      p1 += dx - dy + ry2;
    }
  }

  let p2 =
    ry2 * (x + 0.5) * (x + 0.5) + rx2 * (y - 1) * (y - 1) - rx2 * ry2;
  while (y >= 0) {
    const added = plot4(x, y);
    steps.push({
      index: k++,
      note: `Region 2: (${x}, ${y}), p2=${p2.toFixed(1)}`,
      values: { region: 2, x, y, p: Number(p2.toFixed(2)) },
      pixels: added,
    });
    y--;
    dy = 2 * rx2 * y;
    if (p2 > 0) {
      p2 += rx2 - dy;
    } else {
      x++;
      dx = 2 * ry2 * x;
      p2 += dx - dy + rx2;
    }
  }

  return {
    id: 'midpoint-ellipse',
    name: 'Midpoint Ellipse Drawing',
    category: 'Primitives',
    mode: 'grid',
    gridSize: 32,
    formula: [
      'Region 1 (2*ry^2*x < 2*rx^2*y): p1_0 = ry^2 - rx^2*ry + 0.25*rx^2',
      'Region 2: p2_0 = ry^2*(x+0.5)^2 + rx^2*(y-1)^2 - rx^2*ry^2',
      'Plot 4-way quadrant symmetry (+/-x, +/-y) around (x_c, y_c)',
    ],
    summary: `Center (${xc},${yc}), rx=${rx}, ry=${ry} -> ${pixels.length} perimeter pixels`,
    steps,
    finalPixels: pixels,
    finalSegments: [],
    finalPolygons: [],
    finalPoints: [{ x: xc, y: yc }],
  };
}

// =========================================================
// 2. FILLING ALGORITHMS
// =========================================================

function buildSampleGridWithBoundary(gridSize: number): {
  boundary: Set<string>;
  interiorSeed: Point2D;
} {
  const boundary = new Set<string>();
  // Draw an enclosed stepped room-like polygon on the integer grid
  const addLine = (x1: number, y1: number, x2: number, y2: number) => {
    const res = runBresenhamLine(x1, y1, x2, y2);
    for (const p of res.finalPixels) boundary.add(`${p.x},${p.y}`);
  };
  const verts = [
    { x: 6, y: 6 },
    { x: 24, y: 6 },
    { x: 24, y: 15 },
    { x: 18, y: 15 },
    { x: 18, y: 24 },
    { x: 6, y: 24 },
  ];
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    addLine(
      Math.min(gridSize - 2, a.x),
      Math.min(gridSize - 2, a.y),
      Math.min(gridSize - 2, b.x),
      Math.min(gridSize - 2, b.y),
    );
  }
  return { boundary, interiorSeed: { x: 12, y: 12 } };
}

export function runBoundaryFill(
  seedX = 12,
  seedY = 12,
  connectivity: 4 | 8 = 4,
): AlgorithmResult {
  const gridSize = 32;
  const { boundary } = buildSampleGridWithBoundary(gridSize);
  const filled = new Set<string>();
  const finalPixels: GridPoint[] = [];
  const steps: AlgorithmStep[] = [];

  for (const key of boundary) {
    const [bx, by] = key.split(',').map(Number);
    finalPixels.push({ x: bx, y: by, color: '#E7EAF0' });
  }

  const stack: Point2D[] = [{ x: seedX, y: seedY }];
  let k = 0;
  const dirs =
    connectivity === 4
      ? [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]
      : [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [-1, 1],
          [1, -1],
          [-1, -1],
        ];

  while (stack.length > 0 && k < 1200) {
    const curr = stack.pop()!;
    const key = `${curr.x},${curr.y}`;
    if (
      curr.x < 0 ||
      curr.y < 0 ||
      curr.x >= gridSize ||
      curr.y >= gridSize ||
      boundary.has(key) ||
      filled.has(key)
    ) {
      continue;
    }
    filled.add(key);
    const gp: GridPoint = { x: curr.x, y: curr.y, color: '#14B8A6' };
    finalPixels.push(gp);
    if (k < 260 || k % 3 === 0) {
      steps.push({
        index: steps.length,
        note: `Fill (${curr.x}, ${curr.y}), stack=${stack.length}`,
        values: { x: curr.x, y: curr.y, stackSize: stack.length, totalFilled: filled.size },
        pixels: [gp],
      });
    }
    for (const [dx, dy] of dirs) {
      const nx = curr.x + dx;
      const ny = curr.y + dy;
      const nKey = `${nx},${ny}`;
      if (!boundary.has(nKey) && !filled.has(nKey)) {
        stack.push({ x: nx, y: ny });
      }
    }
    k++;
  }

  return {
    id: 'boundary-fill',
    name: `Boundary Fill (${connectivity}-Connected)`,
    category: 'Filling',
    mode: 'grid',
    gridSize,
    formula: [
      'If color(x, y) != boundaryColor AND color(x, y) != fillColor:',
      '  setPixel(x, y, fillColor)',
      connectivity === 4
        ? '  push (x+1,y), (x-1,y), (x,y+1), (x,y-1)'
        : '  push 8 neighbors (cardinal + diagonal)',
    ],
    summary: `Filled ${filled.size} interior pixels starting from seed (${seedX},${seedY})`,
    steps,
    finalPixels,
    finalSegments: [],
    finalPolygons: [],
    finalPoints: [{ x: seedX, y: seedY }],
  };
}

export function runFloodFill(seedX = 12, seedY = 12): AlgorithmResult {
  const gridSize = 32;
  const { boundary } = buildSampleGridWithBoundary(gridSize);
  const visited = new Set<string>();
  const finalPixels: GridPoint[] = [];
  const steps: AlgorithmStep[] = [];

  for (const key of boundary) {
    const [bx, by] = key.split(',').map(Number);
    finalPixels.push({ x: bx, y: by, color: '#64748B' });
  }

  // BFS queue for flood fill (replaces target background color 0 with fill)
  const queue: Point2D[] = [{ x: seedX, y: seedY }];
  let k = 0;

  while (queue.length > 0 && k < 1200) {
    const curr = queue.shift()!;
    const key = `${curr.x},${curr.y}`;
    if (
      curr.x < 0 ||
      curr.y < 0 ||
      curr.x >= gridSize ||
      curr.y >= gridSize ||
      boundary.has(key) ||
      visited.has(key)
    ) {
      continue;
    }
    visited.add(key);
    const gp: GridPoint = { x: curr.x, y: curr.y, color: '#0EA5E9' };
    finalPixels.push(gp);
    if (k < 260 || k % 3 === 0) {
      steps.push({
        index: steps.length,
        note: `BFS flood (${curr.x}, ${curr.y}), queue=${queue.length}`,
        values: { x: curr.x, y: curr.y, queueLen: queue.length, filled: visited.size },
        pixels: [gp],
      });
    }
    queue.push(
      { x: curr.x + 1, y: curr.y },
      { x: curr.x - 1, y: curr.y },
      { x: curr.x, y: curr.y + 1 },
      { x: curr.x, y: curr.y - 1 },
    );
    k++;
  }

  return {
    id: 'flood-fill',
    name: 'Flood Fill (Target-Color Replacement)',
    category: 'Filling',
    mode: 'grid',
    gridSize,
    formula: [
      'targetColor = getPixel(seedX, seedY)',
      'If getPixel(x, y) == targetColor:',
      '  setPixel(x, y, fillColor)',
      '  enqueue 4-connected neighbors',
    ],
    summary: `Replaced target region of ${visited.size} connected pixels from (${seedX},${seedY})`,
    steps,
    finalPixels,
    finalSegments: [],
    finalPolygons: [],
    finalPoints: [{ x: seedX, y: seedY }],
  };
}

export function runScanLinePolygonFill(vertices?: Point2D[]): AlgorithmResult {
  const poly: Point2D[] = vertices ?? [
    { x: 5, y: 6 },
    { x: 26, y: 9 },
    { x: 22, y: 26 },
    { x: 14, y: 17 },
    { x: 7, y: 25 },
  ];
  const gridSize = 32;
  const minY = Math.max(0, Math.floor(Math.min(...poly.map((p) => p.y))));
  const maxY = Math.min(gridSize - 1, Math.ceil(Math.max(...poly.map((p) => p.y))));

  const steps: AlgorithmStep[] = [];
  const finalPixels: GridPoint[] = [];

  for (let y = minY; y <= maxY; y++) {
    const intersections: number[] = [];
    for (let i = 0; i < poly.length; i++) {
      const p1 = poly[i];
      const p2 = poly[(i + 1) % poly.length];
      if ((p1.y <= y && p2.y > y) || (p2.y <= y && p1.y > y)) {
        const xInt = p1.x + ((y - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y);
        intersections.push(xInt);
      }
    }
    intersections.sort((a, b) => a - b);

    const rowPixels: GridPoint[] = [];
    for (let i = 0; i + 1 < intersections.length; i += 2) {
      const xStart = Math.ceil(intersections[i]);
      const xEnd = Math.floor(intersections[i + 1]);
      for (let x = xStart; x <= xEnd; x++) {
        const gp: GridPoint = { x, y, color: '#14B8A6' };
        finalPixels.push(gp);
        rowPixels.push(gp);
      }
    }

    steps.push({
      index: y - minY,
      note: `Scanline y=${y}: intersections=[${intersections.map((v) => v.toFixed(1)).join(', ')}]`,
      values: {
        scanlineY: y,
        intersections: intersections.map((v) => v.toFixed(1)).join(', '),
        spanPixels: rowPixels.length,
      },
      pixels: rowPixels,
    });
  }

  return {
    id: 'scanline-fill',
    name: 'Scan-Line Polygon Fill',
    category: 'Filling',
    mode: 'grid',
    gridSize,
    formula: [
      'For each scanline y from y_min to y_max:',
      '  Find x = x_1 + (y - y_1) * (x_2 - x_1) / (y_2 - y_1) for crossing edges',
      '  Sort intersection x-coordinates in ascending order',
      '  Fill pixel spans between pairs (x_{2i}, x_{2i+1})',
    ],
    summary: `Filled non-convex polygon across ${maxY - minY + 1} scanlines (${finalPixels.length} pixels)`,
    steps,
    finalPixels,
    finalSegments: [],
    finalPolygons: [poly],
    finalPoints: poly,
  };
}

// =========================================================
// 3. CLIPPING ALGORITHMS
// =========================================================

const INSIDE = 0; // 0000
const LEFT = 1;   // 0001
const RIGHT = 2;  // 0010
const BOTTOM = 4; // 0100
const TOP = 8;    // 1000

function computeOutCode(
  x: number,
  y: number,
  xmin: number,
  ymin: number,
  xmax: number,
  ymax: number,
): number {
  let code = INSIDE;
  if (x < xmin) code |= LEFT;
  else if (x > xmax) code |= RIGHT;
  if (y < ymin) code |= BOTTOM;
  else if (y > ymax) code |= TOP;
  return code;
}

export function runCohenSutherland(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  xmin = 100,
  ymin = 100,
  xmax = 380,
  ymax = 280,
): AlgorithmResult {
  let ax = x1;
  let ay = y1;
  let bx = x2;
  let by = y2;
  let code1 = computeOutCode(ax, ay, xmin, ymin, xmax, ymax);
  let code2 = computeOutCode(bx, by, xmin, ymin, xmax, ymax);

  const steps: AlgorithmStep[] = [];
  let accept = false;
  let iter = 0;

  while (iter < 10) {
    steps.push({
      index: iter,
      note: `Iter ${iter}: code1=${code1.toString(2).padStart(4, '0')}, code2=${code2.toString(2).padStart(4, '0')}`,
      values: {
        iter,
        code1: code1.toString(2).padStart(4, '0'),
        code2: code2.toString(2).padStart(4, '0'),
        p1: `(${ax.toFixed(1)}, ${ay.toFixed(1)})`,
        p2: `(${bx.toFixed(1)}, ${by.toFixed(1)})`,
      },
      segments: [{ x1: ax, y1: ay, x2: bx, y2: by, color: '#0EA5E9' }],
    });

    if ((code1 | code2) === 0) {
      accept = true;
      break;
    } else if ((code1 & code2) !== 0) {
      break;
    } else {
      const codeOut = code1 !== 0 ? code1 : code2;
      let x = 0;
      let y = 0;
      if (codeOut & TOP) {
        x = ax + ((bx - ax) * (ymax - ay)) / (by - ay);
        y = ymax;
      } else if (codeOut & BOTTOM) {
        x = ax + ((bx - ax) * (ymin - ay)) / (by - ay);
        y = ymin;
      } else if (codeOut & RIGHT) {
        y = ay + ((by - ay) * (xmax - ax)) / (bx - ax);
        x = xmax;
      } else if (codeOut & LEFT) {
        y = ay + ((by - ay) * (xmin - ax)) / (bx - ax);
        x = xmin;
      }
      if (codeOut === code1) {
        ax = x;
        ay = y;
        code1 = computeOutCode(ax, ay, xmin, ymin, xmax, ymax);
      } else {
        bx = x;
        by = y;
        code2 = computeOutCode(bx, by, xmin, ymin, xmax, ymax);
      }
    }
    iter++;
  }

  const finalSegments: LineSegment2D[] = [
    { x1, y1, x2, y2, color: '#64748B', dashed: true },
  ];
  if (accept) {
    finalSegments.push({ x1: ax, y1: ay, x2: bx, y2: by, color: '#14B8A6' });
  }

  return {
    id: 'cohen-sutherland',
    name: 'Cohen-Sutherland Line Clipping',
    category: 'Clipping',
    mode: 'continuous',
    formula: [
      '4-bit Region Outcode: [Top | Bottom | Right | Left]',
      'Trivial Accept: (code1 | code2) == 0',
      'Trivial Reject: (code1 & code2) != 0',
      'Intersect outside endpoint against boundary edge & recompute outcode',
    ],
    summary: accept
      ? `Accepted clipped segment (${ax.toFixed(1)},${ay.toFixed(1)}) -> (${bx.toFixed(1)},${by.toFixed(1)})`
      : 'Segment trivially rejected outside clipping window',
    steps,
    finalPixels: [],
    finalSegments,
    finalPolygons: [],
    finalPoints: accept
      ? [
          { x: ax, y: ay },
          { x: bx, y: by },
        ]
      : [],
    clipWindow: { xmin, ymin, xmax, ymax },
  };
}

export function runLiangBarsky(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  xmin = 100,
  ymin = 100,
  xmax = 380,
  ymax = 280,
): AlgorithmResult {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
  const names = ['Left', 'Right', 'Bottom', 'Top'];

  let u1 = 0;
  let u2 = 1;
  let rejected = false;
  const steps: AlgorithmStep[] = [];

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) {
        rejected = true;
      }
      steps.push({
        index: i,
        note: `${names[i]} edge: parallel (p=0, q=${q[i].toFixed(1)})`,
        values: { edge: names[i], p: p[i], q: Number(q[i].toFixed(2)), u1, u2 },
      });
    } else {
      const r = q[i] / p[i];
      if (p[i] < 0) {
        u1 = Math.max(u1, r);
      } else {
        u2 = Math.min(u2, r);
      }
      steps.push({
        index: i,
        note: `${names[i]} edge: p=${p[i].toFixed(1)}, q=${q[i].toFixed(1)}, r=${r.toFixed(3)} -> u1=${u1.toFixed(3)}, u2=${u2.toFixed(3)}`,
        values: {
          edge: names[i],
          p: Number(p[i].toFixed(1)),
          q: Number(q[i].toFixed(1)),
          r: Number(r.toFixed(3)),
          u1: Number(u1.toFixed(3)),
          u2: Number(u2.toFixed(3)),
        },
      });
    }
  }

  if (u1 > u2) rejected = true;

  const finalSegments: LineSegment2D[] = [
    { x1, y1, x2, y2, color: '#64748B', dashed: true },
  ];
  const pts: Point2D[] = [];
  if (!rejected) {
    const cx1 = x1 + u1 * dx;
    const cy1 = y1 + u1 * dy;
    const cx2 = x1 + u2 * dx;
    const cy2 = y1 + u2 * dy;
    finalSegments.push({ x1: cx1, y1: cy1, x2: cx2, y2: cy2, color: '#14B8A6' });
    pts.push({ x: cx1, y: cy1 }, { x: cx2, y: cy2 });
  }

  return {
    id: 'liang-barsky',
    name: 'Liang-Barsky Line Clipping',
    category: 'Clipping',
    mode: 'continuous',
    formula: [
      'Parametric line: x(u) = x1 + u*dx,  y(u) = y1 + u*dy  (0 <= u <= 1)',
      'p_k * u <= q_k  for k in {1..4} (Left, Right, Bottom, Top)',
      'u1 = max(0, q_k/p_k for p_k < 0),  u2 = min(1, q_k/p_k for p_k > 0)',
      'Accept if u1 <= u2',
    ],
    summary: rejected
      ? 'Rejected: u1 > u2 or parallel outside boundary'
      : `Clipped parametric interval [${u1.toFixed(3)}, ${u2.toFixed(3)}]`,
    steps,
    finalPixels: [],
    finalSegments,
    finalPolygons: [],
    finalPoints: pts,
    clipWindow: { xmin, ymin, xmax, ymax },
  };
}

export function runSutherlandHodgman(
  polygon?: Point2D[],
  xmin = 110,
  ymin = 100,
  xmax = 370,
  ymax = 280,
): AlgorithmResult {
  const inputPoly: Point2D[] = polygon ?? [
    { x: 60, y: 180 },
    { x: 180, y: 50 },
    { x: 410, y: 140 },
    { x: 320, y: 330 },
    { x: 130, y: 290 },
  ];

  type EdgeName = 'Left' | 'Right' | 'Bottom' | 'Top';
  const edges: EdgeName[] = ['Left', 'Right', 'Bottom', 'Top'];

  const inside = (p: Point2D, edge: EdgeName): boolean => {
    if (edge === 'Left') return p.x >= xmin;
    if (edge === 'Right') return p.x <= xmax;
    if (edge === 'Bottom') return p.y >= ymin;
    return p.y <= ymax;
  };

  const intersect = (a: Point2D, b: Point2D, edge: EdgeName): Point2D => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (edge === 'Left') {
      return { x: xmin, y: a.y + (dy * (xmin - a.x)) / (dx || 1e-6) };
    }
    if (edge === 'Right') {
      return { x: xmax, y: a.y + (dy * (xmax - a.x)) / (dx || 1e-6) };
    }
    if (edge === 'Bottom') {
      return { x: a.x + (dx * (ymin - a.y)) / (dy || 1e-6), y: ymin };
    }
    return { x: a.x + (dx * (ymax - a.y)) / (dy || 1e-6), y: ymax };
  };

  let outputList = [...inputPoly];
  const steps: AlgorithmStep[] = [];

  edges.forEach((edge, idx) => {
    const inputList = [...outputList];
    outputList = [];
    for (let i = 0; i < inputList.length; i++) {
      const curr = inputList[i];
      const prev = inputList[(i + inputList.length - 1) % inputList.length];
      const currIn = inside(curr, edge);
      const prevIn = inside(prev, edge);
      if (currIn) {
        if (!prevIn) outputList.push(intersect(prev, curr, edge));
        outputList.push(curr);
      } else if (prevIn) {
        outputList.push(intersect(prev, curr, edge));
      }
    }
    steps.push({
      index: idx,
      note: `Clip against ${edge} boundary -> ${outputList.length} vertices`,
      values: { boundary: edge, verticesOut: outputList.length },
      polygons: [outputList],
    });
  });

  return {
    id: 'sutherland-hodgman',
    name: 'Sutherland-Hodgman Polygon Clipping',
    category: 'Clipping',
    mode: 'continuous',
    formula: [
      'Pipeline of 4 clippers: Left -> Right -> Bottom -> Top',
      '1. Out->In: emit Intersection + Current',
      '2. In->In: emit Current',
      '3. In->Out: emit Intersection',
      '4. Out->Out: emit nothing',
    ],
    summary: `Clipped ${inputPoly.length}-gon to ${outputList.length}-vertex polygon inside window`,
    steps,
    finalPixels: [],
    finalSegments: [],
    finalPolygons: [outputList],
    finalPoints: outputList,
    clipWindow: { xmin, ymin, xmax, ymax },
    seedShape: inputPoly,
  };
}

// =========================================================
// 4. CURVES
// =========================================================

export function runBezierCurve(
  controlPoints?: Point2D[],
  segments = 48,
): AlgorithmResult {
  const pts: Point2D[] = controlPoints ?? [
    { x: 60, y: 300 },
    { x: 140, y: 60 },
    { x: 340, y: 60 },
    { x: 420, y: 290 },
  ];

  const deCasteljau = (points: Point2D[], t: number): { point: Point2D; levels: Point2D[][] } => {
    const levels: Point2D[][] = [points];
    let current = points;
    while (current.length > 1) {
      const next: Point2D[] = [];
      for (let i = 0; i < current.length - 1; i++) {
        next.push({
          x: (1 - t) * current[i].x + t * current[i + 1].x,
          y: (1 - t) * current[i].y + t * current[i + 1].y,
        });
      }
      levels.push(next);
      current = next;
    }
    return { point: current[0], levels };
  };

  const curvePts: Point2D[] = [];
  const steps: AlgorithmStep[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const { point, levels } = deCasteljau(pts, t);
    curvePts.push(point);

    const helperSegments: LineSegment2D[] = [];
    for (let lvl = 1; lvl < levels.length - 1; lvl++) {
      const arr = levels[lvl];
      for (let j = 0; j < arr.length - 1; j++) {
        helperSegments.push({
          x1: arr[j].x,
          y1: arr[j].y,
          x2: arr[j + 1].x,
          y2: arr[j + 1].y,
          color: lvl === 1 ? '#F59E0B' : '#38BDF8',
        });
      }
    }

    steps.push({
      index: i,
      note: `t=${t.toFixed(2)} -> B(t)=(${point.x.toFixed(1)}, ${point.y.toFixed(1)})`,
      values: {
        t: Number(t.toFixed(3)),
        x: Number(point.x.toFixed(1)),
        y: Number(point.y.toFixed(1)),
      },
      points: [point],
      segments: helperSegments,
    });
  }

  const finalSegments: LineSegment2D[] = [];
  for (let i = 0; i < curvePts.length - 1; i++) {
    finalSegments.push({
      x1: curvePts[i].x,
      y1: curvePts[i].y,
      x2: curvePts[i + 1].x,
      y2: curvePts[i + 1].y,
      color: '#14B8A6',
    });
  }

  return {
    id: 'bezier',
    name: 'Bézier Curve (De Casteljau)',
    category: 'Curves',
    mode: 'continuous',
    formula: [
      'B(t) = Sum_{i=0..n} C(n,i) * (1-t)^{n-i} * t^i * P_i',
      'De Casteljau: P_i^{(r)}(t) = (1-t)*P_i^{(r-1)} + t*P_{i+1}^{(r-1)}',
    ],
    summary: `Degree-${pts.length - 1} Bézier evaluated across ${segments} segments`,
    steps,
    finalPixels: [],
    finalSegments,
    finalPolygons: [],
    finalPoints: curvePts,
    controlPoints: pts,
  };
}

export function runBSplineCurve(
  controlPoints?: Point2D[],
  segmentsPerSpan = 16,
): AlgorithmResult {
  const pts: Point2D[] = controlPoints ?? [
    { x: 50, y: 270 },
    { x: 120, y: 80 },
    { x: 230, y: 280 },
    { x: 340, y: 80 },
    { x: 430, y: 250 },
  ];

  const curvePts: Point2D[] = [];
  const steps: AlgorithmStep[] = [];
  let idx = 0;

  // Uniform Cubic B-Spline basis matrix evaluation
  for (let i = 0; i <= pts.length - 4; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const p2 = pts[i + 2];
    const p3 = pts[i + 3];
    for (let s = 0; s <= segmentsPerSpan; s++) {
      if (i > 0 && s === 0) continue;
      const u = s / segmentsPerSpan;
      const u2 = u * u;
      const u3 = u2 * u;
      const b0 = (-u3 + 3 * u2 - 3 * u + 1) / 6;
      const b1 = (3 * u3 - 6 * u2 + 4) / 6;
      const b2 = (-3 * u3 + 3 * u2 + 3 * u + 1) / 6;
      const b3 = u3 / 6;

      const pt = {
        x: b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
        y: b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y,
      };
      curvePts.push(pt);
      steps.push({
        index: idx++,
        note: `Span ${i}, u=${u.toFixed(2)} -> (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`,
        values: { span: i, u: Number(u.toFixed(2)), x: Number(pt.x.toFixed(1)), y: Number(pt.y.toFixed(1)) },
        points: [pt],
      });
    }
  }

  const finalSegments: LineSegment2D[] = [];
  for (let i = 0; i < curvePts.length - 1; i++) {
    finalSegments.push({
      x1: curvePts[i].x,
      y1: curvePts[i].y,
      x2: curvePts[i + 1].x,
      y2: curvePts[i + 1].y,
      color: '#0EA5E9',
    });
  }

  return {
    id: 'b-spline',
    name: 'Uniform Cubic B-Spline',
    category: 'Curves',
    mode: 'continuous',
    formula: [
      'Q(u) = (1/6) * [u^3 u^2 u 1] * M_B * [P_i P_{i+1} P_{i+2} P_{i+3}]^T',
      'Local control: moving P_k affects only 4 local spans',
    ],
    summary: `C2-continuous cubic B-Spline over ${pts.length} control points (${pts.length - 3} spans)`,
    steps,
    finalPixels: [],
    finalSegments,
    finalPolygons: [],
    finalPoints: curvePts,
    controlPoints: pts,
  };
}

export function runCubicSplineInterpolation(
  knots?: Point2D[],
  samplesPerSpan = 16,
): AlgorithmResult {
  const pts: Point2D[] = (knots ?? [
    { x: 60, y: 240 },
    { x: 160, y: 90 },
    { x: 280, y: 280 },
    { x: 420, y: 120 },
  ])
    .slice()
    .sort((a, b) => a.x - b.x);

  const n = pts.length - 1;
  const h: number[] = [];
  for (let i = 0; i < n; i++) h.push(Math.max(1, pts[i + 1].x - pts[i].x));

  const alpha: number[] = new Array(n).fill(0);
  for (let i = 1; i < n; i++) {
    alpha[i] =
      (3 / h[i]) * (pts[i + 1].y - pts[i].y) -
      (3 / h[i - 1]) * (pts[i].y - pts[i - 1].y);
  }

  const l = new Array(n + 1).fill(1);
  const mu = new Array(n + 1).fill(0);
  const z = new Array(n + 1).fill(0);

  for (let i = 1; i < n; i++) {
    l[i] = 2 * (pts[i + 1].x - pts[i - 1].x) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }

  const c = new Array(n + 1).fill(0);
  const b = new Array(n).fill(0);
  const d = new Array(n).fill(0);

  for (let j = n - 1; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (pts[j + 1].y - pts[j].y) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }

  const curvePts: Point2D[] = [];
  const steps: AlgorithmStep[] = [];
  let idx = 0;
  for (let i = 0; i < n; i++) {
    for (let s = 0; s <= samplesPerSpan; s++) {
      if (i > 0 && s === 0) continue;
      const dx = (s / samplesPerSpan) * h[i];
      const x = pts[i].x + dx;
      const y = pts[i].y + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx;
      const pt = { x, y };
      curvePts.push(pt);
      steps.push({
        index: idx++,
        note: `Span ${i}: dx=${dx.toFixed(1)} -> S(x)=${y.toFixed(1)}`,
        values: { span: i, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), c_i: Number(c[i].toFixed(4)) },
        points: [pt],
      });
    }
  }

  const finalSegments: LineSegment2D[] = [];
  for (let i = 0; i < curvePts.length - 1; i++) {
    finalSegments.push({
      x1: curvePts[i].x,
      y1: curvePts[i].y,
      x2: curvePts[i + 1].x,
      y2: curvePts[i + 1].y,
      color: '#14B8A6',
    });
  }

  return {
    id: 'cubic-spline',
    name: 'Natural Cubic Spline Interpolation',
    category: 'Curves',
    mode: 'continuous',
    formula: [
      'S_i(x) = a_i + b_i(x-x_i) + c_i(x-x_i)^2 + d_i(x-x_i)^3',
      'Tridiagonal system solved for second derivatives c_i with c_0 = c_n = 0',
    ],
    summary: `Exact C2 interpolation passing through all ${pts.length} data knots`,
    steps,
    finalPixels: [],
    finalSegments,
    finalPolygons: [],
    finalPoints: curvePts,
    controlPoints: pts,
  };
}

// =========================================================
// 5. FRACTALS
// =========================================================

export function runKochSnowflake(depth = 3): AlgorithmResult {
  const clampedDepth = Math.max(0, Math.min(5, Math.round(depth)));
  const cx = 240;
  const cy = 200;
  const r = 135;
  const p1 = { x: cx, y: cy - r };
  const p2 = { x: cx + r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) };
  const p3 = { x: cx - r * Math.cos(Math.PI / 6), y: cy + r * Math.sin(Math.PI / 6) };

  let segments: LineSegment2D[] = [
    { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, color: '#14B8A6' },
    { x1: p2.x, y1: p2.y, x2: p3.x, y2: p3.y, color: '#14B8A6' },
    { x1: p3.x, y1: p3.y, x2: p1.x, y2: p1.y, color: '#14B8A6' },
  ];

  const steps: AlgorithmStep[] = [
    {
      index: 0,
      note: `Depth 0: equilateral triangle (3 segments)`,
      values: { depth: 0, segments: 3 },
      segments: [...segments],
    },
  ];

  const cos60 = Math.cos(-Math.PI / 3);
  const sin60 = Math.sin(-Math.PI / 3);

  for (let d = 1; d <= clampedDepth; d++) {
    const next: LineSegment2D[] = [];
    for (const seg of segments) {
      const dx = (seg.x2 - seg.x1) / 3;
      const dy = (seg.y2 - seg.y1) / 3;
      const a = { x: seg.x1, y: seg.y1 };
      const b = { x: seg.x1 + dx, y: seg.y1 + dy };
      const c = {
        x: b.x + dx * cos60 - dy * sin60,
        y: b.y + dx * sin60 + dy * cos60,
      };
      const e = { x: seg.x1 + 2 * dx, y: seg.y1 + 2 * dy };
      const f = { x: seg.x2, y: seg.y2 };

      next.push(
        { x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: '#14B8A6' },
        { x1: b.x, y1: b.y, x2: c.x, y2: c.y, color: '#0EA5E9' },
        { x1: c.x, y1: c.y, x2: e.x, y2: e.y, color: '#0EA5E9' },
        { x1: e.x, y1: e.y, x2: f.x, y2: f.y, color: '#14B8A6' },
      );
    }
    segments = next;
    steps.push({
      index: d,
      note: `Depth ${d}: ${segments.length} segments (L = (4/3)^${d} * L_0)`,
      values: { depth: d, segments: segments.length },
      segments: [...segments],
    });
  }

  return {
    id: 'koch',
    name: 'Koch Snowflake',
    category: 'Fractals',
    mode: 'continuous',
    formula: [
      'Subdivide each segment into thirds: A, B, C, E, F',
      'Apex C rotated -60 deg from (E - B)',
      'Fractal dimension D = log(4)/log(3) = 1.2619',
    ],
    summary: `Depth ${clampedDepth} -> ${segments.length} segments`,
    steps,
    finalPixels: [],
    finalSegments: segments,
    finalPolygons: [],
    finalPoints: [],
  };
}

export function runSierpinskiTriangle(depth = 4): AlgorithmResult {
  const clampedDepth = Math.max(0, Math.min(6, Math.round(depth)));
  let triangles: Point2D[][] = [
    [
      { x: 240, y: 45 },
      { x: 420, y: 335 },
      { x: 60, y: 335 },
    ],
  ];

  const steps: AlgorithmStep[] = [
    {
      index: 0,
      note: `Depth 0: 1 base triangle`,
      values: { depth: 0, triangles: 1 },
      polygons: [...triangles],
    },
  ];

  for (let d = 1; d <= clampedDepth; d++) {
    const next: Point2D[][] = [];
    for (const [a, b, c] of triangles) {
      const ab = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const bc = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
      const ca = { x: (c.x + a.x) / 2, y: (c.y + a.y) / 2 };
      next.push([a, ab, ca], [ab, b, bc], [ca, bc, c]);
    }
    triangles = next;
    steps.push({
      index: d,
      note: `Depth ${d}: ${triangles.length} triangles (3^${d})`,
      values: { depth: d, triangles: triangles.length },
      polygons: [...triangles],
    });
  }

  return {
    id: 'sierpinski',
    name: 'Sierpinski Triangle',
    category: 'Fractals',
    mode: 'continuous',
    formula: [
      'Subdivide triangle (A, B, C) via edge midpoints AB, BC, CA',
      'Retain 3 corner sub-triangles, discard center',
      'Fractal dimension D = log(3)/log(2) = 1.585',
    ],
    summary: `Depth ${clampedDepth} -> ${triangles.length} self-similar triangles`,
    steps,
    finalPixels: [],
    finalSegments: [],
    finalPolygons: triangles,
    finalPoints: [],
  };
}

export function runDragonCurve(depth = 9): AlgorithmResult {
  const clampedDepth = Math.max(1, Math.min(12, Math.round(depth)));
  let segments: LineSegment2D[] = [
    { x1: 140, y1: 210, x2: 340, y2: 210, color: '#0EA5E9' },
  ];

  const steps: AlgorithmStep[] = [
    {
      index: 0,
      note: `Depth 0: 1 initiator segment`,
      values: { depth: 0, segments: 1 },
      segments: [...segments],
    },
  ];

  for (let d = 1; d <= clampedDepth; d++) {
    const next: LineSegment2D[] = [];
    segments.forEach((seg, idx) => {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const sign = idx % 2 === 0 ? 1 : -1;
      const mx = seg.x1 + 0.5 * (dx - sign * dy);
      const my = seg.y1 + 0.5 * (dy + sign * dx);
      next.push(
        { x1: seg.x1, y1: seg.y1, x2: mx, y2: my, color: '#14B8A6' },
        { x1: mx, y1: my, x2: seg.x2, y2: seg.y2, color: '#0EA5E9' },
      );
    });
    segments = next;
    steps.push({
      index: d,
      note: `Depth ${d}: ${segments.length} segments (2^${d})`,
      values: { depth: d, segments: segments.length },
      segments: [...segments],
    });
  }

  return {
    id: 'dragon',
    name: 'Heighway Dragon Curve',
    category: 'Fractals',
    mode: 'continuous',
    formula: [
      'Replace each segment (A->B) with alternating +/-45 deg right-angle folds',
      'M = A + 0.5 * ((dx - s*dy), (dy + s*dx)),  s = (-1)^i',
    ],
    summary: `Depth ${clampedDepth} -> ${segments.length} segments`,
    steps,
    finalPixels: [],
    finalSegments: segments,
    finalPolygons: [],
    finalPoints: [],
  };
}

export function runCCurve(depth = 9): AlgorithmResult {
  const clampedDepth = Math.max(1, Math.min(12, Math.round(depth)));
  let segments: LineSegment2D[] = [
    { x1: 150, y1: 240, x2: 330, y2: 240, color: '#14B8A6' },
  ];

  const steps: AlgorithmStep[] = [
    {
      index: 0,
      note: `Depth 0: 1 initiator segment`,
      values: { depth: 0, segments: 1 },
      segments: [...segments],
    },
  ];

  for (let d = 1; d <= clampedDepth; d++) {
    const next: LineSegment2D[] = [];
    for (const seg of segments) {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const mx = seg.x1 + 0.5 * (dx - dy);
      const my = seg.y1 + 0.5 * (dy + dx);
      next.push(
        { x1: seg.x1, y1: seg.y1, x2: mx, y2: my, color: '#14B8A6' },
        { x1: mx, y1: my, x2: seg.x2, y2: seg.y2, color: '#38BDF8' },
      );
    }
    segments = next;
    steps.push({
      index: d,
      note: `Depth ${d}: ${segments.length} segments (2^${d})`,
      values: { depth: d, segments: segments.length },
      segments: [...segments],
    });
  }

  return {
    id: 'c-curve',
    name: 'Lévy C-Curve',
    category: 'Fractals',
    mode: 'continuous',
    formula: [
      'Replace every segment (A->B) with an isosceles right triangle apex rotated +45 deg',
      'M = A + 0.5 * (dx - dy, dy + dx)',
    ],
    summary: `Depth ${clampedDepth} -> ${segments.length} segments`,
    steps,
    finalPixels: [],
    finalSegments: segments,
    finalPolygons: [],
    finalPoints: [],
  };
}
