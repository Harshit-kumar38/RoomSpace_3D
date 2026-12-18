export type MaterialType =
  | 'wood'
  | 'marble'
  | 'granite'
  | 'ceramic'
  | 'glass'
  | 'metal'
  | 'fabric'
  | 'concrete';

export type FurnitureCategory =
  | 'Bedroom'
  | 'Living Room'
  | 'Kitchen'
  | 'Bathroom'
  | 'Decoration';

export type ToolType =
  | 'select'
  | 'move'
  | 'rotate'
  | 'scale'
  | 'draw-wall'
  | 'add-door'
  | 'add-window'
  | 'add-furniture'
  | 'measure'
  | 'camera';

export type SidebarTab =
  | 'furniture'
  | 'structure'
  | 'materials'
  | 'lighting'
  | 'objects';

export type EditorViewMode = '2d' | '3d' | 'split';

export type CameraProjection = 'perspective' | 'orthographic';

export type CameraPreset =
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'top'
  | 'isometric';

export type LightingPreset =
  | 'daylight'
  | 'warm-indoor'
  | 'cool-indoor'
  | 'evening'
  | 'night';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface SurfaceMaterialConfig {
  type: MaterialType;
  color: string;
  roughness: number;
  metalness: number;
  opacity: number;
}

export interface WallOpening {
  id: string;
  wallId: string;
  type: 'door' | 'window';
  /** Distance from wall start in metres (center of opening) */
  offset: number;
  width: number;
  height: number;
  /** Bottom elevation from floor in metres (0 for door, ~0.9 for window) */
  sillHeight: number;
  color: string;
}

export interface WallSegment {
  id: string;
  start: Vec2;
  end: Vec2;
  thickness: number;
  height: number;
  material: SurfaceMaterialConfig;
}

export interface RoomConfig {
  length: number; // X dimension in metres
  width: number;  // Z dimension in metres
  height: number; // Y dimension in metres
  wallThickness: number;
  floorMaterial: SurfaceMaterialConfig;
  wallMaterial: SurfaceMaterialConfig;
  ceilingMaterial: SurfaceMaterialConfig;
  showCeiling: boolean;
  /** Optional custom boundary polygon vertices in 2D (metres, centered around 0,0) */
  customBoundary: Vec2[] | null;
}

export interface FurnitureCatalogItem {
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  dimensions: { width: number; height: number; depth: number };
  defaultMaterial: SurfaceMaterialConfig;
  accentColor: string;
  elevation?: number; // default y offset (e.g. wall painting / clock)
}

export interface SceneFurniture {
  id: string;
  catalogId: string;
  name: string;
  category: FurnitureCategory;
  position: Vec3;
  rotation: Vec3; // degrees
  scale: Vec3;
  dimensions: { width: number; height: number; depth: number };
  material: SurfaceMaterialConfig;
  accentColor: string;
}

export type SceneLightType = 'ambient' | 'directional' | 'point' | 'spot';

export interface SceneLight {
  id: string;
  name: string;
  type: SceneLightType;
  color: string;
  intensity: number;
  position: Vec3;
  target: Vec3;
  castShadow: boolean;
  angle?: number; // radians for spot
  penumbra?: number;
  distance?: number;
  enabled: boolean;
}

export interface KeyframeEntry {
  id: string;
  objectId: string;
  time: number; // seconds (0 to duration)
  position: Vec3;
  rotation: Vec3; // degrees
  scale: Vec3;
  easing: 'linear' | 'easeInOut' | 'easeOut';
}

export interface MeasureLine {
  id: string;
  start: Vec2;
  end: Vec2;
}

export interface ProjectData {
  id: string;
  name: string;
  templateId: string;
  createdAt: string;
  updatedAt: string;
  room: RoomConfig;
  walls: WallSegment[];
  openings: WallOpening[];
  furniture: SceneFurniture[];
  lights: SceneLight[];
  lightingPreset: LightingPreset;
  keyframes: KeyframeEntry[];
  animationDuration: number;
  camera: {
    projection: CameraProjection;
    preset: CameraPreset;
    fov: number;
  };
}

export interface StudioSettings {
  gridSize: number; // metres, e.g. 0.25 or 0.5
  snapToGrid: boolean;
  showGrid: boolean;
  showAxes: boolean;
  showMeasurements: boolean;
  units: 'm' | 'cm' | 'ft';
  showTransformMath: boolean;
}
