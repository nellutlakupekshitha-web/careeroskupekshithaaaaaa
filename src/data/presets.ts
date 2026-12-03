import type { StudentProfile } from '../types/career';

export const INTEREST_OPTIONS = [
  'Artificial Intelligence & ML',
  'Climate & Sustainability',
  'Product & UX Design',
  'Biotechnology & Healthcare',
  'Distributed Systems & Cloud',
  'Quantitative Finance & Economics',
  'Robotics & Embedded Hardware',
  'Data Storytelling & Journalism',
  'Public Policy & Civic Tech',
  'EdTech & Learning Science',
  'Cybersecurity & Privacy',
  'Creative Media & Interactive 3D',
];

export const STRENGTH_OPTIONS = [
  'Analytical Problem Solving',
  'Technical Writing & Synthesis',
  'Visual Design & Prototyping',
  'Mathematics & Statistics',
  'Systems Architecture',
  'Empirical Lab Research',
  'Team Leadership & Facilitation',
  'Rapid Self-Directed Learning',
  'Public Speaking & Persuasion',
  'Debugging & Root-Cause Analysis',
];

export const WORK_STYLE_OPTIONS = [
  'Building hands-on software or hardware systems',
  'Deep research, analysis, and scientific synthesis',
  'Product strategy, user discovery, and cross-functional teams',
  'Visual craft, design systems, and human-centered interfaces',
  'Teaching, policy impact, and community leadership',
];

export const GOAL_STARTERS = [
  'Land my first competitive summer internship',
  'Transition into a full-time specialist role',
  'Build an interdisciplinary portfolio for graduate research',
  'Launch an independent product or consulting practice',
];

export const PRESET_PROFILES: Array<{ label: string; subtitle: string; profile: StudentProfile }> = [
  {
    label: 'CS Sophomore · Climate Tech',
    subtitle: 'Undergraduate · 12 hrs/wk · 6 Months',
    profile: {
      id: 'preset-climate-cs',
      name: 'Maya Lin',
      educationLevel: 'Undergraduate',
      fieldOfStudy: 'Computer Science & Environmental Studies Minor',
      currentStanding: 'Sophomore, 3.7 GPA, completed Data Structures & Linear Algebra',
      interests: ['Climate & Sustainability', 'Distributed Systems & Cloud', 'Data Storytelling & Journalism'],
      strengths: ['Analytical Problem Solving', 'Mathematics & Statistics', 'Technical Writing & Synthesis'],
      existingSkills: 'Python, TypeScript, SQL, Git, basic React, introductory calculus and probability',
      primaryGoal: 'Land a summer software engineering or data systems internship at a clean-energy or climate analytics company',
      workStylePreference: 'Building hands-on software or hardware systems',
      weeklyHours: 12,
      timeline: '6 Months',
      constraints: 'Looking for remote or US-based paid internships; prefers open-source datasets and free/low-cost learning resources.',
    },
  },
  {
    label: 'Biology Grad · Computational Bio',
    subtitle: 'Graduate / Masters · 15 hrs/wk · 1 Year',
    profile: {
      id: 'preset-bioinformatics',
      name: 'Arjun Patel',
      educationLevel: 'Graduate / Masters',
      fieldOfStudy: 'Molecular & Cellular Biology',
      currentStanding: 'Final-year MS student with 2 years of wet-lab genomics experience',
      interests: ['Biotechnology & Healthcare', 'Artificial Intelligence & ML', 'EdTech & Learning Science'],
      strengths: ['Empirical Lab Research', 'Mathematics & Statistics', 'Debugging & Root-Cause Analysis'],
      existingSkills: 'R (tidyverse, Bioconductor), PCR/sequencing workflows, experimental design, basic Python scripting',
      primaryGoal: 'Transition from wet-lab biology into a full-time Computational Biologist or Bioinformatics Engineer role',
      workStylePreference: 'Deep research, analysis, and scientific synthesis',
      weeklyHours: 15,
      timeline: '1 Year',
      constraints: 'Needs structured bridge into production Python, cloud pipelines, and ML validation without pursuing a second degree.',
    },
  },
  {
    label: 'High School · Human-Centered Hardware',
    subtitle: 'High School · 10 hrs/wk · 3–4 Years',
    profile: {
      id: 'preset-design-robotics',
      name: 'Elena Morales',
      educationLevel: 'High School',
      fieldOfStudy: 'STEM Honors Track & Studio Art',
      currentStanding: 'Rising Senior, Robotics Club mechanical lead, AP Physics & Calculus',
      interests: ['Robotics & Embedded Hardware', 'Product & UX Design', 'Creative Media & Interactive 3D'],
      strengths: ['Visual Design & Prototyping', 'Team Leadership & Facilitation', 'Rapid Self-Directed Learning'],
      existingSkills: 'Fusion 360 CAD, 3D printing, Arduino basics, Figma wireframing, woodworking',
      primaryGoal: 'Choose the right university degree path and build an interdisciplinary portfolio bridging industrial design and assistive robotics',
      workStylePreference: 'Visual craft, design systems, and human-centered interfaces',
      weeklyHours: 10,
      timeline: '3–4 Years',
      constraints: 'Wants to balance university applications with tangible hardware-software prototypes.',
    },
  },
];
