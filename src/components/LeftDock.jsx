import React from 'react';
import {
  Compass,
  GitBranch,
  BookOpenCheck,
  Rocket,
  Trophy,
  FileBadge2,
  Briefcase,
  Layers,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';

export default function LeftDock() {
  const {
    activeModule,
    setActiveModule,
    diagnosticCompleted,
    roadmapNodes,
    missingSkills,
    projects,
    savedOpportunities,
    atsScore,
    internshipsWithScores,
    targetRole,
  } = useCareerOS();

  const completedRoadmap = roadmapNodes.filter((n) => n.completed).length;
  const topJobProb = internshipsWithScores[0]?.probability || 0;

  const navItems = [
    {
      id: 'discover',
      label: 'Discover',
      question: 'Where should I start?',
      icon: Compass,
      iconGradient: 'from-[#0A84FF] to-[#5E5CE6]',
      badge: diagnosticCompleted ? 'Synced' : 'Start',
      badgeStyle: diagnosticCompleted
        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
        : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    },
    {
      id: 'roadmap',
      label: 'Roadmap',
      question: "What's next?",
      icon: GitBranch,
      iconGradient: 'from-[#32ADE6] to-[#0A84FF]',
      badge: `${completedRoadmap}/${roadmapNodes.length}`,
      badgeStyle:
        completedRoadmap === roadmapNodes.length
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
          : 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    },
    {
      id: 'learn',
      label: 'Learn & Upskill',
      question: 'What should I learn?',
      icon: BookOpenCheck,
      iconGradient: 'from-[#FF9F0A] to-[#FF375F]',
      badge:
        missingSkills.length === 0
          ? '0 gaps'
          : `${missingSkills.length} ${missingSkills.length === 1 ? 'gap' : 'gaps'}`,
      badgeStyle:
        missingSkills.length === 0
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
          : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    },
    {
      id: 'build',
      label: 'Build & Showcase',
      question: 'What can I create?',
      icon: Rocket,
      iconGradient: 'from-[#BF5AF2] to-[#5E5CE6]',
      badge: `${projects.length} shipped`,
      badgeStyle:
        projects.length >= 2
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
          : 'bg-white/[0.08] text-slate-200 border-white/15',
    },
    {
      id: 'opportunities',
      label: 'Opportunities',
      question: 'Where can I participate?',
      icon: Trophy,
      iconGradient: 'from-[#FF375F] to-[#BF5AF2]',
      badge: savedOpportunities.length > 0 ? `${savedOpportunities.length} pinned` : 'Explore',
      badgeStyle:
        savedOpportunities.length > 0
          ? 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30'
          : 'bg-white/[0.08] text-slate-200 border-white/15',
    },
    {
      id: 'identity',
      label: 'Professional Identity',
      question: 'How do I present myself?',
      icon: FileBadge2,
      iconGradient: 'from-[#30D158] to-[#32ADE6]',
      badge: `${atsScore}% ATS`,
      badgeStyle:
        atsScore >= 75
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
          : 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    },
    {
      id: 'internships',
      label: 'Internships & Jobs',
      question: 'How do I get selected?',
      icon: Briefcase,
      iconGradient: 'from-[#5E5CE6] to-[#32ADE6]',
      badge: `${topJobProb}% fit`,
      badgeStyle:
        topJobProb >= 75
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
          : topJobProb >= 45
          ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
          : 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    },
  ];

  return (
    <aside className="no-print w-full md:w-64 lg:w-72 xl:w-[19.5rem] shrink-0 os-card rounded-[28px] flex flex-col md:sticky md:top-20 md:h-[calc(100vh-6rem)] md:overflow-y-auto">
      {/* iOS Dock Header */}
      <div className="hidden md:flex items-center justify-between px-4 py-3.5 border-b border-white/10">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
          <Layers className="h-3.5 w-3.5 text-sky-400" />
          <span>OS Dock (1–7)</span>
        </div>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2 py-0.5 text-[10px] font-mono text-emerald-300 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#30D158] animate-pulse" />
          LIVE
        </span>
      </div>

      {/* Navigation Items with iPhone Squircle App Icons */}
      <nav
        aria-label="CareerOS Modules"
        className="flex md:flex-col gap-1.5 p-2.5 overflow-x-auto md:overflow-x-visible md:flex-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-${item.id}`}
              onClick={() => setActiveModule(item.id)}
              className={`group shrink-0 md:shrink md:w-full flex items-center justify-between gap-2 rounded-[18px] px-2.5 py-2.5 text-left transition-all cursor-pointer border ${
                isActive
                  ? 'bg-white/[0.11] border-white/25 shadow-lg shadow-black/25'
                  : 'bg-transparent border-transparent hover:bg-white/[0.05] hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] bg-gradient-to-br ${item.iconGradient} text-white shadow-md transition-transform duration-200 ${
                    isActive ? 'scale-105 ring-2 ring-white/30' : 'opacity-90 group-hover:opacity-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span
                    className={`block text-xs font-semibold whitespace-nowrap ${
                      isActive ? 'text-white' : 'text-slate-100'
                    }`}
                  >
                    {item.label}
                  </span>
                  <div className="hidden md:block text-[10px] text-slate-400 truncate">
                    {item.question}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold ${item.badgeStyle}`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Student Graph Health Widget */}
      <div className="hidden md:block p-3.5 m-2.5 rounded-[20px] bg-black/30 border border-white/10">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Active Track</span>
          <span className="text-sky-300 font-semibold">{targetRole.shortTitle}</span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] via-[#BF5AF2] to-[#30D158] transition-all duration-500"
            style={{
              width: `${Math.round(
                ((targetRole.requiredSkills.length - missingSkills.length) /
                  targetRole.requiredSkills.length) *
                  100
              )}%`,
            }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>
            {targetRole.requiredSkills.length - missingSkills.length}/
            {targetRole.requiredSkills.length} role skills
          </span>
          <span>{projects.length} builds</span>
        </div>
      </div>
    </aside>
  );
}
