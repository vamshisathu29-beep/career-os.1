import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Rocket,
  Plus,
  ExternalLink,
  Github,
  Sparkles,
  CheckCircle2,
  Trash2,
  X,
  Cpu,
  Layers,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { PROJECT_BLUEPRINTS } from '../data/careerData';

export default function BuildModule() {
  const {
    targetRole,
    targetRoleId,
    missingSkills,
    projects,
    shipProject,
    removeProject,
    setActiveModule,
  } = useCareerOS();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [impactMetric, setImpactMetric] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [customTag, setCustomTag] = useState('');

  // Blueprints prioritized by how many missing skills they close
  const blueprints = PROJECT_BLUEPRINTS.filter((bp) => bp.roleId === targetRoleId)
    .map((bp) => ({
      ...bp,
      closesGaps: bp.targetSkills.filter((s) => missingSkills.includes(s)),
    }))
    .sort((a, b) => b.closesGaps.length - a.closesGaps.length);

  const openBlankModal = () => {
    setTitle('');
    setGithubUrl('https://github.com/student/');
    setDemoUrl('');
    setDescription('');
    setImpactMetric('');
    setSelectedTags(missingSkills.slice(0, 2));
    setIsModalOpen(true);
  };

  const openBlueprintModal = (bp) => {
    setTitle(bp.title);
    setGithubUrl(`https://github.com/student/${bp.id}`);
    setDemoUrl(`https://${bp.id}.demo.dev`);
    setDescription(`${bp.architectureHint} ${bp.impactMetric}`);
    setImpactMetric(bp.impactMetric);
    setSelectedTags([...bp.targetSkills]);
    setIsModalOpen(true);
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!selectedTags.includes(clean)) {
      setSelectedTags((prev) => [...prev, clean]);
    }
    setCustomTag('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    shipProject({
      title,
      githubUrl,
      demoUrl,
      description,
      impactMetric,
      techStack: selectedTags,
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/15 border border-purple-400/30 px-3.5 py-1 text-[11px] font-semibold text-purple-200 mb-2">
            <Rocket className="h-3.5 w-3.5 text-purple-400" />
            MODULE 04 • BUILD &amp; SHOWCASE ("What can I create?")
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Smart Project Incubator &amp; Proof-of-Work Lab
          </h1>
          <p className="mt-1 text-sm text-slate-300/80">
            Ship high-impact builds tailored to close your missing skills—every shipped project
            syncs immediately to your Portfolio &amp; Internship Selection Probability.
          </p>
        </div>

        <button
          type="button"
          data-testid="open-ship-project-modal"
          onClick={openBlankModal}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-full ios-btn-primary px-5 py-2.5 text-xs font-bold text-white transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ship New Project
        </button>
      </div>

      {/* Smart Project Incubator Recommendations */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" />
            Smart Project Incubator • Recommended for {targetRole.shortTitle}
          </h2>
          <span className="text-xs text-amber-300 font-mono">
            {missingSkills.length} {missingSkills.length === 1 ? 'gap' : 'gaps'} targeted
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {blueprints.map((bp) => (
            <div
              key={bp.id}
              data-testid={`blueprint-${bp.id}`}
              className="os-card rounded-[26px] p-5 flex flex-col justify-between hover:border-purple-400/45 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-purple-500/15 border border-purple-400/35 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                        {bp.difficulty}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{bp.buildTime}</span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-2">{bp.title}</h3>
                  </div>
                </div>

                {/* Architecture Hint */}
                <div className="mt-3 rounded-[18px] bg-black/30 border border-white/10 p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                    <Cpu className="h-3 w-3 text-sky-400" />
                    Architecture Hint
                  </div>
                  <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                    {bp.architectureHint}
                  </p>
                </div>

                {/* Skills Unlocked */}
                <div className="mt-3">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
                    {bp.closesGaps.length > 0
                      ? `Closes ${bp.closesGaps.length} Active Skill Gap(s)`
                      : 'Skills Demonstrated'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bp.targetSkills.map((skill) => {
                      const isGap = missingSkills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                            isGap
                              ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                              : 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                          }`}
                        >
                          {isGap ? 'Unlocks: ' : '✓ '}
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#30D158] font-medium truncate">
                  {bp.impactMetric}
                </span>
                <button
                  type="button"
                  data-testid={`use-blueprint-${bp.id}`}
                  onClick={() => openBlueprintModal(bp)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full ios-btn-primary px-4 py-2 text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Build &amp; Ship
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shipped Projects Showcase */}
      <section className="os-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#30D158]" />
              Shipped Projects ({projects.length})
            </h2>
            <p className="text-xs text-slate-300/80">
              Published live to your Professional Identity Resume &amp; Developer Portfolio.
            </p>
          </div>
          {projects.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveModule('identity')}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              Preview on Resume &amp; Portfolio →
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="py-10 text-center">
            <Rocket className="h-9 w-9 text-slate-500 mx-auto mb-2.5" />
            <h3 className="text-sm font-semibold text-slate-100">No projects shipped yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Click <strong>Build &amp; Ship</strong> on an incubator blueprint above or log your
              own custom build to immediately boost your Readiness Score and Selection Probability.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                data-testid={`shipped-project-${proj.id}`}
                className="rounded-[22px] bg-black/30 border border-emerald-400/30 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#30D158] font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        SHIPPED • {proj.shippedAt}
                      </span>
                      <h3 className="text-sm font-bold text-white mt-0.5">{proj.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      title="Delete project"
                      className="p-1.5 rounded-full text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-2 text-xs text-slate-200/90 leading-relaxed">{proj.description}</p>

                  {proj.impactMetric && (
                    <div className="mt-2 text-[11px] font-medium text-emerald-300">
                      Impact: {proj.impactMetric}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {proj.techStack.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-medium text-sky-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-3 text-xs">
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-200 hover:text-white"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                  {proj.demoUrl && (
                    <a
                      href={proj.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300"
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
      </section>

      {/* Ship New Project Modal (portaled to body so always centered in viewport) */}
      {isModalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xl rounded-[30px] os-card-elevated p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Rocket className="h-4 w-4 text-purple-400" />
                    Ship New Project to CareerOS
                  </h2>
                  <p className="text-xs text-slate-300/80">
                    Publishes immediately to Professional Identity &amp; updates Internship fit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., PulseRAG — Real-Time Docs Assistant"
                    data-testid="project-title-input"
                    className="w-full rounded-[14px] bg-black/40 border border-white/15 focus:border-sky-400 px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      GitHub Repository URL
                    </label>
                    <input
                      type="text"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      data-testid="project-github-input"
                      className="w-full rounded-[14px] bg-black/40 border border-white/15 focus:border-sky-400 px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Live Demo URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                      placeholder="https://demo.app"
                      data-testid="project-demo-input"
                      className="w-full rounded-[14px] bg-black/40 border border-white/15 focus:border-sky-400 px-3.5 py-2.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Engineering Description &amp; Architecture *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the architecture, core problem solved, and technical decisions..."
                    data-testid="project-desc-input"
                    className="w-full rounded-[14px] bg-black/40 border border-white/15 focus:border-sky-400 px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Measured Impact / Benchmark
                  </label>
                  <input
                    type="text"
                    value={impactMetric}
                    onChange={(e) => setImpactMetric(e.target.value)}
                    placeholder="e.g., Cut p95 API latency by 45% across 1,000 queries"
                    className="w-full rounded-[14px] bg-black/40 border border-white/15 focus:border-sky-400 px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    Tech Stack Tags (Select role skills used)
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {targetRole.requiredSkills.map((skill) => {
                      const active = selectedTags.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleTag(skill)}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-500/30 border-sky-400 text-sky-100'
                              : 'bg-white/[0.05] border-white/15 text-slate-300 hover:text-white'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customTag}
                      onChange={(e) => setCustomTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomTag();
                        }
                      }}
                      placeholder="Add custom tag (e.g. Redis, WebSockets)"
                      className="flex-1 rounded-full bg-black/40 border border-white/15 px-3.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustomTag}
                      className="rounded-full bg-white/10 hover:bg-white/20 px-4 py-1.5 text-xs font-semibold text-slate-100 cursor-pointer"
                    >
                      Add Tag
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-full px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="submit-ship-project"
                    className="inline-flex items-center gap-2 rounded-full bg-[#30D158] hover:bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 transition-colors cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    Publish &amp; Sync Project
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
