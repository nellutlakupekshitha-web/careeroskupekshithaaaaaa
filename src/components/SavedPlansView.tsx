import React, { useState } from 'react';
import { ArrowRight, BookOpen, Trash2 } from 'lucide-react';
import type { CareerAnalysisResult } from '../types/career';

interface SavedPlansViewProps {
  savedAnalyses: CareerAnalysisResult[];
  activeAnalysisId: string | null;
  onOpenAnalysis: (id: string) => void;
  onDeleteAnalysis: (id: string) => void;
  onCreateNew: () => void;
}

export const SavedPlansView: React.FC<SavedPlansViewProps> = ({
  savedAnalyses,
  activeAnalysisId,
  onOpenAnalysis,
  onDeleteAnalysis,
  onCreateNew,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-950">Saved Career Plans</h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare roadmaps across different goals, track milestone completion, or revisit past assessments.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Create New Roadmap
        </button>
      </div>

      {savedAnalyses.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900">
              No saved roadmaps yet
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Complete the student profile assessment to generate your first personalized career roadmap. Plans are automatically saved in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
          >
            <span>Start Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedAnalyses.map((item) => {
            const activeRoadmap = item.roadmapsByPathId[item.activePathId];
            const milestones = activeRoadmap?.phases.flatMap((p) => p.milestones) ?? [];
            const completedCount = milestones.filter((m) => m.completed).length;
            const isCurrent = item.id === activeAnalysisId;

            return (
              <article
                key={item.id}
                className={`bg-white border rounded-xl p-6 flex flex-col justify-between space-y-5 ${
                  isCurrent ? 'border-blue-700' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {item.profile.name || 'Student'} · {item.profile.educationLevel}
                    </span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-slate-950">
                    {activeRoadmap?.pathTitle || item.recommendedPaths[0]?.title}
                  </h2>

                  <p className="text-sm text-slate-600 line-clamp-2">
                    {item.profile.primaryGoal}
                  </p>

                  <div className="text-xs font-mono tabular-nums text-slate-600 pt-2 border-t border-slate-100 flex items-center gap-3">
                    <span>
                      {completedCount}/{milestones.length} milestones completed
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.profile.weeklyHours} hrs/wk</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.profile.timeline}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-red-700 font-medium">Delete this plan?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteAnalysis(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenAnalysis(item.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <span>{isCurrent ? 'Resume Active Plan' : 'Open Roadmap'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};
