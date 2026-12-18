import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { RoomConfig, WallOpening, WallSegment } from '../types/studio';
import { getProceduralMaterialTextures, isSoftwareGl } from './proceduralTextures';

interface RoomBuilderProps {
  room: RoomConfig;
  walls: WallSegment[];
  openings: WallOpening[];
  selectedWallId?: string | null;
  selectedOpeningId?: string | null;
  cutawayWalls?: boolean;
  onSelectWall?: (wallId: string) => void;
  onSelectOpening?: (openingId: string) => void;
}

interface WallMeshProps {
  wall: WallSegment;
  openings: WallOpening[];
  isSelected: boolean;
  selectedOpeningId?: string | null;
  cutawayWalls?: boolean;
  onSelectWall?: (wallId: string) => void;
  onSelectOpening?: (openingId: string) => void;
}

const ArchitecturalWall: React.FC<WallMeshProps> = ({
  wall,
  openings,
  isSelected,
  selectedOpeningId,
  cutawayWalls,
  onSelectWall,
  onSelectOpening,
}) => {
  const effectiveHeight = cutawayWalls ? Math.min(wall.height, 1.05) : wall.height;

  const wallGeoData = useMemo(() => {
    const dx = wall.end.x - wall.start.x;
    const dz = wall.end.y - wall.start.y;
    const length = Math.max(0.2, Math.hypot(dx, dz));
    const angle = Math.atan2(dz, dx);
    const midX = (wall.start.x + wall.end.x) / 2;
    const midZ = (wall.start.y + wall.end.y) / 2;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, effectiveHeight);
    shape.lineTo(0, effectiveHeight);
    shape.closePath();

    const validOpenings: Array<{
      op: WallOpening;
      x0: number;
      x1: number;
      y0: number;
      y1: number;
    }> = [];

    for (const op of openings) {
      const halfW = op.width / 2;
      const x0 = Math.max(0.08, op.offset - halfW);
      const x1 = Math.min(length - 0.08, op.offset + halfW);
      const y0 = Math.max(0, op.sillHeight);
      const y1 = Math.min(effectiveHeight - 0.05, op.sillHeight + op.height);
      if (x1 - x0 > 0.15 && y1 - y0 > 0.2) {
        const hole = new THREE.Path();
        hole.moveTo(x0, y0);
        hole.lineTo(x1, y0);
        hole.lineTo(x1, y1);
        hole.lineTo(x0, y1);
        hole.closePath();
        shape.holes.push(hole);
        validOpenings.push({ op, x0, x1, y0, y1 });
      }
    }

    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: wall.thickness,
      bevelEnabled: false,
      steps: 1,
    });
    // Center extrusion thickness along local Z and shift local X so wall starts at -length/2
    geometry.translate(-length / 2, 0, -wall.thickness / 2);
    geometry.computeVertexNormals();

    return { geometry, length, angle, midX, midZ, validOpenings };
  }, [wall.start.x, wall.start.y, wall.end.x, wall.end.y, effectiveHeight, wall.thickness, openings]);

  const textures = useMemo(
    () => getProceduralMaterialTextures(wall.material.type, 2),
    [wall.material.type],
  );

  return (
    <group
      position={[wallGeoData.midX, 0, wallGeoData.midZ]}
      rotation={[0, -wallGeoData.angle, 0]}
    >
      <mesh
        geometry={wallGeoData.geometry}
        castShadow={!isSoftwareGl}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectWall?.(wall.id);
        }}
      >
        <meshStandardMaterial
          color={wall.material.color}
          map={wall.material.type === 'glass' ? null : textures.map}
          bumpMap={wall.material.type === 'glass' ? null : textures.bumpMap}
          bumpScale={0.012}
          roughness={wall.material.roughness}
          metalness={wall.material.metalness}
          transparent={wall.material.opacity < 0.99 || wall.material.type === 'glass'}
          opacity={wall.material.opacity}
          emissive={isSelected ? '#14B8A6' : '#000000'}
          emissiveIntensity={isSelected ? 0.16 : 0}
        />
      </mesh>

      {/* Architectural 3D Door & Window Assemblies inside cutouts */}
      {wallGeoData.validOpenings.map(({ op, x0, x1, y0, y1 }) => {
        const w = x1 - x0;
        const h = y1 - y0;
        const cx = (x0 + x1) / 2 - wallGeoData.length / 2;
        const cy = (y0 + y1) / 2;
        const opSelected = selectedOpeningId === op.id;

        if (op.type === 'door') {
          const frameT = 0.045;
          return (
            <group
              key={op.id}
              position={[cx, cy, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectOpening?.(op.id);
              }}
            >
              {/* Jamb Left & Right */}
              <mesh position={[-w / 2 + frameT / 2, 0, 0]} castShadow={!isSoftwareGl}>
                <boxGeometry args={[frameT, h, wall.thickness + 0.025]} />
                <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.15} />
              </mesh>
              <mesh position={[w / 2 - frameT / 2, 0, 0]} castShadow={!isSoftwareGl}>
                <boxGeometry args={[frameT, h, wall.thickness + 0.025]} />
                <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.15} />
              </mesh>
              {/* Header */}
              <mesh position={[0, h / 2 - frameT / 2, 0]} castShadow={!isSoftwareGl}>
                <boxGeometry args={[w, frameT, wall.thickness + 0.025]} />
                <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.15} />
              </mesh>
              {/* Slightly ajar architectural door leaf */}
              <group position={[-w / 2 + frameT, -h / 2, 0]} rotation={[0, 0.35, 0]}>
                <mesh
                  position={[(w - frameT * 2) / 2, (h - frameT) / 2, 0]}
                  castShadow={!isSoftwareGl}
                  receiveShadow
                >
                  <boxGeometry args={[w - frameT * 2, h - frameT, 0.045]} />
                  <meshStandardMaterial
                    color={op.color || '#7C5438'}
                    roughness={0.52}
                    metalness={0.06}
                    emissive={opSelected ? '#14B8A6' : '#000000'}
                    emissiveIntensity={opSelected ? 0.2 : 0}
                  />
                </mesh>
                {/* Door handle */}
                <mesh position={[w - frameT * 2 - 0.08, Math.min(0.95, h * 0.45), 0.035]}>
                  <boxGeometry args={[0.11, 0.025, 0.045]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.9} />
                </mesh>
              </group>
            </group>
          );
        }

        // Window assembly with sill, frame, mullion, and glass pane
        const frameT = 0.045;
        return (
          <group
            key={op.id}
            position={[cx, cy, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOpening?.(op.id);
            }}
          >
            {/* Outer perimeter frame */}
            <mesh position={[0, -h / 2 + frameT / 2, 0]} castShadow={!isSoftwareGl}>
              <boxGeometry args={[w + 0.06, frameT, wall.thickness + 0.06]} />
              <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[0, h / 2 - frameT / 2, 0]}>
              <boxGeometry args={[w, frameT, wall.thickness + 0.02]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[-w / 2 + frameT / 2, 0, 0]}>
              <boxGeometry args={[frameT, h, wall.thickness + 0.02]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.4} />
            </mesh>
            <mesh position={[w / 2 - frameT / 2, 0, 0]}>
              <boxGeometry args={[frameT, h, wall.thickness + 0.02]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.4} />
            </mesh>
            {/* Center vertical mullion */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.032, h - frameT * 2, wall.thickness * 0.5]} />
              <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.5} />
            </mesh>
            {/* Glass Pane */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[w - frameT * 2, h - frameT * 2, 0.018]} />
              <meshPhysicalMaterial
                color={op.color || '#BAE6FD'}
                roughness={0.06}
                metalness={0.1}
                transparent
                opacity={0.38}
                depthWrite={false}
                emissive={opSelected ? '#14B8A6' : '#0EA5E9'}
                emissiveIntensity={opSelected ? 0.25 : 0.06}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const RoomBuilder: React.FC<RoomBuilderProps> = ({
  room,
  walls,
  openings,
  selectedWallId,
  selectedOpeningId,
  cutawayWalls,
  onSelectWall,
  onSelectOpening,
}) => {
  const floorTex = useMemo(
    () => getProceduralMaterialTextures(room.floorMaterial.type, 4),
    [room.floorMaterial.type],
  );
  const ceilTex = useMemo(
    () => getProceduralMaterialTextures(room.ceilingMaterial.type, 3),
    [room.ceilingMaterial.type],
  );

  // Build floor & ceiling geometry from customBoundary if present, otherwise length x width
  const floorShapeGeo = useMemo(() => {
    if (room.customBoundary && room.customBoundary.length >= 3) {
      const shape = new THREE.Shape();
      room.customBoundary.forEach((pt, idx) => {
        if (idx === 0) shape.moveTo(pt.x, -pt.y);
        else shape.lineTo(pt.x, -pt.y);
      });
      shape.closePath();
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(-Math.PI / 2);
      return geo;
    }
    const geo = new THREE.PlaneGeometry(room.length, room.width);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [room.customBoundary, room.length, room.width]);

  return (
    <group>
      {/* Floor Slab */}
      <mesh geometry={floorShapeGeo} position={[0, 0, 0]} receiveShadow>
        <meshStandardMaterial
          color={room.floorMaterial.color}
          map={room.floorMaterial.type === 'glass' ? null : floorTex.map}
          bumpMap={room.floorMaterial.type === 'glass' ? null : floorTex.bumpMap}
          bumpScale={0.015}
          roughness={room.floorMaterial.roughness}
          metalness={room.floorMaterial.metalness}
          transparent={room.floorMaterial.opacity < 0.99}
          opacity={room.floorMaterial.opacity}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Subtle architectural plinth base under floor */}
      {!room.customBoundary && (
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <boxGeometry
            args={[
              room.length + room.wallThickness * 2,
              0.11,
              room.width + room.wallThickness * 2,
            ]}
          />
          <meshStandardMaterial color="#1E232D" roughness={0.85} metalness={0.05} />
        </mesh>
      )}

      {/* Optional Ceiling Slab */}
      {room.showCeiling && (
        <mesh
          geometry={floorShapeGeo}
          position={[0, room.height, 0]}
          rotation={[Math.PI, 0, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={room.ceilingMaterial.color}
            map={room.ceilingMaterial.type === 'glass' ? null : ceilTex.map}
            roughness={room.ceilingMaterial.roughness}
            metalness={room.ceilingMaterial.metalness}
            transparent={room.ceilingMaterial.opacity < 0.99}
            opacity={room.ceilingMaterial.opacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Generated Walls with Geometric Door/Window Openings */}
      {walls.map((wall) => (
        <ArchitecturalWall
          key={wall.id}
          wall={wall}
          openings={openings.filter((o) => o.wallId === wall.id)}
          isSelected={selectedWallId === wall.id}
          selectedOpeningId={selectedOpeningId}
          cutawayWalls={cutawayWalls}
          onSelectWall={onSelectWall}
          onSelectOpening={onSelectOpening}
        />
      ))}
    </group>
  );
};
