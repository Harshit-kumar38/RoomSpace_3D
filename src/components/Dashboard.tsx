import React, { useState } from 'react';
import {
  Boxes,
  Copy,
  Cpu,
  FolderOpen,
  Plus,
  Trash2,
} from 'lucide-react';
import { PROJECT_TEMPLATES } from '../data/templates';
import { useStudioStore } from '../store/useStudioStore';
import type { ProjectData } from '../types/studio';

const ProjectFloorThumb: React.FC<{ project: ProjectData }> = ({ project }) => {
  const scale = 22;
  const cx = 110;
  const cy = 62;
  return (
    <svg
      viewBox="0 0 220 124"
      className="w-full h-32 bg-[#111318] border-b border-[#E7EAF0]/8"
    >
      {/* Subtle architectural grid */}
      <defs>
        <pattern id={`grid-${project.id}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="rgba(231,234,240,0.04)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="220" height="124" fill={`url(#grid-${project.id})`} />

      {/* Floor Fill */}
      <rect
        x={cx - (project.room.length * scale) / 2}
        y={cy - (project.room.width * scale) / 2}
        width={project.room.length * scale}
        height={project.room.width * scale}
        fill="#222833"
        fillOpacity="0.65"
      />

      {/* Furniture */}
      {project.furniture.map((f) => {
        const fw = f.dimensions.width * f.scale.x * scale;
        const fd = f.dimensions.depth * f.scale.z * scale;
        const fx = cx + f.position.x * scale;
        const fy = cy + f.position.z * scale;
        return (
          <g
            key={f.id}
            transform={`translate(${fx}, ${fy}) rotate(${f.rotation.y})`}
          >
            <rect
              x={-fw / 2}
              y={-fd / 2}
              width={fw}
              height={fd}
              fill={f.material.color}
              fillOpacity="0.7"
              stroke="#94A3B8"
              strokeWidth="0.7"
            />
          </g>
        );
      })}

      {/* Walls */}
      {project.walls.map((w) => (
        <line
          key={w.id}
          x1={cx + w.start.x * scale}
          y1={cy + w.start.y * scale}
          x2={cx + w.end.x * scale}
          y2={cy + w.end.y * scale}
          stroke="#CBD5E1"
          strokeWidth="2.5"
          strokeLinecap="square"
        />
      ))}
    </svg>
  );
};

export const Dashboard: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const createProjectFromTemplate = useStudioStore(
    (s) => s.createProjectFromTemplate,
  );
  const openProject = useStudioStore((s) => s.openProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const setCgmLabOpen = useStudioStore((s) => s.setCgmLabOpen);

  const [newName, setNewName] = useState('Custom Interior Studio');
  const [selectedTemplate, setSelectedTemplate] = useState('empty-room');
  const [length, setLength] = useState(6.0);
  const [width, setWidth] = useState(4.8);
  const [height, setHeight] = useState(2.9);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createProjectFromTemplate(selectedTemplate, newName, {
      length: Math.max(2, Math.min(20, length)),
      width: Math.max(2, Math.min(20, width)),
      height: Math.max(2, Math.min(6, height)),
    });
  };

  return (
    <div className="min-h-screen bg-[#111318] text-[#E7EAF0] flex flex-col">
      {/* Top Bar */}
      <header className="h-14 bg-[#191D24] border-b border-[#E7EAF0]/10 px-6 flex items-center justify-between gap-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <span className="w-8 h-8 rounded bg-[#14B8A6]/15 border border-[#14B8A6]/40 flex items-center justify-center text-[#14B8A6]">
            <Boxes className="w-4 h-4" />
          </span>
          <span className="font-display font-semibold text-base tracking-tight">
            RoomScape 3D
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#9AA4B2]">
          <a href="#create-project" className="hover:text-[#E7EAF0] whitespace-nowrap">
            Create Room
          </a>
          <a href="#templates" className="hover:text-[#E7EAF0] whitespace-nowrap">
            Templates
          </a>
          <a href="#recent-projects" className="hover:text-[#E7EAF0] whitespace-nowrap">
            Recent Projects
          </a>
          <button
            type="button"
            onClick={() => setCgmLabOpen(true)}
            className="hover:text-[#38BDF8] text-[#38BDF8] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Cpu className="w-3.5 h-3.5" />
            CGM Algorithm Lab
          </button>
        </nav>

        <button
          type="button"
          onClick={() => openProject(projects[0]?.id)}
          className="px-4 py-2 text-xs font-semibold rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] transition-colors whitespace-nowrap shrink-0"
        >
          Open Studio
        </button>
      </header>

      <main className="max-w-7xl w-full mx-auto px-6 py-8 space-y-10 flex-1">
        {/* Create New Project + Custom Room Dimensions */}
        <section
          id="create-project"
          className="bg-[#191D24] border border-[#E7EAF0]/10 rounded-md p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-5 space-y-2">
            <h1 className="font-display text-2xl font-semibold text-[#E7EAF0] tracking-tight">
              2D &amp; 3D Interior Planning Studio
            </h1>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">
              Draft architectural floor plans in 2D, convert layouts into interactive 3D rooms, customize PBR materials and illumination, and step through 17 foundational Computer Graphics algorithms.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCgmLabOpen(true)}
                className="px-3.5 py-2 text-xs font-medium rounded bg-[#222833] border border-[#0EA5E9]/35 text-[#38BDF8] hover:bg-[#2B3342] flex items-center gap-1.5"
              >
                <Cpu className="w-3.5 h-3.5" />
                Launch CGM Algorithm Lab
              </button>
            </div>
          </div>

          <form
            onSubmit={handleCreate}
            className="lg:col-span-7 bg-[#222833] border border-[#E7EAF0]/10 rounded p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-[#E7EAF0]">
                Create New Project
              </h2>
              <span className="text-[11px] text-[#9AA4B2]">Custom Dimensions</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-[11px] text-[#9AA4B2]">
                Project Name
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1.5 text-xs text-[#E7EAF0] focus:outline-none focus:border-[#14B8A6]"
                />
              </label>

              <label className="text-[11px] text-[#9AA4B2]">
                Base Template
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1.5 text-xs text-[#E7EAF0]"
                >
                  {PROJECT_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <label className="text-[11px] text-[#9AA4B2]">
                Length (m)
                <input
                  type="number"
                  step="0.2"
                  min="2"
                  max="20"
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1.5 text-xs font-mono-tabular text-[#E7EAF0]"
                />
              </label>
              <label className="text-[11px] text-[#9AA4B2]">
                Width (m)
                <input
                  type="number"
                  step="0.2"
                  min="2"
                  max="20"
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1.5 text-xs font-mono-tabular text-[#E7EAF0]"
                />
              </label>
              <label className="text-[11px] text-[#9AA4B2]">
                Ceiling Height (m)
                <input
                  type="number"
                  step="0.1"
                  min="2"
                  max="6"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="mt-1 w-full bg-[#111318] border border-[#E7EAF0]/12 rounded px-2.5 py-1.5 text-xs font-mono-tabular text-[#E7EAF0]"
                />
              </label>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create &amp; Launch Workspace
              </button>
            </div>
          </form>
        </section>

        {/* Project Templates */}
        <section id="templates" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-sm font-semibold text-[#E7EAF0]">
              Room Templates
            </h2>
            <span className="text-xs text-[#9AA4B2]">
              Bedroom · Living Room · Kitchen · Empty Shell
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROJECT_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-[#191D24] border border-[#E7EAF0]/10 rounded-md p-4 flex flex-col justify-between gap-4 hover:border-[#14B8A6]/45 transition-colors"
              >
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-[#E7EAF0]">
                    {tpl.name}
                  </h3>
                  <p className="text-xs text-[#9AA4B2] leading-relaxed">
                    {tpl.subtitle}
                  </p>
                  <p className="text-[11px] font-mono-tabular text-[#14B8A6]">
                    {tpl.dimensionsLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => createProjectFromTemplate(tpl.id, tpl.name)}
                  className="w-full py-1.5 px-3 rounded bg-[#222833] hover:bg-[#14B8A6] text-[#E7EAF0] hover:text-[#111318] text-xs font-medium transition-colors"
                >
                  Use Template
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Saved Projects */}
        <section id="recent-projects" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-sm font-semibold text-[#E7EAF0]">
              Recent Projects ({projects.length})
            </h2>
            <span className="text-xs text-[#9AA4B2]">Persisted in LocalStorage</span>
          </div>

          {projects.length === 0 ? (
            <div className="bg-[#191D24] border border-[#E7EAF0]/10 rounded-md p-8 text-center text-xs text-[#9AA4B2]">
              No saved projects yet. Create one from the form or templates above.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-[#191D24] border border-[#E7EAF0]/10 rounded-md overflow-hidden flex flex-col hover:border-[#E7EAF0]/25 transition-colors"
                >
                  <ProjectFloorThumb project={proj} />
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#E7EAF0] truncate">
                        {proj.name}
                      </h3>
                      <p className="text-xs text-[#9AA4B2] mt-1 font-mono-tabular">
                        {proj.room.length}m × {proj.room.width}m · {proj.furniture.length} objects ·{' '}
                        {new Date(proj.updatedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E7EAF0]/8">
                      <button
                        type="button"
                        onClick={() => openProject(proj.id)}
                        className="flex-1 py-1.5 px-3 rounded bg-[#14B8A6] text-[#111318] hover:bg-[#2DD4BF] text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        Open
                      </button>

                      <button
                        type="button"
                        onClick={() => duplicateProject(proj.id)}
                        aria-label={`Duplicate ${proj.name}`}
                        title="Duplicate Project"
                        className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-[#E7EAF0]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === proj.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            deleteProject(proj.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-medium"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(proj.id)}
                          aria-label={`Delete ${proj.name}`}
                          title="Delete Project"
                          className="p-1.5 rounded bg-[#222833] text-[#9AA4B2] hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
