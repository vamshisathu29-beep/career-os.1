import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Zap,
  Trash2,
  X,
  ArrowRight,
  Cpu,
  CheckCircle2,
} from 'lucide-react';
import { useCareerOS } from '../context/CareerOSContext';
import { isGeminiConfigured, queryCareerAgent } from '../services/careerAgent';

const SMART_CHIPS = [
  'Analyze my skill gaps',
  'Recommend a project to boost match %',
  'Switch target role to Embedded/IoT',
  'Generate my 7-day interview plan',
];

function renderFormattedText(text) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={idx} className="font-semibold text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return (
              <em key={idx} className="italic text-sky-300">
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={idx}>{part}</span>;
        })}
      </p>
    );
  });
}

export default function AgentDrawer() {
  const {
    isAgentOpen,
    setIsAgentOpen,
    agentMessages,
    appendAgentMessage,
    clearAgentMessages,
    targetRole,
    skills,
    missingSkills,
    projects,
    readinessScore,
    atsScore,
    roadmapNodes,
    internshipsWithScores,
    opportunitiesWithMatch,
    setTargetRole,
    toggleSkill,
    acquireSkillsBatch,
    addCustomRoadmapMilestones,
    toggleSaveOpportunity,
    shipProject,
    setActiveModule,
  } = useCareerOS();

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const endRef = useRef(null);
  const geminiLive = isGeminiConfigured();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentMessages, isThinking, isAgentOpen]);

  if (!isAgentOpen) return null;

  const executeAgentActions = (actions) => {
    const executed = [];
    for (const action of actions) {
      if (action.type === 'SWITCH_ROLE') {
        setTargetRole(action.roleId);
        executed.push({ ...action, autoExecuted: true });
      } else if (action.type === 'ACQUIRE_SKILL') {
        if (!skills.includes(action.skill)) {
          acquireSkillsBatch([action.skill]);
        }
        executed.push({ ...action, autoExecuted: true });
      } else if (action.type === 'ADD_ROADMAP_NODES') {
        addCustomRoadmapMilestones(action.nodes);
        executed.push({ ...action, autoExecuted: true });
      } else if (action.type === 'SAVE_OPPORTUNITY') {
        toggleSaveOpportunity(action.oppId);
        executed.push({ ...action, autoExecuted: true });
      } else if (action.type === 'NAVIGATE') {
        executed.push({ ...action, autoExecuted: false });
      } else {
        executed.push({ ...action, autoExecuted: false });
      }
    }
    return executed;
  };

  const handleActionClick = (action) => {
    if (action.type === 'NAVIGATE') {
      setActiveModule(action.moduleId);
    } else if (action.type === 'ACQUIRE_SKILL_SUGGESTION') {
      if (!skills.includes(action.skill)) {
        toggleSkill(action.skill);
      }
    } else if (action.type === 'SHIP_BLUEPRINT_SUGGESTION' && action.blueprint) {
      const bp = action.blueprint;
      shipProject({
        title: bp.title,
        description: `${bp.architectureHint} ${bp.impactMetric}`,
        githubUrl: `https://github.com/student/${bp.id}`,
        demoUrl: `https://${bp.id}.demo.dev`,
        techStack: bp.targetSkills,
        impactMetric: bp.impactMetric,
      });
      setActiveModule('identity');
    }
  };

  const sendPrompt = async (promptText) => {
    const clean = promptText.trim();
    if (!clean || isThinking) return;

    appendAgentMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setInput('');
    setIsThinking(true);

    try {
      const response = await queryCareerAgent(clean, {
        targetRole,
        skills,
        missingSkills,
        projects,
        readinessScore,
        atsScore,
        roadmapNodes,
        internshipsWithScores,
        opportunitiesWithMatch,
      });

      const executedActions = executeAgentActions(response.actions || []);

      appendAgentMessage({
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.content,
        engine: response.engine,
        actions: executedActions,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <aside
      data-testid="agent-drawer"
      className="no-print w-full lg:w-80 xl:w-96 shrink-0 os-card rounded-[28px] flex flex-col h-[520px] lg:h-[calc(100vh-6rem)] lg:sticky lg:top-20 overflow-hidden"
    >
      {/* Apple Intelligence Header */}
      <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#5E5CE6] via-[#BF5AF2] to-[#32ADE6] text-white shadow-md shadow-purple-500/25">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-white">Module 08 • AI Career Agent</h2>
            <div className="flex items-center gap-1.5 text-[10px]">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  geminiLive ? 'bg-[#30D158]' : 'bg-[#64D2FF]'
                }`}
              />
              <span className="text-slate-300/80">
                {geminiLive ? 'Gemini API Connected' : 'Apple-Style Local Copilot'}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={clearAgentMessages}
            title="Clear conversation"
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsAgentOpen(false)}
            title="Collapse drawer"
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Student Graph Context Strip */}
      <div className="px-4 py-2 bg-black/25 border-b border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-300">
        <span className="truncate">ROLE: {targetRole.shortTitle}</span>
        <span className="text-[#FF9F0A]">
          {missingSkills.length} {missingSkills.length === 1 ? 'gap' : 'gaps'}
        </span>
        <span className="text-[#30D158]">{readinessScore}% ready</span>
      </div>

      {/* Curved Pill Smart Prompt Chips */}
      <div className="px-3.5 py-2.5 border-b border-white/10">
        <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
          <Sparkles className="h-3 w-3 text-purple-400" />
          1-Click Graph Actions
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SMART_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendPrompt(chip)}
              data-testid={`chip-${chip.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              className="rounded-full bg-white/[0.06] hover:bg-indigo-500/25 border border-white/15 hover:border-sky-400/45 px-3 py-1 text-[11px] font-medium text-slate-100 transition-all cursor-pointer text-left"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* iMessage-Curved Chat Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {agentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-[22px] px-4 py-2.5 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'ios-btn-primary text-white rounded-br-[6px]'
                  : 'bg-white/[0.07] border border-white/12 text-slate-100 rounded-bl-[6px]'
              }`}
            >
              {renderFormattedText(msg.content)}

              {msg.actions && msg.actions.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                  {msg.actions.map((act, idx) =>
                    act.autoExecuted ? (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {act.label}
                      </span>
                    ) : (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleActionClick(act)}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 px-2.5 py-1 text-[10px] font-semibold text-sky-200 transition-colors cursor-pointer"
                      >
                        <Zap className="h-3 w-3 text-sky-400" />
                        {act.label}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
            <span className="mt-1 px-1.5 text-[10px] text-slate-400 font-mono">
              {msg.role === 'assistant' ? (
                <span className="inline-flex items-center gap-1">
                  <Cpu className="h-2.5 w-2.5" />
                  {msg.engine === 'gemini' ? 'Gemini' : 'Copilot'} • {msg.timestamp}
                </span>
              ) : (
                `You • ${msg.timestamp}`
              )}
            </span>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-start">
            <div className="bg-white/[0.07] border border-white/12 rounded-[22px] rounded-bl-[6px] px-4 py-2.5 text-xs text-slate-200 flex items-center gap-2">
              <span className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.3s]" />
              </span>
              <span>Updating Student Graph...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Capsule Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t border-white/10 bg-black/25"
      >
        <div className="flex items-center gap-2 rounded-full bg-black/40 border border-white/15 focus-within:border-sky-400/60 pl-4 pr-1.5 py-1.5 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI Agent or command OS..."
            data-testid="agent-chat-input"
            className="flex-1 bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none py-1"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            data-testid="agent-send-btn"
            className="flex h-7 w-7 items-center justify-center rounded-full ios-btn-primary disabled:opacity-40 text-white transition-all cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}
