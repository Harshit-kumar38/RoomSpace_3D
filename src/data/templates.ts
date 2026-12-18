import type {
  FurnitureCatalogItem,
  LightingPreset,
  MaterialType,
  ProjectData,
  SceneLight,
  SurfaceMaterialConfig,
  WallSegment,
} from '../types/studio';

export const MATERIAL_PRESETS: Record<
  MaterialType,
  { label: string; defaultColor: string; roughness: number; metalness: number; opacity: number }
> = {
  wood: { label: 'Oak Wood', defaultColor: '#8B5E3C', roughness: 0.62, metalness: 0.04, opacity: 1 },
  marble: { label: 'Carrara Marble', defaultColor: '#E8E6E1', roughness: 0.18, metalness: 0.05, opacity: 1 },
  granite: { label: 'Speckled Granite', defaultColor: '#4B5563', roughness: 0.42, metalness: 0.08, opacity: 1 },
  ceramic: { label: 'Matte Ceramic', defaultColor: '#D6D3CD', roughness: 0.28, metalness: 0.02, opacity: 1 },
  glass: { label: 'Tempered Glass', defaultColor: '#BAE6FD', roughness: 0.08, metalness: 0.1, opacity: 0.42 },
  metal: { label: 'Brushed Steel', defaultColor: '#94A3B8', roughness: 0.22, metalness: 0.88, opacity: 1 },
  fabric: { label: 'Woven Linen', defaultColor: '#64748B', roughness: 0.88, metalness: 0.0, opacity: 1 },
  concrete: { label: 'Architectural Concrete', defaultColor: '#7C8594', roughness: 0.82, metalness: 0.03, opacity: 1 },
};

export const COLOR_SWATCHES = [
  '#F1F5F9',
  '#CBD5E1',
  '#64748B',
  '#334155',
  '#1E293B',
  '#8B5E3C',
  '#A67C52',
  '#D4A373',
  '#14B8A6',
  '#0EA5E9',
  '#3B82F6',
  '#6366F1',
  '#D97706',
  '#B45309',
  '#BE123C',
  '#15803D',
];

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  // BEDROOM
  {
    catalogId: 'single-bed',
    name: 'Single Bed',
    category: 'Bedroom',
    dimensions: { width: 1.05, height: 0.9, depth: 2.0 },
    defaultMaterial: { type: 'fabric', color: '#475569', roughness: 0.85, metalness: 0, opacity: 1 },
    accentColor: '#8B5E3C',
  },
  {
    catalogId: 'double-bed',
    name: 'Double Bed',
    category: 'Bedroom',
    dimensions: { width: 1.5, height: 0.95, depth: 2.05 },
    defaultMaterial: { type: 'fabric', color: '#64748B', roughness: 0.85, metalness: 0, opacity: 1 },
    accentColor: '#7C5438',
  },
  {
    catalogId: 'king-bed',
    name: 'King-Size Bed',
    category: 'Bedroom',
    dimensions: { width: 1.95, height: 1.05, depth: 2.15 },
    defaultMaterial: { type: 'fabric', color: '#334155', roughness: 0.86, metalness: 0, opacity: 1 },
    accentColor: '#6E472B',
  },
  {
    catalogId: 'wardrobe',
    name: 'Wardrobe',
    category: 'Bedroom',
    dimensions: { width: 1.6, height: 2.15, depth: 0.62 },
    defaultMaterial: { type: 'wood', color: '#7C5438', roughness: 0.55, metalness: 0.05, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'bedside-table',
    name: 'Bedside Table',
    category: 'Bedroom',
    dimensions: { width: 0.5, height: 0.55, depth: 0.44 },
    defaultMaterial: { type: 'wood', color: '#8B5E3C', roughness: 0.55, metalness: 0.04, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'dressing-table',
    name: 'Dressing Table',
    category: 'Bedroom',
    dimensions: { width: 1.2, height: 1.45, depth: 0.48 },
    defaultMaterial: { type: 'wood', color: '#A67C52', roughness: 0.48, metalness: 0.05, opacity: 1 },
    accentColor: '#CBD5E1',
  },
  {
    catalogId: 'study-table',
    name: 'Study Table',
    category: 'Bedroom',
    dimensions: { width: 1.35, height: 0.76, depth: 0.68 },
    defaultMaterial: { type: 'wood', color: '#8B5E3C', roughness: 0.5, metalness: 0.06, opacity: 1 },
    accentColor: '#334155',
  },
  {
    catalogId: 'chair',
    name: 'Accent Chair',
    category: 'Bedroom',
    dimensions: { width: 0.56, height: 0.85, depth: 0.56 },
    defaultMaterial: { type: 'fabric', color: '#0EA5E9', roughness: 0.8, metalness: 0.02, opacity: 1 },
    accentColor: '#7C5438',
  },

  // LIVING ROOM
  {
    catalogId: 'single-sofa',
    name: 'Single Armchair',
    category: 'Living Room',
    dimensions: { width: 0.92, height: 0.82, depth: 0.88 },
    defaultMaterial: { type: 'fabric', color: '#475569', roughness: 0.86, metalness: 0, opacity: 1 },
    accentColor: '#14B8A6',
  },
  {
    catalogId: 'three-sofa',
    name: 'Three-Seater Sofa',
    category: 'Living Room',
    dimensions: { width: 2.2, height: 0.84, depth: 0.94 },
    defaultMaterial: { type: 'fabric', color: '#334155', roughness: 0.88, metalness: 0, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'l-sofa',
    name: 'L-Shaped Sofa',
    category: 'Living Room',
    dimensions: { width: 2.55, height: 0.84, depth: 1.65 },
    defaultMaterial: { type: 'fabric', color: '#3B4659', roughness: 0.86, metalness: 0, opacity: 1 },
    accentColor: '#14B8A6',
  },
  {
    catalogId: 'coffee-table',
    name: 'Coffee Table',
    category: 'Living Room',
    dimensions: { width: 1.2, height: 0.42, depth: 0.65 },
    defaultMaterial: { type: 'wood', color: '#8B5E3C', roughness: 0.45, metalness: 0.05, opacity: 1 },
    accentColor: '#1E293B',
  },
  {
    catalogId: 'television',
    name: 'Widescreen TV',
    category: 'Living Room',
    dimensions: { width: 1.4, height: 0.82, depth: 0.14 },
    defaultMaterial: { type: 'metal', color: '#1E293B', roughness: 0.25, metalness: 0.75, opacity: 1 },
    accentColor: '#0EA5E9',
    elevation: 0.54,
  },
  {
    catalogId: 'tv-cabinet',
    name: 'TV Console',
    category: 'Living Room',
    dimensions: { width: 1.8, height: 0.52, depth: 0.44 },
    defaultMaterial: { type: 'wood', color: '#6E472B', roughness: 0.52, metalness: 0.05, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'bookshelf',
    name: 'Bookshelf',
    category: 'Living Room',
    dimensions: { width: 1.1, height: 1.95, depth: 0.36 },
    defaultMaterial: { type: 'wood', color: '#8B5E3C', roughness: 0.58, metalness: 0.04, opacity: 1 },
    accentColor: '#14B8A6',
  },

  // KITCHEN
  {
    catalogId: 'refrigerator',
    name: 'Refrigerator',
    category: 'Kitchen',
    dimensions: { width: 0.82, height: 1.92, depth: 0.76 },
    defaultMaterial: { type: 'metal', color: '#94A3B8', roughness: 0.22, metalness: 0.85, opacity: 1 },
    accentColor: '#334155',
  },
  {
    catalogId: 'kitchen-cabinets',
    name: 'Kitchen Cabinets',
    category: 'Kitchen',
    dimensions: { width: 2.0, height: 0.9, depth: 0.65 },
    defaultMaterial: { type: 'wood', color: '#CBD5E1', roughness: 0.38, metalness: 0.08, opacity: 1 },
    accentColor: '#4B5563',
  },
  {
    catalogId: 'dining-table',
    name: 'Dining Table',
    category: 'Kitchen',
    dimensions: { width: 1.7, height: 0.76, depth: 0.95 },
    defaultMaterial: { type: 'wood', color: '#8B5E3C', roughness: 0.46, metalness: 0.04, opacity: 1 },
    accentColor: '#334155',
  },
  {
    catalogId: 'dining-chair',
    name: 'Dining Chair',
    category: 'Kitchen',
    dimensions: { width: 0.48, height: 0.86, depth: 0.48 },
    defaultMaterial: { type: 'wood', color: '#7C5438', roughness: 0.52, metalness: 0.04, opacity: 1 },
    accentColor: '#64748B',
  },
  {
    catalogId: 'kitchen-counter',
    name: 'Kitchen Island',
    category: 'Kitchen',
    dimensions: { width: 1.85, height: 0.92, depth: 0.85 },
    defaultMaterial: { type: 'marble', color: '#E8E6E1', roughness: 0.2, metalness: 0.05, opacity: 1 },
    accentColor: '#334155',
  },

  // BATHROOM
  {
    catalogId: 'bathtub',
    name: 'Freestanding Bathtub',
    category: 'Bathroom',
    dimensions: { width: 1.7, height: 0.62, depth: 0.8 },
    defaultMaterial: { type: 'ceramic', color: '#F1F5F9', roughness: 0.14, metalness: 0.04, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'washbasin',
    name: 'Washbasin Vanity',
    category: 'Bathroom',
    dimensions: { width: 0.85, height: 0.86, depth: 0.52 },
    defaultMaterial: { type: 'ceramic', color: '#E2E8F0', roughness: 0.18, metalness: 0.05, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'toilet',
    name: 'Toilet',
    category: 'Bathroom',
    dimensions: { width: 0.42, height: 0.78, depth: 0.68 },
    defaultMaterial: { type: 'ceramic', color: '#F8FAFC', roughness: 0.16, metalness: 0.02, opacity: 1 },
    accentColor: '#94A3B8',
  },
  {
    catalogId: 'bathroom-cabinet',
    name: 'Bathroom Cabinet',
    category: 'Bathroom',
    dimensions: { width: 0.75, height: 1.65, depth: 0.36 },
    defaultMaterial: { type: 'wood', color: '#CBD5E1', roughness: 0.4, metalness: 0.05, opacity: 1 },
    accentColor: '#94A3B8',
  },

  // DECORATION
  {
    catalogId: 'indoor-plant',
    name: 'Indoor Plant',
    category: 'Decoration',
    dimensions: { width: 0.55, height: 1.25, depth: 0.55 },
    defaultMaterial: { type: 'ceramic', color: '#D6D3CD', roughness: 0.5, metalness: 0, opacity: 1 },
    accentColor: '#2E7D32',
  },
  {
    catalogId: 'floor-lamp',
    name: 'Floor Lamp',
    category: 'Decoration',
    dimensions: { width: 0.42, height: 1.68, depth: 0.42 },
    defaultMaterial: { type: 'metal', color: '#334155', roughness: 0.25, metalness: 0.85, opacity: 1 },
    accentColor: '#FEF3C7',
  },
  {
    catalogId: 'table-lamp',
    name: 'Table Lamp',
    category: 'Decoration',
    dimensions: { width: 0.32, height: 0.48, depth: 0.32 },
    defaultMaterial: { type: 'ceramic', color: '#CBD5E1', roughness: 0.35, metalness: 0.1, opacity: 1 },
    accentColor: '#FDE68A',
    elevation: 0.55,
  },
  {
    catalogId: 'wall-painting',
    name: 'Wall Painting',
    category: 'Decoration',
    dimensions: { width: 1.15, height: 0.8, depth: 0.06 },
    defaultMaterial: { type: 'wood', color: '#1E293B', roughness: 0.45, metalness: 0.1, opacity: 1 },
    accentColor: '#14B8A6',
    elevation: 1.35,
  },
  {
    catalogId: 'wall-clock',
    name: 'Wall Clock',
    category: 'Decoration',
    dimensions: { width: 0.46, height: 0.46, depth: 0.07 },
    defaultMaterial: { type: 'metal', color: '#334155', roughness: 0.28, metalness: 0.8, opacity: 1 },
    accentColor: '#F8FAFC',
    elevation: 1.65,
  },
  {
    catalogId: 'rug',
    name: 'Area Rug',
    category: 'Decoration',
    dimensions: { width: 2.2, height: 0.03, depth: 1.5 },
    defaultMaterial: { type: 'fabric', color: '#475569', roughness: 0.94, metalness: 0, opacity: 1 },
    accentColor: '#14B8A6',
  },
  {
    catalogId: 'decor-vase',
    name: 'Sculptural Vase',
    category: 'Decoration',
    dimensions: { width: 0.28, height: 0.45, depth: 0.28 },
    defaultMaterial: { type: 'ceramic', color: '#14B8A6', roughness: 0.22, metalness: 0.1, opacity: 1 },
    accentColor: '#F8FAFC',
    elevation: 0.42,
  },
];

export const LIGHTING_PRESETS: Record<
  LightingPreset,
  { label: string; bg: string; fog: string; lights: Omit<SceneLight, 'id'>[] }
> = {
  daylight: {
    label: 'Daylight',
    bg: '#161B24',
    fog: '#161B24',
    lights: [
      {
        name: 'Sky Ambient',
        type: 'ambient',
        color: '#E0F2FE',
        intensity: 0.45,
        position: { x: 0, y: 4, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        enabled: true,
      },
      {
        name: 'Morning Sun Key',
        type: 'directional',
        color: '#FFFBEB',
        intensity: 1.65,
        position: { x: 5.5, y: 7.5, z: 4.5 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: true,
        enabled: true,
      },
      {
        name: 'Ceiling Fill',
        type: 'point',
        color: '#F8FAFC',
        intensity: 6.5,
        position: { x: 0, y: 2.55, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        distance: 14,
        enabled: true,
      },
    ],
  },
  'warm-indoor': {
    label: 'Warm Indoor',
    bg: '#15161B',
    fog: '#15161B',
    lights: [
      {
        name: 'Warm Ambient',
        type: 'ambient',
        color: '#FDE68A',
        intensity: 0.35,
        position: { x: 0, y: 4, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        enabled: true,
      },
      {
        name: 'Soft Window Key',
        type: 'directional',
        color: '#FED7AA',
        intensity: 1.15,
        position: { x: 4.5, y: 6, z: 4 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: true,
        enabled: true,
      },
      {
        name: 'Chandelier Point',
        type: 'point',
        color: '#FBBF24',
        intensity: 11,
        position: { x: 0, y: 2.45, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        distance: 14,
        enabled: true,
      },
    ],
  },
  'cool-indoor': {
    label: 'Cool Indoor',
    bg: '#111620',
    fog: '#111620',
    lights: [
      {
        name: 'Cool Ambient',
        type: 'ambient',
        color: '#BAE6FD',
        intensity: 0.42,
        position: { x: 0, y: 4, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        enabled: true,
      },
      {
        name: 'Studio Daylight Key',
        type: 'directional',
        color: '#E0F2FE',
        intensity: 1.4,
        position: { x: -4.5, y: 7, z: 5 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: true,
        enabled: true,
      },
      {
        name: 'Recessed LED',
        type: 'spot',
        color: '#F0F9FF',
        intensity: 14,
        position: { x: 0, y: 2.65, z: 0.4 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        angle: 0.9,
        penumbra: 0.65,
        distance: 14,
        enabled: true,
      },
    ],
  },
  evening: {
    label: 'Evening',
    bg: '#101218',
    fog: '#101218',
    lights: [
      {
        name: 'Twilight Ambient',
        type: 'ambient',
        color: '#93C5FD',
        intensity: 0.24,
        position: { x: 0, y: 4, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        enabled: true,
      },
      {
        name: 'Golden Sunset Key',
        type: 'directional',
        color: '#FB923C',
        intensity: 1.05,
        position: { x: 6, y: 3.5, z: 5 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: true,
        enabled: true,
      },
      {
        name: 'Accent Lamp Glow',
        type: 'point',
        color: '#F59E0B',
        intensity: 9,
        position: { x: -1.4, y: 1.8, z: -1.2 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        distance: 12,
        enabled: true,
      },
    ],
  },
  night: {
    label: 'Night Mode',
    bg: '#0B0D12',
    fog: '#0B0D12',
    lights: [
      {
        name: 'Moonlight Ambient',
        type: 'ambient',
        color: '#64748B',
        intensity: 0.18,
        position: { x: 0, y: 4, z: 0 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        enabled: true,
      },
      {
        name: 'Moon Rim Light',
        type: 'directional',
        color: '#93C5FD',
        intensity: 0.55,
        position: { x: -5, y: 6, z: -4 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: true,
        enabled: true,
      },
      {
        name: 'Nightstand Spot',
        type: 'spot',
        color: '#FBBF24',
        intensity: 15,
        position: { x: 0.8, y: 2.3, z: -0.5 },
        target: { x: 0, y: 0, z: 0 },
        castShadow: false,
        angle: 0.75,
        penumbra: 0.75,
        distance: 12,
        enabled: true,
      },
    ],
  },
};

export function buildRectangularWalls(
  length: number,
  width: number,
  height: number,
  thickness: number,
  wallMaterial: SurfaceMaterialConfig,
): WallSegment[] {
  const hx = length / 2;
  const hz = width / 2;
  return [
    {
      id: 'wall-north',
      start: { x: -hx, y: -hz },
      end: { x: hx, y: -hz },
      thickness,
      height,
      material: { ...wallMaterial },
    },
    {
      id: 'wall-east',
      start: { x: hx, y: -hz },
      end: { x: hx, y: hz },
      thickness,
      height,
      material: { ...wallMaterial },
    },
    {
      id: 'wall-south',
      start: { x: hx, y: hz },
      end: { x: -hx, y: hz },
      thickness,
      height,
      material: { ...wallMaterial },
    },
    {
      id: 'wall-west',
      start: { x: -hx, y: hz },
      end: { x: -hx, y: -hz },
      thickness,
      height,
      material: { ...wallMaterial },
    },
  ];
}

function makeLightList(preset: LightingPreset): SceneLight[] {
  return LIGHTING_PRESETS[preset].lights.map((l, idx) => ({
    ...l,
    id: `light-${preset}-${idx + 1}`,
  }));
}

function spawnFurnitureItem(
  id: string,
  catalogId: string,
  position: { x: number; y: number; z: number },
  rotationY = 0,
  overrides?: Partial<{ name: string; color: string; type: MaterialType }>,
) {
  const item = FURNITURE_CATALOG.find((c) => c.catalogId === catalogId)!;
  return {
    id,
    catalogId: item.catalogId,
    name: overrides?.name ?? item.name,
    category: item.category,
    position: { ...position },
    rotation: { x: 0, y: rotationY, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    dimensions: { ...item.dimensions },
    material: {
      ...item.defaultMaterial,
      type: overrides?.type ?? item.defaultMaterial.type,
      color: overrides?.color ?? item.defaultMaterial.color,
    },
    accentColor: item.accentColor,
  };
}

export interface ProjectTemplateMeta {
  id: string;
  name: string;
  subtitle: string;
  dimensionsLabel: string;
  build: (customName?: string, customDims?: { length: number; width: number; height: number }) => ProjectData;
}

export const PROJECT_TEMPLATES: ProjectTemplateMeta[] = [
  {
    id: 'living-room',
    name: 'Modern Living Suite',
    subtitle: 'L-shaped lounge, media console, area rug & accent lighting',
    dimensionsLabel: '6.5m x 5.0m x 2.9m',
    build: (customName, dims) => {
      const length = dims?.length ?? 6.5;
      const width = dims?.width ?? 5.0;
      const height = dims?.height ?? 2.9;
      const wallMat: SurfaceMaterialConfig = {
        type: 'concrete',
        color: '#9AA4B2',
        roughness: 0.78,
        metalness: 0.02,
        opacity: 1,
      };
      const floorMat: SurfaceMaterialConfig = {
        type: 'wood',
        color: '#8B5E3C',
        roughness: 0.56,
        metalness: 0.04,
        opacity: 1,
      };
      const ceilMat: SurfaceMaterialConfig = {
        type: 'ceramic',
        color: '#E2E8F0',
        roughness: 0.85,
        metalness: 0,
        opacity: 1,
      };
      const now = new Date().toISOString();
      return {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName ?? 'Modern Living Suite',
        templateId: 'living-room',
        createdAt: now,
        updatedAt: now,
        room: {
          length,
          width,
          height,
          wallThickness: 0.16,
          floorMaterial: floorMat,
          wallMaterial: wallMat,
          ceilingMaterial: ceilMat,
          showCeiling: false,
          customBoundary: null,
        },
        walls: buildRectangularWalls(length, width, height, 0.16, wallMat),
        openings: [
          {
            id: 'open-door-1',
            wallId: 'wall-south',
            type: 'door',
            offset: 1.5,
            width: 0.95,
            height: 2.1,
            sillHeight: 0,
            color: '#7C5438',
          },
          {
            id: 'open-win-1',
            wallId: 'wall-east',
            type: 'window',
            offset: 2.5,
            width: 1.8,
            height: 1.35,
            sillHeight: 0.9,
            color: '#BAE6FD',
          },
        ],
        furniture: [
          spawnFurnitureItem('f-rug-1', 'rug', { x: -0.2, y: 0.02, z: 0.1 }, 0, { color: '#475569' }),
          spawnFurnitureItem('f-sofa-1', 'l-sofa', { x: -1.1, y: 0, z: -0.8 }, 90, { color: '#3B4659' }),
          spawnFurnitureItem('f-ctable-1', 'coffee-table', { x: 0.25, y: 0, z: 0.1 }, 90),
          spawnFurnitureItem('f-tvconsole-1', 'tv-cabinet', { x: 0.0, y: 0, z: -2.15 }, 0),
          spawnFurnitureItem('f-tv-1', 'television', { x: 0.0, y: 0.54, z: -2.18 }, 0),
          spawnFurnitureItem('f-lamp-1', 'floor-lamp', { x: -2.6, y: 0, z: -1.9 }, 0),
          spawnFurnitureItem('f-plant-1', 'indoor-plant', { x: 2.55, y: 0, z: -1.95 }, 0),
          spawnFurnitureItem('f-shelf-1', 'bookshelf', { x: -2.65, y: 0, z: 1.45 }, 90),
          spawnFurnitureItem('f-painting-1', 'wall-painting', { x: -3.12, y: 1.45, z: -0.1 }, 90),
        ],
        lights: makeLightList('daylight'),
        lightingPreset: 'daylight',
        keyframes: [
          {
            id: 'kf-demo-1',
            objectId: 'f-ctable-1',
            time: 0,
            position: { x: 0.25, y: 0, z: 0.1 },
            rotation: { x: 0, y: 90, z: 0 },
            scale: { x: 1, y: 1, z: 1 },
            easing: 'easeInOut',
          },
          {
            id: 'kf-demo-2',
            objectId: 'f-ctable-1',
            time: 3,
            position: { x: 0.25, y: 0, z: 0.65 },
            rotation: { x: 0, y: 90, z: 0 },
            scale: { x: 1, y: 1, z: 1 },
            easing: 'easeInOut',
          },
        ],
        animationDuration: 5,
        camera: { projection: 'perspective', preset: 'isometric', fov: 48 },
      };
    },
  },
  {
    id: 'bedroom',
    name: 'Master Bedroom',
    subtitle: 'King bed, wardrobe, bedside tables, study desk & wall art',
    dimensionsLabel: '5.2m x 4.4m x 2.8m',
    build: (customName, dims) => {
      const length = dims?.length ?? 5.2;
      const width = dims?.width ?? 4.4;
      const height = dims?.height ?? 2.8;
      const wallMat: SurfaceMaterialConfig = {
        type: 'concrete',
        color: '#CBD5E1',
        roughness: 0.82,
        metalness: 0.02,
        opacity: 1,
      };
      const floorMat: SurfaceMaterialConfig = {
        type: 'wood',
        color: '#A67C52',
        roughness: 0.52,
        metalness: 0.04,
        opacity: 1,
      };
      const ceilMat: SurfaceMaterialConfig = {
        type: 'ceramic',
        color: '#F1F5F9',
        roughness: 0.85,
        metalness: 0,
        opacity: 1,
      };
      const now = new Date().toISOString();
      return {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName ?? 'Master Bedroom',
        templateId: 'bedroom',
        createdAt: now,
        updatedAt: now,
        room: {
          length,
          width,
          height,
          wallThickness: 0.16,
          floorMaterial: floorMat,
          wallMaterial: wallMat,
          ceilingMaterial: ceilMat,
          showCeiling: false,
          customBoundary: null,
        },
        walls: buildRectangularWalls(length, width, height, 0.16, wallMat),
        openings: [
          {
            id: 'open-bed-door',
            wallId: 'wall-south',
            type: 'door',
            offset: 1.2,
            width: 0.9,
            height: 2.1,
            sillHeight: 0,
            color: '#7C5438',
          },
          {
            id: 'open-bed-win',
            wallId: 'wall-east',
            type: 'window',
            offset: 2.2,
            width: 1.6,
            height: 1.3,
            sillHeight: 0.95,
            color: '#BAE6FD',
          },
        ],
        furniture: [
          spawnFurnitureItem('b-rug-1', 'rug', { x: 0, y: 0.02, z: -0.35 }, 0, { color: '#64748B' }),
          spawnFurnitureItem('b-bed-1', 'king-bed', { x: 0, y: 0, z: -1.0 }, 0),
          spawnFurnitureItem('b-side-1', 'bedside-table', { x: -1.35, y: 0, z: -1.85 }, 0),
          spawnFurnitureItem('b-side-2', 'bedside-table', { x: 1.35, y: 0, z: -1.85 }, 0),
          spawnFurnitureItem('b-lamp-1', 'table-lamp', { x: -1.35, y: 0.55, z: -1.85 }, 0),
          spawnFurnitureItem('b-wardrobe-1', 'wardrobe', { x: -2.15, y: 0, z: 0.65 }, 90),
          spawnFurnitureItem('b-desk-1', 'study-table', { x: 1.45, y: 0, z: 1.45 }, 180),
          spawnFurnitureItem('b-chair-1', 'chair', { x: 1.45, y: 0, z: 0.85 }, 0),
          spawnFurnitureItem('b-paint-1', 'wall-painting', { x: 0, y: 1.45, z: -2.08 }, 0),
        ],
        lights: makeLightList('warm-indoor'),
        lightingPreset: 'warm-indoor',
        keyframes: [],
        animationDuration: 5,
        camera: { projection: 'perspective', preset: 'isometric', fov: 48 },
      };
    },
  },
  {
    id: 'kitchen',
    name: 'Architectural Kitchen',
    subtitle: 'Marble island, cabinetry, refrigerator & 4-seat dining set',
    dimensionsLabel: '6.0m x 4.8m x 2.9m',
    build: (customName, dims) => {
      const length = dims?.length ?? 6.0;
      const width = dims?.width ?? 4.8;
      const height = dims?.height ?? 2.9;
      const wallMat: SurfaceMaterialConfig = {
        type: 'ceramic',
        color: '#D6D3CD',
        roughness: 0.35,
        metalness: 0.02,
        opacity: 1,
      };
      const floorMat: SurfaceMaterialConfig = {
        type: 'granite',
        color: '#4B5563',
        roughness: 0.36,
        metalness: 0.06,
        opacity: 1,
      };
      const ceilMat: SurfaceMaterialConfig = {
        type: 'ceramic',
        color: '#F1F5F9',
        roughness: 0.85,
        metalness: 0,
        opacity: 1,
      };
      const now = new Date().toISOString();
      return {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName ?? 'Architectural Kitchen',
        templateId: 'kitchen',
        createdAt: now,
        updatedAt: now,
        room: {
          length,
          width,
          height,
          wallThickness: 0.16,
          floorMaterial: floorMat,
          wallMaterial: wallMat,
          ceilingMaterial: ceilMat,
          showCeiling: false,
          customBoundary: null,
        },
        walls: buildRectangularWalls(length, width, height, 0.16, wallMat),
        openings: [
          {
            id: 'open-kit-door',
            wallId: 'wall-west',
            type: 'door',
            offset: 3.6,
            width: 0.95,
            height: 2.1,
            sillHeight: 0,
            color: '#6E472B',
          },
          {
            id: 'open-kit-win',
            wallId: 'wall-north',
            type: 'window',
            offset: 3.0,
            width: 1.8,
            height: 1.15,
            sillHeight: 1.05,
            color: '#BAE6FD',
          },
        ],
        furniture: [
          spawnFurnitureItem('k-cab-1', 'kitchen-cabinets', { x: -0.4, y: 0, z: -1.98 }, 0),
          spawnFurnitureItem('k-fridge-1', 'refrigerator', { x: -2.4, y: 0, z: -1.92 }, 0),
          spawnFurnitureItem('k-island-1', 'kitchen-counter', { x: -0.4, y: 0, z: -0.45 }, 0),
          spawnFurnitureItem('k-table-1', 'dining-table', { x: 1.5, y: 0, z: 1.0 }, 0),
          spawnFurnitureItem('k-dchair-1', 'dining-chair', { x: 1.1, y: 0, z: 0.3 }, 0),
          spawnFurnitureItem('k-dchair-2', 'dining-chair', { x: 1.9, y: 0, z: 0.3 }, 0),
          spawnFurnitureItem('k-dchair-3', 'dining-chair', { x: 1.1, y: 0, z: 1.7 }, 180),
          spawnFurnitureItem('k-dchair-4', 'dining-chair', { x: 1.9, y: 0, z: 1.7 }, 180),
          spawnFurnitureItem('k-clock-1', 'wall-clock', { x: 2.88, y: 1.75, z: -0.4 }, -90),
        ],
        lights: makeLightList('cool-indoor'),
        lightingPreset: 'cool-indoor',
        keyframes: [],
        animationDuration: 5,
        camera: { projection: 'perspective', preset: 'isometric', fov: 48 },
      };
    },
  },
  {
    id: 'empty-room',
    name: 'Empty Studio Shell',
    subtitle: 'Blank rectangular perimeter ready for custom floor planning',
    dimensionsLabel: '5.0m x 4.0m x 2.8m',
    build: (customName, dims) => {
      const length = dims?.length ?? 5.0;
      const width = dims?.width ?? 4.0;
      const height = dims?.height ?? 2.8;
      const wallMat: SurfaceMaterialConfig = {
        type: 'concrete',
        color: '#9AA4B2',
        roughness: 0.8,
        metalness: 0.02,
        opacity: 1,
      };
      const floorMat: SurfaceMaterialConfig = {
        type: 'wood',
        color: '#8B5E3C',
        roughness: 0.58,
        metalness: 0.04,
        opacity: 1,
      };
      const ceilMat: SurfaceMaterialConfig = {
        type: 'ceramic',
        color: '#E2E8F0',
        roughness: 0.85,
        metalness: 0,
        opacity: 1,
      };
      const now = new Date().toISOString();
      return {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: customName ?? 'Untitled Room',
        templateId: 'empty-room',
        createdAt: now,
        updatedAt: now,
        room: {
          length,
          width,
          height,
          wallThickness: 0.16,
          floorMaterial: floorMat,
          wallMaterial: wallMat,
          ceilingMaterial: ceilMat,
          showCeiling: false,
          customBoundary: null,
        },
        walls: buildRectangularWalls(length, width, height, 0.16, wallMat),
        openings: [
          {
            id: 'open-empty-door',
            wallId: 'wall-south',
            type: 'door',
            offset: length * 0.3,
            width: 0.9,
            height: 2.1,
            sillHeight: 0,
            color: '#7C5438',
          },
        ],
        furniture: [],
        lights: makeLightList('daylight'),
        lightingPreset: 'daylight',
        keyframes: [],
        animationDuration: 5,
        camera: { projection: 'perspective', preset: 'isometric', fov: 48 },
      };
    },
  },
];
