import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Download,
  Loader2,
  MessageSquare,
  Plus,
  Printer,
  Search,
  Send,
} from 'lucide-react';
import type {
  CareerAnalysisResult,
  CareerPathOption,
  GeneratedRoadmap,
  MentorActionSuggestion,
  MilestoneItem,
  MilestoneType,
} from '../types/career';
import { buildRoadmapMarkdown, downloadMarkdownFile } from '../utils/exportRoadmap';

interface RoadmapWorkspaceProps {
  analysis: CareerAnalysisResult;
  activeRoadmap: GeneratedRoadmap;
  onSwitchPath: (path: CareerPathOption) => Promise<void>;
  generatingPathId: string | null;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
  onUpdateMilestoneNote: (phaseId: string, milestoneId: string, note: string) => void;
  onAddMilestone: (phaseNumber: number, milestone: Omit<MilestoneItem, 'id'>) => void;
  onAskMentor: (question: string) => Promise<void>;
  mentorLoading: boolean;
  mentorError: string | null;
}

const MILESTONE_FILTERS: Array<'All' | MilestoneType> = [
  'All',
  'Skill',
  'Coursework',
  'Project',
  'Certification',
  'Networking',
];

const QUICK_MENTOR_QUESTIONS = [
  'How do I adjust Phase 1 if I have fewer hours during exam weeks?',
  'Which free or open-source resources cover these core skill gaps best?',
  'What makes my specific education background stand out to hiring teams?',
];

export const RoadmapWorkspace: React.FC<RoadmapWorkspaceProps> = ({
  analysis,
  activeRoadmap,
  onSwitchPath,
  generatingPathId,
  onToggleMilestone,
  onUpdateMilestoneNote,
  onAddMilestone,
  onAskMentor,
  mentorLoading,
  mentorError,
}) => {
  const [typeFilter, setTypeFilter] = useState<'All' | MilestoneType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [addingPhaseNumber, setAddingPhaseNumber] = useState<number | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<MilestoneType>('Project');
  const [customHours, setCustomHours] = useState(8);
  const [customDeliverable, setCustomDeliverable] = useState('');
  const [mentorInput, setMentorInput] = useState('');
  const [addedSuggestions, setAddedSuggestions] = useState<Record<string, boolean>>({});
  const [atlasImageFailed, setAtlasImageFailed] = useState(false);

  const metrics = useMemo(() => {
    let totalMilestones = 0;
    let completedMilestones = 0;
    let totalHours = 0;
    let completedHours = 0;

    for (const phase of activeRoadmap.phases) {
      for (const m of phase.milestones) {
        totalMilestones += 1;
        totalHours += m.estimatedHours;
        if (m.completed) {
          completedMilestones += 1;
          completedHours += m.estimatedHours;
        }
      }
    }

    const percent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
    return { totalMilestones, completedMilestones, totalHours, completedHours, percent };
  }, [activeRoadmap]);

  const handleExportMarkdown = () => {
    const md = buildRoadmapMarkdown(analysis, activeRoadmap);
    const slug = activeRoadmap.pathTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadMarkdownFile(`meridian-${slug}-roadmap.md`, md);
  };

  const handleSaveNote = (phaseId: string, milestoneId: string) => {
    onUpdateMilestoneNote(phaseId, milestoneId, draftNote);
    setEditingNoteId(null);
    setDraftNote('');
  };

  const handleCreateCustomMilestone = (e: React.FormEvent, phaseNumber: number) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddMilestone(phaseNumber, {
      title: customTitle.trim(),
      type: customType,
      estimatedHours: Math.max(1, customHours),
      description: 'Custom milestone added to tailor your study plan.',
      deliverable: customDeliverable.trim() || 'Completed work artifact or summary note',
      resources: [],
      completed: false,
    });
    setCustomTitle('');
    setCustomDeliverable('');
    setCustomHours(8);
    setAddingPhaseNumber(null);
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorInput.trim() || mentorLoading) return;
    const question = mentorInput.trim();
    setMentorInput('');
    await onAskMentor(question);
  };

  const handleInjectSuggestion = (suggestion: MentorActionSuggestion, key: string) => {
    onAddMilestone(suggestion.phaseNumber, {
      title: suggestion.title,
      type: suggestion.type,
      estimatedHours: suggestion.estimatedHours,
      description: suggestion.description,
      deliverable: suggestion.deliverable,
      resources: [],
      completed: false,
    });
    setAddedSuggestions((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-10">
      {/* Header & Path Switcher */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg self-start no-print">
            {analysis.recommendedPaths.map((path) => {
              const isSelected = analysis.activePathId === path.id;
              const isBuilding = generatingPathId === path.id;
              return (
                <button
                  key={path.id}
                  type="button"
                  disabled={Boolean(generatingPathId)}
                  onClick={() => onSwitchPath(path)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBuilding && <Loader2 className="w-3 h-3 animate-spin" />}
                  <span>{path.title}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0 no-print">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export Markdown
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Plan
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-blue-700">
              {analysis.profile.name || 'Student'} · {analysis.profile.educationLevel} ·{' '}
              {analysis.profile.fieldOfStudy}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 [text-wrap:balance]">
              {activeRoadmap.pathTitle}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-4xl">
              {activeRoadmap.overviewSummary}
            </p>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-slate-200">
            <div>
              <span className="text-xs font-medium text-slate-500 block">Plan Completion</span>
              <span className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1 block">
                {metrics.percent}%
              </span>
              <span className="text-xs text-slate-500 mt-0.5 block font-mono tabular-nums">
                {metrics.completedMilestones} of {metrics.totalMilestones} milestones
              </span>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 block">Effort Logged</span>
              <span className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1 block">
                {metrics.completedHours} / {metrics.totalHours} hrs
              </span>
              <span className="text-xs text-slate-500 mt-0.5 block font-mono tabular-nums">
                At {analysis.profile.weeklyHours} hrs/week pace
              </span>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 block">Target Horizon</span>
              <span className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1 block">
                {analysis.profile.timeline}
              </span>
              <span className="text-xs text-slate-500 mt-0.5 block">
                4 structured phases
              </span>
            </div>

            <div>
              <span className="text-xs font-medium text-slate-500 block">Skill Gaps Mapped</span>
              <span className="font-mono text-2xl font-semibold text-slate-950 tabular-nums mt-1 block">
                {activeRoadmap.skillGaps.length} skills
              </span>
              <span className="text-xs text-slate-500 mt-0.5 block">
                {activeRoadmap.capstoneProjects.length} capstone builds
              </span>
            </div>
          </div>

          {/* Subtle clean progress track */}
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-700 transition-transform duration-300 origin-left"
              style={{ width: `${metrics.percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Two-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Primary Roadmap Column */}
        <div className="lg:col-span-8 space-y-10">
          {/* Interactive Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {MILESTONE_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTypeFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    typeFilter === f
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter milestones..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>

              <button
                type="button"
                onClick={() => setHideCompleted((v) => !v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                  hideCompleted
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {hideCompleted ? 'Showing Pending' : 'Hide Completed'}
              </button>
            </div>
          </div>

          {/* Phased Timeline */}
          <div className="space-y-8">
            {activeRoadmap.phases.map((phase) => {
              const filteredMilestones = phase.milestones.filter((m) => {
                if (typeFilter !== 'All' && m.type !== typeFilter) return false;
                if (hideCompleted && m.completed) return false;
                if (searchQuery.trim()) {
                  const q = searchQuery.toLowerCase();
                  return (
                    m.title.toLowerCase().includes(q) ||
                    m.description.toLowerCase().includes(q) ||
                    m.deliverable.toLowerCase().includes(q)
                  );
                }
                return true;
              });

              const phaseDoneCount = phase.milestones.filter((m) => m.completed).length;

              return (
                <section
                  key={phase.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
                    <div>
                      <div className="text-xs font-mono tabular-nums text-blue-700 font-medium">
                        Phase 0{phase.phaseNumber} · {phase.timeframe}
                      </div>
                      <h2 className="font-display text-xl font-bold text-slate-950 mt-1">
                        {phase.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">{phase.objective}</p>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                      {phaseDoneCount}/{phase.milestones.length} completed
                    </div>
                  </div>

                  {filteredMilestones.length === 0 ? (
                    <p className="text-sm text-slate-500 py-2">
                      No milestones match the current filter in this phase.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {filteredMilestones.map((m) => {
                        const isEditing = editingNoteId === m.id;
                        return (
                          <div key={m.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                onClick={() => onToggleMilestone(phase.id, m.id)}
                                aria-label={
                                  m.completed
                                    ? `Mark ${m.title} as pending`
                                    : `Mark ${m.title} as completed`
                                }
                                className="mt-0.5 p-1 -ml-1 rounded-md text-slate-400 hover:text-blue-700 cursor-pointer shrink-0"
                              >
                                {m.completed ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-300" />
                                )}
                              </button>

                              <div className="flex-1 min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h3
                                    className={`text-base font-semibold ${
                                      m.completed
                                        ? 'line-through text-slate-400'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {m.title}
                                  </h3>

                                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums shrink-0">
                                    <span>{m.type}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{m.estimatedHours} hrs</span>
                                    <span aria-hidden="true">·</span>
                                    <span
                                      className={
                                        m.completed ? 'text-emerald-700 font-medium' : 'text-slate-500'
                                      }
                                    >
                                      {m.completed ? 'Completed' : 'Pending'}
                                    </span>
                                  </div>
                                </div>

                                <p className="text-sm text-slate-600 leading-relaxed">
                                  {m.description}
                                </p>

                                <div className="text-xs text-slate-700 pt-0.5">
                                  <span className="font-semibold text-slate-800">Deliverable: </span>
                                  <span>{m.deliverable}</span>
                                </div>

                                {m.resources.length > 0 && (
                                  <div className="text-xs text-slate-500">
                                    <span className="font-medium text-slate-700">Suggested resources: </span>
                                    <span>{m.resources.join(' · ')}</span>
                                  </div>
                                )}

                                {m.note && !isEditing && (
                                  <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-3 py-2 mt-2">
                                    <span className="font-semibold">Note: </span>
                                    {m.note}
                                  </div>
                                )}

                                <div className="pt-1 no-print">
                                  {isEditing ? (
                                    <div className="flex flex-col sm:flex-row gap-2 mt-2">
                                      <input
                                        type="text"
                                        value={draftNote}
                                        onChange={(e) => setDraftNote(e.target.value)}
                                        placeholder="Add resource link, study deadline, or reflection..."
                                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                                      />
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() => handleSaveNote(phase.id, m.id)}
                                          className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 cursor-pointer"
                                        >
                                          Save Note
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingNoteId(null)}
                                          className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingNoteId(m.id);
                                        setDraftNote(m.note || '');
                                      }}
                                      className="text-xs text-slate-500 hover:text-blue-700 underline underline-offset-4 cursor-pointer"
                                    >
                                      {m.note ? 'Edit note' : 'Add personal note'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Add Custom Milestone */}
                  <div className="pt-2 border-t border-slate-100 no-print">
                    {addingPhaseNumber === phase.phaseNumber ? (
                      <form
                        onSubmit={(e) => handleCreateCustomMilestone(e, phase.phaseNumber)}
                        className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <input
                            type="text"
                            required
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder="Milestone title"
                            className="sm:col-span-2 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                          />
                          <select
                            value={customType}
                            onChange={(e) => setCustomType(e.target.value as MilestoneType)}
                            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                          >
                            {MILESTONE_FILTERS.filter((f) => f !== 'All').map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min={1}
                            max={120}
                            value={customHours}
                            onChange={(e) => setCustomHours(Number(e.target.value))}
                            className="px-3 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={customDeliverable}
                            onChange={(e) => setCustomDeliverable(e.target.value)}
                            placeholder="Concrete deliverable (e.g., Published case study, GitHub repo)"
                            className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded-md hover:bg-blue-800 cursor-pointer"
                            >
                              Save Milestone
                            </button>
                            <button
                              type="button"
                              onClick={() => setAddingPhaseNumber(null)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingPhaseNumber(phase.phaseNumber)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add custom milestone to Phase 0{phase.phaseNumber}
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Skill Gap Matrix */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950">
                Skill Gap Bridge Plan
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Targeted competencies connecting your current background to entry expectations.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Skill</th>
                    <th className="py-2.5 px-3">Progression</th>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 pl-3">Bridge Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeRoadmap.skillGaps.map((gap) => (
                    <tr key={gap.skill} className="align-top">
                      <td className="py-3 pr-4 font-semibold text-slate-900">{gap.skill}</td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                        {gap.currentLevel} → {gap.targetLevel}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-xs font-medium">
                        {gap.priority === 'Core' ? (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Core Priority
                          </span>
                        ) : (
                          <span className="text-slate-600">{gap.priority}</span>
                        )}
                      </td>
                      <td className="py-3 pl-3 text-slate-600 leading-relaxed">
                        {gap.bridgeAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Capstone Projects */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-950">
                Tailored Capstone Portfolio Projects
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                High-signal portfolio pieces combining your interests and target domain.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activeRoadmap.capstoneProjects.map((project) => (
                <article
                  key={project.title}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
                >
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>
                  <div className="text-xs text-slate-700 pt-2 border-t border-slate-100 space-y-1">
                    <div>
                      <span className="font-semibold">Outcome Artifact: </span>
                      <span>{project.outcomeArtifact}</span>
                    </div>
                    <div className="text-slate-500">
                      <span className="font-medium text-slate-700">Skills Applied: </span>
                      <span>{project.skillsApplied.join(' · ')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sidebar: AI Roadmap Advisor + Studio Reference */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 no-print">
          {/* Roadmap Advisor Panel */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-1 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2 text-slate-950">
                <MessageSquare className="w-4 h-4 text-blue-700" />
                <h2 className="font-display text-lg font-bold">Roadmap Advisor</h2>
              </div>
              <p className="text-xs text-slate-600">
                Ask questions about pacing, resources, or adjustments—and add suggested steps directly to your plan.
              </p>
            </div>

            {/* Conversation History */}
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {analysis.mentorHistory.length === 0 ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-slate-500">Suggested questions:</p>
                  {QUICK_MENTOR_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={mentorLoading}
                      onClick={() => onAskMentor(q)}
                      className="w-full text-left p-3 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              ) : (
                analysis.mentorHistory.map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-sm space-y-2.5 ${
                      msg.role === 'user'
                        ? 'bg-slate-100 text-slate-900 rounded-lg p-3 ml-6'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-lg p-3.5'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-slate-500">
                      {msg.role === 'user' ? 'You' : 'Meridian Advisor'}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                      {msg.content}
                    </p>
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        {msg.suggestions.map((sug, i) => {
                          const key = `${msg.id}-${i}`;
                          const alreadyAdded = Boolean(addedSuggestions[key]);
                          return (
                            <div
                              key={key}
                              className="p-2.5 rounded-md bg-slate-50 border border-slate-200 space-y-1.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-900">
                                  {sug.title}
                                </span>
                                <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                                  {sug.estimatedHours}h
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600">{sug.description}</p>
                              <button
                                type="button"
                                disabled={alreadyAdded}
                                onClick={() => handleInjectSuggestion(sug, key)}
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                                  alreadyAdded
                                    ? 'text-emerald-700'
                                    : 'text-blue-700 hover:text-blue-800 underline underline-offset-2'
                                }`}
                              >
                                {alreadyAdded ? (
                                  <>
                                    <CheckCircle2 className="w-3 h-3" />
                                    Added to Phase 0{sug.phaseNumber}
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3 h-3" />
                                    Add to Phase 0{sug.phaseNumber}
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              )}

              {mentorLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-600 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                  <span>Reviewing your profile and roadmap...</span>
                </div>
              )}
            </div>

            {mentorError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-2.5">
                {mentorError}
              </p>
            )}

            <form onSubmit={handleAskSubmit} className="flex gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={mentorInput}
                onChange={(e) => setMentorInput(e.target.value)}
                placeholder="Ask about resources, pacing, or pivots..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
              />
              <button
                type="submit"
                disabled={!mentorInput.trim() || mentorLoading}
                aria-label="Send question to advisor"
                className="p-2 text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:bg-slate-300 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </section>

          {/* Editorial Context Summary Card */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="h-36 bg-slate-100 overflow-hidden">
              {!atlasImageFailed ? (
                <img
                  src="/src/assets/images/career_atlas_desk_1796279002374.jpg"
                  alt="Academic planning journals and drafting dividers on stone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setAtlasImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-xs font-medium text-slate-500">
                  Student Profile Context
                </div>
              )}
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="font-semibold text-slate-900 text-sm">Profile Basis</div>
              <div>
                <span className="text-slate-500 block">Primary Goal</span>
                <span className="text-slate-800 mt-0.5 block">{analysis.profile.primaryGoal}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Core Interests</span>
                <span className="text-slate-800 mt-0.5 block">
                  {analysis.profile.interests.join(' · ')}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Key Strengths</span>
                <span className="text-slate-800 mt-0.5 block">
                  {analysis.profile.strengths.join(' · ')}
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
};
