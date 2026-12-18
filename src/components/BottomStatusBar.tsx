import React from 'react';
import { useStudioStore } from '../store/useStudioStore';
import { isSoftwareGl } from '../three/proceduralTextures';

export const BottomStatusBar: React.FC = () => {
  const viewMode = useStudioStore((s) => s.viewMode);
  const activeTool = useStudioStore((s) => s.activeTool);
  const cursorWorld = useStudioStore((s) => s.cursorWorld);
  const selection = useStudioStore((s) => s.selection);
  const project = useStudioStore((s) => s.project);
  const settings = useStudioStore((s) => s.settings);
  const statusMessage = useStudioStore((s) => s.statusMessage);

  const selectedLabel = (() => {
    if (!selection || selection.kind === 'room') {
      return `Room (${project.room.length}m × ${project.room.width}m)`;
    }
    if (selection.kind === 'furniture') {
      return (
        project.furniture.find((f) => f.id === selection.id)?.name ?? 'Furniture'
      );
    }
    if (selection.kind === 'wall') return 'Wall Segment';
    if (selection.kind === 'opening') {
      const op = project.openings.find((o) => o.id === selection.id);
      return op ? (op.type === 'door' ? 'Door Assembly' : 'Window Assembly') : 'Opening';
    }
    if (selection.kind === 'light') {
      return project.lights.find((l) => l.id === selection.id)?.name ?? 'Light';
    }
    return 'None';
  })();

  return (
    <footer className="h-7 bg-[#191D24] border-t border-[#E7EAF0]/10 px-3 flex items-center justify-between text-[11px] text-[#9AA4B2] shrink-0 select-none">
      <div className="flex items-center gap-4 min-w-0 truncate">
        <span className="text-[#E7EAF0] font-medium whitespace-nowrap">
          Mode: {viewMode.toUpperCase()} · {activeTool}
        </span>
        <span className="font-mono-tabular whitespace-nowrap hidden sm:inline">
          Cursor: X {cursorWorld.x.toFixed(2)}m, Z {cursorWorld.z.toFixed(2)}m
        </span>
        <span className="truncate hidden md:inline">
          Selected: <span className="text-[#E7EAF0]">{selectedLabel}</span>
        </span>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="hidden lg:inline text-[#14B8A6]">{statusMessage}</span>
        <span className="whitespace-nowrap">
          Camera: {project.camera.projection === 'perspective' ? 'Persp' : 'Ortho'} /{' '}
          {project.camera.preset}
        </span>
        <span className="font-mono-tabular whitespace-nowrap">
          Units: {settings.units}
        </span>
        <span className="whitespace-nowrap hidden sm:inline">
          Renderer: {isSoftwareGl ? 'WebGL On-Demand' : 'WebGL PBR'}
        </span>
      </div>
    </footer>
  );
};
