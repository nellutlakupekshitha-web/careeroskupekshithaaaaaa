import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { CareerPathOption, GeneratedRoadmap, StudentProfile } from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const milestoneSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    title: { type: Type.STRING },
    type: {
      type: Type.STRING,
      enum: ['Coursework', 'Project', 'Skill', 'Networking', 'Certification'],
    },
    estimatedHours: { type: Type.INTEGER },
    description: { type: Type.STRING },
    deliverable: { type: Type.STRING },
    resources: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['id', 'title', 'type', 'estimatedHours', 'description', 'deliverable', 'resources'],
};

const roadmapSchema = {
  type: Type.OBJECT,
  properties: {
    selectedPathId: { type: Type.STRING },
    pathTitle: { type: Type.STRING },
    overviewSummary: { type: Type.STRING },
    totalEstimatedHours: { type: Type.INTEGER },
    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          currentLevel: { type: Type.STRING, enum: ['Foundational', 'Developing', 'Strong'] },
          targetLevel: { type: Type.STRING, enum: ['Proficient', 'Advanced'] },
          priority: { type: Type.STRING, enum: ['Core', 'Recommended', 'Stretch'] },
          bridgeAction: { type: Type.STRING },
        },
        required: ['skill', 'currentLevel', 'targetLevel', 'priority', 'bridgeAction'],
      },
    },
    phases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          phaseNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          timeframe: { type: Type.STRING },
          objective: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: milestoneSchema,
          },
        },
        required: ['id', 'phaseNumber', 'title', 'timeframe', 'objective', 'milestones'],
      },
    },
    capstoneProjects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          skillsApplied: { type: Type.ARRAY, items: { type: Type.STRING } },
          outcomeArtifact: { type: Type.STRING },
        },
        required: ['title', 'summary', 'skillsApplied', 'outcomeArtifact'],
      },
    },
  },
  required: [
    'selectedPathId',
    'pathTitle',
    'overviewSummary',
    'totalEstimatedHours',
    'skillGaps',
    'phases',
    'capstoneProjects',
  ],
};

function formatProfilePrompt(profile: StudentProfile): string {
  return [
    `Student Name: ${profile.name || 'Student'}`,
    `Education Level: ${profile.educationLevel}`,
    `Field of Study / Major: ${profile.fieldOfStudy}`,
    `Current Academic or Experience Standing: ${profile.currentStanding || 'Not specified'}`,
    `Core Interests: ${profile.interests.join(', ')}`,
    `Key Strengths: ${profile.strengths.join(', ')}`,
    `Existing Technical & Domain Skills: ${profile.existingSkills || 'General foundational knowledge'}`,
    `Primary Career Goal: ${profile.primaryGoal}`,
    `Preferred Work Style: ${profile.workStylePreference}`,
    `Available Weekly Study Time: ${profile.weeklyHours} hours/week`,
    `Target Timeline Horizon: ${profile.timeline}`,
    `Personal Context / Constraints: ${profile.constraints || 'None specified'}`,
  ].join('\n');
}

function handleApiError(res: Response, error: unknown) {
  console.error('Gemini API Error:', error);
  const message = error instanceof Error ? error.message : 'Unexpected server error while contacting the AI service.';
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
    return res.status(403).json({
      error: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return res.status(429).json({
      error: 'AI quota limit reached. Please wait a moment and try again.',
    });
  }
  return res.status(500).json({ error: message });
}

app.post('/api/roadmap/analyze', async (req: Request, res: Response) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    if (!profile || !profile.fieldOfStudy || !profile.primaryGoal) {
      return res.status(400).json({
        error: 'Please provide at least your education field and primary career goal.',
      });
    }

    const ai = getAiClient();
    const systemInstruction = `You are a senior academic and career strategist advising students from high school through graduate transitions.
Analyze the student's education background, authentic interests, core strengths, weekly time budget, and target timeline.
Return realistic, non-generic, specific career guidance.
Rules:
1. Recommend 3 distinct career pathways tailored to the intersection of their background, interests, and strengths:
   - path_1: fitTier = "Primary Match"
   - path_2: fitTier = "Strong Adjacent"
   - path_3: fitTier = "Exploratory Pivot"
2. Build a complete 4-phase personalized roadmap for path_1 ("Primary Match") calibrated realistically to ${profile.weeklyHours} hours/week over ${profile.timeline}.
3. Each phase must contain 3 to 4 concrete milestones with realistic hour estimates, specific deliverables, and real-world resource names (courses, textbooks, frameworks, communities, or competitions—no invented URLs).
4. Include 4 to 6 honest skill gaps comparing where they are now vs target entry expectations.
5. Include 2 to 3 domain-authentic capstone projects uniting their interests and education.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Analyze this student profile and produce a tailored career recommendation suite plus a detailed 4-phase roadmap for the Primary Match path:\n\n${formatProfilePrompt(profile)}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            profileSynthesis: {
              type: Type.STRING,
              description: '2-3 crisp sentences synthesizing the student’s unique edge across interests, education, and strengths.',
            },
            recommendedPaths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  fitTier: {
                    type: Type.STRING,
                    enum: ['Primary Match', 'Strong Adjacent', 'Exploratory Pivot'],
                  },
                  tagline: { type: Type.STRING },
                  fitRationale: { type: Type.STRING },
                  entryRole: { type: Type.STRING },
                  compensationRange: { type: Type.STRING },
                  demandOutlook: { type: Type.STRING },
                  dayInLife: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'fitTier',
                  'tagline',
                  'fitRationale',
                  'entryRole',
                  'compensationRange',
                  'demandOutlook',
                  'dayInLife',
                ],
              },
            },
            primaryRoadmap: roadmapSchema,
          },
          required: ['profileSynthesis', 'recommendedPaths', 'primaryRoadmap'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Received an empty response from the AI model.');
    }

    const parsed = JSON.parse(rawText);
    const primaryPathId = parsed.recommendedPaths?.[0]?.id || 'path_1';
    if (parsed.primaryRoadmap) {
      parsed.primaryRoadmap.selectedPathId = primaryPathId;
    }

    return res.json(parsed);
  } catch (error) {
    return handleApiError(res, error);
  }
});

app.post('/api/roadmap/generate-path', async (req: Request, res: Response) => {
  try {
    const profile = req.body?.profile as StudentProfile | undefined;
    const careerPath = req.body?.careerPath as CareerPathOption | undefined;
    if (!profile || !careerPath) {
      return res.status(400).json({ error: 'Student profile and target career path are required.' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Student Profile:\n${formatProfilePrompt(profile)}\n\nTarget Career Pathway:\nTitle: ${careerPath.title}\nEntry Role: ${careerPath.entryRole}\nRationale: ${careerPath.fitRationale}\n\nBuild a complete 4-phase personalized roadmap, skill gap bridge plan, and 2-3 capstone projects specifically tailored for this student pursuing "${careerPath.title}" at ${profile.weeklyHours} hours/week over ${profile.timeline}. Ensure selectedPathId is "${careerPath.id}".`,
      config: {
        systemInstruction:
          'You are a senior academic and career strategist. Create concrete, realistic, actionable roadmaps calibrated to the student’s current background, weekly hours, and timeline.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseSchema: roadmapSchema,
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Received an empty response when generating the career path roadmap.');
    }
    const roadmap = JSON.parse(rawText) as GeneratedRoadmap;
    roadmap.selectedPathId = careerPath.id;
    return res.json({ roadmap });
  } catch (error) {
    return handleApiError(res, error);
  }
});

app.post('/api/roadmap/mentor', async (req: Request, res: Response) => {
  try {
    const {
      profile,
      roadmap,
      question,
      completedMilestoneTitles = [],
    } = req.body as {
      profile: StudentProfile;
      roadmap: GeneratedRoadmap;
      question: string;
      completedMilestoneTitles?: string[];
    };

    if (!profile || !roadmap || !question?.trim()) {
      return res.status(400).json({ error: 'Profile, active roadmap, and question are required.' });
    }

    const ai = getAiClient();
    const phaseSummary = roadmap.phases
      .map(
        (p) =>
          `Phase ${p.phaseNumber} (${p.title}, ${p.timeframe}): ${p.milestones.map((m) => m.title).join('; ')}`
      )
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Student Profile:\n${formatProfilePrompt(profile)}\n\nActive Roadmap: ${roadmap.pathTitle}\nPhases:\n${phaseSummary}\nCompleted Milestones so far: ${completedMilestoneTitles.length > 0 ? completedMilestoneTitles.join(', ') : 'None yet'}\n\nStudent Question: "${question.trim()}"\n\nRespond clearly, concisely, and practically. If useful, propose 1 to 2 optional actionable milestones that the student can add directly to one of their phases (phaseNumber 1-4).`,
      config: {
        systemInstruction:
          'You are an empathetic, sharp career mentor. Give direct, tailored, practical advice grounded in the student’s exact background and roadmap—never generic platitudes.',
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            suggestedActionItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  type: {
                    type: Type.STRING,
                    enum: ['Coursework', 'Project', 'Skill', 'Networking', 'Certification'],
                  },
                  estimatedHours: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                  deliverable: { type: Type.STRING },
                  phaseNumber: { type: Type.INTEGER },
                },
                required: ['title', 'type', 'estimatedHours', 'description', 'deliverable', 'phaseNumber'],
              },
            },
          },
          required: ['answer', 'suggestedActionItems'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new Error('Received an empty response from the advisor.');
    }

    return res.json(JSON.parse(rawText));
  } catch (error) {
    return handleApiError(res, error);
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Meridian server running on http://0.0.0.0:${port}`);
  });
}

startServer();
