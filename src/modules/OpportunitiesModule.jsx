import React, { useState } from 'react';
import {
  Trophy,
  CalendarClock,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';

const TYPES = ['All', 'Hackathon', 'Open Source', 'Challenge', 'Fellowship'];

export default function OpportunitiesModule() {
  const {
    opportunitiesWithMatch,
    toggleSaveOpportunity,
    skills,
    savedOpportunities,
    setActiveModule,
  } = useCareerOS();

  const [typeFilter, setTypeFilter] = useState('All');

  const filtered = opportunitiesWithMatch.filter((opp) =>
    typeFilter === 'All' ? true : opp.type === typeFilter
  );

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 border border-rose-400/30 px-3.5 py-1 text-[11px] font-semibold text-rose-200 mb-2">
            <Trophy className="h-3.5 w-3.5 text-rose-400" />
            MODULE 05 • OPPORTUNITIES ("Where can I participate?")
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Ranked Hackathons, Open Source &amp; Fellowships
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Ranked live by your Profile Match %—add any opportunity to inject its deadline directly
            into your Roadmap.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('roadmap')}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 hover:border-sky-400/40 px-4 py-2.5 text-xs font-semibold text-slate-100 transition-all cursor-pointer"
        >
          <span>Pinned to Roadmap: {savedOpportunities.length}</span>
          <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
        </button>
      </div>

      {/* Type Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-full bg-black/35 border border-white/15 p-1 gap-1">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                typeFilter === t
                  ? 'ios-btn-primary text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-300 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-sky-400" />
          Sorted by real-time Profile Match %
        </span>
      </div>

      {/* Feed Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((opp) => {
          const matchTier =
            opp.matchPct >= 75
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
              : opp.matchPct >= 50
              ? 'bg-sky-500/15 text-sky-300 border-sky-400/35'
              : 'bg-amber-500/15 text-amber-300 border-amber-400/35';

          return (
            <div
              key={opp.id}
              data-testid={`opp-card-${opp.id}`}
              className={`rounded-[26px] p-5 flex flex-col justify-between transition-all ${
                opp.isSaved ? 'os-card-elevated' : 'os-card hover:border-sky-400/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/[0.08] border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                        {opp.type}
                      </span>
                      <span className="text-[11px] text-slate-400">{opp.organizer}</span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-2">{opp.title}</h3>
                  </div>

                  {/* Live Profile Match % Badge */}
                  <div
                    data-testid={`opp-match-${opp.id}`}
                    className={`shrink-0 rounded-[16px] border px-3 py-1.5 text-center ${matchTier}`}
                  >
                    <div className="text-sm font-extrabold font-mono leading-none">
                      {opp.matchPct}%
                    </div>
                    <div className="text-[9px] uppercase tracking-wider font-semibold mt-0.5">
                      Profile Match
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs text-slate-200/90 leading-relaxed">{opp.summary}</p>

                {/* Details Strip */}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                    <CalendarClock className="h-3.5 w-3.5" />
                    Deadline: {opp.deadline} ({opp.daysLeft}d)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#30D158] font-medium">
                    <Award className="h-3.5 w-3.5" />
                    {opp.prize}
                  </span>
                </div>

                {/* Skill Alignment Chips */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {opp.requiredSkills.map((skill) => {
                    const has = skills.includes(skill);
                    return (
                      <span
                        key={skill}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${
                          has
                            ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                            : 'bg-white/[0.04] text-slate-300 border-white/10'
                        }`}
                      >
                        {has ? '✓ ' : ''}
                        {skill}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-mono">{opp.format}</span>
                <button
                  type="button"
                  data-testid={`add-opp-roadmap-${opp.id}`}
                  onClick={() => toggleSaveOpportunity(opp.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    opp.isSaved
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                      : 'ios-btn-primary text-white'
                  }`}
                >
                  {opp.isSaved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      In Roadmap ✓
                    </>
                  ) : (
                    <>
                      <PlusCircle className="h-3.5 w-3.5" />
                      Add to Roadmap
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
