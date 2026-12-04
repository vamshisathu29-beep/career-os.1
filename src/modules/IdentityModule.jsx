import React, { useState } from 'react';
import {
  FileBadge2,
  Printer,
  FileText,
  Globe,
  Edit3,
  Check,
  ExternalLink,
  Github,
  Mail,
  MapPin,
  Sparkles,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { OPPORTUNITIES_FEED } from '../data/careerData';

function ResumeSheet({
  resumeData,
  targetRole,
  skills,
  projects,
  savedOpportunities,
  forPrintOnly = false,
}) {
  const pinnedOpps = savedOpportunities
    .map((id) => OPPORTUNITIES_FEED.find((o) => o.id === id))
    .filter(Boolean);

  return (
    <div
      data-testid={forPrintOnly ? undefined : 'ats-resume-sheet'}
      className={
        forPrintOnly
          ? 'hidden print:block print-only-container bg-white text-slate-900 p-0'
          : 'print-only-container rounded-[28px] bg-white text-slate-900 shadow-2xl border border-white/30 p-6 sm:p-10 max-w-4xl mx-auto'
      }
    >
      {/* ATS Header */}
      <div className="border-b-2 border-slate-900 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 uppercase">
              {resumeData.name}
            </h2>
            <p className="text-sm font-semibold text-blue-700 mt-0.5">{resumeData.headline}</p>
          </div>
          <div className="text-xs text-slate-600 sm:text-right space-y-0.5 font-medium">
            <div>
              {resumeData.location} • {resumeData.email}
            </div>
            <div>
              {resumeData.github} • {resumeData.linkedin}
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1">
          Career Summary
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{resumeData.summary}</p>
      </div>

      {/* Education */}
      <div className="mt-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1">
          Education
        </h3>
        <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <div>
            <span className="font-bold text-slate-900">{resumeData.university}</span> —{' '}
            <span className="text-slate-700">
              B.S. Computer Science ({targetRole.shortTitle} Focus)
            </span>
          </div>
          <div className="font-semibold text-slate-700">
            {resumeData.graduationYear} • GPA: {resumeData.gpa}
          </div>
        </div>
      </div>

      {/* Technical Skills (Live Synced) */}
      <div className="mt-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1">
          Verified Technical Skills ({skills.length})
        </h3>
        <div className="mt-2 text-xs text-slate-800 leading-relaxed">
          <span className="font-bold">Core &amp; {targetRole.shortTitle} Stack: </span>
          {skills.length > 0 ? (
            <span>{skills.join(' • ')}</span>
          ) : (
            <span className="italic text-slate-500">
              Acquire skills in Module 3 to populate technical competencies.
            </span>
          )}
        </div>
      </div>

      {/* Shipped Engineering Projects (Live Synced) */}
      <div className="mt-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1">
          Shipped Engineering Projects ({projects.length})
        </h3>
        {projects.length === 0 ? (
          <p className="mt-2 text-xs italic text-slate-500">
            No shipped builds logged yet — ship a project in Module 4 (Build &amp; Showcase) to
            auto-populate proof-of-work bullets here.
          </p>
        ) : (
          <div className="mt-2.5 space-y-3">
            {projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900">
                    {proj.title}{' '}
                    <span className="font-normal text-slate-600">
                      | {(proj.techStack || []).join(', ')}
                    </span>
                  </div>
                  <div className="text-[11px] font-medium text-slate-600">{proj.shippedAt}</div>
                </div>
                <ul className="mt-1 list-disc list-inside text-xs text-slate-700 space-y-0.5">
                  <li>{proj.description}</li>
                  {proj.impactMetric && (
                    <li className="font-medium text-slate-800">Impact: {proj.impactMetric}</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Programs & Hackathons */}
      {pinnedOpps.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1">
            Competitions, Hackathons &amp; Open Source
          </h3>
          <ul className="mt-2 list-disc list-inside text-xs text-slate-700 space-y-1">
            {pinnedOpps.map((opp) => (
              <li key={opp.id}>
                <span className="font-semibold text-slate-900">{opp.title}</span> ({opp.organizer}
                ) — Target Deadline: {opp.deadline}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function IdentityModule() {
  const {
    targetRole,
    skills,
    projects,
    resumeData,
    updateResumeData,
    atsScore,
    readinessScore,
    savedOpportunities,
  } = useCareerOS();

  const [viewMode, setViewMode] = useState('resume'); // 'resume' | 'portfolio'
  const [editingProfile, setEditingProfile] = useState(false);

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header & Actions */}
      <div className="no-print space-y-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3.5 py-1 text-[11px] font-semibold text-emerald-200 mb-2">
            <FileBadge2 className="h-3.5 w-3.5 shrink-0 text-[#30D158]" />
            <span>MODULE 06 • PROFESSIONAL IDENTITY ("How do I present myself?")</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Auto-Syncing Portfolio &amp; ATS Resume Builder
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Compiles your active Target Role, acquired skills, and shipped projects in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* View Mode Toggle */}
          <div className="inline-flex rounded-full bg-black/35 border border-white/15 p-1">
            <button
              type="button"
              data-testid="toggle-resume-view"
              onClick={() => setViewMode('resume')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'resume'
                  ? 'ios-btn-primary text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Recruiter Resume View
            </button>
            <button
              type="button"
              data-testid="toggle-portfolio-view"
              onClick={() => setViewMode('portfolio')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'portfolio'
                  ? 'ios-btn-primary text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Public Developer Portfolio View
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* ATS Score Badge */}
            <div className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-2 text-xs font-mono font-bold text-emerald-300">
              ATS Match: {atsScore}%
            </div>

            {/* Edit Details Toggle */}
            <button
              type="button"
              onClick={() => setEditingProfile((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-100 cursor-pointer"
            >
              {editingProfile ? <Check className="h-3.5 w-3.5 text-[#30D158]" /> : <Edit3 className="h-3.5 w-3.5" />}
              {editingProfile ? 'Done Editing' : 'Edit Profile'}
            </button>

            {/* Export / Print PDF */}
            <button
              type="button"
              data-testid="export-pdf-btn"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#30D158] hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Export / Print PDF
            </button>
          </div>
        </div>
      </div>

      {/* Inline Profile Editor */}
      {editingProfile && (
        <div className="no-print os-card rounded-[24px] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-slide-up">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              value={resumeData.name}
              onChange={(e) => updateResumeData({ name: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Headline</label>
            <input
              type="text"
              value={resumeData.headline}
              onChange={(e) => updateResumeData({ headline: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">University</label>
            <input
              type="text"
              value={resumeData.university}
              onChange={(e) => updateResumeData({ university: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email</label>
            <input
              type="text"
              value={resumeData.email}
              onChange={(e) => updateResumeData({ email: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">GitHub</label>
            <input
              type="text"
              value={resumeData.github}
              onChange={(e) => updateResumeData({ github: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Graduation &amp; GPA
            </label>
            <input
              type="text"
              value={resumeData.graduationYear}
              onChange={(e) => updateResumeData({ graduationYear: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Professional Summary
            </label>
            <textarea
              rows={2}
              value={resumeData.summary}
              onChange={(e) => updateResumeData({ summary: e.target.value })}
              className="w-full rounded-[12px] bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
        </div>
      )}

      {/* VIEW 1: Recruiter Resume View */}
      {viewMode === 'resume' ? (
        <ResumeSheet
          resumeData={resumeData}
          targetRole={targetRole}
          skills={skills}
          projects={projects}
          savedOpportunities={savedOpportunities}
        />
      ) : (
        /* VIEW 2: Public Developer Portfolio View */
        <>
          <div
            data-testid="developer-portfolio-view"
            className="no-print space-y-5 max-w-5xl mx-auto"
          >
            {/* Hero Banner */}
            <div className="os-card-elevated rounded-[28px] p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1 text-[11px] font-semibold text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Verified CareerOS Public Portfolio • {readinessScore}% Readiness
                  </div>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                    {resumeData.name}
                  </h2>
                  <p className="text-sm font-semibold text-sky-300 mt-1">
                    {resumeData.headline}
                  </p>
                  <p className="mt-2.5 text-sm text-slate-200 max-w-2xl leading-relaxed">
                    {resumeData.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-sky-400" />
                      {resumeData.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-sky-400" />
                      {resumeData.email}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-white font-mono">
                      <Github className="h-3.5 w-3.5" />
                      {resumeData.github}
                    </span>
                  </div>
                </div>

                <div className="os-card rounded-[24px] p-4 shrink-0 text-center min-w-[165px]">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Verified Target
                  </div>
                  <div className="text-sm font-bold text-white mt-1">{targetRole.shortTitle}</div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-center border-t border-white/10 pt-3">
                    <div>
                      <div className="text-base font-bold font-mono text-[#30D158]">
                        {skills.length}
                      </div>
                      <div className="text-[10px] text-slate-400">Skills</div>
                    </div>
                    <div>
                      <div className="text-base font-bold font-mono text-sky-400">
                        {projects.length}
                      </div>
                      <div className="text-[10px] text-slate-400">Builds</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Skills Matrix */}
            <div className="os-card rounded-[26px] p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3 flex items-center gap-2">
                <Award className="h-4 w-4 text-[#30D158]" />
                Verified Technical Stack ({skills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 px-3.5 py-1.5 text-xs font-semibold text-emerald-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#30D158]" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Shipped Projects Grid */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">
                Featured Proof-of-Work ({projects.length})
              </h3>
              {projects.length === 0 ? (
                <div className="os-card rounded-[26px] p-8 text-center text-xs text-slate-300">
                  Ship projects in Module 4 to showcase live architecture cards on your public
                  developer portfolio.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="os-card rounded-[26px] p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#30D158]">
                          <span>PRODUCTION BUILD</span>
                          <span>{proj.shippedAt}</span>
                        </div>
                        <h4 className="text-base font-bold text-white mt-1.5">{proj.title}</h4>
                        <p className="mt-2 text-xs text-slate-200/90 leading-relaxed">
                          {proj.description}
                        </p>
                        {proj.impactMetric && (
                          <div className="mt-2.5 rounded-[14px] bg-emerald-500/12 border border-emerald-400/25 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
                            {proj.impactMetric}
                          </div>
                        )}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {proj.techStack.map((t) => (
                            <span
                              key={t}
                              className="rounded-full bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-medium text-sky-200"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-4 text-xs">
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Source Code
                          </a>
                        )}
                        {proj.demoUrl && (
                          <a
                            href={proj.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Ensure Export/Print PDF prints clean ATS Resume even when viewing Portfolio */}
          <ResumeSheet
            resumeData={resumeData}
            targetRole={targetRole}
            skills={skills}
            projects={projects}
            savedOpportunities={savedOpportunities}
            forPrintOnly
          />
        </>
      )}
    </div>
  );
}
