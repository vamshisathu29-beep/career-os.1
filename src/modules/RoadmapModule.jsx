import React from 'react';
import {
  GitBranch,
  CheckCircle2,
  Circle,
  CalendarClock,
  Sparkles,
  BookOpenCheck,
  Rocket,
  ArrowRight,
  Bot,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';

const STAGES = [
  {
    stage: 1,
    title: 'Stage 1: Foundations',
    subtitle: 'Core language fluency, tooling & first clean components',
    accent: 'border-blue-500/35 text-blue-300 bg-blue-500/10',
  },
  {
    stage: 2,
    title: 'Stage 2: Core Skills',
    subtitle: 'Production architecture, domain APIs & system primitives',
    accent: 'border-indigo-500/35 text-indigo-300 bg-indigo-500/10',
  },
  {
    stage: 3,
    title: 'Stage 3: Real-World Builds',
    subtitle: 'Proof-of-work projects, benchmarks & competitive hackathons',
    accent: 'border-amber-500/35 text-amber-300 bg-amber-500/10',
  },
  {
    stage: 4,
    title: 'Stage 4: Selection Ready',
    subtitle: 'ATS alignment, interview sprints & final offer execution',
    accent: 'border-emerald-500/35 text-emerald-300 bg-emerald-500/10',
  },
];

export default function RoadmapModule() {
  const {
    targetRole,
    roadmapNodes,
    toggleRoadmapNode,
    skills,
    readinessScore,
    setActiveModule,
  } = useCareerOS();

  const totalCompleted = roadmapNodes.filter((n) => n.completed).length;
  const totalPct = Math.round((totalCompleted / Math.max(1, roadmapNodes.length)) * 100);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3.5 py-1 text-[11px] font-semibold text-cyan-200 mb-2">
            <GitBranch className="h-3.5 w-3.5 text-cyan-400" />
            MODULE 02 • ROADMAP ("What's next?")
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            4-Stage Execution Timeline — {targetRole.title}
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Check off milestones directly or complete skills in Module 3 &amp; projects in Module 4
            to advance automatically.
          </p>
        </div>

        <div className="os-card rounded-[24px] px-5 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Timeline Progress
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {totalCompleted}/{roadmapNodes.length}{' '}
              <span className="text-xs text-[#30D158]">({totalPct}%)</span>
            </div>
          </div>
          <div className="h-9 w-px bg-white/15" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              OS Readiness
            </div>
            <div className="text-lg font-bold font-mono text-sky-400">{readinessScore}%</div>
          </div>
        </div>
      </div>

      {/* Stage Overview Progress Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STAGES.map((st) => {
          const nodes = roadmapNodes.filter((n) => n.stage === st.stage);
          const done = nodes.filter((n) => n.completed).length;
          const pct = nodes.length > 0 ? Math.round((done / nodes.length) * 100) : 0;
          return (
            <div key={st.stage} className="os-card rounded-[22px] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${st.accent}`}>
                  STAGE 0{st.stage}
                </span>
                <span className="text-xs font-mono font-bold text-white">
                  {done}/{nodes.length}
                </span>
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-100 truncate">
                {st.title.replace(/^Stage \d:\s*/, '')}
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] via-[#BF5AF2] to-[#30D158] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 4-Stage Visual Timeline */}
      <div className="space-y-5">
        {STAGES.map((st) => {
          const stageNodes = roadmapNodes.filter((n) => n.stage === st.stage);
          const doneCount = stageNodes.filter((n) => n.completed).length;
          const allDone = stageNodes.length > 0 && doneCount === stageNodes.length;

          return (
            <section
              key={st.stage}
              className="os-card rounded-[28px] p-5 sm:p-6 relative overflow-hidden"
            >
              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] font-mono text-xs font-bold border ${
                      allDone
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                        : st.accent
                    }`}
                  >
                    {allDone ? <CheckCircle2 className="h-4 w-4" /> : `0${st.stage}`}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">{st.title}</h2>
                    <p className="text-xs text-slate-400">{st.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`self-start sm:self-auto rounded-full px-3 py-1 text-[11px] font-mono font-semibold border ${
                    allDone
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                      : 'bg-white/[0.06] text-slate-200 border-white/15'
                  }`}
                >
                  {doneCount} of {stageNodes.length} completed
                </span>
              </div>

              {/* Timeline Nodes */}
              <div className="mt-4 space-y-3 pl-2 sm:pl-4 border-l-2 border-white/15 ml-4">
                {stageNodes.map((node) => {
                  return (
                    <div
                      key={node.id}
                      data-testid={`roadmap-node-${node.id}`}
                      className={`relative rounded-[20px] border p-4 transition-all ${
                        node.completed
                          ? 'bg-emerald-500/[0.09] border-emerald-400/30'
                          : 'bg-black/30 border-white/10 hover:border-sky-400/40'
                      }`}
                    >
                      {/* Connector dot */}
                      <span
                        className={`absolute -left-[25px] sm:-left-[33px] top-5 h-3 w-3 rounded-full ring-4 ring-[#0B0F1E] ${
                          node.completed
                            ? 'bg-[#30D158]'
                            : node.isOpportunity
                            ? 'bg-[#FF9F0A]'
                            : 'bg-[#0A84FF]'
                        }`}
                      />

                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <label className="flex items-start gap-3 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={node.completed}
                            onChange={() => toggleRoadmapNode(node.id)}
                            data-testid={`roadmap-checkbox-${node.id}`}
                            className="sr-only"
                          />
                          <span className="mt-0.5 shrink-0">
                            {node.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-[#30D158]" />
                            ) : (
                              <Circle className="h-5 w-5 text-slate-500 hover:text-sky-400 transition-colors" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm font-semibold ${
                                  node.completed ? 'text-emerald-200 line-through decoration-emerald-400/50' : 'text-white'
                                }`}
                              >
                                {node.title}
                              </span>

                              {node.isOpportunity && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                                  <CalendarClock className="h-3 w-3" />
                                  Opportunity Deadline: {node.deadline}
                                </span>
                              )}

                              {node.isAgentInjected && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 border border-purple-400/35 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                                  <Bot className="h-3 w-3" />
                                  AI Sprint Plan
                                </span>
                              )}
                            </div>

                            <p className="mt-1 text-xs text-slate-300/80">{node.description}</p>

                            {/* Related Skill Tags */}
                            {node.relatedSkills && node.relatedSkills.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {node.relatedSkills.map((skill) => {
                                  const has = skills.includes(skill);
                                  return (
                                    <span
                                      key={skill}
                                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${
                                        has
                                          ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                                          : 'bg-amber-500/12 text-amber-300 border-amber-400/30'
                                      }`}
                                    >
                                      {has ? '✓ ' : 'Gap: '}
                                      {skill}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </label>

                        {/* Action shortcut */}
                        {!node.completed && (
                          <div className="flex items-center gap-2 shrink-0 pl-8 md:pl-0">
                            {node.requiresProject ? (
                              <button
                                type="button"
                                onClick={() => setActiveModule('build')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/35 px-3 py-1.5 text-[11px] font-semibold text-purple-200 transition-colors cursor-pointer"
                              >
                                <Rocket className="h-3.5 w-3.5" />
                                Ship Build
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            ) : node.relatedSkills?.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => setActiveModule('learn')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] hover:bg-sky-500/20 border border-white/15 hover:border-sky-400/40 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:text-sky-200 transition-colors cursor-pointer"
                              >
                                <BookOpenCheck className="h-3.5 w-3.5" />
                                Learn Skill
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setActiveModule('internships')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition-colors cursor-pointer"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                Prep Checklist
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
