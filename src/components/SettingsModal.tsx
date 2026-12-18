import React from 'react';
import { X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

export const SettingsModal: React.FC = () => {
  const settingsOpen = useStudioStore((s) => s.settingsOpen);
  const settings = useStudioStore((s) => s.settings);
  const setSettingsOpen = useStudioStore((s) => s.setSettingsOpen);
  const updateSettings = useStudioStore((s) => s.updateSettings);

  if (!settingsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Settings"
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-[#191D24] border border-[#E7EAF0]/12 rounded-md shadow-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E7EAF0]/10 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#E7EAF0]">
            Workspace &amp; Grid Settings
          </h2>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close Settings"
            className="p-1 text-[#9AA4B2] hover:text-[#E7EAF0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Measurement Units</span>
            <select
              value={settings.units}
              onChange={(e) =>
                updateSettings({ units: e.target.value as 'm' | 'cm' | 'ft' })
              }
              className="bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1 text-xs text-[#E7EAF0]"
            >
              <option value="m">Metres (m)</option>
              <option value="cm">Centimetres (cm)</option>
              <option value="ft">Feet (ft)</option>
            </select>
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Grid Snap Increment</span>
            <select
              value={settings.gridSize}
              onChange={(e) =>
                updateSettings({ gridSize: Number(e.target.value) })
              }
              className="bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1 text-xs text-[#E7EAF0] font-mono-tabular"
            >
              <option value={0.1}>0.10 m</option>
              <option value={0.25}>0.25 m</option>
              <option value={0.5}>0.50 m</option>
              <option value={1}>1.00 m</option>
            </select>
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Snap Objects to Grid</span>
            <input
              type="checkbox"
              checked={settings.snapToGrid}
              onChange={(e) => updateSettings({ snapToGrid: e.target.checked })}
              className="accent-[#14B8A6]"
            />
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Show Coordinate Grid</span>
            <input
              type="checkbox"
              checked={settings.showGrid}
              onChange={(e) => updateSettings({ showGrid: e.target.checked })}
              className="accent-[#14B8A6]"
            />
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Show X/Y/Z Axes</span>
            <input
              type="checkbox"
              checked={settings.showAxes}
              onChange={(e) => updateSettings({ showAxes: e.target.checked })}
              className="accent-[#14B8A6]"
            />
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Show 2D Wall Dimensions</span>
            <input
              type="checkbox"
              checked={settings.showMeasurements}
              onChange={(e) =>
                updateSettings({ showMeasurements: e.target.checked })
              }
              className="accent-[#14B8A6]"
            />
          </label>

          <label className="flex items-center justify-between text-[#E7EAF0]">
            <span>Show 3D Transformation Matrices</span>
            <input
              type="checkbox"
              checked={settings.showTransformMath}
              onChange={(e) =>
                updateSettings({ showTransformMath: e.target.checked })
              }
              className="accent-[#14B8A6]"
            />
          </label>
        </div>

        <div className="px-4 py-3 border-t border-[#E7EAF0]/10 flex justify-end">
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="px-4 py-1.5 text-xs font-semibold rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
