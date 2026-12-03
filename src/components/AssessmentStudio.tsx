import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Check, Compass, Loader2, Plus, X } from 'lucide-react';
import type { EducationLevel, StudentProfile, TimelineHorizon } from '../types/career';
import {
  GOAL_STARTERS,
  INTEREST_OPTIONS,
  PRESET_PROFILES,
  STRENGTH_OPTIONS,
  WORK_STYLE_OPTIONS,
} from '../data/presets';

interface AssessmentStudioProps {
  profile: StudentProfile;
  onChange: (updated: StudentProfile) => void;
  onSubmit: (profile: StudentProfile) => Promise<void>;
  isLoading: boolean;
  loadingStage: string;
  error: string | null;
}

const EDUCATION_LEVELS: EducationLevel[] = [
  'High School',
  'Undergraduate',
  'Graduate / Masters',
  'Bootcamp / Self-Taught',
  'Career Transition',
];

const TIMELINE_OPTIONS: TimelineHorizon[] = ['6 Months', '1 Year', '2 Years', '3–4 Years'];

export const AssessmentStudio: React.FC<AssessmentStudioProps> = ({
  profile,
  onChange,
  onSubmit,
  isLoading,
  loadingStage,
  error,
}) => {
  const [customInterest, setCustomInterest] = useState('');
  const [customStrength, setCustomStrength] = useState('');
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const toggleInterest = (item: string) => {
    const exists = profile.interests.includes(item);
    const next = exists
      ? profile.interests.filter((i) => i !== item)
      : [...profile.interests, item];
    onChange({ ...profile, interests: next });
  };

  const addCustomInterest = () => {
    const cleaned = customInterest.trim();
    if (!cleaned) return;
    if (!profile.interests.includes(cleaned)) {
      onChange({ ...profile, interests: [...profile.interests, cleaned] });
    }
    setCustomInterest('');
  };

  const toggleStrength = (item: string) => {
    const exists = profile.strengths.includes(item);
    const next = exists
      ? profile.strengths.filter((s) => s !== item)
      : [...profile.strengths, item];
    onChange({ ...profile, strengths: next });
  };

  const addCustomStrength = () => {
    const cleaned = customStrength.trim();
    if (!cleaned) return;
    if (!profile.strengths.includes(cleaned)) {
      onChange({ ...profile, strengths: [...profile.strengths, cleaned] });
    }
    setCustomStrength('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(profile);
  };

  const canSubmit =
    profile.fieldOfStudy.trim().length > 0 &&
    profile.primaryGoal.trim().length > 0 &&
    profile.interests.length > 0 &&
    profile.strengths.length > 0 &&
    !isLoading;

  return (
    <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-14">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8 py-2">
          <div className="space-y-5">
            <p className="text-xs font-medium text-blue-700 tracking-wide">
              Personalized Career Strategy · Guided by Gemini AI
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.1] [text-wrap:balance]">
              Turn your interests, education, and strengths into a concrete career roadmap.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Share where you are studying today, what problems energize you, and how many hours you
              can invest each week. Meridian analyzes your profile to recommend high-fit career
              paths, close skill gaps, and map milestone-by-milestone execution.
            </p>
          </div>

          {/* Starter Sample Profiles */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-slate-700">
                Explore with a sample student profile
              </span>
              <span className="text-xs text-slate-500">Loads all four assessment pillars</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRESET_PROFILES.map((preset) => {
                const isSelected = profile.id === preset.profile.id;
                return (
                  <button
                    key={preset.profile.id}
                    type="button"
                    onClick={() => onChange({ ...preset.profile })}
                    className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {preset.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 truncate font-mono tabular-nums">
                      {preset.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            {!heroImageFailed ? (
              <img
                src="/src/assets/images/hero_career_studio_1796279002188.jpg"
                alt="Sunlit university studio desk with notebook, drafting tools, and laptop"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 via-white to-blue-50">
                <Compass className="w-10 h-10 text-blue-700 mb-3" />
                <p className="font-display text-lg font-semibold text-slate-900">
                  Career Mapping Studio
                </p>
                <p className="text-sm text-slate-600 mt-1 max-w-xs">
                  Structured guidance across education, strengths, and timeline constraints.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Assessment Form */}
      <form
        onSubmit={handleFormSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-950">
              Student Profile Assessment
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Complete all four sections below for tailored recommendations and calibrated weekly pacing.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
            4 Pillars · AI-Synthesized Plan
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-red-900"
          >
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">Unable to generate career roadmap</p>
              <p className="text-red-800 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Section 01: Education & Background */}
        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              01. Education & Academic Background
            </h3>
            <span className="text-xs text-slate-500">Where you are starting from</span>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-800">
              Current Education Stage
            </label>
            <div className="flex flex-wrap gap-2">
              {EDUCATION_LEVELS.map((level) => {
                const active = profile.educationLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChange({ ...profile, educationLevel: level })}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <label htmlFor="student-name" className="block text-sm font-medium text-slate-800">
                Your Name <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="student-name"
                type="text"
                value={profile.name}
                onChange={(e) => onChange({ ...profile, name: e.target.value })}
                placeholder="e.g., Maya Lin"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="field-of-study" className="block text-sm font-medium text-slate-800">
                Field of Study / Major <span className="text-red-600">*</span>
              </label>
              <input
                id="field-of-study"
                type="text"
                required
                value={profile.fieldOfStudy}
                onChange={(e) => onChange({ ...profile, fieldOfStudy: e.target.value })}
                placeholder="e.g., Computer Science, Economics, Studio Art"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="current-standing" className="block text-sm font-medium text-slate-800">
                Academic Standing / Key Coursework
              </label>
              <input
                id="current-standing"
                type="text"
                value={profile.currentStanding}
                onChange={(e) => onChange({ ...profile, currentStanding: e.target.value })}
                placeholder="e.g., Junior, Statistics & OOP completed"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
              />
            </div>
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* Section 02: Interests & Work Style */}
        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              02. Interests & Preferred Work Style
            </h3>
            <span className="text-xs text-slate-500">
              Select at least 1 topic ({profile.interests.length} selected)
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from(new Set([...INTEREST_OPTIONS, ...profile.interests])).map((interest) => {
              const selected = profile.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700 font-medium'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{interest}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomInterest();
                }
              }}
              placeholder="Add another interest (e.g., Aerospace, Urban Mobility)"
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
            <button
              type="button"
              onClick={addCustomInterest}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          <div className="space-y-2">
            <label htmlFor="work-style" className="block text-sm font-medium text-slate-800">
              Preferred Day-to-Day Work Style
            </label>
            <select
              id="work-style"
              value={profile.workStylePreference}
              onChange={(e) => onChange({ ...profile, workStylePreference: e.target.value })}
              className="w-full md:max-w-xl px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            >
              {WORK_STYLE_OPTIONS.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* Section 03: Strengths & Existing Skills */}
        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              03. Core Strengths & Existing Skills
            </h3>
            <span className="text-xs text-slate-500">
              Select at least 1 strength ({profile.strengths.length} selected)
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from(new Set([...STRENGTH_OPTIONS, ...profile.strengths])).map((strength) => {
              const selected = profile.strengths.includes(strength);
              return (
                <button
                  key={strength}
                  type="button"
                  onClick={() => toggleStrength(strength)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-slate-900 text-white border-slate-900 font-medium'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{strength}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={customStrength}
              onChange={(e) => setCustomStrength(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomStrength();
                }
              }}
              placeholder="Add another strength (e.g., Bilingual Mandarin, CAD)"
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
            <button
              type="button"
              onClick={addCustomStrength}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="existing-skills" className="block text-sm font-medium text-slate-800">
              Tools, Languages, Lab Methods, or Domain Skills You Already Know
            </label>
            <textarea
              id="existing-skills"
              rows={2}
              value={profile.existingSkills}
              onChange={(e) => onChange({ ...profile, existingSkills: e.target.value })}
              placeholder="e.g., Python, Excel modeling, Figma, lab PCR, technical writing, calculus..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            />
          </div>
        </section>

        <hr className="border-slate-200" />

        {/* Section 04: Career Goals & Time Budget */}
        <section className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              04. Career Goals, Horizon & Weekly Pace
            </h3>
            <span className="text-xs text-slate-500">Calibrates milestone density</span>
          </div>

          <div className="space-y-2">
            <label htmlFor="primary-goal" className="block text-sm font-medium text-slate-800">
              Primary Career Goal <span className="text-red-600">*</span>
            </label>
            <input
              id="primary-goal"
              type="text"
              required
              value={profile.primaryGoal}
              onChange={(e) => onChange({ ...profile, primaryGoal: e.target.value })}
              placeholder="What outcome are you working toward?"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {GOAL_STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => onChange({ ...profile, primaryGoal: starter })}
                  className="text-xs text-slate-600 hover:text-blue-700 underline underline-offset-4 cursor-pointer"
                >
                  Use: {starter}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="weekly-hours" className="text-sm font-medium text-slate-800">
                  Weekly Career Study & Building Time
                </label>
                <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                  {profile.weeklyHours} hrs / week
                </span>
              </div>
              <input
                id="weekly-hours"
                type="range"
                min={4}
                max={40}
                step={2}
                value={profile.weeklyHours}
                onChange={(e) => onChange({ ...profile, weeklyHours: Number(e.target.value) })}
                className="w-full accent-blue-700 cursor-pointer"
              />
              <div className="flex justify-between text-xs font-mono tabular-nums text-slate-400">
                <span>4 hrs (Light)</span>
                <span>20 hrs (Part-time)</span>
                <span>40 hrs (Full-time)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-800">
                Target Timeline Horizon
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TIMELINE_OPTIONS.map((horizon) => {
                  const active = profile.timeline === horizon;
                  return (
                    <button
                      key={horizon}
                      type="button"
                      onClick={() => onChange({ ...profile, timeline: horizon })}
                      className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {horizon}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="constraints" className="block text-sm font-medium text-slate-800">
              Preferences or Constraints <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="constraints"
              type="text"
              value={profile.constraints}
              onChange={(e) => onChange({ ...profile, constraints: e.target.value })}
              placeholder="e.g., Free/open-source resources preferred, remote roles, balancing full-time classes"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-700"
            />
          </div>
        </section>

        {/* Form Footer / Submit */}
        <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-blue-700 shrink-0" />
                <span>{loadingStage}</span>
              </>
            ) : (
              <span>
                Generates 3 tailored career pathways, a 4-phase roadmap, and skill gap plan.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...profile,
                  interests: [],
                  strengths: [],
                  existingSkills: '',
                  primaryGoal: '',
                  constraints: '',
                })
              }
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              Clear Fields
            </button>

            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Roadmap...</span>
                </>
              ) : (
                <>
                  <span>Generate Career Roadmap</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
};
