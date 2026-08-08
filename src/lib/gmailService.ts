import type { Dispatch, SetStateAction } from 'react';
import { 
  saveGmailMessageToFirestore, 
  saveEmailThreadToFirestore, 
  saveNotificationToFirestore,
  saveExecutiveToFirestore,
  saveMessageToFirestore,
  fetchMessagesFromFirestore,
  deleteNotificationFromFirestore
} from './firebaseService';
import { db } from './firebase';
import { collection, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  AppStateStore, 
  EmailConversationThread, 
  EmailConversationMessage, 
  NotificationItem, 
  AuthenticGmailMessage,
  ActivityLog,
  Executive,
  Company,
  FirestoreMessage
} from '../types';

export interface LiveGmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  senderName: string;
  senderEmail: string;
  recipientName?: string;
  recipientEmail?: string;
  subject: string;
  date: string;
  isUnread: boolean;
  body: string;
  gmailUrl: string;
}

export interface LiveGmailSyncStatus {
  isConnected: boolean;
  userEmail: string | null;
  lastSyncedAt: string | null;
  unreadCount: number;
  syncError: string | null;
  isSyncing: boolean;
}

let currentAccessToken: string | null = localStorage.getItem('delca_gmail_access_token');
let currentGmailUserEmail: string | null = localStorage.getItem('delca_gmail_user_email') || 'jane.baluna@rotaryclubmakati.org';

export function getStoredAccessToken(): string | null {
  return currentAccessToken;
}

export function setStoredAccessToken(token: string | null, email?: string) {
  currentAccessToken = token;
  if (token) {
    localStorage.setItem('delca_gmail_access_token', token);
    if (email) {
      currentGmailUserEmail = email;
      localStorage.setItem('delca_gmail_user_email', email);
    }
  } else {
    localStorage.removeItem('delca_gmail_access_token');
    localStorage.removeItem('delca_gmail_user_email');
  }
}

export function getStoredGmailEmail(): string | null {
  return currentGmailUserEmail;
}

/**
 * Trigger OAuth Token Client authorization for Gmail scopes
 */
export function requestGmailOAuthConnection(onSuccess: (token: string, email: string) => void, onError: (err: string) => void) {
  if (typeof window === 'undefined' || !(window as any).google || !(window as any).google.accounts) {
    onError("Google Identity Services script not ready. Please refresh or check connection.");
    return;
  }

  try {
    const client = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '1013727289569-delca.apps.googleusercontent.com',
      scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly',
      callback: async (response: any) => {
        if (response.error) {
          onError(`Gmail Authorization Error: ${response.error}`);
          return;
        }
        if (response.access_token) {
          const accessToken = response.access_token;
          try {
            const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` }
            });
            const profile = await profileRes.json();
            const email = profile.email || 'jane.baluna@rotaryclubmakati.org';
            setStoredAccessToken(accessToken, email);
            onSuccess(accessToken, email);
          } catch (e) {
            setStoredAccessToken(accessToken, 'jane.baluna@rotaryclubmakati.org');
            onSuccess(accessToken, 'jane.baluna@rotaryclubmakati.org');
          }
        }
      },
    });

    client.requestAccessToken({ prompt: 'consent' });
  } catch (err: any) {
    onError(`OAuth setup failed: ${err.message || err}`);
  }
}

/**
 * Fetch recent messages directly from Gmail REST API
 */
export async function fetchLiveGmailUnreadMessages(token: string): Promise<LiveGmailMessage[]> {
  try {
    const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=25', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!listRes.ok) {
      if (listRes.status === 401) {
        setStoredAccessToken(null);
        throw new Error('Gmail session expired. Please click "Connect Live Gmail" to re-authenticate.');
      }
      throw new Error(`Gmail API HTTP ${listRes.status}`);
    }

    const listData = await listRes.json();
    if (!listData.messages || listData.messages.length === 0) {
      return [];
    }

    const fetchedMessages: LiveGmailMessage[] = [];

    for (const msgMeta of listData.messages.slice(0, 20)) {
      const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgMeta.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!msgRes.ok) continue;
      const msgData = await msgRes.json();

      const headers = msgData.payload?.headers || [];
      const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
      const toHeader = headers.find((h: any) => h.name.toLowerCase() === 'to')?.value || '';
      const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
      const dateHeader = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || new Date().toISOString();

      let senderName = fromHeader;
      let senderEmail = fromHeader;
      const matchFrom = fromHeader.match(/(.*)<(.*)>/);
      if (matchFrom) {
        senderName = matchFrom[1].trim().replace(/^"/, '').replace(/"$/, '');
        senderEmail = matchFrom[2].trim();
      }

      let recipientName = toHeader;
      let recipientEmail = toHeader;
      const matchTo = toHeader.match(/(.*)<(.*)>/);
      if (matchTo) {
        recipientName = matchTo[1].trim().replace(/^"/, '').replace(/"$/, '');
        recipientEmail = matchTo[2].trim();
      }

      const isUnread = (msgData.labelIds || []).includes('UNREAD');
      const gmailSearchUrl = `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(senderEmail)}`;

      fetchedMessages.push({
        id: msgData.id,
        threadId: msgData.threadId,
        snippet: msgData.snippet || 'No message preview available',
        senderName,
        senderEmail,
        recipientName,
        recipientEmail,
        subject: subjectHeader,
        date: new Date(dateHeader).toISOString(),
        isUnread,
        body: msgData.snippet || 'Gmail message body synced cleanly.',
        gmailUrl: gmailSearchUrl
      });
    }

    return fetchedMessages;
  } catch (err: any) {
    console.error('Error fetching live Gmail messages:', err);
    throw err;
  }
}

/**
 * Robust Inbox Synchronization:
 * Iterates through fetched Gmail API messages by unique Gmail Message ID.
 * Distinguishes sent emails vs inbound email replies.
 * Inbound emails trigger notifications and unread counters.
 * Sent emails are saved in Sent history without generating unread alerts.
 */
export function parseEmailAddress(rawHeader: string): { name: string; email: string } {
  if (!rawHeader) return { name: 'Unknown', email: '' };
  const match = rawHeader.match(/(.*)<(.*)>/);
  if (match) {
    const name = match[1].trim().replace(/^"/, '').replace(/"$/, '');
    const email = match[2].trim().toLowerCase();
    return { name: name || email, email };
  }
  const clean = rawHeader.trim();
  return { name: clean, email: clean.toLowerCase() };
}

export function extractBodyFromPayload(payload: any): string {
  if (!payload) return '';
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (payload.parts && Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Url(part.body.data);
      }
    }
    for (const part of payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        const html = decodeBase64Url(part.body.data);
        return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
    for (const part of payload.parts) {
      if (part.parts) {
        const nested = extractBodyFromPayload(part);
        if (nested) return nested;
      }
    }
  }
  return '';
}

function decodeBase64Url(input: string): string {
  try {
    const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch (e) {
    try {
      return atob(input.replace(/-/g, '+').replace(/_/g, '/'));
    } catch (err) {
      return input;
    }
  }
}

/**
 * Robust Inbox Synchronization:
 * Iterates through fetched Gmail API messages by unique Gmail Message ID.
 * Saves each message in Firestore 'messages' collection using saveMessageToFirestore.
 * Checks whether message ID already exists to prevent duplicates.
 * Inbound emails trigger notifications in 'notifications' collection.
 * Outbound emails do NOT generate unread notification alerts.
 */
export async function syncInbox(
  token: string,
  userEmail?: string,
  setAppState?: Dispatch<SetStateAction<AppStateStore | null>>,
  onNewInboundChime?: () => void
): Promise<{ newInboundCount: number; liveMsgs: LiveGmailMessage[] }> {
  if (!token) return { newInboundCount: 0, liveMsgs: [] };

  try {
    // 1. Fetch message list from Gmail API
    const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?labelIds=INBOX&maxResults=20', {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!listRes.ok) {
      if (listRes.status === 401) {
        setStoredAccessToken(null);
      }
      return { newInboundCount: 0, liveMsgs: [] };
    }

    const listData = await listRes.json();
    if (!listData.messages || !Array.isArray(listData.messages)) {
      return { newInboundCount: 0, liveMsgs: [] };
    }

    // 2. Load existing messages and executives from Firestore
    const existingFirestoreMsgs = await fetchMessagesFromFirestore();
    const existingMsgIds = new Set(existingFirestoreMsgs.map(m => m.id));

    const execSnap = await getDocs(collection(db, 'executives'));
    const executives: Executive[] = [];
    execSnap.forEach(d => executives.push(d.data() as Executive));

    const companySnap = await getDocs(collection(db, 'companies'));
    const companies: Company[] = [];
    companySnap.forEach(d => companies.push(d.data() as Company));

    const userEmailLower = (userEmail || getStoredGmailEmail() || '').toLowerCase();
    const liveMsgs: LiveGmailMessage[] = [];
    let newInboundCount = 0;

    for (const msgMeta of listData.messages.slice(0, 20)) {
      const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgMeta.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!msgRes.ok) continue;
      const msgData = await msgRes.json();

      const headers = msgData.payload?.headers || [];
      const fromHeader = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown Sender';
      const toHeader = headers.find((h: any) => h.name.toLowerCase() === 'to')?.value || '';
      const subjectHeader = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || 'No Subject';
      const dateHeader = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || new Date().toISOString();

      const { name: senderName, email: senderEmail } = parseEmailAddress(fromHeader);
      const { name: recipientName, email: recipientEmail } = parseEmailAddress(toHeader);
      const isUnread = (msgData.labelIds || []).includes('UNREAD');
      const bodyText = extractBodyFromPayload(msgData.payload) || msgData.snippet || '';
      const isoTimestamp = new Date(dateHeader).toISOString();

      const matchedExec = executives.find(e => e.email.toLowerCase() === senderEmail.toLowerCase());
      const matchedCompany = matchedExec?.companyId 
        ? companies.find(c => c.id === matchedExec.companyId) 
        : companies.find(c => c.name.toLowerCase() === matchedExec?.company?.toLowerCase());

      liveMsgs.push({
        id: msgData.id,
        threadId: msgData.threadId,
        snippet: msgData.snippet || '',
        senderName,
        senderEmail,
        recipientName,
        recipientEmail,
        subject: subjectHeader,
        date: isoTimestamp,
        isUnread,
        body: bodyText,
        gmailUrl: `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(senderEmail)}`
      });

      // Avoid creating duplicates
      if (existingMsgIds.has(msgData.id)) {
        continue;
      }

      // Save to Firestore 'messages' collection
      const firestoreMsg: FirestoreMessage = {
        id: msgData.id,
        threadId: msgData.threadId,
        historyId: msgData.historyId || '',
        from: fromHeader,
        to: toHeader,
        subject: subjectHeader,
        snippet: msgData.snippet || '',
        body: bodyText,
        timestamp: isoTimestamp,
        unread: isUnread,
        labels: msgData.labelIds || [],
        companyId: matchedCompany?.id || matchedExec?.companyId,
        executiveId: matchedExec?.id
      };

      await saveMessageToFirestore(firestoreMsg);
      existingMsgIds.add(msgData.id);

      const isOutbound = senderEmail.toLowerCase() === userEmailLower ||
        senderEmail.toLowerCase().includes('delca.vision') ||
        senderEmail.toLowerCase().includes('rotaryclubmakati');

      if (!isOutbound) {
        newInboundCount++;

        // Requirement 5: Create notification ONLY for incoming Gmail messages
        const notifDoc: NotificationItem = {
          id: `NOTIF-MSG-${msgData.id}`,
          type: 'info',
          title: `New Email: ${senderName}`,
          message: `Received: "${subjectHeader}". View in Messages Center.`,
          timestamp: isoTimestamp,
          read: false,
          relatedExecutiveId: matchedExec?.id
        };
        await saveNotificationToFirestore(notifDoc);
      }
    }

    if (newInboundCount > 0 && onNewInboundChime) {
      onNewInboundChime();
    }

    return { newInboundCount, liveMsgs };
  } catch (err) {
    console.error('Error in syncInbox:', err);
    return { newInboundCount: 0, liveMsgs: [] };
  }
}

/**
 * Mark only a specific message as read:
 * - Removes UNREAD label via Gmail API.
 * - Updates Firestore document in 'messages' collection.
 * - Removes corresponding notification from 'notifications' collection.
 */
export async function markMessageAsRead(
  messageId: string,
  accessToken?: string | null
): Promise<void> {
  const token = accessToken || getStoredAccessToken();

  // 1. Update Gmail API label
  if (token) {
    try {
      await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          removeLabelIds: ['UNREAD']
        })
      });
    } catch (err) {
      console.warn('Gmail API label modification error:', err);
    }
  }

  // 2. Update Firestore message document
  try {
    const msgRef = doc(db, 'messages', messageId);
    const msgSnap = await getDoc(msgRef);
    if (msgSnap.exists()) {
      const data = msgSnap.data() as FirestoreMessage;
      const updatedLabels = (data.labels || []).filter(l => l !== 'UNREAD');
      await setDoc(msgRef, {
        ...data,
        unread: false,
        labels: updatedLabels
      }, { merge: true });
    }
  } catch (err) {
    console.error('Firestore message read status update error:', err);
  }

  // 3. Remove corresponding notification
  try {
    await deleteNotificationFromFirestore(`NOTIF-MSG-${messageId}`);
    await deleteNotificationFromFirestore(`NOT-GMAIL-${messageId}`);
  } catch (err) {
    console.warn('Notification deletion error:', err);
  }
}

export function convertFirestoreMessagesToThreads(
  firestoreMsgs: FirestoreMessage[],
  existingThreads: EmailConversationThread[] = [],
  executives: Executive[] = [],
  currentUserEmail: string = 'jane.baluna@rotaryclubmakati.org'
): EmailConversationThread[] {
  if (!firestoreMsgs || firestoreMsgs.length === 0) {
    return existingThreads;
  }

  const currentUserLower = currentUserEmail.toLowerCase();
  
  const threadMap = new Map<string, FirestoreMessage[]>();
  firestoreMsgs.forEach(m => {
    const tId = m.threadId || m.id;
    if (!threadMap.has(tId)) {
      threadMap.set(tId, []);
    }
    threadMap.get(tId)!.push(m);
  });

  const threads: EmailConversationThread[] = [];

  threadMap.forEach((msgs, threadId) => {
    msgs.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const firstMsg = msgs[0];
    const lastMsg = msgs[msgs.length - 1];

    const { name: senderName, email: senderEmail } = parseEmailAddress(firstMsg.from);
    const { name: recipientName, email: recipientEmail } = parseEmailAddress(firstMsg.to);

    const exec = executives.find(e => 
      e.id === firstMsg.executiveId ||
      e.email.toLowerCase() === senderEmail.toLowerCase() ||
      e.email.toLowerCase() === recipientEmail.toLowerCase()
    );

    const isThreadUnread = msgs.some(m => {
      const { email: sEmail } = parseEmailAddress(m.from);
      return m.unread && sEmail.toLowerCase() !== currentUserLower;
    });

    const isLastMsgOutbound = parseEmailAddress(lastMsg.from).email.toLowerCase() === currentUserLower;

    const conversationMessages: EmailConversationMessage[] = msgs.map(m => {
      const { name: sName, email: sEmail } = parseEmailAddress(m.from);
      const { name: rName, email: rEmail } = parseEmailAddress(m.to);
      const isOutbound = sEmail.toLowerCase() === currentUserLower;

      return {
        id: m.id,
        threadId: m.threadId,
        senderName: sName,
        senderEmail: sEmail,
        recipientName: rName,
        recipientEmail: rEmail,
        subject: m.subject,
        body: m.body || m.snippet,
        timestamp: m.timestamp,
        isOutbound,
        status: m.unread ? 'Received' : 'Opened',
        hasGmailContent: true,
        gmailUrl: `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(sEmail)}`
      };
    });

    threads.push({
      id: `THR-${threadId}`,
      executiveId: exec?.id || firstMsg.executiveId || 'EXE-001',
      executiveName: exec?.fullName || (parseEmailAddress(firstMsg.from).email.toLowerCase() === currentUserLower ? recipientName : senderName),
      executiveEmail: exec?.email || (parseEmailAddress(firstMsg.from).email.toLowerCase() === currentUserLower ? recipientEmail : senderEmail),
      executiveCompany: exec?.company || 'Enterprise Partner',
      subject: firstMsg.subject || 'No Subject',
      folder: isThreadUnread ? 'Inbox' : (isLastMsgOutbound ? 'Sent' : 'Inbox'),
      isUnread: isThreadUnread,
      status: isThreadUnread ? 'Awaiting Reply' : (isLastMsgOutbound ? 'Delivered' : 'Opened'),
      lastMessageAt: lastMsg.timestamp,
      gmailThreadId: threadId,
      messages: conversationMessages
    });
  });

  // Preserve non-conflicting existing threads
  existingThreads.forEach(et => {
    if (et.gmailThreadId && threadMap.has(et.gmailThreadId)) {
      return;
    }
    threads.push(et);
  });

  threads.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());

  return threads;
}

/**
 * Mark a message/thread as READ in live Gmail API (removes UNREAD label)
 */
export async function markGmailThreadReadInApi(token: string, threadId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${threadId}/modify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        removeLabelIds: ['UNREAD']
      })
    });
    return res.ok;
  } catch (err) {
    console.warn('Failed to modify Gmail thread labels:', err);
    return false;
  }
}

/**
 * Create a Google Calendar event using Google Calendar API
 */
export async function createGoogleCalendarEvent(token: string, meeting: {
  title: string;
  meetingObjective?: string;
  agenda?: string;
  platformVenue?: string;
  date: string;
  time: string;
  duration?: string;
  executiveEmail?: string;
}): Promise<{ eventId?: string; htmlLink?: string } | null> {
  try {
    const durationMinutes = parseInt(meeting.duration || '45', 10) || 45;
    const startIso = `${meeting.date}T${meeting.time}:00`;
    const startDate = new Date(startIso);
    const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

    const eventPayload: any = {
      summary: meeting.title,
      description: `OBJECTIVE:\n${meeting.meetingObjective || ''}\n\nAGENDA:\n${meeting.agenda || ''}`,
      location: meeting.platformVenue || 'Google Meet',
      start: {
        dateTime: startDate.toISOString(),
      },
      end: {
        dateTime: endDate.toISOString(),
      }
    };

    if (meeting.executiveEmail) {
      eventPayload.attendees = [{ email: meeting.executiveEmail }];
    }

    const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(eventPayload)
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn('Google Calendar Event Creation Failed:', errText);
      return null;
    }

    const data = await res.json();
    return {
      eventId: data.id,
      htmlLink: data.htmlLink
    };
  } catch (err) {
    console.error('Failed to create Google Calendar event via API:', err);
    return null;
  }
}

/**
 * Delete a Google Calendar event
 */
export async function deleteGoogleCalendarEvent(token: string, eventId: string): Promise<boolean> {
  try {
    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return res.ok;
  } catch (err) {
    console.warn('Failed to delete Google Calendar event:', err);
    return false;
  }
}

/**
 * Play a notification chime sound when a new live email arrives
 */
export function playNewEmailNotificationChime() {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {
    // Ignore audio permission restrictions
  }
}
