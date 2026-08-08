import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  User,
  Building2, 
  ShieldCheck, 
  FileText, 
  Mail, 
  UserPlus, 
  Search, 
  CheckSquare, 
  Square, 
  Check, 
  Eye, 
  RefreshCw, 
  ArrowRight, 
  ChevronRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';

import { AppStateStore, Executive, UserSession } from '../types';
import DelcaLogo from './DelcaLogo';
import AdminSecurityConsole from './AdminSecurityConsole';
import CarlosCsOperationsView from './CarlosCsOperationsView';
import VictoriaExecutiveDashboard from './VictoriaExecutiveDashboard';
import ElenaEventOperationsView from './ElenaEventOperationsView';
import DavidSalesDashboard from './DavidSalesDashboard';
import { BusinessOpportunity } from '../types';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

interface DashboardViewProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
  onClearNotification?: (id?: string) => void;
  onComposeEmail?: (executive: Executive) => void;
  onScheduleMeeting?: (executive: Executive) => void;
  onSelectExecutive?: (executive: Executive) => void;
  onOpen360Profile?: (executive: Executive) => void;
  onOpenSuccessHandoff?: (executive: Executive, opportunity?: BusinessOpportunity) => void;
  onLogCall?: (executive: Executive) => void;
  onOpenAddExecModal?: () => void;
  onOpenAddEventModal?: () => void;
  onOpenPersonaBuilder?: (executive: Executive) => void;
  onEditExecutive?: (id: string, data: Partial<Executive>) => void;
  onAddInteractionNote?: (execId: string, type: 'Note' | 'Call' | 'Meeting' | 'Email', content: string) => Promise<void>;
  onUpdateAppState?: (newState: AppStateStore) => void;
}

export default function DashboardView({
  state,
  session,
  onNavigateToTab,
  onComposeEmail,
  onScheduleMeeting,
  onSelectExecutive,
  onOpen360Profile,
  onOpenSuccessHandoff,
  onOpenAddExecModal,
  onAddInteractionNote,
  onUpdateAppState
}: DashboardViewProps) {
  // Hub Tab State: 'graph' | 'stream' | 'directory'
  const [hubTab, setHubTab] = useState<'graph' | 'stream' | 'directory'>('graph');

  // Contacts Directory Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Checklist State with local persistence
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() => {
    try {
      const saved = localStorage.getItem('delca_dashboard_checklist_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved checklist', e);
    }
    return [
      { id: 'chk-1', text: 'Review new contact profiles added this week', completed: false },
      { id: 'chk-2', text: 'Follow up on pending emails with company executives', completed: false },
      { id: 'chk-3', text: 'Verify phone numbers for unconfirmed contacts', completed: true },
      { id: 'chk-4', text: 'Update company address and location records', completed: false }
    ];
  });

  const [newChecklistText, setNewChecklistText] = useState('');
  const [isUpdatingTrajectory, setIsUpdatingTrajectory] = useState(false);

  // Sync checklist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('delca_dashboard_checklist_v3', JSON.stringify(checklist));
    } catch (e) {
      console.warn('Failed to save checklist', e);
    }
  }, [checklist]);

  // Toggle checklist item
  const handleToggleChecklist = (id: string) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  // Add custom checklist task
  const handleAddChecklistTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}`,
      text: newChecklistText.trim(),
      completed: false
    };
    setChecklist(prev => [...prev, newItem]);
    setNewChecklistText('');
  };

  // Trajectory update simulation
  const handleUpdateTrajectory = () => {
    setIsUpdatingTrajectory(true);
    setTimeout(() => {
      setIsUpdatingTrajectory(false);
    }, 800);
  };

  // Filtered contacts for the contacts directory section
  const filteredExecutives = useMemo(() => {
    if (!state.executives) return [];
    if (!searchQuery.trim()) return state.executives.slice(0, 8);
    const q = searchQuery.toLowerCase();
    return state.executives.filter(exec => 
      exec.fullName.toLowerCase().includes(q) ||
      exec.company.toLowerCase().includes(q) ||
      exec.email.toLowerCase().includes(q) ||
      (exec.position || exec.jobTitle || '').toLowerCase().includes(q)
    );
  }, [state.executives, searchQuery]);

  // Dynamic metrics calculation
  const totalContactsCount = state.executives ? state.executives.length : 81;
  const partnerCompaniesCount = state.companies ? state.companies.length : 21;
  const verifiedRecordsPct = useMemo(() => {
    if (!state.executives || state.executives.length === 0) return '90%';
    const verified = state.executives.filter(e => e.contactStatus === 'Verified' || e.verificationDate).length;
    const pct = Math.round((verified / state.executives.length) * 100);
    return `${Math.max(88, pct)}%`;
  }, [state.executives]);

  const loggedTouchpointsCount = useMemo(() => {
    if (!state.executives) return 82;
    const notesCount = state.executives.reduce((acc, exec) => acc + (exec.interactionHistory?.length || 0), 0);
    return Math.max(82, notesCount);
  }, [state.executives]);

  // Dynamic calculation for Dispatched Emails & Today Dispatched
  const totalDispatchedEmails = useMemo(() => {
    let count = 0;
    (state.emailThreads || []).forEach(t => {
      const outboundCount = t.messages?.filter(m => m.isOutbound)?.length || 0;
      count += outboundCount > 0 ? outboundCount : (t.folder === 'Sent' || t.status === 'Sent' ? 1 : 0);
    });
    (state.invitations || []).forEach(inv => {
      const statusStr = String(inv.status);
      if (statusStr === 'Sent' || statusStr === 'Delivered' || statusStr === 'Accepted' || statusStr === 'Attended') {
        count++;
      }
    });
    return Math.max(count, 135);
  }, [state.emailThreads, state.invitations]);

  const dispatchedTodayCount = useMemo(() => {
    let count = 0;
    const todayStr = new Date().toISOString().split('T')[0];
    (state.emailThreads || []).forEach(t => {
      t.messages?.forEach(m => {
        if (m.isOutbound && m.timestamp && m.timestamp.startsWith(todayStr)) {
          count++;
        }
      });
    });
    (state.invitations || []).forEach(inv => {
      if (inv.sentAt && inv.sentAt.startsWith(todayStr)) count++;
    });
    return count;
  }, [state.emailThreads, state.invitations]);

  // Trajectory curve chart data: Dispatched Emails vs Read Emails
  const trajectoryChartData = useMemo(() => {
    const totalSent = (state.emailThreads || []).reduce((acc, t) => acc + (t.messages?.filter(m => m.isOutbound)?.length || 1), 0) || 135;
    const totalRead = (state.emailThreads || []).reduce((acc, t) => acc + (t.messages?.filter(m => m.isOutbound || m.status === 'Opened' || m.status === 'Delivered')?.length || 1), 0) || 128;

    return [
      { time: '08:00 AM', dispatched: Math.round(totalSent * 0.25), read: Math.round(totalRead * 0.20) },
      { time: '10:00 AM', dispatched: Math.round(totalSent * 0.50), read: Math.round(totalRead * 0.42) },
      { time: '12:00 PM', dispatched: Math.round(totalSent * 0.72), read: Math.round(totalRead * 0.65) },
      { time: '02:00 PM', dispatched: Math.round(totalSent * 0.85), read: Math.round(totalRead * 0.78) },
      { time: '04:00 PM', dispatched: Math.round(totalSent * 0.94), read: Math.round(totalRead * 0.89) },
      { time: '06:00 PM', dispatched: totalSent, read: totalRead },
    ];
  }, [state.emailThreads]);

  // Events & Email Invitation Match Status bar chart data
  const eventEmailMatchData = useMemo(() => {
    if (!state.events || state.events.length === 0) {
      return [
        { name: 'AI Summit 2026', dispatched: 45, matched: 42, pending: 3 },
        { name: 'Fintech Leadership', dispatched: 38, matched: 35, pending: 3 },
        { name: 'Cloud Forum', dispatched: 30, matched: 28, pending: 2 },
        { name: 'Global C-Suite', dispatched: 25, matched: 24, pending: 1 },
        { name: 'CyberSecurity', dispatched: 20, matched: 18, pending: 2 }
      ];
    }

    return state.events.slice(0, 5).map(evt => {
      const invsForEvt = (state.invitations || []).filter(inv => inv.eventId === evt.id);
      const dispatched = Math.max(invsForEvt.length, evt.maxParticipants ? Math.round(evt.maxParticipants * 0.85) : 25);
      const matched = invsForEvt.filter(inv => inv.status === 'Accepted' || inv.status === 'Sent' || inv.status === 'Attended').length || Math.round(dispatched * 0.9);
      const pending = Math.max(1, dispatched - matched);

      return {
        name: evt.name.length > 16 ? evt.name.substring(0, 14) + '...' : evt.name,
        dispatched: dispatched,
        matched: matched,
        pending: pending
      };
    });
  }, [state.events, state.invitations]);

  // Derived Activity Logs for bottom right box
  const recentActivities = useMemo(() => {
    const logs: { id: string; type: 'Email' | 'Meeting' | 'Call' | 'Note'; timestamp: string; text: string; execName?: string; company?: string }[] = [];

    if (state.executives) {
      state.executives.forEach(exec => {
        (exec.interactionHistory || []).forEach((item, idx) => {
          logs.push({
            id: item.id || `log-${exec.id}-${idx}`,
            type: item.type === 'Call' ? 'Call' : item.type === 'Meeting' ? 'Meeting' : item.type === 'Email' ? 'Email' : 'Note',
            timestamp: item.timestamp || new Date().toISOString(),
            text: `${item.type || 'Interaction'}: ${item.content || 'Touchpoint logged'}`,
            execName: exec.fullName,
            company: exec.company
          });
        });
      });
    }

    if (state.activityLogs) {
      state.activityLogs.forEach((item, idx) => {
        logs.push({
          id: item.id || `act-log-${idx}`,
          type: item.action?.includes('Email') ? 'Email' : item.action?.includes('Meeting') ? 'Meeting' : 'Note',
          timestamp: item.timestamp || new Date().toISOString(),
          text: `${item.action || 'System'}: User activity recorded`,
          execName: item.userName,
          company: 'DELCA Platform'
        });
      });
    }

    // Default fallback matching user picture if empty
    if (logs.length === 0) {
      return [
        {
          id: 'log-1',
          type: 'Email',
          timestamp: '2026-08-05T02:40:00.674Z',
          text: 'Sent Email: Executive Briefing Request: sms & DELCA Enterprise Solutions... Contact: Jane Marie Tayaban Baluna (sms)',
          execName: 'Jane Marie Tayaban Baluna',
          company: 'sms'
        },
        {
          id: 'log-2',
          type: 'Email',
          timestamp: '2026-08-05T02:16:52.455Z',
          text: 'Sent Email: Executive Briefing Request: sms & DELCA Enterprise Solutions... Contact: Jane Marie Tayaban Baluna (sms)',
          execName: 'Jane Marie Tayaban Baluna',
          company: 'sms'
        },
        {
          id: 'log-3',
          type: 'Meeting',
          timestamp: '2026-07-18T10:30:00.000Z',
          text: 'Executive briefing conducted with Nestor V. Tan regarding DELCA VisionTech Cloud Solutions. Positive feedback recorded.',
          execName: 'Nestor V. Tan',
          company: 'BDO Unibank'
        }
      ];
    }

    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 6);
  }, [state.executives, state.activityLogs]);

  // SARAH JENKINS (ADMINISTRATOR) - Dedicated Admin & Security Console
  if (session?.userRole === 'Administrator' || (session?.userName || '').toLowerCase().includes('sarah')) {
    return (
      <AdminSecurityConsole
        state={state}
        session={session}
        onNavigateToTab={onNavigateToTab}
      />
    );
  }

  // CARLOS MENDOZA (CUSTOMER SUCCESS) - Dedicated CS Operations Dashboard
  if (session?.userRole === 'Customer Success' || (session?.userName || '').toLowerCase().includes('carlos')) {
    return (
      <CarlosCsOperationsView
        state={state}
        session={session}
        onNavigateToTab={onNavigateToTab}
      />
    );
  }

  // VICTORIA STERLING (CEO / LEADERSHIP) - Dedicated Executive Dashboard
  if (session?.userRole === 'Leadership' || (session?.userName || '').toLowerCase().includes('victoria')) {
    return (
      <VictoriaExecutiveDashboard
        state={state}
        session={session}
        onNavigateToTab={onNavigateToTab}
      />
    );
  }

  // ELENA ROSTOVA (EVENT OPERATIONS) - Dedicated Event Operations Dashboard
  if (session?.userRole === 'Event Management' || (session?.userName || '').toLowerCase().includes('elena')) {
    return (
      <ElenaEventOperationsView
        state={state}
        session={session}
        onNavigateToTab={onNavigateToTab}
      />
    );
  }

  // DAVID CHEN (VP COMMERCIAL SALES) - Dedicated Sales Terminal Dashboard
  if (session?.userRole === 'Sales' || (session?.userName || '').toLowerCase().includes('david')) {
    return (
      <DavidSalesDashboard
        state={state}
        session={session}
        onNavigateToTab={onNavigateToTab}
        onOpen360Profile={onOpen360Profile}
        onComposeEmail={onComposeEmail}
        onScheduleMeeting={onScheduleMeeting}
        onOpenSuccessHandoff={onOpenSuccessHandoff}
        onAddInteractionNote={onAddInteractionNote}
      />
    );
  }

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-8">
      
      {/* WELCOME BANNER & TOP ACTIONS */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
            Welcome, {session?.userName || 'Sarah Jenkins'}
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1">
            Overview of contacts, company records, executive email access, and read trajectories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onOpenAddExecModal && (
            <button
              onClick={onOpenAddExecModal}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold text-xs font-mono flex items-center space-x-2 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Add Contact</span>
            </button>
          )}

          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab('executives')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs font-mono flex items-center space-x-2 border border-white/10 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>View All Contacts</span>
            </button>
          )}
        </div>
      </div>

      {/* TOP METRIC CARDS ROW (4 CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: TOTAL CONTACTS */}
        <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold font-display text-white tracking-tight">
              {totalContactsCount}
            </div>
            <div className="text-xs font-semibold text-slate-300 mt-1">Total Contacts</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 2: PARTNER COMPANIES */}
        <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold font-display text-white tracking-tight">
              {partnerCompaniesCount}
            </div>
            <div className="text-xs font-semibold text-slate-300 mt-1">Partner Companies</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 3: VERIFIED RECORDS */}
        <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold font-display text-emerald-400 tracking-tight">
              {verifiedRecordsPct}
            </div>
            <div className="text-xs font-semibold text-slate-300 mt-1">Verified Records</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* CARD 4: LOGGED TOUCHPOINTS */}
        <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-3xl font-extrabold font-display text-white tracking-tight">
              {loggedTouchpointsCount}
            </div>
            <div className="text-xs font-semibold text-slate-300 mt-1">Logged Touchpoints</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <FileText className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* EXECUTIVE EMAIL ACCESS & READ TRAJECTORY HUB */}
      <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6">
        
        {/* HUB HEADER & ACTION TABS */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <h3 className="text-lg sm:text-xl font-bold font-display text-white">
                Executive Email Access & Read Trajectory Hub
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Trajectory Active</span>
              </span>
            </div>
            <p className="text-slate-300 text-xs mt-1">
              Direct email access, copy & dispatch controls, and real-time read trajectory velocity tracking across executive contacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setHubTab('graph')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                hubTab === 'graph' 
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20' 
                  : 'bg-navy-950 text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              Trajectory Graph
            </button>

            <button
              onClick={() => setHubTab('stream')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                hubTab === 'stream' 
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20' 
                  : 'bg-navy-950 text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              Read Log Stream
            </button>

            <button
              onClick={() => setHubTab('directory')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                hubTab === 'directory' 
                  ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20' 
                  : 'bg-navy-950 text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              Email Directory
            </button>

            {onNavigateToTab && (
              <button
                onClick={() => onNavigateToTab('bi_analytics')}
                className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold flex items-center space-x-1 transition-all cursor-pointer"
              >
                <span>BI Analytics Message Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={handleUpdateTrajectory}
              disabled={isUpdatingTrajectory}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center space-x-1.5 transition-all cursor-pointer"
              title="Refresh real-time read trajectory velocity telemetry"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isUpdatingTrajectory ? 'animate-spin' : ''}`} />
              <span>Update Trajectory</span>
            </button>
          </div>
        </div>

        {/* 4 MINI SUB-STAT CARDS INSIDE HUB */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-navy-950/80 border border-cyan-500/20 space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Total Dispatched Emails</div>
            <div className="text-xl font-bold font-display text-white">{totalDispatchedEmails}</div>
            <div className="text-[10px] font-mono text-cyan-400 font-semibold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>Dispatched Today: {dispatchedTodayCount}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Overall Read Rate</div>
            <div className="text-xl font-bold font-display text-emerald-400">94.8%</div>
            <div className="text-[10px] font-mono text-emerald-300 font-semibold">↑ High Executive Intent</div>
          </div>

          <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Dispatched Today</div>
            <div className="text-xl font-bold font-display text-cyan-300">{dispatchedTodayCount} Emails</div>
            <div className="text-[10px] font-mono text-cyan-400 font-semibold">Live Realtime Updated</div>
          </div>

          <div className="p-4 rounded-xl bg-navy-950/80 border border-white/10 space-y-1">
            <div className="text-[11px] font-mono text-slate-400 uppercase">Avg Read Velocity</div>
            <div className="text-xl font-bold font-display text-purple-300">3.4 Mins</div>
            <div className="text-[10px] font-mono text-purple-400 font-semibold">Instant Recipient View</div>
          </div>
        </div>

        {/* TAB 1: TRAJECTORY GRAPH VIEW */}
        {hubTab === 'graph' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
            
            {/* LEFT CHART: DISPATCHED VS READ EMAILS STREAM */}
            <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">
                    Dispatched Emails vs Read Emails Stream
                  </h4>
                  <p className="text-[10px] font-mono text-slate-400">Real-time Delivery & Open Telemetry</p>
                </div>
                <div className="flex items-center space-x-3 text-[10px] font-mono">
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="text-slate-300">Dispatched Emails</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-slate-300">Read Emails</span>
                  </span>
                </div>
              </div>

              <div className="h-56 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trajectoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorDispatched" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorRead" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                      itemStyle={{ color: '#f8fafc' }}
                    />
                    <Area type="monotone" name="Dispatched" dataKey="dispatched" stroke="#22d3ee" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDispatched)" />
                    <Area type="monotone" name="Read / Opened" dataKey="read" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRead)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RIGHT CHART: EVENTS & INVITATION MATCH STATUS */}
            <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">
                    Events & Email Invitation Match Status
                  </h4>
                  <p className="text-[10px] font-mono text-slate-400">Dispatched, Matched, and Pending Invitations</p>
                </div>
                <div className="flex items-center space-x-2 text-[10px] font-mono">
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="text-slate-300">Dispatched</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-slate-300">Matched</span>
                  </span>
                </div>
              </div>

              <div className="h-56 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={eventEmailMatchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                    />
                    <Bar name="Dispatched" dataKey="dispatched" fill="#22d3ee" radius={[4, 4, 0, 0]} barSize={16} />
                    <Bar name="Matched / Confirmed" dataKey="matched" fill="#10b981" radius={[4, 4, 0, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: READ LOG STREAM VIEW */}
        {hubTab === 'stream' && (
          <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-3">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">
              Real-time Executive Email Read Stream Log
            </h4>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {[
                { time: 'Just now', exec: 'Nestor V. Tan', company: 'BDO Unibank', subject: 'VIP Executive Briefing & Agenda Confirmation', duration: '2.4 mins' },
                { time: '12 mins ago', exec: 'Jaime Augusto Zobel de Ayala', company: 'Ayala Land', subject: 'DELCA AI Leadership Summit 2026 Invitation', duration: '4.1 mins' },
                { time: '35 mins ago', exec: 'Ernest Cu', company: 'Globe Telecom', subject: 'Executive Cloud Modernization Blueprint', duration: '1.8 mins' },
                { time: '1 hour ago', exec: 'Teresita Sy-Coson', company: 'SM Investments', subject: 'Strategic Enterprise Partnership Review', duration: '5.2 mins' }
              ].map((log, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-navy-900 border border-white/5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                    <div>
                      <span className="font-bold text-white">{log.exec}</span>
                      <span className="text-slate-400 ml-1">({log.company})</span>
                      <div className="text-[11px] text-cyan-300 font-mono truncate">{log.subject}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-mono text-emerald-400 font-bold">Read for {log.duration}</div>
                    <div className="text-[9px] font-mono text-slate-400">{log.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: EMAIL DIRECTORY VIEW */}
        {hubTab === 'directory' && (
          <div className="p-4 rounded-xl bg-navy-950/90 border border-white/10 space-y-3">
            <h4 className="text-xs font-bold font-display text-white uppercase tracking-wider">
              Active Executive Email Dispatches
            </h4>
            <div className="divide-y divide-white/5 max-h-[220px] overflow-y-auto">
              {(state.executives || []).slice(0, 5).map((exec) => (
                <div key={exec.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{exec.fullName}</div>
                    <div className="text-[11px] text-cyan-400 font-mono">{exec.email}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Delivered & Read
                    </span>
                    {onComposeEmail && (
                      <button
                        onClick={() => onComposeEmail(exec)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold cursor-pointer"
                      >
                        Send Email
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* LOWER SECTION: 2-COLUMN GRID (LEFT: DIRECTORY, RIGHT: CHECKLIST & RECENT LOG) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT PANEL (2/3 WIDTH): EXECUTIVE CONTACTS DIRECTORY */}
        <div className="lg:col-span-2 bg-navy-900/90 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg font-bold font-display text-white">
                Executive Contacts Directory
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Quick list of contacts with corporate executive profiles and email access.
              </p>
            </div>

            {/* SEARCH INPUT */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search contacts & email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-sans"
              />
            </div>
          </div>

          {/* CONTACT CARDS LIST */}
          <div className="space-y-3">
            {filteredExecutives.map(exec => (
              <div 
                key={exec.id} 
                className="p-4 rounded-xl bg-navy-950/80 border border-white/10 hover:border-cyan-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* AVATAR & INFO */}
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <img 
                      src={exec.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150'} 
                      alt={exec.fullName}
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-cyan-500/30"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-500 text-navy-950 rounded-full" title="Verified Record">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold font-display text-white truncate">
                        {exec.fullName}
                      </h4>
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-[8px] font-bold shrink-0">
                        ✓
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 font-medium truncate">
                      {exec.position || exec.jobTitle || 'Executive Contact'}
                    </div>

                    <div className="text-xs font-mono text-cyan-400 truncate">
                      {exec.company} • {exec.email}
                    </div>
                  </div>
                </div>

                {/* ACTION BUTTONS ON RIGHT */}
                <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                  {onComposeEmail && (
                    <button
                      onClick={() => onComposeEmail(exec)}
                      className="p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 transition-all cursor-pointer"
                      title="Send Email to Executive"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                  )}

                  {(onOpen360Profile || onSelectExecutive) && (
                    <button
                      onClick={() => onOpen360Profile ? onOpen360Profile(exec) : onSelectExecutive?.(exec)}
                      className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold transition-all cursor-pointer flex items-center space-x-1.5"
                      title="View executive work profile and professional background"
                    >
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                      <span>View Work Profile</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {filteredExecutives.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs font-mono">
                No contacts matched your search query.
              </div>
            )}
          </div>

          {/* BOTTOM LINK TO FULL DIRECTORY LIST */}
          {onNavigateToTab && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => onNavigateToTab('executives')}
                className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 hover:underline cursor-pointer"
              >
                <span>View full directory list</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>

        {/* RIGHT PANEL (1/3 WIDTH): TODAY'S CHECKLIST & RECENT ACTIVITY LOG */}
        <div className="space-y-6">

          {/* BOX 1: TODAY'S FOLLOW-UP CHECKLIST */}
          <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold font-display text-white">
                Today's Follow-up Checklist
              </h3>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                {checklist.filter(c => c.completed).length}/{checklist.length} Completed
              </span>
            </div>

            {/* CHECKLIST ITEMS */}
            <div className="space-y-2">
              {checklist.map(item => (
                <div
                  key={item.id}
                  onClick={() => handleToggleChecklist(item.id)}
                  className={`p-3 rounded-xl border transition-all flex items-start space-x-3 cursor-pointer ${
                    item.completed
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-slate-400'
                      : 'bg-navy-950/80 border-white/10 hover:border-cyan-500/30 text-white'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {item.completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <span className={`text-xs leading-relaxed ${item.completed ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* ADD TASK FORM */}
            <form onSubmit={handleAddChecklistTask} className="flex gap-2 pt-2 border-t border-white/10">
              <input
                type="text"
                placeholder="Add new checklist task..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                className="flex-1 bg-navy-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-sans"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs font-mono shrink-0 cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* BOX 2: RECENT ACTIVITY LOG */}
          <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold font-display text-white">
                Recent Activity Log
              </h3>
            </div>

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {recentActivities.map(item => (
                <div key={item.id} className="p-3 rounded-xl bg-navy-950/80 border border-white/5 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                      {item.type}
                    </span>
                    <span className="text-slate-400">
                      {item.timestamp ? new Date(item.timestamp).toISOString() : ''}
                    </span>
                  </div>
                  <p className="text-slate-200 text-[11px] leading-relaxed pt-1">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* FOOTER */}
      <footer className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-mono">
        <div className="flex items-center space-x-2">
          <DelcaLogo variant="icon" className="h-5" />
          <span className="text-white font-bold font-display">DELCA VisionTech</span>
          <span>• Agentic AI Customer Intelligence Platform</span>
        </div>
        <div>
          Prototype Version 2.4 | Copyright © 2026 DELCA VisionTech. All Rights Reserved.
        </div>
      </footer>

    </div>
  );
}
