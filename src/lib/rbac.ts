import { UserRole } from '../types';

export interface EnterpriseUserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  title: string;
  avatarUrl: string;
  bio: string;
  permissionsSummary: string[];
}

export const PRECONFIGURED_ENTERPRISE_USERS: EnterpriseUserAccount[] = [
  {
    id: 'usr-admin-01',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@delca.vision',
    role: 'Administrator',
    department: 'IT & Enterprise Operations',
    title: 'Chief Information & Platform Administrator',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    bio: 'Oversees DELCA platform architecture, security rules, RBAC user provisioning, and AI research engine synchronization. (Audit mode: Cannot dispatch emails or view confidential dispatched email contents).',
    permissionsSummary: [
      'Full System Administration & User Provisioning',
      'Manage Platform Health & Database Backups',
      'High-Level Transaction & Operations Auditing',
      'Email Dispatch Restricted (Audit View Only)'
    ]
  },
  {
    id: 'usr-mktg-02',
    name: 'Marcus Vance',
    email: 'marcus.vance@delca.vision',
    role: 'Event Management',
    department: 'Executive Event Marketing & VIP Relations',
    title: 'Head of Executive Event Marketing',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Primary authorized sender for executive event marketing, VIP invitation management, attendee engagement, and event email dispatches.',
    permissionsSummary: [
      'Authorized Executive Email Dispatcher',
      'Transmit DPA-Compliant VIP Event Invitations',
      'Manage Executive Event Dashboards & RSVPs',
      'Analyze Attendee Engagement & Registration Analytics'
    ]
  },
  {
    id: 'usr-sales-03',
    name: 'David Chen',
    email: 'david.chen@delca.vision',
    role: 'Sales',
    department: 'Enterprise Sales & Business Development',
    title: 'VP of Enterprise Commercial Sales',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Primary lead responsible for talking directly to customers, closing high-ticket enterprise deals, objection handling, and client outreach.',
    permissionsSummary: [
      'Direct Customer Outreach & Communications',
      'Manage Commercial Sales Pipeline & Deals',
      'Create & Transmit SOW Proposals & Emails',
      'AI Objection Handler & Opportunity Radar'
    ]
  },
  {
    id: 'usr-events-04',
    name: 'Elena Rostova',
    email: 'elena.rostova@delca.vision',
    role: 'Event Management',
    department: 'Global Events & VIP Relations',
    title: 'Director of C-Suite Event Operations',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    bio: 'Designated Event Note Taker & Meeting Summarizer. Curates C-level executive summits, seminar logistics, and meeting briefs. (Restricted from dispatching emails).',
    permissionsSummary: [
      'Take Meeting Notes & Executive Summaries',
      'Create & Manage Executive Events & Venues',
      'Track VIP Registrations & Event Logistics',
      'Email Dispatch Restricted (Note-Taking Focus)'
    ]
  },
  {
    id: 'usr-cs-05',
    name: 'Carlos Mendez',
    email: 'carlos.mendez@delca.vision',
    role: 'Customer Success',
    department: 'Client Operations & Account Health',
    title: 'VP of Enterprise Customer Success',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    bio: 'Designated Event Note Taker & Meeting Summarizer for client accounts. Ensures post-sale implementation excellence and meeting briefs. (Restricted from dispatching emails).',
    permissionsSummary: [
      'Take Meeting Notes & Client Summaries',
      'Monitor Active Client Health & Milestones',
      'Log Post-Sale Touchpoints & SOW Progress',
      'Email Dispatch Restricted (Note-Taking Focus)'
    ]
  },
  {
    id: 'usr-lead-06',
    name: 'Victoria Sterling',
    email: 'victoria.sterling@delca.vision',
    role: 'Leadership',
    department: 'Executive Office',
    title: 'Chief Executive Officer & Managing Director',
    avatarUrl: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=150&auto=format&fit=crop&q=80',
    bio: 'Coordinates overall enterprise strategy, revenue forecasts, and executive dashboard BI reports. (Audit mode: Cannot dispatch emails or view confidential dispatched email contents).',
    permissionsSummary: [
      'Executive Leadership Dashboard & High-Level BI',
      'View Real-Time Revenue & Pipeline Forecasts',
      'High-Level Transaction & Event Auditing',
      'Email Dispatch Restricted (Audit View Only)'
    ]
  }
];

export interface NavigationItemDef {
  id: string;
  label: string;
  category: 'Core' | 'Intelligence' | 'Commercial' | 'Events' | 'System';
  allowedRoles: UserRole[];
}

export const PLATFORM_NAVIGATION_ITEMS: NavigationItemDef[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    category: 'Core',
    allowedRoles: ['Administrator', 'Marketing', 'Sales', 'Event Management', 'Customer Success', 'Leadership']
  },
  {
    id: 'executives',
    label: 'People Directory',
    category: 'Core',
    allowedRoles: ['Marketing', 'Sales', 'Event Management', 'Customer Success']
  },
  {
    id: 'companies',
    label: 'Companies',
    category: 'Core',
    allowedRoles: ['Sales', 'Event Management', 'Customer Success', 'Leadership']
  },
  {
    id: 'events',
    label: 'Event Center & VIP RSVPs',
    category: 'Events',
    allowedRoles: ['Marketing', 'Event Management']
  },
  {
    id: 'matching',
    label: 'Find Best Matches',
    category: 'Intelligence',
    allowedRoles: ['Marketing', 'Sales', 'Event Management']
  },
  {
    id: 'meetings',
    label: 'Meetings',
    category: 'Core',
    allowedRoles: ['Sales', 'Customer Success']
  },
  {
    id: 'opportunities',
    label: 'Deals',
    category: 'Commercial',
    allowedRoles: ['Sales', 'Leadership']
  },
  {
    id: 'opportunity_radar',
    label: 'Missed Opportunities',
    category: 'Commercial',
    allowedRoles: ['Sales', 'Leadership']
  },
  {
    id: 'objection_handler',
    label: 'Response Assistant',
    category: 'Commercial',
    allowedRoles: ['Sales']
  },
  {
    id: 'journey',
    label: 'Customer Journey',
    category: 'Commercial',
    allowedRoles: ['Sales', 'Customer Success']
  },
  {
    id: 'health',
    label: 'After-Sales Continuity & CSAT',
    category: 'Commercial',
    allowedRoles: ['Customer Success']
  },
  {
    id: 'messages',
    label: 'Emails & Messages',
    category: 'Core',
    allowedRoles: ['Marketing', 'Sales']
  },
  {
    id: 'bi_analytics',
    label: 'Analytics Hub',
    category: 'Intelligence',
    allowedRoles: ['Marketing', 'Leadership']
  },
  {
    id: 'database',
    label: 'Database Hub',
    category: 'System',
    allowedRoles: ['Administrator']
  },
  {
    id: 'user_management',
    label: 'User Access Control',
    category: 'System',
    allowedRoles: ['Administrator']
  },
  {
    id: 'reports',
    label: 'Market & Risk Reports',
    category: 'Intelligence',
    allowedRoles: ['Leadership']
  },
  {
    id: 'knowledge',
    label: 'Industry Intelligence',
    category: 'Intelligence',
    allowedRoles: ['Leadership']
  },
  {
    id: 'settings',
    label: 'Settings & Privacy',
    category: 'System',
    allowedRoles: ['Administrator', 'Marketing', 'Sales', 'Event Management', 'Customer Success', 'Leadership']
  }
];

export const getDefaultTabForRole = (role: UserRole): string => {
  switch (role) {
    case 'Administrator':
      return 'database';
    case 'Marketing':
      return 'dashboard';
    case 'Sales':
      return 'dashboard';
    case 'Event Management':
      return 'events';
    case 'Customer Success':
      return 'health';
    case 'Leadership':
      return 'dashboard';
    default:
      return 'dashboard';
  }
};

export const isTabAllowedForRole = (tabId: string, role?: UserRole | null, userName?: string | null): boolean => {
  if (!role) return false;

  const nameLower = (userName || '').toLowerCase();
  const isAdmin = role === 'Administrator' || nameLower.includes('sarah');
  const isMarcus = role === 'Marketing' || nameLower.includes('marcus');
  const isDavid = role === 'Sales' || nameLower.includes('david');
  const isElena = role === 'Event Management' || nameLower.includes('elena');
  const isCarlos = role === 'Customer Success' || nameLower.includes('carlos');
  const isVictoria = role === 'Leadership' || nameLower.includes('victoria');

  // SARAH JENKINS (ADMINISTRATOR)
  if (isAdmin) {
    const adminAllowed = ['dashboard', 'database', 'user_management', 'settings', 'reports'];
    return adminAllowed.includes(tabId);
  }

  // MARCUS VANCE (MARKETING / GROWTH)
  if (isMarcus) {
    const marcusAllowed = ['dashboard', 'executives', 'events', 'matching', 'bi_analytics', 'settings'];
    return marcusAllowed.includes(tabId);
  }

  // DAVID CHEN (SALES)
  if (isDavid) {
    const davidAllowed = ['dashboard', 'executives', 'companies', 'opportunities', 'meetings', 'opportunity_radar', 'journey', 'objection_handler', 'matching', 'settings'];
    return davidAllowed.includes(tabId);
  }

  // ELENA ROSTOVA (EVENT OPERATIONS)
  if (isElena) {
    const elenaAllowed = ['dashboard', 'events', 'matching', 'executives', 'companies', 'settings'];
    return elenaAllowed.includes(tabId);
  }

  // CARLOS MENDOZA (CUSTOMER SUCCESS)
  if (isCarlos) {
    const carlosAllowed = ['dashboard', 'health', 'companies', 'executives', 'journey', 'meetings', 'settings'];
    return carlosAllowed.includes(tabId);
  }

  // VICTORIA STERLING (LEADERSHIP / CEO)
  if (isVictoria) {
    const victoriaAllowed = ['dashboard', 'companies', 'reports', 'knowledge', 'opportunity_radar', 'settings'];
    return victoriaAllowed.includes(tabId);
  }

  const item = PLATFORM_NAVIGATION_ITEMS.find(i => i.id === tabId);
  if (!item) return true;

  return item.allowedRoles.includes(role);
};

export interface RolePermissionMatrix {
  canAddExecutive: boolean;
  canEditExecutive: boolean;
  canDeleteExecutive: boolean;
  canManageOpportunities: boolean;
  canManageEvents: boolean;
  canSendInvitations: boolean;
  canSendEmail: boolean;
  canManageUsers: boolean;
  canManageSettings: boolean;
  canExportDatabase: boolean;
  canImportDatabase: boolean;
  canEditHealthScores: boolean;

  // Granular RBAC Permissions
  canViewDatabaseHub: boolean;
  canViewRawStoreInspector: boolean;
  canViewOpportunityScore: boolean;
  canViewDealsTab: boolean;
  canViewSalesIntelligence: boolean;
  canViewAfterSalesTab: boolean;
  canViewFullReferralNetwork: boolean;
  canViewPhoneAndLinkedIn: boolean;
  canViewIndividualTelemetry: boolean;
  canViewPersonaProfiling: boolean;
  canUseSolutionFit: boolean;
  canUseEventAlignment: boolean;
  requiresLeadershipDrilldownAudit: boolean;

  // Role Specific Governance Flags
  canViewDispatchedEmails: boolean;
  canTakeEventNotesAndSummaries: boolean;
  canTalkToCustomers: boolean;
}

export const getRolePermissions = (role?: UserRole | null, userName?: string | null): RolePermissionMatrix => {
  const nameLower = (userName || '').toLowerCase();
  const isElena = nameLower.includes('elena') || userName === 'Elena Rostova';
  const isCarlos = nameLower.includes('carlos') || userName === 'Carlos Mendez' || role === 'Customer Success';
  const isVictoria = nameLower.includes('victoria') || userName === 'Victoria Sterling' || role === 'Leadership';
  const isAdmin = nameLower.includes('sarah') || userName === 'Sarah Jenkins' || role === 'Administrator';
  const isMarcus = nameLower.includes('marcus') || userName === 'Marcus Vance';
  const isDavid = nameLower.includes('david') || userName === 'David Chen' || role === 'Sales';

  if (isAdmin) {
    return {
      canAddExecutive: true,
      canEditExecutive: true,
      canDeleteExecutive: true,
      canManageOpportunities: true,
      canManageEvents: true,
      canSendInvitations: false,
      canSendEmail: false,
      canManageUsers: true,
      canManageSettings: true,
      canExportDatabase: true,
      canImportDatabase: true,
      canEditHealthScores: true,
      canViewDatabaseHub: true,
      canViewRawStoreInspector: true,
      canViewOpportunityScore: true,
      canViewDealsTab: true,
      canViewSalesIntelligence: true,
      canViewAfterSalesTab: true,
      canViewFullReferralNetwork: true,
      canViewPhoneAndLinkedIn: true,
      canViewIndividualTelemetry: true,
      canViewPersonaProfiling: true,
      canUseSolutionFit: true,
      canUseEventAlignment: true,
      requiresLeadershipDrilldownAudit: false,
      canViewDispatchedEmails: false,
      canTakeEventNotesAndSummaries: true,
      canTalkToCustomers: false
    };
  }

  if (isVictoria) {
    return {
      canAddExecutive: false,
      canEditExecutive: true,
      canDeleteExecutive: false,
      canManageOpportunities: false,
      canManageEvents: false,
      canSendInvitations: false,
      canSendEmail: false,
      canManageUsers: false,
      canManageSettings: false,
      canExportDatabase: true,
      canImportDatabase: false,
      canEditHealthScores: true,
      canViewDatabaseHub: false,
      canViewRawStoreInspector: false,
      canViewOpportunityScore: false,
      canViewDealsTab: false,
      canViewSalesIntelligence: true,
      canViewAfterSalesTab: true,
      canViewFullReferralNetwork: true,
      canViewPhoneAndLinkedIn: false,
      canViewIndividualTelemetry: false,
      canViewPersonaProfiling: true,
      canUseSolutionFit: true,
      canUseEventAlignment: true,
      requiresLeadershipDrilldownAudit: true,
      canViewDispatchedEmails: false,
      canTakeEventNotesAndSummaries: true,
      canTalkToCustomers: false
    };
  }

  if (isMarcus) {
    return {
      canAddExecutive: false,
      canEditExecutive: true,
      canDeleteExecutive: false,
      canManageOpportunities: false,
      canManageEvents: true,
      canSendInvitations: true,
      canSendEmail: false,
      canManageUsers: false,
      canManageSettings: false,
      canExportDatabase: false,
      canImportDatabase: false,
      canEditHealthScores: false,
      canViewDatabaseHub: false,
      canViewRawStoreInspector: false,
      canViewOpportunityScore: false,
      canViewDealsTab: false,
      canViewSalesIntelligence: false,
      canViewAfterSalesTab: false,
      canViewFullReferralNetwork: false,
      canViewPhoneAndLinkedIn: false,
      canViewIndividualTelemetry: false,
      canViewPersonaProfiling: true,
      canUseSolutionFit: false,
      canUseEventAlignment: true,
      requiresLeadershipDrilldownAudit: false,
      canViewDispatchedEmails: false,
      canTakeEventNotesAndSummaries: false,
      canTalkToCustomers: false
    };
  }

  if (isDavid) {
    return {
      canAddExecutive: false,
      canEditExecutive: true,
      canDeleteExecutive: false,
      canManageOpportunities: true,
      canManageEvents: false,
      canSendInvitations: true,
      canSendEmail: false,
      canManageUsers: false,
      canManageSettings: false,
      canExportDatabase: false,
      canImportDatabase: false,
      canEditHealthScores: true,
      canViewDatabaseHub: false,
      canViewRawStoreInspector: false,
      canViewOpportunityScore: true,
      canViewDealsTab: true,
      canViewSalesIntelligence: true,
      canViewAfterSalesTab: false,
      canViewFullReferralNetwork: false,
      canViewPhoneAndLinkedIn: true,
      canViewIndividualTelemetry: true,
      canViewPersonaProfiling: true,
      canUseSolutionFit: true,
      canUseEventAlignment: true,
      requiresLeadershipDrilldownAudit: false,
      canViewDispatchedEmails: false,
      canTakeEventNotesAndSummaries: false,
      canTalkToCustomers: true
    };
  }

  if (isElena) {
    return {
      canAddExecutive: true,
      canEditExecutive: true,
      canDeleteExecutive: false,
      canManageOpportunities: false,
      canManageEvents: true,
      canSendInvitations: false,
      canSendEmail: false,
      canManageUsers: false,
      canManageSettings: false,
      canExportDatabase: false,
      canImportDatabase: false,
      canEditHealthScores: false,
      canViewDatabaseHub: false,
      canViewRawStoreInspector: false,
      canViewOpportunityScore: false,
      canViewDealsTab: false,
      canViewSalesIntelligence: false,
      canViewAfterSalesTab: false,
      canViewFullReferralNetwork: false,
      canViewPhoneAndLinkedIn: false,
      canViewIndividualTelemetry: false,
      canViewPersonaProfiling: false,
      canUseSolutionFit: false,
      canUseEventAlignment: true,
      requiresLeadershipDrilldownAudit: false,
      canViewDispatchedEmails: false,
      canTakeEventNotesAndSummaries: true,
      canTalkToCustomers: false
    };
  }

  if (isCarlos) {
    return {
      canAddExecutive: true,
      canEditExecutive: true,
      canDeleteExecutive: false,
      canManageOpportunities: true,
      canManageEvents: false,
      canSendInvitations: false,
      canSendEmail: false,
      canManageUsers: false,
      canManageSettings: false,
      canExportDatabase: false,
      canImportDatabase: false,
      canEditHealthScores: true,
      canViewDatabaseHub: false,
      canViewRawStoreInspector: false,
      canViewOpportunityScore: false,
      canViewDealsTab: false,
      canViewSalesIntelligence: false,
      canViewAfterSalesTab: true,
      canViewFullReferralNetwork: false,
      canViewPhoneAndLinkedIn: true,
      canViewIndividualTelemetry: false,
      canViewPersonaProfiling: true,
      canUseSolutionFit: false,
      canUseEventAlignment: false,
      requiresLeadershipDrilldownAudit: false,
      canViewDispatchedEmails: true,
      canTakeEventNotesAndSummaries: true,
      canTalkToCustomers: false
    };
  }

  // Default fallback
  return {
    canAddExecutive: false,
    canEditExecutive: false,
    canDeleteExecutive: false,
    canManageOpportunities: false,
    canManageEvents: false,
    canSendInvitations: false,
    canSendEmail: false,
    canManageUsers: false,
    canManageSettings: false,
    canExportDatabase: false,
    canImportDatabase: false,
    canEditHealthScores: false,
    canViewDatabaseHub: false,
    canViewRawStoreInspector: false,
    canViewOpportunityScore: false,
    canViewDealsTab: false,
    canViewSalesIntelligence: false,
    canViewAfterSalesTab: false,
    canViewFullReferralNetwork: false,
    canViewPhoneAndLinkedIn: false,
    canViewIndividualTelemetry: false,
    canViewPersonaProfiling: false,
    canUseSolutionFit: false,
    canUseEventAlignment: false,
    requiresLeadershipDrilldownAudit: false,
    canViewDispatchedEmails: true,
    canTakeEventNotesAndSummaries: false,
    canTalkToCustomers: false
  };
};
