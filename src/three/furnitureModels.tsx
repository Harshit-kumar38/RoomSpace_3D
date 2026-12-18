import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { SceneFurniture, SurfaceMaterialConfig } from '../types/studio';
import {
  createRadialShadowTexture,
  getProceduralMaterialTextures,
  isSoftwareGl,
} from './proceduralTextures';

interface FurnitureModelProps {
  item: SceneFurniture;
  isSelected: boolean;
  onSelect: (id: string, group: THREE.Group | null) => void;
  groupRef?: React.Ref<THREE.Group>;
}

function usePrimaryMatProps(mat: SurfaceMaterialConfig, isSelected: boolean) {
  const tex = useMemo(
    () => getProceduralMaterialTextures(mat.type, 1),
    [mat.type],
  );
  return {
    color: mat.color,
    map: mat.type === 'glass' ? null : tex.map,
    bumpMap: mat.type === 'glass' ? null : tex.bumpMap,
    bumpScale: 0.008,
    roughness: mat.roughness,
    metalness: mat.metalness,
    transparent: mat.opacity < 0.99 || mat.type === 'glass',
    opacity: mat.opacity,
    emissive: isSelected ? '#14B8A6' : '#000000',
    emissiveIntensity: isSelected ? 0.14 : 0,
  };
}

const BedMesh: React.FC<{
  w: number;
  h: number;
  d: number;
  mat: ReturnType<typeof usePrimaryMatProps>;
  accent: string;
}> = ({ w, h, d, mat, accent }) => {
  const frameH = 0.24;
  const mattressH = 0.22;
  const headboardH = h;
  const pillowW = w * 0.36;
  return (
    <group>
      {/* Timber frame base */}
      <mesh position={[0, frameH / 2 + 0.06, 0]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, frameH, d]} />
        <meshStandardMaterial color={accent} roughness={0.55} metalness={0.04} />
      </mesh>
      {/* 4 corner legs */}
      {[
        [-w / 2 + 0.06, 0.03, -d / 2 + 0.06],
        [w / 2 - 0.06, 0.03, -d / 2 + 0.06],
        [-w / 2 + 0.06, 0.03, d / 2 - 0.06],
        [w / 2 - 0.06, 0.03, d / 2 - 0.06],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.03, 0.025, 0.06, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}
      {/* Headboard */}
      <mesh position={[0, headboardH / 2, -d / 2 + 0.045]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, headboardH, 0.09]} />
        <meshStandardMaterial color={accent} roughness={0.5} metalness={0.05} />
      </mesh>
      {/* Mattress */}
      <mesh position={[0, frameH + mattressH / 2 + 0.05, 0.03]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w - 0.08, mattressH, d - 0.14]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.9} metalness={0} />
      </mesh>
      {/* Duvet Blanket (uses primary material) */}
      <mesh position={[0, frameH + mattressH + 0.055, d * 0.14]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w - 0.04, 0.07, d * 0.65]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Pillows */}
      {w > 1.2 ? (
        <>
          <mesh position={[-w * 0.23, frameH + mattressH + 0.1, -d / 2 + 0.34]} castShadow={!isSoftwareGl}>
            <boxGeometry args={[pillowW, 0.11, 0.38]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.88} />
          </mesh>
          <mesh position={[w * 0.23, frameH + mattressH + 0.1, -d / 2 + 0.34]} castShadow={!isSoftwareGl}>
            <boxGeometry args={[pillowW, 0.11, 0.38]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.88} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, frameH + mattressH + 0.1, -d / 2 + 0.34]} castShadow={!isSoftwareGl}>
          <boxGeometry args={[w * 0.62, 0.11, 0.38]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.88} />
        </mesh>
      )}
    </group>
  );
};

const SofaMesh: React.FC<{
  w: number;
  h: number;
  d: number;
  isLShaped?: boolean;
  mat: ReturnType<typeof usePrimaryMatProps>;
  accent: string;
}> = ({ w, h, d, isLShaped, mat, accent }) => {
  const seatH = 0.24;
  const legH = 0.1;
  const armW = 0.16;
  const backD = 0.18;
  const seatDepth = isLShaped ? d * 0.56 : d;

  return (
    <group>
      {/* Main Base */}
      <mesh position={[0, legH + seatH / 2, isLShaped ? -d / 2 + seatDepth / 2 : 0]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, seatH, seatDepth]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* L-Shape Chaise Extension */}
      {isLShaped && (
        <mesh position={[w / 2 - w * 0.22, legH + seatH / 2, d / 2 - d * 0.22]} castShadow={!isSoftwareGl} receiveShadow>
          <boxGeometry args={[w * 0.44, seatH, d * 0.48]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      )}
      {/* Backrest */}
      <mesh
        position={[0, legH + seatH + (h - legH - seatH) / 2 - 0.04, isLShaped ? -d / 2 + backD / 2 : -d / 2 + backD / 2]}
        castShadow={!isSoftwareGl}
      >
        <boxGeometry args={[w, h - legH - seatH + 0.04, backD]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Left & Right Armrests */}
      <mesh position={[-w / 2 + armW / 2, legH + seatH + 0.11, isLShaped ? -d / 2 + seatDepth / 2 : 0]} castShadow={!isSoftwareGl}>
        <boxGeometry args={[armW, 0.24, seatDepth]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      <mesh position={[w / 2 - armW / 2, legH + seatH + 0.11, isLShaped ? -d / 2 + seatDepth / 2 : 0]} castShadow={!isSoftwareGl}>
        <boxGeometry args={[armW, 0.24, seatDepth]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Accent Throw Pillows */}
      <mesh position={[-w / 2 + armW + 0.18, legH + seatH + 0.16, isLShaped ? -d / 2 + backD + 0.14 : -d / 2 + backD + 0.14]} rotation={[0.2, 0.25, 0]}>
        <boxGeometry args={[0.32, 0.3, 0.1]} />
        <meshStandardMaterial color={accent} roughness={0.85} />
      </mesh>
      {/* Metal/Wood Legs */}
      {[
        [-w / 2 + 0.08, legH / 2, -d / 2 + 0.08],
        [w / 2 - 0.08, legH / 2, -d / 2 + 0.08],
        [-w / 2 + 0.08, legH / 2, (isLShaped ? -d / 2 + seatDepth : d / 2) - 0.08],
        [w / 2 - 0.08, legH / 2, d / 2 - 0.08],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.025, 0.018, legH, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

const TableMesh: React.FC<{
  w: number;
  h: number;
  d: number;
  hasShelf?: boolean;
  mat: ReturnType<typeof usePrimaryMatProps>;
  accent: string;
}> = ({ w, h, d, hasShelf, mat, accent }) => {
  const topT = 0.045;
  const legH = h - topT;
  const legOffX = w / 2 - 0.07;
  const legOffZ = d / 2 - 0.07;
  return (
    <group>
      {/* Tabletop */}
      <mesh position={[0, h - topT / 2, 0]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, topT, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Apron frame */}
      <mesh position={[0, h - topT - 0.03, 0]}>
        <boxGeometry args={[w - 0.14, 0.05, d - 0.14]} />
        <meshStandardMaterial color={accent} roughness={0.45} metalness={0.35} />
      </mesh>
      {/* Optional lower shelf */}
      {hasShelf && (
        <mesh position={[0, h * 0.3, 0]} castShadow={!isSoftwareGl} receiveShadow>
          <boxGeometry args={[w - 0.14, 0.028, d - 0.14]} />
          <meshStandardMaterial {...mat} />
        </mesh>
      )}
      {/* 4 Tapered Legs */}
      {[
        [-legOffX, legH / 2, -legOffZ],
        [legOffX, legH / 2, -legOffZ],
        [-legOffX, legH / 2, legOffZ],
        [legOffX, legH / 2, legOffZ],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow={!isSoftwareGl}>
          <boxGeometry args={[0.048, legH, 0.048]} />
          <meshStandardMaterial color={accent} roughness={0.38} metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

const ChairMesh: React.FC<{
  w: number;
  h: number;
  d: number;
  mat: ReturnType<typeof usePrimaryMatProps>;
  accent: string;
}> = ({ w, h, d, mat, accent }) => {
  const seatY = 0.44;
  return (
    <group>
      {/* Seat Cushion */}
      <mesh position={[0, seatY, 0]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, 0.06, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, seatY + (h - seatY) / 2, -d / 2 + 0.035]} castShadow={!isSoftwareGl}>
        <boxGeometry args={[w * 0.92, h - seatY, 0.055]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* 4 Legs */}
      {[
        [-w / 2 + 0.05, seatY / 2, -d / 2 + 0.05],
        [w / 2 - 0.05, seatY / 2, -d / 2 + 0.05],
        [-w / 2 + 0.05, seatY / 2, d / 2 - 0.05],
        [w / 2 - 0.05, seatY / 2, d / 2 - 0.05],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow={!isSoftwareGl}>
          <cylinderGeometry args={[0.022, 0.016, seatY, 8]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.35} />
        </mesh>
      ))}
    </group>
  );
};

const CabinetMesh: React.FC<{
  w: number;
  h: number;
  d: number;
  doors?: number;
  mat: ReturnType<typeof usePrimaryMatProps>;
  accent: string;
}> = ({ w, h, d, doors = 2, mat, accent }) => {
  return (
    <group>
      {/* Main Cabinet Body */}
      <mesh position={[0, h / 2, 0]} castShadow={!isSoftwareGl} receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial {...mat} />
      </mesh>
      {/* Plinth Base */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[w - 0.04, 0.08, d - 0.04]} />
        <meshStandardMaterial color="#1E293B" roughness={0.7} />
      </mesh>
      {/* Door Seams & Handles */}
      {Array.from({ length: doors }).map((_, idx) => {
        const doorW = w / doors;
        const xCenter = -w / 2 + doorW * (idx + 0.5);
        return (
          <group key={idx}>
            <mesh position={[xCenter, h / 2 + 0.02, d / 2 + 0.008]}>
              <boxGeometry args={[doorW - 0.025, h - 0.12, 0.014]} />
              <meshStandardMaterial {...mat} />
            </mesh>
            <mesh position={[xCenter + (idx % 2 === 0 ? doorW * 0.3 : -doorW * 0.3), h * 0.52, d / 2 + 0.03]}>
              <boxGeometry args={[0.018, 0.18, 0.025]} />
              <meshStandardMaterial color={accent} roughness={0.22} metalness={0.85} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const FurnitureModel: React.FC<FurnitureModelProps> = ({
  item,
  isSelected,
  onSelect,
  groupRef,
}) => {
  const matProps = usePrimaryMatProps(item.material, isSelected);
  const shadowTex = useMemo(() => createRadialShadowTexture(), []);
  const { width: w, height: h, depth: d } = item.dimensions;

  const renderModel = () => {
    switch (item.catalogId) {
      case 'single-bed':
      case 'double-bed':
      case 'king-bed':
        return <BedMesh w={w} h={h} d={d} mat={matProps} accent={item.accentColor} />;

      case 'wardrobe':
        return <CabinetMesh w={w} h={h} d={d} doors={3} mat={matProps} accent={item.accentColor} />;

      case 'bedside-table':
        return <CabinetMesh w={w} h={h} d={d} doors={1} mat={matProps} accent={item.accentColor} />;

      case 'dressing-table':
        return (
          <group>
            <TableMesh w={w} h={0.76} d={d} mat={matProps} accent={item.accentColor} />
            {/* Vanity Mirror Frame */}
            <mesh position={[0, 1.1, -d / 2 + 0.04]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[w * 0.65, 0.64, 0.04]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.3} metalness={0.5} />
            </mesh>
            <mesh position={[0, 1.1, -d / 2 + 0.065]}>
              <planeGeometry args={[w * 0.58, 0.56]} />
              <meshStandardMaterial color="#E0F2FE" roughness={0.05} metalness={0.92} />
            </mesh>
          </group>
        );

      case 'study-table':
      case 'dining-table':
        return <TableMesh w={w} h={h} d={d} mat={matProps} accent={item.accentColor} />;

      case 'coffee-table':
        return <TableMesh w={w} h={h} d={d} hasShelf mat={matProps} accent={item.accentColor} />;

      case 'chair':
      case 'dining-chair':
        return <ChairMesh w={w} h={h} d={d} mat={matProps} accent={item.accentColor} />;

      case 'single-sofa':
      case 'three-sofa':
        return <SofaMesh w={w} h={h} d={d} mat={matProps} accent={item.accentColor} />;

      case 'l-sofa':
        return <SofaMesh w={w} h={h} d={d} isLShaped mat={matProps} accent={item.accentColor} />;

      case 'tv-cabinet':
        return <CabinetMesh w={w} h={h} d={d} doors={3} mat={matProps} accent={item.accentColor} />;

      case 'television':
        return (
          <group>
            {/* Stand Base */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[w * 0.42, 0.03, 0.22]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.1, -0.02]}>
              <boxGeometry args={[0.08, 0.14, 0.06]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            {/* Bezel */}
            <mesh position={[0, h / 2 + 0.08, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[w, h - 0.12, 0.045]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Screen Panel */}
            <mesh position={[0, h / 2 + 0.08, 0.026]}>
              <planeGeometry args={[w - 0.05, h - 0.17]} />
              <meshStandardMaterial
                color="#0F172A"
                roughness={0.12}
                metalness={0.2}
                emissive={item.accentColor}
                emissiveIntensity={0.22}
              />
            </mesh>
          </group>
        );

      case 'bookshelf':
        return (
          <group>
            {/* Sides & Top/Bottom */}
            <mesh position={[-w / 2 + 0.02, h / 2, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[0.04, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[w / 2 - 0.02, h / 2, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[0.04, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h / 2, -d / 2 + 0.012]}>
              <boxGeometry args={[w, h, 0.024]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* 5 Shelves + Book Blocks */}
            {[0.04, 0.48, 0.94, 1.4, 1.92].map((sy, idx) => (
              <group key={idx}>
                <mesh position={[0, sy, 0]} castShadow={!isSoftwareGl} receiveShadow>
                  <boxGeometry args={[w - 0.04, 0.032, d]} />
                  <meshStandardMaterial {...matProps} />
                </mesh>
                {idx > 0 && idx < 4 && (
                  <mesh position={[-w * 0.18 + idx * 0.08, sy + 0.14, 0.02]}>
                    <boxGeometry args={[0.32, 0.24, d * 0.65]} />
                    <meshStandardMaterial
                      color={idx === 1 ? item.accentColor : idx === 2 ? '#0EA5E9' : '#D97706'}
                      roughness={0.75}
                    />
                  </mesh>
                )}
              </group>
            ))}
          </group>
        );

      case 'refrigerator':
        return (
          <group>
            <mesh position={[0, h / 2, 0]} castShadow={!isSoftwareGl} receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Upper/Lower door split + vertical handles */}
            <mesh position={[0, h * 0.64, d / 2 + 0.008]}>
              <boxGeometry args={[w - 0.02, h * 0.66, 0.018]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.16, d / 2 + 0.008]}>
              <boxGeometry args={[w - 0.02, h * 0.28, 0.018]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[w * 0.34, h * 0.6, d / 2 + 0.04]}>
              <boxGeometry args={[0.024, 0.55, 0.03]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.9} />
            </mesh>
            <mesh position={[w * 0.34, h * 0.18, d / 2 + 0.04]}>
              <boxGeometry args={[0.024, 0.25, 0.03]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.9} />
            </mesh>
          </group>
        );

      case 'kitchen-cabinets':
      case 'kitchen-counter':
        return (
          <group>
            <CabinetMesh w={w} h={h - 0.05} d={d} doors={3} mat={matProps} accent="#94A3B8" />
            {/* Thick Countertop Slab */}
            <mesh position={[0, h - 0.025, 0]} castShadow={!isSoftwareGl} receiveShadow>
              <boxGeometry args={[w + 0.04, 0.05, d + 0.04]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.22} metalness={0.08} />
            </mesh>
            {/* Steel Sink Basin */}
            <mesh position={[w * 0.22, h + 0.005, 0]}>
              <boxGeometry args={[0.48, 0.02, 0.38]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.88} />
            </mesh>
          </group>
        );

      case 'bathtub':
        return (
          <group>
            {/* Outer Tub Shell */}
            <mesh position={[0, h / 2, 0]} castShadow={!isSoftwareGl} receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Inner Recessed Basin */}
            <mesh position={[0, h - 0.08, 0]}>
              <boxGeometry args={[w - 0.16, 0.22, d - 0.16]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.25} />
            </mesh>
            {/* Chrome Faucet */}
            <mesh position={[-w / 2 + 0.12, h + 0.12, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.24, 10]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.15} metalness={0.95} />
            </mesh>
          </group>
        );

      case 'washbasin':
        return (
          <group>
            <CabinetMesh w={w} h={h * 0.72} d={d} doors={2} mat={matProps} accent={item.accentColor} />
            <mesh position={[0, h * 0.76, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[w + 0.03, 0.06, d + 0.03]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.15} metalness={0.05} />
            </mesh>
            <mesh position={[0, h * 0.86, 0.03]}>
              <cylinderGeometry args={[0.21, 0.16, 0.14, 16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.96, -d * 0.26]}>
              <cylinderGeometry args={[0.018, 0.02, 0.18, 10]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.18} metalness={0.92} />
            </mesh>
          </group>
        );

      case 'toilet':
        return (
          <group>
            <mesh position={[0, 0.19, 0.08]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.17, 0.14, 0.38, 14]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0.39, 0.08]}>
              <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0.56, -0.18]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[0.38, 0.42, 0.18]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
          </group>
        );

      case 'bathroom-cabinet':
        return <CabinetMesh w={w} h={h} d={d} doors={2} mat={matProps} accent={item.accentColor} />;

      case 'indoor-plant':
        return (
          <group>
            {/* Ceramic Pot */}
            <mesh position={[0, 0.21, 0]} castShadow={!isSoftwareGl} receiveShadow>
              <cylinderGeometry args={[0.21, 0.15, 0.42, 14]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Soil */}
            <mesh position={[0, 0.41, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.03, 14]} />
              <meshStandardMaterial color="#3E2723" roughness={0.95} />
            </mesh>
            {/* Trunk */}
            <mesh position={[0, 0.65, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.025, 0.035, 0.5, 8]} />
              <meshStandardMaterial color="#5D4037" roughness={0.85} />
            </mesh>
            {/* Foliage Clusters */}
            {[
              [0, 0.98, 0, 0.24],
              [-0.14, 0.85, 0.1, 0.18],
              [0.14, 0.88, -0.09, 0.19],
              [0.05, 1.12, 0.08, 0.16],
            ].map(([fx, fy, fz, fr], i) => (
              <mesh key={i} position={[fx, fy, fz]} castShadow={!isSoftwareGl}>
                <dodecahedronGeometry args={[fr, 1]} />
                <meshStandardMaterial color={item.accentColor} roughness={0.78} metalness={0.02} />
              </mesh>
            ))}
          </group>
        );

      case 'floor-lamp':
        return (
          <group>
            <mesh position={[0, 0.02, 0]} receiveShadow>
              <cylinderGeometry args={[0.18, 0.2, 0.04, 16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h * 0.46, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.018, 0.022, h * 0.86, 10]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            {/* Lamp Shade */}
            <mesh position={[0, h - 0.18, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.14, 0.22, 0.3, 18, 1, true]} />
              <meshStandardMaterial
                color={item.accentColor}
                roughness={0.75}
                emissive="#FDE68A"
                emissiveIntensity={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      case 'table-lamp':
        return (
          <group>
            <mesh position={[0, 0.11, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.07, 0.11, 0.22, 14]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0.34, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[0.1, 0.16, 0.22, 16, 1, true]} />
              <meshStandardMaterial
                color={item.accentColor}
                roughness={0.75}
                emissive="#FDE68A"
                emissiveIntensity={0.5}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );

      case 'wall-painting':
        return (
          <group>
            <mesh position={[0, 0, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0, d / 2 + 0.004]}>
              <planeGeometry args={[w - 0.1, h - 0.1]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.6} />
            </mesh>
          </group>
        );

      case 'wall-clock':
        return (
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[w / 2, w / 2, d, 24]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, 0, d / 2 + 0.004]}>
              <circleGeometry args={[w / 2 - 0.03, 24]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.06, d / 2 + 0.01]}>
              <boxGeometry args={[0.018, w * 0.28, 0.008]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0.06, 0, d / 2 + 0.012]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.015, w * 0.22, 0.008]} />
              <meshStandardMaterial color="#14B8A6" />
            </mesh>
          </group>
        );

      case 'rug':
        return (
          <group>
            <mesh position={[0, h / 2, 0]} receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h + 0.002, 0]}>
              <boxGeometry args={[w - 0.18, 0.004, d - 0.18]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.95} />
            </mesh>
          </group>
        );

      case 'decor-vase':
      default:
        return (
          <group>
            <mesh position={[0, h / 2, 0]} castShadow={!isSoftwareGl}>
              <cylinderGeometry args={[w * 0.35, w * 0.45, h, 16]} />
              <meshStandardMaterial {...matProps} />
            </mesh>
            <mesh position={[0, h + 0.03, 0]}>
              <cylinderGeometry args={[w * 0.24, w * 0.3, 0.08, 16]} />
              <meshStandardMaterial color={item.accentColor} roughness={0.3} />
            </mesh>
          </group>
        );
    }
  };

  return (
    <group
      ref={groupRef}
      position={[item.position.x, item.position.y, item.position.z]}
      rotation={[
        THREE.MathUtils.degToRad(item.rotation.x),
        THREE.MathUtils.degToRad(item.rotation.y),
        THREE.MathUtils.degToRad(item.rotation.z),
      ]}
      scale={[item.scale.x, item.scale.y, item.scale.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(item.id, e.eventObject as THREE.Group);
      }}
    >
      {renderModel()}

      {/* Contact grounding shadow for floor-level items */}
      {item.position.y <= 0.05 && item.catalogId !== 'rug' && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w * 1.18, d * 1.18]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Selection bounding highlight */}
      {isSelected && (
        <mesh position={[0, h / 2, 0]}>
          <boxGeometry args={[w + 0.06, h + 0.06, d + 0.06]} />
          <meshBasicMaterial color="#14B8A6" wireframe />
        </mesh>
      )}
    </group>
  );
};
