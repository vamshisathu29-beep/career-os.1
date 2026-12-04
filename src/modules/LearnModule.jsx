import React, { useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { SKILL_CATALOG } from '../data/careerData';

export default function LearnModule() {
  const {
    targetRole,
    skills,
    missingSkills,
    acquiredRoleSkills,
    toggleSkill,
    internshipsWithScores,
    setActiveModule,
  } = useCareerOS();

  const [filter, setFilter] = useState('all'); // 'all' | 'gaps' | 'acquired'

  const requiredSkills = targetRole.requiredSkills;
  const coveragePct = Math.round(
    (acquiredRoleSkills.length / Math.max(1, requiredSkills.length)) * 100
  );

  const displayedSkills = requiredSkills.filter((skill) => {
    const acquired = skills.includes(skill);
    if (filter === 'gaps') return !acquired;
    if (filter === 'acquired') return acquired;
    return true;
  });

  const topJob = internshipsWithScores[0];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-3.5 py-1 text-[11px] font-semibold text-amber-200 mb-2">
            <BookOpenCheck className="h-3.5 w-3.5 text-[#FF9F0A]" />
            MODULE 03 • LEARN &amp; UPSKILL ("What should I learn?")
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Skill Gap Matrix &amp; Micro-Learning Sprints
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Mark a skill acquired to auto-check linked Roadmap milestones, update your ATS Resume,
            and boost Internship Selection Probability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('internships')}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 hover:border-sky-400/40 px-4 py-2.5 text-xs font-semibold text-slate-100 transition-all cursor-pointer"
        >
          <span>
            {topJob.company}: <strong className="text-[#30D158]">{topJob.probability}%</strong>
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
        </button>
      </div>

      {/* Skill Gap Matrix Summary */}
      <section className="os-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-400" />
              Role Skill Gap Matrix — {targetRole.title}
            </h2>
            <p className="text-xs text-slate-300/80 mt-0.5">
              Comparing your current Student Graph against industry requirements for{' '}
              {targetRole.shortTitle}.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1.5 text-xs font-mono font-bold text-emerald-300">
              {acquiredRoleSkills.length} Acquired
            </span>
            <span
              className={`rounded-full border px-3.5 py-1.5 text-xs font-mono font-bold ${
                missingSkills.length === 0
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/35 text-amber-300'
              }`}
            >
              {missingSkills.length} {missingSkills.length === 1 ? 'Gap' : 'Gaps'} Remaining
            </span>
          </div>
        </div>

        {/* Coverage Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-200 font-medium">Role Skill Coverage</span>
            <span className="font-mono font-bold text-white">{coveragePct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF9F0A] via-[#BF5AF2] to-[#30D158] transition-all duration-500"
              style={{ width: `${coveragePct}%` }}
            />
          </div>
        </div>

        {/* Matrix Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {requiredSkills.map((skill) => {
            const acquired = skills.includes(skill);
            return (
              <div
                key={skill}
                className={`rounded-[16px] border px-3 py-2.5 flex items-center justify-between gap-2 text-xs ${
                  acquired
                    ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-200'
                    : 'bg-amber-500/12 border-amber-400/30 text-amber-200'
                }`}
              >
                <span className="font-medium truncate">{skill}</span>
                {acquired ? (
                  <CheckCircle2 className="h-4 w-4 text-[#30D158] shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-[#FF9F0A] shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full bg-black/35 border border-white/15 p-1">
          {[
            { id: 'all', label: `All (${requiredSkills.length})` },
            { id: 'gaps', label: `Skill Gaps (${missingSkills.length})` },
            { id: 'acquired', label: `Acquired (${acquiredRoleSkills.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'ios-btn-primary text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {missingSkills.length > 0 && (
          <div className="text-xs text-amber-300 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              Next highest-impact gap: <strong>{missingSkills[0]}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Micro-Learning Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedSkills.map((skill) => {
          const meta = SKILL_CATALOG[skill] || {
            category: 'Core Track',
            hours: '4h sprint',
            difficulty: 'Core',
            impactBoost: '+9%',
            resourceTitle: `${skill} Applied Lab`,
            provider: 'CareerOS Track',
            summary: `Hands-on engineering exercises and evaluation checkpoints for ${skill}.`,
          };
          const acquired = skills.includes(skill);
          const linkedNode = targetRole.roadmapTemplate.find((n) =>
            n.relatedSkills.includes(skill)
          );
          const slug = skill.toLowerCase().replace(/[^a-z0-9]+/g, '-');

          return (
            <div
              key={skill}
              data-testid={`skill-card-${slug}`}
              className={`rounded-[26px] p-5 flex flex-col justify-between transition-all ${
                acquired
                  ? 'os-card border-emerald-400/35 bg-emerald-500/[0.06]'
                  : 'os-card hover:border-sky-400/45'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                      {meta.category} • {meta.difficulty}
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5">{skill}</h3>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold ${
                      acquired
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                        : 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                    }`}
                  >
                    {acquired ? 'ACQUIRED' : 'GAP'}
                  </span>
                </div>

                <div className="mt-3 rounded-[18px] bg-black/30 border border-white/10 p-3.5">
                  <div className="text-xs font-semibold text-white">{meta.resourceTitle}</div>
                  <p className="mt-1 text-[11px] text-slate-300/80 leading-relaxed">{meta.summary}</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {meta.hours}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#30D158] font-medium">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {meta.impactBoost} intern fit boost
                  </span>
                </div>

                {linkedNode && (
                  <div className="mt-2 text-[11px] text-slate-400 truncate">
                    Roadmap link: <span className="text-slate-200">{linkedNode.title}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-mono">{meta.provider}</span>
                <button
                  type="button"
                  data-testid={`toggle-skill-${slug}`}
                  onClick={() => toggleSkill(skill)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    acquired
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                      : 'ios-btn-primary text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {acquired ? 'Skill Acquired ✓' : 'Mark Skill Acquired'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
