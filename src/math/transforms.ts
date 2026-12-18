import type { KeyframeEntry, Vec2, Vec3 } from '../types/studio';

export type Matrix4 = [
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
];

export type Matrix3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function identityMatrix4(): Matrix4 {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
}

export function translationMatrix4(tx: number, ty: number, tz: number): Matrix4 {
  return [
    [1, 0, 0, tx],
    [0, 1, 0, ty],
    [0, 0, 1, tz],
    [0, 0, 0, 1],
  ];
}

export function scalingMatrix4(sx: number, sy: number, sz: number): Matrix4 {
  return [
    [sx, 0, 0, 0],
    [0, sy, 0, 0],
    [0, 0, sz, 0],
    [0, 0, 0, 1],
  ];
}

export function rotationXMatrix4(deg: number): Matrix4 {
  const rad = degToRad(deg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    [1, 0, 0, 0],
    [0, c, -s, 0],
    [0, s, c, 0],
    [0, 0, 0, 1],
  ];
}

export function rotationYMatrix4(deg: number): Matrix4 {
  const rad = degToRad(deg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    [c, 0, s, 0],
    [0, 1, 0, 0],
    [-s, 0, c, 0],
    [0, 0, 0, 1],
  ];
}

export function rotationZMatrix4(deg: number): Matrix4 {
  const rad = degToRad(deg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    [c, -s, 0, 0],
    [s, c, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ];
}

export function multiplyMatrix4(a: Matrix4, b: Matrix4): Matrix4 {
  const out = identityMatrix4();
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += a[i][k] * b[k][j];
      }
      out[i][j] = Math.abs(sum) < 1e-10 ? 0 : sum;
    }
  }
  return out;
}

export function composeRotationMatrix4(rotDeg: Vec3): Matrix4 {
  const rx = rotationXMatrix4(rotDeg.x);
  const ry = rotationYMatrix4(rotDeg.y);
  const rz = rotationZMatrix4(rotDeg.z);
  // XYZ Euler order: R = Rz * Ry * Rx
  return multiplyMatrix4(rz, multiplyMatrix4(ry, rx));
}

export function composeTransformMatrix4(
  position: Vec3,
  rotationDeg: Vec3,
  scale: Vec3,
): {
  translation: Matrix4;
  rotation: Matrix4;
  scaling: Matrix4;
  composite: Matrix4;
} {
  const translation = translationMatrix4(position.x, position.y, position.z);
  const rotation = composeRotationMatrix4(rotationDeg);
  const scaling = scalingMatrix4(scale.x, scale.y, scale.z);
  // M = T * R * S
  const composite = multiplyMatrix4(translation, multiplyMatrix4(rotation, scaling));
  return { translation, rotation, scaling, composite };
}

export function transformPoint3D(m: Matrix4, p: Vec3): Vec3 {
  const w = m[3][0] * p.x + m[3][1] * p.y + m[3][2] * p.z + m[3][3] || 1;
  return {
    x: (m[0][0] * p.x + m[0][1] * p.y + m[0][2] * p.z + m[0][3]) / w,
    y: (m[1][0] * p.x + m[1][1] * p.y + m[1][2] * p.z + m[1][3]) / w,
    z: (m[2][0] * p.x + m[2][1] * p.y + m[2][2] * p.z + m[2][3]) / w,
  };
}

// 2D Homogeneous Transformations (3x3)
export function composeTransformMatrix2D(
  tx: number,
  ty: number,
  angleDeg: number,
  sx: number,
  sy: number,
): Matrix3 {
  const rad = degToRad(angleDeg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [
    [c * sx, -s * sy, tx],
    [s * sx, c * sy, ty],
    [0, 0, 1],
  ];
}

export function transformPoint2D(m: Matrix3, p: Vec2): Vec2 {
  return {
    x: m[0][0] * p.x + m[0][1] * p.y + m[0][2],
    y: m[1][0] * p.x + m[1][1] * p.y + m[1][2],
  };
}

// Grid & Geometry Helpers
export function snapValue(val: number, gridSize: number): number {
  if (gridSize <= 0) return val;
  return Math.round(val / gridSize) * gridSize;
}

export function snapPoint2D(p: Vec2, gridSize: number, enabled: boolean): Vec2 {
  if (!enabled) return p;
  return {
    x: Number(snapValue(p.x, gridSize).toFixed(4)),
    y: Number(snapValue(p.y, gridSize).toFixed(4)),
  };
}

export function distance2D(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function projectPointToSegment2D(
  point: Vec2,
  segStart: Vec2,
  segEnd: Vec2,
): { closest: Vec2; distance: number; offsetAlongWall: number; wallLength: number } {
  const dx = segEnd.x - segStart.x;
  const dy = segEnd.y - segStart.y;
  const lenSq = dx * dx + dy * dy;
  const wallLength = Math.sqrt(lenSq);
  if (lenSq < 1e-8) {
    return {
      closest: { ...segStart },
      distance: distance2D(point, segStart),
      offsetAlongWall: 0,
      wallLength: 0,
    };
  }
  const t = Math.max(
    0,
    Math.min(1, ((point.x - segStart.x) * dx + (point.y - segStart.y) * dy) / lenSq),
  );
  const closest = {
    x: segStart.x + t * dx,
    y: segStart.y + t * dy,
  };
  return {
    closest,
    distance: distance2D(point, closest),
    offsetAlongWall: t * wallLength,
    wallLength,
  };
}

// RGB <-> HSV <-> HEX Color Models
export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) || 0;
    const g = parseInt(cleaned[1] + cleaned[1], 16) || 0;
    const b = parseInt(cleaned[2] + cleaned[2], 16) || 0;
    return { r, g, b };
  }
  if (cleaned.length === 6) {
    const num = parseInt(cleaned, 16);
    if (!Number.isNaN(num)) {
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
      };
    }
  }
  return { r: 255, g: 255, b: 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsv(
  r: number,
  g: number,
  b: number,
): { h: number; s: number; v: number } {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta > 1e-6) {
    if (max === rn) {
      h = 60 * (((gn - bn) / delta) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / delta + 2);
    } else {
      h = 60 * ((rn - gn) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;

  return {
    h: Math.round(h),
    s: Math.round(s),
    v: Math.round(v),
  };
}

export function hsvToRgb(
  h: number,
  s: number,
  v: number,
): { r: number; g: number; b: number } {
  const hn = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const vn = clamp(v, 0, 100) / 100;

  const c = vn * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = vn - c;

  let rp = 0;
  let gp = 0;
  let bp = 0;

  if (hn < 60) {
    rp = c;
    gp = x;
  } else if (hn < 120) {
    rp = x;
    gp = c;
  } else if (hn < 180) {
    gp = c;
    bp = x;
  } else if (hn < 240) {
    gp = x;
    bp = c;
  } else if (hn < 300) {
    rp = x;
    bp = c;
  } else {
    rp = c;
    bp = x;
  }

  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

// Tweening & Keyframe Interpolation
export function applyEasing(
  t: number,
  easing: 'linear' | 'easeInOut' | 'easeOut',
): number {
  const u = clamp(t, 0, 1);
  if (easing === 'easeInOut') {
    return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  }
  if (easing === 'easeOut') {
    return 1 - Math.pow(1 - u, 3);
  }
  return u;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function interpolateKeyframes(
  keyframes: KeyframeEntry[],
  objectId: string,
  currentTime: number,
): { position: Vec3; rotation: Vec3; scale: Vec3 } | null {
  const frames = keyframes
    .filter((k) => k.objectId === objectId)
    .sort((a, b) => a.time - b.time);

  if (frames.length === 0) return null;
  if (currentTime <= frames[0].time) {
    return {
      position: { ...frames[0].position },
      rotation: { ...frames[0].rotation },
      scale: { ...frames[0].scale },
    };
  }
  const last = frames[frames.length - 1];
  if (currentTime >= last.time) {
    return {
      position: { ...last.position },
      rotation: { ...last.rotation },
      scale: { ...last.scale },
    };
  }

  for (let i = 0; i < frames.length - 1; i++) {
    const f0 = frames[i];
    const f1 = frames[i + 1];
    if (currentTime >= f0.time && currentTime <= f1.time) {
      const span = Math.max(1e-6, f1.time - f0.time);
      const rawT = (currentTime - f0.time) / span;
      const easedT = applyEasing(rawT, f1.easing);
      return {
        position: lerpVec3(f0.position, f1.position, easedT),
        rotation: lerpVec3(f0.rotation, f1.rotation, easedT),
        scale: lerpVec3(f0.scale, f1.scale, easedT),
      };
    }
  }
  return null;
}

// 3D Cubic Bezier Evaluation for Smooth Camera Walkthrough
export function evaluateCubicBezier3D(
  p0: Vec3,
  p1: Vec3,
  p2: Vec3,
  p3: Vec3,
  t: number,
): Vec3 {
  const u = clamp(t, 0, 1);
  const uu = 1 - u;
  const b0 = uu * uu * uu;
  const b1 = 3 * uu * uu * u;
  const b2 = 3 * uu * u * u;
  const b3 = u * u * u;
  return {
    x: b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
    y: b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y,
    z: b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z,
  };
}

export function formatLength(metres: number, units: 'm' | 'cm' | 'ft'): string {
  if (units === 'cm') return `${(metres * 100).toFixed(0)} cm`;
  if (units === 'ft') return `${(metres * 3.28084).toFixed(2)} ft`;
  return `${metres.toFixed(2)} m`;
}
