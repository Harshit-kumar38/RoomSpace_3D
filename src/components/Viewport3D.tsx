import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  TransformControls,
} from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { LIGHTING_PRESETS } from '../data/templates';
import {
  evaluateCubicBezier3D,
  interpolateKeyframes,
} from '../math/transforms';
import { useStudioStore } from '../store/useStudioStore';
import { FurnitureModel } from '../three/furnitureModels';
import { isSoftwareGl } from '../three/proceduralTextures';
import { RoomBuilder } from '../three/RoomBuilder';
import type { CameraPreset, SceneFurniture } from '../types/studio';

const CAMERA_PRESET_VIEWS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  isometric: { pos: [5.4, 7.4, 6.2], target: [0, 0.4, 0] },
  front: { pos: [0, 2.2, 8.2], target: [0, 0.9, 0] },
  back: { pos: [0, 2.2, -8.2], target: [0, 0.9, 0] },
  left: { pos: [-8.2, 2.2, 0], target: [0, 0.9, 0] },
  right: { pos: [8.2, 2.2, 0], target: [0, 0.9, 0] },
  top: { pos: [0, 10.5, 0.01], target: [0, 0, 0] },
};

const StudioEnvironment: React.FC = () => {
  const { gl, scene, invalidate } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    const rt = pmrem.fromScene(env, 0.04);
    scene.environment = rt.texture;
    env.dispose();
    pmrem.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      rt.dispose();
    };
  }, [gl, scene, invalidate]);

  return null;
};

interface SceneRigProps {
  orbitRef: React.RefObject<OrbitControlsImpl | null>;
  cutawayWalls: boolean;
}

const SceneContent: React.FC<SceneRigProps> = ({ orbitRef, cutawayWalls }) => {
  const project = useStudioStore((s) => s.project);
  const selection = useStudioStore((s) => s.selection);
  const activeTool = useStudioStore((s) => s.activeTool);
  const settings = useStudioStore((s) => s.settings);
  const resetCameraNonce = useStudioStore((s) => s.resetCameraNonce);

  const isWalkthroughActive = useStudioStore((s) => s.isWalkthroughActive);
  const isWalkthroughPaused = useStudioStore((s) => s.isWalkthroughPaused);
  const walkthroughProgress = useStudioStore((s) => s.walkthroughProgress);
  const setWalkthroughProgress = useStudioStore((s) => s.setWalkthroughProgress);
  const stopWalkthrough = useStudioStore((s) => s.stopWalkthrough);

  const isKeyframePlaying = useStudioStore((s) => s.isKeyframePlaying);
  const keyframeTime = useStudioStore((s) => s.keyframeTime);
  const setKeyframeTime = useStudioStore((s) => s.setKeyframeTime);
  const setKeyframePlaying = useStudioStore((s) => s.setKeyframePlaying);

  const setSelection = useStudioStore((s) => s.setSelection);
  const updateFurniture = useStudioStore((s) => s.updateFurniture);
  const pushHistory = useStudioStore((s) => s.pushHistory);
  const setCursorWorld = useStudioStore((s) => s.setCursorWorld);
  const registerExport3D = useStudioStore((s) => s.registerExport3D);
  const setStatusMessage = useStudioStore((s) => s.setStatusMessage);

  const { camera, gl, scene, invalidate } = useThree();
  const groupRefs = useRef<Map<string, THREE.Group>>(new Map());
  const [selectedGroup, setSelectedGroup] = useState<THREE.Group | null>(null);
  const transitionActiveRef = useRef(false);
  const targetCamPosRef = useRef(new THREE.Vector3(5.4, 7.4, 6.2));
  const targetLookAtRef = useRef(new THREE.Vector3(0, 0.4, 0));
  const lastWalkTimerRef = useRef<number>(0);

  // Register 3D PNG Screenshot Export
  useEffect(() => {
    registerExport3D(() => {
      gl.render(scene, camera);
      const url = gl.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name.toLowerCase().replace(/\s+/g, '-')}-3d-render.png`;
      a.click();
      setStatusMessage('Exported 3D render PNG');
    });
    return () => registerExport3D(null);
  }, [gl, scene, camera, project.name, registerExport3D, setStatusMessage]);

  // Camera Preset transition trigger
  useEffect(() => {
    const preset = CAMERA_PRESET_VIEWS[project.camera.preset];
    targetCamPosRef.current.set(...preset.pos);
    targetLookAtRef.current.set(...preset.target);
    transitionActiveRef.current = true;
    invalidate();
  }, [project.camera.preset, project.camera.projection, resetCameraNonce, invalidate]);

  // Trigger render whenever project state changes
  useEffect(() => {
    invalidate();
  }, [project, selection, settings, activeTool, keyframeTime, cutawayWalls, invalidate]);

  // Attach TransformControls to selected furniture group
  useEffect(() => {
    if (selection?.kind === 'furniture') {
      setSelectedGroup(groupRefs.current.get(selection.id) ?? null);
    } else {
      setSelectedGroup(null);
    }
  }, [selection, project.furniture.length]);

  // Paced loop for camera preset damping, walkthrough, and keyframe playback
  useEffect(() => {
    if (!isWalkthroughActive && !isKeyframePlaying) return;
    const intervalMs = isSoftwareGl ? 85 : 16;
    lastWalkTimerRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastWalkTimerRef.current) / 1000);
      lastWalkTimerRef.current = now;

      if (isWalkthroughActive && !isWalkthroughPaused) {
        const nextP = walkthroughProgress + dt * 0.085;
        if (nextP >= 1) {
          stopWalkthrough();
        } else {
          setWalkthroughProgress(nextP);
        }
      }
      if (isKeyframePlaying) {
        const nextT = keyframeTime + dt;
        if (nextT >= project.animationDuration) {
          setKeyframeTime(0);
          setKeyframePlaying(false);
        } else {
          setKeyframeTime(nextT);
        }
      }
      invalidate();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [
    isWalkthroughActive,
    isWalkthroughPaused,
    walkthroughProgress,
    isKeyframePlaying,
    keyframeTime,
    project.animationDuration,
    setWalkthroughProgress,
    stopWalkthrough,
    setKeyframeTime,
    setKeyframePlaying,
    invalidate,
  ]);

  useFrame((_, delta) => {
    // 1. Smooth Camera Preset Transition
    if (transitionActiveRef.current && !isWalkthroughActive) {
      const controls = orbitRef.current;
      const damp = Math.min(1, delta * 7);
      camera.position.lerp(targetCamPosRef.current, damp);
      if (controls) {
        controls.target.lerp(targetLookAtRef.current, damp);
        controls.update();
      }
      if (camera.position.distanceTo(targetCamPosRef.current) < 0.04) {
        camera.position.copy(targetCamPosRef.current);
        if (controls) {
          controls.target.copy(targetLookAtRef.current);
          controls.update();
        }
        transitionActiveRef.current = false;
      } else {
        invalidate();
      }
    }

    // 2. Smooth Cubic Bezier Camera Walkthrough inside the room
    if (isWalkthroughActive) {
      const hx = Math.max(1.2, project.room.length * 0.34);
      const hz = Math.max(1.2, project.room.width * 0.34);
      const camPos = evaluateCubicBezier3D(
        { x: -hx, y: 1.65, z: hz },
        { x: hx, y: 1.65, z: hz * 0.5 },
        { x: hx * 0.8, y: 1.65, z: -hz * 0.9 },
        { x: -hx * 0.8, y: 1.65, z: -hz * 0.6 },
        walkthroughProgress,
      );
      const lookTarget = evaluateCubicBezier3D(
        { x: 0, y: 1.0, z: 0 },
        { x: 0.4, y: 1.05, z: -0.4 },
        { x: -0.3, y: 1.0, z: -0.2 },
        { x: 0, y: 0.95, z: 0.2 },
        walkthroughProgress,
      );
      camera.position.set(camPos.x, camPos.y, camPos.z);
      if (orbitRef.current) {
        orbitRef.current.target.set(lookTarget.x, lookTarget.y, lookTarget.z);
        orbitRef.current.update();
      } else {
        camera.lookAt(lookTarget.x, lookTarget.y, lookTarget.z);
      }
    }
  });

  // Compute animated furniture overrides during keyframe playback/scrubbing
  const displayedFurniture: SceneFurniture[] = useMemo(() => {
    if (project.keyframes.length === 0) return project.furniture;
    if (!isKeyframePlaying && keyframeTime === 0) return project.furniture;
    return project.furniture.map((f) => {
      const pose = interpolateKeyframes(project.keyframes, f.id, keyframeTime);
      if (!pose) return f;
      return {
        ...f,
        position: pose.position,
        rotation: pose.rotation,
        scale: pose.scale,
      };
    });
  }, [project.furniture, project.keyframes, isKeyframePlaying, keyframeTime]);

  const gizmoMode =
    activeTool === 'rotate'
      ? 'rotate'
      : activeTool === 'scale'
        ? 'scale'
        : 'translate';

  const presetMeta = LIGHTING_PRESETS[project.lightingPreset];

  return (
    <>
      <color attach="background" args={[presetMeta.bg]} />
      <fog attach="fog" args={[presetMeta.fog, 16, 42]} />

      <StudioEnvironment />

      {/* Cool/Warm Hemisphere Baseline Fill */}
      <hemisphereLight args={['#CBD5E1', '#1E293B', 0.42]} />

      {/* User-Controlled Lights */}
      {project.lights
        .filter((l) => l.enabled)
        .map((light) => {
          if (light.type === 'ambient') {
            return (
              <ambientLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
              />
            );
          }
          if (light.type === 'directional') {
            return (
              <directionalLight
                key={light.id}
                color={light.color}
                intensity={light.intensity}
                position={[light.position.x, light.position.y, light.position.z]}
                castShadow={!isSoftwareGl && light.castShadow}
                shadow-mapSize={[1024, 1024]}
                shadow-camera-left={-6}
                shadow-camera-right={6}
                shadow-camera-top={6}
                shadow-camera-bottom={-6}
                shadow-bias={-0.0005}
                shadow-normalBias={0.02}
              />
            );
          }
          if (light.type === 'point') {
            return (
              <group key={light.id} position={[light.position.x, light.position.y, light.position.z]}>
                <pointLight
                  color={light.color}
                  intensity={light.intensity}
                  distance={light.distance ?? 14}
                  decay={2}
                />
                {selection?.kind === 'light' && selection.id === light.id && (
                  <mesh>
                    <sphereGeometry args={[0.12, 12, 12]} />
                    <meshBasicMaterial color={light.color} wireframe />
                  </mesh>
                )}
              </group>
            );
          }
          return (
            <group key={light.id} position={[light.position.x, light.position.y, light.position.z]}>
              <spotLight
                color={light.color}
                intensity={light.intensity}
                angle={light.angle ?? 0.75}
                penumbra={light.penumbra ?? 0.6}
                distance={light.distance ?? 14}
                decay={2}
              />
              {selection?.kind === 'light' && selection.id === light.id && (
                <mesh>
                  <coneGeometry args={[0.14, 0.22, 10]} />
                  <meshBasicMaterial color={light.color} wireframe />
                </mesh>
              )}
            </group>
          );
        })}

      {/* Grid & Coordinate Axes */}
      {settings.showGrid && (
        <Grid
          position={[0, -0.005, 0]}
          args={[24, 24]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#262D3B"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#364154"
          fadeDistance={24}
          fadeStrength={1}
        />
      )}

      {settings.showAxes && <axesHelper args={[2.2]} />}

      {/* Invisible Ground Raycast Plane for Cursor Coordinates & Click-Deselect */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        onPointerMove={(e) => {
          setCursorWorld({
            x: Number(e.point.x.toFixed(2)),
            y: 0,
            z: Number(e.point.z.toFixed(2)),
          });
        }}
        onClick={(e) => {
          e.stopPropagation();
          setSelection({ kind: 'room' });
        }}
      >
        <planeGeometry args={[40, 40]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Architectural Room Shell */}
      <RoomBuilder
        room={project.room}
        walls={project.walls}
        openings={project.openings}
        selectedWallId={selection?.kind === 'wall' ? selection.id : null}
        selectedOpeningId={selection?.kind === 'opening' ? selection.id : null}
        cutawayWalls={cutawayWalls}
        onSelectWall={(wallId) => setSelection({ kind: 'wall', id: wallId })}
        onSelectOpening={(openingId) => setSelection({ kind: 'opening', id: openingId })}
      />

      {/* Furniture Objects */}
      {displayedFurniture.map((item) => (
        <FurnitureModel
          key={item.id}
          item={item}
          isSelected={selection?.kind === 'furniture' && selection.id === item.id}
          groupRef={(node) => {
            if (node) groupRefs.current.set(item.id, node);
            else groupRefs.current.delete(item.id);
          }}
          onSelect={(id) => {
            setSelection({ kind: 'furniture', id });
          }}
        />
      ))}

      {/* 3D Transform Gizmo for Selected Furniture */}
      {selectedGroup &&
        selection?.kind === 'furniture' &&
        !isWalkthroughActive &&
        (activeTool === 'select' ||
          activeTool === 'move' ||
          activeTool === 'rotate' ||
          activeTool === 'scale') && (
          <TransformControls
            object={selectedGroup}
            mode={gizmoMode}
            size={0.75}
            onMouseDown={() => {
              if (orbitRef.current) orbitRef.current.enabled = false;
              pushHistory();
            }}
            onMouseUp={() => {
              if (orbitRef.current) orbitRef.current.enabled = true;
              if (!selectedGroup) return;
              updateFurniture(selection.id, {
                position: {
                  x: Number(selectedGroup.position.x.toFixed(2)),
                  y: Number(Math.max(0, selectedGroup.position.y).toFixed(2)),
                  z: Number(selectedGroup.position.z.toFixed(2)),
                },
                rotation: {
                  x: Math.round(THREE.MathUtils.radToDeg(selectedGroup.rotation.x)),
                  y: Math.round(THREE.MathUtils.radToDeg(selectedGroup.rotation.y)),
                  z: Math.round(THREE.MathUtils.radToDeg(selectedGroup.rotation.z)),
                },
                scale: {
                  x: Number(Math.max(0.2, selectedGroup.scale.x).toFixed(2)),
                  y: Number(Math.max(0.2, selectedGroup.scale.y).toFixed(2)),
                  z: Number(Math.max(0.2, selectedGroup.scale.z).toFixed(2)),
                },
              });
              invalidate();
            }}
            onChange={() => invalidate()}
          />
        )}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enableDamping={!isSoftwareGl}
        dampingFactor={0.08}
        maxPolarAngle={Math.PI / 2 - 0.02}
        minDistance={1.5}
        maxDistance={24}
        onStart={() => {
          transitionActiveRef.current = false;
        }}
        onChange={() => invalidate()}
      />
    </>
  );
};

export const Viewport3D: React.FC = () => {
  const project = useStudioStore((s) => s.project);
  const addFurnitureAt = useStudioStore((s) => s.addFurnitureAt);
  const setCameraPreset = useStudioStore((s) => s.setCameraPreset);
  const setCameraProjection = useStudioStore((s) => s.setCameraProjection);
  const updateRoomConfig = useStudioStore((s) => s.updateRoomConfig);

  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglLost, setWebglLost] = useState(false);
  const [cutawayWalls, setCutawayWalls] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const catalogId = e.dataTransfer.getData('text/plain');
    if (!catalogId) return;
    addFurnitureAt(catalogId, { x: 0, y: 0, z: 0 }, 0);
  };

  return (
    <div
      ref={containerRef}
      data-testid="viewport-3d-container"
      className="relative w-full h-full bg-[#111318] overflow-hidden"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {webglLost ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#111318] text-[#9AA4B2] p-6 text-center">
          <p className="text-sm font-medium text-[#E7EAF0] mb-1">
            3D WebGL context was interrupted
          </p>
          <p className="text-xs">Switch to 2D Floor Plan or reload the page to restore 3D.</p>
        </div>
      ) : (
        <Canvas
          frameloop="demand"
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          gl={{
            antialias: !isSoftwareGl,
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (ev) => {
              ev.preventDefault();
              setWebglLost(true);
            });
            canvas.addEventListener('webglcontextrestored', () => {
              setWebglLost(false);
            });
          }}
        >
          {project.camera.projection === 'perspective' ? (
            <PerspectiveCamera
              makeDefault
              fov={project.camera.fov}
              near={0.1}
              far={100}
              position={[5.4, 7.4, 6.2]}
            />
          ) : (
            <OrthographicCamera
              makeDefault
              zoom={68}
              near={0.1}
              far={100}
              position={[5.4, 7.4, 6.2]}
            />
          )}

          <SceneContent orbitRef={orbitRef} cutawayWalls={cutawayWalls} />
        </Canvas>
      )}

      {/* Compact Top-Left Camera Projection & Ceiling Toggle */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <div className="flex items-center p-0.5 rounded bg-[#191D24] border border-[#E7EAF0]/10">
          <button
            type="button"
            onClick={() => setCameraProjection('perspective')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              project.camera.projection === 'perspective'
                ? 'bg-[#222833] text-[#14B8A6]'
                : 'text-[#9AA4B2] hover:text-[#E7EAF0]'
            }`}
          >
            Perspective
          </button>
          <button
            type="button"
            onClick={() => setCameraProjection('orthographic')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              project.camera.projection === 'orthographic'
                ? 'bg-[#222833] text-[#14B8A6]'
                : 'text-[#9AA4B2] hover:text-[#E7EAF0]'
            }`}
          >
            Orthographic
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            updateRoomConfig({ showCeiling: !project.room.showCeiling })
          }
          className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
            project.room.showCeiling
              ? 'bg-[#222833] text-[#14B8A6] border-[#14B8A6]/40'
              : 'bg-[#191D24] text-[#9AA4B2] border-[#E7EAF0]/10 hover:text-[#E7EAF0]'
          }`}
        >
          {project.room.showCeiling ? 'Ceiling: On' : 'Ceiling: Off'}
        </button>

        <button
          type="button"
          onClick={() => setCutawayWalls((v) => !v)}
          className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
            cutawayWalls
              ? 'bg-[#222833] text-[#14B8A6] border-[#14B8A6]/40'
              : 'bg-[#191D24] text-[#9AA4B2] border-[#E7EAF0]/10 hover:text-[#E7EAF0]'
          }`}
        >
          {cutawayWalls ? 'Cutaway: On' : 'Cutaway: Off'}
        </button>
      </div>

      {/* Bottom-Center Camera Presets Dock (non-occluding) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 p-1 rounded bg-[#191D24] border border-[#E7EAF0]/10">
        {(
          [
            ['isometric', 'Iso'],
            ['front', 'Front'],
            ['back', 'Back'],
            ['left', 'Left'],
            ['right', 'Right'],
            ['top', 'Top'],
          ] as Array<[CameraPreset, string]>
        ).map(([preset, label]) => (
          <button
            key={preset}
            type="button"
            onClick={() => setCameraPreset(preset)}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              project.camera.preset === preset
                ? 'bg-[#14B8A6] text-[#111318]'
                : 'text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};
