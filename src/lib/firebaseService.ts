/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc, 
  writeBatch 
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  AppStateStore, 
  Executive, 
  DELCAEvent, 
  Invitation, 
  NotificationItem, 
  ActivityLog, 
  SystemSettings,
  Company,
  ScheduledMeeting,
  EmailConversationThread,
  AuthenticGmailMessage,
  FirestoreMessage,
  EmailDraft,
  InboundEmailReply
} from '../types';

export async function fetchMessagesFromFirestore(): Promise<FirestoreMessage[]> {
  try {
    const snap = await getDocs(collection(db, 'messages'));
    const messages: FirestoreMessage[] = [];
    snap.forEach(d => messages.push(d.data() as FirestoreMessage));
    return messages;
  } catch (error) {
    console.error('Failed to fetch messages from Firestore:', error);
    return [];
  }
}

export async function saveMessageToFirestore(message: FirestoreMessage): Promise<void> {
  try {
    await setDoc(doc(db, 'messages', message.id), message, { merge: true });
  } catch (error) {
    console.error('Failed to sync message to Firestore:', error);
  }
}

export async function deleteMessageFromFirestore(messageId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    console.error('Failed to delete message from Firestore:', error);
  }
}

export async function fetchAppStateFromFirestore(): Promise<Partial<AppStateStore> | null> {
  const fetchPromise = (async () => {
    try {
      const execSnap = await getDocs(collection(db, 'executives'));
      const compSnap = await getDocs(collection(db, 'companies'));
      const evtSnap = await getDocs(collection(db, 'events'));
      const invSnap = await getDocs(collection(db, 'invitations'));
      const notifSnap = await getDocs(collection(db, 'notifications'));
      const logSnap = await getDocs(collection(db, 'activityLogs'));
      const mtgSnap = await getDocs(collection(db, 'scheduledMeetings'));
      const gmailSnap = await getDocs(collection(db, 'gmailMessages'));
      const threadSnap = await getDocs(collection(db, 'emailThreads'));
      const msgSnap = await getDocs(collection(db, 'messages'));
      const draftSnap = await getDocs(collection(db, 'emailDrafts'));
      const replySnap = await getDocs(collection(db, 'inboundEmailReplies'));

      const executives: Executive[] = [];
      execSnap.forEach(d => executives.push(d.data() as Executive));

      const companies: Company[] = [];
      compSnap.forEach(d => companies.push(d.data() as Company));

      const events: DELCAEvent[] = [];
      evtSnap.forEach(d => events.push(d.data() as DELCAEvent));

      const invitations: Invitation[] = [];
      invSnap.forEach(d => invitations.push(d.data() as Invitation));

      const notifications: NotificationItem[] = [];
      notifSnap.forEach(d => notifications.push(d.data() as NotificationItem));

      const activityLogs: ActivityLog[] = [];
      logSnap.forEach(d => activityLogs.push(d.data() as ActivityLog));

      const scheduledMeetings: ScheduledMeeting[] = [];
      mtgSnap.forEach(d => scheduledMeetings.push(d.data() as ScheduledMeeting));

      const gmailMessages: AuthenticGmailMessage[] = [];
      gmailSnap.forEach(d => gmailMessages.push(d.data() as AuthenticGmailMessage));

      const emailThreads: EmailConversationThread[] = [];
      threadSnap.forEach(d => emailThreads.push(d.data() as EmailConversationThread));

      const messages: FirestoreMessage[] = [];
      msgSnap.forEach(d => messages.push(d.data() as FirestoreMessage));

      const emailDrafts: EmailDraft[] = [];
      draftSnap.forEach(d => emailDrafts.push(d.data() as EmailDraft));

      const inboundEmailReplies: InboundEmailReply[] = [];
      replySnap.forEach(d => inboundEmailReplies.push(d.data() as InboundEmailReply));

      if (executives.length === 0 && events.length === 0 && companies.length === 0) {
        return null; // Fallback to server defaults on initial boot
      }

      return {
        executives,
        companies,
        events,
        invitations,
        notifications,
        activityLogs: activityLogs.length > 0 ? activityLogs : undefined,
        scheduledMeetings: scheduledMeetings.length > 0 ? scheduledMeetings : undefined,
        gmailMessages: gmailMessages.length > 0 ? gmailMessages : undefined,
        emailThreads: emailThreads.length > 0 ? emailThreads : undefined,
        messages: messages.length > 0 ? messages : undefined,
        emailDrafts: emailDrafts.length > 0 ? emailDrafts : undefined,
        inboundEmailReplies: inboundEmailReplies.length > 0 ? inboundEmailReplies : undefined
      };
    } catch (error) {
      console.warn('Firestore fetch fallback to API server:', error);
      return null;
    }
  })();

  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => {
      console.warn('Firestore fetch timed out, utilizing local server state');
      resolve(null);
    }, 3000);
  });

  return Promise.race([fetchPromise, timeoutPromise]);
}

export async function saveExecutiveToFirestore(exec: Executive): Promise<void> {
  console.log('Firestore save started for executive:', exec.id);
  try {
    await setDoc(doc(db, 'executives', exec.id), exec, { merge: true });
    console.log('Firestore save completed for executive:', exec.id);
  } catch (error) {
    console.error('Failed to sync executive to Firestore:', error);
    throw error;
  }
}

export async function deleteExecutiveFromFirestore(execId: string): Promise<void> {
  console.log('Firestore delete started for executive:', execId);
  try {
    await deleteDoc(doc(db, 'executives', execId));
    console.log('Firestore delete completed for executive:', execId);
  } catch (error) {
    console.error('Failed to delete executive from Firestore:', error);
    throw error;
  }
}

export async function saveCompanyToFirestore(company: Company): Promise<void> {
  console.log('Firestore save started for company:', company.id);
  try {
    await setDoc(doc(db, 'companies', company.id), company, { merge: true });
    console.log('Firestore save completed for company:', company.id);
  } catch (error) {
    console.error('Failed to sync company to Firestore:', error);
    throw error;
  }
}

export async function deleteCompanyFromFirestore(companyId: string): Promise<void> {
  console.log('Firestore delete started for company:', companyId);
  try {
    await deleteDoc(doc(db, 'companies', companyId));
    console.log('Firestore delete completed for company:', companyId);
  } catch (error) {
    console.error('Failed to delete company from Firestore:', error);
    throw error;
  }
}

export async function saveEventToFirestore(evt: DELCAEvent): Promise<void> {
  console.log('Firestore save started for event:', evt.id);
  try {
    await setDoc(doc(db, 'events', evt.id), evt, { merge: true });
    console.log('Firestore save completed for event:', evt.id);
  } catch (error) {
    console.error('Failed to sync event to Firestore:', error);
    throw error;
  }
}

export async function deleteEventFromFirestore(eventId: string): Promise<void> {
  console.log('Firestore delete started for event:', eventId);
  try {
    await deleteDoc(doc(db, 'events', eventId));
    console.log('Firestore delete completed for event:', eventId);
  } catch (error) {
    console.error('Failed to delete event from Firestore:', error);
    throw error;
  }
}

export async function saveInvitationToFirestore(inv: Invitation): Promise<void> {
  console.log('Firestore save started for invitation:', inv.id);
  try {
    await setDoc(doc(db, 'invitations', inv.id), inv, { merge: true });
    console.log('Firestore save completed for invitation:', inv.id);
  } catch (error) {
    console.error('Failed to sync invitation to Firestore:', error);
    throw error;
  }
}

export async function deleteInvitationFromFirestore(invitationId: string): Promise<void> {
  console.log('Firestore delete started for invitation:', invitationId);
  try {
    await deleteDoc(doc(db, 'invitations', invitationId));
    console.log('Firestore delete completed for invitation:', invitationId);
  } catch (error) {
    console.error('Failed to delete invitation from Firestore:', error);
    throw error;
  }
}

export async function saveNotificationToFirestore(notif: NotificationItem): Promise<void> {
  console.log('Firestore save started for notification:', notif.id);
  try {
    await setDoc(doc(db, 'notifications', notif.id), notif, { merge: true });
    console.log('Firestore save completed for notification:', notif.id);
  } catch (error) {
    console.error('Failed to sync notification to Firestore:', error);
    throw error;
  }
}

export async function deleteNotificationFromFirestore(notifId: string): Promise<void> {
  console.log('Firestore delete started for notification:', notifId);
  try {
    await deleteDoc(doc(db, 'notifications', notifId));
    console.log('Firestore delete completed for notification:', notifId);
  } catch (error) {
    console.error('Failed to delete notification from Firestore:', error);
    throw error;
  }
}

export async function saveActivityLogToFirestore(log: ActivityLog): Promise<void> {
  console.log('Firestore save started for activity log:', log.id);
  try {
    await setDoc(doc(db, 'activityLogs', log.id), log, { merge: true });
    console.log('Firestore save completed for activity log:', log.id);
  } catch (error) {
    console.error('Failed to sync activity log to Firestore:', error);
    throw error;
  }
}

export async function saveScheduledMeetingToFirestore(meeting: ScheduledMeeting): Promise<void> {
  console.log('Firestore save started for scheduled meeting:', meeting.id);
  try {
    await setDoc(doc(db, 'scheduledMeetings', meeting.id), meeting, { merge: true });
    console.log('Firestore save completed for scheduled meeting:', meeting.id);
  } catch (error) {
    console.error('Failed to sync scheduled meeting to Firestore:', error);
    throw error;
  }
}

export async function deleteScheduledMeetingFromFirestore(meetingId: string): Promise<void> {
  console.log('Firestore delete started for scheduled meeting:', meetingId);
  try {
    await deleteDoc(doc(db, 'scheduledMeetings', meetingId));
    console.log('Firestore delete completed for scheduled meeting:', meetingId);
  } catch (error) {
    console.error('Failed to delete scheduled meeting from Firestore:', error);
    throw error;
  }
}

export async function saveGmailMessageToFirestore(msg: AuthenticGmailMessage): Promise<void> {
  try {
    await setDoc(doc(db, 'gmailMessages', msg.id), msg, { merge: true });
  } catch (error) {
    console.error('Failed to sync Gmail message to Firestore:', error);
  }
}

export async function saveEmailThreadToFirestore(thread: EmailConversationThread): Promise<void> {
  try {
    await setDoc(doc(db, 'emailThreads', thread.id), thread, { merge: true });
  } catch (error) {
    console.error('Failed to sync email thread to Firestore:', error);
  }
}

export async function deleteEmailThreadFromFirestore(threadId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'emailThreads', threadId));
  } catch (error) {
    console.error('Failed to delete email thread from Firestore:', error);
  }
}

export async function saveEmailDraftToFirestore(draft: EmailDraft): Promise<void> {
  try {
    await setDoc(doc(db, 'emailDrafts', draft.id), draft, { merge: true });
  } catch (error) {
    console.error('Failed to sync email draft to Firestore:', error);
  }
}

export async function deleteEmailDraftFromFirestore(draftId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'emailDrafts', draftId));
  } catch (error) {
    console.error('Failed to delete email draft from Firestore:', error);
  }
}

export async function saveInboundReplyToFirestore(reply: InboundEmailReply): Promise<void> {
  try {
    await setDoc(doc(db, 'inboundEmailReplies', reply.id), reply, { merge: true });
  } catch (error) {
    console.error('Failed to sync inbound reply to Firestore:', error);
  }
}

export async function seedInitialFirestoreData(state: AppStateStore): Promise<void> {
  try {
    const batch = writeBatch(db);

    state.executives.forEach(exec => {
      batch.set(doc(db, 'executives', exec.id), exec);
    });

    if (state.companies) {
      state.companies.forEach(comp => {
        batch.set(doc(db, 'companies', comp.id), comp);
      });
    }

    state.events.forEach(evt => {
      batch.set(doc(db, 'events', evt.id), evt);
    });

    state.invitations.forEach(inv => {
      batch.set(doc(db, 'invitations', inv.id), inv);
    });

    state.notifications.forEach(notif => {
      batch.set(doc(db, 'notifications', notif.id), notif);
    });

    if (state.activityLogs) {
      state.activityLogs.forEach(log => {
        batch.set(doc(db, 'activityLogs', log.id), log);
      });
    }

    if (state.scheduledMeetings) {
      state.scheduledMeetings.forEach(mtg => {
        batch.set(doc(db, 'scheduledMeetings', mtg.id), mtg);
      });
    }

    await batch.commit();
    console.log('Successfully seeded initial state into Firestore');
  } catch (error) {
    console.error('Failed to seed initial Firestore data:', error);
  }
}
