import { useEffect, useState } from 'react';
import { AssessmentStudio } from './components/AssessmentStudio';
import { CareerPathsView } from './components/CareerPathsView';
import { RoadmapWorkspace } from './components/RoadmapWorkspace';
import { SavedPlansView } from './components/SavedPlansView';
import { TopNav, type WorkspaceTab } from './components/TopNav';
import { PRESET_PROFILES } from './data/presets';
import type {
  CareerAnalysisResult,
  CareerPathOption,
  GeneratedRoadmap,
  MentorActionSuggestion,
  MentorMessage,
  MilestoneItem,
  StudentProfile,
} from './types/career';

const STORAGE_KEY = 'meridian_saved_roadmaps_v1';

const EMPTY_PROFILE: StudentProfile = {
  ...PRESET_PROFILES[0].profile,
};

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('assessment');
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [savedAnalyses, setSavedAnalyses] = useState<CareerAnalysisResult[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CareerAnalysisResult[]) : [];
    } catch {
      return [];
    }
  });
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as CareerAnalysisResult[]) : [];
      return parsed[0]?.id ?? null;
    } catch {
      return null;
    }
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [generatingPathId, setGeneratingPathId] = useState<string | null>(null);
  const [pathError, setPathError] = useState<string | null>(null);
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedAnalyses));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedAnalyses]);

  const activeAnalysis =
    savedAnalyses.find((a) => a.id === activeAnalysisId) ?? null;

  const activeRoadmap = activeAnalysis
    ? activeAnalysis.roadmapsByPathId[activeAnalysis.activePathId] ?? null
    : null;

  const updateActiveAnalysis = (
    updater: (prev: CareerAnalysisResult) => CareerAnalysisResult
  ) => {
    if (!activeAnalysisId) return;
    setSavedAnalyses((prev) =>
      prev.map((item) => (item.id === activeAnalysisId ? updater(item) : item))
    );
  };

  const handleAnalyzeProfile = async (submittedProfile: StudentProfile) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setLoadingStage('Synthesizing your education, interests, and strengths...');

    const stageTimer = window.setTimeout(() => {
      setLoadingStage('Mapping career pathways and phased execution milestones...');
    }, 3500);

    try {
      const res = await fetch('/api/roadmap/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: submittedProfile }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate personalized career roadmap.');
      }

      const primaryPathId =
        data.recommendedPaths?.[0]?.id || data.primaryRoadmap?.selectedPathId || 'path_1';

      const newAnalysis: CareerAnalysisResult = {
        id: createId('plan'),
        createdAt: new Date().toISOString(),
        profile: { ...submittedProfile },
        profileSynthesis: data.profileSynthesis,
        recommendedPaths: data.recommendedPaths,
        roadmapsByPathId: {
          [primaryPathId]: {
            ...data.primaryRoadmap,
            selectedPathId: primaryPathId,
          },
        },
        activePathId: primaryPathId,
        mentorHistory: [],
      };

      setSavedAnalyses((prev) => [newAnalysis, ...prev]);
      setActiveAnalysisId(newAnalysis.id);
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'An unexpected error occurred.'
      );
    } finally {
      window.clearTimeout(stageTimer);
      setIsAnalyzing(false);
      setLoadingStage('');
    }
  };

  const handleSelectOrBuildRoadmap = async (path: CareerPathOption) => {
    if (!activeAnalysis) return;
    setPathError(null);

    if (activeAnalysis.roadmapsByPathId[path.id]) {
      updateActiveAnalysis((prev) => ({ ...prev, activePathId: path.id }));
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setGeneratingPathId(path.id);
    try {
      const res = await fetch('/api/roadmap/generate-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: activeAnalysis.profile,
          careerPath: path,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate roadmap for this pathway.');
      }

      const roadmap = data.roadmap as GeneratedRoadmap;
      updateActiveAnalysis((prev) => ({
        ...prev,
        activePathId: path.id,
        roadmapsByPathId: {
          ...prev.roadmapsByPathId,
          [path.id]: { ...roadmap, selectedPathId: path.id },
        },
      }));
      setActiveTab('roadmap');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setPathError(
        err instanceof Error ? err.message : 'Failed to build roadmap for selected path.'
      );
    } finally {
      setGeneratingPathId(null);
    }
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    updateActiveAnalysis((prev) => {
      const current = prev.roadmapsByPathId[prev.activePathId];
      if (!current) return prev;
      return {
        ...prev,
        roadmapsByPathId: {
          ...prev.roadmapsByPathId,
          [prev.activePathId]: {
            ...current,
            phases: current.phases.map((p) =>
              p.id !== phaseId
                ? p
                : {
                    ...p,
                    milestones: p.milestones.map((m) =>
                      m.id === milestoneId ? { ...m, completed: !m.completed } : m
                    ),
                  }
            ),
          },
        },
      };
    });
  };

  const handleUpdateMilestoneNote = (
    phaseId: string,
    milestoneId: string,
    note: string
  ) => {
    updateActiveAnalysis((prev) => {
      const current = prev.roadmapsByPathId[prev.activePathId];
      if (!current) return prev;
      return {
        ...prev,
        roadmapsByPathId: {
          ...prev.roadmapsByPathId,
          [prev.activePathId]: {
            ...current,
            phases: current.phases.map((p) =>
              p.id !== phaseId
                ? p
                : {
                    ...p,
                    milestones: p.milestones.map((m) =>
                      m.id === milestoneId ? { ...m, note } : m
                    ),
                  }
            ),
          },
        },
      };
    });
  };

  const handleAddMilestone = (
    phaseNumber: number,
    milestone: Omit<MilestoneItem, 'id'>
  ) => {
    const newItem: MilestoneItem = {
      ...milestone,
      id: createId('ms'),
    };
    updateActiveAnalysis((prev) => {
      const current = prev.roadmapsByPathId[prev.activePathId];
      if (!current) return prev;
      return {
        ...prev,
        roadmapsByPathId: {
          ...prev.roadmapsByPathId,
          [prev.activePathId]: {
            ...current,
            phases: current.phases.map((p) =>
              p.phaseNumber === phaseNumber
                ? { ...p, milestones: [...p.milestones, newItem] }
                : p
            ),
          },
        },
      };
    });
  };

  const handleAskMentor = async (question: string) => {
    if (!activeAnalysis || !activeRoadmap) return;
    setMentorLoading(true);
    setMentorError(null);

    const userMsg: MentorMessage = {
      id: createId('msg'),
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };

    updateActiveAnalysis((prev) => ({
      ...prev,
      mentorHistory: [...prev.mentorHistory, userMsg],
    }));

    const completedTitles = activeRoadmap.phases
      .flatMap((p) => p.milestones)
      .filter((m) => m.completed)
      .map((m) => m.title);

    try {
      const res = await fetch('/api/roadmap/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: activeAnalysis.profile,
          roadmap: activeRoadmap,
          question,
          completedMilestoneTitles: completedTitles,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Advisor could not respond right now.');
      }

      const advisorMsg: MentorMessage = {
        id: createId('msg'),
        role: 'advisor',
        content: data.answer,
        suggestions: (data.suggestedActionItems || []) as MentorActionSuggestion[],
        timestamp: new Date().toISOString(),
      };

      updateActiveAnalysis((prev) => ({
        ...prev,
        mentorHistory: [...prev.mentorHistory, advisorMsg],
      }));
    } catch (err) {
      setMentorError(
        err instanceof Error ? err.message : 'Unable to reach advisor.'
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const handleOpenSaved = (id: string) => {
    const found = savedAnalyses.find((a) => a.id === id);
    if (!found) return;
    setActiveAnalysisId(id);
    setProfile(found.profile);
    setActiveTab('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedAnalyses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (activeAnalysisId === id) {
        setActiveAnalysisId(next[0]?.id ?? null);
        if (next.length === 0) {
          setActiveTab('assessment');
        }
      }
      return next;
    });
  };

  const handleStartNew = () => {
    setAnalysisError(null);
    setActiveTab('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeTab={activeTab}
        onNavigate={setActiveTab}
        hasActiveAnalysis={Boolean(activeAnalysis)}
        savedCount={savedAnalyses.length}
        onStartNew={handleStartNew}
      />

      <div className="flex-1">
        {activeTab === 'assessment' && (
          <AssessmentStudio
            profile={profile}
            onChange={setProfile}
            onSubmit={handleAnalyzeProfile}
            isLoading={isAnalyzing}
            loadingStage={loadingStage}
            error={analysisError}
          />
        )}

        {activeTab === 'paths' && activeAnalysis && (
          <CareerPathsView
            analysis={activeAnalysis}
            generatingPathId={generatingPathId}
            pathError={pathError}
            onSelectOrBuildRoadmap={handleSelectOrBuildRoadmap}
            onEditAssessment={() => {
              setProfile(activeAnalysis.profile);
              setActiveTab('assessment');
            }}
          />
        )}

        {activeTab === 'roadmap' && activeAnalysis && activeRoadmap && (
          <RoadmapWorkspace
            analysis={activeAnalysis}
            activeRoadmap={activeRoadmap}
            onSwitchPath={handleSelectOrBuildRoadmap}
            generatingPathId={generatingPathId}
            onToggleMilestone={handleToggleMilestone}
            onUpdateMilestoneNote={handleUpdateMilestoneNote}
            onAddMilestone={handleAddMilestone}
            onAskMentor={handleAskMentor}
            mentorLoading={mentorLoading}
            mentorError={mentorError}
          />
        )}

        {activeTab === 'saved' && (
          <SavedPlansView
            savedAnalyses={savedAnalyses}
            activeAnalysisId={activeAnalysisId}
            onOpenAnalysis={handleOpenSaved}
            onDeleteAnalysis={handleDeleteSaved}
            onCreateNew={handleStartNew}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-16 no-print">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Meridian · Personalized Career Roadmap Studio</span>
          <span>Roadmaps are saved locally in your browser and exportable to Markdown or print.</span>
        </div>
      </footer>
    </div>
  );
}
