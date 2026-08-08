import { EmailConversationThread, EmailConversationMessage, EmailFollowUpReminder, AppStateStore } from '../types';

export function generateInitialEmailThreads(state: AppStateStore): EmailConversationThread[] {
  const executives = state.executives || [];
  const events = state.events || [];
  const invitations = state.invitations || [];
  const inboundReplies = state.inboundEmailReplies || [];

  const threads: EmailConversationThread[] = [];

  // Thread 1: Nestor V. Tan (BDO Unibank)
  const execNestor = executives.find(e => e.fullName.includes('Nestor') || e.company.includes('BDO')) || executives[0];
  const evt101 = events.find(e => e.id === 'EVT-101') || events[0];

  if (execNestor) {
    threads.push({
      id: 'THR-BDO-001',
      executiveId: execNestor.id,
      executiveName: execNestor.fullName,
      executiveTitle: execNestor.position,
      executiveCompany: execNestor.company,
      executiveEmail: execNestor.email,
      executiveAvatar: execNestor.avatarUrl,
      subject: 'VIP Invitation: Asia-Pacific Cloud ERP & Financial Modernization Summit 2026',
      lastMessageAt: '2026-07-23T09:15:00Z',
      folder: 'Replied',
      isUnread: false,
      isStarred: true,
      eventName: evt101?.name,
      eventId: evt101?.id,
      status: 'Replied',
      gmailThreadId: 'gmail-thread-bdo-001',
      aiSummary: {
        mainTopic: 'Asia-Pacific Cloud ERP & Financial Modernization Summit 2026 Attendance Confirmation',
        executiveInterest: 'High Interest — BDO Core Banking Cloud Ledger Consolidation & Multi-Subsidiary Accounting',
        questionsAsked: 'Inquired about executive roundtable format, SAP cloud ledger integration, and BSP compliance benchmarks.',
        recommendedNextAction: 'Send SAP S/4HANA Ledger Migration Architecture Brief and confirm VIP seating at Solaire Resort.'
      },
      reminders: [
        {
          id: 'REM-BDO-1',
          threadId: 'THR-BDO-001',
          executiveId: execNestor.id,
          executiveName: execNestor.fullName,
          title: 'Send BDO Executive VIP Seating Pass & Agenda Briefing',
          dueDate: '2026-08-10',
          completed: false,
          priority: 'High',
          notes: 'Prepare VIP badge and transmit final speaker schedule.',
          createdAt: '2026-07-23T10:00:00Z'
        }
      ],
      messages: [
        {
          id: 'MSG-BDO-101',
          threadId: 'THR-BDO-001',
          senderName: 'Jane Marie Baluna (DELCA Outreach)',
          senderEmail: 'jane.baluna@delca.vision',
          recipientName: execNestor.fullName,
          recipientEmail: execNestor.email,
          subject: 'VIP Invitation: Asia-Pacific Cloud ERP & Financial Modernization Summit 2026',
          body: `Dear Nestor V. Tan,\n\nOn behalf of DELCA VisionTech Inc., I am privileged to extend a formal executive invitation to you, representing BDO Unibank, to join us for our upcoming symposium: "Asia-Pacific Cloud ERP & Financial Modernization Summit 2026".\n\nEvent Details:\n- Date: August 28, 2026 (09:00 AM - 05:00 PM)\n- Venue: Grand Ballroom, Solaire Resort & Casino, Manila\n\nGiven your leadership as President & CEO at BDO Unibank, your participation will add immense value to our executive roundtable on core banking migration and real-time ledger consolidation.\n\nWith professional regards,\n\nJane Marie Baluna\nPrincipal Director, Client Outreach\nDELCA VisionTech Inc.`,
          timestamp: '2026-07-22T14:20:00Z',
          isOutbound: true,
          status: 'Opened',
          hasGmailContent: true,
          deliveredAt: '2026-07-22T14:21:00Z',
          openedAt: '2026-07-22T15:05:00Z'
        },
        {
          id: 'MSG-BDO-102',
          threadId: 'THR-BDO-001',
          senderName: execNestor.fullName,
          senderEmail: execNestor.email,
          recipientName: 'Jane Marie Baluna',
          recipientEmail: 'jane.baluna@delca.vision',
          subject: 'Re: VIP Invitation: Asia-Pacific Cloud ERP & Financial Summit 2026',
          body: `Dear Ms. Baluna,\n\nThank you for the executive invitation to the Asia-Pacific Cloud ERP & Financial Modernization Summit 2026.\n\nI am pleased to confirm that I will be attending the session on August 28 at Solaire Resort. Our core banking and technology architecture group at BDO is currently reviewing cloud ledger consolidation options, and I look forward to participating in the roundtable.\n\nBest regards,\nNestor V. Tan\nPresident & CEO\nBDO Unibank, Inc.`,
          timestamp: '2026-07-23T09:15:00Z',
          isOutbound: false,
          status: 'Received',
          hasGmailContent: true
        }
      ]
    });
  }

  // Thread 2: Arthur R. Vance (San Miguel Corp)
  const execArthur = executives.find(e => e.fullName.includes('Arthur') || e.company.includes('San Miguel')) || executives[1];
  const evt102 = events.find(e => e.id === 'EVT-102') || events[1];

  if (execArthur) {
    threads.push({
      id: 'THR-SMC-002',
      executiveId: execArthur.id,
      executiveName: execArthur.fullName,
      executiveTitle: execArthur.position,
      executiveCompany: execArthur.company,
      executiveEmail: execArthur.email,
      executiveAvatar: execArthur.avatarUrl,
      subject: 'Executive Briefing: Cloud ERP Modernization & Digital Supply Chain',
      lastMessageAt: '2026-07-24T11:40:00Z',
      folder: 'Inbox',
      isUnread: true,
      isStarred: false,
      eventName: evt102?.name,
      eventId: evt102?.id,
      status: 'Replied',
      gmailThreadId: 'gmail-thread-smc-002',
      aiSummary: {
        mainTopic: 'Cloud ERP & SAP S/4HANA Supply Chain Migration Framework for San Miguel Corp',
        executiveInterest: 'High Interest — Automated Warehouse Distribution & FMCG Predictive Dispatching',
        questionsAsked: 'Requested solution brief for SAP S/4HANA migration frameworks and 30-minute exploratory briefing with Enterprise Systems Lead.',
        recommendedNextAction: 'Transmit SAP Migration Solution Brief and schedule 30-minute exploratory briefing call with San Miguel IT Steering Committee.'
      },
      reminders: [
        {
          id: 'REM-SMC-1',
          threadId: 'THR-SMC-002',
          executiveId: execArthur.id,
          executiveName: execArthur.fullName,
          title: 'Send SAP S/4HANA Solution Brief & Schedule 30-min Briefing Call',
          dueDate: '2026-08-05',
          completed: false,
          priority: 'High',
          notes: 'Transmit solution brief and propose 3 meeting slots for next week.',
          createdAt: '2026-07-24T12:00:00Z'
        }
      ],
      messages: [
        {
          id: 'MSG-SMC-201',
          threadId: 'THR-SMC-002',
          senderName: 'DELCA Executive Outreach',
          senderEmail: 'outreach@delca.vision',
          recipientName: execArthur.fullName,
          recipientEmail: execArthur.email,
          subject: 'Executive Briefing: Cloud ERP Modernization & Digital Supply Chain',
          body: `Dear Arthur R. Vance,\n\nFollowing our discussion at the ASEAN Technology Leadership Council, I am writing to share DELCA's latest enterprise research on FMCG & Retail Supply Chain Automation.\n\nWe have assisted major conglomerate peers in achieving real-time warehouse visibility and automated SAP ledger synchronization. We would be delighted to arrange a brief 15-minute briefing with your technology leadership team.\n\nSincerely,\nDELCA Enterprise Sales Team\nDELCA VisionTech Inc.`,
          timestamp: '2026-07-23T16:00:00Z',
          isOutbound: true,
          status: 'Opened',
          hasGmailContent: true
        },
        {
          id: 'MSG-SMC-202',
          threadId: 'THR-SMC-002',
          senderName: execArthur.fullName,
          senderEmail: execArthur.email,
          recipientName: 'DELCA Executive Outreach',
          recipientEmail: 'outreach@delca.vision',
          subject: 'Re: Executive Briefing: Cloud ERP Modernization & Digital Supply Chain',
          body: `Hi DELCA Outreach Team,\n\nThank you for reaching out regarding the Cloud ERP Supply Chain initiative for San Miguel Corporation.\n\nOur IT Steering Committee would be interested in learning more about your SAP S/4HANA migration frameworks. Could you send the preliminary solution brief and schedule an exploratory 30-minute briefing with our Enterprise Systems lead?\n\nRegards,\nArthur R. Vance\nChief Technology Officer\nSan Miguel Corporation`,
          timestamp: '2026-07-24T11:40:00Z',
          isOutbound: false,
          status: 'Received',
          hasGmailContent: true
        }
      ]
    });
  }

  // Thread 3: Metrobank Executive (e.g. Fabian S. Dee or Carlos R. Araneta)
  const execMetro = executives.find(e => e.company.includes('Metrobank')) || executives[2];
  if (execMetro && execMetro.id !== execNestor?.id && execMetro.id !== execArthur?.id) {
    threads.push({
      id: 'THR-METRO-003',
      executiveId: execMetro.id,
      executiveName: execMetro.fullName,
      executiveTitle: execMetro.position,
      executiveCompany: execMetro.company,
      executiveEmail: execMetro.email,
      executiveAvatar: execMetro.avatarUrl,
      subject: 'Finacle Core Banking & DELCA Cloud Integration Brief',
      lastMessageAt: '2026-07-25T14:30:00Z',
      folder: 'Sent',
      isUnread: false,
      isStarred: false,
      status: 'Opened',
      gmailThreadId: 'gmail-thread-metro-003',
      aiSummary: {
        mainTopic: 'Finacle Core Banking & Cloud API Gateways',
        executiveInterest: 'Moderate Interest — Evaluating Cloud Security and BSP Compliance',
        questionsAsked: 'Awaiting response regarding Finacle API connector latency benchmarks.',
        recommendedNextAction: 'Send Finacle Integration Case Study and follow up next Tuesday.'
      },
      reminders: [
        {
          id: 'REM-METRO-1',
          threadId: 'THR-METRO-003',
          executiveId: execMetro.id,
          executiveName: execMetro.fullName,
          title: 'Follow up on Finacle Core Banking Architecture Deck',
          dueDate: '2026-08-08',
          completed: false,
          priority: 'Normal',
          notes: 'Check if Metrobank IT committee reviewed the security compliance brief.',
          createdAt: '2026-07-25T15:00:00Z'
        }
      ],
      messages: [
        {
          id: 'MSG-METRO-301',
          threadId: 'THR-METRO-003',
          senderName: 'Jane Marie Baluna',
          senderEmail: 'jane.baluna@delca.vision',
          recipientName: execMetro.fullName,
          recipientEmail: execMetro.email,
          subject: 'Finacle Core Banking & DELCA Cloud Integration Brief',
          body: `Dear ${execMetro.fullName},\n\nHope this message finds you well.\n\nWe are pleased to share our newest integration whitepaper detailing Finacle Core Banking real-time ledger synchronization with DELCA Cloud ERP.\n\nPlease find the document overview attached for your review.\n\nWarm regards,\nJane Marie Baluna\nDELCA VisionTech Inc.`,
          timestamp: '2026-07-25T14:30:00Z',
          isOutbound: true,
          status: 'Opened',
          hasGmailContent: true
        }
      ]
    });
  }

  // Thread 4: Draft Email
  const execDraft = executives.find(e => e.company.includes('Ayala') || e.company.includes('Security Bank')) || executives[3];
  if (execDraft) {
    threads.push({
      id: 'THR-DFT-004',
      executiveId: execDraft.id,
      executiveName: execDraft.fullName,
      executiveTitle: execDraft.position,
      executiveCompany: execDraft.company,
      executiveEmail: execDraft.email,
      executiveAvatar: execDraft.avatarUrl,
      subject: 'Draft: Executive Proposal — AI Smart Real Estate Tenant ERP Platform',
      lastMessageAt: '2026-07-26T08:00:00Z',
      folder: 'Drafts',
      isUnread: false,
      isStarred: false,
      status: 'Draft',
      gmailThreadId: 'gmail-thread-dft-004',
      aiSummary: {
        mainTopic: 'Smart Real Estate Tenant ERP Proposal Draft',
        executiveInterest: 'High Potential — Property Development Technology Stack Expansion',
        questionsAsked: 'N/A (Draft status)',
        recommendedNextAction: 'Review SOW terms and send proposal before Friday.'
      },
      reminders: [],
      messages: [
        {
          id: 'MSG-DFT-401',
          threadId: 'THR-DFT-004',
          senderName: 'Jane Marie Baluna',
          senderEmail: 'jane.baluna@delca.vision',
          recipientName: execDraft.fullName,
          recipientEmail: execDraft.email,
          subject: 'Draft: Executive Proposal — AI Smart Real Estate Tenant ERP Platform',
          body: `Dear ${execDraft.fullName},\n\nWe have prepared a preliminary proposal for ${execDraft.company} regarding tenant billing automation and smart building IoT integration...\n\n[DRAFT NOT YET TRANSMITTED]`,
          timestamp: '2026-07-26T08:00:00Z',
          isOutbound: true,
          status: 'Draft',
          hasGmailContent: true
        }
      ]
    });
  }

  return threads;
}
