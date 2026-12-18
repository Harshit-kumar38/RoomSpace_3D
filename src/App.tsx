import { useEffect } from 'react';
import { AnimationTimeline } from './components/AnimationTimeline';
import { BottomStatusBar } from './components/BottomStatusBar';
import { CGMLabModal } from './components/CGMLabModal';
import { Dashboard } from './components/Dashboard';
import { FloorPlan2D } from './components/FloorPlan2D';
import { LeftSidebar } from './components/LeftSidebar';
import { LeftToolbar } from './components/LeftToolbar';
import { RightPropertiesPanel } from './components/RightPropertiesPanel';
import { SettingsModal } from './components/SettingsModal';
import { TopNav } from './components/TopNav';
import { Viewport3D } from './components/Viewport3D';
import { useStudioStore } from './store/useStudioStore';

export default function App() {
  const screen = useStudioStore((s) => s.screen);
  const viewMode = useStudioStore((s) => s.viewMode);

  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const deleteSelected = useStudioStore((s) => s.deleteSelected);
  const setActiveTool = useStudioStore((s) => s.setActiveTool);
  const setSelection = useStudioStore((s) => s.setSelection);
  const saveActiveProject = useStudioStore((s) => s.saveActiveProject);

  // Global Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Delete, G, R, S, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveActiveProject();
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected();
      } else if (e.key.toLowerCase() === 'g') {
        setActiveTool('move');
      } else if (e.key.toLowerCase() === 'r') {
        setActiveTool('rotate');
      } else if (e.key.toLowerCase() === 's') {
        setActiveTool('scale');
      } else if (e.key === 'Escape') {
        setActiveTool('select');
        setSelection(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, deleteSelected, setActiveTool, setSelection, saveActiveProject]);

  return (
    <>
      {screen === 'dashboard' ? (
        <Dashboard />
      ) : (
        <div
          data-testid="studio-workspace"
          className="h-screen w-screen overflow-hidden bg-[#111318] text-[#E7EAF0] flex flex-col"
        >
          <TopNav />

          <div className="flex-1 min-h-0 flex">
            <LeftToolbar />
            <LeftSidebar />

            {/* Central Viewport Area */}
            <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#111318]">
              <div className="flex-1 min-h-0 flex">
                {(viewMode === '2d' || viewMode === 'split') && (
                  <div
                    className={`${
                      viewMode === 'split'
                        ? 'w-1/2 border-r border-[#E7EAF0]/12'
                        : 'w-full'
                    } h-full min-w-0`}
                  >
                    <FloorPlan2D />
                  </div>
                )}

                {(viewMode === '3d' || viewMode === 'split') && (
                  <div
                    className={`${
                      viewMode === 'split' ? 'w-1/2' : 'w-full'
                    } h-full min-w-0`}
                  >
                    <Viewport3D />
                  </div>
                )}
              </div>

              <AnimationTimeline />
            </main>

            <RightPropertiesPanel />
          </div>

          <BottomStatusBar />
        </div>
      )}

      <CGMLabModal />
      <SettingsModal />
    </>
  );
}
