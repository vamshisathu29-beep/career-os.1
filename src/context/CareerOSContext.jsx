import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  DEMO_PROFILES,
  INTERNSHIP_LISTINGS,
  OPPORTUNITIES_FEED,
  ROLE_DEFINITIONS,
} from '../data/careerData';
import {
  calculateAtsReadiness,
  calculateOpportunityMatch,
  calculateReadinessScore,
  calculateSelectionProbability,
} from '../utils/careerMetrics';

const STORAGE_KEY = 'careeros_student_graph_v1';

const CareerOSContext = createContext(null);

function buildInitialState(modeKey = 'explorer') {
  const profile = DEMO_PROFILES[modeKey] || DEMO_PROFILES.explorer;
  return {
    demoMode: profile.id,
    targetRoleId: profile.targetRoleId,
    diagnosticCompleted: profile.diagnosticCompleted,
    diagnosticAnswers: { ...profile.diagnosticAnswers },
    skills: [...profile.skills],
    completedRoadmapIds: [...profile.completedRoadmapIds],
    customRoadmapNodes: [],
    projects: profile.projects.map((p) => ({ ...p, techStack: [...p.techStack] })),
    savedOpportunities: [...profile.savedOpportunities],
    prepChecklists: { ...profile.prepChecklists },
    resumeData: { ...profile.resumeData },
    agentMessages: [
      {
        id: 'welcome-msg',
        role: 'assistant',
        content:
          modeKey === 'builder'
            ? `CareerOS Copilot online. Maya's Student Graph is loaded (${profile.skills.length}/8 core skills, ${profile.projects.length} shipped projects). Ask me to close your final skill gap, switch tracks, or draft a 7-day interview sprint.`
            : `CareerOS Copilot online. Aarav's Student Graph is initialized in Explorer mode. Let's turn early confusion into a concrete roadmap—ask me to analyze your skill gaps, recommend a starter build, or switch target roles.`,
        actions: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ],
  };
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState('explorer');
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.targetRoleId || !ROLE_DEFINITIONS[parsed.targetRoleId]) {
      return buildInitialState('explorer');
    }
    return parsed;
  } catch {
    return buildInitialState('explorer');
  }
}

export function CareerOSProvider({ children }) {
  const [state, setState] = useState(loadPersistedState);
  const [activeModule, setActiveModule] = useState('discover');
  const [isAgentOpen, setIsAgentOpen] = useState(true);
  const [systemToast, setSystemToast] = useState(null);

  // Persist unified Student Graph to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  const notifySync = useCallback((message) => {
    setSystemToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    if (!systemToast) return;
    const timer = setTimeout(() => setSystemToast(null), 3600);
    return () => clearTimeout(timer);
  }, [systemToast]);

  // Resolved Target Role
  const targetRole = ROLE_DEFINITIONS[state.targetRoleId] || ROLE_DEFINITIONS['fullstack-ai'];

  // Derived Missing Skills for active targetRole
  const missingSkills = useMemo(
    () => targetRole.requiredSkills.filter((skill) => !state.skills.includes(skill)),
    [targetRole, state.skills]
  );

  const acquiredRoleSkills = useMemo(
    () => targetRole.requiredSkills.filter((skill) => state.skills.includes(skill)),
    [targetRole, state.skills]
  );

  // Unified Roadmap Nodes = Role Template + Saved Opportunities + Custom AI Milestones
  const roadmapNodes = useMemo(() => {
    const templateNodes = targetRole.roadmapTemplate.map((node) => ({
      ...node,
      completed: state.completedRoadmapIds.includes(node.id),
      source: 'core',
    }));

    const oppNodes = state.savedOpportunities
      .map((oppId) => OPPORTUNITIES_FEED.find((o) => o.id === oppId))
      .filter(Boolean)
      .map((opp) => ({
        id: `opp-node-${opp.id}`,
        stage: opp.type === 'Fellowship' ? 4 : 3,
        title: `Apply / Compete: ${opp.title}`,
        description: `${opp.organizer} • ${opp.format} (${opp.prize})`,
        deadline: opp.deadline,
        relatedSkills: opp.requiredSkills.filter((s) => targetRole.requiredSkills.includes(s)),
        opportunityId: opp.id,
        isOpportunity: true,
        completed: state.completedRoadmapIds.includes(`opp-node-${opp.id}`),
        source: 'opportunity',
      }));

    const customNodes = (state.customRoadmapNodes || []).map((node) => ({
      ...node,
      completed: state.completedRoadmapIds.includes(node.id),
      source: 'agent',
    }));

    return [...templateNodes, ...oppNodes, ...customNodes];
  }, [targetRole, state.completedRoadmapIds, state.savedOpportunities, state.customRoadmapNodes]);

  // Global Career Readiness Score (0-100)
  const readinessScore = useMemo(
    () =>
      calculateReadinessScore({
        targetRoleId: state.targetRoleId,
        skills: state.skills,
        completedRoadmapIds: state.completedRoadmapIds,
        projects: state.projects,
        diagnosticCompleted: state.diagnosticCompleted,
        savedOpportunities: state.savedOpportunities,
      }),
    [
      state.targetRoleId,
      state.skills,
      state.completedRoadmapIds,
      state.projects,
      state.diagnosticCompleted,
      state.savedOpportunities,
    ]
  );

  // Live Internship Match Data
  const internshipsWithScores = useMemo(() => {
    return INTERNSHIP_LISTINGS.map((job) => {
      const metrics = calculateSelectionProbability(job, state.skills, state.projects);
      return {
        ...job,
        ...metrics,
        isTargetTrack: job.roleTrack === state.targetRoleId,
      };
    }).sort((a, b) => {
      if (a.isTargetTrack !== b.isTargetTrack) return a.isTargetTrack ? -1 : 1;
      return b.probability - a.probability;
    });
  }, [state.skills, state.projects, state.targetRoleId]);

  // Live Opportunities Match Data
  const opportunitiesWithMatch = useMemo(() => {
    return OPPORTUNITIES_FEED.map((opp) => {
      const { matchPct, matchedSkills } = calculateOpportunityMatch(
        opp,
        state.targetRoleId,
        state.skills,
        state.projects
      );
      return {
        ...opp,
        matchPct,
        matchedSkills,
        isSaved: state.savedOpportunities.includes(opp.id),
      };
    }).sort((a, b) => b.matchPct - a.matchPct);
  }, [state.targetRoleId, state.skills, state.projects, state.savedOpportunities]);

  // Live ATS Resume Score
  const atsScore = useMemo(
    () => calculateAtsReadiness(targetRole, state.skills, state.projects, state.resumeData),
    [targetRole, state.skills, state.projects, state.resumeData]
  );

  // --- MUTATIONS (All connected across the OS) ---

  const switchDemoMode = useCallback(
    (modeKey) => {
      const fresh = buildInitialState(modeKey);
      setState(fresh);
      notifySync(`Switched OS profile → ${DEMO_PROFILES[modeKey].label}`);
    },
    [notifySync]
  );

  const setTargetRole = useCallback(
    (roleId, options = {}) => {
      if (!ROLE_DEFINITIONS[roleId]) return;
      const role = ROLE_DEFINITIONS[roleId];
      setState((prev) => {
        // Auto-sync any already-acquired skills that satisfy core roadmap nodes for the new role
        const autoChecked = role.roadmapTemplate
          .filter(
            (n) =>
              !n.requiresProject &&
              n.relatedSkills.length > 0 &&
              n.relatedSkills.every((req) => prev.skills.includes(req))
          )
          .map((n) => n.id);

        const nextCompleted = Array.from(new Set([...prev.completedRoadmapIds, ...autoChecked]));
        const nextHeadline = prev.resumeData.headline.includes('1st-Year')
          ? `1st-Year CS Student • Aspiring ${role.title}`
          : `3rd-Year Engineering Builder • ${role.title}`;

        return {
          ...prev,
          targetRoleId: roleId,
          diagnosticCompleted: options.fromDiagnostic ? true : prev.diagnosticCompleted,
          completedRoadmapIds: nextCompleted,
          resumeData: {
            ...prev.resumeData,
            headline: nextHeadline,
          },
        };
      });
      notifySync(`Target Role locked → ${role.title}. Roadmap & Gaps updated.`);
    },
    [notifySync]
  );

  const setDiagnosticAnswer = useCallback((questionId, value) => {
    setState((prev) => {
      const nextAnswers = { ...prev.diagnosticAnswers, [questionId]: value };
      const allAnswered = Object.keys(nextAnswers).length >= 4;
      return {
        ...prev,
        diagnosticAnswers: nextAnswers,
        diagnosticCompleted: allAnswered || prev.diagnosticCompleted,
      };
    });
  }, []);

  const toggleSkill = useCallback(
    (skillName) => {
      setState((prev) => {
        const exists = prev.skills.includes(skillName);
        const nextSkills = exists
          ? prev.skills.filter((s) => s !== skillName)
          : [...prev.skills, skillName];

        const role = ROLE_DEFINITIONS[prev.targetRoleId] || ROLE_DEFINITIONS['fullstack-ai'];
        let nextCompleted = [...prev.completedRoadmapIds];

        if (!exists) {
          // Acquiring a skill automatically checks off any non-project Roadmap milestones whose relatedSkills are now met
          role.roadmapTemplate.forEach((node) => {
            if (
              !node.requiresProject &&
              node.relatedSkills.includes(skillName) &&
              node.relatedSkills.every((req) => nextSkills.includes(req)) &&
              !nextCompleted.includes(node.id)
            ) {
              nextCompleted.push(node.id);
            }
          });
        } else {
          // Removing a skill unchecks non-project milestones requiring that skill
          const toUncheck = new Set(
            role.roadmapTemplate
              .filter((node) => !node.requiresProject && node.relatedSkills.includes(skillName))
              .map((node) => node.id)
          );
          nextCompleted = nextCompleted.filter((id) => !toUncheck.has(id));
        }

        return {
          ...prev,
          skills: nextSkills,
          completedRoadmapIds: nextCompleted,
        };
      });

      notifySync(`Updated skill "${skillName}" → Synced Roadmap, Resume & Internship Match`);
    },
    [notifySync]
  );

  const acquireSkillsBatch = useCallback(
    (skillNames) => {
      if (!skillNames || skillNames.length === 0) return;
      setState((prev) => {
        const nextSkills = Array.from(new Set([...prev.skills, ...skillNames]));
        const role = ROLE_DEFINITIONS[prev.targetRoleId] || ROLE_DEFINITIONS['fullstack-ai'];
        const nextCompleted = [...prev.completedRoadmapIds];

        role.roadmapTemplate.forEach((node) => {
          if (
            !node.requiresProject &&
            node.relatedSkills.length > 0 &&
            node.relatedSkills.every((req) => nextSkills.includes(req)) &&
            !nextCompleted.includes(node.id)
          ) {
            nextCompleted.push(node.id);
          }
        });

        return {
          ...prev,
          skills: nextSkills,
          completedRoadmapIds: nextCompleted,
        };
      });
      notifySync(`Acquired ${skillNames.join(', ')} → Readiness & Matches updated`);
    },
    [notifySync]
  );

  const toggleRoadmapNode = useCallback((nodeId) => {
    setState((prev) => {
      const exists = prev.completedRoadmapIds.includes(nodeId);
      return {
        ...prev,
        completedRoadmapIds: exists
          ? prev.completedRoadmapIds.filter((id) => id !== nodeId)
          : [...prev.completedRoadmapIds, nodeId],
      };
    });
  }, []);

  const shipProject = useCallback(
    (projectInput) => {
      const newProject = {
        id: `proj-${Date.now()}`,
        title: projectInput.title.trim(),
        description: projectInput.description.trim(),
        githubUrl: projectInput.githubUrl?.trim() || 'https://github.com/student/project',
        demoUrl: projectInput.demoUrl?.trim() || '',
        techStack: projectInput.techStack || [],
        impactMetric: projectInput.impactMetric?.trim() || 'Live production prototype shipped',
        shippedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      };

      setState((prev) => {
        const role = ROLE_DEFINITIONS[prev.targetRoleId] || ROLE_DEFINITIONS['fullstack-ai'];
        const nextCompleted = [...prev.completedRoadmapIds];

        // Auto-check the next incomplete project milestone in Stage 3
        const nextProjectMilestone = role.roadmapTemplate.find(
          (n) => n.requiresProject && !nextCompleted.includes(n.id)
        );
        if (nextProjectMilestone) {
          nextCompleted.push(nextProjectMilestone.id);
        }

        return {
          ...prev,
          projects: [newProject, ...prev.projects],
          completedRoadmapIds: nextCompleted,
        };
      });

      notifySync(
        `Shipped "${newProject.title}" → Published to Portfolio & boosted Selection Probability!`
      );
      return newProject;
    },
    [notifySync]
  );

  const removeProject = useCallback(
    (projectId) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
      }));
      notifySync('Removed project from portfolio');
    },
    [notifySync]
  );

  const toggleSaveOpportunity = useCallback(
    (oppId) => {
      const opp = OPPORTUNITIES_FEED.find((o) => o.id === oppId);
      setState((prev) => {
        const exists = prev.savedOpportunities.includes(oppId);
        return {
          ...prev,
          savedOpportunities: exists
            ? prev.savedOpportunities.filter((id) => id !== oppId)
            : [...prev.savedOpportunities, oppId],
        };
      });
      if (opp) {
        notifySync(`Synced "${opp.title}" deadline with your Roadmap`);
      }
    },
    [notifySync]
  );

  const updateResumeData = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      resumeData: { ...prev.resumeData, ...patch },
    }));
  }, []);

  const togglePrepChecklistItem = useCallback((jobId, dayIndex) => {
    setState((prev) => {
      const current = prev.prepChecklists?.[jobId] || [];
      const next = current.includes(dayIndex)
        ? current.filter((d) => d !== dayIndex)
        : [...current, dayIndex];
      return {
        ...prev,
        prepChecklists: {
          ...prev.prepChecklists,
          [jobId]: next,
        },
      };
    });
  }, []);

  const addCustomRoadmapMilestones = useCallback(
    (nodes) => {
      setState((prev) => {
        const existingTitles = new Set((prev.customRoadmapNodes || []).map((n) => n.title));
        const filtered = nodes.filter((n) => !existingTitles.has(n.title));
        return {
          ...prev,
          customRoadmapNodes: [...(prev.customRoadmapNodes || []), ...filtered],
        };
      });
      notifySync(`Injected ${nodes.length} actionable milestone(s) into Stage 4 Roadmap`);
    },
    [notifySync]
  );

  const appendAgentMessage = useCallback((message) => {
    setState((prev) => ({
      ...prev,
      agentMessages: [...(prev.agentMessages || []), message],
    }));
  }, []);

  const clearAgentMessages = useCallback(() => {
    setState((prev) => ({
      ...prev,
      agentMessages: [
        {
          id: `reset-${Date.now()}`,
          role: 'assistant',
          content: 'Conversation cleared. Ready to analyze or update your CareerOS Student Graph.',
          actions: [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
  }, []);

  const value = {
    // Core Student Graph
    demoMode: state.demoMode,
    targetRole,
    targetRoleId: state.targetRoleId,
    diagnosticCompleted: state.diagnosticCompleted,
    diagnosticAnswers: state.diagnosticAnswers,
    skills: state.skills,
    missingSkills,
    acquiredRoleSkills,
    roadmapNodes,
    projects: state.projects,
    savedOpportunities: state.savedOpportunities,
    resumeData: state.resumeData,
    prepChecklists: state.prepChecklists || {},
    readinessScore,
    atsScore,
    internshipsWithScores,
    opportunitiesWithMatch,
    agentMessages: state.agentMessages || [],

    // Navigation & OS Chrome
    activeModule,
    setActiveModule,
    isAgentOpen,
    setIsAgentOpen,
    systemToast,

    // Mutations
    switchDemoMode,
    setTargetRole,
    setDiagnosticAnswer,
    toggleSkill,
    acquireSkillsBatch,
    toggleRoadmapNode,
    shipProject,
    removeProject,
    toggleSaveOpportunity,
    updateResumeData,
    togglePrepChecklistItem,
    addCustomRoadmapMilestones,
    appendAgentMessage,
    clearAgentMessages,
    notifySync,
  };

  return <CareerOSContext.Provider value={value}>{children}</CareerOSContext.Provider>;
}

export function useCareerOS() {
  const ctx = useContext(CareerOSContext);
  if (!ctx) throw new Error('useCareerOS must be used inside CareerOSProvider');
  return ctx;
}
