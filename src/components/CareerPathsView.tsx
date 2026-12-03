import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import type { CareerAnalysisResult, CareerPathOption } from '../types/career';

interface CareerPathsViewProps {
  analysis: CareerAnalysisResult;
  generatingPathId: string | null;
  pathError: string | null;
  onSelectOrBuildRoadmap: (path: CareerPathOption) => Promise<void>;
  onEditAssessment: () => void;
}

export const CareerPathsView: React.FC<CareerPathsViewProps> = ({
  analysis,
  generatingPathId,
  pathError,
  onSelectOrBuildRoadmap,
  onEditAssessment,
}) => {
  const { profile, profileSynthesis, recommendedPaths, roadmapsByPathId, activePathId } = analysis;

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-10">
      {/* Profile Synthesis Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
            <span className="text-slate-900 font-semibold">
              {profile.name || 'Student Profile'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.educationLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.fieldOfStudy}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{profile.weeklyHours} hrs/wk</span>
            <span aria-hidden="true">·</span>
            <span>{profile.timeline}</span>
          </div>
          <button
            type="button"
            onClick={onEditAssessment}
            className="text-sm font-medium text-blue-700 hover:text-blue-800 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Refine Profile Inputs
          </button>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 [text-wrap:balance]">
            Recommended Career Pathways
          </h1>
          <p className="text-base text-slate-700 leading-relaxed max-w-4xl">
            {profileSynthesis}
          </p>
        </div>
      </section>

      {pathError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-red-900"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <p className="text-sm">{pathError}</p>
        </div>
      )}

      {/* 3 Career Pathways Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {recommendedPaths.map((path, idx) => {
          const hasRoadmap = Boolean(roadmapsByPathId[path.id]);
          const isCurrentActive = activePathId === path.id;
          const isGenerating = generatingPathId === path.id;

          return (
            <article
              key={path.id}
              className={`flex flex-col justify-between bg-white rounded-xl border p-6 space-y-6 transition-colors ${
                isCurrentActive
                  ? 'border-blue-700 ring-1 ring-blue-700/20'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span
                    className={
                      path.fitTier === 'Primary Match'
                        ? 'text-blue-700 font-semibold'
                        : 'text-slate-600'
                    }
                  >
                    0{idx + 1}. {path.fitTier}
                  </span>
                  {hasRoadmap && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Roadmap Ready
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-slate-950">
                    {path.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{path.tagline}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3 text-sm">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Target Entry Role</div>
                    <div className="font-medium text-slate-900 mt-0.5">{path.entryRole}</div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Why It Fits You</div>
                    <p className="text-slate-700 leading-relaxed mt-0.5">{path.fitRationale}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">Day-in-the-Life</div>
                    <p className="text-slate-600 leading-relaxed mt-0.5">{path.dayInLife}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-4">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Typical Early Comp</span>
                    <span className="font-mono tabular-nums font-medium text-slate-900 mt-0.5 block">
                      {path.compensationRange}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Market Outlook</span>
                    <span className="font-medium text-slate-900 mt-0.5 block">
                      {path.demandOutlook}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(generatingPathId)}
                  onClick={() => onSelectOrBuildRoadmap(path)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap ${
                    hasRoadmap
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Building Roadmap...</span>
                    </>
                  ) : hasRoadmap ? (
                    <>
                      <span>{isCurrentActive ? 'Open Active Roadmap' : 'Switch to Roadmap'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Build Roadmap for Path</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};
