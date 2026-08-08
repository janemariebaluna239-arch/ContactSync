import React, { useState, useEffect, useMemo } from 'react';
import { 
  X,
  Mail,
  Eye,
  Inbox,
  Clock,
  MessageSquare,
  Zap,
  Filter,
  Users,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Search,
  Download,
  Smartphone,
  Sparkles,
  CheckCheck,
  Calendar,
  ChevronRight,
  Send,
  BarChart2,
  TrendingUp,
  FileText,
  Copy,
  Check,
  Reply,
  ExternalLink,
  RefreshCw,
  Archive,
  Tag,
  AlertCircle,
  History,
  Activity,
  CalendarDays,
  ListFilter,
  Bell,
  Plus,
  CheckCircle
} from 'lucide-react';
import { 
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Executive, DELCAEvent, UserRole, AuthenticGmailMessage, GmailFolder, ScheduledMeeting, EmailConversationThread, InboundEmailReply } from '../types';
import { getRolePermissions } from '../lib/rbac';

interface OpportunityAnalyticsViewProps {
  executives: Executive[];
  events: DELCAEvent[];
  scheduledMeetings?: ScheduledMeeting[];
  emailThreads?: EmailConversationThread[];
  inboundEmailReplies?: InboundEmailReply[];
  onComposeEmail?: (exec: Executive, customSubject?: string, customBody?: string) => void;
  onScheduleMeeting?: (exec?: Executive) => void;
  onAddInteractionNote?: (execId: string, type: 'Note' | 'Email' | 'Meeting' | 'Call' | 'Event Attendance', content: string) => Promise<void>;
  userRole?: UserRole | string;
}

export default function OpportunityAnalyticsView({
  executives,
  events,
  scheduledMeetings = [],
  emailThreads = [],
  inboundEmailReplies = [],
  onComposeEmail,
  onScheduleMeeting,
  onAddInteractionNote,
  userRole
}: OpportunityAnalyticsViewProps) {
  const permissions = getRolePermissions(userRole as UserRole);

  // Helper for exact Date and Time formatting for email given and email sent/received
  const formatDateTimeWithExactTime = (dateIsoOrString: string, mode: 'sent' | 'received' | 'general' = 'general') => {
    if (!dateIsoOrString) return '';
    const d = new Date(dateIsoOrString);
    if (isNaN(d.getTime())) {
      if (mode === 'sent' && !dateIsoOrString.toLowerCase().includes('sent')) return `Sent ${dateIsoOrString}`;
      if (mode === 'received' && !dateIsoOrString.toLowerCase().includes('received')) return `Received ${dateIsoOrString}`;
      return dateIsoOrString;
    }
    
    const now = new Date();
    const isToday = d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

    if (mode === 'sent') {
      return isToday ? `Sent Today at ${timeStr}` : `Sent ${dateStr} at ${timeStr}`;
    }
    if (mode === 'received') {
      return isToday ? `Received Today at ${timeStr}` : `Received ${dateStr} at ${timeStr}`;
    }
    return isToday ? `Today at ${timeStr}` : `${dateStr} (${timeStr})`;
  };

  // Core view mode: 'overview' (BI Telemetry & Daily Graphs), 'timeline' (Today Summary & History), 'unread_history' (Unread Breakdown by Date), 'messaging' (Gmail Hub), or 'audit' (Recipient Audit)
  const [mainTab, setMainTab] = useState<'overview' | 'timeline' | 'unread_history' | 'messaging' | 'audit'>('overview');

  // Active folder for Gmail Messaging Center
  const [activeFolder, setActiveFolder] = useState<GmailFolder>('New Messages');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedClientFilter, setSelectedClientFilter] = useState<string>('all');
  
  // Date Filtering State for BI Analytics
  const [dateRangeMode, setDateRangeMode] = useState<'7days' | '14days' | '30days' | 'specific'>('7days');
  const [specificDate, setSpecificDate] = useState<string>('2026-08-04');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<string>('all');

  // Modal States for Quick Dispatch & Manual History Logging
  const [isComposeModalOpen, setIsComposeModalOpen] = useState<boolean>(false);
  const [composeExecId, setComposeExecId] = useState<string>('');
  const [composeSubject, setComposeSubject] = useState<string>('');
  const [composeBody, setComposeBody] = useState<string>('');

  const [isAddHistoryModalOpen, setIsAddHistoryModalOpen] = useState<boolean>(false);
  const [historyExecId, setHistoryExecId] = useState<string>('');
  const [historyType, setHistoryType] = useState<'Email' | 'Meeting' | 'Call' | 'Note'>('Email');
  const [historyContent, setHistoryContent] = useState<string>('');

  // Sync state
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('Just now');

  // Authentic Gmail Messages State (Deduplicated)
  const [messages, setMessages] = useState<AuthenticGmailMessage[]>(() => {
    const initialList: AuthenticGmailMessage[] = [];

    executives.forEach((exec, idx) => {
      const searchParam = encodeURIComponent(exec.email);
      const gmailLink = `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`;

      if (idx % 3 === 0) {
        initialList.push({
          id: `GMSG-NEW-${exec.id}`,
          gmailThreadId: `thread-new-${exec.id}`,
          senderName: exec.fullName,
          senderEmail: exec.email,
          subject: `Executive Inquiry: ${exec.company} Digital Roadmap`,
          date: `Today at 0${8 + (idx % 4)}:${15 + idx * 2} AM`,
          folder: 'New Messages',
          isUnread: true,
          status: 'New Message',
          executiveId: exec.id,
          companyName: exec.company,
          gmailUrl: gmailLink
        });
      }

      if (idx % 2 === 0) {
        initialList.push({
          id: `GMSG-UNREAD-${exec.id}`,
          gmailThreadId: `thread-unread-${exec.id}`,
          senderName: exec.fullName,
          senderEmail: exec.email,
          subject: `Briefing Request: DELCA ERP & ${exec.company}`,
          date: `Yesterday at 04:${10 + idx * 3} PM`,
          folder: 'Unread',
          isUnread: true,
          status: 'Unread',
          executiveId: exec.id,
          companyName: exec.company,
          gmailUrl: gmailLink
        });
      }

      if (idx % 4 === 1) {
        initialList.push({
          id: `GMSG-REPLIED-${exec.id}`,
          gmailThreadId: `thread-replied-${exec.id}`,
          senderName: exec.fullName,
          senderEmail: exec.email,
          subject: `Re: Executive Leadership Summit Invitation`,
          date: `Aug 02, 2026 at 11:45 AM`,
          folder: 'Replied',
          isUnread: false,
          status: 'Replied',
          executiveId: exec.id,
          companyName: exec.company,
          gmailUrl: gmailLink
        });
      }

      if (idx % 5 === 4) {
        initialList.push({
          id: `GMSG-ARCHIVED-${exec.id}`,
          gmailThreadId: `thread-archived-${exec.id}`,
          senderName: exec.fullName,
          senderEmail: exec.email,
          subject: `Past Meeting Summary & Follow-up`,
          date: `Jul 28, 2026 at 02:15 PM`,
          folder: 'Archived',
          isUnread: false,
          status: 'Archived',
          executiveId: exec.id,
          companyName: exec.company,
          gmailUrl: gmailLink
        });
      }
    });

    events.slice(0, 3).forEach((evt, i) => {
      const exec = executives[i % executives.length];
      if (exec) {
        const searchParam = encodeURIComponent(exec.email);
        initialList.push({
          id: `GMSG-SENT-INV-${evt.id}-${exec.id}`,
          gmailThreadId: `thread-sent-${evt.id}`,
          senderName: 'Jane Marie Baluna',
          senderEmail: 'janemariebaluna239@gmail.com',
          subject: `VIP Executive Invitation: ${evt.name}`,
          date: `Today at 09:00 AM`,
          folder: 'Sent Invitations',
          isUnread: false,
          status: 'Sent',
          exactContent: `Dear ${exec.fullName},\n\nIt is our distinct privilege to extend an exclusive VIP invitation to you for ${evt.name}.\n\nEvent Details:\n- Date: ${evt.date}\n- Venue: ${evt.venue}\n- Target Persona: ${exec.position} @ ${exec.company}\n\nWe look forward to hosting you.\n\nWarm regards,\nJane Marie Baluna\nDELCA Enterprise Solutions`,
          executiveId: exec.id,
          companyName: exec.company,
          gmailUrl: `https://mail.google.com/mail/u/0/#search/${searchParam}`
        });
      }
    });

    const uniqueMap = new Map<string, AuthenticGmailMessage>();
    initialList.forEach(m => uniqueMap.set(m.id, m));
    return Array.from(uniqueMap.values());
  });

  // Dispatch new email handler (updates dispatched counter immediately)
  const handleDispatchNewEmail = async () => {
    if (!composeExecId) return;
    const exec = executives.find(e => e.id === composeExecId);
    if (!exec) return;

    const searchParam = encodeURIComponent(exec.email);
    const nowIso = new Date().toISOString();
    const newMsg: AuthenticGmailMessage = {
      id: `GMSG-SENT-${Date.now()}`,
      gmailThreadId: `thread-sent-${Date.now()}`,
      senderName: 'Jane Marie Baluna',
      senderEmail: 'janemariebaluna239@gmail.com',
      subject: composeSubject || `Executive Briefing: ${exec.company}`,
      date: nowIso,
      folder: 'Sent Invitations',
      isUnread: false,
      status: 'Sent',
      exactContent: composeBody || `Dispatched email to ${exec.fullName} (${exec.email}).`,
      executiveId: exec.id,
      companyName: exec.company,
      gmailUrl: `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`
    };

    setMessages(prev => [newMsg, ...prev]);

    if (onAddInteractionNote) {
      await onAddInteractionNote(exec.id, 'Email', `Dispatched Email: ${composeSubject}\n\n${composeBody}`);
    }

    if (onComposeEmail) {
      onComposeEmail(exec, composeSubject, composeBody);
    }

    setIsComposeModalOpen(false);
    setComposeSubject('');
    setComposeBody('');
  };

  // Add manual history log handler
  const handleSaveManualHistoryLog = async () => {
    if (!historyExecId || !historyContent) return;
    const exec = executives.find(e => e.id === historyExecId);
    if (!exec) return;

    if (onAddInteractionNote) {
      await onAddInteractionNote(historyExecId, historyType, historyContent);
    }

    setIsAddHistoryModalOpen(false);
    setHistoryContent('');
  };

  // Fetch messages from backend API if available
  const fetchBackendGmailMessages = async () => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/gmail/messages');
      if (res.ok) {
        const data = await res.json();
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(prev => {
            const map = new Map<string, AuthenticGmailMessage>();
            prev.forEach(m => map.set(m.id, m));
            data.messages.forEach((m: AuthenticGmailMessage) => map.set(m.id, m));
            return Array.from(map.values());
          });
        }
      }
    } catch (err) {
      console.warn('Backend Gmail sync notice:', err);
    } finally {
      setIsSyncing(false);
      setLastSyncedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  };

  useEffect(() => {
    fetchBackendGmailMessages();
    const interval = setInterval(() => {
      fetchBackendGmailMessages();
    }, 25000);
    return () => clearInterval(interval);
  }, []);

  // Continuously sync inbound email replies from props so whenever a client sends another message, it immediately notifies and appears in BI Analytics!
  useEffect(() => {
    if (!inboundEmailReplies || inboundEmailReplies.length === 0) return;

    setMessages(prev => {
      const existingIds = new Set(prev.map(m => m.id));
      const newInboundItems: AuthenticGmailMessage[] = [];

      inboundEmailReplies.forEach(reply => {
        const msgId = `GMSG-INBOUND-${reply.id}`;
        if (!existingIds.has(msgId)) {
          const exec = executives.find(e => e.id === reply.executiveId);
          const searchParam = encodeURIComponent(reply.senderEmail || (exec ? exec.email : 'inbox'));
          newInboundItems.push({
            id: msgId,
            gmailThreadId: reply.gmailThreadId || `thread-inbound-${reply.id}`,
            senderName: reply.senderName || (exec ? exec.fullName : 'Executive Client'),
            senderEmail: reply.senderEmail || (exec ? exec.email : 'executive@company.com'),
            subject: reply.subject || `Inbound Reply: ${exec?.company || 'Executive Inquiry'}`,
            date: reply.receivedAt || new Date().toISOString(),
            folder: 'New Messages',
            isUnread: true,
            status: 'New Message',
            exactContent: reply.body,
            executiveId: reply.executiveId || exec?.id,
            companyName: exec?.company,
            gmailUrl: `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`
          });
        }
      });

      if (newInboundItems.length === 0) return prev;
      return [...newInboundItems, ...prev];
    });
  }, [inboundEmailReplies, executives]);

  const handleUpdateMessageStatus = async (msgId: string, newFolder: GmailFolder, newStatus?: AuthenticGmailMessage['status'], markRead: boolean = true) => {
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        return {
          ...m,
          folder: newFolder,
          status: newStatus || (newFolder === 'Archived' ? 'Archived' : newFolder === 'Replied' ? 'Replied' : 'Unread'),
          isUnread: markRead ? false : m.isUnread
        };
      }
      return m;
    }));

    try {
      await fetch(`/api/gmail/messages/${msgId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folder: newFolder,
          isUnread: markRead ? false : undefined,
          status: newStatus
        })
      });
    } catch (e) {
      console.warn('Status update API notice:', e);
    }
  };

  const handleOpenInGmail = (msg: AuthenticGmailMessage) => {
    // Automatically mark message as read and clear from unread list when opening in Gmail!
    if (msg.isUnread || msg.folder === 'New Messages' || msg.folder === 'Unread') {
      handleUpdateMessageStatus(msg.id, 'Archived', 'Archived', true);
    }
    const searchParam = encodeURIComponent(msg.senderEmail || msg.subject || 'inbox');
    const targetUrl = msg.gmailUrl || `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const deduplicatedMessages: AuthenticGmailMessage[] = Array.from(
    new Map<string, AuthenticGmailMessage>(messages.map(m => [m.id, m])).values()
  );

  // Helper to check if a date string/ISO matches a target YYYY-MM-DD date key
  const isMatchingDateKey = (dateIsoOrStr: string | undefined, targetDateKey: string) => {
    if (!dateIsoOrStr) return false;
    const todayKey = new Date().toISOString().slice(0, 10);
    
    // Relative "Today" text label check if target is today
    if (targetDateKey === todayKey && dateIsoOrStr.toLowerCase().includes('today')) {
      return true;
    }
    
    // Match ISO prefix YYYY-MM-DD
    if (dateIsoOrStr.length >= 10 && dateIsoOrStr.slice(0, 10) === targetDateKey) {
      return true;
    }

    const d = new Date(dateIsoOrStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10) === targetDateKey;
    }
    return false;
  };

  const todayKey = new Date().toISOString().slice(0, 10);

  // Folder Counts
  const newCount = deduplicatedMessages.filter(m => 
    (m.folder === 'New Messages' || (m.isUnread && m.status === 'New Message')) &&
    isMatchingDateKey(m.date, todayKey)
  ).length;

  const unreadCount = deduplicatedMessages.filter(m => m.isUnread || m.folder === 'Unread').length;
  const repliedCount = deduplicatedMessages.filter(m => m.folder === 'Replied' || m.status === 'Replied').length;
  const sentCount = deduplicatedMessages.filter(m => m.folder === 'Sent Invitations' || m.status === 'Sent').length;
  const archivedCount = deduplicatedMessages.filter(m => m.folder === 'Archived').length;

  const filteredFolderMessages = deduplicatedMessages.filter(m => {
    let matchesFolder = m.folder === activeFolder;

    // For 'New Messages', strictly restrict to messages received TODAY (this day)
    if (activeFolder === 'New Messages') {
      const isToday = isMatchingDateKey(m.date, todayKey);
      matchesFolder = (m.folder === 'New Messages' || (m.isUnread && m.status === 'New Message')) && isToday;
    }

    const matchesSearch = !searchQuery || 
      m.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.senderEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.companyName && m.companyName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesFolder && matchesSearch;
  });

  // --- DYNAMIC DAILY METRICS GENERATION FOR BI ANALYTICS (BY DAY) ---
  const dailyMetricsByDay = useMemo(() => {
    const daysCount = dateRangeMode === '14days' ? 14 : dateRangeMode === '30days' ? 30 : 7;
    const today = new Date(); // Actual current runtime date
    
    const daySeries: Array<{
      dateKey: string;
      displayLabel: string;
      dispatched: number;
      read: number;
      replied: number;
      meetingsBooked: number;
      executivesInvolved: string[];
    }> = [];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().slice(0, 10);
      const displayLabel = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });

      const filteredExecs = selectedClientFilter === 'all' 
        ? executives 
        : executives.filter(e => e.id === selectedClientFilter);

      let dispatchedCount = 0;
      let readCount = 0;
      let repliedCount = 0;
      let meetingsCount = 0;
      const involvedExecsSet = new Set<string>();

      // 1) Scheduled Meetings for this date
      scheduledMeetings.forEach(m => {
        const mDate = m.date || (m.dateTimeIso ? m.dateTimeIso.slice(0, 10) : '');
        if (isMatchingDateKey(mDate, isoDate)) {
          if (selectedClientFilter === 'all' || m.executiveId === selectedClientFilter) {
            meetingsCount++;
            if (m.executiveName) involvedExecsSet.add(m.executiveName);
          }
        }
      });

      // 2) Interaction History for this date
      filteredExecs.forEach(exec => {
        if (exec.interactionHistory) {
          exec.interactionHistory.forEach(log => {
            if (isMatchingDateKey(log.timestamp, isoDate)) {
              involvedExecsSet.add(exec.fullName);
              if (log.type === 'Email') dispatchedCount++;
              if (log.type === 'Meeting') meetingsCount++;
            }
          });
        }
      });

      // 3) Deduplicated Messages for this date
      deduplicatedMessages.forEach(msg => {
        if (selectedClientFilter === 'all' || msg.executiveId === selectedClientFilter) {
          if (isMatchingDateKey(msg.date, isoDate)) {
            const exec = executives.find(e => e.id === msg.executiveId);
            if (exec) involvedExecsSet.add(exec.fullName);

            if (msg.folder === 'Sent Invitations' || msg.status === 'Sent') {
              dispatchedCount++;
            }
            if (msg.folder === 'Archived' || (!msg.isUnread && msg.folder !== 'Sent Invitations')) {
              readCount++;
            }
            if (msg.folder === 'Replied' || msg.status === 'Replied') {
              repliedCount++;
            }
          }
        }
      });

      // 4) Email Threads for this date
      emailThreads.forEach(thread => {
        if (selectedClientFilter === 'all' || thread.executiveId === selectedClientFilter) {
          thread.messages.forEach(m => {
            if (isMatchingDateKey(m.timestamp, isoDate)) {
              if (thread.executiveName) involvedExecsSet.add(thread.executiveName);
              if (m.isOutbound) {
                dispatchedCount++;
              } else {
                repliedCount++;
              }
            }
          });
        }
      });

      daySeries.push({
        dateKey: isoDate,
        displayLabel,
        dispatched: dispatchedCount,
        read: readCount,
        replied: repliedCount,
        meetingsBooked: meetingsCount,
        executivesInvolved: Array.from(involvedExecsSet)
      });
    }

    return daySeries;
  }, [executives, scheduledMeetings, deduplicatedMessages, emailThreads, dateRangeMode, selectedClientFilter]);

  // --- TODAY'S METRICS SUMMARY (DYNAMICALLY BASED ON SELECTED DATE / CURRENT RUNTIME DATE) ---
  const todaySummary = useMemo(() => {
    const targetDateKey = dateRangeMode === 'specific' ? specificDate : new Date().toISOString().slice(0, 10);
    
    // Find matching day data from dailyMetricsByDay or fallback to pure 0 if no transactions
    const dayMatch = dailyMetricsByDay.find(d => d.dateKey === targetDateKey) || dailyMetricsByDay[dailyMetricsByDay.length - 1];

    const dispatched = dayMatch ? dayMatch.dispatched : 0;
    const read = dayMatch ? dayMatch.read : 0;
    const replied = dayMatch ? dayMatch.replied : 0;
    const meetingsBooked = dayMatch ? dayMatch.meetingsBooked : 0;

    const readRate = dispatched > 0 ? ((read / dispatched) * 100).toFixed(1) : '0';
    const replyRate = dispatched > 0 ? ((replied / dispatched) * 100).toFixed(1) : '0';

    return {
      dispatched,
      read,
      readRate,
      replied,
      replyRate,
      meetingsBooked
    };
  }, [dailyMetricsByDay, dateRangeMode, specificDate]);

  // --- UNREAD MESSAGES HISTORY BREAKDOWN BY DATE ---
  const unreadHistoryByDate = useMemo(() => {
    const groupsMap = new Map<string, {
      dateKey: string;
      displayDateLabel: string;
      messages: AuthenticGmailMessage[];
    }>();

    let unreadItems = deduplicatedMessages.filter(
      m => m.isUnread || m.folder === 'Unread' || m.folder === 'New Messages'
    );

    if (selectedClientFilter !== 'all') {
      unreadItems = unreadItems.filter(m => m.executiveId === selectedClientFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      unreadItems = unreadItems.filter(m =>
        m.senderName.toLowerCase().includes(q) ||
        m.senderEmail.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        (m.companyName && m.companyName.toLowerCase().includes(q)) ||
        m.exactContent.toLowerCase().includes(q)
      );
    }

    unreadItems.forEach(msg => {
      let dateKey = new Date().toISOString().slice(0, 10);
      let displayDateLabel = 'Today';

      if (msg.date) {
        const d = new Date(msg.date);
        if (!isNaN(d.getTime())) {
          dateKey = d.toISOString().slice(0, 10);
          const now = new Date();
          const yesterday = new Date();
          yesterday.setDate(now.getDate() - 1);

          const isToday = d.getDate() === now.getDate() &&
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear();

          const isYesterday = d.getDate() === yesterday.getDate() &&
            d.getMonth() === yesterday.getMonth() &&
            d.getFullYear() === yesterday.getFullYear();

          const formattedDate = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

          if (isToday) {
            displayDateLabel = `Today (${formattedDate})`;
          } else if (isYesterday) {
            displayDateLabel = `Yesterday (${formattedDate})`;
          } else {
            displayDateLabel = formattedDate;
          }
        } else {
          if (msg.date.toLowerCase().includes('today')) {
            const nowStr = new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
            dateKey = new Date().toISOString().slice(0, 10);
            displayDateLabel = `Today (${nowStr})`;
          } else {
            dateKey = msg.date.slice(0, 10);
            displayDateLabel = msg.date;
          }
        }
      }

      if (!groupsMap.has(dateKey)) {
        groupsMap.set(dateKey, {
          dateKey,
          displayDateLabel,
          messages: []
        });
      }

      groupsMap.get(dateKey)!.messages.push(msg);
    });

    return Array.from(groupsMap.values()).sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [deduplicatedMessages, selectedClientFilter, searchQuery]);

  // --- DYNAMIC CHRONOLOGICAL CLIENT ACTIVITY TIMELINE & HISTORY ---
  const aggregatedTimelineHistory = useMemo(() => {
    const historyList: Array<{
      id: string;
      dateIso: string;
      displayDate: string;
      execName: string;
      execEmail: string;
      execCompany: string;
      execAvatar?: string;
      type: 'Dispatched Email' | 'Read/Opened' | 'Inbound Reply' | 'Meeting Scheduled' | 'Stage Update';
      title: string;
      description: string;
      statusBadge: string;
      statusColor: string;
      gmailUrl?: string;
      execId: string;
    }> = [];

    scheduledMeetings.forEach(m => {
      const searchParam = encodeURIComponent(m.executiveEmail || m.executiveName);
      historyList.push({
        id: `TL-MTG-${m.id}`,
        dateIso: m.dateTimeIso || `${m.date}T${m.time}:00Z`,
        displayDate: `${m.date} at ${m.time}`,
        execName: m.executiveName,
        execEmail: m.executiveEmail || 'executive@company.com',
        execCompany: m.executiveCompany,
        execAvatar: m.executiveAvatar,
        type: 'Meeting Scheduled',
        title: `Meeting Briefing Scheduled: ${m.title}`,
        description: `Objective: ${m.meetingObjective || m.agenda || 'Executive Briefing'}. Venue/Link: ${m.platformVenue} (${m.duration}).`,
        statusBadge: m.status || 'Confirmed',
        statusColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        gmailUrl: `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`,
        execId: m.executiveId
      });
    });

    deduplicatedMessages.forEach(m => {
      const exec = executives.find(e => e.id === m.executiveId);
      const isOutbound = m.folder === 'Sent Invitations' || m.status === 'Sent';
      historyList.push({
        id: `TL-MSG-${m.id}`,
        dateIso: m.date,
        displayDate: formatDateTimeWithExactTime(m.date, isOutbound ? 'sent' : 'received'),
        execName: m.senderName || exec?.fullName || 'Client Executive',
        execEmail: m.senderEmail,
        execCompany: m.companyName || exec?.company || 'Enterprise',
        execAvatar: exec?.avatarUrl,
        type: isOutbound ? 'Dispatched Email' : m.folder === 'Replied' ? 'Inbound Reply' : 'Read/Opened',
        title: m.subject,
        description: m.exactContent ? m.exactContent.slice(0, 140) + '...' : `Gmail message folder: ${m.folder}. Communication logged for client history.`,
        statusBadge: m.status,
        statusColor: m.status === 'Replied' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
        gmailUrl: m.gmailUrl,
        execId: m.executiveId || ''
      });
    });

    emailThreads.forEach(thread => {
      const exec = executives.find(e => e.id === thread.executiveId);
      thread.messages.forEach(m => {
        const isSent = m.isOutbound;
        historyList.push({
          id: `TL-ETHREAD-${m.id}`,
          dateIso: m.timestamp,
          displayDate: formatDateTimeWithExactTime(m.timestamp, isSent ? 'sent' : 'received'),
          execName: isSent ? `To: ${thread.executiveName}` : thread.executiveName,
          execEmail: thread.executiveEmail,
          execCompany: thread.executiveCompany || exec?.company || 'Enterprise',
          execAvatar: thread.executiveAvatar || exec?.avatarUrl,
          type: isSent ? 'Dispatched Email' : 'Inbound Reply',
          title: thread.subject,
          description: m.body ? (m.body.length > 140 ? m.body.slice(0, 140) + '...' : m.body) : 'Email message thread entry',
          statusBadge: m.status,
          statusColor: isSent ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          gmailUrl: m.gmailUrl || `https://mail.google.com/mail/u/0/#search/from%3A${encodeURIComponent(thread.executiveEmail)}`,
          execId: thread.executiveId
        });
      });
    });

    executives.forEach(exec => {
      if (exec.interactionHistory) {
        exec.interactionHistory.forEach((log, idx) => {
          historyList.push({
            id: `TL-LOG-${exec.id}-${idx}`,
            dateIso: log.timestamp || new Date().toISOString(),
            displayDate: formatDateTimeWithExactTime(log.timestamp, log.type === 'Email' ? 'sent' : 'general'),
            execName: exec.fullName,
            execEmail: exec.email,
            execCompany: exec.company,
            execAvatar: exec.avatarUrl,
            type: log.type === 'Email' ? 'Dispatched Email' : log.type === 'Meeting' ? 'Meeting Scheduled' : 'Stage Update',
            title: `${log.type} Interaction Record`,
            description: log.content || `Logged interaction with ${exec.fullName} (${exec.position}).`,
            statusBadge: 'Logged',
            statusColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
            gmailUrl: `https://mail.google.com/mail/u/0/#search/from%3A${encodeURIComponent(exec.email)}`,
            execId: exec.id
          });
        });
      }
    });

    return historyList.filter(item => {
      const matchesClient = selectedClientFilter === 'all' || item.execId === selectedClientFilter;
      const matchesType = historyTypeFilter === 'all' || item.type.toLowerCase().includes(historyTypeFilter.toLowerCase());
      const matchesDate = dateRangeMode !== 'specific' || item.dateIso.includes(specificDate) || item.displayDate.includes(specificDate);
      const matchesSearch = !searchQuery || 
        item.execName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.execCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesClient && matchesType && matchesDate && matchesSearch;
    });
  }, [scheduledMeetings, deduplicatedMessages, executives, selectedClientFilter, historyTypeFilter, dateRangeMode, specificDate, searchQuery]);

  return (
    <div className="space-y-6">
      {/* HERO BANNER & NAVIGATION */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 p-6 border border-cyan-500/30 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1.5">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              <span>DELCA BI Analytics & Client History Hub</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Business Intelligence & Daily Communication Analytics
            </h1>
            <p className="text-slate-300 text-xs md:text-sm max-w-3xl mt-1.5 leading-relaxed">
              Real-time daily telemetry graphs, dispatched email tracking, read/replied rates, and chronological history logs automatically updated per client.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                if (executives.length > 0) setComposeExecId(executives[0].id);
                setIsComposeModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-mono text-xs font-bold transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Compose & Dispatch Email</span>
            </button>

            <button
              onClick={fetchBackendGmailMessages}
              disabled={isSyncing}
              className="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold transition-all flex items-center space-x-2 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Telemetry'}</span>
            </button>

            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-mono font-bold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Updates</span>
            </span>
          </div>
        </div>

        {/* PRIMARY TAB NAVIGATION */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-5 border-t border-white/10">
          <button
            onClick={() => setMainTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
              mainTab === 'overview'
                ? 'bg-cyan-500 text-navy-950 shadow-lg shadow-cyan-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>1. BI Telemetry & Daily Graphs</span>
          </button>

          <button
            onClick={() => setMainTab('timeline')}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
              mainTab === 'timeline'
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <History className="w-4 h-4" />
            <span>2. Today Summary & Client History Timeline</span>
          </button>

          <button
            onClick={() => setMainTab('unread_history')}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 relative ${
              mainTab === 'unread_history'
                ? 'bg-amber-500 text-navy-950 shadow-lg shadow-amber-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Bell className="w-4 h-4 text-amber-300" />
            <span>3. Unread History by Date</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-navy-950 font-extrabold text-[10px] animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMainTab('messaging')}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 relative ${
              mainTab === 'messaging'
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>4. Gmail Message Center</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white font-extrabold text-[10px] animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMainTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
              mainTab === 'audit'
                ? 'bg-emerald-500 text-navy-950 shadow-lg shadow-emerald-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>5. Executive Recipient Directory</span>
          </button>
        </div>
      </div>

      {/* NEW UNREAD EMAIL RECEIVED NOTIFICATION ALERT BANNER */}
      {unreadCount > 0 && (
        <div className="bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-cyan-500/20 border border-amber-500/40 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <Bell className="w-5 h-5 animate-bounce text-amber-300" />
            </div>
            <div>
              <div className="text-xs font-bold font-mono text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                <span>🔔 New Email Notification Received</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-navy-950 font-extrabold text-[10px]">{unreadCount} Unread Email{unreadCount > 1 ? 's' : ''}</span>
              </div>
              <div className="text-xs text-slate-200 mt-0.5">
                You have received new email message(s). Clicking <strong>"Open in Gmail"</strong> or <strong>"Mark as Read"</strong> automatically marks it read and clears it from your unread notifications list.
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              setMainTab('messaging');
              setActiveFolder('New Messages');
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-mono text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 shrink-0"
          >
            <Inbox className="w-4 h-4" />
            <span>View Unread ({unreadCount})</span>
          </button>
        </div>
      )}

      {/* VIEW 1: BI TELEMETRY & DAILY GRAPHS (BY DAY) */}
      {mainTab === 'overview' && (
        <div className="space-y-6">
          {/* CONTROLS BAR: DATE RANGE & CLIENT SELECTOR */}
          <div className="bg-slate-900/90 rounded-2xl p-4 border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-400 flex items-center space-x-1">
                <CalendarDays className="w-3.5 h-3.5 text-cyan-400" />
                <span>Range By Day:</span>
              </span>

              <button
                onClick={() => setDateRangeMode('7days')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  dateRangeMode === '7days'
                    ? 'bg-cyan-500 text-navy-950'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                Past 7 Days
              </button>

              <button
                onClick={() => setDateRangeMode('14days')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  dateRangeMode === '14days'
                    ? 'bg-cyan-500 text-navy-950'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                Past 14 Days
              </button>

              <button
                onClick={() => setDateRangeMode('30days')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  dateRangeMode === '30days'
                    ? 'bg-cyan-500 text-navy-950'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                Past 30 Days
              </button>

              <button
                onClick={() => setDateRangeMode('specific')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  dateRangeMode === 'specific'
                    ? 'bg-cyan-500 text-navy-950'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                Specific Date
              </button>

              {dateRangeMode === 'specific' && (
                <input
                  type="date"
                  value={specificDate}
                  onChange={(e) => setSpecificDate(e.target.value)}
                  className="bg-navy-950 border border-cyan-500/40 rounded-lg px-2.5 py-1 text-xs text-cyan-300 font-mono focus:outline-none"
                />
              )}
            </div>

            {/* CLIENT FILTER DROPDOWN */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold text-slate-400 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-purple-400" />
                <span>Client Executive:</span>
              </span>
              <select
                value={selectedClientFilter}
                onChange={(e) => setSelectedClientFilter(e.target.value)}
                className="bg-navy-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
              >
                <option value="all">All Clients ({executives.length})</option>
                {executives.map((exec) => (
                  <option key={exec.id} value={exec.id}>
                    {exec.fullName} ({exec.company})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* TODAY'S PERFORMANCE HIGHLIGHT SUMMARY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-slate-900/90 rounded-2xl border border-blue-500/30 space-y-2 shadow-lg">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Dispatched Emails Today</span>
                <Send className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-3xl font-display font-extrabold text-white">
                {todaySummary.dispatched}
              </div>
              <div className="text-[11px] text-blue-300 font-mono">
                Outbound invitations & briefings logged
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 rounded-2xl border border-emerald-500/30 space-y-2 shadow-lg">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Read & Opened Today</span>
                <Eye className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-display font-extrabold text-white">
                {todaySummary.read}
              </div>
              <div className="text-[11px] text-emerald-300 font-mono">
                {todaySummary.readRate}% Read Rate
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 rounded-2xl border border-purple-500/30 space-y-2 shadow-lg">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Replied Today</span>
                <MessageSquare className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-3xl font-display font-extrabold text-white">
                {todaySummary.replied}
              </div>
              <div className="text-[11px] text-purple-300 font-mono">
                {todaySummary.replyRate}% Conversion Rate
              </div>
            </div>

            <div className="p-5 bg-slate-900/90 rounded-2xl border border-amber-500/30 space-y-2 shadow-lg">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Meetings Booked Today</span>
                <Calendar className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-display font-extrabold text-white">
                {todaySummary.meetingsBooked}
              </div>
              <div className="text-[11px] text-amber-300 font-mono">
                Calendar brief sessions set
              </div>
            </div>
          </div>

          {/* MAIN GRAPH BY DAY */}
          <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span>Daily Communication & Conversion Telemetry (By Day)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Comparative daily chart of dispatched emails, read rate, inbound replies, and meetings booked per day.
                </p>
              </div>

              <span className="px-3 py-1 bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-xs font-mono font-bold rounded-xl flex items-center space-x-1.5 self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>Updated via Client Data</span>
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyMetricsByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="displayLabel" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#ffffff20', borderRadius: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="dispatched" name="Dispatched Emails" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="read" name="Read & Opened" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="replied" name="Replied" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="meetingsBooked" name="Meetings Booked" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* DAILY PERFORMANCE BREAKDOWN TABLE */}
          <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white font-display flex items-center space-x-2">
              <FileText className="w-4 h-4 text-purple-400" />
              <span>Day-by-Day Historical Metrics Table</span>
            </h3>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase bg-navy-950/60">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3 text-blue-400">Dispatched</th>
                    <th className="py-3 px-3 text-emerald-400">Read & Opened</th>
                    <th className="py-3 px-3 text-purple-400">Replied</th>
                    <th className="py-3 px-3 text-amber-400">Meetings Booked</th>
                    <th className="py-3 px-3">Engaged Clients</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {dailyMetricsByDay.map((row) => (
                    <tr key={row.dateKey} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-white">
                        {row.dateKey} ({row.displayLabel})
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-blue-300">{row.dispatched}</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-300">{row.read}</td>
                      <td className="py-3 px-3 font-mono font-bold text-purple-300">{row.replied}</td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-300">{row.meetingsBooked}</td>
                      <td className="py-3 px-3 font-sans text-slate-300 text-[11px]">
                        {row.executivesInvolved.length > 0 
                          ? row.executivesInvolved.join(', ') 
                          : 'General client activity logged'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: TODAY SUMMARY & CLIENT HISTORY TIMELINE */}
      {mainTab === 'timeline' && (
        <div className="space-y-6">
          {/* SUMMARY BANNER FOR TODAY */}
          <div className="bg-gradient-to-r from-purple-950/90 via-navy-950 to-slate-900 rounded-2xl p-6 border border-purple-500/30 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                  <Activity className="w-4 h-4 text-purple-400" />
                  <span>Today's Dispatched Summary & Client Update</span>
                </div>
                <h2 className="text-xl font-bold text-white font-display mt-1">
                  Today's Operational Summary (Aug 04, 2026)
                </h2>
              </div>

              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold">
                  {aggregatedTimelineHistory.length} History Items Logged
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="p-4 bg-navy-950/80 rounded-xl border border-white/10 text-center">
                <div className="text-xs text-slate-400 font-mono">Dispatched Today</div>
                <div className="text-2xl font-bold font-display text-blue-400 mt-1">{todaySummary.dispatched}</div>
              </div>
              <div className="p-4 bg-navy-950/80 rounded-xl border border-white/10 text-center">
                <div className="text-xs text-slate-400 font-mono">Read Today</div>
                <div className="text-2xl font-bold font-display text-emerald-400 mt-1">{todaySummary.read}</div>
              </div>
              <div className="p-4 bg-navy-950/80 rounded-xl border border-white/10 text-center">
                <div className="text-xs text-slate-400 font-mono">Replied Today</div>
                <div className="text-2xl font-bold font-display text-purple-400 mt-1">{todaySummary.replied}</div>
              </div>
              <div className="p-4 bg-navy-950/80 rounded-xl border border-white/10 text-center">
                <div className="text-xs text-slate-400 font-mono">Meetings Booked</div>
                <div className="text-2xl font-bold font-display text-amber-400 mt-1">{todaySummary.meetingsBooked}</div>
              </div>
            </div>
          </div>

          {/* TIMELINE FILTERS */}
          <div className="bg-slate-900/90 rounded-2xl p-4 border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 flex items-center space-x-1 mr-2">
                <Filter className="w-3.5 h-3.5 text-cyan-400" />
                <span>Type Filter:</span>
              </span>

              {['all', 'Dispatched Email', 'Read/Opened', 'Inbound Reply', 'Meeting Scheduled'].map((type) => (
                <button
                  key={type}
                  onClick={() => setHistoryTypeFilter(type)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    historyTypeFilter === type
                      ? 'bg-purple-500 text-white shadow-md'
                      : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                  }`}
                >
                  {type === 'all' ? 'All Activity Types' : type}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search history by client name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 font-sans"
              />
            </div>
          </div>

          {/* CHRONOLOGICAL CLIENT ACTIVITY TIMELINE */}
          <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 shadow-2xl space-y-6">
            <div className="border-b border-white/10 pb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center space-x-2">
                  <History className="w-4 h-4 text-purple-400" />
                  <span>Client Activity History ({aggregatedTimelineHistory.length})</span>
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  Grouped chronologically by day and exact timestamps
                </span>
              </div>

              <button
                onClick={() => {
                  if (executives.length > 0) setHistoryExecId(executives[0].id);
                  setIsAddHistoryModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600/90 hover:bg-purple-500 text-white font-mono text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-purple-600/30"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Manual Client History</span>
              </button>
            </div>

            {aggregatedTimelineHistory.length === 0 ? (
              <div className="py-12 text-center space-y-3 bg-navy-950/60 rounded-2xl border border-white/5">
                <History className="w-10 h-10 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-slate-300 font-display">No timeline records match current filters</div>
                <p className="text-xs text-slate-500 font-mono">Try selecting "All Activity Types" or resetting client filter.</p>
              </div>
            ) : (
              <div className="relative pl-6 border-l-2 border-purple-500/30 space-y-6">
                {aggregatedTimelineHistory.map((item) => {
                  const exec = executives.find(e => e.id === item.execId);

                  return (
                    <div key={item.id} className="relative group">
                      {/* Timeline Node Bullet */}
                      <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-navy-950 border-2 border-purple-400 group-hover:scale-125 transition-transform" />

                      <div className="bg-navy-950 rounded-2xl p-5 border border-white/10 hover:border-purple-500/40 transition-all space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                          <div className="flex items-center space-x-3">
                            {item.execAvatar ? (
                              <img src={item.execAvatar} alt={item.execName} className="w-8 h-8 rounded-full border border-white/10 object-cover" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xs font-bold text-purple-300">
                                {item.execName.charAt(0)}
                              </div>
                            )}
                            <div>
                              <div className="font-bold text-white text-sm flex items-center space-x-2">
                                <span>{item.execName}</span>
                                <span className="text-xs text-cyan-400 font-mono font-normal">• {item.execCompany}</span>
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">{item.execEmail}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border ${item.statusColor}`}>
                              {item.type}: {item.statusBadge}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">{item.displayDate}</span>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{item.title}</span>
                          </h4>
                          <p className="text-xs text-slate-300 font-sans mt-1.5 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-white/5">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-1 flex items-center justify-between text-xs">
                          <span className="text-[10px] font-mono text-slate-500">Updated directly based on client profile</span>

                          <div className="flex items-center space-x-2">
                            {item.gmailUrl && (
                              <a
                                href={item.gmailUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 font-mono text-[11px] font-bold flex items-center space-x-1 transition-all"
                              >
                                <span>Open in Gmail</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}

                            {exec && onScheduleMeeting && (
                              <button
                                onClick={() => onScheduleMeeting(exec)}
                                className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-mono text-[11px] font-bold flex items-center space-x-1 transition-all"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Schedule Briefing</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW: UNREAD MESSAGES HISTORY BREAKDOWN BY DATE */}
      {mainTab === 'unread_history' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-gradient-to-r from-amber-950/40 via-navy-950 to-purple-950/30 rounded-2xl p-6 border border-amber-500/30 shadow-2xl relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Bell className="w-5 h-5 animate-bounce" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white font-display flex items-center space-x-2">
                      <span>Unread Messages History by Date</span>
                    </h3>
                    <p className="text-xs text-slate-300 font-sans">
                      Chronological log of unread client communications organized by date (Today, Yesterday, and past dates) for prompt response tracking.
                    </p>
                  </div>
                </div>
              </div>

              {/* High level metrics pills */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-2 rounded-xl bg-navy-900/80 border border-amber-500/30 text-center">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Unread</div>
                  <div className="text-lg font-extrabold text-amber-300 font-mono">
                    {unreadHistoryByDate.reduce((acc, g) => acc + g.messages.length, 0)}
                  </div>
                </div>

                <div className="px-4 py-2 rounded-xl bg-navy-900/80 border border-white/10 text-center">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Active Dates</div>
                  <div className="text-lg font-extrabold text-cyan-300 font-mono">
                    {unreadHistoryByDate.length}
                  </div>
                </div>

                {unreadHistoryByDate.some(g => g.messages.length > 0) && (
                  <button
                    onClick={() => {
                      unreadHistoryByDate.forEach(group => {
                        group.messages.forEach(msg => {
                          handleUpdateMessageStatus(msg.id, 'Archived', 'Archived', true);
                        });
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-mono font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-2 shrink-0"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span>Mark All as Read</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter / Search Bar */}
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search unread messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-950/80 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                <span className="text-xs text-slate-400 font-mono flex items-center space-x-1">
                  <Filter className="w-3.5 h-3.5 text-amber-400" />
                  <span>Client Filter:</span>
                </span>
                <select
                  value={selectedClientFilter}
                  onChange={(e) => setSelectedClientFilter(e.target.value)}
                  className="bg-navy-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-400/50"
                >
                  <option value="all">All Executives</option>
                  {executives.map(exec => (
                    <option key={exec.id} value={exec.id}>{exec.fullName} ({exec.company})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Grouped Date Sections */}
          {unreadHistoryByDate.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-navy-950/60 rounded-2xl border border-white/5">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-pulse" />
              <div className="text-base font-bold text-slate-200 font-display">All Caught Up! No Unread Messages</div>
              <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                There are currently no unread messages for the selected filters. Any new incoming emails will automatically be organized here by date.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {unreadHistoryByDate.map((group) => {
                const groupUnreadCount = group.messages.length;

                return (
                  <div key={group.dateKey} className="bg-navy-950 rounded-2xl border border-white/10 overflow-hidden shadow-xl">
                    {/* Date Section Header */}
                    <div className="bg-slate-900/90 px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <CalendarDays className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-sm text-white font-display">{group.displayDateLabel}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold border border-amber-500/30">
                          {groupUnreadCount} {groupUnreadCount === 1 ? 'Unread Message' : 'Unread Messages'}
                        </span>
                      </div>

                      <div className="text-xs font-mono text-slate-400">
                        Date Key: <span className="text-slate-300 font-semibold">{group.dateKey}</span>
                      </div>
                    </div>

                    {/* Message Cards List */}
                    <div className="divide-y divide-white/5 p-2">
                      {group.messages.map((msg) => {
                        const exec = executives.find(e => e.id === msg.executiveId);

                        return (
                          <div
                            key={msg.id}
                            className="p-4 hover:bg-white/[0.03] transition-colors rounded-xl space-y-3 group"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              {/* Sender Profile */}
                              <div className="flex items-center space-x-3">
                                {exec?.avatarUrl ? (
                                  <img
                                    src={exec.avatarUrl}
                                    alt={msg.senderName}
                                    className="w-9 h-9 rounded-full border border-amber-400/40 object-cover"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-xs font-extrabold text-amber-300">
                                    {msg.senderName.charAt(0)}
                                  </div>
                                )}

                                <div>
                                  <div className="flex items-center space-x-2">
                                    <span className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors">
                                      {msg.senderName}
                                    </span>
                                    {msg.companyName && (
                                      <span className="text-xs text-cyan-400 font-mono font-medium">
                                        • {msg.companyName}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-400 font-mono">{msg.senderEmail}</div>
                                </div>
                              </div>

                              {/* Time & Badges */}
                              <div className="flex items-center space-x-2 shrink-0">
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-mono font-extrabold border border-amber-500/30 flex items-center space-x-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                                  <span>UNREAD</span>
                                </span>

                                <span className="text-xs text-slate-400 font-mono flex items-center space-x-1">
                                  <Clock className="w-3 h-3 text-slate-500" />
                                  <span>{formatDateTimeWithExactTime(msg.date, 'received')}</span>
                                </span>
                              </div>
                            </div>

                            {/* Message Subject & Body */}
                            <div className="pl-0 sm:pl-12 space-y-1.5">
                              <h4 className="text-xs font-bold text-slate-100 flex items-center space-x-2">
                                <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                <span>{msg.subject}</span>
                              </h4>
                              <p className="text-xs text-slate-300 font-sans leading-relaxed bg-navy-900/60 p-3 rounded-xl border border-white/5">
                                {msg.exactContent}
                              </p>

                              {/* Quick Action Buttons */}
                              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                                <div className="text-[11px] text-slate-500 font-mono">
                                  Folder: <span className="text-slate-300">{msg.folder}</span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    onClick={() => handleUpdateMessageStatus(msg.id, 'Archived', 'Archived', true)}
                                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 font-mono text-[11px] font-bold flex items-center space-x-1 transition-all"
                                  >
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span>Mark as Read</span>
                                  </button>

                                  {exec && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setComposeExecId(exec.id);
                                          setComposeSubject(`Re: ${msg.subject}`);
                                          setComposeBody(`Hi ${exec.fullName.split(' ')[0]},\n\nThank you for reaching out regarding ${msg.subject}.\n\nBest regards,\nJane Marie Baluna`);
                                          setIsComposeModalOpen(true);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 font-mono text-[11px] font-bold flex items-center space-x-1 transition-all"
                                      >
                                        <Reply className="w-3 h-3" />
                                        <span>Reply</span>
                                      </button>

                                      {onScheduleMeeting && (
                                        <button
                                          onClick={() => onScheduleMeeting(exec)}
                                          className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 font-mono text-[11px] font-bold flex items-center space-x-1 transition-all"
                                        >
                                          <Calendar className="w-3 h-3" />
                                          <span>Schedule Meeting</span>
                                        </button>
                                      )}
                                    </>
                                  )}

                                  <button
                                    onClick={() => handleOpenInGmail(msg)}
                                    className="px-2.5 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 font-mono text-[10px] font-bold flex items-center space-x-1 transition-all"
                                  >
                                    <span>Open in Gmail</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: GMAIL MESSAGING & NOTIFICATION CENTER DASHBOARD */}
      {mainTab === 'messaging' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 rounded-2xl p-4 border border-white/10 shadow-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveFolder('New Messages')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
                  activeFolder === 'New Messages'
                    ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>New Messages (Today)</span>
                {newCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 text-[10px] font-mono font-extrabold border border-cyan-400/30">
                    {newCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveFolder('Replied')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
                  activeFolder === 'Replied'
                    ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>Replied</span>
                {repliedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px] font-mono font-extrabold border border-emerald-400/30">
                    {repliedCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveFolder('Sent Invitations')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
                  activeFolder === 'Sent Invitations'
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                <Send className="w-3.5 h-3.5 text-blue-300" />
                <span>Sent Invitations</span>
                {sentCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 text-[10px] font-mono font-extrabold border border-blue-400/30">
                    {sentCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveFolder('Archived')}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center space-x-2 ${
                  activeFolder === 'Archived'
                    ? 'bg-slate-700 text-white shadow-md shadow-slate-700/20'
                    : 'bg-navy-950 text-slate-300 hover:bg-white/5 border border-white/5'
                }`}
              >
                <Archive className="w-3.5 h-3.5 text-slate-400" />
                <span>Archived</span>
                {archivedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono font-extrabold border border-slate-600">
                    {archivedCount}
                  </span>
                )}
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filter messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-sans"
              />
            </div>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-6 border border-white/10 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center space-x-2">
                  <Inbox className="w-4 h-4 text-cyan-400" />
                  <span>Folder: {activeFolder} ({filteredFolderMessages.length})</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Displaying authentic Gmail notifications. Click "Open in Gmail" to view full conversation threads.
                </p>
              </div>
            </div>

            {filteredFolderMessages.length === 0 ? (
              <div className="py-12 text-center space-y-3 bg-navy-950/60 rounded-2xl border border-white/5">
                <Mail className="w-10 h-10 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-slate-300 font-display">No messages found in {activeFolder}</div>
                <p className="text-xs text-slate-500 font-mono">Check another folder or try syncing with Gmail.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredFolderMessages.map((msg) => {
                  const exec = msg.executiveId ? executives.find(e => e.id === msg.executiveId) : null;

                  return (
                    <div 
                      key={msg.id}
                      className="bg-navy-950 rounded-2xl p-5 border border-white/10 hover:border-cyan-500/40 transition-all space-y-4 relative flex flex-col justify-between group"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                          <div>
                            <div className="font-bold text-white text-sm flex items-center space-x-1.5">
                              <span>{msg.senderName}</span>
                            </div>
                            <div className="text-xs text-cyan-400 font-mono mt-0.5">
                              {msg.senderEmail} {msg.companyName ? `• ${msg.companyName}` : ''}
                            </div>
                          </div>

                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border shrink-0 ${
                            msg.status === 'New Message'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                              : msg.status === 'Unread'
                              ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                              : msg.status === 'Replied'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : msg.status === 'Sent'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}>
                            {msg.status}
                          </span>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <div className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                            <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span className="truncate">{msg.subject || 'Executive Message'}</span>
                          </div>

                          {msg.exactContent ? (
                            <div className="p-3 bg-slate-900/90 rounded-xl border border-white/5 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap max-h-36 overflow-y-auto custom-scrollbar">
                              {msg.exactContent}
                            </div>
                          ) : (
                            <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                              <span className="flex items-center space-x-1.5">
                                <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>Gmail notification logged. View exact body on Gmail.</span>
                              </span>
                              <span className="text-cyan-300 font-bold text-[10px]">{formatDateTimeWithExactTime(msg.date, msg.folder === 'Sent Invitations' ? 'sent' : 'received')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span className="text-cyan-300 font-bold flex items-center space-x-1">
                            <Clock className="w-3 h-3 text-cyan-400" />
                            <span>Timestamp: {formatDateTimeWithExactTime(msg.date, msg.folder === 'Sent Invitations' ? 'sent' : 'received')}</span>
                          </span>
                          <span>Source: Authentic Gmail</span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleOpenInGmail(msg)}
                              className="px-3 py-1.5 rounded-xl bg-red-600/90 hover:bg-red-500 text-white font-mono text-xs font-bold transition-all flex items-center space-x-1.5 shadow-md shadow-red-600/30"
                              title="Open in Gmail & Mark as Read"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Open in Gmail</span>
                              <ExternalLink className="w-3 h-3 ml-0.5" />
                            </button>

                            {(msg.isUnread || msg.folder === 'New Messages' || msg.folder === 'Unread') && (
                              <button
                                onClick={() => handleUpdateMessageStatus(msg.id, 'Archived', 'Archived', true)}
                                className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 font-mono text-[11px] font-bold transition-all flex items-center space-x-1"
                                title="Mark as read and clear from unread list"
                              >
                                <CheckCircle className="w-3.5 h-3.5 text-purple-400" />
                                <span>Mark Read & Clear</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center space-x-1.5">
                            {activeFolder !== 'Archived' && (
                              <button
                                onClick={() => handleUpdateMessageStatus(msg.id, 'Archived', 'Archived')}
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs transition-all"
                                title="Move to Archive"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {exec && onScheduleMeeting && (
                              <button
                                onClick={() => onScheduleMeeting(exec)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-mono text-[11px] font-bold transition-all flex items-center space-x-1"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Schedule</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 4: RECIPIENT AUDIT MATRIX */}
      {mainTab === 'audit' && (
        <div className="bg-slate-900/90 rounded-2xl p-6 border border-cyan-500/30 space-y-4 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold uppercase">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Executive Recipient Directory & Communication Status</span>
              </div>
              <h3 className="text-lg font-bold text-white font-display">
                Executive Contact Matrix & Gmail Links
              </h3>
              <p className="text-xs text-slate-400">
                Direct isolation checks and official Gmail conversation links for all decision-makers.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase bg-navy-950/60">
                  <th className="py-3 px-3">Target Executive & Company</th>
                  <th className="py-3 px-3">Email Address</th>
                  <th className="py-3 px-3">Isolation Status</th>
                  <th className="py-3 px-3">Official Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {executives.map((exec) => {
                  const searchParam = encodeURIComponent(exec.email);
                  const gmailUrl = `https://mail.google.com/mail/u/0/#search/from%3A${searchParam}`;

                  return (
                    <tr key={exec.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 font-bold text-white">
                        {exec.fullName}
                        <div className="text-[10px] text-cyan-400 font-mono">{exec.company} • {exec.position}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300">{exec.email}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-300 border border-blue-500/30">
                          Direct Recipient Isolated
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <a
                          href={gmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 font-mono text-[10px] font-bold inline-flex items-center space-x-1"
                        >
                          <span>Open in Gmail</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUICK COMPOSE & DISPATCH EMAIL MODAL */}
      {isComposeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase">
                <Send className="w-4 h-4 text-cyan-400" />
                <span>Compose & Dispatch Email</span>
              </div>
              <button
                onClick={() => setIsComposeModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Target Executive Client:</label>
                <select
                  value={composeExecId}
                  onChange={(e) => setComposeExecId(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                >
                  {executives.map(exec => (
                    <option key={exec.id} value={exec.id}>
                      {exec.fullName} — {exec.company} ({exec.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Email Subject Line:</label>
                <input
                  type="text"
                  placeholder="e.g. VIP Executive Leadership Briefing Invitation..."
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Message Content / Body:</label>
                <textarea
                  rows={4}
                  placeholder="Write message body or invitation details..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-cyan-400 font-sans leading-relaxed custom-scrollbar resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setIsComposeModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDispatchNewEmail}
                disabled={!composeExecId}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-mono text-xs font-bold shadow-lg shadow-cyan-500/20 flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Email & Update Counter</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL HISTORY LOG MODAL */}
      {isAddHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-purple-500/30 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                <History className="w-4 h-4 text-purple-400" />
                <span>Log Manual Client Activity / History</span>
              </div>
              <button
                onClick={() => setIsAddHistoryModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Select Client Executive:</label>
                <select
                  value={historyExecId}
                  onChange={(e) => setHistoryExecId(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-400"
                >
                  {executives.map(exec => (
                    <option key={exec.id} value={exec.id}>
                      {exec.fullName} — {exec.company}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Interaction Activity Type:</label>
                <select
                  value={historyType}
                  onChange={(e) => setHistoryType(e.target.value as any)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="Email">Dispatched Email</option>
                  <option value="Meeting">Scheduled Meeting</option>
                  <option value="Call">Phone Call / Discussion</option>
                  <option value="Note">General Interaction Note</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-mono">Log Description / Interaction Details:</label>
                <textarea
                  rows={4}
                  placeholder="Enter detailed history notes or transcript summary..."
                  value={historyContent}
                  onChange={(e) => setHistoryContent(e.target.value)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-400 font-sans leading-relaxed custom-scrollbar resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setIsAddHistoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveManualHistoryLog}
                disabled={!historyExecId || !historyContent}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold shadow-lg shadow-purple-500/20 flex items-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save History Entry</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
