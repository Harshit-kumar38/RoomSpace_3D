import React, { useMemo, useState } from 'react';
import {
  Armchair,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lightbulb,
  Palette,
  Plus,
  Search,
  SquareStack,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  FURNITURE_CATALOG,
  LIGHTING_PRESETS,
  MATERIAL_PRESETS,
} from '../data/templates';
import { useStudioStore } from '../store/useStudioStore';
import type {
  FurnitureCategory,
  LightingPreset,
  MaterialType,
  SidebarTab,
} from '../types/studio';

const FurnitureThumbnailSVG: React.FC<{ catalogId: string; color: string }> = ({
  catalogId,
  color,
}) => {
  const isRound =
    catalogId.includes('plant') ||
    catalogId.includes('lamp') ||
    catalogId.includes('clock') ||
    catalogId.includes('vase');
  const isBed = catalogId.includes('bed');
  const isSofa = catalogId.includes('sofa');
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0">
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="4"
        fill="#111318"
        stroke="rgba(231,234,240,0.1)"
      />
      {isRound ? (
        <circle cx="20" cy="20" r="10" fill={color} fillOpacity="0.8" stroke="#E7EAF0" strokeWidth="1" />
      ) : isBed ? (
        <g>
          <rect x="9" y="8" width="22" height="24" rx="2" fill={color} fillOpacity="0.8" stroke="#E7EAF0" strokeWidth="1" />
          <rect x="11" y="10" width="8" height="5" rx="1" fill="#E7EAF0" />
          <rect x="21" y="10" width="8" height="5" rx="1" fill="#E7EAF0" />
        </g>
      ) : isSofa ? (
        <g>
          <rect x="7" y="12" width="26" height="16" rx="2" fill={color} fillOpacity="0.85" stroke="#E7EAF0" strokeWidth="1" />
          <rect x="7" y="12" width="26" height="5" rx="1" fill="#E7EAF0" fillOpacity="0.25" />
        </g>
      ) : (
        <rect
          x="9"
          y="11"
          width="22"
          height="18"
          rx="2"
          fill={color}
          fillOpacity="0.78"
          stroke="#E7EAF0"
          strokeWidth="1"
        />
      )}
    </svg>
  );
};

export const LeftSidebar: React.FC = () => {
  const sidebarTab = useStudioStore((s) => s.sidebarTab);
  const sidebarOpen = useStudioStore((s) => s.sidebarOpen);
  const project = useStudioStore((s) => s.project);
  const selection = useStudioStore((s) => s.selection);

  const setSidebarTab = useStudioStore((s) => s.setSidebarTab);
  const setSidebarOpen = useStudioStore((s) => s.setSidebarOpen);
  const addFurnitureAt = useStudioStore((s) => s.addFurnitureAt);
  const setPendingCatalogId = useStudioStore((s) => s.setPendingCatalogId);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const updateRoomConfig = useStudioStore((s) => s.updateRoomConfig);
  const deleteWall = useStudioStore((s) => s.deleteWall);
  const deleteOpening = useStudioStore((s) => s.deleteOpening);
  const applyMaterialToTarget = useStudioStore((s) => s.applyMaterialToTarget);
  const applyLightingPreset = useStudioStore((s) => s.applyLightingPreset);
  const addLight = useStudioStore((s) => s.addLight);
  const updateLight = useStudioStore((s) => s.updateLight);
  const setSelection = useStudioStore((s) => s.setSelection);
  const deleteSelected = useStudioStore((s) => s.deleteSelected);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | FurnitureCategory>('All');
  const [matTarget, setMatTarget] = useState<'floor' | 'wall' | 'ceiling' | 'furniture'>('floor');

  const [roomDraft, setRoomDraft] = useState({
    length: project.room.length,
    width: project.room.width,
    height: project.room.height,
    wallThickness: project.room.wallThickness,
  });

  // Sync draft when project switches
  React.useEffect(() => {
    setRoomDraft({
      length: project.room.length,
      width: project.room.width,
      height: project.room.height,
      wallThickness: project.room.wallThickness,
    });
  }, [project.id, project.room.length, project.room.width, project.room.height, project.room.wallThickness]);

  const filteredFurniture = useMemo(() => {
    return FURNITURE_CATALOG.filter((item) => {
      const catOk = catFilter === 'All' || item.category === catFilter;
      const searchOk =
        !search.trim() ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      return catOk && searchOk;
    });
  }, [search, catFilter]);

  const tabs: Array<{
    id: SidebarTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'furniture', label: 'Furniture', icon: Armchair },
    { id: 'structure', label: 'Structure', icon: SquareStack },
    { id: 'materials', label: 'Materials', icon: Palette },
    { id: 'lighting', label: 'Lighting', icon: Lightbulb },
    { id: 'objects', label: 'Objects', icon: Layers },
  ];

  if (!sidebarOpen) {
    return (
      <div className="bg-[#191D24] border-r border-[#E7EAF0]/10 py-2 px-1 flex flex-col items-center shrink-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Expand Sidebar"
          title="Expand Sidebar"
          className="p-1.5 rounded text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-76 bg-[#191D24] border-r border-[#E7EAF0]/10 flex flex-col shrink-0 min-h-0 select-none z-20">
      {/* Tab Header */}
      <div className="flex items-center border-b border-[#E7EAF0]/10 px-1 pt-1 gap-0.5">
        <div className="grid grid-cols-5 flex-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = sidebarTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSidebarTab(t.id)}
                title={t.label}
                aria-label={t.label}
                className={`py-1.5 px-1 text-[10px] font-medium border-b-2 transition-colors flex flex-col items-center gap-0.5 whitespace-nowrap ${
                  active
                    ? 'border-[#14B8A6] text-[#14B8A6]'
                    : 'border-transparent text-[#9AA4B2] hover:text-[#E7EAF0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Collapse Sidebar"
          title="Collapse Sidebar"
          className="p-1 rounded text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833] shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* 1. FURNITURE TAB */}
        {sidebarTab === 'furniture' && (
          <>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9AA4B2] absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 31 furniture models..."
                aria-label="Search Furniture"
                className="w-full bg-[#111318] border border-[#E7EAF0]/10 rounded pl-8 pr-2.5 py-1.5 text-xs text-[#E7EAF0] placeholder-[#9AA4B2]/60 focus:outline-none focus:border-[#14B8A6]"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  'All',
                  'Bedroom',
                  'Living Room',
                  'Kitchen',
                  'Bathroom',
                  'Decoration',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                    catFilter === cat
                      ? 'bg-[#14B8A6] text-[#111318]'
                      : 'bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-[#9AA4B2]">
              Click to add or drag directly onto 2D/3D viewport.
            </p>

            <div className="space-y-1.5">
              {filteredFurniture.map((item) => (
                <div
                  key={item.catalogId}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.catalogId);
                    setPendingCatalogId(item.catalogId);
                  }}
                  className="bg-[#222833] border border-[#E7EAF0]/8 hover:border-[#14B8A6]/50 rounded p-2 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FurnitureThumbnailSVG
                      catalogId={item.catalogId}
                      color={item.defaultMaterial.color}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#E7EAF0] truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-[#9AA4B2] font-mono-tabular">
                        {item.dimensions.width}×{item.dimensions.depth}×{item.dimensions.height}m
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingCatalogId(item.catalogId);
                      addFurnitureAt(item.catalogId, { x: 0, y: 0, z: 0 }, 0);
                    }}
                    aria-label={`Add ${item.name}`}
                    className="px-2 py-1 rounded bg-[#111318] hover:bg-[#14B8A6] text-[#E7EAF0] hover:text-[#111318] text-[11px] font-medium transition-colors shrink-0 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* 2. ROOM STRUCTURE TAB */}
        {sidebarTab === 'structure' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-[#E7EAF0] mb-2">
                Room Dimensions (metres)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[11px] text-[#9AA4B2]">
                  Length (X)
                  <input
                    type="number"
                    step="0.2"
                    min="2"
                    max="20"
                    value={roomDraft.length}
                    onChange={(e) =>
                      setRoomDraft((d) => ({ ...d, length: Number(e.target.value) }))
                    }
                    className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs text-[#E7EAF0] font-mono-tabular"
                  />
                </label>
                <label className="text-[11px] text-[#9AA4B2]">
                  Width (Z)
                  <input
                    type="number"
                    step="0.2"
                    min="2"
                    max="20"
                    value={roomDraft.width}
                    onChange={(e) =>
                      setRoomDraft((d) => ({ ...d, width: Number(e.target.value) }))
                    }
                    className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs text-[#E7EAF0] font-mono-tabular"
                  />
                </label>
                <label className="text-[11px] text-[#9AA4B2]">
                  Height (Y)
                  <input
                    type="number"
                    step="0.1"
                    min="2"
                    max="6"
                    value={roomDraft.height}
                    onChange={(e) =>
                      setRoomDraft((d) => ({ ...d, height: Number(e.target.value) }))
                    }
                    className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs text-[#E7EAF0] font-mono-tabular"
                  />
                </label>
                <label className="text-[11px] text-[#9AA4B2]">
                  Wall Thick
                  <input
                    type="number"
                    step="0.02"
                    min="0.08"
                    max="0.5"
                    value={roomDraft.wallThickness}
                    onChange={(e) =>
                      setRoomDraft((d) => ({
                        ...d,
                        wallThickness: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2 py-1 text-xs text-[#E7EAF0] font-mono-tabular"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateRoomConfig(
                    {
                      length: Math.max(2, roomDraft.length),
                      width: Math.max(2, roomDraft.width),
                      height: Math.max(2, roomDraft.height),
                      wallThickness: Math.max(0.08, roomDraft.wallThickness),
                      customBoundary: null,
                    },
                    true,
                  )
                }
                className="mt-2.5 w-full py-1.5 rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] text-xs font-semibold transition-colors"
              >
                Rebuild Perimeter Walls
              </button>
            </div>

            <div className="border-t border-[#E7EAF0]/10 pt-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-[#E7EAF0]">
                  Walls ({project.walls.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTool('draw-wall')}
                  className="text-[11px] text-[#14B8A6] hover:underline"
                >
                  + Draw Wall
                </button>
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {project.walls.map((w, i) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between bg-[#222833] rounded px-2 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setSelection({ kind: 'wall', id: w.id })}
                      className="text-left text-[#E7EAF0] hover:text-[#14B8A6] truncate"
                    >
                      Wall {i + 1} (
                      {Math.hypot(
                        w.end.x - w.start.x,
                        w.end.y - w.start.y,
                      ).toFixed(2)}
                      m)
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWall(w.id)}
                      aria-label={`Delete Wall ${i + 1}`}
                      className="text-[#9AA4B2] hover:text-red-400 p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E7EAF0]/10 pt-3">
              <h3 className="text-xs font-semibold text-[#E7EAF0] mb-2">
                Doors & Windows ({project.openings.length})
              </h3>
              <div className="space-y-1">
                {project.openings.map((op) => (
                  <div
                    key={op.id}
                    className="flex items-center justify-between bg-[#222833] rounded px-2 py-1.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setSelection({ kind: 'opening', id: op.id })}
                      className="text-left text-[#E7EAF0] hover:text-[#14B8A6] capitalize"
                    >
                      {op.type} ({op.width}m × {op.height}m)
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteOpening(op.id)}
                      aria-label={`Delete ${op.type}`}
                      className="text-[#9AA4B2] hover:text-red-400 p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. MATERIALS TAB */}
        {sidebarTab === 'materials' && (
          <div className="space-y-3">
            <div>
              <p className="text-[11px] text-[#9AA4B2] mb-1.5">Target Surface</p>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    ['floor', 'Floor'],
                    ['wall', 'All Walls'],
                    ['ceiling', 'Ceiling'],
                    ['furniture', 'Selected Obj'],
                  ] as const
                ).map(([t, lbl]) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMatTarget(t)}
                    className={`py-1.5 px-2 text-xs font-medium rounded border transition-colors ${
                      matTarget === t
                        ? 'bg-[#14B8A6]/15 border-[#14B8A6] text-[#14B8A6]'
                        : 'bg-[#222833] border-[#E7EAF0]/10 text-[#9AA4B2] hover:text-[#E7EAF0]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {matTarget === 'furniture' && selection?.kind !== 'furniture' && (
              <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded p-2">
                Select a furniture object in the viewport to apply materials to it.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(MATERIAL_PRESETS) as MaterialType[]).map((matType) => {
                const preset = MATERIAL_PRESETS[matType];
                return (
                  <button
                    key={matType}
                    type="button"
                    onClick={() => {
                      if (matTarget === 'furniture') {
                        if (selection?.kind === 'furniture') {
                          applyMaterialToTarget(
                            'furniture',
                            {
                              type: matType,
                              color: preset.defaultColor,
                              roughness: preset.roughness,
                              metalness: preset.metalness,
                              opacity: preset.opacity,
                            },
                            selection.id,
                          );
                        }
                      } else {
                        applyMaterialToTarget(matTarget, {
                          type: matType,
                          color: preset.defaultColor,
                          roughness: preset.roughness,
                          metalness: preset.metalness,
                          opacity: preset.opacity,
                        });
                      }
                    }}
                    className="bg-[#222833] hover:border-[#14B8A6] border border-[#E7EAF0]/10 rounded p-2 text-left transition-colors"
                  >
                    <div
                      className="w-full h-8 rounded mb-1.5 border border-[#E7EAF0]/15"
                      style={{
                        backgroundColor: preset.defaultColor,
                        opacity: preset.opacity,
                      }}
                    />
                    <p className="text-xs font-medium text-[#E7EAF0]">
                      {preset.label}
                    </p>
                    <p className="text-[10px] text-[#9AA4B2] font-mono-tabular">
                      R:{preset.roughness} · M:{preset.metalness}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. LIGHTING TAB */}
        {sidebarTab === 'lighting' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-[#E7EAF0] mb-2">
                Illumination Presets
              </h3>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(LIGHTING_PRESETS) as LightingPreset[]).map((presetKey) => {
                  const p = LIGHTING_PRESETS[presetKey];
                  const active = project.lightingPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => applyLightingPreset(presetKey)}
                      className={`px-2.5 py-2 rounded border text-xs font-medium flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-[#14B8A6]/15 border-[#14B8A6] text-[#14B8A6]'
                          : 'bg-[#222833] border-[#E7EAF0]/10 text-[#E7EAF0] hover:border-[#E7EAF0]/25'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Sun className="w-3.5 h-3.5" />
                        {p.label}
                      </span>
                      <span className="text-[10px] text-[#9AA4B2]">
                        {p.lights.length} lights
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#E7EAF0]/10 pt-3">
              <h3 className="text-xs font-semibold text-[#E7EAF0] mb-2">
                Add Light Source
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(['ambient', 'directional', 'point', 'spot'] as const).map((lt) => (
                  <button
                    key={lt}
                    type="button"
                    onClick={() => addLight(lt)}
                    className="py-1.5 px-2 rounded bg-[#222833] hover:bg-[#2C3442] border border-[#E7EAF0]/10 text-xs text-[#E7EAF0] capitalize flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3 text-[#14B8A6]" />
                    {lt}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E7EAF0]/10 pt-3 space-y-1.5">
              <h3 className="text-xs font-semibold text-[#E7EAF0]">
                Scene Lights ({project.lights.length})
              </h3>
              {project.lights.map((light) => (
                <div
                  key={light.id}
                  className={`p-2 rounded border flex items-center justify-between gap-2 ${
                    selection?.kind === 'light' && selection.id === light.id
                      ? 'bg-[#14B8A6]/12 border-[#14B8A6]'
                      : 'bg-[#222833] border-[#E7EAF0]/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelection({ kind: 'light', id: light.id })}
                    className="text-left min-w-0 flex-1"
                  >
                    <p className="text-xs font-medium text-[#E7EAF0] truncate">
                      {light.name}
                    </p>
                    <p className="text-[10px] text-[#9AA4B2] capitalize">
                      {light.type} · intensity {light.intensity.toFixed(2)}
                    </p>
                  </button>
                  <input
                    type="checkbox"
                    checked={light.enabled}
                    aria-label={`Toggle ${light.name}`}
                    onChange={(e) =>
                      updateLight(light.id, { enabled: e.target.checked })
                    }
                    className="accent-[#14B8A6]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. OBJECTS OUTLINER TAB */}
        {sidebarTab === 'objects' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#E7EAF0]">
                Furniture Objects ({project.furniture.length})
              </h3>
              {selection && selection.kind !== 'room' && (
                <button
                  type="button"
                  onClick={deleteSelected}
                  className="text-[11px] text-red-400 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete Selected
                </button>
              )}
            </div>

            {project.furniture.length === 0 ? (
              <p className="text-xs text-[#9AA4B2] bg-[#222833] rounded p-3">
                No furniture placed yet. Switch to the Furniture tab to add objects.
              </p>
            ) : (
              <div className="space-y-1">
                {project.furniture.map((f) => {
                  const sel =
                    selection?.kind === 'furniture' && selection.id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelection({ kind: 'furniture', id: f.id })}
                      className={`w-full text-left px-2.5 py-2 rounded border text-xs flex items-center justify-between transition-colors ${
                        sel
                          ? 'bg-[#14B8A6]/15 border-[#14B8A6] text-[#14B8A6]'
                          : 'bg-[#222833] border-[#E7EAF0]/8 text-[#E7EAF0] hover:border-[#E7EAF0]/25'
                      }`}
                    >
                      <span className="truncate">{f.name}</span>
                      <span className="text-[10px] text-[#9AA4B2] font-mono-tabular shrink-0 ml-2">
                        ({f.position.x.toFixed(1)}, {f.position.z.toFixed(1)})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
