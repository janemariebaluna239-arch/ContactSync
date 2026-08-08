import React, { useState } from 'react';
import { 
  User, 
  ShieldCheck, 
  Zap, 
  FileText, 
  BookOpen, 
  Send, 
  Handshake, 
  Phone, 
  ExternalLink,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Building2,
  Check
} from 'lucide-react';
import { AppStateStore, Executive, UserSession, BusinessOpportunity } from '../types';

interface DavidSalesDashboardProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
  onOpen360Profile?: (executive: Executive) => void;
  onComposeEmail?: (executive: Executive) => void;
  onScheduleMeeting?: (executive: Executive) => void;
  onOpenSuccessHandoff?: (executive: Executive, opportunity?: BusinessOpportunity) => void;
  onAddInteractionNote?: (execId: string, type: 'Note' | 'Call' | 'Meeting' | 'Email', content: string) => Promise<void>;
}

export default function DavidSalesDashboard({
  state,
  session,
  onNavigateToTab,
  onOpen360Profile,
  onComposeEmail,
  onScheduleMeeting,
  onOpenSuccessHandoff,
  onAddInteractionNote
}: DavidSalesDashboardProps) {
  const [isDispatchingEmail, setIsDispatchingEmail] = useState(false);
  const [emailDispatched, setEmailDispatched] = useState(false);
  const [callLogged, setCallLogged] = useState(false);

  // Locate Alex S. Narciso (Sun Life Philippines) in state or fallback
  const alexNarcisoExec: Executive = state.executives?.find(
    e => e.fullName.toLowerCase().includes('alex') || 
         e.fullName.toLowerCase().includes('narciso') ||
         e.company.toLowerCase().includes('sun life')
  ) || {
    id: 'EXE-015',
    fullName: 'Alex S. Narciso',
    company: 'Sun Life Philippines',
    position: 'President & CEO',
    jobTitle: 'President, Sun Life of Canada PH',
    department: 'Life Insurance Unit',
    email: 'alex.narciso@sunlife.com',
    contactNumber: '+63 2 8849 9895',
    phoneNumber: '+63 2 8849 9895',
    industry: 'Financial Services / Insurance',
    contactStatus: 'Verified',
    verificationDate: '2026-07-15',
    notes: 'Decision Maker for Sun Life PH Cloud Modernization.',
    preferredEventCategories: ['Fintech', 'Insurance AI'],
    previousEventAttendance: ['2025 Asian Leadership Forum'],
    relationshipStage: 'Proposal Sent',
    country: 'Philippines',
    linkedinProfile: 'https://linkedin.com/company/sunlifeph',
    companyWebsite: 'https://www.sunlife.com.ph',
    contactSource: 'Referral',
    assignedSalesRep: 'David Chen',
    tags: ['President', 'Life Insurance'],
    lastContactDate: '2026-08-01',
    followUpDate: '2026-08-10',
    status: 'Active' as const,
    createdAt: '2026-06-01',
    communicationPreferences: ['Email' as const, 'Phone' as const],
    interactionHistory: [],
    opportunities: [
      {
        id: 'OPP-015',
        executiveId: 'EXE-015',
        title: 'Sun Life PH Cloud ERP Modernization',
        value: 460000,
        stage: 'Proposal Sent',
        opportunityType: 'Software Licensing',
        expectedCloseDate: '2026-10-15',
        probability: 75,
        assignedTeamMember: 'David Chen',
        createdAt: '2026-06-01',
        updatedAt: '2026-07-25'
      }
    ]
  };

  const sunLifeOpportunity: BusinessOpportunity = alexNarcisoExec.opportunities?.[0] || {
    id: 'OPP-015',
    executiveId: alexNarcisoExec.id,
    title: 'Sun Life PH Cloud ERP Modernization',
    value: 460000,
    stage: 'Proposal Sent',
    opportunityType: 'Software Licensing',
    expectedCloseDate: '2026-10-15',
    probability: 75,
    assignedTeamMember: 'David Chen',
    createdAt: '2026-06-01',
    updatedAt: '2026-07-25'
  };

  const handleDispatchAIEmail = () => {
    setIsDispatchingEmail(true);
    setTimeout(async () => {
      setIsDispatchingEmail(false);
      setEmailDispatched(true);
      if (onAddInteractionNote && alexNarcisoExec.id) {
        await onAddInteractionNote(
          alexNarcisoExec.id, 
          'Email', 
          'Dispatched AI Proposal Email with Auto DPA Privacy Notice to Alex S. Narciso (Sun Life PH).'
        );
      }
    }, 1000);
  };

  const handleLogQuickCall = async () => {
    setCallLogged(true);
    if (onAddInteractionNote && alexNarcisoExec.id) {
      await onAddInteractionNote(
        alexNarcisoExec.id,
        'Call',
        'Outbound executive call logged with Alex S. Narciso regarding Q3/Q4 Modernization Funds.'
      );
    }
  };

  return (
    <div className="space-y-6 text-slate-100 font-mono pb-8 max-w-7xl mx-auto">
      
      {/* HEADER BAR: David Chen (VP Commercial Sales) | Portfolio Access: SCOPED (RA 10173 Compliant) */}
      <div className="bg-navy-950 border border-white/20 rounded-xl p-4 shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-white tracking-wide text-sm sm:text-base">
              David Chen (VP Commercial Sales)
            </span>
            <span className="text-slate-500 font-mono">|</span>
            <span className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Portfolio Access: SCOPED (RA 10173 Compliant)</span>
            </span>
          </div>
        </div>

        {onNavigateToTab && (
          <button
            onClick={() => onNavigateToTab('opportunities')}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-mono transition-all cursor-pointer flex items-center space-x-1"
          >
            <span>View All Deals</span>
            <ExternalLink className="w-3 h-3 text-cyan-400" />
          </button>
        )}
      </div>

      {/* TOP METRICS KPI ROW (GRID OF 4 BOXED WIREFRAME CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* BOX 1: ASSIGNED PIPELINE */}
        <div className="bg-navy-950/90 border border-white/15 rounded-xl p-4 shadow-xl flex flex-col justify-between space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/10 pb-1.5">
            [ ASSIGNED PIPELINE ]
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight py-1">
            $460,000
          </div>
          <div className="text-[10px] text-cyan-400 font-mono">
            Commercial Portfolio
          </div>
        </div>

        {/* BOX 2: ACTIVE OPPORTUNITY */}
        <div className="bg-navy-950/90 border border-white/15 rounded-xl p-4 shadow-xl flex flex-col justify-between space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/10 pb-1.5">
            [ ACTIVE OPPORTUNITY ]
          </div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono text-cyan-300 tracking-tight py-1 truncate">
            Sun Life PH
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            Stage: Proposal Sent (75%)
          </div>
        </div>

        {/* BOX 3: AVG AI READINESS */}
        <div className="bg-navy-950/90 border border-white/15 rounded-xl p-4 shadow-xl flex flex-col justify-between space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/10 pb-1.5">
            [ AVG AI READINESS ]
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tracking-tight py-1">
            97% <span className="text-xs font-normal text-slate-300">(Leader)</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono">
            High Tech Adoption Score
          </div>
        </div>

        {/* BOX 4: HIGH-INTENT ALERTS (TODAY) */}
        <div className="bg-navy-950/90 border border-amber-500/30 rounded-xl p-4 shadow-xl flex flex-col justify-between space-y-2">
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-widest border-b border-white/10 pb-1.5">
            [ HIGH-INTENT ALERTS (TODAY) ]
          </div>
          <div className="text-xl sm:text-2xl font-extrabold font-mono text-amber-400 tracking-tight py-1 flex items-center space-x-1.5">
            <Zap className="w-5 h-5 text-amber-400 fill-amber-400/20 shrink-0" />
            <span>2 Action Required</span>
          </div>
          <div className="text-[10px] text-amber-300 font-mono">
            Buyer Intent Surging
          </div>
        </div>

      </div>

      {/* MIDDLE SECTION 1: TWO COLUMNS (ASSIGNED ACCOUNT DOSSIER & REAL-TIME BUYER INTENT FEED) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: ASSIGNED ACCOUNT DOSSIER (Sun Life Philippines) */}
        <div className="bg-navy-950/90 border border-white/20 rounded-xl p-5 shadow-2xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 border-b border-white/15 pb-3">
              <span className="text-lg">🎯</span>
              <h3 className="font-bold font-mono text-white text-sm sm:text-base tracking-tight">
                ASSIGNED ACCOUNT DOSSIER (Sun Life Philippines)
              </h3>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm font-mono text-slate-200 leading-relaxed pl-2">
              <li className="flex items-start space-x-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>
                  <strong className="text-white">Key Executive:</strong> Alex S. Narciso (Decision Maker)
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>
                  <strong className="text-white">Tech Stack:</strong> AWS | Microsoft Dynamics 365 | Workday
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>
                  <strong className="text-white">Verified Budget:</strong> Approved Q3/Q4 Modernization Funds
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>
                  <strong className="text-white">Deal Stage:</strong> Proposal Sent ($460k / 75% Win Prob)
                </span>
              </li>
            </ul>
          </div>

          {/* ACTION BUTTONS ROW */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
            {onOpen360Profile && (
              <button
                onClick={() => onOpen360Profile(alexNarcisoExec)}
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-mono text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shadow-md"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>[ 📖 View Full 360° Dossier ]</span>
              </button>
            )}

            {onComposeEmail && (
              <button
                onClick={() => onComposeEmail(alexNarcisoExec)}
                className="px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shadow-md"
              >
                <Send className="w-3.5 h-3.5 text-cyan-400" />
                <span>[ ✉️ Send AI Invite ]</span>
              </button>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: REAL-TIME BUYER INTENT FEED */}
        <div className="bg-navy-950/90 border border-white/20 rounded-xl p-5 shadow-2xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 border-b border-white/15 pb-3">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20" />
              <h3 className="font-bold font-mono text-white text-sm sm:text-base tracking-tight">
                REAL-TIME BUYER INTENT FEED
              </h3>
            </div>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                <div className="text-cyan-300 font-semibold">
                  [10:42 AM] Alex Narciso opened proposal
                </div>
                <div className="text-slate-400 text-[11px] pl-3">
                  (Read duration: 3.4 mins)
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1">
                <div className="text-amber-300 font-semibold">
                  [09:15 AM] Re-read Actuarial AI section 3 times
                </div>
                <div className="text-amber-400/80 text-[11px] pl-3">
                  (High Interest)
                </div>
              </div>
            </div>
          </div>

          {/* RECOMMENDATION ACTION BANNER */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-bold">Action: Call Alex between 2 PM - 4 PM</span>
            </div>

            <button
              onClick={handleLogQuickCall}
              disabled={callLogged}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center space-x-1 ${
                callLogged 
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300' 
                  : 'bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold shadow-md'
              }`}
            >
              {callLogged ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Call Logged</span>
                </>
              ) : (
                <>
                  <Phone className="w-3.5 h-3.5" />
                  <span>Log Call</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* MIDDLE SECTION 2: AI OBJECTION BATTLECARDS (Pitch Preparation) */}
      <div className="bg-navy-950/90 border border-white/20 rounded-xl p-5 shadow-2xl space-y-4">
        
        <div className="flex items-center space-x-2 border-b border-white/15 pb-3">
          <span className="text-lg">💡</span>
          <h3 className="font-bold font-mono text-white text-sm sm:text-base tracking-tight">
            AI OBJECTION BATTLECARDS (Pitch Preparation)
          </h3>
        </div>

        <div className="space-y-3 font-mono text-xs sm:text-sm">
          <div className="flex items-center space-x-2 text-cyan-300 font-bold text-xs sm:text-sm pb-1">
            <span>🎯</span>
            <span>Executive Decision Style: ROI-Focused & Metric-Driven</span>
          </div>

          <div className="space-y-3 pl-2 sm:pl-4">
            
            {/* FRICTION POINT 1 */}
            <div className="space-y-1 bg-white/5 border border-white/10 rounded-lg p-3">
              <div className="text-slate-200">
                <strong className="text-amber-300">• Friction Point:</strong> "Legacy process bottlenecks during migration"
              </div>
              <div className="text-cyan-300 pl-4 text-xs sm:text-sm leading-relaxed">
                └─► <strong className="text-white">Pitch Talk Track:</strong> "Highlight DELCA Cloud ERP zero-downtime actuarial integration metrics."
              </div>
            </div>

            {/* FRICTION POINT 2 */}
            <div className="space-y-1 bg-white/5 border border-white/10 rounded-lg p-3">
              <div className="text-slate-200">
                <strong className="text-amber-300">• Friction Point:</strong> "IFRS 17 Data Compliance Concerns"
              </div>
              <div className="text-cyan-300 pl-4 text-xs sm:text-sm leading-relaxed">
                └─► <strong className="text-white">Pitch Talk Track:</strong> "Present automated underwriting and data pipeline case study."
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* BOTTOM SECTION: 1-CLICK EXECUTION HUB */}
      <div className="bg-navy-950/90 border border-white/20 rounded-xl p-5 shadow-2xl space-y-4">
        
        <div className="flex items-center space-x-2 border-b border-white/15 pb-3">
          <span className="text-lg">🚀</span>
          <h3 className="font-bold font-mono text-white text-sm sm:text-base tracking-tight">
            1-CLICK EXECUTION HUB
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          
          {/* BUTTON 1: Dispatch AI Email w/ Auto DPA Privacy Notice */}
          <button
            onClick={handleDispatchAIEmail}
            disabled={isDispatchingEmail}
            className={`px-4 py-2.5 rounded-lg border font-mono text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 shadow-lg ${
              emailDispatched
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-white/10 hover:bg-white/20 border-white/25 text-white'
            }`}
          >
            <Send className="w-4 h-4 text-cyan-400" />
            <span>
              {isDispatchingEmail 
                ? 'Transmitting DPA Notice Email...' 
                : emailDispatched 
                ? '[ ✓ Email Dispatched w/ DPA Notice ]' 
                : '[ ✉️ Dispatch AI Email w/ Auto DPA Privacy Notice ]'}
            </span>
          </button>

          {/* BUTTON 2: Trigger Handoff to Customer Success */}
          {onOpenSuccessHandoff && (
            <button
              onClick={() => onOpenSuccessHandoff(alexNarcisoExec, sunLifeOpportunity)}
              className="px-4 py-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold transition-all cursor-pointer flex items-center space-x-2 shadow-lg"
            >
              <Handshake className="w-4 h-4 text-amber-400" />
              <span>[ 🤝 Trigger Handoff to Customer Success ]</span>
            </button>
          )}

        </div>

      </div>

    </div>
  );
}
