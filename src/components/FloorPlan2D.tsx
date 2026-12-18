import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Boxes, Maximize2, Move, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  distance2D,
  formatLength,
  projectPointToSegment2D,
  snapPoint2D,
} from '../math/transforms';
import { useStudioStore } from '../store/useStudioStore';
import type { SceneFurniture, Vec2 } from '../types/studio';

export const FloorPlan2D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const project = useStudioStore((s) => s.project);
  const activeTool = useStudioStore((s) => s.activeTool);
  const selection = useStudioStore((s) => s.selection);
  const pendingCatalogId = useStudioStore((s) => s.pendingCatalogId);
  const measureLines = useStudioStore((s) => s.measureLines);
  const settings = useStudioStore((s) => s.settings);

  const setSelection = useStudioStore((s) => s.setSelection);
  const setCursorWorld = useStudioStore((s) => s.setCursorWorld);
  const addWall = useStudioStore((s) => s.addWall);
  const addOpening = useStudioStore((s) => s.addOpening);
  const addFurnitureAt = useStudioStore((s) => s.addFurnitureAt);
  const updateFurniture = useStudioStore((s) => s.updateFurniture);
  const addMeasureLine = useStudioStore((s) => s.addMeasureLine);
  const clearMeasureLines = useStudioStore((s) => s.clearMeasureLines);
  const setCustomBoundary = useStudioStore((s) => s.setCustomBoundary);
  const pushHistory = useStudioStore((s) => s.pushHistory);
  const generate3DRoom = useStudioStore((s) => s.generate3DRoom);
  const registerExport2D = useStudioStore((s) => s.registerExport2D);
  const setStatusMessage = useStudioStore((s) => s.setStatusMessage);

  // Pixels per metre & pan offset
  const [scalePx, setScalePx] = useState(68);
  const [pan, setPan] = useState<Vec2>({ x: 0, y: 0 });
  const [hoverWorld, setHoverWorld] = useState<Vec2>({ x: 0, y: 0 });
  const [polyMode, setPolyMode] = useState(false);
  const [polyDraft, setPolyDraft] = useState<Vec2[]>([]);

  const dragRef = useRef<{
    mode:
      | 'none'
      | 'pan'
      | 'draw-wall'
      | 'measure'
      | 'move-furniture'
      | 'rotate-furniture'
      | 'scale-furniture';
    startScreen: Vec2;
    startPan: Vec2;
    startWorld: Vec2;
    currentWorld: Vec2;
    furnitureId?: string;
    initialPos?: Vec2;
    initialScale?: { x: number; z: number };
    historyPushed?: boolean;
  }>({
    mode: 'none',
    startScreen: { x: 0, y: 0 },
    startPan: { x: 0, y: 0 },
    startWorld: { x: 0, y: 0 },
    currentWorld: { x: 0, y: 0 },
  });

  const screenToWorld = useCallback(
    (sx: number, sy: number, width: number, height: number): Vec2 => {
      return {
        x: (sx - width / 2 - pan.x) / scalePx,
        y: (sy - height / 2 - pan.y) / scalePx,
      };
    },
    [pan, scalePx],
  );

  const worldToScreen = useCallback(
    (wx: number, wy: number, width: number, height: number): Vec2 => {
      return {
        x: width / 2 + pan.x + wx * scalePx,
        y: height / 2 + pan.y + wy * scalePx,
      };
    },
    [pan, scalePx],
  );

  // Export 2D Floor Plan as PNG
  useEffect(() => {
    registerExport2D(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.toLowerCase().replace(/\s+/g, '-')}-2d-plan.png`;
      a.click();
      setStatusMessage('Exported 2D floor plan PNG');
    });
    return () => registerExport2D(null);
  }, [project.name, registerExport2D, setStatusMessage]);

  // Hit testing in 2D world coordinates
  const hitTestFurniture = useCallback(
    (wPt: Vec2): SceneFurniture | null => {
      for (let i = project.furniture.length - 1; i >= 0; i--) {
        const f = project.furniture[i];
        const hw = (f.dimensions.width * f.scale.x) / 2;
        const hd = (f.dimensions.depth * f.scale.z) / 2;
        const rad = (-f.rotation.y * Math.PI) / 180;
        const dx = wPt.x - f.position.x;
        const dz = wPt.y - f.position.z;
        const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
        const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
        if (Math.abs(lx) <= hw + 0.08 && Math.abs(lz) <= hd + 0.08) {
          return f;
        }
      }
      return null;
    },
    [project.furniture],
  );

  // Resize & Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const render = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(300, Math.floor(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background
      ctx.fillStyle = '#111318';
      ctx.fillRect(0, 0, w, h);

      // Grid
      if (settings.showGrid) {
        const step = settings.gridSize;
        const minWorld = screenToWorld(0, 0, w, h);
        const maxWorld = screenToWorld(w, h, w, h);
        const startX = Math.floor(minWorld.x / step) * step;
        const endX = Math.ceil(maxWorld.x / step) * step;
        const startY = Math.floor(minWorld.y / step) * step;
        const endY = Math.ceil(maxWorld.y / step) * step;

        for (let gx = startX; gx <= endX; gx += step) {
          const sx = worldToScreen(gx, 0, w, h).x;
          const isMajor = Math.abs(Math.round(gx) - gx) < 0.001;
          ctx.strokeStyle = isMajor
            ? 'rgba(231, 234, 240, 0.11)'
            : 'rgba(231, 234, 240, 0.035)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, h);
          ctx.stroke();
        }
        for (let gy = startY; gy <= endY; gy += step) {
          const sy = worldToScreen(0, gy, w, h).y;
          const isMajor = Math.abs(Math.round(gy) - gy) < 0.001;
          ctx.strokeStyle = isMajor
            ? 'rgba(231, 234, 240, 0.11)'
            : 'rgba(231, 234, 240, 0.035)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(w, sy);
          ctx.stroke();
        }
      }

      // Coordinate Axes
      if (settings.showAxes) {
        const origin = worldToScreen(0, 0, w, h);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(origin.x + 60, origin.y);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)';
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(origin.x, origin.y + 60);
        ctx.stroke();
      }

      // Room Floor Surface
      const room = project.room;
      ctx.save();
      ctx.fillStyle = 'rgba(34, 40, 51, 0.85)';
      if (room.customBoundary && room.customBoundary.length >= 3) {
        ctx.beginPath();
        room.customBoundary.forEach((pt, idx) => {
          const sp = worldToScreen(pt.x, pt.y, w, h);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        ctx.closePath();
        ctx.fill();
      } else {
        const topLeft = worldToScreen(-room.length / 2, -room.width / 2, w, h);
        ctx.fillRect(
          topLeft.x,
          topLeft.y,
          room.length * scalePx,
          room.width * scalePx,
        );
      }
      ctx.restore();

      // Walls
      for (const wall of project.walls) {
        const s = worldToScreen(wall.start.x, wall.start.y, w, h);
        const e = worldToScreen(wall.end.x, wall.end.y, w, h);
        const isWallSel = selection?.kind === 'wall' && selection.id === wall.id;
        ctx.save();
        ctx.strokeStyle = isWallSel ? '#14B8A6' : '#CBD5E1';
        ctx.lineWidth = Math.max(4, wall.thickness * scalePx);
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();

        // Wall length dimension label (always placed outside perimeter)
        if (settings.showMeasurements) {
          const len = distance2D(wall.start, wall.end);
          const mx = (s.x + e.x) / 2;
          const my = (s.y + e.y) / 2;
          const wMidX = (wall.start.x + wall.end.x) / 2;
          const wMidY = (wall.start.y + wall.end.y) / 2;
          const dx = e.x - s.x;
          const dy = e.y - s.y;
          const segLenPx = Math.max(1, Math.hypot(dx, dy));
          let nx = (-dy / segLenPx) * 20;
          let ny = (dx / segLenPx) * 20;
          // Ensure normal points outward from origin (0,0)
          if (nx * wMidX + ny * wMidY < 0) {
            nx = -nx;
            ny = -ny;
          }
          ctx.fillStyle = '#9AA4B2';
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(formatLength(len, settings.units), mx + nx, my + ny);
        }
        ctx.restore();
      }

      // Doors & Windows on Walls
      for (const op of project.openings) {
        const wall = project.walls.find((wl) => wl.id === op.wallId);
        if (!wall) continue;
        const len = distance2D(wall.start, wall.end);
        if (len < 0.01) continue;
        const ux = (wall.end.x - wall.start.x) / len;
        const uy = (wall.end.y - wall.start.y) / len;
        const cx = wall.start.x + ux * op.offset;
        const cy = wall.start.y + uy * op.offset;
        const p1 = worldToScreen(cx - ux * (op.width / 2), cy - uy * (op.width / 2), w, h);
        const p2 = worldToScreen(cx + ux * (op.width / 2), cy + uy * (op.width / 2), w, h);
        const isOpSel = selection?.kind === 'opening' && selection.id === op.id;

        ctx.save();
        // Clear wall gap
        ctx.strokeStyle = '#191D24';
        ctx.lineWidth = Math.max(5, wall.thickness * scalePx + 2);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        if (op.type === 'door') {
          ctx.strokeStyle = isOpSel ? '#14B8A6' : '#F59E0B';
          ctx.lineWidth = 2.2;
          const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          const radiusPx = op.width * scalePx;
          // Door leaf
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(
            p1.x + Math.cos(angle + Math.PI / 2) * radiusPx,
            p1.y + Math.sin(angle + Math.PI / 2) * radiusPx,
          );
          ctx.stroke();
          // Swing arc
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(p1.x, p1.y, radiusPx, angle, angle + Math.PI / 2);
          ctx.stroke();
        } else {
          // Window glass lines
          ctx.strokeStyle = isOpSel ? '#14B8A6' : '#38BDF8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Furniture Footprints
      for (const item of project.furniture) {
        const sp = worldToScreen(item.position.x, item.position.z, w, h);
        const fw = item.dimensions.width * item.scale.x * scalePx;
        const fd = item.dimensions.depth * item.scale.z * scalePx;
        const isSel = selection?.kind === 'furniture' && selection.id === item.id;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate((item.rotation.y * Math.PI) / 180);

        ctx.fillStyle = item.material.color + 'B8';
        ctx.strokeStyle = isSel ? '#14B8A6' : '#94A3B8';
        ctx.lineWidth = isSel ? 2.2 : 1.2;
        ctx.fillRect(-fw / 2, -fd / 2, fw, fd);
        ctx.strokeRect(-fw / 2, -fd / 2, fw, fd);

        // Front orientation indicator tick
        ctx.fillStyle = isSel ? '#14B8A6' : '#E7EAF0';
        ctx.fillRect(-4, fd / 2 - 4, 8, 4);

        // Label inside footprint
        ctx.fillStyle = '#E7EAF0';
        ctx.font = '500 10px "DM Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.name, 0, 0, Math.max(24, fw - 6));

        // Selection Gizmo Handles (Rotate top handle + Resize bottom-right handle)
        if (isSel) {
          ctx.strokeStyle = '#14B8A6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -fd / 2);
          ctx.lineTo(0, -fd / 2 - 18);
          ctx.stroke();
          ctx.fillStyle = '#14B8A6';
          ctx.beginPath();
          ctx.arc(0, -fd / 2 - 18, 5, 0, Math.PI * 2);
          ctx.fill();

          // Resize corner square
          ctx.fillStyle = '#0EA5E9';
          ctx.fillRect(fw / 2 - 5, fd / 2 - 5, 10, 10);
        }
        ctx.restore();
      }

      // Active wall / measure draft preview
      const drag = dragRef.current;
      if (drag.mode === 'draw-wall' || drag.mode === 'measure') {
        const p1 = worldToScreen(drag.startWorld.x, drag.startWorld.y, w, h);
        const p2 = worldToScreen(drag.currentWorld.x, drag.currentWorld.y, w, h);
        ctx.save();
        ctx.strokeStyle = drag.mode === 'draw-wall' ? '#14B8A6' : '#F59E0B';
        ctx.lineWidth = drag.mode === 'draw-wall' ? Math.max(4, project.room.wallThickness * scalePx) : 2;
        ctx.setLineDash(drag.mode === 'measure' ? [5, 4] : []);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        const dist = distance2D(drag.startWorld, drag.currentWorld);
        ctx.fillStyle = '#E7EAF0';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(
          formatLength(dist, settings.units),
          (p1.x + p2.x) / 2,
          (p1.y + p2.y) / 2 - 10,
        );
        ctx.restore();
      }

      // Saved measure lines
      for (const m of measureLines) {
        const p1 = worldToScreen(m.start.x, m.start.y, w, h);
        const p2 = worldToScreen(m.end.x, m.end.y, w, h);
        ctx.save();
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText(
          formatLength(distance2D(m.start, m.end), settings.units),
          (p1.x + p2.x) / 2,
          (p1.y + p2.y) / 2 - 8,
        );
        ctx.restore();
      }

      // Custom boundary polygon draft
      if (polyMode && polyDraft.length > 0) {
        ctx.save();
        ctx.strokeStyle = '#14B8A6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        polyDraft.forEach((pt, idx) => {
          const sp = worldToScreen(pt.x, pt.y, w, h);
          if (idx === 0) ctx.moveTo(sp.x, sp.y);
          else ctx.lineTo(sp.x, sp.y);
        });
        const curSp = worldToScreen(hoverWorld.x, hoverWorld.y, w, h);
        ctx.lineTo(curSp.x, curSp.y);
        ctx.stroke();
        polyDraft.forEach((pt) => {
          const sp = worldToScreen(pt.x, pt.y, w, h);
          ctx.fillStyle = '#14B8A6';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      ctx.restore();
    };

    const rafId = requestAnimationFrame(render);
    const onResize = () => requestAnimationFrame(render);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [
    project,
    selection,
    settings,
    scalePx,
    pan,
    measureLines,
    polyMode,
    polyDraft,
    hoverWorld,
    screenToWorld,
    worldToScreen,
  ]);

  const getLocalEventPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      sx: e.clientX - rect.left,
      sy: e.clientY - rect.top,
      w: rect.width,
      h: rect.height,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { sx, sy, w, h } = getLocalEventPoint(e);
    const rawWorld = screenToWorld(sx, sy, w, h);
    const snapped = snapPoint2D(rawWorld, settings.gridSize, settings.snapToGrid);

    // Right click or middle click -> Pan
    if (e.button === 2 || e.button === 1 || activeTool === 'camera') {
      dragRef.current = {
        mode: 'pan',
        startScreen: { x: e.clientX, y: e.clientY },
        startPan: { ...pan },
        startWorld: rawWorld,
        currentWorld: rawWorld,
      };
      return;
    }

    if (polyMode) {
      if (polyDraft.length >= 3 && distance2D(snapped, polyDraft[0]) < 0.35) {
        setCustomBoundary(polyDraft);
        setPolyDraft([]);
        setPolyMode(false);
        return;
      }
      setPolyDraft((prev) => [...prev, snapped]);
      return;
    }

    if (activeTool === 'draw-wall') {
      dragRef.current = {
        mode: 'draw-wall',
        startScreen: { x: e.clientX, y: e.clientY },
        startPan: { ...pan },
        startWorld: snapped,
        currentWorld: snapped,
      };
      return;
    }

    if (activeTool === 'measure') {
      dragRef.current = {
        mode: 'measure',
        startScreen: { x: e.clientX, y: e.clientY },
        startPan: { ...pan },
        startWorld: snapped,
        currentWorld: snapped,
      };
      return;
    }

    if (activeTool === 'add-door' || activeTool === 'add-window') {
      let bestWallId: string | null = null;
      let bestDist = 0.65;
      let bestOffset = 0;
      for (const wall of project.walls) {
        const res = projectPointToSegment2D(rawWorld, wall.start, wall.end);
        if (res.distance < bestDist && res.wallLength > 0.6) {
          bestDist = res.distance;
          bestWallId = wall.id;
          bestOffset = res.offsetAlongWall;
        }
      }
      if (bestWallId) {
        addOpening({
          wallId: bestWallId,
          type: activeTool === 'add-door' ? 'door' : 'window',
          offset: Number(bestOffset.toFixed(2)),
          width: activeTool === 'add-door' ? 0.92 : 1.4,
          height: activeTool === 'add-door' ? 2.1 : 1.25,
          sillHeight: activeTool === 'add-door' ? 0 : 0.9,
          color: activeTool === 'add-door' ? '#7C5438' : '#BAE6FD',
        });
      } else {
        setStatusMessage('Click directly on a wall to place a door or window');
      }
      return;
    }

    if (activeTool === 'add-furniture') {
      addFurnitureAt(pendingCatalogId, { x: snapped.x, y: 0, z: snapped.y }, 0);
      return;
    }

    // Check if clicking Rotate or Resize handle of currently selected furniture
    if (selection?.kind === 'furniture') {
      const selItem = project.furniture.find((f) => f.id === selection.id);
      if (selItem) {
        const sp = worldToScreen(selItem.position.x, selItem.position.z, w, h);
        const fw = selItem.dimensions.width * selItem.scale.x * scalePx;
        const fd = selItem.dimensions.depth * selItem.scale.z * scalePx;
        const rad = (selItem.rotation.y * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);

        // Rotate handle in screen coords
        const rotHandleX = sp.x + (0 * cos - (-fd / 2 - 18) * sin);
        const rotHandleY = sp.y + (0 * sin + (-fd / 2 - 18) * cos);
        if (Math.hypot(sx - rotHandleX, sy - rotHandleY) < 12 || activeTool === 'rotate') {
          dragRef.current = {
            mode: 'rotate-furniture',
            startScreen: { x: e.clientX, y: e.clientY },
            startPan: { ...pan },
            startWorld: rawWorld,
            currentWorld: rawWorld,
            furnitureId: selItem.id,
            historyPushed: false,
          };
          return;
        }

        // Scale handle in screen coords
        const scaleHandleX = sp.x + ((fw / 2) * cos - (fd / 2) * sin);
        const scaleHandleY = sp.y + ((fw / 2) * sin + (fd / 2) * cos);
        if (Math.hypot(sx - scaleHandleX, sy - scaleHandleY) < 12 || activeTool === 'scale') {
          dragRef.current = {
            mode: 'scale-furniture',
            startScreen: { x: e.clientX, y: e.clientY },
            startPan: { ...pan },
            startWorld: rawWorld,
            currentWorld: rawWorld,
            furnitureId: selItem.id,
            initialScale: { x: selItem.scale.x, z: selItem.scale.z },
            historyPushed: false,
          };
          return;
        }
      }
    }

    // Hit test furniture
    const hitFurn = hitTestFurniture(rawWorld);
    if (hitFurn) {
      setSelection({ kind: 'furniture', id: hitFurn.id });
      dragRef.current = {
        mode: activeTool === 'rotate' ? 'rotate-furniture' : activeTool === 'scale' ? 'scale-furniture' : 'move-furniture',
        startScreen: { x: e.clientX, y: e.clientY },
        startPan: { ...pan },
        startWorld: rawWorld,
        currentWorld: rawWorld,
        furnitureId: hitFurn.id,
        initialPos: { x: hitFurn.position.x, y: hitFurn.position.z },
        initialScale: { x: hitFurn.scale.x, z: hitFurn.scale.z },
        historyPushed: false,
      };
      return;
    }

    // Hit test openings
    for (const op of project.openings) {
      const wall = project.walls.find((wl) => wl.id === op.wallId);
      if (!wall) continue;
      const len = distance2D(wall.start, wall.end);
      if (len < 0.01) continue;
      const ux = (wall.end.x - wall.start.x) / len;
      const uy = (wall.end.y - wall.start.y) / len;
      const ox = wall.start.x + ux * op.offset;
      const oy = wall.start.y + uy * op.offset;
      if (Math.hypot(rawWorld.x - ox, rawWorld.y - oy) < op.width / 2 + 0.15) {
        setSelection({ kind: 'opening', id: op.id });
        return;
      }
    }

    // Hit test walls
    for (const wall of project.walls) {
      const res = projectPointToSegment2D(rawWorld, wall.start, wall.end);
      if (res.distance < wall.thickness / 2 + 0.15) {
        setSelection({ kind: 'wall', id: wall.id });
        return;
      }
    }

    setSelection({ kind: 'room' });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { sx, sy, w, h } = getLocalEventPoint(e);
    const rawWorld = screenToWorld(sx, sy, w, h);
    const snapped = snapPoint2D(rawWorld, settings.gridSize, settings.snapToGrid);
    setHoverWorld(snapped);
    setCursorWorld({ x: Number(snapped.x.toFixed(2)), y: 0, z: Number(snapped.y.toFixed(2)) });

    const drag = dragRef.current;
    if (drag.mode === 'none') return;

    if (drag.mode === 'pan') {
      setPan({
        x: drag.startPan.x + (e.clientX - drag.startScreen.x),
        y: drag.startPan.y + (e.clientY - drag.startScreen.y),
      });
      return;
    }

    if (drag.mode === 'draw-wall' || drag.mode === 'measure') {
      drag.currentWorld = snapped;
      setHoverWorld({ ...snapped });
      return;
    }

    if (drag.mode === 'move-furniture' && drag.furnitureId && drag.initialPos) {
      if (!drag.historyPushed) {
        pushHistory();
        drag.historyPushed = true;
      }
      const dx = rawWorld.x - drag.startWorld.x;
      const dy = rawWorld.y - drag.startWorld.y;
      const nextPt = snapPoint2D(
        { x: drag.initialPos.x + dx, y: drag.initialPos.y + dy },
        settings.gridSize,
        settings.snapToGrid,
      );
      const curr = project.furniture.find((f) => f.id === drag.furnitureId);
      if (curr) {
        updateFurniture(curr.id, {
          position: { ...curr.position, x: nextPt.x, z: nextPt.y },
        });
      }
      return;
    }

    if (drag.mode === 'rotate-furniture' && drag.furnitureId) {
      if (!drag.historyPushed) {
        pushHistory();
        drag.historyPushed = true;
      }
      const curr = project.furniture.find((f) => f.id === drag.furnitureId);
      if (curr) {
        const angleRad = Math.atan2(
          rawWorld.y - curr.position.z,
          rawWorld.x - curr.position.x,
        );
        const deg = Math.round(((angleRad * 180) / Math.PI + 90) / 5) * 5;
        updateFurniture(curr.id, {
          rotation: { ...curr.rotation, y: deg },
        });
      }
      return;
    }

    if (drag.mode === 'scale-furniture' && drag.furnitureId && drag.initialScale) {
      if (!drag.historyPushed) {
        pushHistory();
        drag.historyPushed = true;
      }
      const curr = project.furniture.find((f) => f.id === drag.furnitureId);
      if (curr) {
        const distStart = Math.max(
          0.2,
          Math.hypot(
            drag.startWorld.x - curr.position.x,
            drag.startWorld.y - curr.position.z,
          ),
        );
        const distNow = Math.max(
          0.2,
          Math.hypot(rawWorld.x - curr.position.x, rawWorld.y - curr.position.z),
        );
        const ratio = Math.max(0.4, Math.min(3.0, distNow / distStart));
        updateFurniture(curr.id, {
          scale: {
            x: Number((drag.initialScale.x * ratio).toFixed(2)),
            y: curr.scale.y,
            z: Number((drag.initialScale.z * ratio).toFixed(2)),
          },
        });
      }
    }
  };

  const handleMouseUp = () => {
    const drag = dragRef.current;
    if (drag.mode === 'draw-wall') {
      addWall(drag.startWorld, drag.currentWorld);
    } else if (drag.mode === 'measure') {
      if (distance2D(drag.startWorld, drag.currentWorld) > 0.1) {
        addMeasureLine(drag.startWorld, drag.currentWorld);
      }
    }
    dragRef.current.mode = 'none';
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    setScalePx((prev) => Math.max(24, Math.min(180, prev * factor)));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const catalogId = e.dataTransfer.getData('text/plain');
    if (!catalogId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const rawWorld = screenToWorld(sx, sy, rect.width, rect.height);
    const snapped = snapPoint2D(rawWorld, settings.gridSize, settings.snapToGrid);
    addFurnitureAt(catalogId, { x: snapped.x, y: 0, z: snapped.y }, 0);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#111318] overflow-hidden select-none"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <canvas
        ref={canvasRef}
        data-testid="floorplan-2d-canvas"
        className="w-full h-full block cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={(e) => e.preventDefault()}
        onWheel={handleWheel}
      />

      {/* Top-Left 2D Floor Plan Action Strip */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 z-10">
        <button
          type="button"
          onClick={() => {
            setPolyMode((p) => !p);
            setPolyDraft([]);
          }}
          className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            polyMode
              ? 'bg-[#14B8A6] text-[#111318] border-[#14B8A6]'
              : 'bg-[#191D24] text-[#E7EAF0] border-[#E7EAF0]/10 hover:bg-[#222833]'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          {polyMode ? 'Click Vertices (Close at Start)' : 'Custom Room Boundary'}
        </button>

        {polyMode && polyDraft.length >= 3 && (
          <button
            type="button"
            onClick={() => {
              setCustomBoundary(polyDraft);
              setPolyDraft([]);
              setPolyMode(false);
            }}
            className="px-3 py-1.5 text-xs font-medium rounded bg-[#0EA5E9] text-[#111318] hover:bg-[#38BDF8] whitespace-nowrap shrink-0"
          >
            Finish Polygon ({polyDraft.length} pts)
          </button>
        )}

        {measureLines.length > 0 && (
          <button
            type="button"
            onClick={clearMeasureLines}
            className="px-2.5 py-1.5 text-xs font-medium rounded bg-[#191D24] text-[#9AA4B2] border border-[#E7EAF0]/10 hover:text-[#E7EAF0] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Measures
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setPan({ x: 0, y: 0 });
            setScalePx(68);
          }}
          className="px-2.5 py-1.5 text-xs font-medium rounded bg-[#191D24] text-[#9AA4B2] border border-[#E7EAF0]/10 hover:text-[#E7EAF0] flex items-center gap-1 whitespace-nowrap shrink-0"
          title="Reset 2D View"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Fit View
        </button>
      </div>

      {/* Top-Right Primary 2D-to-3D Conversion CTA */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <div className="px-2.5 py-1.5 rounded bg-[#191D24] border border-[#E7EAF0]/10 text-xs text-[#9AA4B2] font-mono-tabular hidden sm:flex items-center gap-2">
          <Move className="w-3.5 h-3.5 text-[#14B8A6]" />
          <span>
            {hoverWorld.x.toFixed(2)}m, {hoverWorld.y.toFixed(2)}m
          </span>
          <span className="text-[#E7EAF0]/20">|</span>
          <Maximize2 className="w-3.5 h-3.5" />
          <span>{Math.round((scalePx / 68) * 100)}%</span>
        </div>

        <button
          type="button"
          onClick={generate3DRoom}
          className="px-4 py-2 text-xs font-semibold rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
        >
          <Boxes className="w-4 h-4" />
          Generate 3D Room
        </button>
      </div>
    </div>
  );
};
