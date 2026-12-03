import type { CareerAnalysisResult, GeneratedRoadmap } from '../types/career';

export function buildRoadmapMarkdown(
  analysis: CareerAnalysisResult,
  roadmap: GeneratedRoadmap
): string {
  const { profile } = analysis;
  const lines: string[] = [
    `# ${roadmap.pathTitle} — Personalized Career Roadmap`,
    '',
    `Generated for **${profile.name || 'Student'}** · ${profile.educationLevel} (${profile.fieldOfStudy})`,
    `Horizon: ${profile.timeline} · Pace: ${profile.weeklyHours} hrs/week`,
    '',
    `## Profile Synthesis`,
    analysis.profileSynthesis,
    '',
    `## Pathway Overview`,
    roadmap.overviewSummary,
    '',
    `## Skill Gap Bridge Plan`,
    ...roadmap.skillGaps.map(
      (g) =>
        `- **${g.skill}** (${g.priority} Priority · ${g.currentLevel} -> ${g.targetLevel}): ${g.bridgeAction}`
    ),
    '',
    `## Phased Execution Roadmap`,
  ];

  for (const phase of roadmap.phases) {
    lines.push('');
    lines.push(`### 0${phase.phaseNumber}. ${phase.title} (${phase.timeframe})`);
    lines.push(phase.objective);
    lines.push('');
    for (const m of phase.milestones) {
      const box = m.completed ? '[x]' : '[ ]';
      lines.push(`- ${box} **${m.title}** (${m.type} · ${m.estimatedHours} hrs)`);
      lines.push(`  - Details: ${m.description}`);
      lines.push(`  - Deliverable: ${m.deliverable}`);
      if (m.resources.length > 0) {
        lines.push(`  - Resources: ${m.resources.join(', ')}`);
      }
      if (m.note?.trim()) {
        lines.push(`  - Personal Note: ${m.note.trim()}`);
      }
    }
  }

  lines.push('');
  lines.push('## Capstone Portfolio Projects');
  for (const cap of roadmap.capstoneProjects) {
    lines.push(`- **${cap.title}**: ${cap.summary} (Artifact: ${cap.outcomeArtifact})`);
  }

  return lines.join('\n');
}

export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
