import React from 'react';
import {
  Pause,
  Play,
  Plus,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

export const AnimationTimeline: React.FC = () => {
  const timelineOpen = useStudioStore((s) => s.timelineOpen);
  const project = useStudioStore((s) => s.project);
  const selection = useStudioStore((s) => s.selection);

  const isWalkthroughActive = useStudioStore((s) => s.isWalkthroughActive);
  const isWalkthroughPaused = useStudioStore((s) => s.isWalkthroughPaused);
  const walkthroughProgress = useStudioStore((s) => s.walkthroughProgress);

  const isKeyframePlaying = useStudioStore((s) => s.isKeyframePlaying);
  const keyframeTime = useStudioStore((s) => s.keyframeTime);

  const setTimelineOpen = useStudioStore((s) => s.setTimelineOpen);
  const startWalkthrough = useStudioStore((s) => s.startWalkthrough);
  const pauseWalkthrough = useStudioStore((s) => s.pauseWalkthrough);
  const resumeWalkthrough = useStudioStore((s) => s.resumeWalkthrough);
  const stopWalkthrough = useStudioStore((s) => s.stopWalkthrough);

  const addKeyframeForSelected = useStudioStore((s) => s.addKeyframeForSelected);
  const deleteKeyframe = useStudioStore((s) => s.deleteKeyframe);
  const setKeyframePlaying = useStudioStore((s) => s.setKeyframePlaying);
  const setKeyframeTime = useStudioStore((s) => s.setKeyframeTime);
  const setAnimationDuration = useStudioStore((s) => s.setAnimationDuration);

  if (!timelineOpen) return null;

  const selectedFurn =
    selection?.kind === 'furniture'
      ? project.furniture.find((f) => f.id === selection.id)
      : null;

  return (
    <div className="h-44 bg-[#191D24] border-t border-[#E7EAF0]/10 px-4 py-2.5 flex flex-col gap-2.5 shrink-0 select-none z-20">
      {/* Header Row: Walkthrough + Keyframe Playback */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Camera Walkthrough Controls */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#E7EAF0] flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-[#14B8A6]" />
            Camera Walkthrough
          </span>
          {!isWalkthroughActive ? (
            <button
              type="button"
              onClick={startWalkthrough}
              className="px-2.5 py-1 text-xs font-medium rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] flex items-center gap-1 whitespace-nowrap"
            >
              <Play className="w-3 h-3" />
              Start Walkthrough
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              {isWalkthroughPaused ? (
                <button
                  type="button"
                  onClick={resumeWalkthrough}
                  className="px-2.5 py-1 text-xs font-medium rounded bg-[#14B8A6] text-[#111318] flex items-center gap-1"
                >
                  <Play className="w-3 h-3" />
                  Resume
                </button>
              ) : (
                <button
                  type="button"
                  onClick={pauseWalkthrough}
                  className="px-2.5 py-1 text-xs font-medium rounded bg-[#222833] text-[#E7EAF0] border border-[#E7EAF0]/15 flex items-center gap-1"
                >
                  <Pause className="w-3 h-3" />
                  Pause
                </button>
              )}
              <button
                type="button"
                onClick={stopWalkthrough}
                className="px-2.5 py-1 text-xs font-medium rounded bg-red-500/20 text-red-300 border border-red-500/30 flex items-center gap-1"
              >
                <Square className="w-3 h-3" />
                Stop
              </button>
              <span className="text-[11px] font-mono-tabular text-[#9AA4B2]">
                {Math.round(walkthroughProgress * 100)}%
              </span>
            </div>
          )}
        </div>

        {/* Keyframe Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setKeyframePlaying(!isKeyframePlaying)}
            className="px-2.5 py-1 text-xs font-medium rounded bg-[#222833] hover:bg-[#2B3342] text-[#E7EAF0] border border-[#E7EAF0]/10 flex items-center gap-1 whitespace-nowrap"
          >
            {isKeyframePlaying ? (
              <>
                <Pause className="w-3 h-3 text-[#14B8A6]" /> Pause Tween
              </>
            ) : (
              <>
                <Play className="w-3 h-3 text-[#14B8A6]" /> Play Keyframes
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!selectedFurn}
            onClick={() => addKeyframeForSelected(keyframeTime, 'easeInOut')}
            className="px-2.5 py-1 text-xs font-medium rounded bg-[#0EA5E9]/15 text-[#38BDF8] border border-[#0EA5E9]/30 hover:bg-[#0EA5E9]/25 disabled:opacity-40 flex items-center gap-1 whitespace-nowrap"
            title={
              selectedFurn
                ? `Add keyframe for ${selectedFurn.name} at ${keyframeTime.toFixed(1)}s`
                : 'Select a furniture item first'
            }
          >
            <Plus className="w-3 h-3" />
            Add Keyframe {selectedFurn ? `(${selectedFurn.name})` : ''}
          </button>

          <label className="text-[11px] text-[#9AA4B2] flex items-center gap-1">
            Duration
            <input
              type="number"
              min="1"
              max="30"
              step="1"
              value={project.animationDuration}
              onChange={(e) => setAnimationDuration(Number(e.target.value))}
              className="w-12 bg-[#111318] border border-[#E7EAF0]/12 rounded px-1.5 py-0.5 text-xs font-mono-tabular text-[#E7EAF0]"
            />
            s
          </label>

          <button
            type="button"
            onClick={() => setTimelineOpen(false)}
            aria-label="Close Timeline"
            className="p-1 rounded text-[#9AA4B2] hover:text-[#E7EAF0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrubber */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-mono-tabular text-[#14B8A6] w-14">
          {keyframeTime.toFixed(2)}s
        </span>
        <input
          type="range"
          min={0}
          max={project.animationDuration}
          step={0.05}
          value={keyframeTime}
          aria-label="Animation Timeline Scrubber"
          onChange={(e) => setKeyframeTime(Number(e.target.value))}
          className="flex-1 h-1.5"
        />
        <span className="text-[11px] font-mono-tabular text-[#9AA4B2] w-12 text-right">
          {project.animationDuration.toFixed(1)}s
        </span>
      </div>

      {/* Keyframe Track List */}
      <div className="flex-1 overflow-x-auto flex items-center gap-2 bg-[#111318] border border-[#E7EAF0]/10 rounded px-2.5 py-1.5">
        {project.keyframes.length === 0 ? (
          <p className="text-[11px] text-[#9AA4B2]">
            No keyframes yet. Select any furniture object, move the scrubber, and click "Add Keyframe" to animate position, rotation, and scale.
          </p>
        ) : (
          project.keyframes.map((kf) => {
            const objName =
              project.furniture.find((f) => f.id === kf.objectId)?.name ?? 'Object';
            return (
              <div
                key={kf.id}
                className="px-2 py-1 rounded bg-[#222833] border border-[#E7EAF0]/10 flex items-center gap-2 text-[11px] shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setKeyframeTime(kf.time)}
                  className="text-left hover:text-[#14B8A6]"
                >
                  <span className="font-medium text-[#E7EAF0]">{objName}</span>{' '}
                  <span className="font-mono-tabular text-[#14B8A6]">
                    @{kf.time.toFixed(1)}s
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteKeyframe(kf.id)}
                  aria-label={`Delete keyframe at ${kf.time}s`}
                  className="text-[#9AA4B2] hover:text-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
