import { create } from 'zustand';
import {
  buildRectangularWalls,
  FURNITURE_CATALOG,
  LIGHTING_PRESETS,
  PROJECT_TEMPLATES,
} from '../data/templates';
import type {
  CameraPreset,
  CameraProjection,
  EditorViewMode,
  KeyframeEntry,
  LightingPreset,
  MeasureLine,
  ProjectData,
  RoomConfig,
  SceneFurniture,
  SceneLight,
  SidebarTab,
  StudioSettings,
  SurfaceMaterialConfig,
  ToolType,
  Vec2,
  Vec3,
  WallOpening,
  WallSegment,
} from '../types/studio';

const STORAGE_KEY = 'roomscape3d_projects_v1';

function cloneProject(proj: ProjectData): ProjectData {
  return JSON.parse(JSON.stringify(proj)) as ProjectData;
}

function loadSavedProjects(): ProjectData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seeded templates
  }
  const seeded = [
    PROJECT_TEMPLATES[0].build('Modern Living Suite'),
    PROJECT_TEMPLATES[1].build('Master Bedroom'),
    PROJECT_TEMPLATES[2].build('Architectural Kitchen'),
  ];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // ignore quota errors
  }
  return seeded;
}

function persistProjects(projects: ProjectData[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // ignore storage errors
  }
}

export type SelectionTarget =
  | { kind: 'furniture'; id: string }
  | { kind: 'wall'; id: string }
  | { kind: 'opening'; id: string }
  | { kind: 'light'; id: string }
  | { kind: 'room' }
  | null;

interface StudioState {
  screen: 'dashboard' | 'studio';
  projects: ProjectData[];
  project: ProjectData;
  undoStack: ProjectData[];
  redoStack: ProjectData[];

  viewMode: EditorViewMode;
  activeTool: ToolType;
  sidebarTab: SidebarTab;
  sidebarOpen: boolean;
  selection: SelectionTarget;
  pendingCatalogId: string;
  measureLines: MeasureLine[];
  cursorWorld: Vec3;

  cgmLabOpen: boolean;
  settingsOpen: boolean;
  timelineOpen: boolean;

  // Walkthrough & Keyframe Animation
  isWalkthroughActive: boolean;
  isWalkthroughPaused: boolean;
  walkthroughProgress: number;
  isKeyframePlaying: boolean;
  keyframeTime: number;

  settings: StudioSettings;
  statusMessage: string;

  // Export callbacks registered by 2D & 3D canvases
  export2DHandler: (() => void) | null;
  export3DHandler: (() => void) | null;
  resetCameraNonce: number;

  // Actions
  setScreen: (screen: 'dashboard' | 'studio') => void;
  setViewMode: (mode: EditorViewMode) => void;
  setActiveTool: (tool: ToolType) => void;
  setSidebarTab: (tab: SidebarTab) => void;
  setSidebarOpen: (open: boolean) => void;
  setSelection: (sel: SelectionTarget) => void;
  setPendingCatalogId: (catalogId: string) => void;
  setCursorWorld: (pos: Vec3) => void;
  setStatusMessage: (msg: string) => void;
  setCgmLabOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setTimelineOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<StudioSettings>) => void;

  // Project Management
  createProjectFromTemplate: (
    templateId: string,
    name: string,
    dims?: { length: number; width: number; height: number },
  ) => void;
  openProject: (projectId: string) => void;
  saveActiveProject: () => void;
  renameProject: (projectId: string, newName: string) => void;
  deleteProject: (projectId: string) => void;
  duplicateProject: (projectId: string) => void;

  // Undo / Redo
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Room & Structure
  updateRoomConfig: (partial: Partial<RoomConfig>, rebuildRectangularWalls?: boolean) => void;
  addWall: (start: Vec2, end: Vec2, thickness?: number) => void;
  updateWall: (wallId: string, partial: Partial<WallSegment>) => void;
  deleteWall: (wallId: string) => void;
  setCustomBoundary: (points: Vec2[]) => void;

  // Openings (Doors & Windows)
  addOpening: (opening: Omit<WallOpening, 'id'>) => void;
  updateOpening: (id: string, partial: Partial<WallOpening>) => void;
  deleteOpening: (id: string) => void;

  // Furniture
  addFurnitureAt: (catalogId: string, position: Vec3, rotationY?: number) => string;
  updateFurniture: (id: string, partial: Partial<SceneFurniture>, recordHistory?: boolean) => void;
  deleteSelected: () => void;

  // Materials
  applyMaterialToTarget: (
    target: 'floor' | 'wall' | 'ceiling' | 'furniture',
    material: Partial<SurfaceMaterialConfig>,
    furnitureId?: string,
  ) => void;

  // Lighting
  applyLightingPreset: (preset: LightingPreset) => void;
  addLight: (type: SceneLight['type']) => void;
  updateLight: (id: string, partial: Partial<SceneLight>) => void;
  deleteLight: (id: string) => void;

  // Camera & 2D->3D Conversion
  setCameraProjection: (projection: CameraProjection) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  triggerCameraReset: () => void;
  generate3DRoom: () => void;

  // Measure lines
  addMeasureLine: (start: Vec2, end: Vec2) => void;
  clearMeasureLines: () => void;

  // Animation & Walkthrough
  startWalkthrough: () => void;
  pauseWalkthrough: () => void;
  resumeWalkthrough: () => void;
  stopWalkthrough: () => void;
  setWalkthroughProgress: (p: number) => void;

  addKeyframeForSelected: (time: number, easing?: KeyframeEntry['easing']) => void;
  deleteKeyframe: (id: string) => void;
  setKeyframePlaying: (playing: boolean) => void;
  setKeyframeTime: (t: number) => void;
  setAnimationDuration: (dur: number) => void;

  // Export handlers
  registerExport2D: (fn: (() => void) | null) => void;
  registerExport3D: (fn: (() => void) | null) => void;
  exportProjectJSON: () => void;
}

const initialProjects = loadSavedProjects();
const startInStudio =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('autostart') === '1';

export const useStudioStore = create<StudioState>((set, get) => ({
  screen: startInStudio ? 'studio' : 'dashboard',
  projects: initialProjects,
  project: cloneProject(initialProjects[0]),
  undoStack: [],
  redoStack: [],

  viewMode: '3d',
  activeTool: 'select',
  sidebarTab: 'furniture',
  sidebarOpen: true,
  selection: null,
  pendingCatalogId: 'three-sofa',
  measureLines: [],
  cursorWorld: { x: 0, y: 0, z: 0 },

  cgmLabOpen: false,
  settingsOpen: false,
  timelineOpen: false,

  isWalkthroughActive: false,
  isWalkthroughPaused: false,
  walkthroughProgress: 0,
  isKeyframePlaying: false,
  keyframeTime: 0,

  settings: {
    gridSize: 0.25,
    snapToGrid: true,
    showGrid: true,
    showAxes: true,
    showMeasurements: true,
    units: 'm',
    showTransformMath: true,
  },
  statusMessage: 'Ready',

  export2DHandler: null,
  export3DHandler: null,
  resetCameraNonce: 0,

  setScreen: (screen) => set({ screen }),
  setViewMode: (viewMode) => set({ viewMode }),
  setActiveTool: (activeTool) => set({ activeTool }),
  setSidebarTab: (sidebarTab) => set({ sidebarTab, sidebarOpen: true }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setSelection: (selection) => set({ selection }),
  setPendingCatalogId: (pendingCatalogId) => set({ pendingCatalogId }),
  setCursorWorld: (cursorWorld) => set({ cursorWorld }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
  setCgmLabOpen: (cgmLabOpen) => set({ cgmLabOpen }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setTimelineOpen: (timelineOpen) => set({ timelineOpen }),
  updateSettings: (partial) =>
    set((s) => ({ settings: { ...s.settings, ...partial } })),

  createProjectFromTemplate: (templateId, name, dims) => {
    const tpl =
      PROJECT_TEMPLATES.find((t) => t.id === templateId) ?? PROJECT_TEMPLATES[3];
    const newProj = tpl.build(name.trim() || tpl.name, dims);
    const updatedList = [newProj, ...get().projects];
    persistProjects(updatedList);
    set({
      projects: updatedList,
      project: cloneProject(newProj),
      undoStack: [],
      redoStack: [],
      selection: null,
      screen: 'studio',
      viewMode: templateId === 'empty-room' ? '2d' : '3d',
      statusMessage: `Created "${newProj.name}"`,
    });
  },

  openProject: (projectId) => {
    const found = get().projects.find((p) => p.id === projectId);
    if (!found) return;
    set({
      project: cloneProject(found),
      undoStack: [],
      redoStack: [],
      selection: null,
      screen: 'studio',
      statusMessage: `Opened "${found.name}"`,
    });
  },

  saveActiveProject: () => {
    const curr = cloneProject(get().project);
    curr.updatedAt = new Date().toISOString();
    const list = get().projects;
    const exists = list.some((p) => p.id === curr.id);
    const nextList = exists
      ? list.map((p) => (p.id === curr.id ? curr : p))
      : [curr, ...list];
    persistProjects(nextList);
    set({
      projects: nextList,
      project: curr,
      statusMessage: `Saved "${curr.name}"`,
    });
  },

  renameProject: (projectId, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const nextList = get().projects.map((p) =>
      p.id === projectId ? { ...p, name: trimmed, updatedAt: now } : p,
    );
    persistProjects(nextList);
    set((s) => ({
      projects: nextList,
      project:
        s.project.id === projectId
          ? { ...s.project, name: trimmed, updatedAt: now }
          : s.project,
    }));
  },

  deleteProject: (projectId) => {
    const nextList = get().projects.filter((p) => p.id !== projectId);
    persistProjects(nextList);
    set((s) => ({
      projects: nextList,
      project:
        s.project.id === projectId && nextList.length > 0
          ? cloneProject(nextList[0])
          : s.project,
    }));
  },

  duplicateProject: (projectId) => {
    const src = get().projects.find((p) => p.id === projectId);
    if (!src) return;
    const copy = cloneProject(src);
    const now = new Date().toISOString();
    copy.id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    copy.name = `${src.name} (Copy)`;
    copy.createdAt = now;
    copy.updatedAt = now;
    const nextList = [copy, ...get().projects];
    persistProjects(nextList);
    set({ projects: nextList });
  },

  pushHistory: () => {
    const snap = cloneProject(get().project);
    set((s) => ({
      undoStack: [...s.undoStack.slice(-49), snap],
      redoStack: [],
    }));
  },

  undo: () => {
    const { undoStack, project, redoStack } = get();
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    set({
      project: cloneProject(previous),
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, cloneProject(project)],
      statusMessage: 'Undo',
    });
  },

  redo: () => {
    const { redoStack, project, undoStack } = get();
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    set({
      project: cloneProject(next),
      redoStack: redoStack.slice(0, -1),
      undoStack: [...undoStack, cloneProject(project)],
      statusMessage: 'Redo',
    });
  },

  updateRoomConfig: (partial, rebuildRectangularWalls = false) => {
    get().pushHistory();
    set((s) => {
      const nextRoom: RoomConfig = { ...s.project.room, ...partial };
      let nextWalls = s.project.walls;
      if (rebuildRectangularWalls) {
        nextWalls = buildRectangularWalls(
          nextRoom.length,
          nextRoom.width,
          nextRoom.height,
          nextRoom.wallThickness,
          nextRoom.wallMaterial,
        );
      } else if (partial.height !== undefined || partial.wallThickness !== undefined) {
        nextWalls = s.project.walls.map((w) => ({
          ...w,
          height: nextRoom.height,
          thickness: nextRoom.wallThickness,
        }));
      }
      return {
        project: {
          ...s.project,
          room: nextRoom,
          walls: nextWalls,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  },

  addWall: (start, end, thickness) => {
    if (Math.hypot(end.x - start.x, end.y - start.y) < 0.2) return;
    get().pushHistory();
    const { project } = get();
    const newWall: WallSegment = {
      id: `wall-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      start,
      end,
      thickness: thickness ?? project.room.wallThickness,
      height: project.room.height,
      material: { ...project.room.wallMaterial },
    };
    set((s) => ({
      project: {
        ...s.project,
        walls: [...s.project.walls, newWall],
        updatedAt: new Date().toISOString(),
      },
      selection: { kind: 'wall', id: newWall.id },
      statusMessage: 'Wall added',
    }));
  },

  updateWall: (wallId, partial) => {
    set((s) => ({
      project: {
        ...s.project,
        walls: s.project.walls.map((w) =>
          w.id === wallId ? { ...w, ...partial } : w,
        ),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  deleteWall: (wallId) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        walls: s.project.walls.filter((w) => w.id !== wallId),
        openings: s.project.openings.filter((o) => o.wallId !== wallId),
        updatedAt: new Date().toISOString(),
      },
      selection: null,
      statusMessage: 'Wall deleted',
    }));
  },

  setCustomBoundary: (points) => {
    if (points.length < 3) return;
    get().pushHistory();
    const { project } = get();
    const newWalls: WallSegment[] = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      newWalls.push({
        id: `wall-poly-${Date.now()}-${i}`,
        start: { ...a },
        end: { ...b },
        thickness: project.room.wallThickness,
        height: project.room.height,
        material: { ...project.room.wallMaterial },
      });
    }
    set((s) => ({
      project: {
        ...s.project,
        room: { ...s.project.room, customBoundary: points },
        walls: newWalls,
        openings: [],
        updatedAt: new Date().toISOString(),
      },
      statusMessage: `Custom ${points.length}-sided room boundary applied`,
    }));
  },

  addOpening: (opening) => {
    get().pushHistory();
    const id = `open-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    set((s) => ({
      project: {
        ...s.project,
        openings: [...s.project.openings, { ...opening, id }],
        updatedAt: new Date().toISOString(),
      },
      selection: { kind: 'opening', id },
      statusMessage: `${opening.type === 'door' ? 'Door' : 'Window'} added`,
    }));
  },

  updateOpening: (id, partial) => {
    set((s) => ({
      project: {
        ...s.project,
        openings: s.project.openings.map((o) =>
          o.id === id ? { ...o, ...partial } : o,
        ),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  deleteOpening: (id) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        openings: s.project.openings.filter((o) => o.id !== id),
        updatedAt: new Date().toISOString(),
      },
      selection: null,
    }));
  },

  addFurnitureAt: (catalogId, position, rotationY = 0) => {
    const item = FURNITURE_CATALOG.find((c) => c.catalogId === catalogId);
    if (!item) return '';
    get().pushHistory();
    const id = `furn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const yPos = item.elevation ?? position.y;
    const newItem: SceneFurniture = {
      id,
      catalogId: item.catalogId,
      name: item.name,
      category: item.category,
      position: { x: position.x, y: yPos, z: position.z },
      rotation: { x: 0, y: rotationY, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      dimensions: { ...item.dimensions },
      material: { ...item.defaultMaterial },
      accentColor: item.accentColor,
    };
    set((s) => ({
      project: {
        ...s.project,
        furniture: [...s.project.furniture, newItem],
        updatedAt: new Date().toISOString(),
      },
      selection: { kind: 'furniture', id },
      statusMessage: `Added ${item.name}`,
    }));
    return id;
  },

  updateFurniture: (id, partial, recordHistory = false) => {
    if (recordHistory) get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        furniture: s.project.furniture.map((f) =>
          f.id === id ? { ...f, ...partial } : f,
        ),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  deleteSelected: () => {
    const { selection } = get();
    if (!selection) return;
    if (selection.kind === 'furniture') {
      get().pushHistory();
      set((s) => ({
        project: {
          ...s.project,
          furniture: s.project.furniture.filter((f) => f.id !== selection.id),
          keyframes: s.project.keyframes.filter((k) => k.objectId !== selection.id),
          updatedAt: new Date().toISOString(),
        },
        selection: null,
        statusMessage: 'Object deleted',
      }));
    } else if (selection.kind === 'wall') {
      get().deleteWall(selection.id);
    } else if (selection.kind === 'opening') {
      get().deleteOpening(selection.id);
    } else if (selection.kind === 'light') {
      get().deleteLight(selection.id);
    }
  },

  applyMaterialToTarget: (target, matPartial, furnitureId) => {
    get().pushHistory();
    set((s) => {
      const p = s.project;
      if (target === 'floor') {
        return {
          project: {
            ...p,
            room: { ...p.room, floorMaterial: { ...p.room.floorMaterial, ...matPartial } },
            updatedAt: new Date().toISOString(),
          },
        };
      }
      if (target === 'ceiling') {
        return {
          project: {
            ...p,
            room: { ...p.room, ceilingMaterial: { ...p.room.ceilingMaterial, ...matPartial } },
            updatedAt: new Date().toISOString(),
          },
        };
      }
      if (target === 'wall') {
        const nextMat = { ...p.room.wallMaterial, ...matPartial };
        return {
          project: {
            ...p,
            room: { ...p.room, wallMaterial: nextMat },
            walls: p.walls.map((w) => ({ ...w, material: { ...w.material, ...matPartial } })),
            updatedAt: new Date().toISOString(),
          },
        };
      }
      if (target === 'furniture' && furnitureId) {
        return {
          project: {
            ...p,
            furniture: p.furniture.map((f) =>
              f.id === furnitureId
                ? { ...f, material: { ...f.material, ...matPartial } }
                : f,
            ),
            updatedAt: new Date().toISOString(),
          },
        };
      }
      return {};
    });
  },

  applyLightingPreset: (preset) => {
    get().pushHistory();
    const def = LIGHTING_PRESETS[preset];
    set((s) => ({
      project: {
        ...s.project,
        lightingPreset: preset,
        lights: def.lights.map((l, idx) => ({
          ...l,
          id: `light-${preset}-${idx + 1}`,
        })),
        updatedAt: new Date().toISOString(),
      },
      statusMessage: `Lighting preset: ${def.label}`,
    }));
  },

  addLight: (type) => {
    get().pushHistory();
    const id = `light-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const newLight: SceneLight = {
      id,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Light`,
      type,
      color: type === 'spot' || type === 'point' ? '#FDE68A' : '#FFFFFF',
      intensity: type === 'ambient' ? 0.35 : type === 'directional' ? 1.0 : 8.0,
      position: { x: 0, y: 2.4, z: 0 },
      target: { x: 0, y: 0, z: 0 },
      castShadow: type === 'directional',
      angle: 0.75,
      penumbra: 0.6,
      distance: 12,
      enabled: true,
    };
    set((s) => ({
      project: {
        ...s.project,
        lights: [...s.project.lights, newLight],
        updatedAt: new Date().toISOString(),
      },
      selection: { kind: 'light', id },
      statusMessage: `Added ${newLight.name}`,
    }));
  },

  updateLight: (id, partial) => {
    set((s) => ({
      project: {
        ...s.project,
        lights: s.project.lights.map((l) => (l.id === id ? { ...l, ...partial } : l)),
        updatedAt: new Date().toISOString(),
      },
    }));
  },

  deleteLight: (id) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        lights: s.project.lights.filter((l) => l.id !== id),
        updatedAt: new Date().toISOString(),
      },
      selection: null,
    }));
  },

  setCameraProjection: (projection) =>
    set((s) => ({
      project: { ...s.project, camera: { ...s.project.camera, projection } },
    })),

  setCameraPreset: (preset) =>
    set((s) => ({
      project: { ...s.project, camera: { ...s.project.camera, preset } },
      resetCameraNonce: s.resetCameraNonce + 1,
    })),

  triggerCameraReset: () =>
    set((s) => ({ resetCameraNonce: s.resetCameraNonce + 1 })),

  generate3DRoom: () => {
    const p = get().project;
    set({
      viewMode: '3d',
      isWalkthroughActive: false,
      statusMessage: `Generated 3D room (${p.walls.length} walls, ${p.openings.length} openings, ${p.furniture.length} objects)`,
    });
  },

  addMeasureLine: (start, end) =>
    set((s) => ({
      measureLines: [
        ...s.measureLines,
        { id: `meas-${Date.now()}`, start, end },
      ],
    })),

  clearMeasureLines: () => set({ measureLines: [] }),

  startWalkthrough: () =>
    set({
      viewMode: '3d',
      isWalkthroughActive: true,
      isWalkthroughPaused: false,
      walkthroughProgress: 0,
      statusMessage: 'Camera walkthrough started',
    }),

  pauseWalkthrough: () => set({ isWalkthroughPaused: true, statusMessage: 'Walkthrough paused' }),
  resumeWalkthrough: () => set({ isWalkthroughPaused: false, statusMessage: 'Walkthrough resumed' }),
  stopWalkthrough: () =>
    set({
      isWalkthroughActive: false,
      isWalkthroughPaused: false,
      walkthroughProgress: 0,
      statusMessage: 'Walkthrough stopped',
    }),
  setWalkthroughProgress: (walkthroughProgress) => set({ walkthroughProgress }),

  addKeyframeForSelected: (time, easing = 'easeInOut') => {
    const { selection, project } = get();
    if (!selection || selection.kind !== 'furniture') return;
    const furn = project.furniture.find((f) => f.id === selection.id);
    if (!furn) return;
    get().pushHistory();
    const kf: KeyframeEntry = {
      id: `kf-${Date.now()}`,
      objectId: furn.id,
      time: Number(time.toFixed(2)),
      position: { ...furn.position },
      rotation: { ...furn.rotation },
      scale: { ...furn.scale },
      easing,
    };
    // Replace if same objectId & close time
    const filtered = project.keyframes.filter(
      (k) => !(k.objectId === furn.id && Math.abs(k.time - kf.time) < 0.05),
    );
    set((s) => ({
      project: {
        ...s.project,
        keyframes: [...filtered, kf].sort((a, b) => a.time - b.time),
      },
      statusMessage: `Keyframe set for ${furn.name} at ${kf.time}s`,
    }));
  },

  deleteKeyframe: (id) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        keyframes: s.project.keyframes.filter((k) => k.id !== id),
      },
    }));
  },

  setKeyframePlaying: (isKeyframePlaying) => set({ isKeyframePlaying }),
  setKeyframeTime: (keyframeTime) => set({ keyframeTime }),
  setAnimationDuration: (animationDuration) =>
    set((s) => ({
      project: { ...s.project, animationDuration: Math.max(1, animationDuration) },
    })),

  registerExport2D: (export2DHandler) => set({ export2DHandler }),
  registerExport3D: (export3DHandler) => set({ export3DHandler }),

  exportProjectJSON: () => {
    const proj = get().project;
    const blob = new Blob([JSON.stringify(proj, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${proj.name.toLowerCase().replace(/\s+/g, '-')}.roomscape.json`;
    a.click();
    URL.revokeObjectURL(url);
    set({ statusMessage: 'Exported project JSON' });
  },
}));
