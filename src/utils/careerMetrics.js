import { ROLE_DEFINITIONS } from '../data/careerData';

/**
 * Computes global Career Readiness Score (0-100) from the unified Student Graph.
 */
export function calculateReadinessScore({
  targetRoleId,
  skills,
  completedRoadmapIds,
  projects,
  diagnosticCompleted,
  savedOpportunities,
}) {
  const role = ROLE_DEFINITIONS[targetRoleId] || ROLE_DEFINITIONS['fullstack-ai'];
  const required = role.requiredSkills;

  // 1. Skill Coverage (45 pts)
  const matchedSkills = required.filter((s) => skills.includes(s)).length;
  const skillScore = (matchedSkills / Math.max(1, required.length)) * 45;

  // 2. Core Roadmap Completion (25 pts)
  const coreNodes = role.roadmapTemplate;
  const completedCore = coreNodes.filter((n) => completedRoadmapIds.includes(n.id)).length;
  const roadmapScore = (completedCore / Math.max(1, coreNodes.length)) * 25;

  // 3. Shipped Projects Proof-of-Work (20 pts)
  const uniqueProjectSkills = new Set();
  projects.forEach((p) => {
    (p.techStack || []).forEach((t) => {
      if (required.includes(t)) uniqueProjectSkills.add(t);
    });
  });
  const projectScore = Math.min(20, projects.length * 8 + Math.min(4, uniqueProjectSkills.size));

  // 4. Clarity + Active Opportunities (10 pts)
  const clarityScore = diagnosticCompleted ? 4 : 0;
  const opportunityScore = Math.min(6, savedOpportunities.length * 3);

  return Math.min(
    100,
    Math.round(skillScore + roadmapScore + projectScore + clarityScore + opportunityScore)
  );
}

/**
 * Computes Selection Probability % (0-99) for a specific internship/job listing
 * directly from acquired skills and shipped projects.
 */
export function calculateSelectionProbability(job, skills, projects) {
  const matchedRequired = job.requiredSkills.filter((s) => skills.includes(s));
  const missingRequired = job.requiredSkills.filter((s) => !skills.includes(s));
  const matchedBonus = (job.bonusSkills || []).filter((s) => skills.includes(s));

  const requiredRatio = matchedRequired.length / Math.max(1, job.requiredSkills.length);
  const bonusRatio =
    job.bonusSkills && job.bonusSkills.length > 0
      ? matchedBonus.length / job.bonusSkills.length
      : 1;

  // Project proof-of-work: project count + tech stack relevance
  const projectCountScore = Math.min(1, projects.length / Math.max(1, job.minProjects || 2)) * 20;
  const projectTechSet = new Set(projects.flatMap((p) => p.techStack || []));
  const projectCoveredRequired = job.requiredSkills.filter((s) => projectTechSet.has(s)).length;
  const projectTechScore = (projectCoveredRequired / Math.max(1, job.requiredSkills.length)) * 15;

  const rawScore = requiredRatio * 55 + bonusRatio * 10 + projectCountScore + projectTechScore;
  const probability = Math.max(8, Math.min(98, Math.round(rawScore)));

  return {
    probability,
    matchedRequired,
    missingRequired,
    matchedBonus,
    projectCountScore: Math.round(projectCountScore),
    projectTechScore: Math.round(projectTechScore),
    skillsMatchPct: Math.round(requiredRatio * 100),
    projectMatchPct: Math.round(((projectCountScore + projectTechScore) / 35) * 100),
  };
}

/**
 * Computes Profile Match % for an external opportunity (hackathon, fellowship, OSS).
 */
export function calculateOpportunityMatch(opp, targetRoleId, skills, projects) {
  const roleAlignment = opp.targetRoles.includes(targetRoleId) ? 30 : 12;
  const matchedSkills = opp.requiredSkills.filter((s) => skills.includes(s));
  const skillScore = (matchedSkills.length / Math.max(1, opp.requiredSkills.length)) * 50;
  const projectScore = Math.min(20, projects.length * 10);

  return {
    matchPct: Math.min(99, Math.max(18, Math.round(roleAlignment + skillScore + projectScore))),
    matchedSkills,
  };
}

/**
 * Computes ATS Score & Resume Readiness for Module 6.
 */
export function calculateAtsReadiness(targetRole, skills, projects, resumeData) {
  const required = targetRole.requiredSkills;
  const keywordHits = required.filter((s) => skills.includes(s)).length;
  const keywordScore = Math.round((keywordHits / Math.max(1, required.length)) * 55);
  const projectScore = Math.min(30, projects.length * 15);
  const profileFields = [
    resumeData.name,
    resumeData.email,
    resumeData.university,
    resumeData.github,
    resumeData.summary,
  ].filter(Boolean).length;
  const profileScore = Math.round((profileFields / 5) * 15);

  return Math.min(100, keywordScore + projectScore + profileScore);
}

/**
 * Scores all 4 target roles based on the 4-question Career Clarity Diagnostic.
 */
export function scoreDiagnosticRoles(answers) {
  const counts = {};
  Object.keys(ROLE_DEFINITIONS).forEach((id) => {
    counts[id] = 0;
  });

  Object.entries(ROLE_DEFINITIONS).forEach(([id, role]) => {
    Object.entries(role.traitWeights).forEach(([qKey, expectedValue]) => {
      if (answers[qKey] === expectedValue) {
        counts[id] += 25;
      }
    });
  });

  return Object.values(ROLE_DEFINITIONS)
    .map((role) => ({
      role,
      score: counts[role.id] || 0,
    }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Builds an individualized 7-day actionable interview prep checklist for a specific internship.
 */
export function buildSevenDayPrepPlan(job, missingRequired, projects) {
  const topMissing = missingRequired[0] || job.requiredSkills[0];
  const secondMissing = missingRequired[1] || job.requiredSkills[1];
  const primaryProject = projects[0]?.title || `${job.roleTrack} Capstone Repo`;

  return [
    {
      day: 1,
      title: `Audit ${job.company} Stack & Core Gap: ${topMissing}`,
      detail: `Complete a focused 3-hour hands-on sprint on ${topMissing} and build one working code sample.`,
    },
    {
      day: 2,
      title: `Deepen ${secondMissing} & Pattern Drills`,
      detail: `Practice 4 real-world debugging exercises focused on ${job.prepFocus}`,
    },
    {
      day: 3,
      title: `Upgrade "${primaryProject}" README & Benchmarks`,
      detail: `Add architecture diagram, measured latency/accuracy metrics, and clean setup steps for ${job.company} reviewers.`,
    },
    {
      day: 4,
      title: 'Role-Specific Technical Coding Round',
      detail: `Solve 3 timed implementation problems aligned with ${job.role} production workflows.`,
    },
    {
      day: 5,
      title: 'System Design & Tradeoff Walkthrough',
      detail: `Whiteboard end-to-end architecture covering bottlenecks, failure handling, and scaling for ${job.company}.`,
    },
    {
      day: 6,
      title: 'STAR Behavioral + Project Deep-Dive Story',
      detail: `Prepare 90-second crisp stories on your hardest technical bug, architecture decision, and measurable impact.`,
    },
    {
      day: 7,
      title: 'Mock Interview + Direct Tailored Application',
      detail: `Run a full 45-minute mock screen, verify ATS resume alignment, and submit referral/application.`,
    },
  ];
}
