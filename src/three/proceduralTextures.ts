import * as THREE from 'three';
import type { MaterialType } from '../types/studio';

export const isSoftwareGl: boolean = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();

interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, TexturePair>();

function createCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeat = 2,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = isSoftwareGl ? 1 : 8;
  tex.needsUpdate = true;
  return tex;
}

export function getProceduralMaterialTextures(
  type: MaterialType,
  repeat = 2,
): TexturePair {
  const key = `${type}-${repeat}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const [albedoCanvas, aCtx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  // Neutral white-tinted base so material.color tints cleanly without darkening
  aCtx.fillStyle = '#F5F5F5';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (type === 'wood') {
    const plankCount = 4;
    const plankH = size / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const y0 = p * plankH;
      const shade = 228 + ((p * 17) % 22);
      aCtx.fillStyle = `rgb(${shade},${shade - 4},${shade - 10})`;
      aCtx.fillRect(0, y0, size, plankH - 2);
      // Plank seam
      aCtx.fillStyle = '#B8B0A6';
      aCtx.fillRect(0, y0 + plankH - 2, size, 2);
      bCtx.fillStyle = '#303030';
      bCtx.fillRect(0, y0 + plankH - 2, size, 2);

      // Grain streaks
      for (let g = 0; g < 18; g++) {
        const gy = y0 + 4 + ((g * 7 + p * 11) % (plankH - 6));
        aCtx.fillStyle = g % 2 === 0 ? 'rgba(120,90,60,0.12)' : 'rgba(255,255,255,0.08)';
        aCtx.fillRect(0, gy, size, 1.5);
        bCtx.fillStyle = g % 2 === 0 ? '#747474' : '#8E8E8E';
        bCtx.fillRect(0, gy, size, 1.5);
      }
    }
  } else if (type === 'marble') {
    aCtx.fillStyle = '#FAFAFA';
    aCtx.fillRect(0, 0, size, size);
    for (let v = 0; v < 9; v++) {
      aCtx.strokeStyle = v % 2 === 0 ? 'rgba(140,150,165,0.22)' : 'rgba(180,185,195,0.16)';
      aCtx.lineWidth = v % 3 === 0 ? 2.2 : 1.1;
      aCtx.beginPath();
      let y = (v * 31) % size;
      aCtx.moveTo(0, y);
      for (let x = 16; x <= size; x += 16) {
        y += Math.sin(x * 0.04 + v * 1.7) * 9;
        aCtx.lineTo(x, y);
      }
      aCtx.stroke();

      bCtx.strokeStyle = '#707070';
      bCtx.lineWidth = 1;
      bCtx.stroke();
    }
  } else if (type === 'granite') {
    aCtx.fillStyle = '#EAECEF';
    aCtx.fillRect(0, 0, size, size);
    // Deterministic mineral flecks
    for (let i = 0; i < 650; i++) {
      const x = (i * 73 + 19) % size;
      const y = (i * 137 + 43) % size;
      const r = 1 + (i % 3);
      const tone = i % 3 === 0 ? '#9CA3AF' : i % 3 === 1 ? '#CBD5E1' : '#64748B';
      aCtx.fillStyle = tone;
      aCtx.fillRect(x, y, r, r);
      bCtx.fillStyle = i % 2 === 0 ? '#959595' : '#6C6C6C';
      bCtx.fillRect(x, y, r, r);
    }
  } else if (type === 'ceramic') {
    const tiles = 4;
    const step = size / tiles;
    aCtx.fillStyle = '#F8FAFC';
    aCtx.fillRect(0, 0, size, size);
    aCtx.strokeStyle = '#CBD5E1';
    aCtx.lineWidth = 3;
    bCtx.strokeStyle = '#383838';
    bCtx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      const pos = i * step;
      aCtx.beginPath();
      aCtx.moveTo(pos, 0);
      aCtx.lineTo(pos, size);
      aCtx.moveTo(0, pos);
      aCtx.lineTo(size, pos);
      aCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(pos, 0);
      bCtx.lineTo(pos, size);
      bCtx.moveTo(0, pos);
      bCtx.lineTo(size, pos);
      bCtx.stroke();
    }
  } else if (type === 'fabric') {
    aCtx.fillStyle = '#F1F5F9';
    aCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      aCtx.fillStyle = y % 8 === 0 ? 'rgba(100,116,139,0.12)' : 'rgba(255,255,255,0.08)';
      aCtx.fillRect(0, y, size, 2);
      bCtx.fillStyle = y % 8 === 0 ? '#6E6E6E' : '#929292';
      bCtx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 4) {
      aCtx.fillStyle = x % 8 === 0 ? 'rgba(100,116,139,0.10)' : 'rgba(255,255,255,0.06)';
      aCtx.fillRect(x, 0, 2, size);
    }
  } else if (type === 'metal') {
    aCtx.fillStyle = '#F1F5F9';
    aCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      const alpha = ((y * 13) % 10) * 0.012;
      aCtx.fillStyle = `rgba(148,163,184,${alpha})`;
      aCtx.fillRect(0, y, size, 1);
      bCtx.fillStyle = y % 4 === 0 ? '#787878' : '#888888';
      bCtx.fillRect(0, y, size, 1);
    }
  } else if (type === 'concrete') {
    aCtx.fillStyle = '#EDF0F4';
    aCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 420; i++) {
      const x = (i * 89 + 7) % size;
      const y = (i * 53 + 29) % size;
      const s = 2 + (i % 4);
      aCtx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.12)' : 'rgba(255,255,255,0.1)';
      aCtx.fillRect(x, y, s, s);
      bCtx.fillStyle = i % 2 === 0 ? '#727272' : '#8E8E8E';
      bCtx.fillRect(x, y, s, s);
    }
  }

  const pair: TexturePair = {
    map: finalizeTexture(albedoCanvas, true, repeat),
    bumpMap: finalizeTexture(bumpCanvas, false, repeat),
  };
  textureCache.set(key, pair);
  return pair;
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const key = 'radial-contact-shadow';
  const existing = textureCache.get(key);
  if (existing) return existing.map;

  const [canvas, ctx] = createCanvas(128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.48)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.18)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, { map: tex, bumpMap: tex });
  return tex;
}
