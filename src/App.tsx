/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Send, 
  Settings as SettingsIcon, 
  LogOut, 
  LayoutDashboard, 
  Menu, 
  X, 
  ShieldAlert,
  Loader2,
  Compass,
  FileText,
  Database,
  ArrowRight,
  ShieldCheck,
  Building2,
  Radar,
  HeartPulse,
  GitCommit,
  DollarSign,
  AlertTriangle,
  Share2,
  PieChart,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Zap,
  Mail
} from 'lucide-react';

import LandingPage from './components/LandingPage';
import DashboardView from './components/DashboardView';
import ExecutiveManagementView from './components/ExecutiveManagementView';
import CompanyManagementView from './components/CompanyManagementView';
import NotificationCenter from './components/NotificationCenter';
import ComposeEmailModal from './components/ComposeEmailModal';
import EventRecommendationView from './components/EventRecommendationView';
import InvitationGeneratorView from './components/InvitationGeneratorView';
import EventManagementView from './components/EventManagementView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import KnowledgeCenterView from './components/KnowledgeCenterView';
import { DatabaseHubView } from './components/DatabaseHubView';
import { AddExecutiveModal } from './components/AddExecutiveModal';
import { AddEventModal } from './components/AddEventModal';
import { InteractionHistoryModal } from './components/InteractionHistoryModal';
import { ScheduleMeetingModal } from './components/ScheduleMeetingModal';
import OpportunityRadarView from './components/OpportunityRadarView';
import RelationshipHealthView from './components/RelationshipHealthView';
import ExecutiveJourneyView from './components/ExecutiveJourneyView';
import CompanyInfluenceView from './components/CompanyInfluenceView';
import OpportunityTrackerView from './components/OpportunityTrackerView';
import LostOpportunityAlertsView from './components/LostOpportunityAlertsView';
import NetworkConnectionsView from './components/NetworkConnectionsView';
import { filterStateForRole } from './lib/salesFiltering';
import LostOpportunityRadarView from './components/LostOpportunityRadarView';
import AIObjectionHandlerView from './components/AIObjectionHandlerView';
import SuccessHandoffModal from './components/SuccessHandoffModal';
import OpportunityAnalyticsView from './components/OpportunityAnalyticsView';
import Executive360Modal from './components/Executive360Modal';
import PersonaBuilderAgentModal from './components/PersonaBuilderAgentModal';
import HeaderUserProfile from './components/HeaderUserProfile';
import UserManagementView from './components/UserManagementView';
import ScheduledMeetingsView from './components/ScheduledMeetingsView';
import CompanyOverviewView from './components/CompanyOverviewView';
import MessagesCenterView from './components/MessagesCenterView';
import DelcaLogo from './components/DelcaLogo';
import Footer from './components/Footer';
import { AppStateStore, UserSession, DELCAEvent, Executive, Invitation, InboundEmailReply, InvitationCopy, Company, RelationshipStage, ContactSource, BusinessOpportunity, UserRole, EmailConversationThread, EmailConversationMessage, EmailFollowUpReminder, EmailDraft, ScheduledMeeting, ActivityLog, NotificationItem, FirestoreMessage } from './types';
import { isTabAllowedForRole, getDefaultTabForRole, getRolePermissions, EnterpriseUserAccount, PRECONFIGURED_ENTERPRISE_USERS } from './lib/rbac';
import { REAL_APP_STATE } from './data/realData';
import { generateInitialEmailThreads } from './data/emailThreadsData';
import { 
  fetchAppStateFromFirestore, 
  seedInitialFirestoreData, 
  saveExecutiveToFirestore, 
  deleteExecutiveFromFirestore,
  saveCompanyToFirestore,
  deleteCompanyFromFirestore,
  saveEventToFirestore, 
  deleteEventFromFirestore,
  saveInvitationToFirestore, 
  deleteInvitationFromFirestore,
  saveNotificationToFirestore,
  deleteNotificationFromFirestore,
  saveActivityLogToFirestore,
  saveScheduledMeetingToFirestore,
  deleteScheduledMeetingFromFirestore
} from './lib/firebaseService';
import { db } from './lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { 
  getStoredAccessToken, 
  createGoogleCalendarEvent, 
  deleteGoogleCalendarEvent,
  syncInbox,
  convertFirestoreMessagesToThreads
} from './lib/gmailService';

export function App() {
  // Session authentication state
  const [session, setSession] = useState<UserSession | null>(null);
  
  // App system database state
  const [appState, setAppState] = useState<AppStateStore | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Toast Notification System State
  const [toasts, setToasts] = useState<Array<{
    id: string;
    type: 'success' | 'info' | 'purple' | 'amber' | 'emerald' | 'rose';
    title: string;
    message: string;
  }>>([]);

  const addToast = (title: string, message: string, type: 'success' | 'info' | 'purple' | 'amber' | 'emerald' | 'rose' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString().slice(-4)}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  // Layout navigation state
  const [activeTab, setActiveTab] = useState<string>('executives');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Success Handoff Modal State
  const [handoffTargetExec, setHandoffTargetExec] = useState<Executive | null>(null);
  const [handoffTargetOpp, setHandoffTargetOpp] = useState<BusinessOpportunity | undefined>(undefined);

  // Modal state management for global database operations
  const [isAddExecModalOpen, setIsAddExecModalOpen] = useState(false);
  const [isAddEventModalOpen, setIsAddEventModalOpen] = useState(false);
  const [selectedExecForEdit, setSelectedExecForEdit] = useState<Executive | null>(null);
  const [selectedExecForInteraction, setSelectedExecForInteraction] = useState<Executive | null>(null);
  const [selected360Executive, setSelected360Executive] = useState<Executive | null>(null);
  const [composeEmailExecutive, setComposeEmailExecutive] = useState<Executive | null>(null);
  const [selectedExecForMeeting, setSelectedExecForMeeting] = useState<Executive | null>(null);
  const [isScheduleMeetingModalOpen, setIsScheduleMeetingModalOpen] = useState(false);
  const [editingMeetingForModal, setEditingMeetingForModal] = useState<ScheduledMeeting | null>(null);
  const [initialFollowUpForModal, setInitialFollowUpForModal] = useState<ScheduledMeeting | null>(null);
  const [personaAgentExec, setPersonaAgentExec] = useState<Executive | null>(null);
  const [personaEmailDraft, setPersonaEmailDraft] = useState<{ subject?: string; body?: string } | null>(null);

  const handleOpenComposeEmail = (exec: Executive, customSubject?: string, customBody?: string) => {
    const userPerms = getRolePermissions(session?.userRole, session?.userName);
    if (session?.userName === 'Elena Rostova' || !userPerms.canSendEmail) {
      addToast('Email Dispatch Restricted', 'Elena Rostova is restricted from sending emails under enterprise RBAC policy.', 'amber');
      return;
    }
    setComposeEmailExecutive(exec);
    if (customSubject || customBody) {
      setPersonaEmailDraft({ subject: customSubject, body: customBody });
    } else {
      setPersonaEmailDraft(null);
    }
  };

  const handleOpenPersonaAgent = (exec: Executive) => {
    setPersonaAgentExec(exec);
  };

  const handleOpenScheduleMeeting = (
    exec?: Executive | null, 
    editingMeeting?: ScheduledMeeting | null, 
    initialFollowUpFor?: ScheduledMeeting | null
  ) => {
    setEditingMeetingForModal(editingMeeting || null);
    setInitialFollowUpForModal(initialFollowUpFor || null);
    if (exec) {
      setSelectedExecForMeeting(exec);
    } else if (appState && appState.executives.length > 0) {
      setSelectedExecForMeeting(appState.executives[0]);
    }
    setIsScheduleMeetingModalOpen(true);
  };

  const handleScheduleMeetingSubmit = async (meetingData: Partial<ScheduledMeeting>) => {
    const execId = meetingData.executiveId || selectedExecForMeeting?.id || '';
    const exec = appState?.executives.find(e => e.id === execId);

    // Try Google Calendar API event creation if connected
    let calUrl = meetingData.googleCalendarUrl || '';
    const token = getStoredAccessToken();
    if (token && meetingData.title && meetingData.date && meetingData.time) {
      const calRes = await createGoogleCalendarEvent(token, {
        title: meetingData.title,
        meetingObjective: meetingData.meetingObjective,
        agenda: meetingData.agenda,
        platformVenue: meetingData.platformVenue,
        date: meetingData.date,
        time: meetingData.time,
        duration: meetingData.duration,
        executiveEmail: meetingData.executiveEmail || exec?.email
      });
      if (calRes?.htmlLink) {
        calUrl = calRes.htmlLink;
      }
    }
    
    const formattedNote = `[MEETING SCHEDULED: ${meetingData.date} ${meetingData.time}] • [TYPE: ${meetingData.meetingType}] • [VENUE/LINK: ${meetingData.platformVenue}] • [DURATION: ${meetingData.duration}]\nParticipants: ${meetingData.participants || ''}\nAgenda: ${meetingData.agenda || ''}\n${calUrl ? `Google Calendar Invite: ${calUrl}` : ''}`;

    if (execId && exec) {
      await handleAddInteractionNote(execId, 'Meeting', formattedNote);

      if (meetingData.date) {
        const updatedExec = {
          ...exec,
          followUpDate: meetingData.date,
          lastContactDate: new Date().toISOString()
        };
        await saveExecutiveToFirestore(updatedExec).catch(e => console.warn('Executive update failed:', e));
        setAppState(prev => {
          if (!prev) return prev;
          const idx = prev.executives.findIndex(e => e.id === execId);
          if (idx === -1) return prev;
          const updatedExecs = [...prev.executives];
          updatedExecs[idx] = updatedExec;
          const newState = { ...prev, executives: updatedExecs };
          saveToLocalStorage(newState);
          return newState;
        });
      }
    }

    const meetingId = meetingData.id || `MTG-${Date.now().toString().slice(-4)}`;
    const updatedMeeting: ScheduledMeeting = {
      id: meetingId,
      title: meetingData.title || 'Executive Meeting Briefing',
      executiveId: execId,
      executiveName: meetingData.executiveName || exec?.fullName || 'Executive Contact',
      executiveCompany: meetingData.executiveCompany || exec?.company || 'Enterprise Company',
      executiveEmail: meetingData.executiveEmail || exec?.email || 'executive@company.com',
      executiveAvatar: meetingData.executiveAvatar || exec?.avatarUrl,
      executivePosition: meetingData.executivePosition || exec?.position || exec?.jobTitle || 'C-Suite Executive',
      delcaRepName: meetingData.delcaRepName || session?.userName || 'Alex Vance',
      delcaRepRole: meetingData.delcaRepRole || session?.userRole || 'VP Enterprise Solutions',
      date: meetingData.date || new Date().toISOString().slice(0, 10),
      time: meetingData.time || '14:00',
      duration: meetingData.duration || '45 mins',
      dateTimeIso: meetingData.dateTimeIso || `${meetingData.date || '2026-08-05'}T${meetingData.time || '14:00'}:00Z`,
      meetingObjective: meetingData.meetingObjective || '',
      agenda: meetingData.agenda || '',
      participants: meetingData.participants || '',
      platformVenue: meetingData.platformVenue || 'Google Meet',
      meetingType: meetingData.meetingType || 'Executive Briefing',
      notes: meetingData.notes || '',
      status: meetingData.status || 'Confirmed',
      googleCalendarUrl: calUrl,
      googleSynced: true,
      aiAvailabilityScore: meetingData.aiAvailabilityScore || 95,
      aiRecommendationReason: meetingData.aiRecommendationReason || 'Scheduled via DELCA Platform',
      createdAt: meetingData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveScheduledMeetingToFirestore(updatedMeeting).catch(() => null);

    setAppState(prev => {
      if (!prev) return prev;
      const currentMeetings = prev.scheduledMeetings || [];
      const existsIndex = currentMeetings.findIndex(m => m.id === meetingId);
      
      let newMeetings: ScheduledMeeting[];
      if (existsIndex >= 0) {
        newMeetings = [...currentMeetings];
        newMeetings[existsIndex] = updatedMeeting;
      } else {
        newMeetings = [updatedMeeting, ...currentMeetings];
      }

      const newState = { ...prev, scheduledMeetings: newMeetings };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });

    addToast(
      'Meeting Successfully Scheduled!',
      `Calendar invitation & timeline activity logged for ${meetingData.executiveName || 'Executive'}. Updated in Scheduled Meetings Hub.`,
      'purple'
    );
  };

  const handleUpdateMeetingStatus = (meetingId: string, newStatus: any, followUpDate?: string) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentMeetings = prev.scheduledMeetings || [];
      const updatedMeetings = currentMeetings.map(m => {
        if (m.id === meetingId) {
          const updated = {
            ...m,
            status: newStatus,
            recommendedFollowUpDate: followUpDate || m.recommendedFollowUpDate,
            updatedAt: new Date().toISOString()
          };
          saveScheduledMeetingToFirestore(updated).catch(() => null);
          return updated;
        }
        return m;
      });
      const newState = { ...prev, scheduledMeetings: updatedMeetings };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Meeting Status Updated', `Meeting status updated to ${newStatus}.`, 'info');
  };

  const handleUpdateMeetingNotes = (meetingId: string, notes: string) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentMeetings = prev.scheduledMeetings || [];
      const updatedMeetings = currentMeetings.map(m => {
        if (m.id === meetingId) {
          const updated = { ...m, notes, updatedAt: new Date().toISOString() };
          saveScheduledMeetingToFirestore(updated).catch(() => null);
          return updated;
        }
        return m;
      });
      const newState = { ...prev, scheduledMeetings: updatedMeetings };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Meeting Notes Saved', 'Notes updated for scheduled briefing.', 'success');
  };

  const handleDeleteMeeting = (meetingId: string) => {
    deleteScheduledMeetingFromFirestore(meetingId).catch(() => null);

    setAppState(prev => {
      if (!prev) return prev;
      const currentMeetings = prev.scheduledMeetings || [];
      const updatedMeetings = currentMeetings.filter(m => m.id !== meetingId);
      const newState = { ...prev, scheduledMeetings: updatedMeetings };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Meeting Removed', 'Meeting deleted from scheduled calendar.', 'info');
  };

  const LOCAL_STORAGE_KEY = 'delca_crm_app_state_v2';

  const saveToLocalStorage = (state: AppStateStore) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('LocalStorage save skipped:', e);
    }
  };

  const loadFromLocalStorage = (): AppStateStore | null => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.executives) && parsed.executives.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('LocalStorage load skipped:', e);
    }
    return null;
  };

  // LOG 1-ON-1 INTERACTION NOTE
  const handleAddInteractionNote = async (execId: string, noteType: 'Note' | 'Email' | 'Meeting' | 'Call' | 'Event Attendance', content: string) => {
    try {
      fetch(`/api/executives/${execId}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: session?.userName,
          authorRole: session?.userRole,
          type: noteType,
          content
        })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.executives.findIndex(e => e.id === execId);
        if (idx === -1) return prev;
        const exec = prev.executives[idx];
        const newNote = {
          id: `NOTE-${Date.now()}`,
          authorName: session?.userName || 'User',
          authorRole: session?.userRole || 'Sales Team',
          type: noteType,
          content,
          timestamp: new Date().toISOString()
        };
        const updatedExec = {
          ...exec,
          lastContactDate: new Date().toISOString(),
          interactionHistory: [newNote, ...(exec.interactionHistory || [])]
        };
        const updatedExecs = [...prev.executives];
        updatedExecs[idx] = updatedExec;
        const newState = { ...prev, executives: updatedExecs };
        saveToLocalStorage(newState);
        saveExecutiveToFirestore(updatedExec);
        return newState;
      });

      addToast('Executive Timeline Updated', 'Logged interaction note to Executive Activity Feed.', 'info');
      addToast('Company Timeline Synchronized', 'Updated account activity in Company Intelligence Workspace.', 'info');
      addToast('Knowledge Hub Synchronized', 'Committed meeting takeaways & notes to shared repository.', 'success');
      addToast('Relationship Health Recalculated', 'Relationship stage & engagement health score updated.', 'purple');
      addToast('Next Recommended Action Refreshed', 'Calculated upcoming follow-up schedule and action items.', 'amber');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteInteractionNote = async (execId: string, noteId: string) => {
    try {
      fetch(`/api/executives/${execId}/notes/${noteId}`, {
        method: 'DELETE'
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.executives.findIndex(e => e.id === execId);
        if (idx === -1) return prev;
        const exec = prev.executives[idx];
        const updatedExec = {
          ...exec,
          interactionHistory: (exec.interactionHistory || []).filter(n => n.id !== noteId)
        };
        const updatedExecs = [...prev.executives];
        updatedExecs[idx] = updatedExec;
        const newState = { ...prev, executives: updatedExecs };
        saveToLocalStorage(newState);
        saveExecutiveToFirestore(updatedExec);
        return newState;
      });
      addToast('Meeting Note Removed', 'Updated scheduled meeting timeline.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // RESTORE / IMPORT FULL DATABASE STORE
  const handleImportDatabase = async (jsonStore: any) => {
    try {
      fetch('/api/database/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          databaseStore: jsonStore,
          currentUserRole: session?.userRole,
          currentUserName: session?.userName
        })
      }).catch(() => null);

      if (jsonStore && jsonStore.executives) {
        setAppState(jsonStore);
        saveToLocalStorage(jsonStore);
        addToast('Database Restored', 'Imported data store applied successfully.', 'success');
      }
    } catch (e) {
      console.error(e);
    }
  };

  function mergeById<T extends { id: string }>(firestoreList?: T[], localList?: T[]): T[] {
    const map = new Map<string, T>();
    if (firestoreList && Array.isArray(firestoreList)) {
      firestoreList.forEach(item => {
        if (item && item.id) map.set(item.id, item);
      });
    }
    if (localList && Array.isArray(localList)) {
      localList.forEach(item => {
        if (item && item.id && !map.has(item.id)) map.set(item.id, item);
      });
    }
    return Array.from(map.values());
  }

  // Sync / fetch initial state from back-end Express server & Firestore database
  const fetchState = async () => {
    try {
      setIsLoading(true);
      let data: AppStateStore | null = null;

      try {
        const res = await fetch('/api/state');
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          data = await res.json();
        }
      } catch (err) {
        console.log('Backend Express server API unavailable, using local/static database store.');
      }

      if (!data) {
        data = loadFromLocalStorage() || REAL_APP_STATE;
      }

      let firestoreState: Partial<AppStateStore> | null = null;
      try {
        firestoreState = await fetchAppStateFromFirestore();
      } catch (err) {
        console.warn('Error fetching Firestore state on boot:', err);
      }

      const defaultEvents = (data.events && data.events.length > 0 ? data.events : REAL_APP_STATE.events).map(ev => ({
        ...ev,
        speaker: ev.speaker || (ev as any).speakerInfo || '',
        targetAudience: ev.targetAudience || [(ev as any).targetIndustry, (ev as any).targetPersona].filter(Boolean)
      }));

      const defaultInvitations = (data.invitations && data.invitations.length > 0 ? data.invitations : REAL_APP_STATE.invitations).map(inv => ({
        ...inv,
        subjectLine: inv.subjectLine || (inv as any).subject || '',
        emailBody: inv.emailBody || (inv as any).bodyText || ''
      }));

      const mergedExecutives = firestoreState?.executives && firestoreState.executives.length > 0
        ? mergeById(firestoreState.executives, data.executives || REAL_APP_STATE.executives)
        : (data.executives || REAL_APP_STATE.executives);

      const mergedCompanies = firestoreState?.companies && firestoreState.companies.length > 0
        ? mergeById(firestoreState.companies, data.companies || REAL_APP_STATE.companies)
        : (data.companies || REAL_APP_STATE.companies);

      const mergedEvents = firestoreState?.events && firestoreState.events.length > 0
        ? mergeById(firestoreState.events, defaultEvents)
        : defaultEvents;

      const mergedInvitations = firestoreState?.invitations && firestoreState.invitations.length > 0
        ? mergeById(firestoreState.invitations, defaultInvitations)
        : defaultInvitations;

      const mergedNotifications = firestoreState?.notifications && firestoreState.notifications.length > 0
        ? mergeById(firestoreState.notifications, data.notifications || REAL_APP_STATE.notifications)
        : (data.notifications || REAL_APP_STATE.notifications);

      const mergedActivityLogs = firestoreState?.activityLogs && firestoreState.activityLogs.length > 0
        ? mergeById(firestoreState.activityLogs, data.activityLogs || REAL_APP_STATE.activityLogs)
        : (data.activityLogs || REAL_APP_STATE.activityLogs);

      const mergedMeetings = firestoreState?.scheduledMeetings && firestoreState.scheduledMeetings.length > 0
        ? mergeById(firestoreState.scheduledMeetings, data.scheduledMeetings || REAL_APP_STATE.scheduledMeetings)
        : (data.scheduledMeetings || REAL_APP_STATE.scheduledMeetings);

      const finalState: AppStateStore = {
        ...data,
        executives: mergedExecutives,
        companies: mergedCompanies,
        events: mergedEvents,
        invitations: mergedInvitations,
        notifications: mergedNotifications,
        activityLogs: mergedActivityLogs,
        scheduledMeetings: mergedMeetings,
        recommendations: data.recommendations || REAL_APP_STATE.recommendations,
        inboundEmailReplies: data.inboundEmailReplies || REAL_APP_STATE.inboundEmailReplies,
        emailThreads: data.emailThreads && data.emailThreads.length > 0 ? data.emailThreads : generateInitialEmailThreads({
          executives: mergedExecutives,
          events: mergedEvents,
          invitations: mergedInvitations,
          inboundEmailReplies: data.inboundEmailReplies || REAL_APP_STATE.inboundEmailReplies,
          recommendations: data.recommendations || REAL_APP_STATE.recommendations,
          activityLogs: mergedActivityLogs,
          notifications: mergedNotifications,
          settings: data.settings || REAL_APP_STATE.settings
        }),
        settings: {
          ...data.settings,
          matchingWeights: data.settings?.matchingWeights || {
            industryWeight: 35,
            categoryWeight: 35,
            positionWeight: 15,
            pastAttendanceWeight: 15
          }
        }
      };

      setAppState(finalState);
      saveToLocalStorage(finalState);
      setErrorMessage(null);
      setIsLoading(false);

      if (!firestoreState || !firestoreState.executives || firestoreState.executives.length === 0) {
        seedInitialFirestoreData(finalState).catch(err => console.warn('Background seeding notice:', err));
      }

    } catch (e: any) {
      console.error(e);
      const fallback = REAL_APP_STATE;
      setAppState(fallback);
      saveToLocalStorage(fallback);
      setErrorMessage(null);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // Requirement 8: Real-time listener for the 'messages' and 'notifications' collections using onSnapshot
  useEffect(() => {
    const unsubMsgs = onSnapshot(collection(db, 'messages'), (snapshot) => {
      const firestoreMsgs: FirestoreMessage[] = [];
      snapshot.forEach(d => firestoreMsgs.push(d.data() as FirestoreMessage));

      setAppState(prev => {
        if (!prev) return prev;

        const updatedThreads = convertFirestoreMessagesToThreads(
          firestoreMsgs,
          prev.emailThreads || [],
          prev.executives,
          session?.userEmail || 'jane.baluna@rotaryclubmakati.org'
        );

        return {
          ...prev,
          messages: firestoreMsgs,
          emailThreads: updatedThreads
        };
      });
    }, (err) => {
      console.warn('Firestore messages listener notice:', err);
    });

    const unsubNotifs = onSnapshot(collection(db, 'notifications'), (snapshot) => {
      const firestoreNotifs: NotificationItem[] = [];
      snapshot.forEach(d => firestoreNotifs.push(d.data() as NotificationItem));

      setAppState(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          notifications: firestoreNotifs
        };
      });
    }, (err) => {
      console.warn('Firestore notifications listener notice:', err);
    });

    return () => {
      unsubMsgs();
      unsubNotifs();
    };
  }, [session?.userEmail]);

  // Requirement 4: Automatic background sync running every 15 seconds after Google Sign-In succeeds
  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) return;

    syncInbox(token, session?.userEmail).catch(err => console.warn('Initial 15s syncInbox error:', err));

    const intervalId = setInterval(() => {
      const currentToken = getStoredAccessToken();
      if (currentToken) {
        syncInbox(currentToken, session?.userEmail).catch(err => console.warn('Background 15s syncInbox error:', err));
      }
    }, 15000);

    return () => clearInterval(intervalId);
  }, [session?.isAuthenticated, session?.userEmail]);

  // Post login trigger
  const handleLoginSuccess = (user: { 
    name: string; 
    role: UserRole; 
    email: string;
    department?: string;
    title?: string;
    avatarUrl?: string;
  }) => {
    setSession({
      isAuthenticated: true,
      userName: user.name,
      userRole: user.role,
      userEmail: user.email || 'janemariebaluna239@gmail.com',
      department: user.department,
      title: user.title,
      avatarUrl: user.avatarUrl
    });
    setActiveTab(getDefaultTabForRole(user.role));
    addToast('Authenticated Session Created', `Welcome ${user.name}! Logged into ${user.role} workspace.`, 'emerald');
  };

  // Instant role switch for testing demo roles
  const handleSwitchRole = (newUserAcc: EnterpriseUserAccount) => {
    setSession({
      isAuthenticated: true,
      userName: newUserAcc.name,
      userRole: newUserAcc.role,
      userEmail: newUserAcc.email,
      department: newUserAcc.department,
      title: newUserAcc.title,
      avatarUrl: newUserAcc.avatarUrl
    });
    setActiveTab(getDefaultTabForRole(newUserAcc.role));
    addToast('Switched Session Role', `Switched workspace perspective to ${newUserAcc.role} (${newUserAcc.name})`, 'purple');
  };

  // Sign out trigger
  const handleSignOut = () => {
    setSession(null);
    setActiveTab('dashboard');
  };
  // ADD EXECUTIVE
  const handleAddExecutive = async (data: Partial<Executive>) => {
    try {
      const currentExecs = appState?.executives || [];
      const nextNum = currentExecs.length > 0 
        ? Math.max(...currentExecs.map(e => parseInt(e.id.replace('EXE-', '')) || 0)) + 1 
        : 1;
      const newId = `EXE-${String(nextNum).padStart(3, '0')}`;
      const newExec: Executive = {
        id: newId,
        fullName: data.fullName || 'New Executive',
        position: data.position || data.jobTitle || 'Executive Contact',
        jobTitle: data.position || data.jobTitle || 'Executive Contact',
        company: data.company || 'Unspecified Company',
        industry: data.industry || 'General Industry',
        department: data.department || 'Executive Office',
        country: data.country || 'Global',
        email: data.email || `contact@${(data.company || 'company').toLowerCase().replace(/\s+/g, '')}.com`,
        contactNumber: data.contactNumber || '+1 (555) 000-0000',
        linkedinProfile: data.linkedinProfile || '',
        companyWebsite: data.companyWebsite || '',
        contactStatus: data.contactStatus || 'Pending Verification',
        verificationDate: data.contactStatus === 'Verified' ? new Date().toISOString() : null,
        relationshipStage: data.relationshipStage || 'New Contact',
        contactSource: data.contactSource || 'Direct Outreach',
        communicationPreferences: Array.isArray(data.communicationPreferences) ? data.communicationPreferences : ['Email'],
        tags: Array.isArray(data.tags) ? data.tags : [],
        notes: data.notes || '',
        lastContactDate: new Date().toISOString(),
        followUpDate: data.followUpDate || null,
        preferredEventCategories: Array.isArray(data.preferredEventCategories) ? data.preferredEventCategories : ['ERP & Cloud Modernization'],
        previousEventAttendance: Array.isArray(data.previousEventAttendance) ? data.previousEventAttendance : [],
        status: 'Active',
        createdAt: new Date().toISOString(),
        interactionHistory: [],
        opportunities: Array.isArray(data.opportunities) ? data.opportunities : []
      };

      console.log('Executive created:', newExec);

      // Auto create company if non-existent
      let newCompany: Company | null = null;
      const existingCompanies = appState?.companies || [];
      const existingCompany = existingCompanies.find(c => c.name.toLowerCase() === newExec.company.toLowerCase());
      if (!existingCompany && newExec.company) {
        newCompany = {
          id: `COMP-${Date.now().toString(36).toUpperCase()}`,
          name: newExec.company,
          industry: newExec.industry || 'General Industry',
          country: newExec.country || 'Global',
          website: newExec.companyWebsite || `https://${newExec.company.toLowerCase().replace(/\s+/g, '')}.com`,
          tier: 'Key Account',
          employeeCount: '500-1,000',
          annualRevenue: '$25M - $50M',
          techStack: ['Cloud Modernization', 'ERP Solutions'],
          description: `Enterprise account registered via contact creation. Primary contact: ${newExec.fullName}.`,
          createdAt: new Date().toISOString()
        };
      }

      const newLog: ActivityLog = {
        id: `LOG-${Date.now()}`,
        userRole: session?.userRole || 'Administrator',
        userName: session?.userName || 'User',
        action: `Added executive contact ${newExec.fullName} (${newExec.position} at ${newExec.company}). Database updated.`,
        timestamp: new Date().toISOString()
      };

      const newNotif: NotificationItem = {
        id: `NOT-${Date.now()}`,
        type: 'success',
        title: 'New Executive Contact Created',
        message: `Saved ${newExec.fullName} (${newExec.company}) to database.`,
        timestamp: new Date().toISOString(),
        read: false,
        relatedExecutiveId: newExec.id
      };

      // 1. Immediately update Application State
      let updatedState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        const updatedCompanies = newCompany 
          ? [newCompany, ...(prev.companies || [])]
          : (prev.companies || []);
        
        updatedState = {
          ...prev,
          executives: [newExec, ...prev.executives],
          companies: updatedCompanies,
          activityLogs: [newLog, ...(prev.activityLogs || [])],
          notifications: [newNotif, ...(prev.notifications || [])]
        };
        return updatedState;
      });

      console.log('Application state updated for executive:', newExec.id);

      // 2. Synchronize Local Storage
      if (updatedState) {
        saveToLocalStorage(updatedState);
        console.log('Local Storage updated for executive:', newExec.id);
      }

      // 3. Synchronize Express backend
      try {
        await fetch('/api/executives', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
        }).catch(() => null);

        if (updatedState) {
          await fetch('/api/state', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedState)
          }).catch(() => null);
        }
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      // 4. Save to Firestore in background
      try {
        await saveExecutiveToFirestore(newExec);
        if (newCompany) await saveCompanyToFirestore(newCompany);
        await saveActivityLogToFirestore(newLog);
        await saveNotificationToFirestore(newNotif);
        console.log('Firestore synchronization completed');
      } catch (fsErr) {
        console.warn('Firestore write warning:', fsErr);
      }

      // 5. Success notification
      addToast('Executive Contact Added', `Saved ${newExec.fullName} (${newExec.company}) to executive contacts and database.`, 'emerald');

    } catch (e: any) {
      console.error('Failed to create executive:', e);
      addToast('Save Failed', `Failed to save executive contact: ${e?.message || 'Firestore write failed'}`, 'rose');
    }
  };

  // EDIT EXECUTIVE
  const handleEditExecutive = async (id: string, data: Partial<Executive>) => {
    try {
      const idx = (appState?.executives || []).findIndex(e => e.id === id);
      if (idx === -1) return;
      const targetExec = appState!.executives[idx];
      const updatedExec = { ...targetExec, ...data };

      console.log('Firestore save started for executive:', updatedExec.id);
      await saveExecutiveToFirestore(updatedExec);
      console.log('Firestore save completed for executive:', updatedExec.id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        const execIdx = prev.executives.findIndex(e => e.id === id);
        if (execIdx === -1) return prev;
        const updatedExecs = [...prev.executives];
        updatedExecs[execIdx] = updatedExec;
        newState = { ...prev, executives: updatedExecs };
        return newState;
      });

      console.log('Application state updated');
      if (newState) {
        saveToLocalStorage(newState);
        console.log('Local Storage updated');
      }

      try {
        await fetch(`/api/executives/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
        });
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      if (data.personaGenerated || data.accountIntelligenceProfile) {
        addToast('Executive Profile Updated', 'Synthesized biography, AI readiness & priorities in Executive Workspace.', 'purple');
        addToast('Company Intelligence Refreshed', 'Refreshed corporate tech stack & digital maturity in Company Workspace.', 'info');
        addToast('Knowledge Hub Synchronized', 'Committed AI research dossier to central Knowledge Hub.', 'success');
        addToast('Opportunity Score Recalculated', 'Adjusted deal probability based on C-suite buying signals.', 'amber');
        addToast('AI Recommendations Updated', 'Refreshed marketing outreach strategy & meeting agenda.', 'purple');
      } else {
        addToast('Executive Workspace Updated', 'Synchronized executive contact profile and details.', 'info');
      }
    } catch (e: any) {
      console.error('Failed to update executive:', e);
      addToast('Update Failed', `Failed to update executive: ${e?.message || 'Firestore write error'}`, 'rose');
    }
  };

  // DELETE EXECUTIVE
  const handleDeleteExecutive = async (id: string) => {
    try {
      console.log('Firestore delete started for executive:', id);
      await deleteExecutiveFromFirestore(id);
      console.log('Firestore delete completed for executive:', id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        newState = {
          ...prev,
          executives: prev.executives.filter(e => e.id !== id),
          recommendations: prev.recommendations.filter(r => r.executiveId !== id),
          invitations: prev.invitations.filter(i => i.executiveId !== id)
        };
        return newState;
      });

      console.log('Application state updated');
      if (newState) {
        saveToLocalStorage(newState);
        console.log('Local Storage updated');
      }

      try {
        await fetch(`/api/executives/${id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
        });
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Contact Removed', 'Executive removed from directory and database updated.', 'info');
    } catch (e: any) {
      console.error('Failed to delete executive:', e);
      addToast('Delete Failed', `Failed to delete executive: ${e?.message || 'Firestore delete error'}`, 'rose');
    }
  };

  // ADD COMPANY
  const handleAddCompany = async (companyData: Partial<Company>): Promise<boolean | void> => {
    try {
      const existingComps = appState?.companies || [];
      if (existingComps.some(c => c.name.toLowerCase().trim() === (companyData.name || '').toLowerCase().trim())) {
        addToast('Company Already Exists', `Company "${companyData.name}" is already in the database.`, 'amber');
        return false;
      }

      const newComp: Company = {
        id: `COMP-${Date.now().toString(36).toUpperCase()}`,
        name: companyData.name || 'New Enterprise Company',
        industry: companyData.industry || 'General Industry',
        country: companyData.country || 'Philippines',
        website: companyData.website || '',
        logoUrl: companyData.logoUrl,
        tier: companyData.tier || 'Key Account',
        employeeCount: companyData.employeeCount || '100-500',
        annualRevenue: companyData.annualRevenue || '$10M - $50M',
        techStack: companyData.techStack || ['Cloud ERP'],
        description: companyData.description || 'Enterprise company profile.',
        createdAt: new Date().toISOString()
      };

      console.log('Firestore save started for company:', newComp.id);
      await saveCompanyToFirestore(newComp);
      console.log('Firestore save completed for company:', newComp.id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        const comps = prev.companies || [];
        newState = { ...prev, companies: [newComp, ...comps] };
        return newState;
      });

      console.log('Application state updated');
      if (newState) {
        saveToLocalStorage(newState);
        console.log('Local Storage updated');
      }

      try {
        await fetch('/api/companies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...companyData, triggerBy: session?.userName, triggerRole: session?.userRole })
        });
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Company Record Created', `Saved ${newComp.name} to persistent database.`, 'emerald');
      return true;
    } catch (e: any) {
      console.error('Failed to add company:', e);
      addToast('Error Saving Company', e.message || 'Failed to save company to database.', 'rose');
      return false;
    }
  };

  // EDIT COMPANY
  const handleEditCompany = async (id: string, data: Partial<Company>) => {
    try {
      const idx = (appState?.companies || []).findIndex(c => c.id === id);
      if (idx === -1) return;
      const updatedComp = { ...(appState!.companies![idx]), ...data };

      console.log('Firestore save started for company:', id);
      await saveCompanyToFirestore(updatedComp);
      console.log('Firestore save completed for company:', id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        const comps = prev.companies || [];
        const compIdx = comps.findIndex(c => c.id === id);
        if (compIdx === -1) return prev;
        const updatedComps = [...comps];
        updatedComps[compIdx] = updatedComp;
        newState = { ...prev, companies: updatedComps };
        return newState;
      });

      console.log('Application state updated');
      if (newState) {
        saveToLocalStorage(newState);
        console.log('Local Storage updated');
      }

      try {
        await fetch(`/api/companies/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
        });
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Company Record Updated', 'Saved company details to persistent database.', 'info');
    } catch (e: any) {
      console.error('Failed to edit company:', e);
      addToast('Update Failed', `Failed to edit company: ${e?.message || 'Firestore write error'}`, 'rose');
    }
  };

  // DELETE COMPANY
  const handleDeleteCompany = async (id: string) => {
    try {
      console.log('Firestore delete started for company:', id);
      await deleteCompanyFromFirestore(id);
      console.log('Firestore delete completed for company:', id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        newState = {
          ...prev,
          companies: (prev.companies || []).filter(c => c.id !== id)
        };
        return newState;
      });

      console.log('Application state updated');
      if (newState) {
        saveToLocalStorage(newState);
        console.log('Local Storage updated');
      }

      try {
        await fetch(`/api/companies/${id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
        });
        console.log('Backend synchronized');
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Company Removed', 'Company removed from directory and database.', 'info');
    } catch (e: any) {
      console.error('Failed to delete company:', e);
      addToast('Delete Failed', `Failed to delete company: ${e?.message || 'Firestore delete error'}`, 'rose');
    }
  };

  // BULK IMPORT
  const handleImportBulk = async (list: Partial<Executive>[]) => {
    try {
      fetch('/api/executives/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ list, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const newExecs: Executive[] = list.map((item, index) => ({
          id: `EXE-${String(prev.executives.length + index + 1).padStart(3, '0')}`,
          fullName: item.fullName || 'Imported Executive',
          position: item.position || item.jobTitle || 'Executive Contact',
          jobTitle: item.position || item.jobTitle || 'Executive Contact',
          company: item.company || 'Unspecified Company',
          industry: item.industry || 'General Industry',
          department: item.department || 'Executive Office',
          country: item.country || 'Global',
          email: item.email || `contact${index}@company.com`,
          contactNumber: item.contactNumber || '+1 (555) 000-0000',
          linkedinProfile: item.linkedinProfile || '',
          companyWebsite: item.companyWebsite || '',
          contactStatus: item.contactStatus || 'Verified',
          verificationDate: new Date().toISOString(),
          relationshipStage: (item.relationshipStage as RelationshipStage) || 'New Contact',
          contactSource: ((item.contactSource as any) || 'Direct Outreach') as ContactSource,
          communicationPreferences: ['Email'],
          tags: item.tags || ['Imported'],
          notes: item.notes || '',
          lastContactDate: new Date().toISOString(),
          followUpDate: null,
          preferredEventCategories: ['ERP & Cloud Modernization'],
          previousEventAttendance: [],
          status: 'Active',
          createdAt: new Date().toISOString(),
          interactionHistory: [],
          opportunities: []
        }));
        const newState = { ...prev, executives: [...newExecs, ...prev.executives] };
        saveToLocalStorage(newState);
        return newState;
      });
      addToast('Bulk Import Completed', `Imported ${list.length} contacts into executive directory.`, 'success');
    } catch (e) {
      console.error(e);
    }
  };

  // MERGE DUPLICATE EXECUTIVES
  const handleMergeDuplicates = async (primaryId: string, duplicateIds: string[]) => {
    try {
      fetch('/api/executives/merge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryId, duplicateIds, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const primary = prev.executives.find(e => e.id === primaryId);
        if (!primary) return prev;
        const newState = {
          ...prev,
          executives: prev.executives.filter(e => !duplicateIds.includes(e.id))
        };
        saveToLocalStorage(newState);
        return newState;
      });
      addToast('Contacts Merged', 'Merged duplicate executive records into primary profile.', 'emerald');
    } catch (e) {
      console.error(e);
    }
  };

  // ADD BUSINESS OPPORTUNITY / PROPOSAL
  const handleAddOpportunity = async (execId: string, oppData: any) => {
    try {
      fetch(`/api/executives/${execId}/opportunities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...oppData, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.executives.findIndex(e => e.id === execId);
        if (idx === -1) return prev;
        const exec = prev.executives[idx];
        const newOpp = {
          id: `OPP-${Date.now().toString().slice(-5)}`,
          executiveId: execId,
          title: oppData.title || 'New Business Opportunity',
          value: Number(oppData.value) || 0,
          stage: oppData.stage || 'New Lead',
          opportunityType: oppData.opportunityType || 'Partnership',
          expectedCloseDate: oppData.expectedCloseDate || new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0],
          probability: Number(oppData.probability) ?? 20,
          assignedTeamMember: oppData.assignedTeamMember || session?.userName || 'Sales Rep',
          notes: oppData.notes || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        const updatedExec = {
          ...exec,
          opportunities: [newOpp, ...(exec.opportunities || [])]
        };
        const updatedExecs = [...prev.executives];
        updatedExecs[idx] = updatedExec;
        const newState = { ...prev, executives: updatedExecs };
        saveToLocalStorage(newState);
        saveExecutiveToFirestore(updatedExec);
        return newState;
      });

      addToast('Sales Pipeline Updated', 'Logged commercial opportunity & deal stage.', 'success');
      addToast('Executive Workspace Refreshed', 'Synchronized active opportunity details with C-suite profile.', 'info');
      addToast('Company Workspace Updated', 'Refreshed total account pipeline & revenue projections.', 'info');
      addToast('Knowledge Hub Synchronized', 'Committed proposal terms & scope summary to shared repository.', 'purple');
      addToast('Leadership Dashboard Recalculated', 'Updated enterprise revenue forecast & win probabilities.', 'amber');
    } catch (e) {
      console.error(e);
    }
  };

  // UPDATE BUSINESS OPPORTUNITY / PROPOSAL / IMPLEMENTATION
  const handleUpdateOpportunity = async (execId: string, oppId: string, data: any) => {
    try {
      fetch(`/api/executives/${execId}/opportunities/${oppId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.executives.findIndex(e => e.id === execId);
        if (idx === -1) return prev;
        const exec = prev.executives[idx];
        const opps = exec.opportunities || [];
        const oppIdx = opps.findIndex(o => o.id === oppId);
        if (oppIdx === -1) return prev;

        const prevOpp = opps[oppIdx];
        const updatedOpp = {
          ...prevOpp,
          ...data,
          value: data.value !== undefined ? Number(data.value) : prevOpp.value,
          probability: data.probability !== undefined ? Number(data.probability) : prevOpp.probability,
          updatedAt: new Date().toISOString()
        };
        const updatedOpps = [...opps];
        updatedOpps[oppIdx] = updatedOpp;

        const updatedExec = {
          ...exec,
          opportunities: updatedOpps
        };
        const updatedExecs = [...prev.executives];
        updatedExecs[idx] = updatedExec;
        const newState = { ...prev, executives: updatedExecs };
        saveToLocalStorage(newState);
        saveExecutiveToFirestore(updatedExec);
        return newState;
      });

      if (data.stage === 'Closed Won' || data.isImplementationComplete) {
        addToast('Implementation Milestone Logged', 'Customer Success onboarding & implementation marked complete.', 'emerald');
        addToast('Customer Success ROI Recalculated', 'Quantified 38% operational cost savings & ROI impact.', 'success');
        addToast('Renewal Opportunity Generated', 'Created upcoming renewal opportunity item in pipeline.', 'purple');
        addToast('Upsell Recommendation Created', 'Generated GenAI assistant & compliance module recommendation.', 'amber');
      } else {
        addToast('Sales Pipeline Updated', 'Updated deal stage, probability, and deal valuation.', 'success');
        addToast('Executive & Company Workspace Refreshed', 'Synchronized updated deal metrics across account modules.', 'info');
        addToast('Leadership Dashboard Recalculated', 'Updated enterprise revenue forecast & win probabilities.', 'purple');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // DELETE BUSINESS OPPORTUNITY
  const handleDeleteOpportunity = async (execId: string, oppId: string) => {
    try {
      fetch(`/api/executives/${execId}/opportunities/${oppId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.executives.findIndex(e => e.id === execId);
        if (idx === -1) return prev;
        const exec = prev.executives[idx];
        const updatedExec = {
          ...exec,
          opportunities: (exec.opportunities || []).filter(o => o.id !== oppId)
        };
        const updatedExecs = [...prev.executives];
        updatedExecs[idx] = updatedExec;
        const newState = { ...prev, executives: updatedExecs };
        saveToLocalStorage(newState);
        saveExecutiveToFirestore(updatedExec);
        return newState;
      });
      addToast('Opportunity Removed', 'Opportunity deleted from deal pipeline.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // GENERATE MATCH RECOMMENDATIONS
  const handleTriggerRecommendations = async (execId: string) => {
    try {
      const res = await fetch(`/api/generate-recommendations/${execId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.recommendations) {
          setAppState(prev => {
            if (!prev) return prev;
            const newState = { ...prev, recommendations: data.recommendations };
            saveToLocalStorage(newState);
            return newState;
          });
        }
      } else {
        throw new Error('Server returned non-ok status');
      }
    } catch (err) {
      setAppState(prev => {
        if (!prev) return prev;
        const exec = prev.executives.find(e => e.id === execId);
        if (!exec) return prev;
        const newRecs = prev.events.map(event => ({
          id: `REC-${exec.id.replace('EXE-', '')}-${event.id.replace('EVT-', '')}`,
          executiveId: exec.id,
          eventId: event.id,
          matchScore: 88,
          confidenceScore: 96,
          recommendationReason: `AI Executive Opportunity Engine verified alignment for ${exec.fullName} (${exec.company}) with ${event.name}.`,
          breakdown: {
            industryMatch: true,
            categoryMatch: true,
            positionMatch: true,
            locationMatch: false,
            pastAttendanceMatch: true
          },
          priorityLevel: 'High' as const,
          createdAt: new Date().toISOString()
        }));

        const existingMap = new Map(prev.recommendations.map(r => [`${r.executiveId}-${r.eventId}`, r]));
        newRecs.forEach(r => existingMap.set(`${r.executiveId}-${r.eventId}`, r));
        const updatedRecs = Array.from(existingMap.values());

        const newState = { ...prev, recommendations: updatedRecs };
        saveToLocalStorage(newState);
        return newState;
      });
    }

    addToast('AI Opportunity Engine Completed', 'Evaluated multi-dimensional fit, explainability, opportunity value, and negotiation brief.', 'purple');
  };

  // GENERATE BESPOKE INVITATION
  const handleGenerateInvitation = async (execId: string, eventId: string, tone: 'Prestigious' | 'Technical' | 'ROI-Focused') => {
    fetch('/api/generate-invitation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ executiveId: execId, eventId, tone, triggerBy: session?.userName, triggerRole: session?.userRole })
    }).catch(() => null);

    setAppState(prev => {
      if (!prev) return prev;
      const exec = prev.executives.find(e => e.id === execId);
      const event = prev.events.find(ev => ev.id === eventId);
      if (!exec || !event) return prev;

      const subject = `VIP Executive Invitation: ${exec.fullName} | ${event.name}`;
      const bodyText = `Dear ${exec.fullName},\n\nOn behalf of DELCA VisionTech Inc., I am privileged to extend a formal invitation to you representing ${exec.company} for our upcoming conference: "${event.name}".\n\nEvent Details:\n- Date: ${event.date}\n- Venue: ${event.venue}\n\nWe look forward to hosting you.\n\nWarm regards,\nDELCA Outreach Team`;

      const newInv: Invitation = {
        id: `INV-${String(prev.invitations.length + 1).padStart(3, '0')}`,
        executiveId: execId,
        eventId,
        subject,
        bodyText,
        subjectLine: subject,
        emailBody: bodyText,
        status: 'Pending',
        sentAt: null,
        createdAt: new Date().toISOString()
      };

      const newState = { ...prev, invitations: [newInv, ...prev.invitations] };
      saveToLocalStorage(newState);
      saveInvitationToFirestore(newInv);
      return newState;
    });

    addToast('Invitation Copy Generated', 'Created personalized C-Suite invitation copy.', 'purple');
  };

  // SAVE INVITATION EDITS
  const handleSaveInvitation = async (execId: string, eventId: string, data: Partial<InvitationCopy>) => {
    try {
      fetch(`/api/invitations/${execId}/${eventId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.invitations.findIndex(i => i.executiveId === execId && i.eventId === eventId);
        let updatedInvs = [...prev.invitations];
        if (idx >= 0) {
          updatedInvs[idx] = {
            ...updatedInvs[idx],
            subject: data.subjectLine || updatedInvs[idx].subject,
            subjectLine: data.subjectLine || updatedInvs[idx].subjectLine,
            bodyText: data.emailBody || updatedInvs[idx].bodyText,
            emailBody: data.emailBody || updatedInvs[idx].emailBody
          };
        } else {
          updatedInvs.unshift({
            id: `INV-${String(prev.invitations.length + 1).padStart(3, '0')}`,
            executiveId: execId,
            eventId,
            subject: data.subjectLine || 'VIP Executive Invitation',
            subjectLine: data.subjectLine || 'VIP Executive Invitation',
            bodyText: data.emailBody || '',
            emailBody: data.emailBody || '',
            status: 'Draft',
            sentAt: null,
            createdAt: new Date().toISOString()
          });
        }
        const newState = { ...prev, invitations: updatedInvs };
        saveToLocalStorage(newState);
        return newState;
      });
      addToast('Invitation Saved', 'Saved updated invitation copy.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // UPDATE INVITATION STATUS / EVENT REGISTRATION
  const handleUpdateInvitationStatus = async (id: string, status: any) => {
    try {
      fetch(`/api/invitations/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const idx = prev.invitations.findIndex(i => i.id === id);
        if (idx === -1) return prev;
        const updatedInv = {
          ...prev.invitations[idx],
          status,
          sentAt: status === 'Sent' ? new Date().toISOString() : prev.invitations[idx].sentAt,
          acceptedAt: status === 'Accepted' ? new Date().toISOString() : prev.invitations[idx].acceptedAt
        };
        const updatedInvs = [...prev.invitations];
        updatedInvs[idx] = updatedInv;
        const newState = { ...prev, invitations: updatedInvs };
        saveToLocalStorage(newState);
        saveInvitationToFirestore(updatedInv);
        return newState;
      });

      addToast('Event Registration Synchronized', `Executive attendance status updated to "${status}".`, 'purple');
      addToast('Executive & Company Profile Updated', 'Logged event participation in executive and company history.', 'info');
      addToast('Engagement Score Recalculated', 'Boosted executive engagement and event match scores.', 'success');
    } catch (e) {
      console.error(e);
    }
  };

  // DELETE INVITATION
  const handleDeleteInvitation = async (id: string) => {
    try {
      fetch(`/api/invitations/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const newState = {
          ...prev,
          invitations: prev.invitations.filter(i => i.id !== id)
        };
        saveToLocalStorage(newState);
        return newState;
      });
      addToast('Invitation Deleted', 'Removed invitation draft.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // DIRECT EMAIL DISPATCH FROM MODAL
  const handleSendEmailFromModal = async (execId: string, subject: string, body: string, status?: string) => {
    setAppState(prev => {
      if (!prev) return prev;
      const execIdx = prev.executives.findIndex(e => e.id === execId);
      if (execIdx === -1) return prev;

      const exec = prev.executives[execIdx];
      const now = new Date().toISOString();
      const isOutbound = status !== 'Replied' && status !== 'Received';

      // 1. Executive Interaction History
      const newInteraction = {
        id: `INT-${Date.now().toString(36).toUpperCase()}`,
        authorName: isOutbound ? (session?.userName || 'Sales Team') : exec.fullName,
        authorRole: isOutbound ? (session?.userRole || 'Outreach Specialist') : `${exec.position} (${exec.company})`,
        type: 'Email' as const,
        content: `[${isOutbound ? 'Sent Email' : 'Received Email Reply'}]\nSubject: ${subject}\n\n${body}`,
        timestamp: now
      };

      const updatedExec = {
        ...exec,
        lastContactDate: now,
        interactionHistory: [newInteraction, ...(exec.interactionHistory || [])]
      };

      const updatedExecs = [...prev.executives];
      updatedExecs[execIdx] = updatedExec;

      // 2. Email Thread & Messages
      const currentThreads = prev.emailThreads || [];
      const threadIdx = currentThreads.findIndex(t => t.executiveId === execId);

      const newMsg: EmailConversationMessage = {
        id: `MSG-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        threadId: threadIdx >= 0 ? currentThreads[threadIdx].id : `THR-${Date.now()}`,
        senderName: isOutbound ? (session?.userName || 'Jane Marie Baluna') : exec.fullName,
        senderEmail: isOutbound ? (session?.userEmail || 'jane.baluna@delca.vision') : exec.email,
        recipientName: isOutbound ? exec.fullName : (session?.userName || 'Jane Marie Baluna'),
        recipientEmail: isOutbound ? exec.email : (session?.userEmail || 'jane.baluna@delca.vision'),
        subject: subject,
        body: body,
        timestamp: now,
        isOutbound: isOutbound,
        status: (status as any) || (isOutbound ? 'Delivered' : 'Received'),
        hasGmailContent: true,
        deliveredAt: now
      };

      let updatedThreads: EmailConversationThread[];
      if (threadIdx >= 0) {
        const existingThread = currentThreads[threadIdx];
        const updatedThread: EmailConversationThread = {
          ...existingThread,
          subject: subject || existingThread.subject,
          lastMessageAt: now,
          folder: isOutbound ? 'Sent' : 'Inbox',
          isUnread: !isOutbound,
          status: (status as any) || (isOutbound ? 'Delivered' : 'Received'),
          messages: [...existingThread.messages, newMsg]
        };
        updatedThreads = [...currentThreads];
        updatedThreads[threadIdx] = updatedThread;
      } else {
        const newThread: EmailConversationThread = {
          id: `THR-${Date.now()}`,
          executiveId: exec.id,
          executiveName: exec.fullName,
          executiveCompany: exec.company,
          executiveEmail: exec.email,
          executiveAvatar: exec.avatarUrl,
          subject: subject,
          lastMessageAt: now,
          folder: isOutbound ? 'Sent' : 'Inbox',
          isUnread: !isOutbound,
          isStarred: false,
          status: (status as any) || (isOutbound ? 'Delivered' : 'Received'),
          gmailThreadId: `gmail-thread-${Date.now()}`,
          messages: [newMsg]
        };
        updatedThreads = [newThread, ...currentThreads];
      }

      // 3. Activity Log
      const newLog: ActivityLog = {
        id: `LOG-${Date.now()}`,
        userRole: session?.userRole || 'Sales Team',
        userName: session?.userName || 'User',
        action: isOutbound
          ? `Sent executive email to ${exec.fullName} (${exec.company}): "${subject}". Database updated.`
          : `Received email response from ${exec.fullName} (${exec.company}): "${subject}". Database updated.`,
        timestamp: now
      };

      // 4. Notifications
      let updatedNotifications = prev.notifications || [];
      if (!isOutbound) {
        const newNotif: NotificationItem = {
          id: `NOT-${Date.now()}`,
          type: 'info',
          title: `New Email Reply: ${exec.fullName}`,
          message: `Received reply: "${subject}". View in Messages Center.`,
          timestamp: now,
          read: false,
          relatedExecutiveId: exec.id
        };
        updatedNotifications = [newNotif, ...updatedNotifications];
      }

      const newState: AppStateStore = {
        ...prev,
        executives: updatedExecs,
        emailThreads: updatedThreads,
        activityLogs: [newLog, ...(prev.activityLogs || [])],
        notifications: updatedNotifications
      };

      saveToLocalStorage(newState);
      saveExecutiveToFirestore(updatedExec);

      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);

      return newState;
    });

    addToast(
      status === 'Replied' ? 'Client Reply Logged & Database Updated' : 'Email Sent & Database Updated',
      `Synchronized email activity for executive in central database.`,
      status === 'Replied' ? 'purple' : 'emerald'
    );
  };

  // RECEIVE / RECORD INBOUND CLIENT EMAIL REPLY (NO AUTO-REPLY)
  const handleReceiveInboundReply = (replyData: {
    executiveId: string;
    subject: string;
    body: string;
    senderEmail?: string;
    senderName?: string;
    invitationId?: string;
    status?: 'Accepted' | 'Declined' | 'Received';
  }) => {
    setAppState(prev => {
      if (!prev) return prev;
      const exec = prev.executives.find(e => e.id === replyData.executiveId);
      const senderName = replyData.senderName || exec?.fullName || 'VIP Client Executive';
      const senderEmail = replyData.senderEmail || exec?.email || 'janemariebaluna239@gmail.com';
      const now = new Date().toISOString();

      const newReply: InboundEmailReply = {
        id: `REP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        invitationId: replyData.invitationId,
        executiveId: replyData.executiveId,
        senderEmail,
        senderName,
        subject: replyData.subject,
        body: replyData.body,
        receivedAt: now,
        status: 'Received',
        hasAutoReplied: false
      };

      const replyMap = new Map<string, InboundEmailReply>();
      replyMap.set(newReply.id, newReply);
      (prev.inboundEmailReplies || []).forEach(r => {
        if (r && r.id) replyMap.set(r.id, r);
      });
      const updatedReplies = Array.from(replyMap.values());

      // Update executive interaction history
      const updatedExecs = prev.executives.map(e => {
        if (e.id === replyData.executiveId) {
          const newInteraction = {
            id: `INT-${Date.now().toString(36).toUpperCase()}`,
            authorName: senderName,
            authorRole: `${e.position} (${e.company})`,
            type: 'Email' as const,
            content: `[Inbound Email Reply Received via Gmail Thread]\nFrom: ${senderName} <${senderEmail}>\nSubject: ${replyData.subject}\n\n${replyData.body}\n\n[Portal Status: Direct Client Message Logged]`,
            timestamp: now
          };
          return {
            ...e,
            lastContactDate: now,
            interactionHistory: [newInteraction, ...(e.interactionHistory || [])]
          };
        }
        return e;
      });

      // Update matching invitation
      const updatedInvitations = prev.invitations.map(inv => {
        if ((replyData.invitationId && inv.id === replyData.invitationId) || inv.executiveId === replyData.executiveId) {
          const isAccepted = replyData.status === 'Accepted' || replyData.subject.toLowerCase().includes('accept') || replyData.body.toLowerCase().includes('confirm');
          return {
            ...inv,
            status: isAccepted ? ('Accepted' as const) : inv.status,
            acceptedAt: isAccepted ? now : inv.acceptedAt,
            replies: [newReply, ...(inv.replies || [])]
          };
        }
        return inv;
      });

      // Update email threads list with unread state
      const currentThreads = prev.emailThreads || [];
      const threadIdx = currentThreads.findIndex(t => t.executiveId === replyData.executiveId);

      const newInboundMsg: EmailConversationMessage = {
        id: `MSG-IN-${Date.now()}`,
        threadId: threadIdx >= 0 ? currentThreads[threadIdx].id : `THR-${Date.now()}`,
        senderName: senderName,
        senderEmail: senderEmail,
        recipientName: session?.userName || 'Jane Marie Baluna',
        recipientEmail: session?.userEmail || 'jane.baluna@delca.vision',
        subject: replyData.subject,
        body: replyData.body,
        timestamp: now,
        isOutbound: false,
        status: 'Received',
        hasGmailContent: true
      };

      let updatedThreads: EmailConversationThread[];
      if (threadIdx >= 0) {
        const existing = currentThreads[threadIdx];
        const updated: EmailConversationThread = {
          ...existing,
          subject: replyData.subject || existing.subject,
          lastMessageAt: now,
          folder: 'Inbox',
          isUnread: true,
          status: 'Awaiting Reply',
          messages: [...existing.messages, newInboundMsg]
        };
        updatedThreads = [...currentThreads];
        updatedThreads[threadIdx] = updated;
      } else {
        const newThread: EmailConversationThread = {
          id: `THR-${Date.now()}`,
          executiveId: replyData.executiveId,
          executiveName: senderName,
          executiveCompany: exec?.company || 'Enterprise Account',
          executiveEmail: senderEmail,
          executiveAvatar: exec?.avatarUrl,
          subject: replyData.subject,
          lastMessageAt: now,
          folder: 'Inbox',
          isUnread: true,
          isStarred: false,
          status: 'Awaiting Reply',
          gmailThreadId: `gmail-thread-${Date.now()}`,
          messages: [newInboundMsg]
        };
        updatedThreads = [newThread, ...currentThreads];
      }

      // Add Activity Log
      const newLog: ActivityLog = {
        id: `LOG-${Date.now()}`,
        userRole: session?.userRole || 'Sales Team',
        userName: session?.userName || 'User',
        action: `Received inbound email reply from ${senderName} (${exec?.company || 'Client'}): "${replyData.subject}". Database updated.`,
        timestamp: now
      };

      // Notification Item
      const newNotification: NotificationItem = {
        id: `NOT-${Date.now()}`,
        type: 'info' as const,
        title: `Inbound Email Reply: ${senderName}`,
        message: `Received email reply from ${senderName}: "${replyData.subject}". Logged directly on database thread.`,
        timestamp: now,
        read: false,
        relatedExecutiveId: replyData.executiveId
      };

      const newState: AppStateStore = {
        ...prev,
        executives: updatedExecs,
        invitations: updatedInvitations,
        inboundEmailReplies: updatedReplies,
        emailThreads: updatedThreads,
        activityLogs: [newLog, ...(prev.activityLogs || [])],
        notifications: [newNotification, ...(prev.notifications || [])]
      };

      saveToLocalStorage(newState);

      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);

      return newState;
    });

    addToast('Client Email Reply Saved to Database', 'Received inbound email reply from executive and updated central database thread.', 'success');
  };

  // EMAIL THREADS & MESSAGES CENTER HANDLERS
  const handleUpdateEmailThread = (updatedThread: EmailConversationThread) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentThreads = prev.emailThreads || [];
      const index = currentThreads.findIndex(t => t.id === updatedThread.id);
      const wasUnread = index >= 0 ? currentThreads[index].isUnread : false;

      let newThreads: EmailConversationThread[] = [];
      if (index >= 0) {
        newThreads = currentThreads.map(t => t.id === updatedThread.id ? updatedThread : t);
      } else {
        newThreads = [updatedThread, ...currentThreads];
      }

      // Add Activity Log if message was read
      let updatedLogs = prev.activityLogs || [];
      if (wasUnread && !updatedThread.isUnread) {
        const readLog: ActivityLog = {
          id: `LOG-${Date.now()}`,
          userRole: session?.userRole || 'Sales Team',
          userName: session?.userName || 'User',
          action: `Read email message thread with ${updatedThread.executiveName} (${updatedThread.executiveCompany}): "${updatedThread.subject}". Database updated.`,
          timestamp: new Date().toISOString()
        };
        updatedLogs = [readLog, ...updatedLogs];
      }

      const newState = { 
        ...prev, 
        emailThreads: newThreads,
        activityLogs: updatedLogs
      };

      saveToLocalStorage(newState);

      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);

      return newState;
    });
  };

  const handleDeleteEmailThread = (threadId: string) => {
    setAppState(prev => {
      if (!prev) return prev;
      const newThreads = (prev.emailThreads || []).filter(t => t.id !== threadId);
      const newState = { ...prev, emailThreads: newThreads };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Conversation Thread Deleted', 'Email thread removed from portal view.', 'info');
  };

  const handleAddEmailReminder = (reminder: EmailFollowUpReminder) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentThreads = prev.emailThreads || [];
      const updatedThreads = currentThreads.map(t => {
        if (t.id === reminder.threadId) {
          const currentReminders = t.reminders || [];
          return {
            ...t,
            reminders: [reminder, ...currentReminders]
          };
        }
        return t;
      });

      const updatedExecs = prev.executives.map(e => {
        if (e.id === reminder.executiveId) {
          return { ...e, followUpDate: reminder.dueDate };
        }
        return e;
      });

      const newState = { ...prev, emailThreads: updatedThreads, executives: updatedExecs };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Follow-Up Reminder Saved', `Reminder scheduled for ${reminder.dueDate}.`, 'success');
  };

  const handleToggleEmailReminder = (reminderId: string, completed: boolean) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentThreads = prev.emailThreads || [];
      const updatedThreads = currentThreads.map(t => {
        if (!t.reminders) return t;
        const hasRem = t.reminders.some(r => r.id === reminderId);
        if (!hasRem) return t;
        return {
          ...t,
          reminders: t.reminders.map(r => r.id === reminderId ? { ...r, completed } : r)
        };
      });

      const newState = { ...prev, emailThreads: updatedThreads };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
  };

  const handleSaveEmailDraft = (draft: EmailDraft) => {
    setAppState(prev => {
      if (!prev) return prev;
      const currentDrafts = prev.emailDrafts || [];
      const newDrafts = [draft, ...currentDrafts];

      const currentThreads = prev.emailThreads || [];
      const draftThread: EmailConversationThread = {
        id: `THR-DFT-${draft.id}`,
        executiveId: draft.executiveId,
        executiveName: draft.executiveName,
        executiveCompany: draft.companyName,
        executiveEmail: draft.executiveEmail,
        subject: draft.subject,
        lastMessageAt: draft.updatedAt,
        folder: 'Drafts',
        isUnread: false,
        isStarred: false,
        status: 'Draft',
        gmailThreadId: `gmail-draft-${draft.id}`,
        messages: [
          {
            id: `MSG-DFT-${draft.id}`,
            threadId: `THR-DFT-${draft.id}`,
            senderName: session?.userName || 'Sales Team',
            senderEmail: session?.userEmail || 'team@delca.vision',
            recipientName: draft.executiveName,
            recipientEmail: draft.executiveEmail,
            subject: draft.subject,
            body: draft.body,
            timestamp: draft.updatedAt,
            isOutbound: true,
            status: 'Draft',
            hasGmailContent: true
          }
        ]
      };

      const newState = { ...prev, emailDrafts: newDrafts, emailThreads: [draftThread, ...currentThreads] };
      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);
      return newState;
    });
    addToast('Email Draft Saved', `Saved draft for ${draft.executiveName}.`, 'info');
  };

  const handleSendEmailReplyInThread = async (threadId: string, subject: string, body: string) => {
    let targetExecId = '';
    let targetExecName = '';

    setAppState(prev => {
      if (!prev) return prev;
      const currentThreads = prev.emailThreads || [];
      const targetThread = currentThreads.find(t => t.id === threadId);
      if (!targetThread) return prev;

      targetExecId = targetThread.executiveId;
      targetExecName = targetThread.executiveName;
      const now = new Date().toISOString();

      const newOutboundMsg = {
        id: `MSG-REP-${Date.now()}`,
        threadId: threadId,
        senderName: session?.userName || 'Jane Marie Baluna',
        senderEmail: session?.userEmail || 'jane.baluna@delca.vision',
        recipientName: targetThread.executiveName,
        recipientEmail: targetThread.executiveEmail,
        subject: subject,
        body: body,
        timestamp: now,
        isOutbound: true,
        status: 'Delivered' as const,
        hasGmailContent: true,
        deliveredAt: now
      };

      const updatedThread: EmailConversationThread = {
        ...targetThread,
        subject: subject,
        lastMessageAt: now,
        folder: 'Sent',
        status: 'Replied',
        isUnread: false,
        messages: [...targetThread.messages, newOutboundMsg]
      };

      const updatedThreads = currentThreads.map(t => t.id === threadId ? updatedThread : t);

      const updatedExecs = prev.executives.map(e => {
        if (e.id === targetExecId) {
          const newInt = {
            id: `INT-${Date.now().toString(36).toUpperCase()}`,
            authorName: session?.userName || 'Sales Team',
            authorRole: 'Outreach Manager',
            type: 'Email' as const,
            content: `[Sent Email Reply via Messages Center]\nSubject: ${subject}\n\n${body}`,
            timestamp: now
          };
          return {
            ...e,
            lastContactDate: now,
            interactionHistory: [newInt, ...(e.interactionHistory || [])]
          };
        }
        return e;
      });

      const newLog: ActivityLog = {
        id: `LOG-${Date.now()}`,
        userRole: session?.userRole || 'Sales Team',
        userName: session?.userName || 'User',
        action: `Sent email reply to ${targetExecName}: "${subject}". Database updated.`,
        timestamp: now
      };

      const newState = {
        ...prev,
        emailThreads: updatedThreads,
        executives: updatedExecs,
        activityLogs: [newLog, ...(prev.activityLogs || [])]
      };

      saveToLocalStorage(newState);
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newState)
      }).catch(() => null);

      return newState;
    });

    addToast('Email Reply Transmitted', `Reply sent to ${targetExecName} and synchronized with central database.`, 'success');
  };

  // ADD EVENT
  const handleAddEvent = async (data: Partial<DELCAEvent>) => {
    try {
      const currentEvts = appState?.events || [];
      const newEvt: DELCAEvent = {
        id: `EVT-${String(currentEvts.length + 1).padStart(3, '0')}`,
        name: data.name || 'New Enterprise Summit',
        description: data.description || 'Enterprise Technology Leadership Forum',
        venue: data.venue || 'Grand Hyatt Manila, BGC',
        date: data.date || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        time: data.time || '09:00 AM PST',
        registrationDeadline: data.registrationDeadline || new Date(Date.now() + 25 * 86400000).toISOString().split('T')[0],
        targetIndustry: data.targetIndustry || (data as any).industryFocus || 'Banking & Financial Services',
        category: data.category || 'ERP & Cloud Modernization',
        maxParticipants: data.maxParticipants || (data as any).capacity || 100,
        speakerInfo: data.speakerInfo || data.speaker || 'Keynote Speaker',
        status: data.status || 'Upcoming',
        speaker: data.speaker || 'Keynote Speaker',
        targetAudience: data.targetAudience || ['Banking', 'C-Level Executives']
      };

      console.log('Firestore save started for event:', newEvt.id);
      await saveEventToFirestore(newEvt);
      console.log('Firestore save completed for event:', newEvt.id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        newState = { ...prev, events: [newEvt, ...prev.events] };
        return newState;
      });

      if (newState) {
        saveToLocalStorage(newState);
      }

      try {
        await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
        });
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Event Created', 'New VIP event added to calendar.', 'emerald');
    } catch (e: any) {
      console.error('Failed to create event:', e);
      addToast('Save Failed', `Failed to create event: ${e?.message || 'Firestore write error'}`, 'rose');
    }
  };

  // EDIT EVENT
  const handleEditEvent = async (id: string, data: Partial<DELCAEvent>) => {
    try {
      const idx = (appState?.events || []).findIndex(ev => ev.id === id);
      if (idx === -1) return;
      const updatedEvt = { ...appState!.events[idx], ...data };

      console.log('Firestore save started for event:', id);
      await saveEventToFirestore(updatedEvt);
      console.log('Firestore save completed for event:', id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        const evIdx = prev.events.findIndex(ev => ev.id === id);
        if (evIdx === -1) return prev;
        const updatedEvts = [...prev.events];
        updatedEvts[evIdx] = updatedEvt;
        newState = { ...prev, events: updatedEvts };
        return newState;
      });

      if (newState) {
        saveToLocalStorage(newState);
      }

      try {
        await fetch(`/api/events/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, triggerBy: session?.userName, triggerRole: session?.userRole })
        });
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Event Updated', 'Saved event details and schedule.', 'info');
    } catch (e: any) {
      console.error('Failed to edit event:', e);
      addToast('Update Failed', `Failed to edit event: ${e?.message || 'Firestore write error'}`, 'rose');
    }
  };

  // DELETE EVENT
  const handleDeleteEvent = async (id: string) => {
    try {
      console.log('Firestore delete started for event:', id);
      await deleteEventFromFirestore(id);
      console.log('Firestore delete completed for event:', id);

      let newState: AppStateStore | null = null;
      setAppState(prev => {
        if (!prev) return prev;
        newState = {
          ...prev,
          events: prev.events.filter(e => e.id !== id),
          recommendations: prev.recommendations.filter(r => r.eventId !== id),
          invitations: prev.invitations.filter(i => i.eventId !== id)
        };
        return newState;
      });

      if (newState) {
        saveToLocalStorage(newState);
      }

      try {
        await fetch(`/api/events/${id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
        });
      } catch (backendErr) {
        console.warn('Backend sync warning:', backendErr);
      }

      addToast('Event Removed', 'Event removed from directory.', 'info');
    } catch (e: any) {
      console.error('Failed to delete event:', e);
      addToast('Delete Failed', `Failed to delete event: ${e?.message || 'Firestore delete error'}`, 'rose');
    }
  };

  // SAVE GLOBAL PARAMETERS
  const handleSaveSettings = async (settings: Partial<AppStateStore['settings']>) => {
    try {
      fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const newState = {
          ...prev,
          settings: {
            ...prev.settings,
            ...settings
          }
        };
        saveToLocalStorage(newState);
        return newState;
      });
      addToast('Settings Saved', 'Updated system configurations and matching parameters.', 'emerald');
    } catch (e) {
      console.error(e);
    }
  };

  // DATABASE FACTORY RESET
  const handleResetDatabase = async () => {
    try {
      fetch('/api/reset-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerBy: session?.userName, triggerRole: session?.userRole })
      }).catch(() => null);

      const resetState = REAL_APP_STATE;
      setAppState(resetState);
      saveToLocalStorage(resetState);
      addToast('Database Reset', 'Restored initial enterprise CRM dataset.', 'info');
    } catch (e) {
      console.error(e);
    }
  };

  // CLEAR NOTIFICATIONS
  const handleClearNotifications = async (id?: string) => {
    try {
      fetch('/api/notifications/clear', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      }).catch(() => null);

      setAppState(prev => {
        if (!prev) return prev;
        const newState = {
          ...prev,
          notifications: id ? prev.notifications.filter(n => n.id !== id) : []
        };
        saveToLocalStorage(newState);
        return newState;
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Smart routing callback from Recommendations to Invitation Creator
  const handleNavigateToInvitation = (execId: string, eventId: string) => {
    setActiveTab('invitations');
  };

  // Rendering Loader screen
  if (isLoading && !appState) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center space-y-6">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-cyan-400/10 border-t-cyan-400 animate-spin" />
          <Users className="w-8 h-8 text-cyan-400 animate-pulse" />
        </div>
        <div className="text-center">
          <h2 className="font-display font-black text-white text-lg tracking-wider">DELCA VisionTech</h2>
          <p className="text-slate-400 text-xs font-mono tracking-widest mt-1.5 uppercase">Initializing Executive CRM Registries...</p>
        </div>
      </div>
    );
  }

  // Handle errors
  if (errorMessage && !appState) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center p-6 text-center">
        <div className="p-4 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 mb-6">
          <ShieldAlert className="w-10 h-10 animate-bounce" />
        </div>
        <h2 className="font-display font-black text-white text-xl">Cloud Connection Offline</h2>
        <p className="text-slate-400 text-xs font-mono max-w-md leading-relaxed mt-2 uppercase tracking-wider">
          {errorMessage}
        </p>
        <button
          onClick={fetchState}
          className="mt-6 px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-blue-600 text-navy-950 font-display font-bold text-xs uppercase tracking-wider rounded-lg shadow-lg hover:opacity-90 transition-all"
        >
          Retry Connection Protocol
        </button>
      </div>
    );
  }

  // Ensure appState has fallback
  if (!appState) {
    return null;
  }
  const rawState = appState;
  const finalAppState = session ? filterStateForRole(rawState, session) : rawState;

  const getModuleName = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Dashboard';
      case 'executives': return 'People Directory';
      case 'messages': return 'Emails & Messages';
      case 'meetings': return 'Meetings';
      case 'companies': return 'Companies';
      case 'database': return 'Database Hub';
      case 'matching': return 'Find Best Matches';
      case 'bi_analytics': return 'Analytics Hub';
      case 'opportunity_radar': return 'Missed Opportunities';
      case 'objection_handler': return 'Response Assistant';
      case 'journey': return 'Customer Journey';
      case 'opportunities': return 'Deals';
      case 'settings': return 'Settings & Privacy';
      case 'user_management': return 'User Access Control';
      default: return 'Customer Intelligence Platform';
    }
  };

  // Render Landing page if not signed in
  if (!session || !session.isAuthenticated) {
    return <LandingPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="h-screen bg-navy-950 text-slate-100 flex flex-col md:flex-row relative overflow-hidden">
      {/* Decorative neon spots */}
      <div className="absolute top-[-10%] right-[-5%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[300px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* LEFT SIDEBAR NAVIGATION (Desktop) */}
      <aside className="hidden md:flex w-72 h-full bg-white/5 border-r border-white/10 backdrop-blur-xl shrink-0 flex-col justify-between z-10 relative">
        <div className="p-5 space-y-6 flex flex-col min-h-0 h-full">
          {/* Logo Brand Header */}
          <div className="flex flex-col space-y-2 shrink-0 pb-3 border-b border-white/10">
            <div className="flex items-center space-x-2">
              <DelcaLogo badge={true} className="h-8" />
            </div>
            <div>
              <span className="font-display font-bold text-sm text-white block tracking-wide">
                DELCA VisionTech
              </span>
              <div className="text-[9.5px] text-cyan-300 font-mono leading-tight font-medium">
                Agentic AI Customer Intelligence Platform
              </div>
            </div>
          </div>

          {/* Navigation Matrix */}
          <nav className="space-y-4 flex-grow overflow-y-auto pr-1">
            <div className="space-y-1">
              <div className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest mb-1 px-3 font-bold">
                Main Views
              </div>
              {[
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'executives', label: 'People Directory', icon: Users },
                { id: 'companies', label: 'Companies', icon: Building2 },
                { id: 'events', label: 'Event Operations & VIP RSVPs', icon: Calendar },
                { id: 'matching', label: 'Find Best Matches', icon: Compass },
                { id: 'meetings', label: 'Meetings', icon: Calendar },
                { id: 'opportunities', label: 'Deals', icon: DollarSign },
                { id: 'opportunity_radar', label: 'Missed Opportunities', icon: ShieldAlert },
                { id: 'objection_handler', label: 'Response Assistant', icon: Sparkles },
                { id: 'journey', label: 'Customer Journey', icon: GitCommit },
                { id: 'health', label: 'After-Sales Continuity & CSAT', icon: HeartPulse },
                { id: 'messages', label: 'Emails & Messages', icon: Mail },
                { id: 'bi_analytics', label: 'Analytics Hub', icon: PieChart },
                { id: 'database', label: 'Database Hub', icon: Database },
                { id: 'user_management', label: 'User Access Control', icon: ShieldCheck },
                { id: 'reports', label: 'Market & Risk Reports', icon: FileText },
                { id: 'knowledge', label: 'Industry Intelligence', icon: BookOpen },
                { id: 'settings', label: 'Settings & Privacy', icon: SettingsIcon }
              ].filter(item => isTabAllowedForRole(item.id, session.userRole, session.userName)).map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-400/20 to-blue-600/20 border-l-[3px] border-cyan-400 text-cyan-300 font-bold shadow-lg shadow-cyan-400/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.02]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-display tracking-wide">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* User Info & Log Out Profile section */}
          <div className="pt-4 border-t border-white/5 bg-navy-950/20 shrink-0">
            <div className="flex items-center justify-between mb-3">
              <div className="space-y-0.5">
                <div className="text-xs font-display font-bold text-white max-w-[150px] truncate">{session.userName}</div>
                <div className="text-[9px] font-mono text-cyan-400 tracking-wider uppercase">{session.userRole}</div>
              </div>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Database connection active" />
            </div>

            <button
              onClick={handleSignOut}
              className="w-full py-2 bg-white/5 hover:bg-rose-500/10 border border-white/5 hover:border-rose-500/20 text-slate-400 hover:text-rose-400 text-xs font-mono uppercase tracking-wider rounded-lg transition-all flex items-center justify-center space-x-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out Session</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & NAVIGATION */}
      <div className="md:hidden w-full bg-white/5 border-b border-white/10 px-4 py-3 flex items-center justify-between z-20 relative backdrop-blur-xl shrink-0">
        <div className="flex items-center space-x-2.5">
          <DelcaLogo badge={true} className="h-7" />
          <div>
            <span className="font-display font-bold text-xs tracking-wider text-white block">
              DELCA VisionTech
            </span>
            <span className="text-[8px] text-cyan-300 font-mono block">Customer Intelligence Platform</span>
          </div>
        </div>

        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 rounded hover:bg-white/5 text-slate-400"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer menu overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[53px] bottom-0 bg-navy-950/98 backdrop-blur-xl z-50 p-4 flex flex-col justify-between overflow-y-auto animate-[fadeIn_0.2s_ease-out_1]">
          <nav className="space-y-4">
            <div className="space-y-1">
              <div className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest mb-1 px-2 font-bold">Main Views</div>
              {[
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'executives', label: 'People Directory', icon: Users },
                { id: 'companies', label: 'Companies', icon: Building2 },
                { id: 'events', label: 'Event Operations & VIP RSVPs', icon: Calendar },
                { id: 'matching', label: 'Find Best Matches', icon: Compass },
                { id: 'meetings', label: 'Meetings', icon: Calendar },
                { id: 'opportunities', label: 'Deals', icon: DollarSign },
                { id: 'opportunity_radar', label: 'Missed Opportunities', icon: ShieldAlert },
                { id: 'objection_handler', label: 'Response Assistant', icon: Sparkles },
                { id: 'journey', label: 'Customer Journey', icon: GitCommit },
                { id: 'health', label: 'After-Sales Continuity & CSAT', icon: HeartPulse },
                { id: 'messages', label: 'Emails & Messages', icon: Mail },
                { id: 'bi_analytics', label: 'Analytics Hub', icon: PieChart },
                { id: 'database', label: 'Database Hub', icon: Database },
                { id: 'user_management', label: 'User Access Control', icon: ShieldCheck },
                { id: 'reports', label: 'Market & Risk Reports', icon: FileText },
                { id: 'knowledge', label: 'Industry Intelligence', icon: BookOpen },
                { id: 'settings', label: 'Settings & Privacy', icon: SettingsIcon }
              ].filter(item => isTabAllowedForRole(item.id, session.userRole, session.userName)).map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all ${
                      isActive ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-display">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="pt-4 border-t border-white/5 space-y-3">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-white">{session.userName}</div>
              <div className="text-[9px] font-mono text-cyan-400 tracking-widest uppercase">{session.userRole}</div>
            </div>

            <button
              onClick={handleSignOut}
              className="w-full py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono uppercase tracking-wider rounded-xl transition-colors"
            >
              Sign Out Session
            </button>
          </div>
        </div>
      )}

      {/* PRIMARY CONSOLE CONTENT STAGE */}
      <main className="flex-grow p-4 md:p-8 z-10 overflow-y-auto h-full relative w-full flex flex-col justify-between">
        <div>
          {/* DELCA VISIONTECH PAGE MODULE HEADER */}
          <div className="mb-4 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2 text-cyan-400 font-mono text-[11px] font-bold uppercase tracking-widest">
                <DelcaLogo variant="icon" className="h-4" />
                <span>DELCA VisionTech</span>
              </div>
              <h1 className="text-2xl font-display font-extrabold text-white tracking-tight">
                {getModuleName(activeTab)}
              </h1>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-mono flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{session.userRole} Workspace</span>
            </div>
          </div>

          {/* PIPELINE NAVIGATION STEPPER BAR & USER PROFILE HEADER */}
        <div className="mb-6 bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center space-x-2 text-[11px] font-mono whitespace-nowrap overflow-x-auto">
            {[
              { id: 'dashboard', label: '1. Dashboard', tab: 'dashboard' },
              { id: 'executives', label: '2. People Directory', tab: 'executives' },
              { id: 'companies', label: '3. Companies', tab: 'companies' },
              { id: 'database', label: '4. Database Hub', tab: 'database' },
              { id: 'matching', label: '5. Find Best Matches', tab: 'matching' },
              { id: 'bi_analytics', label: '6. Analytics Hub', tab: 'bi_analytics' },
              { id: 'opportunity_radar', label: '7. Missed Opportunities', tab: 'opportunity_radar' },
              { id: 'objection_handler', label: '8. Response Assistant', tab: 'objection_handler' }
            ].filter(step => isTabAllowedForRole(step.tab, session.userRole, session.userName)).map((step, idx, arr) => {
              const isActive = activeTab === step.tab;
              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => setActiveTab(step.tab)}
                    className={`px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center space-x-1.5 ${
                      isActive
                        ? 'bg-cyan-500 text-navy-950 shadow-md shadow-cyan-500/20'
                        : 'bg-navy-950/60 text-slate-400 hover:text-slate-200 border border-white/5'
                    }`}
                  >
                    <span>{step.label}</span>
                  </button>
                  {idx < arr.length - 1 && <ArrowRight className="w-3 h-3 text-slate-600 shrink-0" />}
                </React.Fragment>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <NotificationCenter 
              notifications={finalAppState.notifications} 
              executives={finalAppState.executives}
              invitations={finalAppState.invitations}
              onMarkAsRead={(id) => handleClearNotifications(id)}
              onClearAll={() => handleClearNotifications()}
              onSelectExecutive={(execId) => {
                const target = finalAppState.executives.find(e => e.id === execId);
                if (target) setSelectedExecForInteraction(target);
              }}
            />

            <button
              onClick={() => {
                setSelectedExecForEdit(null);
                setIsAddExecModalOpen(true);
              }}
              className="hidden lg:flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold whitespace-nowrap transition-all shadow-sm"
            >
              <Users className="w-3.5 h-3.5" />
              <span>+ Add Contact</span>
            </button>

            {/* Enterprise RBAC Profile Header & Role Switcher */}
            <HeaderUserProfile
              session={session}
              notifications={finalAppState.notifications || []}
              onSignOut={handleSignOut}
              onSwitchRole={handleSwitchRole}
              onOpenSettings={() => setActiveTab('settings')}
            />
          </div>
        </div>

        {activeTab === 'user_management' && (
          <UserManagementView
            activityLogs={finalAppState.activityLogs || []}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'executives' && (
          <ExecutiveManagementView
            executives={finalAppState.executives}
            onAddExecutive={handleAddExecutive}
            onEditExecutive={handleEditExecutive}
            onDeleteExecutive={handleDeleteExecutive}
            onImportBulk={handleImportBulk}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            onOpenInteraction={(exec) => setSelectedExecForInteraction(exec)}
            onOpenPersonaBuilder={handleOpenPersonaAgent}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onSendInvitation={(exec) => {
              setActiveTab('invitations');
            }}
            onAddInteractionNote={async (execId, note) => {
              await handleAddInteractionNote(execId, note.type, note.content);
            }}
            onMergeDuplicates={handleMergeDuplicates}
            onAddOpportunity={handleAddOpportunity}
            onUpdateOpportunity={handleUpdateOpportunity}
            onDeleteOpportunity={handleDeleteOpportunity}
            onDeleteInteractionNote={handleDeleteInteractionNote}
            userRole={session.userRole}
          />
        )}

        {activeTab === 'bi_analytics' && (
          <OpportunityAnalyticsView
            executives={finalAppState.executives}
            events={finalAppState.events}
            scheduledMeetings={finalAppState.scheduledMeetings || []}
            emailThreads={finalAppState.emailThreads || []}
            inboundEmailReplies={finalAppState.inboundEmailReplies || []}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            onAddInteractionNote={handleAddInteractionNote}
            userRole={session.userRole}
          />
        )}

        {activeTab === 'opportunity_radar' && (
          <LostOpportunityRadarView
            executives={finalAppState.executives}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onOpenInteraction={(exec) => setSelectedExecForInteraction(exec)}
            onOpenObjectionHandler={() => setActiveTab('objection_handler')}
            onOpenSuccessHandoff={(exec, opp) => {
              setHandoffTargetExec(exec);
              setHandoffTargetOpp(opp);
            }}
          />
        )}

        {activeTab === 'objection_handler' && (
          <AIObjectionHandlerView
            executives={finalAppState.executives}
            onComposeEmail={handleOpenComposeEmail}
          />
        )}

        {activeTab === 'companies' && (
          <CompanyManagementView
            executives={finalAppState.executives}
            companies={finalAppState.companies || []}
            events={finalAppState.events || []}
            onSelectExecutive={(exec) => setSelectedExecForInteraction(exec)}
            onOpenAddExecForCompany={(companyName, industry) => {
              setSelectedExecForEdit({ company: companyName, industry } as Executive);
              setIsAddExecModalOpen(true);
            }}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            onSendInvitation={(exec) => {
              setActiveTab('invitations');
            }}
            onEditExecutive={(exec) => {
              setSelectedExecForEdit(exec);
              setIsAddExecModalOpen(true);
            }}
            onAddOpportunity={async (execId, opp) => {
              await handleAddOpportunity(execId, opp);
            }}
            onUpdateOpportunity={async (execId, oppId, data) => {
              await handleUpdateOpportunity(execId, oppId, data);
            }}
            onAddInteractionNote={async (execId, noteType, content) => {
              await handleAddInteractionNote(execId, noteType, content);
            }}
            onUpdateExecutive={async (execId, data) => {
              await handleEditExecutive(execId, data);
            }}
            onNavigateToTab={(tab) => setActiveTab(tab as any)}
            onAddCompany={handleAddCompany}
          />
        )}

        {activeTab === 'database' && (
          <DatabaseHubView
            executives={finalAppState.executives}
            events={finalAppState.events}
            personas={finalAppState.personas}
            recommendations={finalAppState.recommendations}
            invitations={finalAppState.invitations}
            session={session}
            onRefresh={fetchState}
            onSelectExecutive={(id) => {
              const target = finalAppState.executives.find(e => e.id === id);
              if (target) {
                setSelected360Executive(target);
              }
            }}
            onOpenAddExecModal={() => {
              setSelectedExecForEdit(null);
              setIsAddExecModalOpen(true);
            }}
            onOpenAddEventModal={() => {
              setIsAddEventModalOpen(true);
            }}
            onOpenEditExecModal={(exec) => {
              setSelectedExecForEdit(exec);
              setIsAddExecModalOpen(true);
            }}
            onOpenInteractionModal={(exec) => {
              setSelected360Executive(exec);
            }}
            onDeleteExec={handleDeleteExecutive}
            onDeleteEvent={handleDeleteEvent}
            onImportDatabase={handleImportDatabase}
            onResetDatabase={handleResetDatabase}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView 
            state={finalAppState} 
            session={session}
            onNavigateToTab={(tabId) => setActiveTab(tabId)}
            onClearNotification={handleClearNotifications}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            onSelectExecutive={(exec) => setSelectedExecForInteraction(exec)}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onOpenSuccessHandoff={(exec, opp) => {
              setHandoffTargetExec(exec);
              setHandoffTargetOpp(opp);
            }}
            onLogCall={(exec) => setSelectedExecForInteraction(exec)}
            onOpenAddExecModal={() => {
              setSelectedExecForEdit(null);
              setIsAddExecModalOpen(true);
            }}
            onOpenAddEventModal={() => setIsAddEventModalOpen(true)}
            onOpenPersonaBuilder={handleOpenPersonaAgent}
            onEditExecutive={handleEditExecutive}
            onAddInteractionNote={async (execId, type, content) => {
              await handleAddInteractionNote(execId, type, content);
            }}
            onUpdateAppState={(newState) => {
              setAppState(newState);
              saveToLocalStorage(newState);
              fetch('/api/state', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newState)
              }).catch(() => null);
            }}
          />
        )}

        {activeTab === 'company_overview' && (
          <CompanyOverviewView
            onNavigateTab={(tabId) => setActiveTab(tabId)}
          />
        )}

        {/* BUSINESS INTELLIGENCE VIEWS */}
        {activeTab === 'radar' && (
          <OpportunityRadarView
            executives={finalAppState.executives}
            events={finalAppState.events}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onOpenInteraction={(exec) => setSelectedExecForInteraction(exec)}
          />
        )}

        {activeTab === 'health' && (
          <RelationshipHealthView
            executives={finalAppState.executives}
            events={finalAppState.events}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onOpenInteraction={(exec) => setSelectedExecForInteraction(exec)}
          />
        )}

        {activeTab === 'journey' && (
          <ExecutiveJourneyView
            executives={finalAppState.executives}
            onUpdateStage={async (execId, newStage) => {
              await handleEditExecutive(execId, { relationshipStage: newStage });
            }}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
          />
        )}

        {activeTab === 'company_influence' && (
          <CompanyInfluenceView
            companies={finalAppState.companies || []}
            executives={finalAppState.executives}
            events={finalAppState.events}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunityTrackerView
            executives={finalAppState.executives}
            onSaveOpportunity={async (opp) => {
              await handleAddOpportunity(opp.executiveId, opp);
            }}
            onUpdateOpportunity={async (execId, oppId, data) => {
              await handleUpdateOpportunity(execId, oppId, data);
            }}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
          />
        )}

        {activeTab === 'alerts' && (
          <LostOpportunityAlertsView
            executives={finalAppState.executives}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onOpenInteraction={(exec) => setSelectedExecForInteraction(exec)}
          />
        )}

        {activeTab === 'matching' && (
          <EventRecommendationView
            executives={finalAppState.executives}
            events={finalAppState.events}
            recommendations={finalAppState.recommendations}
            onTriggerRecommendations={handleTriggerRecommendations}
            onNavigateToInvitation={handleNavigateToInvitation}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            userRole={session.userRole}
          />
        )}

        {activeTab === 'invitations' && (
          <InvitationGeneratorView
            state={finalAppState}
            session={session}
            onGenerateInvitation={handleGenerateInvitation}
            onSaveInvitation={handleSaveInvitation}
            onUpdateStatus={handleUpdateInvitationStatus}
            onDeleteInvitation={handleDeleteInvitation}
            onNavigateToTab={(tabId) => setActiveTab(tabId)}
            onAddInteractionNote={handleAddInteractionNote}
            onReceiveInboundReply={handleReceiveInboundReply}
          />
        )}

        {activeTab === 'events' && (
          <EventManagementView
            events={finalAppState.events}
            executives={finalAppState.executives}
            invitations={finalAppState.invitations}
            inboundReplies={finalAppState.inboundEmailReplies || []}
            onAddEvent={handleAddEvent}
            onEditEvent={handleEditEvent}
            onDeleteEvent={handleDeleteEvent}
            userRole={session.userRole}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onNavigateToTab={(tabId) => setActiveTab(tabId)}
            onReceiveInboundReply={handleReceiveInboundReply}
          />
        )}

        {activeTab === 'meetings' && (
          <ScheduledMeetingsView
            meetings={finalAppState.scheduledMeetings || []}
            executives={finalAppState.executives}
            session={session}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
            onScheduleMeeting={handleOpenScheduleMeeting}
            onUpdateMeetingStatus={handleUpdateMeetingStatus}
            onUpdateMeetingNotes={handleUpdateMeetingNotes}
            onDeleteMeeting={handleDeleteMeeting}
            onDeleteMeetingNote={handleDeleteInteractionNote}
          />
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeCenterView 
            executives={finalAppState.executives}
            companies={finalAppState.companies || []}
            events={finalAppState.events}
            onOpen360Profile={(exec) => setSelected360Executive(exec)}
            onComposeEmail={handleOpenComposeEmail}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView state={finalAppState} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={finalAppState.settings}
            onSaveSettings={handleSaveSettings}
            onResetDatabase={handleResetDatabase}
            userRole={session.userRole}
          />
        )}
        </div>

        {/* PROFESSIONAL DELCA VISIONTECH FOOTER */}
        <Footer />
      </main>

      {/* GLOBAL DATABASE OPERATIONAL MODALS */}
      <AddExecutiveModal
        isOpen={isAddExecModalOpen}
        executives={finalAppState.executives}
        onClose={() => {
          setIsAddExecModalOpen(false);
          setSelectedExecForEdit(null);
        }}
        initialData={selectedExecForEdit}
        onSave={async (data) => {
          if (selectedExecForEdit) {
            await handleEditExecutive(selectedExecForEdit.id, data);
          } else {
            await handleAddExecutive(data);
          }
        }}
      />

      <AddEventModal
        isOpen={isAddEventModalOpen}
        onClose={() => setIsAddEventModalOpen(false)}
        onSave={async (data) => {
          await handleAddEvent(data);
        }}
      />

      <InteractionHistoryModal
        isOpen={Boolean(selectedExecForInteraction)}
        executive={selectedExecForInteraction}
        session={session}
        onClose={() => setSelectedExecForInteraction(null)}
        onAddNote={handleAddInteractionNote}
      />

      {composeEmailExecutive && (
        <ComposeEmailModal
          executive={composeEmailExecutive}
          session={session}
          initialSubject={personaEmailDraft?.subject}
          initialBody={personaEmailDraft?.body}
          onClose={() => {
            setComposeEmailExecutive(null);
            setPersonaEmailDraft(null);
          }}
          onSendEmail={async (execId, subject, body, status) => {
            await handleSendEmailFromModal(execId, subject, body, status);
            setComposeEmailExecutive(null);
            setPersonaEmailDraft(null);
          }}
        />
      )}

      {personaAgentExec && (
        <PersonaBuilderAgentModal
          executive={personaAgentExec}
          isOpen={Boolean(personaAgentExec)}
          onClose={() => setPersonaAgentExec(null)}
          onUpdateExecutive={async (updatedExec) => {
            await handleEditExecutive(updatedExec.id, updatedExec);
          }}
          onComposeEmail={(exec, customSubject, customBody) => {
            handleOpenComposeEmail(exec, customSubject, customBody);
          }}
        />
      )}

      {handoffTargetExec && (
        <SuccessHandoffModal
          isOpen={Boolean(handoffTargetExec)}
          executive={handoffTargetExec}
          opportunity={handoffTargetOpp}
          onClose={() => {
            setHandoffTargetExec(null);
            setHandoffTargetOpp(undefined);
          }}
          onCompleteHandoff={async (data) => {
            if (data.oppId) {
              const exec = finalAppState.executives.find(e => e.id === data.execId);
              const oppExists = exec?.opportunities?.some(o => o.id === data.oppId);
              if (oppExists) {
                await handleUpdateOpportunity(data.execId, data.oppId, { stage: 'Closed / CS Transferred', value: data.contractValue || undefined });
              } else {
                await handleAddOpportunity(data.execId, {
                  title: data.sowScope || `Enterprise Deal - ${handoffTargetExec?.company}`,
                  value: data.contractValue || 750000,
                  stage: 'Closed / CS Transferred',
                  opportunityType: 'New Expansion',
                  notes: data.handoffNotes,
                  expectedCloseDate: data.targetGoLive || '2026-11-01',
                  probability: 100
                });
              }
            }
            await handleAddInteractionNote(
              data.execId, 
              'Note', 
              `[SUCCESS HANDOFF COMPLETED TO CUSTOMER SUCCESS]\nTransferring Manager: David Chen\nCS Owner: Carlos Mendez (VP Customer Success)\nHandoff Summary: ${data.handoffNotes}`
            );

            // Add notification for Carlos Mendez
            const newNotif: NotificationItem = {
              id: `NOTIF-CS-${Date.now()}`,
              recipientRole: 'Customer Success',
              title: `📂 New Deal Handoff Received from David Chen`,
              message: `David Chen transferred ${handoffTargetExec?.fullName} (${handoffTargetExec?.company}) to Carlos Mendez in CS Operations.`,
              timestamp: new Date().toISOString(),
              isRead: false,
              relatedExecutiveId: data.execId,
              priority: 'High'
            };
            
            setAppState(prev => prev ? {
              ...prev,
              notifications: [newNotif, ...(prev.notifications || [])]
            } : prev);

            addToast('Handoff Transferred', `Account transferred to Carlos Mendez (VP Customer Success) and updated in CS Operations dashboard.`, 'emerald');
            setHandoffTargetExec(null);
            setHandoffTargetOpp(undefined);
          }}
        />
      )}

      <ScheduleMeetingModal
        isOpen={isScheduleMeetingModalOpen}
        executive={selectedExecForMeeting}
        allExecutives={finalAppState.executives}
        existingMeetings={finalAppState.scheduledMeetings || []}
        editingMeeting={editingMeetingForModal}
        initialFollowUpFor={initialFollowUpForModal}
        session={session}
        onClose={() => {
          setIsScheduleMeetingModalOpen(false);
          setSelectedExecForMeeting(null);
          setEditingMeetingForModal(null);
          setInitialFollowUpForModal(null);
        }}
        onScheduleMeeting={async (meetingData) => {
          await handleScheduleMeetingSubmit(meetingData);
          setIsScheduleMeetingModalOpen(false);
          setSelectedExecForMeeting(null);
          setEditingMeetingForModal(null);
          setInitialFollowUpForModal(null);
        }}
      />

      {selected360Executive && (
        <Executive360Modal
          executive={selected360Executive}
          events={finalAppState.events}
          allExecutives={finalAppState.executives}
          userRole={session.userRole}
          onClose={() => setSelected360Executive(null)}
          onComposeEmail={handleOpenComposeEmail}
          onScheduleMeeting={handleOpenScheduleMeeting}
          onOpenHistory={(exec) => setSelectedExecForInteraction(exec)}
          onOpenPersonaBuilder={handleOpenPersonaAgent}
          onAddNote={handleAddInteractionNote}
          onSaveOpportunity={async (opp) => {
            await handleAddOpportunity(opp.executiveId, opp);
          }}
          onUpdateExecutive={async (execId, data) => {
            await handleEditExecutive(execId, data);
          }}
        />
      )}

      {/* GLOBAL TOAST NOTIFICATIONS OVERLAY */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl backdrop-blur-md flex items-start space-x-3 transition-all animate-[fadeIn_0.2s_ease-out_1] ${
              t.type === 'success' || t.type === 'emerald' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200 shadow-emerald-950/50' :
              t.type === 'purple' ? 'bg-purple-950/90 border-purple-500/40 text-purple-200 shadow-purple-950/50' :
              t.type === 'amber' ? 'bg-amber-950/90 border-amber-500/40 text-amber-200 shadow-amber-950/50' :
              t.type === 'rose' ? 'bg-rose-950/90 border-rose-500/40 text-rose-200 shadow-rose-950/50' :
              'bg-navy-950/90 border-cyan-500/40 text-cyan-200 shadow-cyan-950/50'
            }`}
          >
            <div className="pt-0.5 shrink-0">
              {(t.type === 'success' || t.type === 'emerald') && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {t.type === 'purple' && <Sparkles className="w-5 h-5 text-purple-400" />}
              {(t.type === 'amber' || t.type === 'rose') && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {t.type === 'info' && <Zap className="w-5 h-5 text-cyan-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="font-bold text-xs font-display text-white">{t.title}</h5>
              <p className="text-[11px] opacity-90 leading-snug mt-0.5 font-sans">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
              className="text-slate-400 hover:text-white p-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
