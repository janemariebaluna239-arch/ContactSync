import React, { useState } from 'react';
import { 
  Calendar, 
  Users, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Mic, 
  Tv, 
  Utensils, 
  Sparkles, 
  ShieldCheck, 
  RefreshCw, 
  Award, 
  UserCheck, 
  Building2, 
  FileText, 
  Layers, 
  ChevronRight, 
  Search, 
  Filter, 
  HelpCircle,
  MessageSquare,
  BarChart3,
  Check
} from 'lucide-react';
import { AppStateStore, UserSession, Executive } from '../types';

interface ElenaEventOperationsViewProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
}

export default function ElenaEventOperationsView({ state, session, onNavigateToTab }: ElenaEventOperationsViewProps) {
  // Sidebar Directory Active Tab (Strictly 4 Primary Event Operations Directories)
  const [activeDirectory, setActiveDirectory] = useState<
    'event_dashboard' | 'attendee_directory' | 'event_agenda' | 'onsite_logistics'
  >('event_dashboard');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVenueFilter, setSelectedVenueFilter] = useState('All');

  // Cross-Industry Peer Matching Pairs
  const crossIndustryPairs = [
    {
      id: 'pair-1',
      exec1: { name: 'Nestor V. Tan', company: 'BDO Unibank', industry: 'Banking & Financial Services', role: 'President & CEO' },
      exec2: { name: 'Teresita Sy-Coson', company: 'SM Investments Corp', industry: 'Retail & Commercial Real Estate', role: 'Co-Chairperson' },
      matchedTopic: 'Enterprise Digital Transformation & Hybrid Cloud Security',
      matchScore: 98,
      status: 'Paired for VIP Executive Lunch'
    },
    {
      id: 'pair-2',
      exec1: { name: 'Jaime Augusto Zobel de Ayala', company: 'Ayala Corporation', industry: 'Conglomerate & Real Estate', role: 'Chairman' },
      exec2: { name: 'Manny V. Pangilinan', company: 'PLDT / Metro Pacific', industry: 'Telecommunications & Utilities', role: 'Managing Director & CEO' },
      matchedTopic: 'AI-Driven Infrastructure & Grid Resilience',
      matchScore: 95,
      status: 'Paired for Keynote Roundtable'
    },
    {
      id: 'pair-3',
      exec1: { name: 'Lance Gokongwei', company: 'JG Summit Holdings', industry: 'Aviation & Manufacturing', role: 'President & CEO' },
      exec2: { name: 'Monique Pronove', company: 'Pronove Tai Intl', industry: 'Commercial Real Estate', role: 'CEO' },
      matchedTopic: 'Supply Chain Automation & Sustainable Facilities',
      matchScore: 91,
      status: 'Paired for Breakout Session'
    }
  ];

  // Logistics Inventory Checklists
  const [logisticsInventory, setLogisticsInventory] = useState([
    { id: 'log-1', item: '4K Ultra-HD Laser Projector Sets', qty: 6, status: 'Tested & Calibrated', location: 'Grand Ballroom A' },
    { id: 'log-2', item: 'Shure Wireless Handheld Mics', qty: 12, status: 'Ready (Battery 100%)', location: 'Breakout Rooms 1-4' },
    { id: 'log-3', item: 'Executive Halal/Western Catering Stations', qty: 4, status: 'Menu Confirmed', location: 'VIP Foyer' },
    { id: 'log-4', item: 'Ergonomic Leather C-Suite Seating', qty: 150, status: 'Arranged & Tagged', location: 'Grand Ballroom A' },
    { id: 'log-5', item: 'Simultaneous Interpreter Booths', qty: 2, status: 'Audio Sync Verified', location: 'Main Hall' }
  ]);

  // Verified Speakers
  const verifiedSpeakers = [
    { name: 'Dr. Arthur Pendelton', topic: 'AI Infrastructure in Banking', verificationStatus: 'Credentials & Slides Verified', statusColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { name: 'Maria Santos, CISSP', topic: 'ASEAN Cloud Regulatory Compliance', verificationStatus: 'Credentials & Slides Verified', statusColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { name: 'Capt. Ramon Ang Jr.', topic: 'Industrial IoT & Automation', verificationStatus: 'Credentials & Slides Verified', statusColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' }
  ];

  const filteredExecutives = state.executives.filter(exec => {
    const matchesSearch = exec.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          exec.company.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-12 animate-[fadeIn_0.3s_ease-out_1]">
      
      {/* ELENA ROSTOVA HEADER BANNER */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 border-2 border-purple-500/40 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase tracking-widest">
            <Calendar className="w-4 h-4 text-purple-400 animate-pulse" />
            <span>DELCA VisionTech | Event Operations Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight flex items-center gap-2">
            📂 ELENA ROSTOVA — EVENT OPERATIONS DASHBOARD
          </h1>
          <p className="text-slate-300 text-xs font-mono">
            Attendee Alignment • Event Agenda Operations • On-Site Logistics & Inventory
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-navy-900/90 border border-purple-500/30 px-4 py-2.5 rounded-xl shrink-0">
          <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 font-bold text-sm">
            ER
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>👤 Elena Rostova</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">Event Operations</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Director of Event Operations</div>
          </div>
        </div>
      </div>

      {/* EVENT OPS SNAPSHOT BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-900/90 border border-purple-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Total Marketing Invitations Sent</div>
          <div className="text-2xl font-bold font-display text-purple-300 mt-1">185 Executives</div>
          <div className="text-[10px] text-purple-400 font-mono mt-0.5 font-bold">🟢 94% Confirmed RSVP Rate</div>
        </div>

        <div className="bg-navy-900/90 border border-emerald-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Event Satisfaction (CSAT)</div>
          <div className="text-2xl font-bold font-display text-emerald-300 mt-1">96.4%</div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5 font-bold">🟢 High Delegate Satisfaction</div>
        </div>

        <div className="bg-navy-900/90 border border-cyan-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Confirmed Guest Count</div>
          <div className="text-2xl font-bold font-display text-cyan-300 mt-1">142 Guests</div>
          <div className="text-[10px] text-cyan-400 font-mono mt-0.5 font-bold">Shangri-La Manila Grand Hall</div>
        </div>

        <div className="bg-navy-900/90 border border-blue-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Speaker Verification Status</div>
          <div className="text-2xl font-bold font-display text-blue-300 mt-1">100% Verified</div>
          <div className="text-[10px] text-blue-400 font-mono mt-0.5 font-bold">🟢 All Credentials & Slides Verified</div>
        </div>
      </div>

      {/* MAIN LAYOUT WITH SIDEBAR DIRECTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ELENA SIDEBAR NAVIGATION (STRICTLY 4 EVENT OPS DIRECTORIES) */}
        <div className="lg:col-span-3 space-y-2 bg-navy-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl h-fit">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold pb-2 border-b border-white/10">
            📂 EVENT DIRECTORY NAVIGATION
          </div>

          <div className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveDirectory('event_dashboard')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'event_dashboard'
                  ? 'bg-purple-500 text-navy-950 shadow-md shadow-purple-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🎟️</span>
              <span className="truncate">1. Event Dashboard</span>
            </button>

            <button
              onClick={() => setActiveDirectory('attendee_directory')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'attendee_directory'
                  ? 'bg-purple-500 text-navy-950 shadow-md shadow-purple-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>👥</span>
              <span className="truncate">2. Attendee Directory & Fit</span>
            </button>

            <button
              onClick={() => setActiveDirectory('event_agenda')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'event_agenda'
                  ? 'bg-purple-500 text-navy-950 shadow-md shadow-purple-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>📅</span>
              <span className="truncate">3. Operations & Agenda</span>
            </button>

            <button
              onClick={() => setActiveDirectory('onsite_logistics')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'onsite_logistics'
                  ? 'bg-purple-500 text-navy-950 shadow-md shadow-purple-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>📋</span>
              <span className="truncate">4. On-Site Logistics</span>
            </button>
          </div>
        </div>

        {/* MAIN DISPLAY CONTENT PANEL */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* DIRECTORY 1: EVENT DASHBOARD */}
          {activeDirectory === 'event_dashboard' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* EVENT INVITATIONS & FEEDBACK SUMMARY */}
              <div className="bg-navy-900/90 border border-purple-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                    <BarChart3 className="w-4 h-4 text-purple-400" />
                    <span>Marketing Dispatched Invitations & Satisfaction Analytics</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                    Clean Privacy View (No Digital Tracking Telemetry)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-navy-950 border border-purple-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-purple-300 font-mono">RSVP Status Breakdown</div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• <strong>Contacted:</strong> 185 Clients</div>
                      <div>• <strong>Ongoing RSVP:</strong> 24 Pending</div>
                      <div>• <strong>Scheduled / Confirmed:</strong> <span className="text-emerald-400 font-bold">142 Confirmed</span></div>
                    </div>
                  </div>

                  <div className="bg-navy-950 border border-emerald-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-emerald-300 font-mono">Delegate Satisfaction CSAT</div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• <strong>Overall CSAT Score:</strong> <span className="text-emerald-400 font-bold">96.4%</span></div>
                      <div>• <strong>Venue & Catering Score:</strong> 98.0%</div>
                      <div>• <strong>Topic Relevance:</strong> 95.2%</div>
                    </div>
                  </div>

                  <div className="bg-navy-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-cyan-300 font-mono">Delegate Feedback Summary</div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• "Excellent keynote lineup & C-suite networking."</div>
                      <div>• "Logistics, seating, and AV execution were flawless."</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* INVITATION RECIPIENT ROSTER TABLE */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">Dispatched Marketing Event Invitations</h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search company or delegate..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full bg-navy-950 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase bg-navy-950">
                        <th className="py-2.5 px-3">Delegate Name</th>
                        <th className="py-2.5 px-3">Company</th>
                        <th className="py-2.5 px-3">RSVP Status</th>
                        <th className="py-2.5 px-3">Event Topic Preference</th>
                        <th className="py-2.5 px-3">Data Freshness</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredExecutives.slice(0, 6).map((exec, idx) => (
                        <tr key={exec.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 px-3">
                            <div className="font-bold text-white">{exec.fullName}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{exec.position || 'Executive'}</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-300">{exec.company}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1 w-fit">
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Confirmed RSVP</span>
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-xs text-purple-300">
                            {exec.preferredEventCategories[0] || 'C-Suite Tech Leadership'}
                          </td>
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-400">
                            Refreshed 3 days ago
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 2: ATTENDEE DIRECTORY & FIT */}
          {activeDirectory === 'attendee_directory' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* CROSS-INDUSTRY PEER MATCHING ENGINE */}
              <div className="bg-navy-900/90 border border-purple-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span>Cross-Industry Peer Matching Engine</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                    C-Suite Problem Pairing
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  Pairs C-suite executives facing identical enterprise challenges across different industries (e.g. BDO Bank COO paired with SM Group Retail COO) for strategic networking.
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {crossIndustryPairs.map((pair) => (
                    <div key={pair.id} className="bg-navy-950 border border-purple-500/30 p-4 rounded-xl space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                        <div className="text-xs font-bold text-white font-display flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-purple-400" />
                          <span>{pair.matchedTopic}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold w-fit">
                          {pair.matchScore}% Synergy Match
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono pt-1">
                        <div className="bg-navy-900 p-2.5 rounded-lg border border-white/5">
                          <div className="text-[10px] text-purple-300 font-bold">Executive A ({pair.exec1.industry})</div>
                          <div className="font-bold text-white mt-0.5">{pair.exec1.name}</div>
                          <div className="text-[10px] text-slate-400">{pair.exec1.role} • {pair.exec1.company}</div>
                        </div>

                        <div className="bg-navy-900 p-2.5 rounded-lg border border-white/5">
                          <div className="text-[10px] text-cyan-300 font-bold">Executive B ({pair.exec2.industry})</div>
                          <div className="font-bold text-white mt-0.5">{pair.exec2.name}</div>
                          <div className="text-[10px] text-slate-400">{pair.exec2.role} • {pair.exec2.company}</div>
                        </div>
                      </div>

                      <div className="text-[10px] font-mono text-slate-400 pt-1 flex items-center justify-between">
                        <span>Seating Allocation: <strong className="text-white">{pair.status}</strong></span>
                        <span className="text-emerald-400">Interests Refreshed 3 days ago</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ATTENDEE PREFERENCES ROSTER */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">Attendee Preferences & Scheduled Seminars</h3>
                  <span className="text-xs font-mono text-slate-400">Sanitized Event Preferences Only</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredExecutives.slice(0, 4).map((exec, idx) => (
                    <div key={exec.id} className="bg-navy-950 border border-white/10 p-4 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-white text-sm">{exec.fullName}</div>
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                          Fit Score: {92 + (idx % 7)}%
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-300">{exec.company} • {exec.position || 'Executive'}</div>

                      <div className="text-xs font-mono text-slate-300 bg-navy-900 p-2.5 rounded-lg border border-white/5 space-y-1">
                        <div>• <strong>Scheduled Date:</strong> August 18, 2026 (09:00 AM)</div>
                        <div>• <strong>Expected Capacity:</strong> {15 + (idx * 5)} Delegates</div>
                        <div>• <strong>Catering Requirement:</strong> Executive Halal/Western</div>
                        <div className="text-[10px] text-emerald-400 font-bold pt-1">
                          🏷️ Interests Refreshed: 3 days ago
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 3: EVENT OPERATIONS & AGENDA */}
          {activeDirectory === 'event_agenda' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* DATA VERIFICATION INDICATORS (SPEAKER VALIDATION) */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold uppercase">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Data Verification & Speaker Credentials Clearance</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Anti-Fraud Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {verifiedSpeakers.map((spk, idx) => (
                    <div key={idx} className="bg-navy-950 border border-emerald-500/30 p-3.5 rounded-xl space-y-1.5">
                      <div className="font-bold text-white text-xs font-display">{spk.name}</div>
                      <div className="text-[10px] text-slate-300 font-mono">{spk.topic}</div>
                      <div className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${spk.statusColor} w-fit`}>
                        ✓ {spk.verificationStatus}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* EVENT AGENDA & VENUE SCHEDULE */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>Grand C-Suite Summit Agenda (Shangri-La Manila)</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                    August 18, 2026
                  </span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="bg-navy-950 p-3.5 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-purple-400 font-bold">08:30 AM - 09:30 AM</span>
                      <h4 className="font-bold text-white font-display text-sm mt-0.5">VIP Registration & Breakfast Networking</h4>
                      <p className="text-[10px] text-slate-400">Venue: Grand Ballroom Foyer • Catering: Premium Espresso & Pastries</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 w-fit">
                      AV Ready
                    </span>
                  </div>

                  <div className="bg-navy-950 p-3.5 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-purple-400 font-bold">09:30 AM - 11:00 AM</span>
                      <h4 className="font-bold text-white font-display text-sm mt-0.5">Keynote: ASEAN Cloud Regulatory Compliance & AI Infrastructure</h4>
                      <p className="text-[10px] text-slate-400">Speaker: Maria Santos, CISSP • Venue: Main Stage • Verified Presentation Slides</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 w-fit">
                      4K Laser Projector
                    </span>
                  </div>

                  <div className="bg-navy-950 p-3.5 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-purple-400 font-bold">12:00 PM - 01:30 PM</span>
                      <h4 className="font-bold text-white font-display text-sm mt-0.5">Executive Peer Lunch & Cross-Industry Roundtable</h4>
                      <p className="text-[10px] text-slate-400">Venue: Executive Dining Room • Halal/Western Menu • 142 Confirmed Seats</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 w-fit">
                      Catering Confirmed
                    </span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 4: ON-SITE LOGISTICS */}
          {activeDirectory === 'onsite_logistics' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* ON-SITE LOGISTICS & EQUIPMENT INVENTORY */}
              <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase">
                    <Utensils className="w-4 h-4 text-cyan-400" />
                    <span>On-Site Operational Requirements & Technical Inventory</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                    Live Operational Inventory
                  </span>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] font-mono text-slate-400 uppercase bg-navy-950">
                        <th className="py-2.5 px-3">Equipment / Operational Item</th>
                        <th className="py-2.5 px-3">Quantity</th>
                        <th className="py-2.5 px-3">Assigned Hall / Location</th>
                        <th className="py-2.5 px-3">Operational Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono">
                      {logisticsInventory.map(item => (
                        <tr key={item.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 px-3 font-bold text-white">{item.item}</td>
                          <td className="py-3 px-3 text-cyan-300 font-bold">{item.qty} units</td>
                          <td className="py-3 px-3 text-slate-300">{item.location}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1 w-fit">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>{item.status}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
