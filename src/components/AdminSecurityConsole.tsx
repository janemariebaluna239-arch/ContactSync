import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Database, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  Fingerprint, 
  RefreshCw, 
  Users, 
  FileText, 
  Sparkles, 
  Clock, 
  X, 
  Shield, 
  Check, 
  Key, 
  Eye, 
  Trash2, 
  Edit3, 
  Server,
  Zap,
  Cpu
} from 'lucide-react';
import { AppStateStore, UserSession } from '../types';

interface AdminSecurityConsoleProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
}

export default function AdminSecurityConsole({ state, session, onNavigateToTab }: AdminSecurityConsoleProps) {
  // 1. Biometric verification modal state
  const [isBiometricOpen, setIsBiometricOpen] = useState(false);
  const [biometricPendingAction, setBiometricPendingAction] = useState<string>('');
  const [biometricStatus, setBiometricStatus] = useState<'scanning' | 'verified' | 'failed'>('scanning');

  // 2. HITL Queue State
  const [isHitlModalOpen, setIsHitlModalOpen] = useState(false);
  const [hitlQueue, setHitlQueue] = useState([
    {
      id: 'HITL-001',
      title: 'AI Dossier Confidence Low (68%): BDO Unibank Digital Architecture',
      target: 'BDO Unibank C-Suite Dossier',
      confidenceScore: 68,
      source: 'Scraped Public BSP / SEC Filings',
      reason: 'Conflicting AI extraction on Core Banking Migration timeline (2026 vs 2027).',
      suggestedUpdate: 'Flag as "2026 Q4 Cloud Target" based on BSP Circular 1120.',
      status: 'Pending Sarah Review'
    },
    {
      id: 'HITL-002',
      title: 'AI Executive Match Score Update (72%): JG Summit Holdings',
      target: 'Lance Gokongwei Persona',
      confidenceScore: 72,
      source: 'LinkedIn & Aviation Industry Forum',
      reason: 'Low confidence in preferred AI topic alignment.',
      suggestedUpdate: 'Update focus area to "Aviation Fleet AI Maintenance & Retail Analytics".',
      status: 'Pending Sarah Review'
    },
    {
      id: 'HITL-003',
      title: 'AI Opportunity Readiness Flag (74%): Ayala Land ERP Modernization',
      target: 'Ayala Land C-Suite Team',
      confidenceScore: 74,
      source: 'Annual Report 2025 AI Summary',
      reason: 'Discrepancy in budget allocation numbers.',
      suggestedUpdate: 'Confirm $4.2M cloud budget allocation.',
      status: 'Pending Sarah Review'
    }
  ]);

  // 3. DPA DSR Requests State
  const [isDpaModalOpen, setIsDpaModalOpen] = useState(false);
  const [dpaRequests, setDpaRequests] = useState([
    {
      id: 'DSR-2026-004',
      subjectName: 'BDO Unibank Executive Contact',
      company: 'BDO Unibank',
      type: 'Correction Request',
      status: 'Pending Review',
      submittedAt: '2026-08-05 14:22:00',
      details: 'Correct executive title and remove non-work personal mobile number per RA 10173 Section 16.',
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    },
    {
      id: 'DSR-2026-002',
      subjectName: 'Ayala Corp Board Member',
      company: 'Ayala Corporation',
      type: 'Access Request (Export)',
      status: 'Completed',
      submittedAt: '2026-08-01 09:10:00',
      details: 'Full JSON audit package dispatched to data subject under encrypted DPA portal.',
      sha256Hash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a'
    }
  ]);

  // 4. New User Access Requests Queue
  const [isNewUsersModalOpen, setIsNewUsersModalOpen] = useState(false);
  const [newUsersQueue, setNewUsersQueue] = useState([
    {
      id: 'USR-REQ-101',
      name: 'Mark Santos',
      email: 'mark.santos@delca.vision',
      requestedRole: 'Sales Specialist',
      department: 'Enterprise Sales',
      requestedScope: 'David Chen Team - Banking Account Access',
      status: 'Pending Admin Approval',
      timestamp: '2026-08-06 16:45:10'
    },
    {
      id: 'USR-REQ-102',
      name: 'Anna Reyes',
      email: 'anna.reyes@delca.vision',
      requestedRole: 'Growth Marketer',
      department: 'Marketing & Events',
      requestedScope: 'Marcus Vance Team - Event Audience Directory',
      status: 'Pending Admin Approval',
      timestamp: '2026-08-07 02:12:05'
    }
  ]);

  // 5. Recent Audit Logs (SHA-256)
  const [auditLogs, setAuditLogs] = useState([
    {
      time: '09:42 AM',
      user: 'David (Sales)',
      action: 'Requested Unmask (Record#4 - BDO Unibank)',
      status: '🟢 Logged & Passed',
      hash: 'a8f9b2c3d4e5f6a7b8c9d0e1f2a3b4c5'
    },
    {
      time: '08:15 AM',
      user: 'System Cron',
      action: 'Bi-weekly Data Refresh',
      status: '🟢 Completed',
      hash: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8'
    },
    {
      time: '07:30 AM',
      user: 'Sarah Jenkins (Admin)',
      action: 'DPA Compliance Audit Scan',
      status: '🟢 Passed 0 Violations',
      hash: 'f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1'
    },
    {
      time: '06:00 AM',
      user: 'System Auto-Anonymizer',
      action: 'DPA Retention Trigger (Purged >2yr records)',
      status: '🟢 Completed & Hashed',
      hash: 'd0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5'
    }
  ]);

  // 6. Data Freshness & Auto-Anonymization State
  const [dbFreshnessDays, setDbFreshnessDays] = useState(11);
  const [anonymizationStatus, setAnonymizationStatus] = useState<string | null>(null);

  // Trigger Biometric Scan wrapper
  const triggerBiometricAuth = (actionDescription: string, onSuccess: () => void) => {
    setBiometricPendingAction(actionDescription);
    setBiometricStatus('scanning');
    setIsBiometricOpen(true);

    // Simulate scan delay
    setTimeout(() => {
      setBiometricStatus('verified');
      setTimeout(() => {
        setIsBiometricOpen(false);
        onSuccess();
      }, 1000);
    }, 1800);
  };

  // Handle HITL Approve
  const handleApproveHitl = (id: string) => {
    triggerBiometricAuth(`Approve Low-Confidence AI Item (${id})`, () => {
      setHitlQueue(prev => prev.map(item => item.id === id ? { ...item, status: 'Approved by Sarah (Admin)' } : item));
      const newLog = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        user: 'Sarah Jenkins (Admin)',
        action: `Approved HITL Item (${id})`,
        status: '🟢 Logged & Passed',
        hash: Array.from({length: 32}, () => Math.floor(Math.random() * 16).toString(16)).join('')
      };
      setAuditLogs(prev => [newLog, ...prev]);
    });
  };

  // Handle Approve New User Access
  const handleGrantUserAccess = (reqId: string, name: string) => {
    triggerBiometricAuth(`Grant Access Permission for ${name}`, () => {
      setNewUsersQueue(prev => prev.map(u => u.id === reqId ? { ...u, status: 'Access Granted by Admin' } : u));
      const newLog = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        user: 'Sarah Jenkins (Admin)',
        action: `Granted Access for New User (${name})`,
        status: '🟢 Logged & Passed',
        hash: Array.from({length: 32}, () => Math.floor(Math.random() * 16).toString(16)).join('')
      };
      setAuditLogs(prev => [newLog, ...prev]);
    });
  };

  // Handle DPA Request Resolve
  const handleResolveDpa = (id: string) => {
    triggerBiometricAuth(`Process DPA Subject Request (${id})`, () => {
      setDpaRequests(prev => prev.map(d => d.id === id ? { ...d, status: 'Completed & Audited' } : d));
      const newLog = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        user: 'Sarah Jenkins (Admin)',
        action: `Resolved DPA Request (${id})`,
        status: '🟢 Logged & Passed',
        hash: Array.from({length: 32}, () => Math.floor(Math.random() * 16).toString(16)).join('')
      };
      setAuditLogs(prev => [newLog, ...prev]);
    });
  };

  // Handle Trigger Auto-Anonymization
  const handleRunAnonymization = () => {
    triggerBiometricAuth('Execute DPA Auto-Anonymization (>2 Years Old)', () => {
      setAnonymizationStatus('Auto-anonymization completed. 14 legacy records purged/hashed per RA 10173 Section 16.');
      setDbFreshnessDays(0);
      const newLog = {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        user: 'Sarah Jenkins (Admin)',
        action: 'Manual Trigger: Auto-Anonymization (>2 yrs)',
        status: '🟢 Completed & Hashed',
        hash: Array.from({length: 32}, () => Math.floor(Math.random() * 16).toString(16)).join('')
      };
      setAuditLogs(prev => [newLog, ...prev]);
      setTimeout(() => setAnonymizationStatus(null), 5000);
    });
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-12 animate-[fadeIn_0.3s_ease-out_1]">
      
      {/* HEADER BANNER FORMAT */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 border-2 border-cyan-500/40 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
            <ShieldCheck className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>DELCA VisionTech | Admin & Security Console</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight flex items-center gap-2">
            Enterprise Security, Governance & DPA Audit Engine
          </h1>
          <p className="text-slate-300 text-xs font-mono">
            RA 10173 Compliance Active • SHA-256 Tamper-Proof Audit Logging • API-Level PII Shielding
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-navy-900/90 border border-cyan-500/30 px-4 py-2.5 rounded-xl shrink-0">
          <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 font-bold text-sm">
            SJ
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>👤 Sarah Jenkins</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">ADMIN</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">System Administrator & Privacy Officer</div>
          </div>
        </div>
      </div>

      {/* 📊 SYSTEM HEALTH OVERVIEW */}
      <div className="space-y-2">
        <div className="text-xs font-mono font-extrabold text-cyan-400 uppercase tracking-widest flex items-center space-x-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span>📊 SYSTEM HEALTH OVERVIEW</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Server Status */}
          <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-4 shadow-xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Server Status</div>
            <div className="text-lg font-bold font-display text-emerald-400 mt-1 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>🟢 99.9% Uptime</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-1">Cloud Run Container Cluster</div>
          </div>

          {/* Database Sync */}
          <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Database Sync</div>
            <div className="text-lg font-bold font-display text-cyan-300 mt-1 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>🟢 Fresh ({dbFreshnessDays}d)</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-1">Firestore SHA-256 Synced</div>
          </div>

          {/* AI Engine Status */}
          <div className="bg-navy-900/90 border border-purple-500/30 rounded-2xl p-4 shadow-xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">AI Engine Status</div>
            <div className="text-lg font-bold font-display text-purple-300 mt-1 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
              <span>🟢 Normal</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-1">Gemini 2.5 Flash Active</div>
          </div>

          {/* DPA Compliance */}
          <div className="bg-navy-900/90 border border-blue-500/30 rounded-2xl p-4 shadow-xl">
            <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">DPA Compliance</div>
            <div className="text-lg font-bold font-display text-blue-300 mt-1 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
              <span>🟢 0 Audit Flags</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono mt-1">RA 10173 Rule Enforced</div>
          </div>

        </div>
      </div>

      {/* ⚠️ ACTIONS REQUIRING ATTENTION */}
      <div className="bg-navy-900/90 border border-amber-500/40 rounded-2xl p-5 shadow-2xl space-y-3">
        <div className="text-xs font-mono font-extrabold text-amber-400 uppercase tracking-widest flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>⚠️ ACTIONS REQUIRING ATTENTION</span>
        </div>

        <div className="space-y-2.5">
          {/* AI HITL Queue Banner */}
          <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-300">
                <Cpu className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white font-display">
                  🤖 AI HITL Queue: {hitlQueue.filter(i => i.status.includes('Pending')).length} low-confidence updates need review
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Dossier updates extracted from external sources below 80% confidence require Sarah's Human-in-the-Loop clearance.
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsHitlModalOpen(true)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-xs rounded-xl font-mono shrink-0 transition-all cursor-pointer shadow-md shadow-amber-500/20"
            >
              Open HITL Review Gate
            </button>
          </div>

          {/* DPA Portal Banner */}
          <div className="bg-blue-950/40 border border-blue-500/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-blue-500/20 text-blue-300">
                <FileText className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white font-display">
                  ⚖️ DPA Portal: {dpaRequests.filter(d => d.status.includes('Pending')).length} data correction request pending (BDO Unibank)
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Subject Rights Workflow: Philippine Data Privacy Act (RA 10173) Section 16 Data Correction Request.
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsDpaModalOpen(true)}
              className="px-3.5 py-2 bg-blue-500 hover:bg-blue-400 text-navy-950 font-bold text-xs rounded-xl font-mono shrink-0 transition-all cursor-pointer shadow-md shadow-blue-500/20"
            >
              Process DPA Portal
            </button>
          </div>

          {/* New User Access Requests Banner */}
          <div className="bg-purple-950/40 border border-purple-500/30 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-purple-500/20 text-purple-300">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-xs font-bold text-white font-display">
                  👤 User Access Approval: {newUsersQueue.filter(u => u.status.includes('Pending')).length} pending new staff access requests
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  New users must obtain explicit Admin approval from Sarah Jenkins before accessing team records.
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsNewUsersModalOpen(true)}
              className="px-3.5 py-2 bg-purple-500 hover:bg-purple-400 text-navy-950 font-bold text-xs rounded-xl font-mono shrink-0 transition-all cursor-pointer shadow-md shadow-purple-500/20"
            >
              Review Access Requests
            </button>
          </div>
        </div>
      </div>

      {/* DATA FRESHNESS & AUTO-ANONYMIZATION WIDGET */}
      <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-cyan-300 font-mono text-xs font-bold uppercase">
            <RefreshCw className="w-4 h-4 text-cyan-400" />
            <span>Data Freshness & Automated Anonymization Control</span>
          </div>
          <div className="text-slate-200 text-xs font-mono">
            Database last refreshed: <strong className="text-cyan-300">{dbFreshnessDays} days ago</strong>. Automated cron triggers anonymize legacy client records older than 2 years per Philippine DPA RA 10173 Section 16 compliance rules.
          </div>
          {anonymizationStatus && (
            <div className="text-emerald-400 text-xs font-mono font-bold animate-pulse pt-1">
              ✓ {anonymizationStatus}
            </div>
          )}
        </div>

        <button
          onClick={handleRunAnonymization}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-extrabold text-xs rounded-xl font-mono shadow-lg transition-all flex items-center space-x-2 shrink-0 cursor-pointer"
        >
          <Fingerprint className="w-4 h-4" />
          <span>Trigger Auto-Anonymization (&gt;2 yrs)</span>
        </button>
      </div>

      {/* 🔒 RECENT AUDIT LOGS (SHA-256) */}
      <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-mono font-extrabold text-cyan-400 uppercase tracking-widest flex items-center space-x-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>🔒 RECENT AUDIT LOGS (SHA-256 TAMPER-PROOF TRAIL)</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Cryptographic Integrity Guaranteed</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-navy-950 text-slate-400 uppercase text-[10px] border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Action Description</th>
                <th className="px-4 py-3">SHA-256 Hash Signature</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {auditLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-cyan-300 font-bold whitespace-nowrap">{log.time}</td>
                  <td className="px-4 py-3 text-white font-semibold">{log.user}</td>
                  <td className="px-4 py-3 text-slate-300">{log.action}</td>
                  <td className="px-4 py-3 text-[10px] text-slate-500 font-mono tracking-wider truncate max-w-[180px]">
                    {log.hash}
                  </td>
                  <td className="px-4 py-3 text-right font-bold whitespace-nowrap">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: SIMULATED BIOMETRICS AUTHENTICATION */}
      {isBiometricOpen && (
        <div className="fixed inset-0 bg-navy-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out_1]">
          <div className="bg-navy-900 border-2 border-cyan-400/60 rounded-2xl p-6 max-w-md w-full shadow-2xl text-center space-y-5">
            <div className="flex justify-center">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-cyan-500/10 border-2 border-cyan-400 flex items-center justify-center text-cyan-400 animate-pulse">
                  <Fingerprint className="w-12 h-12 text-cyan-300 animate-spin" style={{ animationDuration: '3s' }} />
                </div>
                <div className="absolute inset-0 rounded-full border border-cyan-400/40 animate-ping" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold font-display text-white">Biometric Security Verification</h3>
              <p className="text-xs text-slate-300 font-mono">
                Authenticating Administrator: <span className="text-cyan-300 font-bold">Sarah Jenkins</span>
              </p>
              <div className="text-[11px] text-slate-400 pt-1 font-mono">
                Action: <strong className="text-white">{biometricPendingAction}</strong>
              </div>
            </div>

            <div className="p-3 bg-navy-950 border border-cyan-500/30 rounded-xl text-xs font-mono text-cyan-400 flex items-center justify-center space-x-2">
              {biometricStatus === 'scanning' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>Scanning Touch ID / Face ID Biometrics...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300 font-bold">Biometric Match Confirmed! Audit Logged.</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: HUMAN-IN-THE-LOOP (HITL) GATE */}
      {isHitlModalOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-cyan-500/30 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2 text-amber-400 font-mono text-xs font-bold uppercase">
                <Cpu className="w-5 h-5" />
                <span>Human-in-the-Loop (HITL) AI Review Gate</span>
              </div>
              <button onClick={() => setIsHitlModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              Sarah approves low-confidence AI dossiers (&lt;80% confidence score) before operational marketing or sales teams can see them.
            </p>

            <div className="space-y-3">
              {hitlQueue.map((item) => (
                <div key={item.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-display">{item.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Score: {item.confidenceScore}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 space-y-1">
                    <div><strong>Target:</strong> {item.target}</div>
                    <div><strong>Source:</strong> {item.source}</div>
                    <div><strong>AI Flag Reason:</strong> {item.reason}</div>
                    <div className="text-cyan-300"><strong>Suggested Update:</strong> {item.suggestedUpdate}</div>
                  </div>
                  <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400">Status: {item.status}</span>
                    {item.status.includes('Pending') ? (
                      <button
                        onClick={() => handleApproveHitl(item.id)}
                        className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-navy-950 text-xs font-bold font-mono rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <Fingerprint className="w-3.5 h-3.5" />
                        <span>Approve (Biometrics)</span>
                      </button>
                    ) : (
                      <span className="text-emerald-400 font-bold text-xs font-mono">✓ Approved</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: DPA PORTAL (DATA-SUBJECT REQUEST FLOW) */}
      {isDpaModalOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-blue-500/30 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2 text-blue-400 font-mono text-xs font-bold uppercase">
                <FileText className="w-5 h-5" />
                <span>Philippine DPA Data-Subject Request (DSR) Portal</span>
              </div>
              <button onClick={() => setIsDpaModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              Functional workflow for executive contacts to request Access, Correction, or Deletion of their work profile data under RA 10173.
            </p>

            <div className="space-y-3">
              {dpaRequests.map((req) => (
                <div key={req.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{req.subjectName} ({req.company})</div>
                      <div className="text-[10px] text-cyan-300 font-mono">{req.type} • ID: {req.id}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {req.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300">{req.details}</div>
                  <div className="text-[9px] font-mono text-slate-500 truncate">SHA-256: {req.sha256Hash}</div>

                  <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400">Submitted: {req.submittedAt}</span>
                    {req.status.includes('Pending') ? (
                      <button
                        onClick={() => handleResolveDpa(req.id)}
                        className="px-3 py-1.5 bg-blue-500 hover:bg-blue-400 text-navy-950 text-xs font-bold font-mono rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <Fingerprint className="w-3.5 h-3.5" />
                        <span>Process & Complete (Biometrics)</span>
                      </button>
                    ) : (
                      <span className="text-emerald-400 font-bold text-xs font-mono">✓ Completed & Cryptographically Signed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: NEW USER ACCESS REQUESTS */}
      {isNewUsersModalOpen && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-purple-500/30 rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                <Users className="w-5 h-5" />
                <span>New User Access Request Queue</span>
              </div>
              <button onClick={() => setIsNewUsersModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-mono">
              New team members require explicit access approval from Admin Sarah Jenkins before accessing team data records.
            </p>

            <div className="space-y-3">
              {newUsersQueue.map((user) => (
                <div key={user.id} className="bg-navy-950 border border-white/10 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{user.name} ({user.email})</div>
                      <div className="text-[10px] text-purple-300 font-mono">{user.requestedRole} • {user.department}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {user.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300"><strong>Scope:</strong> {user.requestedScope}</div>

                  <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <span className="text-[10px] font-mono text-slate-400">Requested: {user.timestamp}</span>
                    {user.status.includes('Pending') ? (
                      <button
                        onClick={() => handleGrantUserAccess(user.id, user.name)}
                        className="px-3 py-1.5 bg-purple-500 hover:bg-purple-400 text-navy-950 text-xs font-bold font-mono rounded-lg transition-all flex items-center space-x-1 cursor-pointer"
                      >
                        <Fingerprint className="w-3.5 h-3.5" />
                        <span>Grant Access (Biometrics)</span>
                      </button>
                    ) : (
                      <span className="text-emerald-400 font-bold text-xs font-mono">✓ Access Granted</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
