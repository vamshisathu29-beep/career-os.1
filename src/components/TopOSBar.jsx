import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  ChevronDown,
  Cpu,
  Sparkles,
  UserCheck,
  Compass,
  Check,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { DEMO_PROFILES } from '../data/careerData';

export default function TopOSBar() {
  const {
    demoMode,
    switchDemoMode,
    readinessScore,
    targetRole,
    isAgentOpen,
    setIsAgentOpen,
    skills,
    projects,
  } = useCareerOS();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentProfile = DEMO_PROFILES[demoMode] || DEMO_PROFILES.explorer;

  // Apple Activity Ring SVG geometry
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (readinessScore / 100) * circumference;

  const scoreTier =
    readinessScore >= 75
      ? {
          gradStart: '#30D158',
          gradEnd: '#64D2FF',
          textClass: 'text-emerald-300',
          label: 'Internship Ready',
          bg: 'bg-emerald-500/10 border-emerald-400/30',
        }
      : readinessScore >= 45
      ? {
          gradStart: '#0A84FF',
          gradEnd: '#BF5AF2',
          textClass: 'text-sky-300',
          label: 'Building Momentum',
          bg: 'bg-sky-500/10 border-sky-400/30',
        }
      : {
          gradStart: '#FF9F0A',
          gradEnd: '#FF375F',
          textClass: 'text-amber-300',
          label: 'Early Explorer',
          bg: 'bg-amber-500/10 border-amber-400/30',
        };

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-white/10 bg-[#070A13]/75 backdrop-blur-2xl px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* Left: iOS Squircle App Logo & Active OS Target */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#0A84FF] via-[#5E5CE6] to-[#BF5AF2] shadow-lg shadow-indigo-500/30 border border-white/25">
            <Cpu className="h-5 w-5 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#30D158] ring-2 ring-[#070A13]" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">CareerOS</span>
              <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-500/15 border border-indigo-400/25 px-2 py-0.5 text-[10px] font-mono font-semibold text-indigo-300">
                iOS Curve
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-400 truncate">
              Target: <span className="text-sky-300 font-medium">{targetRole.title}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Center: iPhone Dynamic Island Demo Mode Switcher */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setDropdownOpen((v) => !v)}
          data-testid="demo-mode-switcher"
          className="ios-dynamic-island flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-left transition-all cursor-pointer"
        >
          <div
            className={`flex h-6 w-6 items-center justify-center rounded-full ${
              demoMode === 'builder'
                ? 'bg-[#30D158]/20 text-[#30D158]'
                : 'bg-[#FF9F0A]/20 text-[#FF9F0A]'
            }`}
          >
            {demoMode === 'builder' ? (
              <UserCheck className="h-3.5 w-3.5" />
            ) : (
              <Compass className="h-3.5 w-3.5" />
            )}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold">
              Demo Mode Switcher
            </div>
            <div className="text-xs font-semibold text-white">{currentProfile.label}</div>
          </div>
          <span className="sm:hidden text-xs font-semibold text-white">
            {currentProfile.shortLabel}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-300 ${
              dropdownOpen ? 'rotate-180 text-sky-400' : ''
            }`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-80 rounded-[26px] os-card-elevated p-2.5 shadow-2xl z-50 animate-slide-up">
            <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300 flex items-center justify-between">
              <span>Instant Student Graph Switch</span>
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            </div>
            <div className="mt-1 space-y-1.5">
              {Object.values(DEMO_PROFILES).map((profile) => {
                const isSelected = demoMode === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    data-testid={`demo-option-${profile.id}`}
                    onClick={() => {
                      switchDemoMode(profile.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-start justify-between gap-2 rounded-[18px] p-3 text-left transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-indigo-500/20 border-sky-400/40 shadow-inner'
                        : 'bg-white/[0.03] hover:bg-white/[0.08] border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{profile.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-300/80">
                        {profile.id === 'explorer'
                          ? '2 skills • 0 projects • Diagnostic open • Early clarity stage'
                          : '7/8 skills • 2 shipped projects • High internship selection fit'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                        profile.id === 'builder'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                          : 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                      }`}
                    >
                      {profile.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right: Apple Activity Ring Readiness Gauge + AI Agent Capsule */}
      <div className="flex items-center gap-2.5">
        <div
          data-testid="readiness-gauge"
          className={`flex items-center gap-2.5 rounded-full border pl-1.5 pr-3.5 py-1 backdrop-blur-xl transition-all duration-300 ${scoreTier.bg}`}
          title={`Skills: ${skills.length} | Shipped Projects: ${projects.length}`}
        >
          <div className="relative h-9 w-9 flex items-center justify-center shrink-0">
            <svg className="h-9 w-9 -rotate-90" viewBox="0 0 40 40">
              <defs>
                <linearGradient id="iosActivityRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={scoreTier.gradStart} />
                  <stop offset="100%" stopColor={scoreTier.gradEnd} />
                </linearGradient>
              </defs>
              <circle
                cx="20"
                cy="20"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="3.8"
              />
              <circle
                cx="20"
                cy="20"
                r={radius}
                fill="none"
                stroke="url(#iosActivityRing)"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <span
              data-testid="readiness-score-value"
              className="absolute text-[10px] font-bold font-mono text-white"
            >
              {readinessScore}%
            </span>
          </div>
          <div className="hidden lg:block leading-tight">
            <div className="text-[9px] uppercase tracking-wider text-slate-300/80 font-semibold">
              Career Readiness
            </div>
            <div className={`text-xs font-semibold ${scoreTier.textClass}`}>{scoreTier.label}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAgentOpen((v) => !v)}
          data-testid="toggle-agent-drawer"
          className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold border transition-all cursor-pointer ${
            isAgentOpen
              ? 'bg-gradient-to-r from-indigo-500/25 via-purple-500/20 to-sky-500/25 text-white border-sky-400/40 shadow-sm shadow-indigo-500/20'
              : 'bg-white/[0.06] text-slate-200 border-white/15 hover:border-sky-400/40'
          }`}
        >
          <Bot className="h-4 w-4 text-sky-400" />
          <span className="hidden md:inline">AI Career Agent</span>
          {isAgentOpen ? (
            <PanelRightClose className="h-3.5 w-3.5 opacity-75" />
          ) : (
            <PanelRightOpen className="h-3.5 w-3.5 opacity-75" />
          )}
        </button>
      </div>
    </header>
  );
}
