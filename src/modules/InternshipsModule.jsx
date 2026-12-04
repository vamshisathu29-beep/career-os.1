import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Briefcase,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  DollarSign,
  Sparkles,
  X,
  BookOpenCheck,
  Rocket,
  CalendarCheck2,
  Circle,
  ArrowUpRight,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { ROLE_DEFINITIONS } from '../data/careerData';
import { buildSevenDayPrepPlan } from '../utils/careerMetrics';

export default function InternshipsModule() {
  const {
    internshipsWithScores,
    targetRole,
    targetRoleId,
    projects,
    prepChecklists,
    togglePrepChecklistItem,
    setActiveModule,
  } = useCareerOS();

  const [trackFilter, setTrackFilter] = useState('all'); // 'all' | 'target'
  const [selectedJobId, setSelectedJobId] = useState(null);

  const visibleJobs = internshipsWithScores.filter((j) =>
    trackFilter === 'target' ? j.roleTrack === targetRoleId : true
  );

  const selectedJob = internshipsWithScores.find((j) => j.id === selectedJobId) || null;
  const prepPlan = selectedJob
    ? buildSevenDayPrepPlan(selectedJob, selectedJob.missingRequired, projects)
    : [];
  const checkedDays = selectedJob ? prepChecklists[selectedJob.id] || [] : [];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3.5 py-1 text-[11px] font-semibold text-indigo-200 mb-2">
            <Briefcase className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            <span>MODULE 07 • INTERNSHIPS &amp; JOBS ("How do I get selected?")</span>
          </div>
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Live Selection Probability &amp; Hiring Blueprints
              </h1>
              <p className="mt-1 text-sm text-slate-300/80">
                Every Selection Probability % recalculates directly from your acquired skills and
                shipped projects. Click any role for an actionable 7-day blueprint.
              </p>
            </div>

            <div className="inline-flex shrink-0 rounded-full bg-black/35 border border-white/15 p-1 self-start xl:self-auto">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  trackFilter === 'all' ? 'ios-btn-primary text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                All Tracks ({internshipsWithScores.length})
              </button>
              <button
                type="button"
                onClick={() => setTrackFilter('target')}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  trackFilter === 'target'
                    ? 'ios-btn-primary text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {targetRole.shortTitle} Only
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleJobs.map((job) => {
          const probTier =
            job.probability >= 75
              ? {
                  badge: 'Strong Fit',
                  cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
                  bar: 'from-[#30D158] to-[#64D2FF]',
                }
              : job.probability >= 45
              ? {
                  badge: 'Closing Gap',
                  cls: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
                  bar: 'from-[#0A84FF] to-[#BF5AF2]',
                }
              : {
                  badge: 'Stretch',
                  cls: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
                  bar: 'from-[#FF9F0A] to-[#FF375F]',
                };

          return (
            <div
              key={job.id}
              data-testid={`job-card-${job.id}`}
              onClick={() => setSelectedJobId(job.id)}
              className={`rounded-[26px] p-5 flex flex-col justify-between transition-all cursor-pointer ${
                job.isTargetTrack
                  ? 'os-card-elevated hover:border-sky-400/60'
                  : 'os-card hover:border-sky-400/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                        {job.company}
                      </span>
                      {job.isTargetTrack && (
                        <span className="rounded-full bg-indigo-500/20 border border-indigo-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                          Target Track
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 font-mono">
                        {ROLE_DEFINITIONS[job.roleTrack]?.shortTitle}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-1">{job.role}</h3>
                  </div>

                  {/* Selection Probability % Pill */}
                  <div
                    data-testid={`job-prob-${job.id}`}
                    className={`shrink-0 rounded-[16px] border px-3 py-1.5 text-center ${probTier.cls}`}
                  >
                    <div className="text-base font-extrabold font-mono leading-none">
                      {job.probability}%
                    </div>
                    <div className="text-[9px] uppercase tracking-wider font-semibold mt-0.5">
                      Selection Prob.
                    </div>
                  </div>
                </div>

                {/* Probability Meter */}
                <div className="mt-3">
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${probTier.bar} transition-all duration-500`}
                      style={{ width: `${job.probability}%` }}
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-200/90 leading-relaxed">{job.highlights}</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#30D158] font-medium">
                    <DollarSign className="h-3.5 w-3.5" />
                    {job.compensation}
                  </span>
                </div>

                {/* Skills preview */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.matchedRequired.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-emerald-500/12 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300"
                    >
                      ✓ {skill}
                    </span>
                  ))}
                  {job.missingRequired.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-amber-500/12 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-medium text-amber-300"
                    >
                      Missing: {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-mono">
                  Skills: {job.skillsMatchPct}% • Builds: {job.projectMatchPct}%
                </span>
                <button
                  type="button"
                  data-testid={`open-blueprint-${job.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedJobId(job.id);
                  }}
                  className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full ios-btn-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  <span>Selection Blueprint</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selection Blueprint Modal (portaled to body so always centered in viewport) */}
      {selectedJob &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
            data-testid="selection-blueprint-modal"
          >
            <div className="w-full max-w-2xl rounded-[30px] os-card-elevated p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Selection Blueprint • {selectedJob.company}
                  </div>
                  <h2 className="text-lg font-bold text-white mt-0.5">{selectedJob.role}</h2>
                  <p className="text-xs text-slate-300/80">
                    {selectedJob.location} • {selectedJob.compensation}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-[16px] bg-indigo-500/20 border border-sky-400/35 px-3.5 py-1.5 text-center">
                    <div className="text-lg font-extrabold font-mono text-white leading-none">
                      {selectedJob.probability}%
                    </div>
                    <div className="text-[9px] uppercase text-sky-300 font-semibold mt-0.5">
                      Selection Prob.
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="close-blueprint-modal"
                    onClick={() => setSelectedJobId(null)}
                    className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Proof Breakdown */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-[18px] bg-black/30 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-semibold">Required Skills Alignment</span>
                    <span className="font-mono font-bold text-[#30D158]">
                      {selectedJob.skillsMatchPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#30D158]"
                      style={{ width: `${selectedJob.skillsMatchPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-[18px] bg-black/30 border border-white/10 p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-semibold">
                      Shipped Projects Proof-of-Work ({projects.length}/{selectedJob.minProjects})
                    </span>
                    <span className="font-mono font-bold text-sky-400">
                      {selectedJob.projectMatchPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] to-[#BF5AF2]"
                      style={{ width: `${selectedJob.projectMatchPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Matched vs Missing Requirements */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-[18px] bg-emerald-500/[0.08] border border-emerald-400/30 p-3.5">
                  <h3 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Matched Skills ({selectedJob.matchedRequired.length})
                  </h3>
                  {selectedJob.matchedRequired.length === 0 ? (
                    <p className="text-[11px] text-slate-300">No required skills acquired yet.</p>
                  ) : (
                    <ul className="space-y-1">
                      {selectedJob.matchedRequired.map((s) => (
                        <li key={s} className="text-xs text-emerald-200 flex items-center gap-1.5">
                          <CheckCircle2 className="h-3 w-3 text-[#30D158] shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-[18px] bg-amber-500/[0.08] border border-amber-400/30 p-3.5">
                  <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="h-4 w-4" />
                    Exact Missing Requirements ({selectedJob.missingRequired.length})
                  </h3>
                  {selectedJob.missingRequired.length === 0 && projects.length >= selectedJob.minProjects ? (
                    <p className="text-[11px] text-emerald-300">
                      All core skills &amp; project benchmarks satisfied! Focus on the 7-day sprint
                      below.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedJob.missingRequired.map((s) => (
                        <div key={s} className="text-xs text-amber-200 flex items-center gap-1.5">
                          <AlertTriangle className="h-3 w-3 text-[#FF9F0A] shrink-0" />
                          {s}
                        </div>
                      ))}
                      {projects.length < selectedJob.minProjects && (
                        <div className="text-xs text-amber-200 flex items-center gap-1.5">
                          <Rocket className="h-3 w-3 text-[#FF9F0A] shrink-0" />
                          Ship {selectedJob.minProjects - projects.length} more proof-of-work
                          project(s)
                        </div>
                      )}
                      <div className="pt-1 flex flex-wrap gap-2">
                        {selectedJob.missingRequired.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedJobId(null);
                              setActiveModule('learn');
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1 text-[10px] font-bold text-amber-200 cursor-pointer"
                          >
                            <BookOpenCheck className="h-3 w-3" />
                            Close Gaps in Module 3
                          </button>
                        )}
                        {projects.length < selectedJob.minProjects && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedJobId(null);
                              setActiveModule('build');
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-indigo-500/25 hover:bg-indigo-500/35 px-3 py-1 text-[10px] font-bold text-sky-200 cursor-pointer"
                          >
                            <Rocket className="h-3 w-3" />
                            Ship Build in Module 4
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 7-Day Actionable Prep Checklist */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                    <CalendarCheck2 className="h-4 w-4 text-sky-400" />
                    7-Day Actionable Selection Checklist
                  </h3>
                  <span className="text-xs font-mono text-[#30D158]">
                    {checkedDays.length}/7 days complete
                  </span>
                </div>

                <div className="space-y-2">
                  {prepPlan.map((step) => {
                    const done = checkedDays.includes(step.day);
                    return (
                      <label
                        key={step.day}
                        className={`flex items-start gap-3 rounded-[16px] border p-3 cursor-pointer transition-all ${
                          done
                            ? 'bg-emerald-500/12 border-emerald-400/35'
                            : 'bg-black/30 border-white/10 hover:border-sky-400/40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => togglePrepChecklistItem(selectedJob.id, step.day)}
                          className="sr-only"
                        />
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-[#30D158]" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-500" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-semibold ${
                              done ? 'text-emerald-200 line-through' : 'text-white'
                            }`}
                          >
                            Day {step.day}: {step.title}
                          </div>
                          <p className="text-[11px] text-slate-300/80 mt-0.5">{step.detail}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
