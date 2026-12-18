import React from 'react';
import {
  AppWindow,
  Armchair,
  Camera,
  DoorOpen,
  Maximize2,
  MousePointer2,
  Move,
  PenTool,
  RotateCw,
  Ruler,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import type { ToolType } from '../types/studio';

const TOOLS: Array<{
  id: ToolType;
  label: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'select', label: 'Select', shortcut: 'Esc', icon: MousePointer2 },
  { id: 'move', label: 'Move', shortcut: 'G', icon: Move },
  { id: 'rotate', label: 'Rotate', shortcut: 'R', icon: RotateCw },
  { id: 'scale', label: 'Scale', shortcut: 'S', icon: Maximize2 },
  { id: 'draw-wall', label: 'Draw Wall', icon: PenTool },
  { id: 'add-door', label: 'Add Door', icon: DoorOpen },
  { id: 'add-window', label: 'Add Window', icon: AppWindow },
  { id: 'add-furniture', label: 'Add Furniture', icon: Armchair },
  { id: 'measure', label: 'Measure', icon: Ruler },
  { id: 'camera', label: 'Camera Pan/Orbit', icon: Camera },
];

export const LeftToolbar: React.FC = () => {
  const activeTool = useStudioStore((s) => s.activeTool);
  const viewMode = useStudioStore((s) => s.viewMode);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const setSidebarTab = useStudioStore((s) => s.setSidebarTab);
  const setViewMode = useStudioStore((s) => s.setViewMode);

  const handleSelectTool = (tool: ToolType) => {
    setActiveTool(tool);
    if (tool === 'add-furniture') {
      setSidebarTab('furniture');
    }
    if (
      (tool === 'draw-wall' ||
        tool === 'add-door' ||
        tool === 'add-window' ||
        tool === 'measure') &&
      viewMode === '3d'
    ) {
      setViewMode('split');
    }
  };

  return (
    <aside
      aria-label="Studio Tools"
      className="w-12 bg-[#191D24] border-r border-[#E7EAF0]/10 py-2 flex flex-col items-center gap-1 shrink-0 select-none z-20"
    >
      {TOOLS.map((tool, index) => {
        const Icon = tool.icon;
        const isActive = activeTool === tool.id;
        return (
          <React.Fragment key={tool.id}>
            {index === 4 && (
              <div className="w-7 h-px bg-[#E7EAF0]/10 my-1" aria-hidden="true" />
            )}
            {index === 8 && (
              <div className="w-7 h-px bg-[#E7EAF0]/10 my-1" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={() => handleSelectTool(tool.id)}
              aria-label={tool.label}
              title={
                tool.shortcut ? `${tool.label} (${tool.shortcut})` : tool.label
              }
              className={`w-9 h-9 rounded flex items-center justify-center transition-colors ${
                isActive
                  ? 'bg-[#14B8A6]/18 text-[#14B8A6] border border-[#14B8A6]/40'
                  : 'text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          </React.Fragment>
        );
      })}
    </aside>
  );
};
