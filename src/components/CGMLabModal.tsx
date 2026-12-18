import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  AlgorithmResult,
  CGMAlgorithmId,
  CGMCategory,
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
} from '../math/cgmAlgorithms';
import { useStudioStore } from '../store/useStudioStore';

const ALGO_LIST: Array<{
  id: CGMAlgorithmId;
  label: string;
  category: CGMCategory;
}> = [
  { id: 'dda', label: 'DDA Line Drawing', category: 'Primitives' },
  { id: 'bresenham', label: 'Bresenham Line Drawing', category: 'Primitives' },
  { id: 'midpoint-circle', label: 'Midpoint Circle', category: 'Primitives' },
  { id: 'midpoint-ellipse', label: 'Midpoint Ellipse', category: 'Primitives' },
  { id: 'boundary-fill', label: 'Boundary Fill', category: 'Filling' },
  { id: 'flood-fill', label: 'Flood Fill', category: 'Filling' },
  { id: 'scanline-fill', label: 'Scan-Line Polygon Fill', category: 'Filling' },
  { id: 'cohen-sutherland', label: 'Cohen-Sutherland Clipping', category: 'Clipping' },
  { id: 'liang-barsky', label: 'Liang-Barsky Clipping', category: 'Clipping' },
  { id: 'sutherland-hodgman', label: 'Sutherland-Hodgman Clipping', category: 'Clipping' },
  { id: 'bezier', label: 'Bézier Curve', category: 'Curves' },
  { id: 'b-spline', label: 'B-Spline Curve', category: 'Curves' },
  { id: 'cubic-spline', label: 'Cubic Spline Interpolation', category: 'Curves' },
  { id: 'koch', label: 'Koch Snowflake', category: 'Fractals' },
  { id: 'sierpinski', label: 'Sierpinski Triangle', category: 'Fractals' },
  { id: 'dragon', label: 'Dragon Curve', category: 'Fractals' },
  { id: 'c-curve', label: 'Lévy C-Curve', category: 'Fractals' },
];

export const CGMLabModal: React.FC = () => {
  const cgmLabOpen = useStudioStore((s) => s.cgmLabOpen);
  const setCgmLabOpen = useStudioStore((s) => s.setCgmLabOpen);

  const [selectedCategory, setSelectedCategory] = useState<CGMCategory>('Primitives');
  const [algoId, setAlgoId] = useState<CGMAlgorithmId>('bresenham');

  // Algorithm Parameters
  const [lineParams, setLineParams] = useState({ x1: 3, y1: 5, x2: 27, y2: 22 });
  const [circleParams, setCircleParams] = useState({ xc: 16, yc: 16, r: 10 });
  const [ellipseParams, setEllipseParams] = useState({ xc: 16, yc: 16, rx: 12, ry: 7 });
  const [seedParams, setSeedParams] = useState({ x: 12, y: 12 });
  const [clipLineParams, setClipLineParams] = useState({
    x1: 45,
    y1: 55,
    x2: 435,
    y2: 310,
    xmin: 110,
    ymin: 95,
    xmax: 370,
    ymax: 265,
  });
  const [curveSegments, setCurveSegments] = useState(40);
  const [fractalDepth, setFractalDepth] = useState(3);

  // Playback state
  const [stepIdx, setStepIdx] = useState(9999);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const result: AlgorithmResult = useMemo(() => {
    switch (algoId) {
      case 'dda':
        return runDDALine(lineParams.x1, lineParams.y1, lineParams.x2, lineParams.y2);
      case 'bresenham':
        return runBresenhamLine(lineParams.x1, lineParams.y1, lineParams.x2, lineParams.y2);
      case 'midpoint-circle':
        return runMidpointCircle(circleParams.xc, circleParams.yc, circleParams.r);
      case 'midpoint-ellipse':
        return runMidpointEllipse(
          ellipseParams.xc,
          ellipseParams.yc,
          ellipseParams.rx,
          ellipseParams.ry,
        );
      case 'boundary-fill':
        return runBoundaryFill(seedParams.x, seedParams.y, 4);
      case 'flood-fill':
        return runFloodFill(seedParams.x, seedParams.y);
      case 'scanline-fill':
        return runScanLinePolygonFill();
      case 'cohen-sutherland':
        return runCohenSutherland(
          clipLineParams.x1,
          clipLineParams.y1,
          clipLineParams.x2,
          clipLineParams.y2,
          clipLineParams.xmin,
          clipLineParams.ymin,
          clipLineParams.xmax,
          clipLineParams.ymax,
        );
      case 'liang-barsky':
        return runLiangBarsky(
          clipLineParams.x1,
          clipLineParams.y1,
          clipLineParams.x2,
          clipLineParams.y2,
          clipLineParams.xmin,
          clipLineParams.ymin,
          clipLineParams.xmax,
          clipLineParams.ymax,
        );
      case 'sutherland-hodgman':
        return runSutherlandHodgman(
          undefined,
          clipLineParams.xmin,
          clipLineParams.ymin,
          clipLineParams.xmax,
          clipLineParams.ymax,
        );
      case 'bezier':
        return runBezierCurve(undefined, curveSegments);
      case 'b-spline':
        return runBSplineCurve(undefined, Math.max(6, Math.round(curveSegments / 3)));
      case 'cubic-spline':
        return runCubicSplineInterpolation(undefined, Math.max(6, Math.round(curveSegments / 3)));
      case 'koch':
        return runKochSnowflake(fractalDepth);
      case 'sierpinski':
        return runSierpinskiTriangle(fractalDepth);
      case 'dragon':
        return runDragonCurve(Math.min(11, Math.max(1, fractalDepth + 4)));
      case 'c-curve':
        return runCCurve(Math.min(11, Math.max(1, fractalDepth + 4)));
    }
  }, [
    algoId,
    lineParams,
    circleParams,
    ellipseParams,
    seedParams,
    clipLineParams,
    curveSegments,
    fractalDepth,
  ]);

  const maxStep = Math.max(0, result.steps.length - 1);
  const clampedStep = Math.min(stepIdx, maxStep);

  // Reset playback when algorithm changes
  useEffect(() => {
    setIsAutoPlaying(false);
    setStepIdx(result.steps.length - 1);
  }, [algoId, result.steps.length]);

  // Auto-play timer
  useEffect(() => {
    if (!isAutoPlaying) return;
    const delay = result.mode === 'grid' && result.steps.length > 60 ? 28 : 220;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= maxStep) {
          setIsAutoPlaying(false);
          return maxStep;
        }
        return prev + 1;
      });
    }, delay);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, maxStep, result.mode, result.steps.length]);

  // Render algorithm output onto HTML5 Canvas
  useEffect(() => {
    if (!cgmLabOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 360;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0D1016';
    ctx.fillRect(0, 0, W, H);

    if (result.mode === 'grid') {
      const gridN = result.gridSize ?? 32;
      const cell = Math.min(W, H) / gridN;
      const offX = (W - gridN * cell) / 2;
      const offY = (H - gridN * cell) / 2;

      // Grid cells
      ctx.strokeStyle = 'rgba(231,234,240,0.08)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i <= gridN; i++) {
        ctx.beginPath();
        ctx.moveTo(offX + i * cell, offY);
        ctx.lineTo(offX + i * cell, offY + gridN * cell);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(offX, offY + i * cell);
        ctx.lineTo(offX + gridN * cell, offY + i * cell);
        ctx.stroke();
      }

      // Draw static boundary pixels first for filling algorithms
      if (result.category === 'Filling') {
        for (const p of result.finalPixels) {
          if (p.color === '#E7EAF0' || p.color === '#64748B') {
            ctx.fillStyle = p.color;
            ctx.fillRect(
              offX + p.x * cell + 0.5,
              offY + (gridN - 1 - p.y) * cell + 0.5,
              cell - 1,
              cell - 1,
            );
          }
        }
      }

      // Plot accumulated pixels up to clampedStep
      for (let s = 0; s <= clampedStep; s++) {
        const step = result.steps[s];
        if (!step?.pixels) continue;
        for (const p of step.pixels) {
          ctx.fillStyle =
            s === clampedStep ? '#F59E0B' : p.color ?? '#14B8A6';
          ctx.fillRect(
            offX + p.x * cell + 0.8,
            offY + (gridN - 1 - p.y) * cell + 0.8,
            cell - 1.6,
            cell - 1.6,
          );
        }
      }

      // Reference continuous guide segments (e.g. ideal line)
      for (const seg of result.finalSegments) {
        ctx.save();
        ctx.strokeStyle = seg.color ?? '#F59E0B';
        ctx.lineWidth = 1.5;
        if (seg.dashed) ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(offX + (seg.x1 + 0.5) * cell, offY + (gridN - 0.5 - seg.y1) * cell);
        ctx.lineTo(offX + (seg.x2 + 0.5) * cell, offY + (gridN - 0.5 - seg.y2) * cell);
        ctx.stroke();
        ctx.restore();
      }

      // Polygon outline for scan-line
      for (const poly of result.finalPolygons) {
        ctx.strokeStyle = '#E7EAF0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        poly.forEach((pt, i) => {
          const px = offX + (pt.x + 0.5) * cell;
          const py = offY + (gridN - 0.5 - pt.y) * cell;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.stroke();
      }
    } else {
      // Continuous geometry mode (Clipping, Curves, Fractals)
      ctx.strokeStyle = 'rgba(231,234,240,0.04)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy <= H; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Clipping Window
      if (result.clipWindow) {
        const { xmin, ymin, xmax, ymax } = result.clipWindow;
        ctx.save();
        ctx.strokeStyle = '#E7EAF0';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);
        ctx.fillStyle = 'rgba(20, 184, 166, 0.06)';
        ctx.fillRect(xmin, ymin, xmax - xmin, ymax - ymin);
        ctx.restore();
      }

      // Original Polygon for Sutherland-Hodgman
      if (result.seedShape) {
        ctx.save();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        result.seedShape.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Control polygon for Curves
      if (result.controlPoints && result.controlPoints.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        result.controlPoints.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        result.controlPoints.forEach((p, idx) => {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#E7EAF0';
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(`P${idx}`, p.x + 7, p.y - 6);
        });
        ctx.restore();
      }

      if (result.category === 'Fractals') {
        const step = result.steps[clampedStep];
        if (step?.segments) {
          for (const seg of step.segments) {
            ctx.strokeStyle = seg.color ?? '#14B8A6';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();
          }
        }
        if (step?.polygons) {
          ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
          ctx.strokeStyle = '#14B8A6';
          ctx.lineWidth = 1;
          for (const poly of step.polygons) {
            ctx.beginPath();
            poly.forEach((p, i) => {
              if (i === 0) ctx.moveTo(p.x, p.y);
              else ctx.lineTo(p.x, p.y);
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
      } else if (result.category === 'Curves') {
        // Draw curve up to clampedStep
        ctx.strokeStyle = '#14B8A6';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let s = 0; s <= clampedStep; s++) {
          const pt = result.steps[s]?.points?.[0];
          if (!pt) continue;
          if (s === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        // Intermediate De Casteljau tangent lines & active point
        const curStep = result.steps[clampedStep];
        if (curStep?.segments) {
          for (const seg of curStep.segments) {
            ctx.strokeStyle = seg.color ?? '#F59E0B';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();
          }
        }
        if (curStep?.points?.[0]) {
          const pt = curStep.points[0];
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Clipping
        for (const seg of result.finalSegments) {
          ctx.save();
          ctx.strokeStyle = seg.color ?? '#14B8A6';
          ctx.lineWidth = seg.dashed ? 1.5 : 3;
          if (seg.dashed) ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
          ctx.restore();
        }
        const curStep = result.steps[clampedStep];
        if (curStep?.polygons) {
          for (const poly of curStep.polygons) {
            ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
            ctx.strokeStyle = '#14B8A6';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            poly.forEach((p, idx) => {
              if (idx === 0) ctx.moveTo(p.x, p.y);
              else ctx.lineTo(p.x, p.y);
            });
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        for (const pt of result.finalPoints) {
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [cgmLabOpen, result, clampedStep]);

  if (!cgmLabOpen) return null;

  const categories: CGMCategory[] = [
    'Primitives',
    'Filling',
    'Clipping',
    'Curves',
    'Fractals',
  ];
  const currentStep = result.steps[clampedStep];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CGM Algorithm Lab"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-6xl h-[88vh] bg-[#191D24] border border-[#E7EAF0]/12 rounded-md shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 py-3 border-b border-[#E7EAF0]/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-[#0EA5E9]" />
            <h2 className="font-display text-sm font-semibold text-[#E7EAF0]">
              CGM Algorithm Lab — Interactive Mathematical Visualizer
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCgmLabOpen(false)}
            aria-label="Close CGM Lab"
            className="p-1 text-[#9AA4B2] hover:text-[#E7EAF0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Left Category & Algorithm Selector */}
          <div className="lg:col-span-3 border-r border-[#E7EAF0]/10 p-3 flex flex-col gap-3 overflow-y-auto bg-[#15181F]">
            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    const first = ALGO_LIST.find((a) => a.category === cat);
                    if (first) setAlgoId(first.id);
                  }}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#14B8A6] text-[#111318]'
                      : 'bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {ALGO_LIST.filter((a) => a.category === selectedCategory).map((algo) => (
                <button
                  key={algo.id}
                  type="button"
                  onClick={() => setAlgoId(algo.id)}
                  className={`w-full text-left px-3 py-2 rounded text-xs font-medium border transition-colors ${
                    algoId === algo.id
                      ? 'bg-[#222833] border-[#14B8A6] text-[#14B8A6]'
                      : 'bg-[#191D24] border-[#E7EAF0]/8 text-[#E7EAF0] hover:border-[#E7EAF0]/25'
                  }`}
                >
                  {algo.label}
                </button>
              ))}
            </div>

            {/* Dynamic Parameter Inputs */}
            <div className="border-t border-[#E7EAF0]/10 pt-3 space-y-2">
              <p className="text-[11px] font-semibold text-[#E7EAF0]">
                Algorithm Parameters
              </p>

              {(algoId === 'dda' || algoId === 'bresenham') && (
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#9AA4B2]">
                  {(['x1', 'y1', 'x2', 'y2'] as const).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="number"
                        min={0}
                        max={31}
                        value={lineParams[k]}
                        onChange={(e) =>
                          setLineParams((p) => ({
                            ...p,
                            [k]: Math.max(0, Math.min(31, Number(e.target.value))),
                          }))
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {algoId === 'midpoint-circle' && (
                <div className="grid grid-cols-3 gap-1.5 text-[11px] text-[#9AA4B2]">
                  {(['xc', 'yc', 'r'] as const).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="number"
                        min={1}
                        max={28}
                        value={circleParams[k]}
                        onChange={(e) =>
                          setCircleParams((p) => ({
                            ...p,
                            [k]: Number(e.target.value),
                          }))
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {algoId === 'midpoint-ellipse' && (
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#9AA4B2]">
                  {(['xc', 'yc', 'rx', 'ry'] as const).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="number"
                        min={1}
                        max={28}
                        value={ellipseParams[k]}
                        onChange={(e) =>
                          setEllipseParams((p) => ({
                            ...p,
                            [k]: Number(e.target.value),
                          }))
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {(algoId === 'boundary-fill' || algoId === 'flood-fill') && (
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#9AA4B2]">
                  {(['x', 'y'] as const).map((k) => (
                    <label key={k}>
                      Seed {k.toUpperCase()}
                      <input
                        type="number"
                        min={7}
                        max={17}
                        value={seedParams[k]}
                        onChange={(e) =>
                          setSeedParams((p) => ({
                            ...p,
                            [k]: Number(e.target.value),
                          }))
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {result.category === 'Clipping' && (
                <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#9AA4B2]">
                  {(
                    ['x1', 'y1', 'x2', 'y2', 'xmin', 'ymin', 'xmax', 'ymax'] as const
                  ).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="number"
                        value={clipLineParams[k]}
                        onChange={(e) =>
                          setClipLineParams((p) => ({
                            ...p,
                            [k]: Number(e.target.value),
                          }))
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              )}

              {result.category === 'Curves' && (
                <label className="block text-[11px] text-[#9AA4B2]">
                  Curve Samples ({curveSegments})
                  <input
                    type="range"
                    min={12}
                    max={80}
                    value={curveSegments}
                    onChange={(e) => setCurveSegments(Number(e.target.value))}
                    className="mt-1 w-full"
                  />
                </label>
              )}

              {result.category === 'Fractals' && (
                <label className="block text-[11px] text-[#9AA4B2]">
                  Recursion Depth ({fractalDepth})
                  <input
                    type="range"
                    min={0}
                    max={5}
                    value={fractalDepth}
                    onChange={(e) => setFractalDepth(Number(e.target.value))}
                    className="mt-1 w-full"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Center Interactive Canvas & Step Playback */}
          <div className="lg:col-span-5 p-4 flex flex-col items-center justify-between gap-3 bg-[#111318]">
            <div className="w-full flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#E7EAF0]">
                  {result.name}
                </h3>
                <p className="text-[11px] text-[#9AA4B2]">{result.summary}</p>
              </div>
              <span className="text-[11px] font-mono-tabular text-[#14B8A6]">
                Step {clampedStep + 1} / {result.steps.length}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={480}
              height={360}
              data-testid="cgm-lab-canvas"
              className="w-full max-w-[480px] aspect-[4/3] rounded border border-[#E7EAF0]/12 bg-[#0D1016]"
            />

            {/* Step-by-Step Controls */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#191D24] border border-[#E7EAF0]/10 rounded p-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIdx(0);
                  }}
                  aria-label="Reset Execution"
                  title="Reset to Step 0"
                  className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                  aria-label="Previous Step"
                  className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isAutoPlaying && clampedStep >= maxStep) {
                      setStepIdx(0);
                    }
                    setIsAutoPlaying((p) => !p);
                  }}
                  className="px-3 py-1 rounded bg-[#14B8A6] text-[#111318] text-xs font-semibold flex items-center gap-1"
                >
                  {isAutoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Auto Run
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIdx((s) => Math.min(maxStep, s + 1));
                  }}
                  aria-label="Next Step"
                  className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIdx(maxStep);
                  }}
                  aria-label="Jump to Final Output"
                  title="Show Final Output"
                  className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]"
                >
                  <FastForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="range"
                min={0}
                max={maxStep}
                value={clampedStep}
                aria-label="Algorithm Step Scrubber"
                onChange={(e) => {
                  setIsAutoPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                className="flex-1 min-w-[100px] h-1.5"
              />
            </div>
          </div>

          {/* Right: Formulas & Intermediate Calculations */}
          <div className="lg:col-span-4 border-l border-[#E7EAF0]/10 p-3 flex flex-col gap-3 overflow-y-auto bg-[#15181F]">
            <div className="bg-[#191D24] border border-[#E7EAF0]/10 rounded p-3 space-y-1.5">
              <p className="text-xs font-semibold text-[#14B8A6]">
                Mathematical Equations
              </p>
              {result.formula.map((f, i) => (
                <p
                  key={i}
                  className="text-[11px] font-mono-tabular text-[#E7EAF0] leading-relaxed"
                >
                  {f}
                </p>
              ))}
            </div>

            {currentStep && (
              <div className="bg-[#191D24] border border-[#0EA5E9]/30 rounded p-3 space-y-1.5">
                <p className="text-xs font-semibold text-[#38BDF8]">
                  Current Step Trace
                </p>
                <p className="text-xs text-[#E7EAF0] font-mono-tabular">
                  {currentStep.note}
                </p>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {Object.entries(currentStep.values).map(([k, v]) => (
                    <div
                      key={k}
                      className="bg-[#111318] rounded px-2 py-1 flex items-center justify-between text-[11px]"
                    >
                      <span className="text-[#9AA4B2]">{k}</span>
                      <span className="font-mono-tabular text-[#E7EAF0]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col bg-[#191D24] border border-[#E7EAF0]/10 rounded overflow-hidden">
              <div className="px-3 py-2 border-b border-[#E7EAF0]/10 text-xs font-semibold text-[#E7EAF0]">
                Intermediate Steps Log ({result.steps.length})
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-[#E7EAF0]/6">
                {result.steps.slice(0, 120).map((s) => (
                  <button
                    key={s.index}
                    type="button"
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setStepIdx(s.index);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-[11px] font-mono-tabular transition-colors ${
                      s.index === clampedStep
                        ? 'bg-[#14B8A6]/15 text-[#14B8A6]'
                        : 'text-[#9AA4B2] hover:bg-[#222833] hover:text-[#E7EAF0]'
                    }`}
                  >
                    {s.note}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
