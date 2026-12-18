import React, { useState } from 'react';
import { Calculator, Lock, Trash2, Unlock } from 'lucide-react';
import { COLOR_SWATCHES, MATERIAL_PRESETS } from '../data/templates';
import {
  composeTransformMatrix4,
  hexToRgb,
  hsvToRgb,
  Matrix4,
  rgbToHex,
  rgbToHsv,
} from '../math/transforms';
import { useStudioStore } from '../store/useStudioStore';
import type { MaterialType, SurfaceMaterialConfig } from '../types/studio';

const MatrixGrid: React.FC<{ title: string; matrix: Matrix4 }> = ({
  title,
  matrix,
}) => (
  <div className="bg-[#111318] border border-[#E7EAF0]/10 rounded p-2">
    <p className="text-[10px] font-medium text-[#9AA4B2] mb-1">{title}</p>
    <div className="grid grid-cols-4 gap-1 font-mono-tabular text-[10px] text-[#E7EAF0]">
      {matrix.flatMap((row, r) =>
        row.map((val, c) => (
          <span
            key={`${r}-${c}`}
            className="text-right bg-[#191D24] px-1 py-0.5 rounded"
          >
            {val.toFixed(2)}
          </span>
        )),
      )}
    </div>
  </div>
);

interface ColorMaterialEditorProps {
  material: SurfaceMaterialConfig;
  onChange: (partial: Partial<SurfaceMaterialConfig>) => void;
}

const ColorMaterialEditor: React.FC<ColorMaterialEditorProps> = ({
  material,
  onChange,
}) => {
  const rgb = hexToRgb(material.color);
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  const [colorMode, setColorMode] = useState<'rgb' | 'hsv'>('rgb');

  return (
    <div className="space-y-3 border-t border-[#E7EAF0]/10 pt-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#E7EAF0]">
          Material &amp; Colour
        </span>
        <div className="flex items-center gap-1 bg-[#111318] p-0.5 rounded border border-[#E7EAF0]/10">
          <button
            type="button"
            onClick={() => setColorMode('rgb')}
            className={`px-2 py-0.5 text-[10px] rounded ${
              colorMode === 'rgb' ? 'bg-[#222833] text-[#14B8A6]' : 'text-[#9AA4B2]'
            }`}
          >
            RGB
          </button>
          <button
            type="button"
            onClick={() => setColorMode('hsv')}
            className={`px-2 py-0.5 text-[10px] rounded ${
              colorMode === 'hsv' ? 'bg-[#222833] text-[#14B8A6]' : 'text-[#9AA4B2]'
            }`}
          >
            HSV
          </button>
        </div>
      </div>

      <label className="block text-[11px] text-[#9AA4B2]">
        Surface Material
        <select
          value={material.type}
          onChange={(e) => {
            const type = e.target.value as MaterialType;
            const p = MATERIAL_PRESETS[type];
            onChange({
              type,
              roughness: p.roughness,
              metalness: p.metalness,
              opacity: p.opacity,
            });
          }}
          className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1.5 text-xs text-[#E7EAF0]"
        >
          {(Object.keys(MATERIAL_PRESETS) as MaterialType[]).map((k) => (
            <option key={k} value={k}>
              {MATERIAL_PRESETS[k].label}
            </option>
          ))}
        </select>
      </label>

      {/* HEX & Native Picker */}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={material.color}
          aria-label="Color Picker"
          onChange={(e) => onChange({ color: e.target.value.toUpperCase() })}
          className="w-8 h-7 rounded bg-transparent border border-[#E7EAF0]/15 cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={material.color}
          aria-label="HEX Color"
          onChange={(e) => {
            const val = e.target.value;
            if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
              onChange({ color: val.toUpperCase() });
            }
          }}
          className="flex-1 bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
        />
      </div>

      {/* RGB or HSV Sliders */}
      {colorMode === 'rgb' ? (
        <div className="space-y-1.5">
          {(
            [
              ['R', rgb.r, (v: number) => rgbToHex(v, rgb.g, rgb.b)],
              ['G', rgb.g, (v: number) => rgbToHex(rgb.r, v, rgb.b)],
              ['B', rgb.b, (v: number) => rgbToHex(rgb.r, rgb.g, v)],
            ] as const
          ).map(([lbl, val, fn]) => (
            <label key={lbl} className="flex items-center gap-2 text-[11px] text-[#9AA4B2]">
              <span className="w-4 font-mono-tabular">{lbl}</span>
              <input
                type="range"
                min={0}
                max={255}
                value={val}
                onChange={(e) => onChange({ color: fn(Number(e.target.value)) })}
                className="flex-1 h-1.5"
              />
              <span className="w-7 text-right font-mono-tabular text-[#E7EAF0]">
                {val}
              </span>
            </label>
          ))}
        </div>
      ) : (
        <div className="space-y-1.5">
          {(
            [
              ['H', hsv.h, 360, (v: number) => hsvToRgb(v, hsv.s, hsv.v)],
              ['S', hsv.s, 100, (v: number) => hsvToRgb(hsv.h, v, hsv.v)],
              ['V', hsv.v, 100, (v: number) => hsvToRgb(hsv.h, hsv.s, v)],
            ] as const
          ).map(([lbl, val, max, fn]) => (
            <label key={lbl} className="flex items-center gap-2 text-[11px] text-[#9AA4B2]">
              <span className="w-4 font-mono-tabular">{lbl}</span>
              <input
                type="range"
                min={0}
                max={max}
                value={val}
                onChange={(e) => {
                  const next = fn(Number(e.target.value));
                  onChange({ color: rgbToHex(next.r, next.g, next.b) });
                }}
                className="flex-1 h-1.5"
              />
              <span className="w-7 text-right font-mono-tabular text-[#E7EAF0]">
                {val}
              </span>
            </label>
          ))}
        </div>
      )}

      {/* Swatches */}
      <div className="grid grid-cols-8 gap-1">
        {COLOR_SWATCHES.map((sw) => (
          <button
            key={sw}
            type="button"
            aria-label={`Color swatch ${sw}`}
            onClick={() => onChange({ color: sw })}
            className={`w-6 h-5 rounded border ${
              material.color.toUpperCase() === sw
                ? 'border-[#14B8A6] ring-1 ring-[#14B8A6]'
                : 'border-[#E7EAF0]/15'
            }`}
            style={{ backgroundColor: sw }}
          />
        ))}
      </div>

      {/* PBR Roughness, Metalness, Opacity */}
      <div className="space-y-1.5 pt-1">
        <label className="flex items-center justify-between text-[11px] text-[#9AA4B2]">
          <span>Roughness</span>
          <span className="font-mono-tabular text-[#E7EAF0]">
            {material.roughness.toFixed(2)}
          </span>
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={material.roughness}
          onChange={(e) => onChange({ roughness: Number(e.target.value) })}
          className="w-full h-1.5"
        />

        <label className="flex items-center justify-between text-[11px] text-[#9AA4B2]">
          <span>Metalness</span>
          <span className="font-mono-tabular text-[#E7EAF0]">
            {material.metalness.toFixed(2)}
          </span>
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={material.metalness}
          onChange={(e) => onChange({ metalness: Number(e.target.value) })}
          className="w-full h-1.5"
        />

        <label className="flex items-center justify-between text-[11px] text-[#9AA4B2]">
          <span>Opacity</span>
          <span className="font-mono-tabular text-[#E7EAF0]">
            {material.opacity.toFixed(2)}
          </span>
        </label>
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.02}
          value={material.opacity}
          onChange={(e) => onChange({ opacity: Number(e.target.value) })}
          className="w-full h-1.5"
        />
      </div>
    </div>
  );
};

export const RightPropertiesPanel: React.FC = () => {
  const project = useStudioStore((s) => s.project);
  const selection = useStudioStore((s) => s.selection);
  const settings = useStudioStore((s) => s.settings);

  const updateFurniture = useStudioStore((s) => s.updateFurniture);
  const updateRoomConfig = useStudioStore((s) => s.updateRoomConfig);
  const updateOpening = useStudioStore((s) => s.updateOpening);
  const updateLight = useStudioStore((s) => s.updateLight);
  const deleteSelected = useStudioStore((s) => s.deleteSelected);
  const applyMaterialToTarget = useStudioStore((s) => s.applyMaterialToTarget);

  const [uniformScale, setUniformScale] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const selectedFurniture =
    selection?.kind === 'furniture'
      ? project.furniture.find((f) => f.id === selection.id)
      : null;

  const selectedOpening =
    selection?.kind === 'opening'
      ? project.openings.find((o) => o.id === selection.id)
      : null;

  const selectedLight =
    selection?.kind === 'light'
      ? project.lights.find((l) => l.id === selection.id)
      : null;

  const selectedWall =
    selection?.kind === 'wall'
      ? project.walls.find((w) => w.id === selection.id)
      : null;

  return (
    <aside className="w-76 bg-[#191D24] border-l border-[#E7EAF0]/10 flex flex-col shrink-0 min-h-0 overflow-y-auto select-none z-20">
      <div className="px-3 py-2.5 border-b border-[#E7EAF0]/10 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-[#E7EAF0]">
          {selectedFurniture
            ? 'Object Properties'
            : selectedOpening
              ? `${selectedOpening.type === 'door' ? 'Door' : 'Window'} Properties`
              : selectedLight
                ? 'Light Properties'
                : selectedWall
                  ? 'Wall Properties'
                  : 'Room Properties'}
        </h2>
        {selection && selection.kind !== 'room' && (
          <div className="flex items-center gap-1">
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    deleteSelected();
                    setConfirmDelete(false);
                  }}
                  className="px-2 py-0.5 text-[10px] font-semibold bg-red-600 text-white rounded"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-1.5 py-0.5 text-[10px] text-[#9AA4B2]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete Selected Object"
                title="Delete (Del)"
                className="p-1 rounded text-[#9AA4B2] hover:text-red-400 hover:bg-[#222833]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-3 space-y-4">
        {/* FURNITURE INSPECTOR */}
        {selectedFurniture && (() => {
          const matrices = composeTransformMatrix4(
            selectedFurniture.position,
            selectedFurniture.rotation,
            selectedFurniture.scale,
          );
          return (
            <>
              <label className="block text-[11px] text-[#9AA4B2]">
                Object Name
                <input
                  type="text"
                  value={selectedFurniture.name}
                  onChange={(e) =>
                    updateFurniture(selectedFurniture.id, { name: e.target.value })
                  }
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1.5 text-xs text-[#E7EAF0]"
                />
              </label>

              {/* Position X, Y, Z */}
              <div>
                <p className="text-[11px] font-medium text-[#9AA4B2] mb-1.5">
                  Translation (m)
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="text-[10px] text-[#9AA4B2] uppercase">
                      {axis}
                      <input
                        type="number"
                        step="0.05"
                        value={selectedFurniture.position[axis]}
                        onChange={(e) =>
                          updateFurniture(selectedFurniture.id, {
                            position: {
                              ...selectedFurniture.position,
                              [axis]: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Rotation X, Y, Z (Degrees) */}
              <div>
                <p className="text-[11px] font-medium text-[#9AA4B2] mb-1.5">
                  Rotation (deg)
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="text-[10px] text-[#9AA4B2] uppercase">
                      {axis}
                      <input
                        type="number"
                        step="5"
                        value={selectedFurniture.rotation[axis]}
                        onChange={(e) =>
                          updateFurniture(selectedFurniture.id, {
                            rotation: {
                              ...selectedFurniture.rotation,
                              [axis]: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Scale X, Y, Z */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium text-[#9AA4B2]">
                    Scale
                  </span>
                  <button
                    type="button"
                    onClick={() => setUniformScale((u) => !u)}
                    className="text-[10px] text-[#14B8A6] flex items-center gap-1"
                  >
                    {uniformScale ? (
                      <>
                        <Lock className="w-3 h-3" /> Uniform
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3" /> Free
                      </>
                    )}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="text-[10px] text-[#9AA4B2] uppercase">
                      {axis}
                      <input
                        type="number"
                        step="0.05"
                        min="0.2"
                        max="4"
                        value={selectedFurniture.scale[axis]}
                        onChange={(e) => {
                          const v = Math.max(0.2, Number(e.target.value));
                          updateFurniture(selectedFurniture.id, {
                            scale: uniformScale
                              ? { x: v, y: v, z: v }
                              : { ...selectedFurniture.scale, [axis]: v },
                          });
                        }}
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Base Dimensions Readout */}
              <div className="grid grid-cols-3 gap-1.5 bg-[#222833] rounded p-2 text-[11px]">
                <div>
                  <span className="text-[#9AA4B2] block text-[10px]">Width</span>
                  <span className="font-mono-tabular text-[#E7EAF0]">
                    {(selectedFurniture.dimensions.width * selectedFurniture.scale.x).toFixed(2)}m
                  </span>
                </div>
                <div>
                  <span className="text-[#9AA4B2] block text-[10px]">Height</span>
                  <span className="font-mono-tabular text-[#E7EAF0]">
                    {(selectedFurniture.dimensions.height * selectedFurniture.scale.y).toFixed(2)}m
                  </span>
                </div>
                <div>
                  <span className="text-[#9AA4B2] block text-[10px]">Depth</span>
                  <span className="font-mono-tabular text-[#E7EAF0]">
                    {(selectedFurniture.dimensions.depth * selectedFurniture.scale.z).toFixed(2)}m
                  </span>
                </div>
              </div>

              {/* Color & PBR Material */}
              <ColorMaterialEditor
                material={selectedFurniture.material}
                onChange={(partial) =>
                  applyMaterialToTarget('furniture', partial, selectedFurniture.id)
                }
              />

              {/* 3D Composite Transformation Matrices (CGM Lab Demonstration) */}
              {settings.showTransformMath && (
                <div className="border-t border-[#E7EAF0]/10 pt-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14B8A6]">
                    <Calculator className="w-3.5 h-3.5" />
                    <span>3D Transformation Matrices</span>
                  </div>
                  <p className="text-[10px] text-[#9AA4B2] leading-relaxed">
                    Homogeneous composite matrix computed as M = T · R(Z·Y·X) · S.
                  </p>
                  <MatrixGrid title="Composite Matrix M = T · R · S" matrix={matrices.composite} />
                  <MatrixGrid title="Translation Matrix T" matrix={matrices.translation} />
                  <MatrixGrid title="Rotation Matrix R" matrix={matrices.rotation} />
                  <MatrixGrid title="Scaling Matrix S" matrix={matrices.scaling} />
                </div>
              )}
            </>
          );
        })()}

        {/* OPENING INSPECTOR */}
        {selectedOpening && (
          <div className="space-y-3">
            <label className="block text-[11px] text-[#9AA4B2]">
              Width (m)
              <input
                type="number"
                step="0.05"
                min="0.4"
                max="4"
                value={selectedOpening.width}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, { width: Number(e.target.value) })
                }
                className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
              />
            </label>
            <label className="block text-[11px] text-[#9AA4B2]">
              Height (m)
              <input
                type="number"
                step="0.05"
                min="0.4"
                max="2.7"
                value={selectedOpening.height}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, { height: Number(e.target.value) })
                }
                className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
              />
            </label>
            <label className="block text-[11px] text-[#9AA4B2]">
              Sill Elevation (m)
              <input
                type="number"
                step="0.05"
                min="0"
                max="2"
                value={selectedOpening.sillHeight}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, {
                    sillHeight: Number(e.target.value),
                  })
                }
                className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
              />
            </label>
            <label className="block text-[11px] text-[#9AA4B2]">
              Offset Along Wall (m)
              <input
                type="number"
                step="0.1"
                min="0.3"
                value={selectedOpening.offset}
                onChange={(e) =>
                  updateOpening(selectedOpening.id, {
                    offset: Number(e.target.value),
                  })
                }
                className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
              />
            </label>
          </div>
        )}

        {/* LIGHT INSPECTOR */}
        {selectedLight && (
          <div className="space-y-3">
            <label className="block text-[11px] text-[#9AA4B2]">
              Light Name
              <input
                type="text"
                value={selectedLight.name}
                onChange={(e) =>
                  updateLight(selectedLight.id, { name: e.target.value })
                }
                className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs text-[#E7EAF0]"
              />
            </label>
            <label className="block text-[11px] text-[#9AA4B2]">
              Intensity ({selectedLight.intensity.toFixed(2)})
              <input
                type="range"
                min={0}
                max={selectedLight.type === 'point' || selectedLight.type === 'spot' ? 30 : 3}
                step={0.05}
                value={selectedLight.intensity}
                onChange={(e) =>
                  updateLight(selectedLight.id, {
                    intensity: Number(e.target.value),
                  })
                }
                className="mt-1 w-full"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-[#E7EAF0]">
              <span>Light Colour</span>
              <input
                type="color"
                value={selectedLight.color}
                onChange={(e) =>
                  updateLight(selectedLight.id, { color: e.target.value })
                }
                className="w-8 h-7 rounded bg-transparent border border-[#E7EAF0]/15"
              />
            </label>
            {selectedLight.type !== 'ambient' && (
              <div>
                <p className="text-[11px] text-[#9AA4B2] mb-1">Position (m)</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="text-[10px] text-[#9AA4B2] uppercase">
                      {axis}
                      <input
                        type="number"
                        step="0.2"
                        value={selectedLight.position[axis]}
                        onChange={(e) =>
                          updateLight(selectedLight.id, {
                            position: {
                              ...selectedLight.position,
                              [axis]: Number(e.target.value),
                            },
                          })
                        }
                        className="mt-0.5 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-1 text-xs font-mono-tabular text-[#E7EAF0]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
            {selectedLight.type === 'directional' && (
              <label className="flex items-center justify-between text-xs text-[#E7EAF0]">
                <span>Cast Shadows</span>
                <input
                  type="checkbox"
                  checked={selectedLight.castShadow}
                  onChange={(e) =>
                    updateLight(selectedLight.id, { castShadow: e.target.checked })
                  }
                  className="accent-[#14B8A6]"
                />
              </label>
            )}
          </div>
        )}

        {/* ROOM / DEFAULT INSPECTOR */}
        {!selectedFurniture && !selectedOpening && !selectedLight && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-[#222833] rounded p-2">
                <span className="text-[10px] text-[#9AA4B2] block">Length</span>
                <span className="text-xs font-mono-tabular text-[#E7EAF0]">
                  {project.room.length.toFixed(2)} m
                </span>
              </div>
              <div className="bg-[#222833] rounded p-2">
                <span className="text-[10px] text-[#9AA4B2] block">Width</span>
                <span className="text-xs font-mono-tabular text-[#E7EAF0]">
                  {project.room.width.toFixed(2)} m
                </span>
              </div>
              <div className="bg-[#222833] rounded p-2">
                <span className="text-[10px] text-[#9AA4B2] block">Height</span>
                <span className="text-xs font-mono-tabular text-[#E7EAF0]">
                  {project.room.height.toFixed(2)} m
                </span>
              </div>
              <div className="bg-[#222833] rounded p-2">
                <span className="text-[10px] text-[#9AA4B2] block">Wall Thick</span>
                <span className="text-xs font-mono-tabular text-[#E7EAF0]">
                  {project.room.wallThickness.toFixed(2)} m
                </span>
              </div>
            </div>

            <label className="flex items-center justify-between text-xs text-[#E7EAF0] bg-[#222833] rounded p-2">
              <span>Show Ceiling</span>
              <input
                type="checkbox"
                checked={project.room.showCeiling}
                onChange={(e) =>
                  updateRoomConfig({ showCeiling: e.target.checked })
                }
                className="accent-[#14B8A6]"
              />
            </label>

            <ColorMaterialEditor
              material={project.room.floorMaterial}
              onChange={(partial) => applyMaterialToTarget('floor', partial)}
            />

            <div className="border-t border-[#E7EAF0]/10 pt-3">
              <p className="text-xs font-semibold text-[#E7EAF0] mb-2">
                Walls &amp; Ceiling Quick Finish
              </p>
              <div className="space-y-2">
                <label className="flex items-center justify-between text-xs text-[#9AA4B2]">
                  <span>Wall Colour</span>
                  <input
                    type="color"
                    value={project.room.wallMaterial.color}
                    onChange={(e) =>
                      applyMaterialToTarget('wall', {
                        color: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-8 h-6 rounded bg-transparent border border-[#E7EAF0]/15"
                  />
                </label>
                <label className="flex items-center justify-between text-xs text-[#9AA4B2]">
                  <span>Ceiling Colour</span>
                  <input
                    type="color"
                    value={project.room.ceilingMaterial.color}
                    onChange={(e) =>
                      applyMaterialToTarget('ceiling', {
                        color: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-8 h-6 rounded bg-transparent border border-[#E7EAF0]/15"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
