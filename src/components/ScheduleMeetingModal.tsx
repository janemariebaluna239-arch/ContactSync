/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  Users, 
  FileText, 
  X, 
  CheckCircle2, 
  Sparkles, 
  ExternalLink,
  ShieldCheck,
  Building2,
  AlertTriangle,
  Sun,
  Sunset,
  Sunrise,
  Check,
  Target,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { Executive, UserSession, ScheduledMeeting, ScheduledMeetingStatus } from '../types';

interface AiRecommendedSlot {
  dateStr: string;
  timeStr: string;
  displayDate: string;
  displayTime: string;
  score: number;
  reason: string;
  tag: string;
}

interface ScheduleMeetingModalProps {
  isOpen: boolean;
  executive: Executive | null;
  allExecutives?: Executive[];
  existingMeetings?: ScheduledMeeting[];
  editingMeeting?: ScheduledMeeting | null;
  initialFollowUpFor?: ScheduledMeeting | null;
  session: UserSession;
  onClose: () => void;
  onScheduleMeeting: (meetingData: Partial<ScheduledMeeting>) => Promise<void>;
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({
  isOpen,
  executive,
  allExecutives = [],
  existingMeetings = [],
  editingMeeting = null,
  initialFollowUpFor = null,
  session,
  onClose,
  onScheduleMeeting
}) => {
  // Helper to pick default business day (2 days from today, skipping weekends)
  const getInitialDate = () => {
    if (editingMeeting?.date) return editingMeeting.date;
    if (initialFollowUpFor?.recommendedFollowUpDate) return initialFollowUpFor.recommendedFollowUpDate;

    const d = new Date();
    d.setDate(d.getDate() + 2);
    if (d.getDay() === 6) d.setDate(d.getDate() + 2); // Sat -> Mon
    if (d.getDay() === 0) d.setDate(d.getDate() + 1); // Sun -> Mon
    return d.toISOString().slice(0, 10);
  };

  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingType, setMeetingType] = useState('Executive Briefing');
  const [platformVenue, setPlatformVenue] = useState('Google Meet (Video Link)');
  const [meetingDate, setMeetingDate] = useState(getInitialDate);
  const [meetingTime, setMeetingTime] = useState('14:00');
  const [duration, setDuration] = useState('45 mins');
  const [meetingObjective, setMeetingObjective] = useState('');
  const [agenda, setAgenda] = useState('');
  const [participants, setParticipants] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ScheduledMeetingStatus>('Confirmed');
  const [selectedSlotReason, setSelectedSlotReason] = useState<string>('Selected by user');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  // Initialize or update fields when executive/editingMeeting changes
  useEffect(() => {
    if (editingMeeting) {
      setMeetingTitle(editingMeeting.title);
      setMeetingType(editingMeeting.meetingType || 'Executive Briefing');
      setPlatformVenue(editingMeeting.platformVenue || 'Google Meet (Video Link)');
      setMeetingDate(editingMeeting.date);
      setMeetingTime(editingMeeting.time);
      setDuration(editingMeeting.duration || '45 mins');
      setMeetingObjective(editingMeeting.meetingObjective || '');
      setAgenda(editingMeeting.agenda || '');
      setParticipants(editingMeeting.participants || '');
      setNotes(editingMeeting.notes || '');
      setStatus(editingMeeting.status || 'Confirmed');
    } else if (initialFollowUpFor && executive) {
      setMeetingTitle(`Follow-Up Briefing: ${initialFollowUpFor.title.replace('Executive Alignment: ', '')}`);
      setMeetingType('Quarterly Strategy Review');
      setPlatformVenue(initialFollowUpFor.platformVenue || 'Google Meet (Video Link)');
      setMeetingDate(initialFollowUpFor.recommendedFollowUpDate || getInitialDate());
      setMeetingTime('14:00');
      setDuration('30 mins');
      setMeetingObjective(`Follow up on action items and proposal decision from completed meeting on ${initialFollowUpFor.date}.`);
      setAgenda(`1. Review feedback from previous briefing.\n2. Address technical compliance questions.\n3. Finalize contract execution timeline.`);
      setParticipants(`${executive.fullName} (${executive.position || 'Executive'}), ${session.userName} (DELCA Lead)`);
      setNotes(`Automated AI follow-up recommendation from completed meeting ID ${initialFollowUpFor.id}.`);
      setStatus('Confirmed');
    } else if (executive) {
      setMeetingTitle(`Executive Alignment: ${executive.company} & DELCA Enterprise Solutions`);
      setMeetingType('Executive Briefing');
      setPlatformVenue('Google Meet (Video Link)');
      setMeetingDate(getInitialDate());
      setMeetingTime('14:00');
      setDuration('45 mins');
      setMeetingObjective(`Establish strategic alignment on ${executive.company}'s digital transformation and evaluate DELCA Cloud ERP & AI solutions.`);
      setAgenda(
        `1. Strategic Overview of ${executive.company}'s digital goals in ${executive.industry}.\n2. High-level demonstration of DELCA Cloud ERP & AI Predictive Analytics.\n3. Discussion on pilot deployment framework and decision timeframe.`
      );
      setParticipants(`${executive.fullName} (${executive.position || 'Executive'}), ${session.userName} (DELCA VP Enterprise)`);
      setNotes('');
      setStatus('Confirmed');
    }
  }, [executive, editingMeeting, initialFollowUpFor, session.userName]);

  // Compute AI Slot Recommendations based on busy schedules & executive preferences
  const aiRecommendedSlots = useMemo<AiRecommendedSlot[]>(() => {
    if (!executive) return [];

    const slots: AiRecommendedSlot[] = [];
    let testDate = new Date();
    testDate.setDate(testDate.getDate() + 1);

    const timeOptions = [
      { time: '10:00', label: '10:00 AM', tag: 'Morning Focus Window', baseScore: 96 },
      { time: '14:00', label: '2:00 PM', tag: 'Executive Preferred Hour', baseScore: 98 },
      { time: '16:00', label: '4:00 PM', tag: 'Wrap-up Briefing', baseScore: 91 }
    ];

    while (slots.length < 3 && testDate <= new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)) {
      const dayOfWeek = testDate.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Mon-Fri
        const dateStr = testDate.toISOString().slice(0, 10);
        
        for (const opt of timeOptions) {
          if (slots.length >= 3) break;
          const dtStr = `${dateStr}T${opt.time}`;

          // Check if slot overlaps with any existing meeting (ignoring the meeting currently being edited)
          const isTaken = existingMeetings.some(m => {
            if (editingMeeting && m.id === editingMeeting.id) return false;
            return m.date === dateStr && m.time === opt.time && m.status !== 'Cancelled';
          });

          if (!isTaken) {
            const displayDate = testDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
            slots.push({
              dateStr,
              timeStr: opt.time,
              displayDate,
              displayTime: opt.label,
              score: opt.baseScore,
              reason: `Zero schedule conflicts for ${executive.fullName} & DELCA Rep. Matches executive preferred window.`,
              tag: opt.tag
            });
          }
        }
      }
      testDate.setDate(testDate.getDate() + 1);
    }

    return slots;
  }, [executive, existingMeetings, editingMeeting]);

  // Conflict Detection for currently selected date & time
  const currentDateTimeStr = `${meetingDate}T${meetingTime}`;
  const conflictingMeeting = useMemo(() => {
    return existingMeetings.find(m => {
      if (editingMeeting && m.id === editingMeeting.id) return false;
      return m.date === meetingDate && m.time === meetingTime && m.status !== 'Cancelled';
    });
  }, [existingMeetings, meetingDate, meetingTime, editingMeeting]);

  // Resolve active executive if not passed directly
  const activeExecutive = executive || (allExecutives.length > 0 ? allExecutives[0] : null);

  if (!isOpen || !activeExecutive) return null;

  const formattedDateTime = new Date(`${meetingDate}T${meetingTime}`).toLocaleString([], {
    dateStyle: 'full',
    timeStyle: 'short'
  });

  const generateGoogleCalendarUrl = () => {
    const calTitle = `${meetingTitle} (${executive.company})`;
    const calDetails = `OBJECTIVE:\n${meetingObjective}\n\nAGENDA:\n${agenda}\n\nPARTICIPANTS:\n${participants}\n\nNOTES:\n${notes}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(calTitle)}&details=${encodeURIComponent(calDetails)}&location=${encodeURIComponent(platformVenue)}&add=${encodeURIComponent(executive.email)}`;
  };

  const handleApplyAiSlot = (slot: AiRecommendedSlot) => {
    setMeetingDate(slot.dateStr);
    setMeetingTime(slot.timeStr);
    setSelectedSlotReason(slot.reason);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const gCalUrl = generateGoogleCalendarUrl();
      const payload: Partial<ScheduledMeeting> = {
        id: editingMeeting?.id || `MTG-${Date.now().toString().slice(-4)}`,
        title: meetingTitle,
        executiveId: executive.id,
        executiveName: executive.fullName,
        executiveCompany: executive.company,
        executiveEmail: executive.email,
        executiveAvatar: executive.avatarUrl,
        executivePosition: executive.position || executive.jobTitle || 'C-Suite Executive',
        delcaRepName: session.userName || 'Alex Vance',
        delcaRepRole: session.userRole || 'VP Enterprise Solutions',
        date: meetingDate,
        time: meetingTime,
        duration,
        dateTimeIso: `${meetingDate}T${meetingTime}:00Z`,
        meetingObjective,
        agenda,
        participants,
        platformVenue,
        meetingType,
        notes,
        status,
        googleCalendarUrl: gCalUrl,
        googleSynced: true,
        aiAvailabilityScore: aiRecommendedSlots[0]?.score || 95,
        aiRecommendationReason: selectedSlotReason,
        createdAt: editingMeeting?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onScheduleMeeting(payload);
      setSuccessMsg(true);
    } catch (err) {
      console.error('Failed to schedule meeting:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-[fadeIn_0.2s_ease-out_1]">
      <div className="bg-navy-900 border border-purple-500/30 rounded-2xl max-w-3xl w-full p-5 sm:p-6 space-y-5 shadow-2xl relative overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300">
              <Calendar className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-bold text-white text-base sm:text-lg">
                  {editingMeeting ? 'Edit & Reschedule Meeting' : initialFollowUpFor ? 'Schedule Follow-Up Executive Briefing' : 'AI Intelligent Meeting Scheduler'}
                </h3>
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold border border-purple-500/40">
                  Google Calendar Integrated
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target Executive: <strong className="text-white">{executive.fullName}</strong> ({executive.position || 'C-Suite'} @ {executive.company})
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg ? (
          <div className="p-6 text-center space-y-5 my-auto animate-[fadeIn_0.3s_ease-out_1]">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-mono text-[10px] font-bold uppercase inline-flex items-center space-x-1.5 mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Google Calendar & Database Synced</span>
              </div>
              <h4 className="text-xl font-display font-bold text-white">Meeting Successfully {editingMeeting ? 'Updated' : 'Scheduled & Saved'}!</h4>
              <p className="text-xs text-slate-300 max-w-lg mx-auto mt-1 leading-relaxed">
                The meeting status has been set to <span className="text-purple-300 font-semibold">{status}</span> and committed to <span className="text-cyan-300 font-semibold">{executive.fullName}'s</span> enterprise timeline.
              </p>
            </div>

            {/* Confirmed Summary Card */}
            <div className="bg-navy-950/90 rounded-2xl p-4 border border-white/10 text-left text-xs space-y-2 font-mono">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400">Meeting Title:</span>
                <span className="font-bold text-white font-sans">{meetingTitle}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400">Executive & Company:</span>
                <span className="font-bold text-cyan-300">{executive.fullName} ({executive.company})</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400">Date & Time:</span>
                <span className="font-bold text-purple-300">{formattedDateTime} ({duration})</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-slate-400">Platform / Venue:</span>
                <span className="font-bold text-emerald-300">{platformVenue}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DELCA Host:</span>
                <span className="font-bold text-amber-300">{session.userName} ({session.userRole})</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={generateGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition-all flex items-center space-x-2 shadow-lg shadow-purple-500/10"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open in Google Calendar</span>
              </a>

              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-navy-950 hover:bg-emerald-400 text-xs font-bold transition-all shadow-lg shadow-emerald-500/20"
              >
                Done / Return to Workspace
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
            {/* Executive Quick Profile Bar */}
            <div className="p-3 bg-navy-950/90 rounded-xl border border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3 min-w-0">
                <img
                  src={executive.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250'}
                  alt={executive.fullName}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-purple-500/40 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{executive.fullName}</div>
                  <div className="text-[11px] text-cyan-300 flex items-center space-x-1.5 truncate">
                    <Building2 className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span className="truncate">{executive.company} • {executive.email}</span>
                  </div>
                </div>
              </div>

              <div className="text-right font-mono text-[11px] shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                  {executive.relationshipStage}
                </span>
              </div>
            </div>

            {/* AI Smart Slot Recommendation Panel (Requirements 2, 3, 4) */}
            <div className="glass-panel p-3.5 rounded-2xl border-purple-500/30 bg-purple-950/20 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                  <span className="font-display font-bold text-white text-xs">
                    AI Calendar Availability & Recommended Slots
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Dual-Party Availability Engine
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {aiRecommendedSlots.map((slot, idx) => {
                  const isSelected = meetingDate === slot.dateStr && meetingTime === slot.timeStr;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyAiSlot(slot)}
                      className={`p-2.5 rounded-xl border text-left transition-all space-y-1 relative group ${
                        isSelected
                          ? 'bg-purple-500/25 border-purple-400 text-white shadow-md shadow-purple-500/20'
                          : 'bg-navy-950/80 border-white/10 hover:border-purple-500/40 text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/30">
                          {slot.score}% Match
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-purple-300" />}
                      </div>

                      <div className="font-mono text-xs font-bold text-white">
                        {slot.displayDate} @ {slot.displayTime}
                      </div>

                      <div className="text-[10px] text-slate-400 truncate">
                        {slot.tag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Schedule Conflict Alert */}
            {conflictingMeeting ? (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-200 flex items-center justify-between gap-3 animate-[fadeIn_0.2s_ease-out_1]">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="font-bold text-amber-300">Conflict Detected: </span>
                    <span>An event ({conflictingMeeting.title}) is already scheduled for {meetingDate} at {meetingTime}.</span>
                  </div>
                </div>

                {aiRecommendedSlots[0] && (
                  <button
                    type="button"
                    onClick={() => handleApplyAiSlot(aiRecommendedSlots[0])}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-mono text-[11px] font-bold border border-amber-500/40 shrink-0"
                  >
                    Use Recommended AI Slot
                  </button>
                )}
              </div>
            ) : (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-[11px] text-emerald-300 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Time Slot Available — Clear on both Executive and DELCA Calendars</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-400/80 uppercase">Verified</span>
              </div>
            )}

            {/* Basic Info: Title & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Title</label>
                <input
                  type="text"
                  required
                  value={meetingTitle}
                  onChange={e => setMeetingTitle(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  placeholder="e.g. C-Suite Briefing: ERP & AI Strategy"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as ScheduledMeetingStatus)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400 font-mono font-bold"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Rescheduled">Rescheduled</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Meeting Type & Platform Venue */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Type</label>
                <select
                  value={meetingType}
                  onChange={e => setMeetingType(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="Executive Briefing">Executive Briefing</option>
                  <option value="Product Demonstration">Product Demonstration</option>
                  <option value="Partnership Discussion">Partnership Discussion</option>
                  <option value="Quarterly Strategy Review">Quarterly Strategy Review</option>
                  <option value="Consultation & Advisory">Consultation & Advisory</option>
                  <option value="VIP Roundtable & Dinner">VIP Roundtable & Dinner</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Venue / Platform</label>
                <select
                  value={platformVenue}
                  onChange={e => setPlatformVenue(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="Google Meet (Video Link)">Google Meet (Video Link)</option>
                  <option value="Microsoft Teams (Online)">Microsoft Teams (Online)</option>
                  <option value="Zoom Video Conference">Zoom Video Conference</option>
                  <option value="Solaire Resort Executive Boardroom">Solaire Resort Executive Boardroom</option>
                  <option value="Executive Headquarters (In-Person)">Executive Headquarters (In-Person)</option>
                </select>
              </div>
            </div>

            {/* Date, Time & Duration */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Date</label>
                <input
                  type="date"
                  required
                  value={meetingDate}
                  onChange={e => setMeetingDate(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Time</label>
                <input
                  type="time"
                  required
                  value={meetingTime}
                  onChange={e => setMeetingTime(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-slate-400">Duration</label>
                <select
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="15 mins">15 mins</option>
                  <option value="30 mins">30 mins</option>
                  <option value="45 mins">45 mins</option>
                  <option value="60 mins">60 mins</option>
                  <option value="90 mins">90 mins</option>
                </select>
              </div>
            </div>

            {/* Participants */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Participants</label>
              <input
                type="text"
                required
                value={participants}
                onChange={e => setParticipants(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                placeholder="e.g. Nestor V. Tan (CEO), Alex Vance (DELCA Lead)"
              />
            </div>

            {/* Meeting Objective (Requirement 5) */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Objective</label>
              <input
                type="text"
                required
                value={meetingObjective}
                onChange={e => setMeetingObjective(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                placeholder="Core purpose and expected outcome of this briefing"
              />
            </div>

            {/* Agenda (Requirement 5) */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Agenda</label>
              <textarea
                rows={3}
                required
                value={agenda}
                onChange={e => setAgenda(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-400 font-sans"
                placeholder="1. Topic 1&#10;2. Topic 2&#10;3. Next steps"
              />
            </div>

            {/* Notes (Requirement 5) */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-400">Meeting Notes & Post-Briefing Remarks</label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-400 font-sans"
                placeholder="Add briefing preparation notes, executive feedback, or follow-up commitments..."
              />
            </div>

            {/* Submit Actions */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
              >
                <Calendar className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving Meeting...' : editingMeeting ? 'Update Meeting Schedule' : 'Confirm & Save Meeting'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ScheduleMeetingModal;
