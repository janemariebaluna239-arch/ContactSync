import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  DollarSign, 
  ShieldCheck, 
  Clock, 
  Layers, 
  CheckCircle2, 
  Copy, 
  Send, 
  Lightbulb, 
  Search, 
  Building2, 
  User, 
  ArrowRight,
  MessageSquare,
  Zap,
  HelpCircle
} from 'lucide-react';
import { Executive } from '../types';

interface AIObjectionHandlerViewProps {
  executives: Executive[];
  onComposeEmail?: (exec: Executive, customSubject?: string, customBody?: string) => void;
  onOpen360Profile?: (exec: Executive) => void;
}

interface ObjectionCategory {
  id: string;
  title: string;
  icon: any;
  description: string;
  color: string;
  presets: {
    objection: string;
    csuiteRole: string;
    talkTrack: string;
    rationale: string;
    discoveryQuestions: string[];
  }[];
}

export default function AIObjectionHandlerView({
  executives,
  onComposeEmail,
  onOpen360Profile
}: AIObjectionHandlerViewProps) {
  const [selectedExecId, setSelectedExecId] = useState<string>(executives[0]?.id || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('price');
  const [activePresetIndex, setActivePresetIndex] = useState<number>(0);
  const [customObjection, setCustomObjection] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedTrack, setGeneratedTrack] = useState<{
    talkTrack: string;
    rationale: string;
    discoveryQuestions: string[];
  } | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<boolean>(false);

  const selectedExec = executives.find(e => e.id === selectedExecId) || executives[0];

  const categories: ObjectionCategory[] = [
    {
      id: 'price',
      title: 'Price & ROI Payback',
      icon: DollarSign,
      description: 'Budget limits, TCO concerns, or licensing cost friction.',
      color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30',
      presets: [
        {
          objection: "The upfront enterprise licensing fee for DELCA Cloud ERP exceeds our current Q3 IT cap.",
          csuiteRole: "Chief Financial Officer / Chief Executive Officer",
          talkTrack: `Sir/Ma'am, we completely respect fiscal governance at ${selectedExec?.company || 'your enterprise'}. That is why DELCA offers a phased modular rollout. Rather than an all-at-once CAPEX outlay, we activate high-ROI modules (e.g., Multi-Ledger Automation) in Phase 1, which traditionally yields a 38% reduction in month-end operational overhead within 120 days. This OPEX savings directly finances Phase 2 rollout.`,
          rationale: "Reframe upfront CAPEX into a self-funding OPEX model with proven 120-day payback metrics.",
          discoveryQuestions: [
            "If we structure a milestone-based deployment tied to month-end ledger speed, would that align with your board financial guidelines?",
            "What is the current annual cost of manual audit reconciliations across your subsidiaries?"
          ]
        },
        {
          objection: "We cannot justify changing software when our current system is already paid off.",
          csuiteRole: "Chief Operating Officer / VP Finance",
          talkTrack: `While your legacy platform appears zero-cost on paper, technical debt is quietly draining margins. Our benchmark across Philippine enterprise leaders reveals hidden legacy operational drag costs averaging ₱14.2M annually in manual data entries and audit delays. DELCA Cloud ERP eliminates this drag from day one.`,
          rationale: "Expose hidden operational drag and maintenance costs of legacy legacy systems.",
          discoveryQuestions: [
            "How many hours does your team spend manually cross-referencing ledger reports during month-end closes?",
            "What is your tolerance for delayed decision-making due to batch-processed financial data?"
          ]
        }
      ]
    },
    {
      id: 'competitor',
      title: 'Competitor Comparison (SAP / Oracle)',
      icon: Layers,
      description: 'Prospect uses or considers global ERP legacy systems (SAP S/4HANA, Oracle).',
      color: 'from-cyan-500/20 to-blue-500/10 text-cyan-400 border-cyan-500/30',
      presets: [
        {
          objection: "We are evaluating SAP S/4HANA Cloud and Oracle Fusion ERP instead.",
          csuiteRole: "Chief Information Officer / CTO",
          talkTrack: `SAP and Oracle are world-class global engines, but they lack native localized compliance out-of-the-box for Philippine regulatory frameworks (BSP, SEC, BIR e-Invoicing, and Philippine DPA). DELCA VisionTech is pre-configured for Philippine enterprise tax and banking standards, cutting deployment timelines by 60% while seamlessly co-existing with global core engines via our REST/gRPC API Mesh.`,
          rationale: "Highlight native Philippine regulatory compliance & 60% faster go-live co-existing with global systems.",
          discoveryQuestions: [
            "How many months is your current SAP customization estimated to take for BIR e-invoicing compliance?",
            "Would a dual-tier architecture where DELCA handles local regulatory agility appeal to your architecture committee?"
          ]
        }
      ]
    },
    {
      id: 'security',
      title: 'Security & Philippine DPA Compliance',
      icon: ShieldCheck,
      description: 'Data privacy concerns, cloud residency, or RA 10173 regulations.',
      color: 'from-rose-500/20 to-purple-500/10 text-rose-400 border-rose-500/30',
      presets: [
        {
          objection: "Our board requires all financial and executive contact data to remain strictly compliant with RA 10173.",
          csuiteRole: "Chief Risk Officer / General Counsel / CISO",
          talkTrack: `DELCA VisionTech operates under strict Philippine Data Privacy Act (RA 10173) compliance. All executive records, interaction logs, and financial telemetry are encrypted at rest with AES-256 and hosted on secure Cloud Run infrastructure with automated field-level RBAC payload stripping. We provide a full DPA Audit Compliance Pack and Data Protection Officer (DPO) certificate upon request.`,
          rationale: "Provide total compliance confidence backed by field-level RBAC payload stripping and DPA audit documentation.",
          discoveryQuestions: [
            "Shall we send our complete DPA Audit Compliance Whitepaper directly to your Data Protection Officer?",
            "Are there specific cloud sovereignty clauses required by your risk board?"
          ]
        }
      ]
    },
    {
      id: 'timeline',
      title: 'Implementation & Bandwidth',
      icon: Clock,
      description: 'Fears of deployment delays, resource strain, or long integration cycles.',
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30',
      presets: [
        {
          objection: "Our IT team is overwhelmed and cannot handle another 12-month software deployment.",
          csuiteRole: "Head of IT / Project Sponsor",
          talkTrack: `We understand IT bandwidth is precious. DELCA's pre-built enterprise industry blueprints for ${selectedExec?.industry || 'your sector'} eliminate 80% of custom coding. Our dedicated Professional Services team handles data extraction, mapping, and validation, requiring only 3-4 hours per week from your internal IT champions over an 8-week rapid sprint.`,
          rationale: "Emphasize pre-built industry blueprints that require minimal internal IT hours.",
          discoveryQuestions: [
            "If DELCA handles 90% of data migration and system mapping, would an 8-week timeline be feasible?",
            "Which key module would deliver the highest immediate relief to your operational team?"
          ]
        }
      ]
    }
  ];

  const currentCategory = categories.find(c => c.id === selectedCategory) || categories[0];
  const currentPreset = currentCategory.presets[activePresetIndex] || currentCategory.presets[0];

  const handleGenerateCustom = () => {
    if (!customObjection.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setGeneratedTrack({
        talkTrack: `Sir/Ma'am, regarding your note on "${customObjection}", DELCA VisionTech approaches this directly by providing localized, modular capabilities for ${selectedExec?.company || 'your organization'}. We insulate your operations with guaranteed SLA performance, DPA compliance, and zero disruption to your active systems.`,
        rationale: "Custom AI response tailored to specific executive objection using context from " + selectedExec?.fullName,
        discoveryQuestions: [
          `How is this challenge currently impacting operations at ${selectedExec?.company || 'your company'}?`,
          `Would a 15-minute executive briefing with David Chen help address this specific item?`
        ]
      });
      setIsGenerating(false);
    }, 800);
  };

  const activeTalkTrack = generatedTrack ? generatedTrack.talkTrack : currentPreset.talkTrack;
  const activeRationale = generatedTrack ? generatedTrack.rationale : currentPreset.rationale;
  const activeQuestions = generatedTrack ? generatedTrack.discoveryQuestions : currentPreset.discoveryQuestions;

  const handleCopyTrack = () => {
    navigator.clipboard.writeText(activeTalkTrack);
    setCopiedIndex(true);
    setTimeout(() => setCopiedIndex(false), 2000);
  };

  const handleInsertEmail = () => {
    if (onComposeEmail && selectedExec) {
      onComposeEmail(
        selectedExec,
        `Re: Strategic Partner Alignment - ${selectedExec.company}`,
        `Dear ${selectedExec.fullName},\n\n${activeTalkTrack}\n\nI would welcome the opportunity to discuss this briefly next week.\n\nBest regards,\nDavid Chen\nVP, Enterprise Commercial Sales\nDELCA VisionTech Inc.`
      );
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* HEADER HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-950 via-slate-900 to-navy-950 p-6 md:p-8 border border-cyan-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-2">
              <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>AI Sales Copilot & C-Suite Talk Tracks</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              AI Objection Handling Assistant
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl mt-1 leading-relaxed">
              Generate executive-tailored sales talk tracks, value propositions, and discovery questions designed to overcome prospect friction during deal closing.
            </p>
          </div>

          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md flex items-center space-x-3 shrink-0">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            <div>
              <div className="text-xs font-bold text-white">David Chen Sales Assistant</div>
              <div className="text-[10px] text-slate-400 font-mono">Context-Aware AI Model v2.4</div>
            </div>
          </div>
        </div>
      </div>

      {/* PROSPECT SELECTOR & CATEGORY STRIP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT PANEL: PROSPECT & CATEGORY SELECTION */}
        <div className="space-y-4">
          {/* EXECUTIVE SELECTOR */}
          <div className="bg-navy-900 border border-white/10 p-4 rounded-2xl">
            <label className="block text-xs font-mono uppercase text-slate-400 font-bold mb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Target Executive Prospect</span>
            </label>
            <select
              value={selectedExecId}
              onChange={(e) => {
                setSelectedExecId(e.target.value);
                setGeneratedTrack(null);
              }}
              className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:border-cyan-500 focus:outline-none"
            >
              {executives.map(e => (
                <option key={e.id} value={e.id}>
                  {e.fullName} — {e.position} ({e.company})
                </option>
              ))}
            </select>

            {selectedExec && (
              <div className="mt-3 p-3 bg-white/5 rounded-xl text-xs space-y-1">
                <div className="font-bold text-white">{selectedExec.fullName}</div>
                <div className="text-slate-300">{selectedExec.position} | {selectedExec.company}</div>
                <div className="text-cyan-400 text-[11px]">AI Readiness Score: {selectedExec.aiReadinessScore}%</div>
              </div>
            )}
          </div>

          {/* OBJECTION CATEGORIES */}
          <div className="bg-navy-900 border border-white/10 p-4 rounded-2xl space-y-2">
            <label className="block text-xs font-mono uppercase text-slate-400 font-bold mb-2 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>Objection Category</span>
            </label>
            {categories.map(cat => {
              const IconComp = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setActivePresetIndex(0);
                    setGeneratedTrack(null);
                  }}
                  className={`w-full p-3 rounded-xl border text-left transition-all flex items-start space-x-3 ${
                    isSelected
                      ? `bg-gradient-to-r ${cat.color} font-bold shadow-lg`
                      : 'bg-navy-950/60 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <IconComp className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white">{cat.title}</div>
                    <div className="text-[11px] opacity-80 mt-0.5 leading-snug">{cat.description}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* CUSTOM OBJECTION INPUT */}
          <div className="bg-navy-900 border border-white/10 p-4 rounded-2xl space-y-3">
            <label className="block text-xs font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>Custom Prospect Objection</span>
            </label>
            <textarea
              rows={3}
              value={customObjection}
              onChange={(e) => setCustomObjection(e.target.value)}
              placeholder="Type specific objection raised by prospect (e.g. 'Your cloud API lacks offline sync for remote sites')"
              className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            <button
              onClick={handleGenerateCustom}
              disabled={isGenerating || !customObjection.trim()}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs flex items-center justify-center space-x-2 disabled:opacity-50 transition-all shadow-md"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isGenerating ? 'Analyzing Objection...' : 'Generate AI Talk Track'}</span>
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: AI TALK TRACK DISPLAY & ACTIONS */}
        <div className="lg:col-span-2 space-y-4">
          {/* MAIN TALK TRACK CARD */}
          <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                  {generatedTrack ? 'Custom AI Generated Track' : currentCategory.title}
                </span>
                <h3 className="text-lg font-display font-bold text-white mt-1">
                  {generatedTrack ? customObjection : currentPreset.objection}
                </h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleCopyTrack}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 flex items-center space-x-1.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedIndex ? 'Copied!' : 'Copy Track'}</span>
                </button>
                {onComposeEmail && (
                  <button
                    onClick={handleInsertEmail}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs flex items-center space-x-1.5 shadow-md transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Insert into Email</span>
                  </button>
                )}
              </div>
            </div>

            {/* TALK TRACK BODY */}
            <div className="bg-navy-950 p-5 rounded-xl border border-cyan-500/20 space-y-3 relative">
              <div className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Executive Talk Track (Recommended Response)</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-sans italic">
                "{activeTalkTrack}"
              </p>
            </div>

            {/* STRATEGIC RATIONALE */}
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-1">
              <div className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Strategic Rationale</span>
              </div>
              <p className="text-xs text-slate-300 leading-normal">
                {activeRationale}
              </p>
            </div>

            {/* DISCOVERY QUESTIONS TO ASK */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Recommended Discovery Questions to Pivoting the Conversation</span>
              </div>
              <div className="space-y-2">
                {activeQuestions.map((q, idx) => (
                  <div key={idx} className="p-3 bg-navy-950/80 rounded-xl border border-white/5 text-xs text-slate-300 flex items-start space-x-2">
                    <span className="font-mono text-amber-400 font-bold shrink-0">Q{idx + 1}:</span>
                    <span className="leading-snug">{q}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* QUICK PROMPT TIPS */}
          <div className="p-4 bg-gradient-to-r from-purple-950/40 via-navy-900 to-navy-950 border border-purple-500/20 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-purple-400 shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-white">Philippine C-Suite Closing Tip</div>
                <div className="text-slate-400">Always mention native BSP/BIR localization to eliminate global ERP customization risks.</div>
              </div>
            </div>
            {onOpen360Profile && selectedExec && (
              <button
                onClick={() => onOpen360Profile(selectedExec)}
                className="px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs font-bold rounded-xl border border-purple-500/30 transition-all shrink-0"
              >
                View 360 Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
