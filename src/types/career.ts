export type EducationLevel =
  | 'High School'
  | 'Undergraduate'
  | 'Graduate / Masters'
  | 'Bootcamp / Self-Taught'
  | 'Career Transition';

export type TimelineHorizon = '6 Months' | '1 Year' | '2 Years' | '3–4 Years';

export type MilestoneType =
  | 'Coursework'
  | 'Project'
  | 'Skill'
  | 'Networking'
  | 'Certification';

export interface StudentProfile {
  id: string;
  name: string;
  educationLevel: EducationLevel;
  fieldOfStudy: string;
  currentStanding: string;
  interests: string[];
  strengths: string[];
  existingSkills: string;
  primaryGoal: string;
  workStylePreference: string;
  weeklyHours: number;
  timeline: TimelineHorizon;
  constraints: string;
}

export interface CareerPathOption {
  id: string;
  title: string;
  fitTier: 'Primary Match' | 'Strong Adjacent' | 'Exploratory Pivot';
  tagline: string;
  fitRationale: string;
  entryRole: string;
  compensationRange: string;
  demandOutlook: string;
  dayInLife: string;
}

export interface SkillGapItem {
  skill: string;
  currentLevel: 'Foundational' | 'Developing' | 'Strong';
  targetLevel: 'Proficient' | 'Advanced';
  priority: 'Core' | 'Recommended' | 'Stretch';
  bridgeAction: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  type: MilestoneType;
  estimatedHours: number;
  description: string;
  deliverable: string;
  resources: string[];
  completed?: boolean;
  note?: string;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  timeframe: string;
  objective: string;
  milestones: MilestoneItem[];
}

export interface CapstoneProject {
  title: string;
  summary: string;
  skillsApplied: string[];
  outcomeArtifact: string;
}

export interface GeneratedRoadmap {
  selectedPathId: string;
  pathTitle: string;
  overviewSummary: string;
  totalEstimatedHours: number;
  skillGaps: SkillGapItem[];
  phases: RoadmapPhase[];
  capstoneProjects: CapstoneProject[];
}

export interface MentorActionSuggestion {
  title: string;
  type: MilestoneType;
  estimatedHours: number;
  description: string;
  deliverable: string;
  phaseNumber: number;
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'advisor';
  content: string;
  suggestions?: MentorActionSuggestion[];
  timestamp: string;
}

export interface CareerAnalysisResult {
  id: string;
  createdAt: string;
  profile: StudentProfile;
  profileSynthesis: string;
  recommendedPaths: CareerPathOption[];
  roadmapsByPathId: Record<string, GeneratedRoadmap>;
  activePathId: string;
  mentorHistory: MentorMessage[];
}
