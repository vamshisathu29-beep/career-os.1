import { GoogleGenAI } from '@google/genai';
import {
  OPPORTUNITIES_FEED,
  PROJECT_BLUEPRINTS,
  ROLE_DEFINITIONS,
  SKILL_CATALOG,
} from '../data/careerData';
import { buildSevenDayPrepPlan } from '../utils/careerMetrics';

const ROLE_ALIASES = [
  { roleId: 'iot-embedded', keywords: ['embedded', 'iot', 'hardware', 'esp32', 'firmware', 'rtos'] },
  { roleId: 'fullstack-ai', keywords: ['fullstack', 'full-stack', 'full stack', 'ai engineer', 'web', 'rag'] },
  { roleId: 'cloud-devops', keywords: ['cloud', 'devops', 'sre', 'kubernetes', 'k8s', 'terraform', 'infra'] },
  { roleId: 'data-ml', keywords: ['data', 'ml', 'machine learning', 'pytorch', 'analytics', 'scientist'] },
];

function matchRoleFromText(text) {
  const lower = text.toLowerCase();
  for (const entry of ROLE_ALIASES) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.roleId;
    }
  }
  return null;
}

function matchSkillFromText(text, targetRole) {
  const lower = text.toLowerCase();
  const candidates = [...targetRole.requiredSkills, ...Object.keys(SKILL_CATALOG)];
  // Direct substring or meaningful token overlap
  for (const skill of candidates) {
    const clean = skill.toLowerCase();
    if (lower.includes(clean)) return skill;
    const tokens = clean.split(/[\s&/()-]+/).filter((t) => t.length >= 3);
    if (tokens.some((tok) => lower.includes(tok))) {
      return skill;
    }
  }
  return null;
}

function formatSevenDayResponse(topJob, missingSkills, projects) {
  const plan = buildSevenDayPrepPlan(topJob, missingSkills, projects);
  const lines = plan.map((d) => `• **Day ${d.day}:** ${d.title} — ${d.detail}`);
  return {
    text: `Generated a tailored **7-Day Interview Sprint** targeting **${topJob.company} (${topJob.role})** — currently at **${topJob.probability}% Selection Probability**:\n\n${lines.join('\n')}\n\nI've also pinned these sprint checkpoints directly into Stage 4 of your **Roadmap** so you can track completion live.`,
    planNodes: [
      {
        id: `agent-sprint-${topJob.id}`,
        stage: 4,
        title: `7-Day Interview Sprint: ${topJob.company} (${topJob.role})`,
        description: `Focus: ${topJob.prepFocus} • Top gap: ${missingSkills[0] || 'System Design'}`,
        relatedSkills: topJob.requiredSkills.slice(0, 2),
        isAgentInjected: true,
      },
    ],
  };
}

/**
 * Deterministic context-aware local smart-agent engine that computes tailored advice
 * and returns real CareerOSContext mutations.
 */
function runLocalSmartAgent(userPrompt, contextSnapshot) {
  const prompt = userPrompt.trim();
  const lower = prompt.toLowerCase();
  const {
    targetRole,
    skills,
    missingSkills,
    projects,
    readinessScore,
    internshipsWithScores,
    opportunitiesWithMatch,
    roadmapNodes,
    atsScore,
  } = contextSnapshot;

  const topJob = internshipsWithScores[0];
  const topOpp = opportunitiesWithMatch[0];
  const actions = [];

  // 1. Switch target role intent
  if (
    lower.includes('switch') ||
    lower.includes('change role') ||
    lower.includes('target role') ||
    lower.includes('embedded/iot')
  ) {
    const matchedRoleId = matchRoleFromText(lower);
    if (matchedRoleId && matchedRoleId !== targetRole.id) {
      const nextRole = ROLE_DEFINITIONS[matchedRoleId];
      const nextMissing = nextRole.requiredSkills.filter((s) => !skills.includes(s));
      actions.push({
        type: 'SWITCH_ROLE',
        roleId: matchedRoleId,
        label: `Target Role → ${nextRole.title}`,
      });
      return {
        engine: 'local',
        content: `Done — switched your active CareerOS target role to **${nextRole.title}**.\n\n• **Remaining Skill Gaps (${nextMissing.length}/8):** ${nextMissing.slice(0, 4).join(', ')}${nextMissing.length > 4 ? ` +${nextMissing.length - 4} more` : ''}\n• **Top Recommended Focus:** Start with **${nextMissing[0] || nextRole.requiredSkills[0]}** to immediately boost your Roadmap and Internship Selection Probability.\n\nAll 8 modules (Roadmap, Skill Matrix, Project Incubator, Resume & Internships) are now synced to **${nextRole.shortTitle}**.`,
        actions,
      };
    }
  }

  // 2. Acquire / mark skill learned intent
  if (
    lower.includes('mark ') ||
    lower.includes('acquire') ||
    lower.includes('learned ') ||
    lower.includes('completed skill') ||
    lower.includes('add skill')
  ) {
    const matchedSkill = matchSkillFromText(lower, targetRole);
    if (matchedSkill) {
      if (!skills.includes(matchedSkill)) {
        actions.push({
          type: 'ACQUIRE_SKILL',
          skill: matchedSkill,
          label: `Acquired Skill → ${matchedSkill}`,
        });
        return {
          engine: 'local',
          content: `Marked **${matchedSkill}** as acquired in your Student Graph! Your Roadmap milestones, ATS Resume keywords, and Internship Selection Probability % just recalculated automatically.`,
          actions,
        };
      }
      return {
        engine: 'local',
        content: `You've already acquired **${matchedSkill}**! Your next highest-leverage missing skill is **${missingSkills[0] || 'None — all core skills complete!'}**.`,
        actions: [{ type: 'NAVIGATE', moduleId: 'learn', label: 'Open Learn & Upskill' }],
      };
    }
  }

  // 3. 7-Day Interview Plan intent
  if (lower.includes('7-day') || lower.includes('7 day') || lower.includes('interview plan') || lower.includes('prep plan')) {
    const { text, planNodes } = formatSevenDayResponse(topJob, missingSkills, projects);
    actions.push({
      type: 'ADD_ROADMAP_NODES',
      nodes: planNodes,
      label: `Pinned 7-Day ${topJob.company} Sprint to Roadmap`,
    });
    return {
      engine: 'local',
      content: text,
      actions,
    };
  }

  // 4. Analyze skill gaps intent
  if (lower.includes('gap') || lower.includes('analyze') || lower.includes('readiness') || lower.includes('status')) {
    const completedCount = roadmapNodes.filter((n) => n.completed).length;
    const topMissing = missingSkills.slice(0, 3);
    const highestImpact = topMissing[0];
    const boostInfo = highestImpact ? SKILL_CATALOG[highestImpact]?.impactBoost || '+10%' : '+0%';

    if (missingSkills.length === 0) {
      return {
        engine: 'local',
        content: `**Student Graph Diagnostic (${targetRole.shortTitle}):**\n• **Career Readiness:** ${readinessScore}% • **ATS Score:** ${atsScore}%\n• **Skill Matrix:** 8/8 core skills mastered — zero gaps remaining!\n• **Top Internship Match:** ${topJob.company} (${topJob.probability}%)\n\nNext move: polish your Selection Blueprint for **${topJob.company}** or enter **${topOpp.title}** (${topOpp.matchPct}% match).`,
        actions: [
          { type: 'NAVIGATE', moduleId: 'internships', label: 'Open Selection Blueprints' },
        ],
      };
    }

    return {
      engine: 'local',
      content: `**Live Skill Gap Analysis (${targetRole.title}):**\n• **Readiness Score:** ${readinessScore}% (${skills.length} total skills, ${completedCount}/${roadmapNodes.length} roadmap milestones, ${projects.length} shipped projects)\n• **Critical Missing Skills (${missingSkills.length}):** ${topMissing.join(', ')}${missingSkills.length > 3 ? ` (+${missingSkills.length - 3} more)` : ''}\n• **Highest-ROI Next Step:** Acquire **${highestImpact}** (${boostInfo} match boost) to unlock **${topJob.company}** (currently ${topJob.probability}% selection probability).`,
      actions: [
        { type: 'NAVIGATE', moduleId: 'learn', label: 'Open Skill Gap Matrix' },
        {
          type: 'ACQUIRE_SKILL_SUGGESTION',
          skill: highestImpact,
          label: `Quick-Acquire ${highestImpact}`,
        },
      ],
    };
  }

  // 5. Recommend a project to boost match %
  if (lower.includes('project') || lower.includes('build') || lower.includes('portfolio') || lower.includes('boost match')) {
    const roleBlueprints = PROJECT_BLUEPRINTS.filter((bp) => bp.roleId === targetRole.id);
    const existingTitles = new Set(projects.map((p) => p.title.toLowerCase()));
    const ranked = roleBlueprints
      .map((bp) => {
        const missingCovered = bp.targetSkills.filter((s) => missingSkills.includes(s));
        const alreadyShipped = existingTitles.has(bp.title.toLowerCase());
        return { bp, missingCovered, alreadyShipped };
      })
      .sort((a, b) => {
        if (a.alreadyShipped !== b.alreadyShipped) return a.alreadyShipped ? 1 : -1;
        return b.missingCovered.length - a.missingCovered.length;
      });

    const best = ranked[0];
    if (best) {
      const { bp, missingCovered } = best;
      const unlockedText =
        missingCovered.length > 0
          ? `Closes **${missingCovered.length} active gaps**: ${missingCovered.join(', ')}`
          : `Reinforces your core stack: ${bp.targetSkills.slice(0, 3).join(', ')}`;

      return {
        engine: 'local',
        content: `**Recommended High-Impact Build:** **${bp.title}** (${bp.difficulty} • ${bp.buildTime})\n\n• **Why this boosts your Selection %:** ${unlockedText}\n• **Architecture:** ${bp.architectureHint}\n• **Target Outcome:** ${bp.impactMetric}\n\nShipping this adds verified proof-of-work to your **Professional Identity** and directly lifts **${topJob.company}** Selection Probability.`,
        actions: [
          { type: 'NAVIGATE', moduleId: 'build', label: 'Open Build Incubator' },
          {
            type: 'SHIP_BLUEPRINT_SUGGESTION',
            blueprint: bp,
            label: `Ship "${bp.title.split('—')[0].trim()}" Now`,
          },
        ],
      };
    }
  }

  // 6. Opportunities / Hackathon intent
  if (lower.includes('hackathon') || lower.includes('opportunit') || lower.includes('gsoc') || lower.includes('fellowship')) {
    actions.push({
      type: 'SAVE_OPPORTUNITY',
      oppId: topOpp.id,
      label: `Added "${topOpp.title}" to Roadmap`,
    });
    return {
      engine: 'local',
      content: `Your #1 matched opportunity right now is **${topOpp.title}** (**${topOpp.matchPct}% Profile Match** • Deadline: ${topOpp.deadline}).\n\nI've added its deadline directly to your **Roadmap** so you stay on schedule.`,
      actions,
    };
  }

  // 7. Navigation / Resume / Internships catch-all
  if (lower.includes('resume') || lower.includes('portfolio') || lower.includes('ats')) {
    return {
      engine: 'local',
      content: `Your live **ATS Resume Score** is **${atsScore}%** synced for **${targetRole.title}** with ${projects.length} shipped project(s). Opening your **Professional Identity** workspace to review or export PDF.`,
      actions: [{ type: 'NAVIGATE', moduleId: 'identity', label: 'Open Resume & Portfolio' }],
    };
  }

  if (lower.includes('internship') || lower.includes('job') || lower.includes('selected')) {
    return {
      engine: 'local',
      content: `Your top internship alignment right now:\n• **1. ${internshipsWithScores[0].company}** — ${internshipsWithScores[0].role} (**${internshipsWithScores[0].probability}% Selection Probability**)\n• **2. ${internshipsWithScores[1].company}** — ${internshipsWithScores[1].role} (**${internshipsWithScores[1].probability}% Selection Probability**)\n\nClick any role in **Internships & Jobs** to view exact missing requirements and your 7-day checklist.`,
      actions: [{ type: 'NAVIGATE', moduleId: 'internships', label: 'View Selection Blueprints' }],
    };
  }

  // Smart Contextual Summary Default
  return {
    engine: 'local',
    content: `Here is your live **CareerOS Snapshot** for **${targetRole.title}**:\n• **Readiness Score:** ${readinessScore}% | **ATS Score:** ${atsScore}%\n• **Missing Core Skills:** ${missingSkills.length > 0 ? missingSkills.slice(0, 3).join(', ') : 'None! (8/8 complete)'}\n• **Best Internship Match:** ${topJob.company} (${topJob.probability}%)\n\nTry asking me to *"Analyze my skill gaps"*, *"Switch target role to Embedded/IoT"*, *"Mark ${missingSkills[0] || 'Docker & CI/CD'} acquired"*, or *"Generate my 7-day interview plan"*.`,
    actions: [
      { type: 'NAVIGATE', moduleId: missingSkills.length > 0 ? 'learn' : 'internships', label: missingSkills.length > 0 ? 'Close Skill Gaps' : 'Explore Internships' },
    ],
  };
}

/**
 * Main AI Career Agent query entrypoint.
 * Uses @google/genai when VITE_GEMINI_API_KEY is configured; falls back seamlessly
 * to the context-aware local smart-agent engine with real CareerOS mutations.
 */
export async function queryCareerAgent(userPrompt, contextSnapshot) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return runLocalSmartAgent(userPrompt, contextSnapshot);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const {
      targetRole,
      skills,
      missingSkills,
      projects,
      readinessScore,
      atsScore,
      internshipsWithScores,
    } = contextSnapshot;

    const systemContext = `You are the AI Career Agent inside CareerOS, an AI-Powered Career Operating System for students.
Current Student Graph:
- Target Role: ${targetRole.title} (id: ${targetRole.id})
- Career Readiness Score: ${readinessScore}%
- ATS Resume Score: ${atsScore}%
- Acquired Skills (${skills.length}): ${skills.join(', ') || 'None'}
- Missing Required Skills (${missingSkills.length}): ${missingSkills.join(', ') || 'None'}
- Shipped Projects (${projects.length}): ${projects.map((p) => `${p.title} [${p.techStack.join(', ')}]`).join(' | ') || 'None'}
- Top Internship Matches: ${internshipsWithScores.slice(0, 3).map((j) => `${j.company} ${j.role} (${j.probability}%)`).join('; ')}

Available Role IDs: fullstack-ai, iot-embedded, cloud-devops, data-ml.
Available Module IDs: discover, roadmap, learn, build, opportunities, identity, internships.

Respond ONLY in valid JSON with this exact schema:
{
  "reply": "Concise, actionable markdown guidance referencing exact skills, projects, and scores.",
  "mutations": [
    // Optional array of state mutations to execute immediately:
    // { "type": "SWITCH_ROLE", "roleId": "iot-embedded" }
    // { "type": "ACQUIRE_SKILL", "skill": "exact skill name" }
    // { "type": "ADD_INTERVIEW_PLAN" }
    // { "type": "NAVIGATE", "moduleId": "build" }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${systemContext}\n\nStudent Request: ${userPrompt}`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response?.text || '';
    const parsed = JSON.parse(rawText);
    const actions = [];

    if (Array.isArray(parsed.mutations)) {
      for (const m of parsed.mutations) {
        if (m.type === 'SWITCH_ROLE' && ROLE_DEFINITIONS[m.roleId]) {
          actions.push({
            type: 'SWITCH_ROLE',
            roleId: m.roleId,
            label: `Target Role → ${ROLE_DEFINITIONS[m.roleId].title}`,
          });
        } else if (m.type === 'ACQUIRE_SKILL' && m.skill) {
          actions.push({
            type: 'ACQUIRE_SKILL',
            skill: m.skill,
            label: `Acquired Skill → ${m.skill}`,
          });
        } else if (m.type === 'ADD_INTERVIEW_PLAN') {
          const topJob = internshipsWithScores[0];
          const { planNodes } = formatSevenDayResponse(topJob, missingSkills, projects);
          actions.push({
            type: 'ADD_ROADMAP_NODES',
            nodes: planNodes,
            label: `Pinned 7-Day ${topJob.company} Sprint`,
          });
        } else if (m.type === 'NAVIGATE' && m.moduleId) {
          actions.push({
            type: 'NAVIGATE',
            moduleId: m.moduleId,
            label: `Open ${m.moduleId} module`,
          });
        }
      }
    }

    return {
      engine: 'gemini',
      content: parsed.reply || 'Updated your CareerOS Student Graph.',
      actions,
    };
  } catch {
    // Graceful fallback to local smart-agent engine if key invalid, quota hit, or offline
    return runLocalSmartAgent(userPrompt, contextSnapshot);
  }
}

export function isGeminiConfigured() {
  return Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim());
}
