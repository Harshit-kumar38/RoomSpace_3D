import React, { useState } from 'react';
import {
  Boxes,
  ChevronDown,
  Cpu,
  Download,
  Film,
  FolderPlus,
  LayoutDashboard,
  Redo2,
  Save,
  Settings,
  Undo2,
  User,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import type { EditorViewMode } from '../types/studio';

export const TopNav: React.FC = () => {
  const project = useStudioStore((s) => s.project);
  const viewMode = useStudioStore((s) => s.viewMode);
  const undoStack = useStudioStore((s) => s.undoStack);
  const redoStack = useStudioStore((s) => s.redoStack);
  const timelineOpen = useStudioStore((s) => s.timelineOpen);
  const export2DHandler = useStudioStore((s) => s.export2DHandler);
  const export3DHandler = useStudioStore((s) => s.export3DHandler);

  const setScreen = useStudioStore((s) => s.setScreen);
  const setViewMode = useStudioStore((s) => s.setViewMode);
  const renameProject = useStudioStore((s) => s.renameProject);
  const saveActiveProject = useStudioStore((s) => s.saveActiveProject);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const exportProjectJSON = useStudioStore((s) => s.exportProjectJSON);
  const setCgmLabOpen = useStudioStore((s) => s.setCgmLabOpen);
  const setSettingsOpen = useStudioStore((s) => s.setSettingsOpen);
  const setTimelineOpen = useStudioStore((s) => s.setTimelineOpen);
  const generate3DRoom = useStudioStore((s) => s.generate3DRoom);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(project.name);
  const [exportOpen, setExportOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const commitName = () => {
    setEditingName(false);
    if (nameDraft.trim() && nameDraft.trim() !== project.name) {
      renameProject(project.id, nameDraft.trim());
    } else {
      setNameDraft(project.name);
    }
  };

  return (
    <header className="h-12 bg-[#191D24] border-b border-[#E7EAF0]/10 px-3 flex items-center justify-between gap-4 shrink-0 select-none z-30">
      {/* Left: Brand & Project Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setScreen('dashboard')}
          className="flex items-center gap-2 text-[#E7EAF0] hover:text-[#14B8A6] transition-colors whitespace-nowrap shrink-0"
          title="Return to Project Dashboard"
        >
          <span className="w-7 h-7 rounded bg-[#14B8A6]/15 border border-[#14B8A6]/40 flex items-center justify-center text-[#14B8A6]">
            <Boxes className="w-4 h-4" />
          </span>
          <span className="font-display font-semibold text-sm tracking-tight">
            RoomScape 3D
          </span>
        </button>

        <span className="text-[#E7EAF0]/20">/</span>

        {editingName ? (
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitName();
              if (e.key === 'Escape') {
                setNameDraft(project.name);
                setEditingName(false);
              }
            }}
            autoFocus
            aria-label="Project Name"
            className="bg-[#111318] border border-[#14B8A6] rounded px-2 py-0.5 text-xs text-[#E7EAF0] focus:outline-none w-44"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setNameDraft(project.name);
              setEditingName(true);
            }}
            className="text-xs font-medium text-[#E7EAF0] hover:text-[#14B8A6] truncate max-w-[180px] px-1.5 py-1 rounded hover:bg-[#222833] transition-colors"
            title="Click to rename project"
          >
            {project.name}
          </button>
        )}
      </div>

      {/* Center: Workspace Mode Switch */}
      <div className="flex items-center gap-2">
        <div className="flex items-center p-0.5 rounded bg-[#111318] border border-[#E7EAF0]/10">
          {(
            [
              ['2d', '2D Floor Plan'],
              ['3d', '3D Viewport'],
              ['split', 'Split View'],
            ] as Array<[EditorViewMode, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                viewMode === mode
                  ? 'bg-[#222833] text-[#14B8A6]'
                  : 'text-[#9AA4B2] hover:text-[#E7EAF0]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {viewMode !== '3d' && (
          <button
            type="button"
            onClick={generate3DRoom}
            className="px-3 py-1 text-xs font-semibold rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] transition-colors whitespace-nowrap shrink-0 hidden lg:inline-flex items-center gap-1.5"
          >
            <Boxes className="w-3.5 h-3.5" />
            Generate 3D Room
          </button>
        )}
      </div>

      {/* Right: Studio Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setScreen('dashboard')}
          className="px-2.5 py-1.5 text-xs font-medium text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833] rounded transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="New / Open Project"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">New</span>
        </button>

        <button
          type="button"
          onClick={saveActiveProject}
          className="px-2.5 py-1.5 text-xs font-medium text-[#E7EAF0] bg-[#222833] hover:bg-[#2B3342] border border-[#E7EAF0]/10 rounded transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Save Project to LocalStorage"
        >
          <Save className="w-3.5 h-3.5 text-[#14B8A6]" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <div className="flex items-center border border-[#E7EAF0]/10 rounded bg-[#111318]">
          <button
            type="button"
            onClick={undo}
            disabled={undoStack.length === 0}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            className="p-1.5 text-[#9AA4B2] hover:text-[#E7EAF0] disabled:opacity-30 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={redoStack.length === 0}
            aria-label="Redo"
            title="Redo (Ctrl+Y)"
            className="p-1.5 text-[#9AA4B2] hover:text-[#E7EAF0] disabled:opacity-30 border-l border-[#E7EAF0]/10 transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Animation Timeline Toggle */}
        <button
          type="button"
          onClick={() => setTimelineOpen(!timelineOpen)}
          className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            timelineOpen
              ? 'bg-[#14B8A6]/15 text-[#14B8A6] border-[#14B8A6]/40'
              : 'bg-[#111318] text-[#9AA4B2] border-[#E7EAF0]/10 hover:text-[#E7EAF0]'
          }`}
          title="Toggle Animation & Walkthrough Timeline"
        >
          <Film className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Animate</span>
        </button>

        {/* CGM Algorithm Lab */}
        <button
          type="button"
          onClick={() => setCgmLabOpen(true)}
          className="px-2.5 py-1.5 text-xs font-medium rounded bg-[#0EA5E9]/15 text-[#38BDF8] border border-[#0EA5E9]/30 hover:bg-[#0EA5E9]/25 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Open CGM Algorithm Lab"
        >
          <Cpu className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">CGM Lab</span>
        </button>

        {/* Export Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setExportOpen((o) => !o)}
            className="px-2.5 py-1.5 text-xs font-medium text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833] rounded transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
            title="Export Options"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Export</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {exportOpen && (
            <div
              className="absolute right-0 mt-1.5 w-52 bg-[#191D24] border border-[#E7EAF0]/12 rounded shadow-xl py-1 z-50"
              onMouseLeave={() => setExportOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  if (export2DHandler) {
                    export2DHandler();
                  } else {
                    setViewMode('2d');
                  }
                }}
                className="w-full text-left px-3 py-2 text-xs text-[#E7EAF0] hover:bg-[#222833] flex items-center justify-between"
              >
                <span>Export 2D Floor Plan (PNG)</span>
                {!export2DHandler && (
                  <span className="text-[10px] text-[#9AA4B2]">Switch 2D</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  if (export3DHandler) {
                    export3DHandler();
                  } else {
                    setViewMode('3d');
                  }
                }}
                className="w-full text-left px-3 py-2 text-xs text-[#E7EAF0] hover:bg-[#222833] flex items-center justify-between"
              >
                <span>Export 3D Viewport (PNG)</span>
                {!export3DHandler && (
                  <span className="text-[10px] text-[#9AA4B2]">Switch 3D</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setExportOpen(false);
                  exportProjectJSON();
                }}
                className="w-full text-left px-3 py-2 text-xs text-[#E7EAF0] hover:bg-[#222833]"
              >
                Export Project Config (JSON)
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Studio Settings"
          title="Grid, Units & Display Settings"
          className="p-1.5 text-[#9AA4B2] hover:text-[#E7EAF0] hover:bg-[#222833] rounded transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* User Profile Placeholder */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            aria-label="Designer Profile"
            title="CGM Lab Profile"
            className="w-7 h-7 rounded-full bg-[#222833] border border-[#E7EAF0]/15 flex items-center justify-center text-[#9AA4B2] hover:text-[#E7EAF0] transition-colors"
          >
            <User className="w-3.5 h-3.5" />
          </button>
          {profileOpen && (
            <div
              className="absolute right-0 mt-1.5 w-56 bg-[#191D24] border border-[#E7EAF0]/12 rounded shadow-xl p-3 z-50 text-xs"
              onMouseLeave={() => setProfileOpen(false)}
            >
              <p className="font-medium text-[#E7EAF0]">CGM Studio Workspace</p>
              <p className="text-[#9AA4B2] mt-0.5">Local Browser Storage Active</p>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setScreen('dashboard');
                }}
                className="mt-2.5 w-full py-1.5 px-2.5 rounded bg-[#222833] hover:bg-[#2D3544] text-[#E7EAF0] flex items-center gap-1.5"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#14B8A6]" />
                All Projects Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
