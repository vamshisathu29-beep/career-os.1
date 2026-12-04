import React from 'react';
import {
  Compass,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Target,
  AlertTriangle,
  Cpu,
  Code2,
  Cloud,
  BrainCircuit,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { DIAGNOSTIC_QUESTIONS, ROLE_DEFINITIONS } from '../data/careerData';
import { scoreDiagnosticRoles } from '../utils/careerMetrics';

const ROLE_ICONS = {
  'fullstack-ai': Code2,
  'iot-embedded': Cpu,
  'cloud-devops': Cloud,
  'data-ml': BrainCircuit,
};

export default function DiscoverModule() {
  const {
    targetRoleId,
    targetRole,
    diagnosticAnswers,
    diagnosticCompleted,
    setDiagnosticAnswer,
    setTargetRole,
    skills,
    setActiveModule,
  } = useCareerOS();

  const answeredCount = Object.keys(diagnosticAnswers).length;
  const rankedRoles = scoreDiagnosticRoles(diagnosticAnswers);
  const topRecommendation = rankedRoles[0];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3.5 py-1 text-[11px] font-semibold text-indigo-200 mb-2">
            <Compass className="h-3.5 w-3.5 text-sky-400" />
            MODULE 01 • DISCOVER ("Where should I start?")
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Career Clarity Diagnostic & Role Explorer
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Answer 4 quick calibration prompts or lock in a role card to auto-configure your entire
            CareerOS workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('roadmap')}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full ios-btn-primary px-5 py-2.5 text-xs font-semibold text-white transition-all cursor-pointer"
        >
          <span>View {targetRole.shortTitle} Roadmap</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4-Question Interactive Diagnostic */}
      <section className="os-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-400" />
              4-Question Career Clarity Diagnostic
            </h2>
            <p className="text-xs text-slate-300/80 mt-0.5">
              Maps your instincts and problem-solving style directly to real industry engineering
              tracks.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-2 w-28 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] via-[#BF5AF2] to-[#30D158] transition-all duration-300"
                style={{ width: `${(answeredCount / 4) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono font-semibold text-slate-200">
              {answeredCount}/4 answered
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
          {DIAGNOSTIC_QUESTIONS.map((q) => {
            const selected = diagnosticAnswers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-[22px] bg-black/30 border border-white/10 p-4 space-y-2.5"
              >
                <div>
                  <h3 className="text-xs font-bold text-white">{q.prompt}</h3>
                  <p className="text-[11px] text-slate-400">{q.subtitle}</p>
                </div>
                <div className="space-y-1.5">
                  {q.options.map((opt) => {
                    const isChecked = selected === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        data-testid={`diag-${q.id}-${opt.value}`}
                        onClick={() => setDiagnosticAnswer(q.id, opt.value)}
                        className={`w-full flex items-center justify-between gap-2 rounded-[14px] px-3.5 py-2.5 text-left text-xs transition-all cursor-pointer border ${
                          isChecked
                            ? 'bg-indigo-500/20 border-sky-400/50 text-white font-medium shadow-sm'
                            : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-slate-200'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isChecked && (
                          <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Recommendation Strip */}
        <div
          className={`mt-4 rounded-[22px] border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
            answeredCount > 0
              ? 'bg-emerald-500/10 border-emerald-400/30'
              : 'bg-amber-500/10 border-amber-400/30'
          }`}
        >
          {answeredCount === 0 ? (
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-[#FF9F0A] shrink-0" />
              <div>
                <div className="text-xs font-bold text-amber-300">
                  Diagnostic Pending — Feeling Unsure?
                </div>
                <p className="text-xs text-slate-200">
                  Select options above to compute your personalized role affinity, or pick any
                  engineering track below.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#30D158]/20 text-[#30D158]">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white">
                      Recommended Match: {topRecommendation.role.title}
                    </span>
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                      {topRecommendation.score}% Affinity
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 mt-0.5">
                    {topRecommendation.role.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="lock-recommended-role"
                onClick={() =>
                  setTargetRole(topRecommendation.role.id, { fromDiagnostic: true })
                }
                className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#30D158] hover:bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 transition-colors cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="h-4 w-4" />
                {targetRoleId === topRecommendation.role.id && diagnosticCompleted
                  ? 'Active Target Confirmed'
                  : 'Lock In Target Role'}
              </button>
            </>
          )}
        </div>
      </section>

      {/* Role Explorer Cards */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            Role Explorer • Select Your OS Target Track
          </h2>
          <span className="text-xs text-slate-300">
            Active: <strong className="text-sky-300">{targetRole.title}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(ROLE_DEFINITIONS).map((role) => {
            const Icon = ROLE_ICONS[role.id] || Cpu;
            const isActive = role.id === targetRoleId;
            const matchedCount = role.requiredSkills.filter((s) => skills.includes(s)).length;
            const gapCount = role.requiredSkills.length - matchedCount;
            const diagScore = rankedRoles.find((r) => r.role.id === role.id)?.score || 0;

            return (
              <div
                key={role.id}
                data-testid={`role-card-${role.id}`}
                className={`rounded-[26px] p-5 transition-all flex flex-col justify-between ${
                  isActive
                    ? 'os-card-elevated'
                    : 'os-card hover:border-sky-400/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-[14px] border ${
                          isActive
                            ? 'bg-gradient-to-br from-[#0A84FF] to-[#5E5CE6] text-white border-white/25 shadow-lg shadow-indigo-500/30'
                            : 'bg-white/[0.06] text-sky-400 border-white/15'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {role.category}
                        </span>
                        <h3 className="text-base font-bold text-white">{role.title}</h3>
                      </div>
                    </div>

                    {isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Active Target
                      </span>
                    ) : (
                      diagScore > 0 && (
                        <span className="rounded-full bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-mono text-sky-300">
                          {diagScore}% fit
                        </span>
                      )
                    )}
                  </div>

                  <p className="mt-3 text-xs text-slate-200/90 leading-relaxed">{role.tagline}</p>

                  {/* Metrics strip */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-[16px] bg-black/30 border border-white/10 p-2.5 text-center">
                    <div>
                      <div className="text-[10px] text-slate-400">Skills Matched</div>
                      <div className="text-xs font-bold font-mono text-[#30D158]">
                        {matchedCount}/{role.requiredSkills.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Skill Gaps</div>
                      <div
                        className={`text-xs font-bold font-mono ${
                          gapCount === 0 ? 'text-[#30D158]' : 'text-[#FF9F0A]'
                        }`}
                      >
                        {gapCount} {gapCount === 1 ? 'gap' : 'gaps'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Intern Pay</div>
                      <div className="text-xs font-bold font-mono text-white">
                        {role.medianInternship}
                      </div>
                    </div>
                  </div>

                  {/* Skill Preview Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {role.requiredSkills.slice(0, 5).map((skill) => {
                      const hasSkill = skills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${
                            hasSkill
                              ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                              : 'bg-white/[0.04] text-slate-300 border-white/10'
                          }`}
                        >
                          {hasSkill ? '✓ ' : ''}
                          {skill}
                        </span>
                      );
                    })}
                    {role.requiredSkills.length > 5 && (
                      <span className="rounded-full px-2 py-0.5 text-[10px] text-slate-400">
                        +{role.requiredSkills.length - 5} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-sky-300">{role.demandBadge}</span>
                  <button
                    type="button"
                    data-testid={`select-role-${role.id}`}
                    onClick={() => setTargetRole(role.id, { fromDiagnostic: true })}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                        : 'ios-btn-primary text-white'
                    }`}
                  >
                    {isActive ? 'Target Configured ✓' : 'Set as Target Role'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
