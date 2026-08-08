import React, { useState, useMemo } from 'react';
import { 
  Shield, 
  Activity, 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  BarChart2, 
  Server, 
  TrendingUp, 
  FileText, 
  RefreshCw, 
  Layers, 
  Briefcase, 
  Sparkles, 
  ArrowRight, 
  ChevronRight, 
  Lock, 
  Zap, 
  Award, 
  UserCheck, 
  Calendar,
  HelpCircle,
  Eye,
  Check,
  Building,
  Headphones,
  CheckSquare
} from 'lucide-react';
import { AppStateStore, UserSession, Executive } from '../types';

interface CarlosCsOperationsViewProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
}

export default function CarlosCsOperationsView({ state, session, onNavigateToTab }: CarlosCsOperationsViewProps) {
  // 5 Specific Sidebar Sections
  const [activeSection, setActiveSection] = useState<
    'health_overview' | 'managed_accounts' | 'implementation_trackers' | 'retention_expansion' | 'compliance_privacy'
  >('health_overview');

  // Dynamic extraction of deals transferred by David Chen or in CS Stage
  const dynamicHandoffs = useMemo(() => {
    return state.executives.filter(exec => {
      const hasHandoffNote = exec.interactionHistory?.some(i => 
        i.content.includes('HANDOFF') || i.content.includes('Carlos Mendez') || i.content.includes('David Chen')
      );
      const hasTransferredOpp = exec.opportunities?.some(o => 
        (o.stage as string).includes('CS Transferred') || 
        (o.stage as string).includes('Transferred') ||
        o.stage === 'Closed Won' ||
        o.stage === 'Closed'
      );
      return hasHandoffNote || hasTransferredOpp;
    }).map(exec => {
      const handoffNote = exec.interactionHistory?.find(i => 
        i.content.includes('HANDOFF') || i.content.includes('Carlos Mendez')
      );
      const opp = exec.opportunities?.find(o => 
        (o.stage as string).includes('Transferred') || 
        o.stage === 'Closed / CS Transferred' ||
        o.stage === 'Closed Won'
      ) || exec.opportunities?.[0];
      
      return {
        id: `HANDOFF-DYN-${exec.id}`,
        company: exec.company,
        executiveName: exec.fullName,
        salesRep: 'David Chen (Sales VP)',
        transferredAt: handoffNote?.timestamp ? new Date(handoffNote.timestamp).toISOString().replace('T', ' ').slice(0, 19) + ' PST' : new Date().toISOString().split('T')[0] + ' 12:00:00 PST',
        journeyPreferences: [
          `Contract Scope: ${opp?.title || 'Enterprise Solutions Suite'}`,
          `Value: $${(opp?.value || 750000).toLocaleString()}`,
          `Sponsor: ${exec.fullName} (${exec.position || exec.jobTitle})`,
          `Handoff Summary: ${handoffNote?.content ? handoffNote.content.replace(/\[SUCCESS HANDOFF COMPLETED TO CUSTOMER SUCCESS\]\n?/, '') : 'Deal transferred from David Chen to Carlos Mendez for CS Onboarding & Implementation.'}`
        ],
        status: 'Synced to CS Operations'
      };
    });
  }, [state.executives]);

  // Automated Sales-to-Success Handoff Logs State
  const [handoffLogs, setHandoffLogs] = useState([
    {
      id: 'HANDOFF-2026-001',
      company: 'BDO Unibank',
      executiveName: 'Nestor V. Tan',
      salesRep: 'David Chen (Sales)',
      transferredAt: '2026-08-02 11:20:00 PST',
      journeyPreferences: [
        'Prefers morning briefing digests (8:30 AM PST)',
        'Focus area: Core Banking AI Fraud Detection & Executive Security',
        'Key Stakeholders: CIO Office + Risk Committee',
        'Seminar Preference: Wants quarterly hands-on AI workshops for 30 VP-level directors'
      ],
      status: 'Synced to CS Operations'
    },
    {
      id: 'HANDOFF-2026-002',
      company: 'Ayala Land, Inc.',
      executiveName: 'Anna Ma. Margarita B. Dy',
      salesRep: 'David Chen (Sales)',
      transferredAt: '2026-07-28 15:45:10 PST',
      journeyPreferences: [
        'Prefers direct WhatsApp / VIP Portal communications',
        'Focus area: Smart Building IoT Analytics & Sustainability AI',
        'Key Stakeholders: Sustainability Board & Property Mgmt Lead',
        'Training Note: Requested additional VIP executive seminar on ESG AI Compliance'
      ],
      status: 'Synced to CS Operations'
    }
  ]);

  // Combined Handoff Logs
  const allHandoffLogs = useMemo(() => {
    const existingCompanies = new Set(dynamicHandoffs.map(d => d.company.toLowerCase()));
    const remainingStatic = handoffLogs.filter(s => !existingCompanies.has(s.company.toLowerCase()));
    return [...dynamicHandoffs, ...remainingStatic];
  }, [dynamicHandoffs, handoffLogs]);

  // Managed accounts filtering
  const managedAccounts = state.executives.filter(exec => 
    exec.healthStatus === 'Thriving' || 
    exec.healthStatus === 'Moderate' ||
    (exec.opportunities && exec.opportunities.some(o => 
      o.stage === 'Closed' || 
      (o.stage as string) === 'Won' || 
      (o.stage as string) === 'Closed-Won' ||
      (o.stage as string) === 'Closed Won' ||
      (o.stage as string).includes('CS Transferred') ||
      (o.stage as string).includes('Transferred')
    )) ||
    (exec.interactionHistory && exec.interactionHistory.some(i => 
      i.content.includes('HANDOFF') || i.content.includes('Carlos Mendez')
    ))
  );

  // Renewal & Expansion Alerts State
  const [renewalAlerts, setRenewalAlerts] = useState([
    {
      id: 'RNW-01',
      company: 'BDO Unibank',
      renewalDays: 120,
      readiness: 'High Upsell Readiness',
      note: 'Client expressed interest in expanding AI Fraud Detection module to 15 regional hubs.',
      suggestedModule: 'Enterprise Fraud Intelligence Pack'
    },
    {
      id: 'RNW-02',
      company: 'Ayala Land, Inc.',
      renewalDays: 85,
      readiness: 'Ready for Seminar Add-On',
      note: 'SOW notes indicate request for 2 additional executive training seminars on AI ESG Reporting.',
      suggestedModule: 'Executive Seminar & Board Advisory Pass'
    }
  ]);

  // Support Tickets & SLA Logs State
  const [supportTickets] = useState([
    { id: 'TCK-801', account: 'BDO Unibank', issue: 'SSO Authentication Latency', priority: 'Medium', sla: '99.2% Met', status: 'Resolved' },
    { id: 'TCK-802', account: 'Ayala Land', issue: 'Custom Dashboard Export Request', priority: 'Low', sla: '100% Met', status: 'In Progress' },
    { id: 'TCK-803', account: 'JG Summit', issue: 'API Webhook Synchronization', priority: 'High', sla: '98.5% Met', status: 'Under Review' }
  ]);

  // DPA Data-Subject Request Flow State for Carlos
  const [csDpaRequests, setCsDpaRequests] = useState([
    {
      id: 'DSR-CS-001',
      contactName: 'Nestor V. Tan',
      company: 'BDO Unibank',
      requestType: 'Data Accuracy & Title Verification',
      lastUpdated: '2026-08-06 14:30:22 PST',
      updatedBy: 'Client Self-Service Portal (Verified ID)',
      confirmedBy: 'Sarah Jenkins (DPA Compliance Officer)',
      dealSignOffStatus: 'Confirmed & Active Contract',
      verificationBadge: 'Verified & DPA Compliant'
    },
    {
      id: 'DSR-CS-002',
      contactName: 'Anna Ma. Margarita B. Dy',
      company: 'Ayala Land',
      requestType: 'Contact Channel Preference Update',
      lastUpdated: '2026-08-04 09:12:05 PST',
      updatedBy: 'Executive Assistant (Authorized)',
      confirmedBy: 'Carlos Mendoza (CS Operations)',
      dealSignOffStatus: 'Active Implementation Stage 4',
      verificationBadge: 'Verified & DPA Compliant'
    }
  ]);

  // Uneditable Read-Only Event Logistics Data
  const eventLogisticsChecklist = [
    { task: 'VIP Executive Venue Reservation (Shangri-La Fort)', completed: true, verifiedBy: 'Elena Rostova (Event Ops)' },
    { task: 'Executive Catering & Dietary Profiles Confirmed', completed: true, verifiedBy: 'Elena Rostova (Event Ops)' },
    { task: 'C-Suite Security Badges & Access Passes Printed', completed: true, verifiedBy: 'Sarah Jenkins (Admin)' },
    { task: 'AI Executive Swag & Welcome Briefings Packaged', completed: false, verifiedBy: 'Pending Event Ops Sign-off' },
    { task: 'Audio-Visual & Live Translator Setup Tested', completed: true, verifiedBy: 'Tech Ops Team' }
  ];

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-12 animate-[fadeIn_0.3s_ease-out_1]">
      
      {/* HEADER BANNER FORMAT */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 border-2 border-emerald-500/40 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest">
            <Briefcase className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>DELCA VisionTech | Customer Success Portal</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight flex items-center gap-2">
            📂 CARLOS MENDOZA — CS OPERATIONS DASHBOARD
          </h1>
          <p className="text-slate-300 text-xs font-mono">
            Post-Sale Continuity • Account Health & Retention • DPA Compliant Execution
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-navy-900/90 border border-emerald-500/30 px-4 py-2.5 rounded-xl shrink-0">
          <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-bold text-sm">
            CM
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>👤 Carlos Mendoza</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">CS LEAD</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Customer Success Operations</div>
          </div>
        </div>
      </div>

      {/* ✅ NEW POST-SALE METRICS BAR (REPLACING SALES PIPELINES & MARKETING SCORES) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Account Health Index */}
        <div className="bg-navy-900/90 border border-emerald-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Account Health Index</div>
          <div className="text-xl font-bold font-display text-emerald-300 mt-1 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>95 / 100</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-1 font-bold">🟢 Thriving - System Live</div>
        </div>

        {/* Implementation Milestone */}
        <div className="bg-navy-900/90 border border-cyan-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Implementation Milestone</div>
          <div className="text-xl font-bold font-display text-cyan-300 mt-1 flex items-center space-x-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <span>Stage 4 / 5</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">Data Migration Complete</div>
        </div>

        {/* CSAT Score */}
        <div className="bg-navy-900/90 border border-purple-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">CSAT Score</div>
          <div className="text-xl font-bold font-display text-purple-300 mt-1 flex items-center space-x-2">
            <Award className="w-5 h-5 text-purple-400" />
            <span>4.8 / 5.0</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-1">Last Survey: Q2 Audit</div>
        </div>

        {/* Renewal & Expansion Status */}
        <div className="bg-navy-900/90 border border-amber-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Renewal & Expansion Status</div>
          <div className="text-xl font-bold font-display text-amber-300 mt-1 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <span>120 Days</span>
          </div>
          <div className="text-[10px] text-amber-400 font-mono mt-1 font-bold">High Upsell Readiness</div>
        </div>

      </div>

      {/* MAIN CARLOS CS SIDEBAR & CONTENT CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR NAVIGATION (STRICTLY 5 DIRECTORIES) */}
        <div className="lg:col-span-3 space-y-2 bg-navy-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl h-fit">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold pb-2 border-b border-white/10">
            📂 CS DIRECTORY NAVIGATION
          </div>

          <div className="space-y-1.5 pt-1">
            
            {/* Directory 1 */}
            <button
              onClick={() => setActiveSection('health_overview')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeSection === 'health_overview'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🏠</span>
              <span className="truncate">1. Account Health Overview</span>
            </button>

            {/* Directory 2 */}
            <button
              onClick={() => setActiveSection('managed_accounts')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeSection === 'managed_accounts'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>👥</span>
              <span className="truncate">2. Managed Accounts</span>
            </button>

            {/* Directory 3 */}
            <button
              onClick={() => setActiveSection('implementation_trackers')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeSection === 'implementation_trackers'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>⚙️</span>
              <span className="truncate">3. Implementation & Trackers</span>
            </button>

            {/* Directory 4 */}
            <button
              onClick={() => setActiveSection('retention_expansion')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeSection === 'retention_expansion'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🔄</span>
              <span className="truncate">4. Retention & Expansion</span>
            </button>

            {/* Directory 5 */}
            <button
              onClick={() => setActiveSection('compliance_privacy')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeSection === 'compliance_privacy'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🛡️</span>
              <span className="truncate">5. Compliance & Privacy</span>
            </button>

          </div>
        </div>

        {/* MAIN VIEW CONTENT PANEL */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* SECTION 1: ACCOUNT HEALTH OVERVIEW */}
          {activeSection === 'health_overview' && (
            <div className="space-y-5 animate-[fadeIn_0.2s_ease-out_1]">
              
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>CSAT & NPS Score Trends (Active Client Base)</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Macro Account Stability View
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Overall CSAT Rating</div>
                    <div className="text-2xl font-bold font-display text-emerald-300">4.8 / 5.0</div>
                    <div className="text-[10px] text-emerald-400 font-mono">↑ +0.3 vs Q1 baseline</div>
                  </div>

                  <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Net Promoter Score (NPS)</div>
                    <div className="text-2xl font-bold font-display text-cyan-300">+72 NPS</div>
                    <div className="text-[10px] text-cyan-400 font-mono">Promoters: 88% C-Suite</div>
                  </div>

                  <div className="bg-navy-950 p-4 rounded-xl border border-white/5 space-y-1">
                    <div className="text-[10px] text-slate-400 font-mono uppercase">Executive User Adoption</div>
                    <div className="text-2xl font-bold font-display text-purple-300">88.4%</div>
                    <div className="text-[10px] text-purple-400 font-mono">Active Monthly Login Rate</div>
                  </div>
                </div>
              </div>

              {/* System Uptime & Adoption Status */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
                <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                  <Server className="w-4 h-4 text-cyan-400" />
                  <span>System Uptime & Live Feature Adoption Status</span>
                </h3>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300">BDO Unibank ERP Integration Uptime</span>
                      <span className="text-emerald-400 font-bold">99.98% Live</span>
                    </div>
                    <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-white/5">
                      <div className="bg-emerald-400 h-2 rounded-full" style={{ width: '99.98%' }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-300">Ayala Land C-Suite Mobile Dashboard Sync</span>
                      <span className="text-cyan-400 font-bold">96.5% Operational</span>
                    </div>
                    <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-white/5">
                      <div className="bg-cyan-400 h-2 rounded-full" style={{ width: '96.5%' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Critical Account Risk Alerts */}
              <div className="bg-navy-900/90 border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-3">
                <div className="text-xs font-mono font-extrabold text-amber-400 uppercase tracking-widest flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Critical Account Risk & Renewal Flags</span>
                </div>

                <div className="space-y-2">
                  <div className="bg-amber-950/30 border border-amber-500/30 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white font-display">Metrobank Group:</span>
                      <span className="text-slate-300 ml-2">License Renewal in 45 Days • Requires C-Suite Health Check</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">Action Required</span>
                  </div>

                  <div className="bg-navy-950 border border-white/10 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white font-display">Fast Distribution Corp:</span>
                      <span className="text-slate-300 ml-2 font-mono">Requested 2 additional staff training workshops on AI Supply Chain</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold">Scheduled</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* SECTION 2: MANAGED ENTERPRISE ACCOUNTS */}
          {activeSection === 'managed_accounts' && (
            <div className="space-y-5 animate-[fadeIn_0.2s_ease-out_1]">
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold font-display text-white">Owned Accounts Directory (Closed-Won Only)</h3>
                    <p className="text-xs text-slate-400 font-mono">Strictly isolated to active, onboarded enterprise clients.</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-mono text-xs font-bold">
                    {managedAccounts.length} Active Accounts
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {managedAccounts.map(exec => (
                    <div key={exec.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-3 hover:border-emerald-500/40 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-white text-sm font-display">{exec.fullName}</div>
                          <div className="text-xs text-cyan-300 font-mono">{exec.company} • {exec.position}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                          Closed-Won
                        </span>
                      </div>

                      <div className="text-xs font-mono space-y-1 text-slate-300 bg-navy-900 p-2.5 rounded-lg border border-white/5">
                        <div><strong>CS Health:</strong> <span className="text-emerald-400">Thriving (95/100)</span></div>
                        <div><strong>Contact Email:</strong> <span className="text-slate-400">{exec.email}</span></div>
                        <div><strong>Phone:</strong> <span className="text-slate-400">{exec.contactNumber}</span></div>
                      </div>

                      <div className="text-[11px] text-slate-300 font-mono italic">
                        "{exec.notes || 'Post-sale onboarding active. Client key stakeholders engaged.'}"
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: IMPLEMENTATION & SUPPORT TRACKERS */}
          {activeSection === 'implementation_trackers' && (
            <div className="space-y-5 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* ERP Deployment Timelines */}
              <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Active ERP & Software Deployment Timelines</span>
                </h3>

                <div className="space-y-4">
                  <div className="bg-navy-950 p-4 rounded-xl border border-white/10 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white font-display">BDO Unibank — AI Fraud Prevention Architecture</span>
                      <span className="text-cyan-300 font-mono font-bold">Stage 4 / 5 (80% Complete)</span>
                    </div>

                    <div className="grid grid-cols-5 gap-2 text-center text-[10px] font-mono">
                      <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 p-2 rounded-lg font-bold">
                        1. Kickoff ✓
                      </div>
                      <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 p-2 rounded-lg font-bold">
                        2. Integration ✓
                      </div>
                      <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 p-2 rounded-lg font-bold">
                        3. User Training ✓
                      </div>
                      <div className="bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 p-2 rounded-lg font-bold animate-pulse">
                        4. Data Migration (Active)
                      </div>
                      <div className="bg-navy-900 text-slate-500 border border-white/5 p-2 rounded-lg">
                        5. Go-Live
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Open Support Tickets & SLA Logs */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-3">
                <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                  <Headphones className="w-4 h-4 text-purple-400" />
                  <span>Open Support Tickets & Technical SLA Logs</span>
                </h3>

                <div className="overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-navy-950 text-slate-400 uppercase text-[10px]">
                      <tr>
                        <th className="p-3">Ticket ID</th>
                        <th className="p-3">Account</th>
                        <th className="p-3">Technical Issue</th>
                        <th className="p-3">SLA Status</th>
                        <th className="p-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-200">
                      {supportTickets.map(tck => (
                        <tr key={tck.id}>
                          <td className="p-3 font-bold text-cyan-300">{tck.id}</td>
                          <td className="p-3 text-white font-bold">{tck.account}</td>
                          <td className="p-3 text-slate-300">{tck.issue}</td>
                          <td className="p-3 text-emerald-400 font-bold">{tck.sla}</td>
                          <td className="p-3 text-right font-bold text-slate-300">{tck.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* UNEDITABLE READ-ONLY EVENT LOGISTICS DATA */}
              <div className="bg-navy-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs font-bold uppercase">
                    <CheckSquare className="w-4 h-4 text-amber-400" />
                    <span>Read-Only Event Logistics & VIP Execution Checklist</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold">
                    🔒 Read-Only (Event Ops Managed)
                  </span>
                </div>

                <div className="space-y-2">
                  {eventLogisticsChecklist.map((item, idx) => (
                    <div key={idx} className="bg-navy-950 p-3 rounded-xl border border-white/5 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center space-x-2.5">
                        <span className={item.completed ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                          {item.completed ? '✓' : '○'}
                        </span>
                        <span className={item.completed ? 'text-slate-200' : 'text-slate-400'}>
                          {item.task}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">Verified: {item.verifiedBy}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* SECTION 4: RETENTION & EXPANSION */}
          {activeSection === 'retention_expansion' && (
            <div className="space-y-5 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* AUTOMATED SALES-TO-SUCCESS HANDOFF LOGS */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span>Automated Sales-to-Success Handoff Logs</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Auto-Copied Executive Journey
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  When a deal is closed by sales, the system automatically transfers executive preferences logged during sales meetings directly to Carlos Mendoza to avoid asking redundant questions.
                </p>

                <div className="space-y-4">
                  {allHandoffLogs.map(log => (
                    <div key={log.id} className="bg-navy-950 border border-emerald-500/30 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-white font-display">{log.company} ({log.executiveName})</div>
                          <div className="text-[11px] text-slate-400 font-mono">Transferred by {log.salesRep} • {log.transferredAt}</div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                          {log.status}
                        </span>
                      </div>

                      <div className="bg-navy-900 p-3 rounded-lg border border-white/5 space-y-1 text-xs font-mono text-slate-300">
                        <div className="text-cyan-300 font-bold mb-1">Executive Journey & Preferences Copied:</div>
                        {log.journeyPreferences.map((pref, idx) => (
                          <div key={idx} className="flex items-center space-x-1.5 text-slate-300">
                            <span className="text-emerald-400">›</span>
                            <span>{pref}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RENEWAL & UPSELL ALERTS */}
              <div className="bg-navy-900/90 border border-amber-500/30 rounded-2xl p-5 shadow-2xl space-y-3">
                <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Automated Renewal & Module Expansion Alerts</span>
                </h3>

                <div className="space-y-3">
                  {renewalAlerts.map(alert => (
                    <div key={alert.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white text-xs font-display">{alert.company}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                          {alert.renewalDays} Days to Renewal
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 font-mono">{alert.note}</div>
                      <div className="text-xs font-mono text-cyan-300 font-bold">
                        Suggested Expansion: {alert.suggestedModule}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* SECTION 5: COMPLIANCE & PRIVACY */}
          {activeSection === 'compliance_privacy' && (
            <div className="space-y-5 animate-[fadeIn_0.2s_ease-out_1]">
              <div className="bg-navy-900/90 border border-blue-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <span>DPA Data-Subject Request (DSR) Flow — CS Audit Trail</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-mono font-bold">
                    RA 10173 Section 16 Active
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  C-suite contacts have the legal right to request data access or corrections. All record changes display verified data freshness labels and confirm sign-off validity.
                </p>

                <div className="space-y-3">
                  {csDpaRequests.map(req => (
                    <div key={req.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white font-display">{req.contactName} ({req.company})</div>
                          <div className="text-[10px] text-cyan-300 font-mono">{req.requestType} • ID: {req.id}</div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                          {req.verificationBadge}
                        </span>
                      </div>

                      <div className="bg-navy-900 p-3 rounded-lg border border-white/5 space-y-1 text-xs font-mono">
                        <div className="text-slate-300">
                          <strong>Data Freshness Label (Timestamp):</strong> <span className="text-cyan-300">{req.lastUpdated}</span>
                        </div>
                        <div className="text-slate-300">
                          <strong>Update Source:</strong> {req.updatedBy}
                        </div>
                        <div className="text-slate-300">
                          <strong>Confirmed By:</strong> <span className="text-emerald-400">{req.confirmedBy}</span>
                        </div>
                        <div className="text-slate-300">
                          <strong>Whole-Deal Status Sign-off:</strong> <span className="text-purple-300">{req.dealSignOffStatus}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
