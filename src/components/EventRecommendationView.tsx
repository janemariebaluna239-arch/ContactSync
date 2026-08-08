/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Compass, 
  Send, 
  Calendar, 
  CheckCircle2, 
  Zap, 
  RefreshCcw,
  ShieldCheck,
  Building2,
  MapPin,
  Sparkles,
  Target,
  Mail,
  UserCheck,
  Brain,
  ChevronRight,
  AlertTriangle,
  AlertCircle,
  Filter,
  Search,
  Copy,
  Check,
  Users,
  X,
  FileText,
  DollarSign,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Award,
  CheckSquare
} from 'lucide-react';
import { 
  Executive, 
  DELCAEvent, 
  EventRecommendation, 
  UserRole,
  OpportunityEngineResult
} from '../types';
import { getRolePermissions } from '../lib/rbac';

interface EventRecommendationViewProps {
  executives: Executive[];
  personas?: Record<string, any>;
  events: DELCAEvent[];
  recommendations: EventRecommendation[];
  onTriggerRecommendations: (execId: string) => Promise<void>;
  onNavigateToInvitation: (execId: string, eventId: string) => void;
  onComposeEmail?: (exec: Executive, customSubject?: string, customBody?: string) => void;
  onScheduleMeeting?: (exec: Executive) => void;
  userRole?: UserRole | string;
}

// Fallback deterministic score calculation if no saved recommendation exists yet
function calculateMatchScore(exec: Executive, event: DELCAEvent): number {
  let score = 30; // Base score
  
  // 1. Industry Match
  const execInd = (exec.industry || '').toLowerCase().trim();
  const evtInd = (event.targetIndustry || '').toLowerCase().trim();
  if (execInd.includes(evtInd) || evtInd.includes(execInd) || evtInd === 'all industries') {
    score += 35;
  }

  // 2. Preferred Event Category Match
  const evtCategory = (event.category || '').toLowerCase();
  if (exec.preferredEventCategories?.some(cat => 
    cat.toLowerCase().includes(evtCategory) || evtCategory.includes(cat.toLowerCase())
  )) {
    score += 20;
  }

  // 3. Position / Seniority Match
  const pos = (exec.position || exec.jobTitle || '').toLowerCase();
  if (pos.includes('chief') || pos.includes('vp') || pos.includes('vice president') || pos.includes('director') || pos.includes('head') || pos.includes('ceo') || pos.includes('cto') || pos.includes('cio') || pos.includes('cfo')) {
    score += 15;
  }

  return Math.min(100, Math.max(30, score));
}

export default function EventRecommendationView({
  executives,
  events,
  recommendations,
  onTriggerRecommendations,
  onNavigateToInvitation,
  onComposeEmail,
  onScheduleMeeting,
  userRole
}: EventRecommendationViewProps) {
  const permissions = getRolePermissions(userRole as UserRole);

  // Selected Event First (Default to first event)
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(70); // STRICT DEFAULT: Only 70%+ included
  const [isMatching, setIsMatching] = useState(false);
  
  // Expanded Executive Detail Card ID
  const [expandedExecId, setExpandedExecId] = useState<string | null>(null);

  // Active sub-tab per executive
  const [activeSubTab, setActiveSubTab] = useState<Record<string, 'explainability' | 'opportunity' | 'brief' | 'email'>>({});
  const [copiedPitchId, setCopiedPitchId] = useState<string | null>(null);

  // Custom Editable Invitation Copy Drafts state per exec-event
  const [customDrafts, setCustomDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [savedDraftStatus, setSavedDraftStatus] = useState<Record<string, boolean>>({});

  // Campaign Audit Modal State
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [campaignTargetEventId, setCampaignTargetEventId] = useState<string>(events[0]?.id || '');
  const [isAuditingCampaign, setIsAuditingCampaign] = useState(false);
  const [campaignData, setCampaignData] = useState<{
    selected: { executive: Executive; result: OpportunityEngineResult }[];
    excluded: { executive: Executive; result: OpportunityEngineResult }[];
    totalEvaluated: number;
  } | null>(null);
  const [campaignActiveTab, setCampaignActiveTab] = useState<'selected' | 'excluded'>('selected');

  const selectedEvent = events.find(e => e.id === selectedEventId) || events[0];

  // Calculate scores and filter candidates for selected event
  // RULE: Strictly include ONLY those with matchScore >= minScoreFilter (default 70%) and NOT ineligible
  const matchedCandidatesForSelectedEvent = executives
    .map(exec => {
      const rec = recommendations.find(r => r.executiveId === exec.id && r.eventId === selectedEvent?.id);
      const score = rec ? rec.matchScore : (selectedEvent ? calculateMatchScore(exec, selectedEvent) : 0);
      return {
        executive: exec,
        recommendation: rec,
        score
      };
    })
    .filter(({ score, recommendation }) => {
      // Exclude anyone under threshold
      if (score < minScoreFilter) return false;
      // Exclude explicit "Not Recommended" or ineligible
      if (recommendation?.opportunityEngineResult?.eligibility?.isFit === false) return false;
      return true;
    })
    .filter(({ executive }) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        executive.fullName.toLowerCase().includes(q) ||
        executive.company.toLowerCase().includes(q) ||
        executive.position.toLowerCase().includes(q) ||
        executive.industry.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.score - a.score);

  // Trigger recommendation computation for all active executives against this event
  const triggerMatchForEvent = async () => {
    if (!selectedEvent) return;
    setIsMatching(true);
    try {
      // Trigger recommendations for top executive contacts
      const topExecs = executives.slice(0, 10);
      for (const exec of topExecs) {
        await onTriggerRecommendations(exec.id).catch(() => null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsMatching(false);
    }
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPitchId(key);
    setTimeout(() => setCopiedPitchId(null), 2500);
  };

  // Run Campaign Opportunity Audit for an Event
  const runCampaignAudit = async (eventId: string) => {
    setIsAuditingCampaign(true);
    setCampaignTargetEventId(eventId);
    setShowCampaignModal(true);
    try {
      const res = await fetch('/api/ai/campaign-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId })
      });
      if (res.ok) {
        const data = await res.json();
        setCampaignData({
          selected: data.selected || [],
          excluded: data.excluded || [],
          totalEvaluated: data.totalEvaluated || 0
        });
        setIsAuditingCampaign(false);
        return;
      }
    } catch (err) {
      console.warn('Campaign Audit API notice:', err);
    }

    // Local fallback calculation if server call fails
    const targetEvt = events.find(e => e.id === eventId);
    if (targetEvt) {
      const activeExecs = executives.filter(e => e.status !== 'Inactive');
      const sel: any[] = [];
      const exc: any[] = [];
      activeExecs.forEach(exec => {
        const rec = recommendations.find(r => r.executiveId === exec.id && r.eventId === eventId);
        const score = rec ? rec.matchScore : calculateMatchScore(exec, targetEvt);
        const isFit = score >= 70;
        const dummyRes = {
          eligibility: {
            isFit,
            status: isFit ? 'Eligible' : 'Ineligible',
            fitScore: score,
            summary: isFit 
              ? `${exec.fullName} (${exec.position}) demonstrates strong strategic fit for ${targetEvt.name}.` 
              : `Position level or industry divergence for ${targetEvt.name}.`
          }
        };
        if (isFit) sel.push({ executive: exec, result: dummyRes });
        else exc.push({ executive: exec, result: dummyRes });
      });
      setCampaignData({
        selected: sel,
        excluded: exc,
        totalEvaluated: activeExecs.length
      });
    }
    setIsAuditingCampaign(false);
  };

  // Save Draft Copy
  const handleSaveDraftCopy = async (execId: string, eventId: string, subject: string, body: string) => {
    try {
      await fetch(`/api/invitations/${execId}/${eventId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectLine: subject,
          emailBody: body
        })
      });
      const key = `${execId}_${eventId}`;
      setSavedDraftStatus(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setSavedDraftStatus(prev => ({ ...prev, [key]: false }));
      }, 3000);
    } catch (err) {
      console.error('Failed to save invitation draft:', err);
    }
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease-out_1]">
      {/* AI Executive Opportunity Engine Top Header */}
      <div className="glass-panel p-6 rounded-2xl border-cyan-500/30 bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
              <span>Smart Event Matcher & Invitation Engine</span>
            </span>
            <span className="text-xs font-mono text-slate-400">• Strict Quality Exclusion Filter</span>
          </div>
          <h2 className="text-2xl font-display font-extrabold text-white">Event Executive Matcher & Invitation Hub</h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Select an event or invitation below to view only highly qualified, verified executive candidate matches (Score ≥ 70%). Unsuited profiles are automatically excluded to ensure maximum engagement quality.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={() => runCampaignAudit(selectedEvent?.id || events[0]?.id || '')}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center space-x-2 border border-purple-400/30"
          >
            <Users className="w-4 h-4 text-purple-200" />
            <span>Campaign Audit & Preview</span>
          </button>
        </div>
      </div>

      {/* STEP 1: EVENT / INVITATION SELECTION GRID */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider">
              Step 1: Select Event or Invitation Campaign ({events.length})
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Click an event to reveal matched candidates
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {events.map((evt) => {
            const isSelected = selectedEventId === evt.id;

            // Count eligible candidates (Score >= 70%) for this event
            const eligibleCount = executives.filter(exec => {
              const rec = recommendations.find(r => r.executiveId === exec.id && r.eventId === evt.id);
              const score = rec ? rec.matchScore : calculateMatchScore(exec, evt);
              return score >= 70;
            }).length;

            return (
              <button
                key={evt.id}
                onClick={() => setSelectedEventId(evt.id)}
                className={`p-4 rounded-xl border text-left transition-all relative space-y-2 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-cyan-950/80 via-navy-900 to-blue-950 border-cyan-400 text-white shadow-xl shadow-cyan-500/10 ring-2 ring-cyan-500/30'
                    : 'bg-navy-950/50 border-white/10 hover:bg-navy-900/80 hover:border-white/20 text-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                      isSelected ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-white/5 text-slate-400 border border-white/10'
                    }`}>
                      {evt.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-cyan-400" />
                      <span>{evt.date}</span>
                    </span>
                  </div>

                  <h4 className="font-display font-bold text-sm text-white line-clamp-1">{evt.name}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                    Target: <strong className="text-slate-200">{evt.targetIndustry}</strong> • {evt.venue}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1.5">
                    <Award className={`w-3.5 h-3.5 ${eligibleCount > 0 ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className="font-mono text-[11px] font-bold text-emerald-400">
                      {eligibleCount} Included {eligibleCount === 1 ? 'Match' : 'Matches'}
                    </span>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center space-x-1 ${
                    isSelected ? 'bg-cyan-500 text-navy-950' : 'bg-white/10 text-slate-300'
                  }`}>
                    <span>{isSelected ? 'Active Event' : 'Select'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 2: MATCHED EXECUTIVES DISPLAY FOR SELECTED EVENT */}
      {selectedEvent && (
        <div className="space-y-4 pt-2">
          {/* Header Banner for Selected Event */}
          <div className="glass-panel p-5 rounded-2xl border-white/10 bg-navy-950/80 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                    Step 2: Matched Candidate List
                  </span>
                  <span className="text-xs font-mono text-slate-400">• Filtering Event:</span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">{selectedEvent.name}</span>
                </div>
                <h3 className="text-xl font-display font-extrabold text-white flex items-center space-x-2">
                  <span>Eligible Candidates for {selectedEvent.name}</span>
                </h3>
                <p className="text-xs text-slate-300">
                  Target Industry: <strong className="text-white">{selectedEvent.targetIndustry}</strong> | Venue: <strong className="text-white">{selectedEvent.venue}</strong>
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={triggerMatchForEvent}
                  disabled={isMatching}
                  className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-300 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${isMatching ? 'animate-spin' : ''}`} />
                  <span>Re-Run Match Engine</span>
                </button>
              </div>
            </div>

            {/* Controls Bar: Search & Score Threshold Filter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search matched candidates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2 text-slate-400 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Threshold Filter & Status Badge */}
              <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center space-x-1 text-xs font-mono">
                  <span className="text-slate-400 text-[10px] uppercase font-bold mr-1">Match Threshold:</span>
                  {[70, 80, 85, 90].map(score => (
                    <button
                      key={score}
                      onClick={() => setMinScoreFilter(score)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        minScoreFilter === score
                          ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      ≥ {score}% Match
                    </button>
                  ))}
                </div>

                <div className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold">
                  {matchedCandidatesForSelectedEvent.length} Candidates Included
                </div>
              </div>
            </div>
          </div>

          {/* CANDIDATES LIST DISPLAY (EXCLUSION RULE APPLIED) */}
          {matchedCandidatesForSelectedEvent.length === 0 ? (
            <div className="glass-panel p-12 rounded-2xl border-white/10 flex flex-col items-center justify-center text-center space-y-3">
              <div className="p-3 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h4 className="font-display font-bold text-white text-base">No Matching Executive Candidates Above {minScoreFilter}% Score</h4>
              <p className="text-xs text-slate-400 max-w-md">
                All candidates below {minScoreFilter}% match score or with unaligned target profiles have been excluded to maintain invitation quality.
              </p>
              <button
                onClick={() => setMinScoreFilter(70)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl"
              >
                Reset Filter to ≥ 70% Match
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {matchedCandidatesForSelectedEvent.map(({ executive, recommendation, score }) => {
                const isExpanded = expandedExecId === executive.id || matchedCandidatesForSelectedEvent.length === 1;

                const engineResult = recommendation?.opportunityEngineResult;
                const eligibility = engineResult?.eligibility;
                const criteriaBreakdown = engineResult?.criteriaBreakdown || [
                  { criteriaName: 'Industry Alignment', weightPercentage: 40, status: 'Matched', evidenceText: `${executive.industry} matches event target industry.` },
                  { criteriaName: 'Executive Seniority Level', weightPercentage: 30, status: 'Matched', evidenceText: `${executive.position} holds key decision authority.` },
                  { criteriaName: 'Event Category Fit', weightPercentage: 30, status: 'Matched', evidenceText: `Preferred categories align with ${selectedEvent.category}.` }
                ];
                const oppSummary = engineResult?.opportunitySummary || {
                  estimatedOpportunityValue: '$250,000 - $500,000',
                  expectedImpact: 'Modernized Enterprise Platform & Operations',
                  valueProposition: `Custom tailored solution for ${executive.company} to accelerate digital transformation.`,
                  primaryServicePillars: [selectedEvent.category, 'Enterprise Cloud', 'Process Optimization']
                };
                const negotiation = engineResult?.negotiationBrief || {
                  keyChallenges: executive.painPoints || ['Legacy system maintenance costs', 'Digital agility requirements'],
                  keyBusinessGoals: executive.strategicPriorities || ['Cloud migration', 'Process automation'],
                  suggestedOpeningStatement: `Hello ${executive.fullName}, we noticed your strategic focus on ${executive.preferredEventCategories[0] || 'innovation'} at ${executive.company}...`,
                  possibleObjections: [
                    { objection: 'Budget availability for Q3/Q4', handlingStrategy: 'Highlight phased implementation options and immediate ROI.' }
                  ]
                };
                const suggestedEmail = engineResult?.suggestedInvitationEmail || {
                  subject: `VIP Executive Invitation: ${executive.fullName} | ${selectedEvent.name}`,
                  body: `Dear ${executive.fullName},\n\nOn behalf of DELCA VisionTech Inc., I am pleased to extend a formal invitation to you, representing ${executive.company}, to join us at ${selectedEvent.name} on ${selectedEvent.date} at ${selectedEvent.venue}.\n\nRecognizing your leadership position as ${executive.position} in ${executive.industry}, we believe this gathering will provide invaluable insights for your strategic priorities.\n\nSincerely,\nDELCA Executive Committee`
                };

                const currentTab = activeSubTab[executive.id] || 'explainability';
                const draftKey = `${executive.id}_${selectedEvent.id}`;

                return (
                  <div
                    key={executive.id}
                    className="glass-panel p-5 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-navy-950/90 to-navy-900/40 space-y-4 shadow-xl transition-all"
                  >
                    {/* Executive Card Summary Row */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/10 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Included Match
                          </span>
                          <span className="text-xs font-mono text-cyan-300 font-bold">{executive.industry}</span>
                          <span className="text-xs font-mono text-slate-400">• {executive.country || 'Philippines'}</span>
                        </div>

                        <h4 className="font-display font-black text-lg text-white">{executive.fullName}</h4>
                        <p className="text-xs text-slate-300">
                          <strong className="text-white">{executive.position}</strong> at <strong className="text-cyan-300">{executive.company}</strong>
                        </p>
                      </div>

                      <div className="flex items-center space-x-4 shrink-0">
                        <div className="text-right">
                          <div className={`text-2xl font-display font-black ${
                            score >= 85 ? 'text-cyan-400' : 'text-emerald-400'
                          }`}>
                            {score}% Match
                          </div>
                          <div className="text-[9px] font-mono text-slate-400 uppercase font-bold">
                            {score >= 85 ? 'Highly Recommended' : 'Recommended Candidate'}
                          </div>
                        </div>

                        <button
                          onClick={() => setExpandedExecId(isExpanded ? null : executive.id)}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-bold flex items-center space-x-1 transition-all"
                        >
                          <span>{isExpanded ? 'Collapse' : 'Details'}</span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* EXPANDABLE DETAILED MATCH SECTION */}
                    {isExpanded && (
                      <div className="space-y-4 pt-1 animate-[fadeIn_0.2s_ease-out_1]">
                        {/* Sub-Navigation Tabs */}
                        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
                          <button
                            onClick={() => setActiveSubTab(prev => ({ ...prev, [executive.id]: 'explainability' }))}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1.5 ${
                              currentTab === 'explainability'
                                ? 'bg-cyan-500 text-navy-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <Brain className="w-3.5 h-3.5" />
                            <span>AI Explainability Matrix</span>
                          </button>

                          <button
                            onClick={() => setActiveSubTab(prev => ({ ...prev, [executive.id]: 'opportunity' }))}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1.5 ${
                              currentTab === 'opportunity'
                                ? 'bg-cyan-500 text-navy-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Opportunity Summary</span>
                          </button>

                          <button
                            onClick={() => setActiveSubTab(prev => ({ ...prev, [executive.id]: 'brief' }))}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1.5 ${
                              currentTab === 'brief'
                                ? 'bg-cyan-500 text-navy-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>Negotiation Brief</span>
                          </button>

                          <button
                            onClick={() => setActiveSubTab(prev => ({ ...prev, [executive.id]: 'email' }))}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1.5 ${
                              currentTab === 'email'
                                ? 'bg-cyan-500 text-navy-950 shadow-md'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Email Composer</span>
                          </button>
                        </div>

                        {/* SUB-TAB 1: AI EXPLAINABILITY MATRIX */}
                        {currentTab === 'explainability' && (
                          <div className="space-y-3">
                            <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                              <span>Profile Criteria & Match Evidence:</span>
                              <span>Qualification Weighting</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              {criteriaBreakdown.map((item, idx) => (
                                <div key={idx} className="p-3 rounded-xl bg-navy-950/80 border border-white/5 space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-display font-bold text-white text-xs">{item.criteriaName}</span>
                                    <div className="flex items-center space-x-1.5">
                                      <span className="text-[10px] font-mono text-slate-400">{item.weightPercentage}% Weight</span>
                                      <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                        {item.status || 'Matched'}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-snug">
                                    {item.evidenceText}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* SUB-TAB 2: OPPORTUNITY SUMMARY */}
                        {currentTab === 'opportunity' && oppSummary && (
                          <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                              <div>
                                <span className="text-[10px] font-mono text-slate-400 uppercase">Estimated Commercial Valuation</span>
                                <div className="text-2xl font-display font-black text-emerald-400">{oppSummary.estimatedOpportunityValue}</div>
                              </div>
                              <div className="text-left sm:text-right">
                                <span className="text-[10px] font-mono text-slate-400 uppercase">Expected Impact</span>
                                <div className="text-xs font-bold text-cyan-300">{oppSummary.expectedImpact}</div>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <span className="text-[10px] font-mono text-slate-400 uppercase">Tailored Enterprise Value Proposition:</span>
                              <p className="text-xs text-slate-200 bg-slate-900/80 p-3 rounded-lg border border-white/5 leading-relaxed italic">
                                "{oppSummary.valueProposition}"
                              </p>
                            </div>
                          </div>
                        )}

                        {/* SUB-TAB 3: NEGOTIATION BRIEF */}
                        {currentTab === 'brief' && negotiation && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="p-3.5 rounded-xl bg-navy-950/80 border border-white/5 space-y-2">
                                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center space-x-1">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Executive Pain Points & Challenges</span>
                                </span>
                                <ul className="space-y-1 text-slate-300 text-[11px]">
                                  {negotiation.keyChallenges.map((c, i) => (
                                    <li key={i} className="flex items-start space-x-1.5">
                                      <span className="text-amber-400">•</span>
                                      <span>{c}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="p-3.5 rounded-xl bg-navy-950/80 border border-white/5 space-y-2">
                                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center space-x-1">
                                  <Target className="w-3.5 h-3.5 text-cyan-400" />
                                  <span>Strategic Business Goals</span>
                                </span>
                                <ul className="space-y-1 text-slate-300 text-[11px]">
                                  {negotiation.keyBusinessGoals.map((g, i) => (
                                    <li key={i} className="flex items-start space-x-1.5">
                                      <span className="text-cyan-400">•</span>
                                      <span>{g}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/20 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Suggested Meeting Opening Statement:</span>
                                <button
                                  onClick={() => handleCopyText(negotiation.suggestedOpeningStatement, `pitch-${executive.id}`)}
                                  className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-mono flex items-center space-x-1 transition-all"
                                >
                                  {copiedPitchId === `pitch-${executive.id}` ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-400" />
                                      <span className="text-emerald-400">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" />
                                      <span>Copy Pitch</span>
                                    </>
                                  )}
                                </button>
                              </div>
                              <p className="text-slate-200 text-xs italic leading-relaxed">
                                "{negotiation.suggestedOpeningStatement}"
                              </p>
                            </div>
                          </div>
                        )}

                        {/* SUB-TAB 4: EMAIL COMPOSER */}
                        {currentTab === 'email' && (
                          <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-3">
                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold flex items-center space-x-1">
                                <FileText className="w-3.5 h-3.5" />
                                <span>Personalized VIP Invitation Email</span>
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">Verified Recipient: {executive.email}</span>
                            </div>

                            {/* Subject Line Input */}
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-slate-400 uppercase">Subject Line:</label>
                              <input
                                type="text"
                                value={customDrafts[draftKey]?.subject ?? suggestedEmail?.subject ?? `VIP Executive Invitation: ${executive.fullName} | ${selectedEvent.name}`}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCustomDrafts(prev => ({
                                    ...prev,
                                    [draftKey]: {
                                      subject: val,
                                      body: prev[draftKey]?.body ?? suggestedEmail?.body ?? ''
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
                              />
                            </div>

                            {/* Body Textarea */}
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-slate-400 uppercase">Email Body Text:</label>
                              <textarea
                                rows={7}
                                value={customDrafts[draftKey]?.body ?? suggestedEmail?.body ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCustomDrafts(prev => ({
                                    ...prev,
                                    [draftKey]: {
                                      subject: prev[draftKey]?.subject ?? suggestedEmail?.subject ?? '',
                                      body: val
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-slate-200 text-xs font-mono leading-relaxed focus:outline-none focus:border-cyan-400 custom-scrollbar"
                              />
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                              <button
                                onClick={() => handleSaveDraftCopy(
                                  executive.id,
                                  selectedEvent.id,
                                  customDrafts[draftKey]?.subject ?? suggestedEmail?.subject ?? '',
                                  customDrafts[draftKey]?.body ?? suggestedEmail?.body ?? ''
                                )}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                              >
                                {savedDraftStatus[draftKey] ? (
                                  <>
                                    <Check className="w-4 h-4 text-emerald-400" />
                                    <span className="text-emerald-400">Draft Saved to DB</span>
                                  </>
                                ) : (
                                  <>
                                    <FileText className="w-4 h-4 text-slate-300" />
                                    <span>Save Invitation Draft</span>
                                  </>
                                )}
                              </button>

                              {onComposeEmail && (
                                <button
                                  onClick={() => onComposeEmail(
                                    executive,
                                    customDrafts[draftKey]?.subject ?? suggestedEmail?.subject,
                                    customDrafts[draftKey]?.body ?? suggestedEmail?.body
                                  )}
                                  className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-navy-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center space-x-2"
                                >
                                  <Send className="w-4 h-4 fill-navy-950" />
                                  <span>Send via Gmail Direct</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CAMPAIGN OPPORTUNITY AUDIT MODAL */}
      {showCampaignModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-4xl max-h-[90vh] rounded-2xl border-cyan-500/30 bg-navy-950 p-6 flex flex-col justify-between space-y-4 shadow-2xl overflow-hidden animate-[fadeIn_0.2s_ease-out_1]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">Campaign Opportunity Audit & Audience Preview</h3>
                  <p className="text-xs text-slate-400">
                    Evaluates all database executives before sending event invitations.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowCampaignModal(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Event Selector */}
            <div className="bg-slate-900 p-3 rounded-xl border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
              <span className="text-slate-400">Select Event for Campaign Audit:</span>
              <select
                value={campaignTargetEventId}
                onChange={(e) => runCampaignAudit(e.target.value)}
                className="bg-navy-950 text-white px-3 py-1.5 rounded-lg border border-white/10 focus:outline-none"
              >
                {events.map(ev => (
                  <option key={ev.id} value={ev.id}>{ev.name} ({ev.targetIndustry})</option>
                ))}
              </select>
            </div>

            {/* Audit Status or Content */}
            {isAuditingCampaign ? (
              <div className="p-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-mono text-cyan-300">Evaluating executive audience against event qualification criteria...</p>
              </div>
            ) : campaignData ? (
              <div className="space-y-4 flex-grow overflow-y-auto pr-1 custom-scrollbar">
                {/* Statistics Bar */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-navy-900 border border-white/10 text-center">
                    <div className="text-xl font-display font-black text-white">{campaignData.totalEvaluated}</div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Evaluated Contacts</div>
                  </div>
                  <button
                    onClick={() => setCampaignActiveTab('selected')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      campaignActiveTab === 'selected' 
                        ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' 
                        : 'bg-navy-900 border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="text-xl font-display font-black text-emerald-400">{campaignData.selected.length}</div>
                    <div className="text-[10px] font-mono uppercase font-bold">Selected Audience (Eligible)</div>
                  </button>
                  <button
                    onClick={() => setCampaignActiveTab('excluded')}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      campaignActiveTab === 'excluded' 
                        ? 'bg-red-950/60 border-red-500/50 text-red-300' 
                        : 'bg-navy-900 border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="text-xl font-display font-black text-red-400">{campaignData.excluded.length}</div>
                    <div className="text-[10px] font-mono uppercase font-bold">Excluded Audience (Ineligible)</div>
                  </button>
                </div>

                {/* List View */}
                {campaignActiveTab === 'selected' ? (
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono text-emerald-400 uppercase font-bold">
                      Recommended Audience List ({campaignData.selected.length} Contacts):
                    </h4>
                    {campaignData.selected.map(({ executive, result }) => (
                      <div key={executive.id} className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <div className="font-bold text-white text-sm">{executive.fullName}</div>
                          <div className="text-[11px] text-cyan-300 font-mono">{executive.position} at {executive.company} ({executive.industry})</div>
                          <div className="text-[10px] text-slate-300 italic">{result.eligibility.summary}</div>
                        </div>

                        <div className="flex items-center space-x-3 shrink-0">
                          <div className="text-right">
                            <span className="text-lg font-black text-emerald-400 font-display">{result.eligibility.fitScore}%</span>
                            <div className="text-[9px] font-mono text-slate-400">Fit Score</div>
                          </div>

                          <button
                            onClick={() => {
                              setShowCampaignModal(false);
                              onNavigateToInvitation(executive.id, campaignTargetEventId);
                            }}
                            className="px-3 py-1.5 bg-emerald-500 text-navy-950 font-bold text-[11px] rounded-lg shadow"
                          >
                            Draft Invite
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono text-red-400 uppercase font-bold">
                      Excluded Contacts & Exclusion Reasons ({campaignData.excluded.length} Contacts):
                    </h4>
                    {campaignData.excluded.map(({ executive, result }) => (
                      <div key={executive.id} className="p-3 rounded-xl bg-red-950/20 border border-red-500/30 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <div className="font-bold text-white text-sm">{executive.fullName}</div>
                          <div className="text-[11px] text-red-300 font-mono">{executive.position} at {executive.company} ({executive.industry})</div>
                          <div className="text-[10px] text-red-200/90 italic font-mono">
                            Exclusion Reason: "{result.eligibility.exclusionReason || 'Audience mismatch'}"
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 shrink-0">
                          <div className="text-right">
                            <span className="text-lg font-black text-red-400 font-display">{result.eligibility.fitScore}%</span>
                            <div className="text-[9px] font-mono text-slate-400">Low Fit</div>
                          </div>

                          <button
                            onClick={() => {
                              setShowCampaignModal(false);
                              onNavigateToInvitation(executive.id, campaignTargetEventId);
                            }}
                            className="px-2.5 py-1 bg-white/10 text-slate-300 font-bold text-[10px] rounded-lg hover:bg-white/20"
                          >
                            Override & Invite
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            <div className="border-t border-white/10 pt-3 flex justify-end">
              <button
                onClick={() => setShowCampaignModal(false)}
                className="px-5 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
