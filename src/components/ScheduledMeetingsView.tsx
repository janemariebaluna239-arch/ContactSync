/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  Users, 
  Search, 
  Plus, 
  Mail, 
  ExternalLink, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  Building2, 
  FileText,
  AlertCircle,
  TrendingUp,
  Briefcase,
  RefreshCw,
  Check,
  Globe,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ArrowRight,
  XCircle,
  RotateCcw,
  ListFilter,
  CheckSquare,
  AlertTriangle,
  User,
  ShieldCheck
} from 'lucide-react';
import { Executive, UserSession, ScheduledMeeting, ScheduledMeetingStatus } from '../types';
import { googleSignIn, getAccessToken, createGoogleCalendarEvent, fetchGoogleCalendarEvents, updateGoogleCalendarEvent, deleteGoogleCalendarEvent } from '../lib/googleAuth';

interface ScheduledMeetingsViewProps {
  meetings: ScheduledMeeting[];
  executives: Executive[];
  session: UserSession;
  onOpen360Profile: (exec: Executive) => void;
  onComposeEmail?: (exec: Executive) => void;
  onScheduleMeeting: (exec?: Executive, meetingToEdit?: ScheduledMeeting | null, initialFollowUpFor?: ScheduledMeeting | null) => void;
  onUpdateMeetingStatus: (meetingId: string, newStatus: ScheduledMeetingStatus, followUpDate?: string) => void;
  onUpdateMeetingNotes: (meetingId: string, notes: string) => void;
  onDeleteMeeting: (meetingId: string) => void;
}

export const ScheduledMeetingsView: React.FC<ScheduledMeetingsViewProps> = ({
  meetings = [],
  executives = [],
  session,
  onOpen360Profile,
  onComposeEmail,
  onScheduleMeeting,
  onUpdateMeetingStatus,
  onUpdateMeetingNotes,
  onDeleteMeeting
}) => {
  // Navigation & Category Tab State (Requirement 8)
  const [activeTab, setActiveTab] = useState<'all' | 'today' | 'upcoming' | 'completed' | 'cancelled'>('upcoming');
  
  // Display View Mode State (Requirement 9)
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline' | 'cards'>('cards');
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedExecIdFilter, setSelectedExecIdFilter] = useState('All');
  
  // Calendar View Month/Year State
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date(2026, 7, 1)); // August 2026
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);

  // Inline Note Editing State
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotesText, setTempNotesText] = useState<string>('');

  // Google Calendar Integration State
  const [activeSubTab, setActiveSubTab] = useState<'platform' | 'google_feed'>('platform');
  const [googleToken, setGoogleToken] = useState<string | null>(getAccessToken());
  const [googleCalendarEvents, setGoogleCalendarEvents] = useState<any[]>([]);
  const [isFetchingGCal, setIsFetchingGCal] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  const handleConnectGoogle = async () => {
    try {
      const res = await googleSignIn();
      if (res?.accessToken) {
        setGoogleToken(res.accessToken);
        setSyncFeedback('Successfully authenticated Google Workspace Account.');
        loadGoogleCalendarFeed(res.accessToken);
      }
    } catch (err: any) {
      console.error('Google Calendar Connect Error:', err);
      setSyncFeedback(`Google connection: ${err?.message || 'Permission process cancelled'}`);
    }
  };

  const loadGoogleCalendarFeed = async (token?: string) => {
    const t = token || googleToken || getAccessToken();
    if (!t) return;
    setIsFetchingGCal(true);
    try {
      const events = await fetchGoogleCalendarEvents(t);
      setGoogleCalendarEvents(events);
    } catch (err: any) {
      console.error('Failed to load Google Calendar events:', err);
    } finally {
      setIsFetchingGCal(false);
    }
  };

  const handleSyncAllToGoogleCalendar = async () => {
    let t = googleToken || getAccessToken();
    if (!t) {
      try {
        const res = await googleSignIn();
        if (!res?.accessToken) return;
        t = res.accessToken;
        setGoogleToken(t);
      } catch (e) {
        return;
      }
    }

    setSyncingAll(true);
    setSyncFeedback(null);
    let successCount = 0;

    try {
      for (const m of meetings) {
        if (m.status === 'Cancelled') continue;
        const start = new Date(`${m.date}T${m.time}:00`);
        const durationMins = parseInt(m.duration) || 30;
        const end = new Date(start.getTime() + durationMins * 60 * 1000);

        await createGoogleCalendarEvent(t, {
          title: `${m.title} (${m.executiveCompany})`,
          description: `OBJECTIVE:\n${m.meetingObjective}\n\nAGENDA:\n${m.agenda}\n\nPARTICIPANTS:\n${m.participants}`,
          location: m.platformVenue,
          startIso: start.toISOString(),
          endIso: end.toISOString(),
          attendees: m.executiveEmail ? [m.executiveEmail] : []
        }).catch(err => console.warn('Skipped event sync:', err));
        
        successCount++;
      }
      setSyncFeedback(`Committed ${successCount} executive meetings directly to primary Google Calendar!`);
      loadGoogleCalendarFeed(t);
    } catch (err: any) {
      console.error('Sync to Google Calendar failed:', err);
      setSyncFeedback(`Sync note: ${err?.message || err}`);
    } finally {
      setSyncingAll(false);
    }
  };

  useEffect(() => {
    if (googleToken) {
      loadGoogleCalendarFeed(googleToken);
    }
  }, [googleToken]);

  // Today Date Reference (2026-08-03 or system today)
  const todayStr = '2026-08-03';

  // Metrics Calculations
  const metrics = useMemo(() => {
    const total = meetings.length;
    const todayCount = meetings.filter(m => m.date === todayStr && m.status !== 'Cancelled').length;
    const upcomingCount = meetings.filter(m => m.date >= todayStr && m.status !== 'Completed' && m.status !== 'Cancelled').length;
    const completedCount = meetings.filter(m => m.status === 'Completed').length;
    const cancelledCount = meetings.filter(m => m.status === 'Cancelled').length;
    const pendingFollowUps = meetings.filter(m => m.status === 'Completed' && !m.followUpScheduled).length;

    return { total, todayCount, upcomingCount, completedCount, cancelledCount, pendingFollowUps };
  }, [meetings, todayStr]);

  // Category Filtering (Requirement 8)
  const filteredMeetings = useMemo(() => {
    return meetings.filter(m => {
      // Search term match
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        !searchTerm ||
        m.title.toLowerCase().includes(searchLower) ||
        m.executiveName.toLowerCase().includes(searchLower) ||
        m.executiveCompany.toLowerCase().includes(searchLower) ||
        m.meetingType.toLowerCase().includes(searchLower) ||
        m.platformVenue.toLowerCase().includes(searchLower) ||
        (m.meetingObjective && m.meetingObjective.toLowerCase().includes(searchLower)) ||
        (m.agenda && m.agenda.toLowerCase().includes(searchLower));

      const matchesType = typeFilter === 'All' || m.meetingType === typeFilter;
      const matchesExec = selectedExecIdFilter === 'All' || m.executiveId === selectedExecIdFilter;

      // Category Tab Match
      let matchesTab = true;
      if (activeTab === 'today') {
        matchesTab = m.date === todayStr;
      } else if (activeTab === 'upcoming') {
        matchesTab = (m.date >= todayStr || m.status === 'Confirmed' || m.status === 'Pending' || m.status === 'Rescheduled') && m.status !== 'Completed' && m.status !== 'Cancelled';
      } else if (activeTab === 'completed') {
        matchesTab = m.status === 'Completed';
      } else if (activeTab === 'cancelled') {
        matchesTab = m.status === 'Cancelled';
      }

      // Calendar Day Selection Match
      const matchesCalendarDay = !selectedCalendarDay || m.date === selectedCalendarDay;

      return matchesSearch && matchesType && matchesExec && matchesTab && matchesCalendarDay;
    }).sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());
  }, [meetings, searchTerm, typeFilter, selectedExecIdFilter, activeTab, selectedCalendarDay, todayStr]);

  // Calendar Days Grid Generation (Requirement 9)
  const calendarDaysGrid = useMemo(() => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun
    const totalDays = lastDayOfMonth.getDate();

    const days: Array<{ dateStr: string; dayNumber: number; isCurrentMonth: boolean; meetings: ScheduledMeeting[] }> = [];

    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const dateStr = prevDate.toISOString().slice(0, 10);
      days.push({
        dateStr,
        dayNumber: dayNum,
        isCurrentMonth: false,
        meetings: meetings.filter(m => m.date === dateStr && m.status !== 'Cancelled')
      });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const curDate = new Date(year, month, day);
      const dateStr = curDate.toISOString().slice(0, 10);
      days.push({
        dateStr,
        dayNumber: day,
        isCurrentMonth: true,
        meetings: meetings.filter(m => m.date === dateStr && m.status !== 'Cancelled')
      });
    }

    // Next month padding to complete 35 or 42 grid cells
    const totalCells = days.length > 35 ? 42 : 35;
    const remaining = totalCells - days.length;
    for (let day = 1; day <= remaining; day++) {
      const nextDate = new Date(year, month + 1, day);
      const dateStr = nextDate.toISOString().slice(0, 10);
      days.push({
        dateStr,
        dayNumber: day,
        isCurrentMonth: false,
        meetings: meetings.filter(m => m.date === dateStr && m.status !== 'Cancelled')
      });
    }

    return days;
  }, [currentCalendarDate, meetings]);

  const handleStatusChange = async (meeting: ScheduledMeeting, newStatus: ScheduledMeetingStatus) => {
    let followUpDate: string | undefined = undefined;
    if (newStatus === 'Completed') {
      // Recommend follow-up 14 days later
      const compDate = new Date(`${meeting.date}T${meeting.time}`);
      compDate.setDate(compDate.getDate() + 14);
      followUpDate = compDate.toISOString().slice(0, 10);
    }
    onUpdateMeetingStatus(meeting.id, newStatus, followUpDate);

    const token = googleToken || getAccessToken();
    if (token && (meeting as any).googleEventId) {
      if (newStatus === 'Cancelled') {
        deleteGoogleCalendarEvent(token, (meeting as any).googleEventId).catch(err => console.warn('GCal delete warning:', err));
      } else {
        const start = new Date(`${meeting.date}T${meeting.time}:00`);
        const durationMins = parseInt(meeting.duration) || 30;
        const end = new Date(start.getTime() + durationMins * 60 * 1000);
        updateGoogleCalendarEvent(token, (meeting as any).googleEventId, {
          title: `[${newStatus.toUpperCase()}] ${meeting.title} (${meeting.executiveCompany})`,
          description: `STATUS: ${newStatus}\n\nOBJECTIVE:\n${meeting.meetingObjective}\n\nAGENDA:\n${meeting.agenda}`,
          startIso: start.toISOString(),
          endIso: end.toISOString()
        }).catch(err => console.warn('GCal update warning:', err));
      }
    }
  };

  const handleSaveNotes = (meetingId: string) => {
    onUpdateMeetingNotes(meetingId, tempNotesText);
    setEditingNotesId(null);
  };

  const getStatusBadgeStyle = (st: ScheduledMeetingStatus) => {
    switch (st) {
      case 'Confirmed':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Pending':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Completed':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Cancelled':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'Rescheduled':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      default:
        return 'bg-slate-500/20 text-slate-300 border-slate-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out_1]">
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-display font-extrabold text-2xl text-white">Intelligent Executive Meeting Hub</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-500/30 to-cyan-500/30 border border-purple-400/40 text-cyan-300 font-mono text-[10px] font-bold">
                  AI Availability Engine
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">
                AI-assisted meeting scheduling, Google Calendar integration, conflict resolution, and automated post-meeting follow-up management.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {executives.length > 0 && (
            <button
              onClick={() => onScheduleMeeting(executives[0])}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white font-bold text-xs font-mono tracking-wide flex items-center space-x-2 shadow-lg shadow-purple-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule New Executive Meeting</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="glass-panel p-3.5 rounded-2xl border-purple-500/20 bg-purple-500/5 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Meetings</div>
          <div className="text-2xl font-extrabold text-white font-display mt-1">{metrics.total}</div>
          <div className="text-[10px] text-purple-300 mt-0.5 font-mono">All Enterprise Briefings</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border-cyan-500/20 bg-cyan-500/5 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Today's Schedule</div>
          <div className="text-2xl font-extrabold text-cyan-300 font-display mt-1">{metrics.todayCount}</div>
          <div className="text-[10px] text-cyan-400 mt-0.5 font-mono">Active Briefings Today</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border-amber-500/20 bg-amber-500/5 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Upcoming</div>
          <div className="text-2xl font-extrabold text-amber-300 font-display mt-1">{metrics.upcomingCount}</div>
          <div className="text-[10px] text-amber-400 mt-0.5 font-mono">Confirmed & Pending</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border-emerald-500/20 bg-emerald-500/5 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Completed</div>
          <div className="text-2xl font-extrabold text-emerald-400 font-display mt-1">{metrics.completedCount}</div>
          <div className="text-[10px] text-emerald-300 mt-0.5 font-mono">Concluded Sessions</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border-rose-500/20 bg-rose-500/5 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Cancelled</div>
          <div className="text-2xl font-extrabold text-rose-400 font-display mt-1">{metrics.cancelledCount}</div>
          <div className="text-[10px] text-rose-300 mt-0.5 font-mono">Rescheduled/Void</div>
        </div>

        <div className="glass-panel p-3.5 rounded-2xl border-purple-500/20 bg-purple-950/40 flex flex-col justify-between">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Pending Follow-ups</div>
          <div className="text-2xl font-extrabold text-purple-300 font-display mt-1">{metrics.pendingFollowUps}</div>
          <div className="text-[10px] text-purple-400 mt-0.5 font-mono">AI Recommended</div>
        </div>
      </div>

      {/* Google Workspace Calendar Integration Bar */}
      <div className="glass-panel p-4 rounded-2xl border-purple-500/30 bg-purple-950/20 space-y-3 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 shrink-0">
              <CalendarCheck className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-bold text-white text-base">Google Workspace Calendar Integration</h3>
                <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-[10px] font-bold">
                  OAuth 2.0 Synced
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Automatically sync all executive meetings to your primary Google Calendar and view all external calendar events in real-time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {googleToken ? (
              <>
                <button
                  onClick={handleSyncAllToGoogleCalendar}
                  disabled={syncingAll}
                  className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs font-mono transition-all flex items-center space-x-2 shadow-lg shadow-purple-500/20 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingAll ? 'animate-spin' : ''}`} />
                  <span>{syncingAll ? 'Syncing to Google...' : 'Sync All Meetings to Google Calendar'}</span>
                </button>

                <button
                  onClick={() => loadGoogleCalendarFeed()}
                  disabled={isFetchingGCal}
                  className="px-3 py-2 rounded-xl bg-navy-950 hover:bg-white/5 border border-white/10 text-slate-200 text-xs font-mono transition-all flex items-center space-x-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isFetchingGCal ? 'animate-spin' : ''}`} />
                  <span>Refresh Feed</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white font-bold text-xs font-mono transition-all flex items-center space-x-2 shadow-lg shadow-purple-500/20"
              >
                <Globe className="w-4 h-4" />
                <span>Connect Google Workspace Account</span>
              </button>
            )}
          </div>
        </div>

        {syncFeedback && (
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 font-mono flex items-center space-x-2 animate-[fadeIn_0.2s_ease-out_1]">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}

        {/* Sub-Tab Navigation Switcher */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs font-mono">
            <button
              onClick={() => setActiveSubTab('platform')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeSubTab === 'platform'
                  ? 'bg-purple-500/30 text-white border border-purple-400/50 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Platform Executive Meetings ({meetings.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveSubTab('google_feed');
                if (!googleToken) handleConnectGoogle();
                else loadGoogleCalendarFeed();
              }}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center space-x-1.5 ${
                activeSubTab === 'google_feed'
                  ? 'bg-cyan-500/30 text-white border border-cyan-400/50 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Google Calendar Live Feed ({googleCalendarEvents.length})</span>
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-400 flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Real-time OAuth Calendar Integration Active</span>
          </div>
        </div>
      </div>

      {activeSubTab === 'google_feed' ? (
        /* LIVE GOOGLE CALENDAR FEED VIEW */
        <div className="space-y-4 animate-[fadeIn_0.2s_ease-out_1]">
          <div className="flex justify-between items-center bg-navy-950 p-4 rounded-2xl border border-white/10">
            <div>
              <h3 className="font-display font-bold text-white text-base flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <span>Your Primary Google Calendar Events Feed</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live view of all upcoming scheduled events in your Google Workspace calendar to keep you informed.
              </p>
            </div>

            <button
              onClick={() => loadGoogleCalendarFeed()}
              disabled={isFetchingGCal}
              className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold transition-all flex items-center space-x-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetchingGCal ? 'animate-spin' : ''}`} />
              <span>Refresh Google Feed</span>
            </button>
          </div>

          {!googleToken ? (
            <div className="glass-panel p-10 text-center rounded-2xl space-y-4">
              <Calendar className="w-12 h-12 text-slate-500 mx-auto" />
              <h4 className="text-lg font-bold text-white font-display">Connect your Google Workspace Account</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Sign in with Google to view your live calendar events feed directly inside the DELCA Executive Platform.
              </p>
              <button
                onClick={handleConnectGoogle}
                className="px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs font-mono transition-all inline-flex items-center space-x-2 shadow-lg shadow-purple-500/20"
              >
                <Globe className="w-4 h-4" />
                <span>Connect Google Calendar</span>
              </button>
            </div>
          ) : isFetchingGCal ? (
            <div className="glass-panel p-10 text-center rounded-2xl space-y-3">
              <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
              <div className="text-xs font-mono text-slate-300">Fetching live events from Google Calendar...</div>
            </div>
          ) : googleCalendarEvents.length === 0 ? (
            <div className="glass-panel p-10 text-center rounded-2xl space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h4 className="text-base font-bold text-white">No Upcoming Google Calendar Events Found</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Sync your platform meetings above to populate your primary Google Calendar!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {googleCalendarEvents.map((gEvent: any, idx: number) => {
                const startStr = gEvent.start?.dateTime || gEvent.start?.date;
                const formattedStart = startStr ? new Date(startStr).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' }) : 'All Day';

                return (
                  <div key={gEvent.id || idx} className="glass-panel p-4 rounded-2xl border-white/10 hover:border-cyan-500/30 transition-all space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display font-bold text-white text-base leading-snug">
                          {gEvent.summary || '(No Title)'}
                        </h4>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 shrink-0">
                          Google Calendar Event
                        </span>
                      </div>

                      <div className="flex items-center space-x-2 text-xs font-mono text-cyan-300 bg-navy-950/80 p-2 rounded-xl border border-white/5">
                        <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{formattedStart}</span>
                      </div>

                      {gEvent.location && (
                        <div className="flex items-center space-x-2 text-xs font-mono text-slate-300 bg-navy-950/80 p-2 rounded-xl border border-white/5">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{gEvent.location}</span>
                        </div>
                      )}

                      {gEvent.description && (
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-sans pt-1">
                          {gEvent.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                      {gEvent.attendees && gEvent.attendees.length > 0 ? (
                        <span className="text-[11px] font-mono text-slate-400 flex items-center space-x-1">
                          <Users className="w-3 h-3 text-purple-400" />
                          <span>{gEvent.attendees.length} Attendees</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-500">Executive Work Schedule</span>
                      )}

                      {gEvent.htmlLink && (
                        <a
                          href={gEvent.htmlLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold flex items-center space-x-1 transition-all"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View Event in Google</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* MAIN PLATFORM SCHEDULED MEETINGS HUB */
        <div className="space-y-5">
          {/* Requirement 8 & 9: Organization Tabs & View Switcher Bar */}
          <div className="glass-panel p-3 rounded-2xl border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Category Tabs (Requirement 8) */}
            <div className="flex items-center space-x-1 bg-navy-950/90 p-1 rounded-xl border border-white/10 w-full md:w-auto overflow-x-auto custom-scrollbar">
              <button
                onClick={() => { setActiveTab('today'); setSelectedCalendarDay(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'today'
                    ? 'bg-cyan-500 text-navy-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Today's ({metrics.todayCount})</span>
              </button>

              <button
                onClick={() => { setActiveTab('upcoming'); setSelectedCalendarDay(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'upcoming'
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Upcoming ({metrics.upcomingCount})</span>
              </button>

              <button
                onClick={() => { setActiveTab('completed'); setSelectedCalendarDay(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'completed'
                    ? 'bg-emerald-500 text-navy-950 shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Completed ({metrics.completedCount})</span>
              </button>

              <button
                onClick={() => { setActiveTab('cancelled'); setSelectedCalendarDay(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'cancelled'
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancelled ({metrics.cancelledCount})</span>
              </button>

              <button
                onClick={() => { setActiveTab('all'); setSelectedCalendarDay(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'all'
                    ? 'bg-indigo-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>All Meetings ({metrics.total})</span>
              </button>
            </div>

            {/* Display View Modes (Requirement 9) */}
            <div className="flex items-center space-x-1 bg-navy-950/90 p-1 rounded-xl border border-white/10 shrink-0">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
                  viewMode === 'cards'
                    ? 'bg-white/15 text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Cards View"
              >
                <ListFilter className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>

              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
                  viewMode === 'calendar'
                    ? 'bg-white/15 text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Interactive Calendar View"
              >
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>Calendar View</span>
              </button>

              <button
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center space-x-1.5 ${
                  viewMode === 'timeline'
                    ? 'bg-white/15 text-white shadow-sm border border-white/10'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Chronological Timeline View"
              >
                <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                <span>Timeline View</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Filters Bar */}
          <div className="glass-panel p-4 rounded-2xl border-white/10 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-2.5">
              {/* Search input */}
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search title, executive, company, objective, agenda, venue..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 font-sans"
                />
              </div>

              {/* Meeting Type Filter */}
              <div className="md:col-span-3">
                <select
                  value={typeFilter}
                  onChange={e => setTypeFilter(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 font-sans"
                >
                  <option value="All">All Meeting Types</option>
                  <option value="Executive Briefing">Executive Briefing</option>
                  <option value="Product Demonstration">Product Demonstration</option>
                  <option value="Partnership Discussion">Partnership Discussion</option>
                  <option value="Quarterly Strategy Review">Quarterly Strategy Review</option>
                  <option value="Consultation & Advisory">Consultation & Advisory</option>
                </select>
              </div>

              {/* Executive Filter */}
              <div className="md:col-span-3">
                <select
                  value={selectedExecIdFilter}
                  onChange={e => setSelectedExecIdFilter(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 font-sans"
                >
                  <option value="All">All Executives</option>
                  {executives.map(e => (
                    <option key={e.id} value={e.id}>{e.fullName} ({e.company})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Filter Indicators */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-1 border-t border-white/5 flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <span>Showing <strong className="text-purple-300 font-bold">{filteredMeetings.length}</strong> meeting{filteredMeetings.length === 1 ? '' : 's'}</span>
                {selectedCalendarDay && (
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px]">
                    Filter Day: {selectedCalendarDay}
                  </span>
                )}
              </div>

              {(searchTerm || typeFilter !== 'All' || selectedExecIdFilter !== 'All' || selectedCalendarDay) && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setTypeFilter('All');
                    setSelectedExecIdFilter('All');
                    setSelectedCalendarDay(null);
                  }}
                  className="text-purple-300 hover:underline font-mono text-[11px]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* VIEW MODE 1: CALENDAR VIEW (Requirement 9) */}
          {viewMode === 'calendar' && (
            <div className="glass-panel p-5 rounded-2xl border-white/10 space-y-4 animate-[fadeIn_0.2s_ease-out_1]">
              {/* Calendar Month Controls */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300">
                    <Calendar className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white text-lg">
                      {currentCalendarDate.toLocaleString([], { month: 'long', year: 'numeric' })}
                    </h3>
                    <p className="text-xs text-slate-400">Click any date cell to filter meetings or schedule a new briefing</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1, 1))}
                    className="p-2 rounded-xl bg-navy-950 border border-white/10 hover:bg-white/10 text-slate-300 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentCalendarDate(new Date(2026, 7, 1))}
                    className="px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-mono font-bold hover:bg-purple-500/30 transition-all"
                  >
                    Today (Aug 2026)
                  </button>
                  <button
                    onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 1))}
                    className="p-2 rounded-xl bg-navy-950 border border-white/10 hover:bg-white/10 text-slate-300 transition-all"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-bold text-slate-400 uppercase pb-1">
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>

              {/* Calendar Days Grid */}
              <div className="grid grid-cols-7 gap-1.5">
                {calendarDaysGrid.map((day, idx) => {
                  const isToday = day.dateStr === todayStr;
                  const isSelected = selectedCalendarDay === day.dateStr;

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedCalendarDay(isSelected ? null : day.dateStr)}
                      className={`min-h-[90px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-purple-500/25 border-purple-400 shadow-md ring-1 ring-purple-400'
                          : isToday
                          ? 'bg-cyan-500/10 border-cyan-400/50'
                          : day.isCurrentMonth
                          ? 'bg-navy-950/70 border-white/10 hover:border-purple-500/40 hover:bg-white/5'
                          : 'bg-navy-950/30 border-white/5 opacity-40'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className={`font-bold ${isToday ? 'text-cyan-300' : day.isCurrentMonth ? 'text-white' : 'text-slate-500'}`}>
                          {day.dayNumber}
                        </span>
                        {isToday && (
                          <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-bold">
                            Today
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 mt-1">
                        {day.meetings.slice(0, 2).map(m => (
                          <div
                            key={m.id}
                            className={`px-1.5 py-1 rounded text-[10px] font-mono truncate font-semibold border ${
                              m.status === 'Completed'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                : m.status === 'Confirmed'
                                ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            }`}
                            title={`${m.time} - ${m.title} (${m.executiveCompany})`}
                          >
                            {m.time} • {m.executiveName.split(' ')[0]} ({m.executiveCompany})
                          </div>
                        ))}
                        {day.meetings.length > 2 && (
                          <div className="text-[9px] font-mono text-purple-300 font-bold px-1">
                            +{day.meetings.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW MODE 2: CHRONOLOGICAL TIMELINE VIEW (Requirement 9) */}
          {viewMode === 'timeline' && (
            <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="font-display font-bold text-white text-lg flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                  <span>Executive Briefings Chronological Timeline</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">Ordered by date & time</span>
              </div>

              {filteredMeetings.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">No timeline events found for current filters.</div>
              ) : (
                <div className="relative border-l-2 border-purple-500/30 pl-6 ml-4 space-y-8">
                  {filteredMeetings.map((m, idx) => {
                    const isToday = m.date === todayStr;

                    return (
                      <div key={m.id} className="relative group">
                        {/* Timeline Bullet Node */}
                        <div className={`absolute -left-[31px] top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isToday
                            ? 'bg-cyan-400 border-white ring-4 ring-cyan-500/30 animate-pulse'
                            : m.status === 'Completed'
                            ? 'bg-emerald-500 border-navy-900'
                            : 'bg-purple-500 border-navy-900'
                        }`}>
                          {m.status === 'Completed' && <Check className="w-3 h-3 text-navy-950 font-bold" />}
                        </div>

                        <div className="glass-panel p-4 rounded-2xl border-white/10 hover:border-purple-500/40 transition-all space-y-3 bg-navy-900/80">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-xs font-bold text-cyan-300 bg-navy-950 px-2.5 py-1 rounded-lg border border-white/10">
                                {m.date} @ {m.time} ({m.duration})
                              </span>
                              {isToday && (
                                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/40">
                                  TODAY
                                </span>
                              )}
                            </div>

                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${getStatusBadgeStyle(m.status)}`}>
                              {m.status}
                            </span>
                          </div>

                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-display font-bold text-white text-base leading-snug">{m.title}</h4>
                              <p className="text-xs text-purple-300 mt-0.5 font-medium">
                                Executive: <strong className="text-white">{m.executiveName}</strong> ({m.executivePosition} @ {m.executiveCompany})
                              </p>
                            </div>

                            <button
                              onClick={() => onScheduleMeeting(executives.find(e => e.id === m.executiveId) || executives[0], m)}
                              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-mono font-bold flex items-center space-x-1 transition-all shrink-0"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          </div>

                          {m.meetingObjective && (
                            <div className="p-2.5 rounded-xl bg-navy-950/80 border border-white/5 text-xs">
                              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">Objective:</span>
                              <p className="text-slate-300 text-xs mt-0.5">{m.meetingObjective}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW MODE 3: DETAILED CARDS VIEW (Requirement 5, 6, 7) */}
          {viewMode === 'cards' && (
            <div>
              {filteredMeetings.length === 0 ? (
                <div className="glass-panel p-12 rounded-2xl border-white/10 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300 mx-auto">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">No Scheduled Meetings Found</h3>
                    <p className="text-slate-400 text-xs mt-1 max-w-md mx-auto">
                      There are no executive meetings matching your search or active filter tab ({activeTab}).
                    </p>
                  </div>
                  {executives.length > 0 && (
                    <button
                      onClick={() => onScheduleMeeting(executives[0])}
                      className="px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold font-mono transition-all inline-flex items-center space-x-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Schedule Executive Briefing</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredMeetings.map(meeting => {
                    const execObj = executives.find(e => e.id === meeting.executiveId) || {
                      id: meeting.executiveId,
                      fullName: meeting.executiveName,
                      company: meeting.executiveCompany,
                      email: meeting.executiveEmail,
                      avatarUrl: meeting.executiveAvatar
                    } as Executive;

                    const isEditingNote = editingNotesId === meeting.id;

                    return (
                      <div 
                        key={meeting.id} 
                        className="glass-panel p-5 rounded-2xl border-white/10 hover:border-purple-500/40 transition-all space-y-4 relative group shadow-xl bg-gradient-to-b from-navy-900/90 to-navy-950/90 flex flex-col justify-between"
                      >
                        {/* Executive Info Header */}
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-3">
                            <div className="flex items-center space-x-3 min-w-0">
                              {meeting.executiveAvatar ? (
                                <img 
                                  src={meeting.executiveAvatar} 
                                  alt={meeting.executiveName} 
                                  className="w-11 h-11 rounded-full object-cover border border-purple-500/40 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="w-11 h-11 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold text-sm shrink-0 font-display">
                                  {meeting.executiveName.split(' ').map(n => n[0]).join('')}
                                </div>
                              )}

                              <div className="min-w-0">
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => onOpen360Profile(execObj)}
                                    className="font-display font-bold text-white hover:text-cyan-300 text-sm transition-colors truncate"
                                  >
                                    {meeting.executiveName}
                                  </button>
                                  <span className="px-2 py-0.2 rounded text-[9px] font-mono font-bold bg-white/5 text-purple-300 border border-white/10 shrink-0">
                                    {meeting.executiveCompany}
                                  </span>
                                </div>
                                <div className="text-xs text-slate-400 truncate">{meeting.executivePosition || 'C-Suite Executive'}</div>
                              </div>
                            </div>

                            {/* Status Selector Dropdown (Requirement 6) */}
                            <div className="flex items-center space-x-1.5 shrink-0">
                              <select
                                value={meeting.status}
                                onChange={e => handleStatusChange(meeting, e.target.value as ScheduledMeetingStatus)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border focus:outline-none cursor-pointer ${getStatusBadgeStyle(meeting.status)}`}
                              >
                                <option value="Pending" className="bg-navy-900 text-amber-300">Pending</option>
                                <option value="Confirmed" className="bg-navy-900 text-purple-300">Confirmed</option>
                                <option value="Completed" className="bg-navy-900 text-emerald-300">Completed</option>
                                <option value="Rescheduled" className="bg-navy-900 text-cyan-300">Rescheduled</option>
                                <option value="Cancelled" className="bg-navy-900 text-rose-300">Cancelled</option>
                              </select>
                            </div>
                          </div>

                          {/* Meeting Title & Logistics Grid (Requirement 5) */}
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-display font-bold text-white text-base leading-snug">
                                {meeting.title}
                              </h4>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/30 shrink-0">
                                {meeting.meetingType}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-slate-300 pt-1">
                              <div className="flex items-center space-x-2 bg-navy-950/80 p-2 rounded-xl border border-white/5">
                                <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                <span className="truncate">{meeting.date} @ {meeting.time} ({meeting.duration})</span>
                              </div>

                              <div className="flex items-center space-x-2 bg-navy-950/80 p-2 rounded-xl border border-white/5">
                                {meeting.platformVenue.toLowerCase().includes('video') || meeting.platformVenue.toLowerCase().includes('meet') || meeting.platformVenue.toLowerCase().includes('zoom') ? (
                                  <Video className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                ) : (
                                  <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                )}
                                <span className="truncate">{meeting.platformVenue}</span>
                              </div>
                            </div>
                          </div>

                          {/* Meeting Objective & Agenda (Requirement 5) */}
                          <div className="bg-navy-950/60 p-3 rounded-xl border border-white/5 space-y-2.5 text-xs">
                            {meeting.meetingObjective && (
                              <div>
                                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Meeting Objective:</span>
                                <p className="text-slate-200 text-xs mt-0.5 font-sans leading-relaxed">{meeting.meetingObjective}</p>
                              </div>
                            )}

                            <div>
                              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">Agenda & Discussion Points:</span>
                              <p className="text-slate-300 text-xs mt-0.5 whitespace-pre-line leading-relaxed font-sans">
                                {meeting.agenda}
                              </p>
                            </div>

                            {meeting.participants && (
                              <div className="pt-2 border-t border-white/5 flex items-center space-x-1.5 text-[11px] text-slate-400">
                                <Users className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                <span className="truncate"><strong className="text-slate-300">Participants:</strong> {meeting.participants}</span>
                              </div>
                            )}
                          </div>

                          {/* Meeting Notes Section (Requirement 5) */}
                          <div className="p-3 bg-navy-950/80 rounded-xl border border-white/5 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center space-x-1">
                                <FileText className="w-3 h-3 text-cyan-400" />
                                <span>Notes & Follow-up Commitments:</span>
                              </span>
                              {!isEditingNote && (
                                <button
                                  onClick={() => {
                                    setEditingNotesId(meeting.id);
                                    setTempNotesText(meeting.notes || '');
                                  }}
                                  className="text-[10px] font-mono text-purple-300 hover:underline flex items-center space-x-1"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>{meeting.notes ? 'Edit Notes' : 'Add Notes'}</span>
                                </button>
                              )}
                            </div>

                            {isEditingNote ? (
                              <div className="space-y-2 pt-1">
                                <textarea
                                  rows={3}
                                  value={tempNotesText}
                                  onChange={e => setTempNotesText(e.target.value)}
                                  className="w-full bg-navy-900 border border-purple-500/40 rounded-lg p-2 text-xs text-white focus:outline-none"
                                  placeholder="Type notes here..."
                                />
                                <div className="flex justify-end space-x-2">
                                  <button
                                    onClick={() => setEditingNotesId(null)}
                                    className="px-2.5 py-1 rounded bg-white/5 text-slate-300 text-[11px] font-mono"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleSaveNotes(meeting.id)}
                                    className="px-3 py-1 rounded bg-purple-500 text-white font-bold text-[11px] font-mono"
                                  >
                                    Save Notes
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-xs text-slate-300 font-sans leading-relaxed italic">
                                {meeting.notes || 'No notes added yet. Click edit to add post-meeting notes.'}
                              </p>
                            )}
                          </div>

                          {/* REQUIREMENT 7: Post-Meeting Automated Follow-Up Recommendation Banner */}
                          {meeting.status === 'Completed' && (
                            <div className="p-3 bg-gradient-to-r from-emerald-500/15 to-purple-500/15 border border-emerald-500/30 rounded-xl space-y-2 animate-[fadeIn_0.2s_ease-out_1]">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Sparkles className="w-4 h-4 text-emerald-400" />
                                  <span className="font-display font-bold text-white text-xs">
                                    AI Follow-Up Meeting Recommended
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-bold">
                                  Suggested Date: {meeting.recommendedFollowUpDate || 'In 14 Days'}
                                </span>
                              </div>

                              <p className="text-[11px] text-slate-300 leading-snug font-sans">
                                {meeting.followUpReasoning || `Meeting completed. AI recommends scheduling a follow-up session to review proposal feedback and finalize contract execution.`}
                              </p>

                              <button
                                onClick={() => onScheduleMeeting(execObj, null, meeting)}
                                className="w-full py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-purple-600 hover:from-emerald-400 hover:to-purple-500 text-navy-950 font-bold text-xs font-mono transition-all flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/10"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Schedule Recommended Follow-Up Meeting</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Actions Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/5 mt-2">
                          <div className="flex items-center space-x-2">
                            {meeting.googleCalendarUrl && (
                              <a
                                href={meeting.googleCalendarUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-mono font-bold flex items-center space-x-1 transition-all"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Google Calendar</span>
                              </a>
                            )}

                            {onComposeEmail && (
                              <button
                                onClick={() => onComposeEmail(execObj)}
                                className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold flex items-center space-x-1 transition-all"
                              >
                                <Mail className="w-3 h-3" />
                                <span>Email Executive</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => onScheduleMeeting(execObj, meeting)}
                              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-mono font-semibold transition-all flex items-center space-x-1"
                            >
                              <Edit3 className="w-3 h-3 text-purple-400" />
                              <span>Reschedule / Edit</span>
                            </button>

                            <button
                              onClick={() => onDeleteMeeting(meeting.id)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                              title="Delete / Cancel Meeting"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScheduledMeetingsView;
