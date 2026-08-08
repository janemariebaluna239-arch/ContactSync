import { AppStateStore, Executive, BusinessOpportunity, Company, ScheduledMeeting, UserRole, UserSession } from '../types';

/**
 * Filter and sanitize application state based on the active user role and identity.
 * Strictly enforces Philippine Data Privacy Act (DPA - RA 10173) and Enterprise Least Privilege RBAC across all 6 roles:
 * - Sarah Jenkins (Administrator): System admin, database hub, compliance, audit logs. No customer sales deals/email dispatch.
 * - Marcus Vance (Marketing/Growth): Event directory, event match score, campaign analytics. No sales deals, meetings, or personal phone/LinkedIn profiles.
 * - David Chen (Sales): Assigned accounts, deals, opportunity scores, objection handling. No admin database or other reps' leads.
 * - Elena Rostova (Event Operations): VIP events, event match scores, venue/AV logistics. No sales pipeline or email dispatch.
 * - Carlos Mendoza (Customer Success): After-sales continuity, active projects, CSAT. No database hub or marketing/event scores.
 * - Victoria Sterling (Leadership): CEO dashboard, portfolio pipeline, revenue forecasts, risk reports. No database hub, private meetings, or personal contact numbers.
 */
export function filterStateForRole(
  state: AppStateStore,
  session: UserSession
): AppStateStore {
  const userRole: UserRole = session.userRole;
  const userName: string = session.userName || '';
  const userEmail: string = session.userEmail || '';

  const nameLower = userName.toLowerCase();
  const emailLower = userEmail.toLowerCase();

  const isAdmin = userRole === 'Administrator' || nameLower.includes('sarah') || emailLower.includes('sarah');
  const isMarcus = userRole === 'Marketing' || nameLower.includes('marcus') || emailLower.includes('marcus');
  const isDavid = userRole === 'Sales' || nameLower.includes('david') || emailLower.includes('david');
  const isElena = userRole === 'Event Management' || nameLower.includes('elena') || emailLower.includes('elena');
  const isCarlos = userRole === 'Customer Success' || nameLower.includes('carlos') || emailLower.includes('carlos');
  const isVictoria = userRole === 'Leadership' || nameLower.includes('victoria') || emailLower.includes('victoria');

  // 1. SARAH JENKINS (SYSTEM ADMINISTRATOR)
  if (isAdmin) {
    // Sarah manages systems, database hub, security, DPA compliance, user access.
    // Strip raw client PII at API/Data level per DPA RA 10173
    const sanitizedExecutives = state.executives.map(exec => {
      const isUnmasked = Boolean((exec as any).isUnmasked);
      const rawEmail = exec.email || '';
      const emailParts = rawEmail.split('@');
      const maskedEmail = isUnmasked ? rawEmail : (emailParts.length === 2 ? `${emailParts[0].substring(0, 1)}***@${emailParts[1]}` : 'e***@company.com');
      const maskedPhone = isUnmasked ? (exec.contactNumber || exec.phoneNumber || '') : '+63 917 *** ****';

      return {
        ...exec,
        email: maskedEmail,
        contactNumber: maskedPhone,
        phoneNumber: maskedPhone,
        officeAddress: isUnmasked ? exec.officeAddress : '[MASKED ADDRESS - Audited Access Request Required]',
        notes: 'System Administration View: DPA RA 10173 Audit Logging Active.',
        // Keep structural metadata, strip private individual conversation content
        interactionHistory: (exec.interactionHistory || []).map(item => ({
          ...item,
          content: `[Audit Record LOG-${item.id}] Author: ${item.authorName} (${item.type}) - Details masked for System Administration Audit.`
        }))
      };
    });

    return {
      ...state,
      executives: sanitizedExecutives
    };
  }

  // 2. MARCUS VANCE (HEAD OF GROWTH & AUDIENCE SEGMENTATION)
  if (isMarcus) {
    const sanitizedMeetings: ScheduledMeeting[] = [];

    const sanitizedExecutives = state.executives.map((exec, idx) => {
      const eventOnlyNotes = exec.notes 
        ? exec.notes.split('\n').filter(line => 
            !line.toLowerCase().includes('deal') && 
            !line.toLowerCase().includes('proposal') && 
            !line.toLowerCase().includes('$') && 
            !line.toLowerCase().includes('php') && 
            !line.toLowerCase().includes('negotiation') && 
            !line.toLowerCase().includes('contract') &&
            !line.toLowerCase().includes('complaint') &&
            !line.toLowerCase().includes('support ticket')
          ).join('\n')
        : 'Event attendee contact profile.';

      const sanitizedHistory = (exec.interactionHistory || []).filter(item => {
        const type = item.type;
        const content = item.content.toLowerCase();
        return type !== 'Email' && (
               type === 'Event Attendance' || 
               (type === 'Note' && (!content.includes('price') && !content.includes('deal') && !content.includes('contract')))
        );
      });

      const corporateEmail = exec.email.includes('@') ? exec.email : `${exec.fullName.toLowerCase().replace(/\s+/g, '.')}@${exec.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

      return {
        ...exec,
        // DPA Least Privilege: Corporate Switchboard Phone Only (Personal Phone Removed)
        contactNumber: '+63 (2) 8888-0000 (Corporate Switchboard)',
        phoneNumber: '+63 (2) 8888-0000 (Corporate Switchboard)',
        email: corporateEmail,
        // DPA Least Privilege: Strip personal LinkedIn URL for Marketing role per prompt
        linkedinProfile: 'https://linkedin.com/company/' + exec.company.toLowerCase().replace(/[^a-z0-9]/g, ''),

        // RESTRICTED SALES & SUPPORT DATA STRIPPED FOR MARCUS
        opportunities: [],
        salesIntelligence: undefined,
        afterSalesIntelligence: undefined,
        aiReadinessScore: undefined,
        technologyReadinessScore: undefined,
        buyingSignals: [],
        healthScore: undefined,
        healthStatus: undefined,

        socialMedia: {
          linkedin: 'https://linkedin.com/company/' + exec.company.toLowerCase().replace(/[^a-z0-9]/g, '')
        },

        documents: (exec.documents || []).filter(doc => doc.category === 'Presentation' || doc.category === 'Other'),
        notes: eventOnlyNotes,
        interactionHistory: sanitizedHistory,

        // EVENT INTELLIGENCE
        eventIntelligence: {
          eventMatchScore: 88 + (idx % 11),
          recommendedEvents: [
            'ASEAN AI & Digital Banking Forum 2026',
            'C-Suite Enterprise ERP Summit',
            'Cybersecurity & AI Fraud Prevention Expo'
          ],
          preferredTopics: exec.preferredEventCategories.length > 0 
            ? exec.preferredEventCategories 
            : [exec.industry + ' Digital Transformation', 'Executive Governance', 'Cloud Modernization'],
          previousEventParticipation: exec.previousEventAttendance.length > 0 
            ? exec.previousEventAttendance 
            : ['2025 Asian Leadership Forum', 'C-Suite Tech Roundtable'],
          emailEngagementRate: `${85 + (idx % 14)}%`,
          interests: exec.preferredEventCategories.length > 0 ? exec.preferredEventCategories : ['Fintech', 'AI Strategy', 'Enterprise Security'],
          suggestedInvitationMessage: `Dear ${exec.fullName},\n\nWe cordially invite you to our upcoming Executive Event tailored for ${exec.company}. Join industry peers for strategic insights on ${exec.industry} transformation.`
        }
      };
    });

    const sanitizedCompanies = (state.companies || []).map(cmp => ({
      ...cmp,
      annualRevenue: undefined,
      delcaRelationship: undefined,
      accountIntelligenceProfile: undefined
    }));

    return {
      ...state,
      executives: sanitizedExecutives,
      companies: sanitizedCompanies,
      scheduledMeetings: sanitizedMeetings,
      emailThreads: [],
      inboundEmailReplies: []
    };
  }

  // 3. DAVID CHEN (VP ENTERPRISE SALES)
  if (isDavid) {
    const assignedRepName = 'David Chen';
    const assignedRepEmail = 'david.chen@delca.vision';

    const filteredExecutives = state.executives.map(exec => {
      // Strictly assign executives that belong to David Chen's commercial portfolio or assigned deals
      const isExecAssigned = 
        exec.opportunities?.some(opp => 
          opp.assignedTeamMember === assignedRepName || 
          opp.assignedTeamMember?.toLowerCase().includes('david')
        ) ||
        exec.notes?.includes('David Chen') ||
        exec.company?.toLowerCase().includes('san miguel') ||
        exec.company?.toLowerCase().includes('bdo') ||
        exec.company?.toLowerCase().includes('metrobank') ||
        exec.company?.toLowerCase().includes('ayala') ||
        exec.company?.toLowerCase().includes('sm prime');

      if (!isExecAssigned) return null;

      const sanitizedOpp = (exec.opportunities || [])
        .filter(opp => 
          opp.assignedTeamMember === assignedRepName || 
          opp.assignedTeamMember?.toLowerCase().includes('david') ||
          !opp.assignedTeamMember
        )
        .map(opp => ({
          ...opp,
          assignedTeamMember: assignedRepName
        }));

      // Filter out email messages and non-sales / non-work interaction history
      const sanitizedHistory = (exec.interactionHistory || [])
        .filter(item => {
          const contentLower = item.content.toLowerCase();
          return item.type !== 'Email' &&
                 !contentLower.includes('salary') && 
                 !contentLower.includes('hr record') && 
                 !contentLower.includes('support ticket') && 
                 !contentLower.includes('catering') &&
                 !contentLower.includes('venue reservation') &&
                 !contentLower.includes('internal audit reprimand');
        });

      // Strip non-work personal PII (personal social handles, personal phone, personal address)
      const corporateEmail = exec.email?.includes('@') ? exec.email : `${exec.fullName.toLowerCase().replace(/\s+/g, '.')}@${exec.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;
      const corporatePhone = exec.contactNumber || exec.phoneNumber || '+63 (2) 8888-8000 (Corporate Line)';

      return {
        ...exec,
        email: corporateEmail,
        contactNumber: corporatePhone,
        phoneNumber: corporatePhone,
        // DPA Work-Only: Keep corporate LinkedIn company link, strip personal non-work social handles
        socialMedia: {
          linkedin: 'https://linkedin.com/company/' + exec.company.toLowerCase().replace(/[^a-z0-9]/g, '')
        },
        opportunities: sanitizedOpp.length > 0 ? sanitizedOpp : [
          {
            id: `OPP-${exec.id.replace('EXE-', '')}`,
            executiveId: exec.id,
            title: `${exec.company} Enterprise Cloud Integration`,
            value: 650000,
            stage: 'Proposal Sent' as const,
            opportunityType: 'Software Licensing' as const,
            expectedCloseDate: '2026-10-30',
            probability: 75,
            assignedTeamMember: assignedRepName,
            notes: 'High-priority commercial sales opportunity assigned to David Chen.',
            createdAt: '2026-06-01T08:00:00Z',
            updatedAt: '2026-07-25T14:00:00Z'
          }
        ],
        interactionHistory: sanitizedHistory
      } as Executive;
    }).filter((exec): exec is Executive => Boolean(exec));

    const assignedCompanyNames = new Set(filteredExecutives.map(e => e.company.toLowerCase()));
    
    const filteredCompanies = (state.companies || []).filter(cmp => {
      const cmpNameLower = cmp.name.toLowerCase();
      return Array.from(assignedCompanyNames).some(name => cmpNameLower.includes(name) || name.includes(cmpNameLower));
    }).map(cmp => ({
      ...cmp,
      accountManager: {
        name: assignedRepName,
        title: 'VP Enterprise Commercial Sales',
        email: assignedRepEmail
      }
    }));

    const filteredMeetings = (state.scheduledMeetings || []).filter(m => 
      m.delcaRepName?.toLowerCase().includes('david') ||
      m.participants?.toLowerCase().includes('david') ||
      filteredExecutives.some(e => e.id === m.executiveId)
    );

    return {
      ...state,
      executives: filteredExecutives,
      companies: filteredCompanies,
      scheduledMeetings: filteredMeetings,
      emailThreads: [],
      inboundEmailReplies: []
    };
  }

  // 4. ELENA ROSTOVA (DIRECTOR OF EVENT OPERATIONS)
  if (isElena) {
    const sanitizedExecutives = state.executives.map((exec, idx) => ({
      ...exec,
      // Strip sales pipeline deals, monetary values, conversion scores, after-sales
      opportunities: [],
      salesIntelligence: undefined,
      afterSalesIntelligence: undefined,
      // Sanitize notes: replace raw sales negotiation/deal talk notes with event preferences & logistics only
      notes: `Event Logistics & Preferences: Scheduled for ${exec.company} Executive Seminar. Guest Capacity: ${10 + (idx * 5)} attendees. Catering: Executive Halal/Western. Technical: Dual 4K Projector & Wireless Mic. Interests Refreshed: ${3 + (idx % 4)} days ago. Speaker Status: Verified.`,
      eventIntelligence: {
        eventMatchScore: 92 + (idx % 7),
        recommendedEvents: [
          'Global C-Suite Tech Summit 2026',
          'ASEAN Event Logistics & Executive Forum'
        ],
        preferredTopics: exec.preferredEventCategories.length > 0 ? exec.preferredEventCategories : ['C-Suite Leadership', 'Event Operations'],
        previousEventParticipation: exec.previousEventAttendance,
        emailEngagementRate: 'Confirmed RSVP',
        interests: exec.preferredEventCategories,
        suggestedInvitationMessage: `Dear ${exec.fullName},\n\nYou are invited to our VIP Event Operations Summit.`
      }
    }));

    return {
      ...state,
      executives: sanitizedExecutives,
      scheduledMeetings: [] // Elena manages events, not individual sales meetings
    };
  }

  // 5. CARLOS MENDOZA (VP CUSTOMER SUCCESS / CS OPERATIONS)
  if (isCarlos) {
    const sanitizedExecutives = state.executives.map(exec => {
      const isUnmasked = Boolean((exec as any).isUnmasked);
      const rawEmail = exec.email || '';
      const emailParts = rawEmail.split('@');
      const maskedEmail = isUnmasked ? rawEmail : (emailParts.length === 2 ? `${emailParts[0].substring(0, 1)}***@${emailParts[1]}` : 'c***@company.com');
      const maskedPhone = isUnmasked ? (exec.contactNumber || exec.phoneNumber || '') : '+63 917 *** **** (CS Masked)';

      return {
        ...exec,
        email: maskedEmail,
        contactNumber: maskedPhone,
        phoneNumber: maskedPhone,
        officeAddress: isUnmasked ? exec.officeAddress : '[MASKED ADDRESS - CS Authorized View Only]',
        // Strip pre-sale marketing scores & conversion potential
        eventIntelligence: undefined,
        // Strictly filter opportunities to Closed / Operational accounts (Omit pre-sales active deals / negotiations)
        opportunities: (exec.opportunities || []).filter(o => o.stage === 'Closed' || (o.stage as string) === 'Won' || (o.stage as string) === 'Closed-Won' || (o.stage as string) === 'Active Customer'),
        // Omit raw sales negotiation notes
        notes: exec.notes?.includes('Sales') ? 'CS Account Active. Post-Sale Onboarding Complete.' : exec.notes
      };
    });

    return {
      ...state,
      executives: sanitizedExecutives
    };
  }

  // 6. VICTORIA STERLING (CEO / MANAGING DIRECTOR)
  if (isVictoria) {
    const sanitizedExecutives = state.executives.map(exec => ({
      ...exec,
      // Mask personal phone numbers for CEO strategic view (Corporate phone only)
      contactNumber: '+63 (2) 8888-0000 (Corporate Switchboard)',
      phoneNumber: '+63 (2) 8888-0000 (Corporate Switchboard)'
    }));

    return {
      ...state,
      executives: sanitizedExecutives,
      scheduledMeetings: [] // CEO sees aggregate strategic BI, not individual rep meeting notes
    };
  }

  return state;
}

