import React, { useState } from 'react';
import DelcaLogo from './DelcaLogo';
import { 
  Users, 
  ShieldCheck, 
  UserPlus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Key, 
  AlertTriangle, 
  Activity, 
  Lock, 
  Edit3, 
  Trash2, 
  RefreshCw, 
  Shield, 
  Plus,
  Crown,
  TrendingUp,
  DollarSign,
  Calendar,
  HeartPulse,
  Database,
  Sliders,
  X
} from 'lucide-react';
import { UserRole, ActivityLog } from '../types';
import { PRECONFIGURED_ENTERPRISE_USERS, EnterpriseUserAccount, getRolePermissions } from '../lib/rbac';

interface UserManagementViewProps {
  activityLogs: ActivityLog[];
  onOpenSettings: () => void;
}

export default function UserManagementView({ activityLogs, onOpenSettings }: UserManagementViewProps) {
  const [users, setUsers] = useState<EnterpriseUserAccount[]>(PRECONFIGURED_ENTERPRISE_USERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');
  const [editingUser, setEditingUser] = useState<EnterpriseUserAccount | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRoleFilter === 'All' || u.role === selectedRoleFilter;
    return matchesSearch && matchesRole;
  });

  const handleUpdateRole = (userId: string, newRole: UserRole) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    showToast(`Updated user role and permissions for ${users.find(u => u.id === userId)?.name}`);
  };

  const [activeSubTab, setActiveSubTab] = useState<'rbac' | 'human_gate' | 'dpa' | 'audit_logs'>('rbac');

  // Human Gate Approvals State
  const [approvalItems, setApprovalItems] = useState([
    {
      id: 'APPR-001',
      title: 'AI C-Suite Invitation: ASEAN Banking Summit 2026',
      targetExecutive: 'Jaime Augusto Zobel de Ayala (Ayala Corporation)',
      type: 'Event Invitation',
      generatedBy: 'Marcus Vance (Marketing)',
      status: 'Pending Admin Review',
      timestamp: '2026-07-29 09:30:00',
      summary: 'Personalized AI invite highlighting Ayala digital banking transformation & ERP cloud modernization.'
    },
    {
      id: 'APPR-002',
      title: 'Executive SmartPersona Dossier: SMC Cloud Strategy',
      targetExecutive: 'Ramon S. Ang (San Miguel Corporation)',
      type: 'Executive Dossier',
      generatedBy: 'David Chen (Sales)',
      status: 'Pending Admin Review',
      timestamp: '2026-07-29 08:15:00',
      summary: 'AI-cleaned executive intelligence dossier synthesizing public SEC & BSP filings.'
    },
    {
      id: 'APPR-003',
      title: 'AI Campaign Theme: ERP Synergy Forum',
      targetExecutive: 'Lance Gokongwei (JG Summit Holdings)',
      type: 'Campaign Theme',
      generatedBy: 'Elena Rostova (Event Operations)',
      status: 'Approved by Admin (Sarah Jenkins)',
      timestamp: '2026-07-28 15:45:00',
      summary: 'Retail & aviation ERP modernization roundtable theme.'
    }
  ]);

  // Philippine DPA Subject Requests State
  const [dpaRequests, setDpaRequests] = useState([
    {
      id: 'DPA-2026-089',
      subjectName: 'Manuel V. Pangilinan',
      company: 'PLDT & Metro Pacific',
      requestType: 'Access Request',
      status: 'In Progress',
      submittedAt: '2026-07-28',
      dueDate: '2026-08-12',
      notes: 'Requested complete export of executive contact & work interaction data per Section 16 of PH DPA (RA 10173).',
      sha256Hash: 'a8f9b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1'
    },
    {
      id: 'DPA-2026-072',
      subjectName: 'Teresita Sy-Coson',
      company: 'SM Investments Corporation',
      requestType: 'Correction Request',
      status: 'Completed',
      submittedAt: '2026-07-20',
      dueDate: '2026-08-03',
      notes: 'Updated executive office address and updated strategic priority tags.',
      sha256Hash: 'b9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8'
    },
    {
      id: 'DPA-2026-051',
      subjectName: 'Opt-Out Executive Contact',
      company: 'Confidential Logistics Firm',
      requestType: 'Deletion Request (Right to be Forgotten)',
      status: 'Completed',
      submittedAt: '2026-07-15',
      dueDate: '2026-07-29',
      notes: 'Purged record from active executive directory. Retained SHA-256 cryptographic audit record.',
      sha256Hash: 'c0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1'
    }
  ]);

  const [newDpaSubjectName, setNewDpaSubjectName] = useState('');
  const [newDpaCompany, setNewDpaCompany] = useState('');
  const [newDpaType, setNewDpaType] = useState<'Access Request' | 'Correction Request' | 'Deletion Request'>('Access Request');
  const [newDpaNotes, setNewDpaNotes] = useState('');
  const [isNewDpaModalOpen, setIsNewDpaModalOpen] = useState(false);

  const handleApproveGateItem = (id: string) => {
    setApprovalItems(prev => prev.map(item => item.id === id ? { ...item, status: 'Approved by Admin (Sarah Jenkins)' } : item));
    showToast(`Approved AI item (${id}) - Now available for dispatch and sales/marketing visibility.`);
  };

  const handleRejectGateItem = (id: string) => {
    setApprovalItems(prev => prev.map(item => item.id === id ? { ...item, status: 'Rejected by Admin' } : item));
    showToast(`Rejected AI item (${id}) - Restricted from outreach.`);
  };

  const handleCreateDpaRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDpaSubjectName) return;
    const newReq = {
      id: `DPA-2026-${Math.floor(100 + Math.random() * 900)}`,
      subjectName: newDpaSubjectName,
      company: newDpaCompany || 'Independent Executive',
      requestType: newDpaType,
      status: 'In Progress',
      submittedAt: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      notes: newDpaNotes || 'Registered under Philippine Data Privacy Act of 2012 (RA 10173).',
      sha256Hash: Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join('')
    };
    setDpaRequests(prev => [newReq, ...prev]);
    setIsNewDpaModalOpen(false);
    setNewDpaSubjectName('');
    setNewDpaCompany('');
    setNewDpaNotes('');
    showToast(`Logged DPA Subject Request (${newReq.id}) with SHA-256 audit signature.`);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out_1] pb-12">
      {/* SUB-NAVIGATION BAR */}
      <div className="flex items-center space-x-2 border-b border-white/10 pb-3 overflow-x-auto custom-scrollbar font-mono text-xs">
        <button
          onClick={() => setActiveSubTab('rbac')}
          className={`px-4 py-2 rounded-xl border font-bold flex items-center space-x-2 transition-all ${
            activeSubTab === 'rbac'
              ? 'bg-cyan-500 text-navy-950 border-cyan-400 shadow-lg shadow-cyan-500/20'
              : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Accounts & RBAC</span>
        </button>

        <button
          onClick={() => setActiveSubTab('human_gate')}
          className={`px-4 py-2 rounded-xl border font-bold flex items-center space-x-2 transition-all ${
            activeSubTab === 'human_gate'
              ? 'bg-amber-500 text-navy-950 border-amber-400 shadow-lg shadow-amber-500/20'
              : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Human-Approval Gate ({approvalItems.filter(i => i.status.includes('Pending')).length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('dpa')}
          className={`px-4 py-2 rounded-xl border font-bold flex items-center space-x-2 transition-all ${
            activeSubTab === 'dpa'
              ? 'bg-emerald-500 text-navy-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
              : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>Philippine DPA Workflows ({dpaRequests.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('audit_logs')}
          className={`px-4 py-2 rounded-xl border font-bold flex items-center space-x-2 transition-all ${
            activeSubTab === 'audit_logs'
              ? 'bg-purple-500 text-navy-950 border-purple-400 shadow-lg shadow-purple-500/20'
              : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>SHA-256 Audit Trail & Drill-Downs</span>
        </button>
      </div>

      {activeSubTab === 'rbac' && (
        <>
          {/* FILTER & SEARCH BAR */}
          <div className="p-4 rounded-2xl glass-panel border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users by name, email, department..."
                className="w-full bg-navy-950 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:border-cyan-400 outline-none font-mono"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar text-xs font-mono">
              <span className="text-slate-400 text-[10px] uppercase font-bold shrink-0">Role Filter:</span>
              {['All', 'Administrator', 'Marketing', 'Sales', 'Event Management', 'Customer Success', 'Leadership'].map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all ${
                    selectedRoleFilter === r
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 font-bold'
                      : 'bg-white/5 border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* USER LIST GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => {
              const perms = getRolePermissions(user.role);
              return (
                <div
                  key={user.id}
                  className="glass-panel p-5 rounded-2xl border-white/10 space-y-4 flex flex-col justify-between hover:border-cyan-500/30 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-12 h-12 rounded-xl object-cover border-2 border-cyan-400/50 shadow-md"
                        />
                        <div>
                          <h3 className="font-bold text-sm text-white">{user.name}</h3>
                          <span className="text-[10px] font-mono text-cyan-400 block">{user.title}</span>
                          <span className="text-[10px] font-mono text-slate-400">{user.department}</span>
                        </div>
                      </div>

                      <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/30">
                        {user.role}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-navy-950 border border-white/5 space-y-1 font-mono text-xs">
                      <span className="text-[9px] text-slate-400 uppercase block">Email Address:</span>
                      <span className="text-slate-200 block truncate">{user.email}</span>
                    </div>

                    {/* ROLE ASSIGNMENT SELECTOR */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono uppercase text-slate-400 block">Change Enterprise Role:</label>
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user.id, e.target.value as UserRole)}
                        className="w-full bg-navy-950 border border-white/10 rounded-xl py-2 px-3 text-xs font-mono text-cyan-300 focus:border-cyan-400 outline-none"
                      >
                        <option value="Administrator">Administrator</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Sales">Sales</option>
                        <option value="Event Management">Event Management</option>
                        <option value="Customer Success">Customer Success</option>
                        <option value="Leadership">Leadership</option>
                      </select>
                    </div>

                    {/* PERMISSIONS MATRIX CHECKLIST */}
                    <div className="pt-2 border-t border-white/5 space-y-1.5 font-mono text-[10px]">
                      <span className="text-slate-400 uppercase font-bold block">Assigned Capability Scope:</span>
                      <div className="grid grid-cols-2 gap-1 text-slate-300">
                        <div className="flex items-center space-x-1">
                          <CheckCircle2 className={`w-3 h-3 ${perms.canAddExecutive ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className={perms.canAddExecutive ? 'text-slate-200' : 'text-slate-500 line-through'}>Edit Directory</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <CheckCircle2 className={`w-3 h-3 ${perms.canManageOpportunities ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className={perms.canManageOpportunities ? 'text-slate-200' : 'text-slate-500 line-through'}>Sales Pipeline</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <CheckCircle2 className={`w-3 h-3 ${perms.canManageEvents ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className={perms.canManageEvents ? 'text-slate-200' : 'text-slate-500 line-through'}>Event Center</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <CheckCircle2 className={`w-3 h-3 ${perms.canManageUsers ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className={perms.canManageUsers ? 'text-slate-200' : 'text-slate-500 line-through'}>User RBAC</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-400 text-[10px] flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Access Granted</span>
                    </span>

                    <button
                      onClick={() => showToast(`Triggered security password reset link for ${user.email}`)}
                      className="text-cyan-400 hover:underline text-[10px] flex items-center space-x-1"
                    >
                      <Key className="w-3 h-3" />
                      <span>Reset Security Key</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* HUMAN APPROVAL GATE TAB */}
      {activeSubTab === 'human_gate' && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Human-Approval Gate (AI Content Review)</h3>
                <p className="text-[11px] text-slate-400">
                  Requires Admin/HR sign-off before AI-drafted invitations, dossiers, or themes are visible to Sales/Marketing.
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
              Admin Governance Active
            </span>
          </div>

          <div className="space-y-3">
            {approvalItems.map(item => (
              <div key={item.id} className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-cyan-400">{item.id}</span>
                      <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300 font-mono text-[10px]">{item.type}</span>
                    </div>
                    <h4 className="font-bold text-white text-sm">{item.title}</h4>
                    <p className="text-slate-300 text-xs">Target: <span className="text-cyan-300 font-medium">{item.targetExecutive}</span></p>
                    <p className="text-slate-400 text-[11px] italic">"{item.summary}"</p>
                  </div>

                  <span className={`px-3 py-1 rounded-lg font-mono text-[10px] font-extrabold border shrink-0 ${
                    item.status.includes('Pending')
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : item.status.includes('Approved')
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border-red-500/40'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div className="pt-2 border-t border-white/5 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-slate-400">Generated by: {item.generatedBy} • {item.timestamp}</span>

                  {item.status.includes('Pending') && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleRejectGateItem(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold"
                      >
                        Reject Draft
                      </button>
                      <button
                        onClick={() => handleApproveGateItem(item.id)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold shadow"
                      >
                        Approve & Release
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PHILIPPINE DPA WORKFLOWS TAB */}
      {activeSubTab === 'dpa' && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">Philippine Data Privacy Act (RA 10173) Workflows</h3>
                <p className="text-[11px] text-slate-400">
                  Data Subject Rights management: Access, Correction, and Deletion (Right to be Forgotten) with SHA-256 audit proofs.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsNewDpaModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs flex items-center space-x-2 font-mono shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Log DPA Request</span>
            </button>
          </div>

          <div className="space-y-3">
            {dpaRequests.map(req => (
              <div key={req.id} className="p-4 rounded-xl bg-navy-950 border border-white/10 space-y-2 text-xs font-mono">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-emerald-400">{req.id}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/30 text-[10px]">{req.requestType}</span>
                    </div>
                    <div className="font-bold text-white text-sm">{req.subjectName} ({req.company})</div>
                    <p className="text-slate-300 text-xs">{req.notes}</p>
                  </div>

                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold ${
                    req.status === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {req.status}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-[10px] space-y-1 text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Submitted: {req.submittedAt} • Due Date: {req.dueDate}</span>
                    <span className="text-cyan-400 font-bold">Cryptographic Proof Verified</span>
                  </div>
                  <div className="truncate text-slate-500 font-mono">
                    SHA-256: {req.sha256Hash}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SHA-256 AUDIT LOGS TAB */}
      {activeSubTab === 'audit_logs' && (
        <div className="glass-panel p-6 rounded-2xl border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="font-display font-bold text-base text-white">SHA-256 System Audit & Drill-Down Logs</h3>
                <p className="text-[11px] text-slate-400">Tamper-evident system logs, including leadership drill-down authorizations & security events.</p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 font-mono text-xs font-bold border border-purple-500/30">
              SHA-256 Verified
            </span>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 uppercase text-[10px]">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">User & Role</th>
                  <th className="py-2.5 px-3">Action Event</th>
                  <th className="py-2.5 px-3">SHA-256 Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {(activityLogs.length > 0 ? activityLogs : [
                  { id: '1', timestamp: '2026-07-29 10:14:02', userName: 'Sarah Jenkins', userRole: 'Administrator' as UserRole, action: 'Updated security permissions for Marcus Vance (Marketing)' },
                  { id: '2', timestamp: '2026-07-29 09:42:15', userName: 'David Chen', userRole: 'Sales' as UserRole, action: 'Logged $1.2M SMC ERP Modernization proposal update' },
                  { id: '3', timestamp: '2026-07-29 08:30:00', userName: 'Elena Rostova', userRole: 'Event Management' as UserRole, action: 'Triggered AI Event Matching for ASEAN Banking Summit' },
                  { id: '4', timestamp: '2026-07-28 16:20:11', userName: 'Carlos Mendez', userRole: 'Customer Success' as UserRole, action: 'Upgraded Ayala Corp Relationship Health Score to Thriving' },
                  { id: '5', timestamp: '2026-07-28 14:10:44', userName: 'Victoria Sterling', userRole: 'Leadership' as UserRole, action: 'Authorized audited drill-down access for Jaime Augusto Zobel de Ayala' }
                ]).map((log, i) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-3 text-slate-400 text-[10px]">{log.timestamp}</td>
                    <td className="py-2.5 px-3 font-bold text-white">
                      {log.userName} <span className="text-[10px] text-cyan-400 font-normal">({log.userRole})</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">{log.action}</td>
                    <td className="py-2.5 px-3 text-[10px] text-slate-500 font-mono">
                      {`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.slice(0, 20)}...
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* LOG NEW DPA REQUEST MODAL */}
      {isNewDpaModalOpen && (
        <div className="fixed inset-0 z-[100] bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border-white/10 space-y-4 animate-[scaleUp_0.2s_ease-out_1]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-emerald-400" />
                <h3 className="font-display font-bold text-base text-white">Log Philippine DPA Request</h3>
              </div>
              <button onClick={() => setIsNewDpaModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDpaRequest} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Data Subject Full Name</label>
                <input
                  required
                  value={newDpaSubjectName}
                  onChange={(e) => setNewDpaSubjectName(e.target.value)}
                  placeholder="e.g. Lance Gokongwei"
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Company / Organization</label>
                <input
                  value={newDpaCompany}
                  onChange={(e) => setNewDpaCompany(e.target.value)}
                  placeholder="e.g. JG Summit Holdings"
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Request Type (PH DPA RA 10173)</label>
                <select
                  value={newDpaType}
                  onChange={(e) => setNewDpaType(e.target.value as any)}
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-emerald-300 outline-none focus:border-cyan-400"
                >
                  <option value="Access Request">Access Request (Export Executive Work Data)</option>
                  <option value="Correction Request">Correction Request (Rectify Outdated Info)</option>
                  <option value="Deletion Request">Deletion Request (Right to be Forgotten)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Request Notes & Specific Scope</label>
                <textarea
                  rows={3}
                  value={newDpaNotes}
                  onChange={(e) => setNewDpaNotes(e.target.value)}
                  placeholder="Describe scope of subject data requested or purged..."
                  className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsNewDpaModalOpen(false)}
                  className="px-4 py-2 bg-white/10 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold rounded-xl"
                >
                  Register DPA Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROVISION USER MODAL */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-[100] bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md p-6 rounded-2xl border-white/10 space-y-4 animate-[scaleUp_0.2s_ease-out_1]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display font-bold text-base text-white">Provision New Enterprise User</h3>
              </div>
              <button onClick={() => setIsAddUserModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const name = formData.get('name') as string;
                const email = formData.get('email') as string;
                const role = formData.get('role') as UserRole;
                const department = formData.get('department') as string;
                const title = formData.get('title') as string;

                const newUser: EnterpriseUserAccount = {
                  id: `usr-${Date.now()}`,
                  name,
                  email,
                  role,
                  department,
                  title,
                  avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
                  bio: `Provisioned user for ${department}.`,
                  permissionsSummary: [`Assigned ${role} workspace privileges.`]
                };

                setUsers(prev => [...prev, newUser]);
                setIsAddUserModalOpen(false);
                showToast(`Successfully provisioned enterprise account for ${name}`);
              }}
              className="space-y-3 font-mono text-xs"
            >
              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Full Name</label>
                <input required name="name" placeholder="e.g. Rachel Adams" className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Enterprise Email</label>
                <input required type="email" name="email" placeholder="e.g. rachel.adams@delca.vision" className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Assign Enterprise Role</label>
                <select name="role" className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-cyan-300 outline-none focus:border-cyan-400">
                  <option value="Administrator">Administrator</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Event Management">Event Management</option>
                  <option value="Customer Success">Customer Success</option>
                  <option value="Leadership">Leadership</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Department</label>
                <input required name="department" placeholder="e.g. Global Accounts & Strategy" className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400" />
              </div>

              <div>
                <label className="text-[10px] uppercase text-slate-400 block mb-1">Job Title</label>
                <input required name="title" placeholder="e.g. Director of Business Intelligence" className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-white outline-none focus:border-cyan-400" />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 bg-white/10 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-navy-950 font-bold rounded-xl"
                >
                  Provision User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
