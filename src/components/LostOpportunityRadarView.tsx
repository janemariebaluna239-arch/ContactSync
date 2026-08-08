import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Clock, 
  Mail, 
  PhoneCall, 
  Calendar, 
  CheckCircle2, 
  ArrowUpRight, 
  Filter, 
  Sparkles, 
  Building2, 
  User, 
  DollarSign, 
  Bot, 
  Zap, 
  TrendingDown, 
  HelpCircle,
  Award
} from 'lucide-react';
import { Executive, BusinessOpportunity } from '../types';

interface LostOpportunityRadarViewProps {
  executives: Executive[];
  onOpen360Profile: (exec: Executive) => void;
  onComposeEmail: (exec: Executive, customSubject?: string, customBody?: string) => void;
  onOpenInteraction: (exec: Executive) => void;
  onOpenObjectionHandler?: () => void;
  onOpenSuccessHandoff?: (exec: Executive, opp?: BusinessOpportunity) => void;
}

interface StalledDealRadar {
  id: string;
  executive: Executive;
  opportunity?: BusinessOpportunity;
  stalledDays: number;
  severity: 'Critical' | 'High' | 'Medium';
  reason: string;
  riskScore: number; // 0-100
  potentialLoss: number;
  aiRecoveryStrategy: string;
}

export default function LostOpportunityRadarView({
  executives,
  onOpen360Profile,
  onComposeEmail,
  onOpenInteraction,
  onOpenObjectionHandler,
  onOpenSuccessHandoff
}: LostOpportunityRadarViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Critical' | 'High' | 'Medium'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate stalled deals & inactive buyers across David's portfolio
  const stalledDeals: StalledDealRadar[] = executives.flatMap((exec, idx) => {
    const opps = exec.opportunities || [];
    
    return opps.map((opp, oppIdx) => {
      // Calculate Days Stalled (simulated realistic dates)
      const stalledDays = 14 + ((idx * 7 + oppIdx * 3) % 28);
      const isNegotiationOrProposal = opp.stage === 'Negotiation' || opp.stage === 'Proposal Sent' || opp.stage === 'Qualified';
      
      let severity: 'Critical' | 'High' | 'Medium' = 'Medium';
      let riskScore = 45;
      if (stalledDays > 28 || opp.value > 800000) {
        severity = 'Critical';
        riskScore = 85 + (idx % 12);
      } else if (stalledDays > 20 || opp.value > 500000) {
        severity = 'High';
        riskScore = 68 + (idx % 15);
      } else {
        severity = 'Medium';
        riskScore = 45 + (idx % 20);
      }

      const reason = isNegotiationOrProposal 
        ? `No contact or stage movement for ${stalledDays} days in ${opp.stage} stage.` 
        : `Executive uncontacted for ${stalledDays} days; scheduled follow-up overdue.`;

      const aiRecoveryStrategy = isNegotiationOrProposal
        ? `Trigger C-Suite Re-engagement Brief highlighting 120-day ROI for ${exec.company}.`
        : `Schedule Executive Sponsor Call with David Chen & ${exec.fullName}.`;

      return {
        id: `RADAR-${exec.id}-${opp.id}`,
        executive: exec,
        opportunity: opp,
        stalledDays,
        severity,
        reason,
        riskScore,
        potentialLoss: opp.value,
        aiRecoveryStrategy
      };
    });
  });

  const filteredDeals = stalledDeals.filter(d => {
    if (severityFilter !== 'All' && d.severity !== severityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return d.executive.fullName.toLowerCase().includes(q) || 
             d.executive.company.toLowerCase().includes(q) ||
             d.opportunity?.title.toLowerCase().includes(q);
    }
    return true;
  });

  const criticalCount = stalledDeals.filter(d => d.severity === 'Critical').length;
  const highCount = stalledDeals.filter(d => d.severity === 'High').length;
  const totalPipelineAtRisk = stalledDeals.reduce((sum, d) => sum + d.potentialLoss, 0);

  return (
    <div className="space-y-6 text-left">
      {/* HEADER HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-950 via-slate-900 to-navy-950 p-6 md:p-8 border border-rose-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-rose-400 font-mono text-xs uppercase tracking-wider mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>David Chen Sales Intelligence</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Lost Opportunity & Stalled Deal Radar
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl mt-1 leading-relaxed">
              Real-time AI detection of stalled negotiations, inactive buyers, overdue follow-ups, and at-risk pipeline values across assigned accounts.
            </p>
          </div>

          <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md shrink-0">
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-rose-400">₱{(totalPipelineAtRisk / 1000000).toFixed(1)}M</div>
              <div className="text-[10px] font-mono text-rose-300 uppercase">Pipeline At Risk</div>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-display font-bold text-amber-300">{criticalCount}</div>
              <div className="text-[10px] font-mono text-amber-400 uppercase">Critical Warnings</div>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH & FILTERS STRIP */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-navy-900 p-4 rounded-2xl border border-white/10">
        <div className="flex items-center space-x-2">
          {(['All', 'Critical', 'High', 'Medium'] as const).map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                severityFilter === sev
                  ? sev === 'Critical' ? 'bg-rose-500 text-white font-bold' :
                    sev === 'High' ? 'bg-amber-500 text-navy-950 font-bold' :
                    'bg-cyan-500 text-navy-950 font-bold'
                  : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {sev} Alerts
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search stalled accounts or deals..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-navy-950 border border-white/10 rounded-xl px-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none w-64"
        />
      </div>

      {/* STALLED DEAL CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDeals.map(deal => (
          <div
            key={deal.id}
            className={`p-5 rounded-2xl border bg-navy-900/90 hover:border-rose-500/40 transition-all space-y-4 shadow-xl ${
              deal.severity === 'Critical' ? 'border-rose-500/40' :
              deal.severity === 'High' ? 'border-amber-500/40' :
              'border-white/10'
            }`}
          >
            {/* CARD TOP STRIP */}
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <img
                  src={deal.executive.avatarUrl}
                  alt={deal.executive.fullName}
                  className="w-11 h-11 rounded-xl object-cover border border-white/10"
                />
                <div>
                  <div className="font-bold text-white text-sm hover:text-rose-300 cursor-pointer" onClick={() => onOpen360Profile(deal.executive)}>
                    {deal.executive.fullName}
                  </div>
                  <div className="text-slate-400 text-xs">{deal.executive.position} | {deal.executive.company}</div>
                </div>
              </div>

              <div className="text-right">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                  deal.severity === 'Critical' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                  deal.severity === 'High' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                  'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                }`}>
                  {deal.severity} Risk ({deal.riskScore}%)
                </span>
                <div className="text-emerald-400 font-bold text-xs mt-1">
                  ₱{deal.potentialLoss.toLocaleString()} PHP
                </div>
              </div>
            </div>

            {/* STALLED REASON & TIMELINE */}
            <div className="bg-navy-950 p-3.5 rounded-xl border border-white/5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-400 font-mono text-[10px]">
                <span className="flex items-center gap-1 text-rose-400 font-bold">
                  <Clock className="w-3 h-3" />
                  Stalled for {deal.stalledDays} Days
                </span>
                <span>Stage: {deal.opportunity?.stage || 'Negotiation'}</span>
              </div>
              <p className="text-slate-300 leading-snug">
                {deal.reason}
              </p>
            </div>

            {/* AI RECOVERY STRATEGY */}
            <div className="p-3 bg-rose-950/30 border border-rose-500/20 rounded-xl space-y-1 text-xs">
              <div className="text-[10px] font-mono text-rose-400 uppercase font-bold flex items-center gap-1">
                <Zap className="w-3 h-3" />
                <span>AI Recovery Strategy</span>
              </div>
              <p className="text-slate-200 text-[11px] leading-snug">
                {deal.aiRecoveryStrategy}
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/5">
              <button
                onClick={() => onComposeEmail(
                  deal.executive,
                  `Re: Executive Follow-up - ${deal.executive.company}`,
                  `Dear ${deal.executive.fullName},\n\nI am reaching out regarding our recent proposal for ${deal.executive.company}. We have prepared an executive summary tailored for your Q3 planning session.\n\nBest regards,\nDavid Chen\nVP Enterprise Commercial Sales`
                )}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center space-x-1.5 transition-all"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send AI Email</span>
              </button>

              {onOpenObjectionHandler && (
                <button
                  onClick={onOpenObjectionHandler}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center space-x-1.5 transition-all"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Objection Handler</span>
                </button>
              )}

              {deal.opportunity?.stage === 'Won' && onOpenSuccessHandoff && (
                <button
                  onClick={() => onOpenSuccessHandoff(deal.executive, deal.opportunity)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Success Handoff</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
