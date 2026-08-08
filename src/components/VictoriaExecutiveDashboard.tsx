import React, { useState } from 'react';
import { 
  Shield, 
  TrendingUp, 
  Building2, 
  Briefcase, 
  BarChart2, 
  AlertTriangle, 
  Fingerprint, 
  Upload, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Lock, 
  Eye, 
  EyeOff, 
  Activity, 
  PieChart as PieChartIcon, 
  Check, 
  Sparkles, 
  ArrowRight, 
  ChevronRight, 
  Layers, 
  Award, 
  Database,
  DollarSign
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { AppStateStore, UserSession } from '../types';

interface VictoriaExecutiveDashboardProps {
  state: AppStateStore;
  session?: UserSession | null;
  onNavigateToTab?: (tabId: string) => void;
}

export default function VictoriaExecutiveDashboard({ state, session, onNavigateToTab }: VictoriaExecutiveDashboardProps) {
  // Sidebar Directory Active Tab (Strictly 4 Primary CEO Directories)
  const [activeDirectory, setActiveDirectory] = useState<
    'strategic_command' | 'company_hub' | 'growth_radar' | 'governance_compliance'
  >('strategic_command');

  // Biometrics Scan Modal State
  const [isBiometricsModalOpen, setIsBiometricsModalOpen] = useState(false);
  const [biometricsScanning, setBiometricsScanning] = useState(false);
  const [biometricsGranted, setBiometricsGranted] = useState(false);
  const [biometricAuditLogs, setBiometricAuditLogs] = useState<string[]>([
    '2026-08-06 14:10:44 PST - Victoria Sterling authorized biometric drill-down scan for Ayala Corp record.',
    '2026-08-01 09:30:12 PST - Victoria Sterling authorized biometric drill-down scan for BDO Unibank executive roster.'
  ]);

  // Net Profitability Engine Calculation State
  const [reportFileUploaded, setReportFileUploaded] = useState(false);
  const [calculatingProfit, setCalculatingProfit] = useState(false);
  const [profitResult, setProfitResult] = useState<{
    grossRevenue: number;
    salesCosts: number;
    eventCosts: number;
    netProfit: number;
    marginPercent: number;
  }>({
    grossRevenue: 75500000,
    salesCosts: 6100000,
    eventCosts: 8200000,
    netProfit: 61200000,
    marginPercent: 81.06
  });

  // Recharts Data for Lost Opportunity vs Today's Profit Trend
  const lossVsProfitData = [
    { month: 'Mar 2026', profit: 42.0, loss: 12.5 },
    { month: 'Apr 2026', profit: 48.5, loss: 9.0 },
    { month: 'May 2026', profit: 53.2, loss: 7.8 },
    { month: 'Jun 2026', profit: 58.0, loss: 5.4 },
    { month: 'Jul 2026', profit: 60.5, loss: 4.8 },
    { month: 'Aug 2026 (Current)', profit: 61.2, loss: 4.2 }
  ];

  // Simulated Biometric Scan Action
  const handleStartBiometricScan = () => {
    setBiometricsScanning(true);
    setTimeout(() => {
      setBiometricsScanning(false);
      setBiometricsGranted(true);
      const newLog = `${new Date().toISOString().replace('T', ' ').slice(0, 19)} PST - Victoria Sterling biometric scan verified. Private PII override unlocked for current session.`;
      setBiometricAuditLogs(prev => [newLog, ...prev]);
    }, 2000);
  };

  // Profit Calculation Action
  const handleCalculateProfitability = () => {
    setCalculatingProfit(true);
    setTimeout(() => {
      setCalculatingProfit(false);
      setReportFileUploaded(true);
    }, 1500);
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-12 animate-[fadeIn_0.3s_ease-out_1]">
      
      {/* CEO HEADER BANNER */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-navy-950 border-2 border-emerald-500/40 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-widest">
            <Briefcase className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>DELCA VisionTech | Executive Leadership Portal</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight flex items-center gap-2">
            📂 VICTORIA STERLING — EXECUTIVE DASHBOARD
          </h1>
          <p className="text-slate-300 text-xs font-mono">
            Macro Strategic Intelligence • Revenue & Risk Radar • Governance Oversight
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-navy-900/90 border border-emerald-500/30 px-4 py-2.5 rounded-xl shrink-0">
          <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 font-bold text-sm">
            VS
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center space-x-1.5">
              <span>👤 Victoria Sterling</span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">CEO</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Managing Director & CEO</div>
          </div>
        </div>
      </div>

      {/* CEO TOP KPI SNAPSHOT BAR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-900/90 border border-emerald-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Total Active Pipeline</div>
          <div className="text-2xl font-bold font-display text-emerald-300 mt-1">₱75.5M</div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5 font-bold">🟢 High Win Rate (68%)</div>
        </div>

        <div className="bg-navy-900/90 border border-cyan-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Net Profitability</div>
          <div className="text-2xl font-bold font-display text-cyan-300 mt-1">₱61.2M</div>
          <div className="text-[10px] text-cyan-400 font-mono mt-0.5 font-bold">81.0% Profit Margin</div>
        </div>

        <div className="bg-navy-900/90 border border-purple-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">Avg Sales Velocity</div>
          <div className="text-2xl font-bold font-display text-purple-300 mt-1">52 Days</div>
          <div className="text-[10px] text-purple-400 font-mono mt-0.5 font-bold">🟢 +12% Faster vs Q1</div>
        </div>

        <div className="bg-navy-900/90 border border-blue-500/40 rounded-2xl p-4 shadow-xl">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold tracking-wider">DPA Governance Health</div>
          <div className="text-2xl font-bold font-display text-blue-300 mt-1">100%</div>
          <div className="text-[10px] text-blue-400 font-mono mt-0.5 font-bold">🟢 Zero DPA Violations</div>
        </div>
      </div>

      {/* MAIN CONTAINER WITH SIDEBAR DIRECTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* CEO SIDEBAR NAVIGATION (STRICTLY 4 CEO DIRECTORIES) */}
        <div className="lg:col-span-3 space-y-2 bg-navy-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl h-fit">
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-extrabold pb-2 border-b border-white/10">
            📂 CEO DIRECTORY NAVIGATION
          </div>

          <div className="space-y-1.5 pt-1">
            <button
              onClick={() => setActiveDirectory('strategic_command')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'strategic_command'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>📊</span>
              <span className="truncate">1. Strategic Command</span>
            </button>

            <button
              onClick={() => setActiveDirectory('company_hub')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'company_hub'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🏢</span>
              <span className="truncate">2. Company Hub</span>
            </button>

            <button
              onClick={() => setActiveDirectory('growth_radar')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'growth_radar'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>📈</span>
              <span className="truncate">3. Growth & Revenue Radar</span>
            </button>

            <button
              onClick={() => setActiveDirectory('governance_compliance')}
              className={`w-full text-left px-3.5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center space-x-2.5 cursor-pointer ${
                activeDirectory === 'governance_compliance'
                  ? 'bg-emerald-500 text-navy-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span>🛡️</span>
              <span className="truncate">4. Governance & Compliance</span>
            </button>
          </div>
        </div>

        {/* MAIN DISPLAY CONTENT PANEL */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* DIRECTORY 1: STRATEGIC COMMAND */}
          {activeDirectory === 'strategic_command' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* EXACT REQUESTED SECTOR COMPARISON DISPLAY FORMAT */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white flex items-center space-x-2">
                    <BarChart2 className="w-4 h-4 text-emerald-400" />
                    <span>📊 STRATEGIC COMMAND: SECTOR COMPARISON</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Sector Profitability Ranking
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Banking Sector */}
                  <div className="bg-navy-950 border border-emerald-500/40 p-4 rounded-xl space-y-2">
                    <div className="font-bold text-white text-sm font-display flex items-center space-x-1.5">
                      <span>🏦</span>
                      <span>BANKING SECTOR</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-mono ml-auto">#1 PROFIT</span>
                    </div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• <strong>Active Pipeline:</strong> <span className="text-emerald-400 font-bold">₱45.0M</span></div>
                      <div>• <strong>Campaign Conv.:</strong> <span className="text-emerald-400 font-bold">68% 🟢 High</span></div>
                      <div>• <strong>Win Velocity:</strong> <span className="text-slate-200">45 Days</span></div>
                    </div>
                  </div>

                  {/* Manufacturing Sector */}
                  <div className="bg-navy-950 border border-amber-500/30 p-4 rounded-xl space-y-2">
                    <div className="font-bold text-white text-sm font-display flex items-center space-x-1.5">
                      <span>🏭</span>
                      <span>MANUFACTURING SECTOR</span>
                    </div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• <strong>Active Pipeline:</strong> <span className="text-amber-300 font-bold">₱18.5M</span></div>
                      <div>• <strong>Campaign Conv.:</strong> <span className="text-amber-400 font-bold">32% 🟧 Moderate</span></div>
                      <div>• <strong>Win Velocity:</strong> <span className="text-slate-200">90 Days</span></div>
                    </div>
                  </div>

                  {/* Retail Sector */}
                  <div className="bg-navy-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                    <div className="font-bold text-white text-sm font-display flex items-center space-x-1.5">
                      <span>🏪</span>
                      <span>RETAIL & REAL ESTATE</span>
                    </div>
                    <div className="text-xs font-mono text-slate-300 space-y-1 pt-1">
                      <div>• <strong>Active Pipeline:</strong> <span className="text-cyan-300 font-bold">₱12.0M</span></div>
                      <div>• <strong>Campaign Conv.:</strong> <span className="text-cyan-400 font-bold">54% 🟢 Moderate</span></div>
                      <div>• <strong>Win Velocity:</strong> <span className="text-slate-200">60 Days</span></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* NET CONTRIBUTION & PROFITABILITY ENGINE */}
              <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-cyan-400 font-mono text-xs font-bold uppercase">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span>Net Contribution & Profitability Engine</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                    Automated Profit Calculation
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  CEO / Management report processor: Upload or run calculation on sales and event planner reports to compute full net profit and profit margins across all enterprise operations.
                </p>

                <div className="bg-navy-950 border border-white/10 p-4 rounded-xl space-y-3">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-300">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white font-display">Sales & Event Planner Combined Statement</div>
                        <div className="text-[10px] text-slate-400 font-mono">Q3_Combined_Financial_Report_2026.xlsx</div>
                      </div>
                    </div>

                    <button
                      onClick={handleCalculateProfitability}
                      disabled={calculatingProfit}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-mono text-xs font-bold rounded-xl shadow-lg transition-all flex items-center space-x-2 cursor-pointer shrink-0"
                    >
                      {calculatingProfit ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-navy-950 border-t-transparent rounded-full animate-spin" />
                          <span>Calculating Profit...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Process Report & Compute Net Profit</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono border-t border-white/5">
                    <div className="bg-navy-900 p-2.5 rounded-lg">
                      <div className="text-[10px] text-slate-400">Gross Revenue</div>
                      <div className="font-bold text-white">₱{(profitResult.grossRevenue / 1000000).toFixed(1)}M</div>
                    </div>
                    <div className="bg-navy-900 p-2.5 rounded-lg">
                      <div className="text-[10px] text-slate-400">Sales Costs</div>
                      <div className="font-bold text-slate-300">₱{(profitResult.salesCosts / 1000000).toFixed(1)}M</div>
                    </div>
                    <div className="bg-navy-900 p-2.5 rounded-lg">
                      <div className="text-[10px] text-slate-400">Event Costs</div>
                      <div className="font-bold text-slate-300">₱{(profitResult.eventCosts / 1000000).toFixed(1)}M</div>
                    </div>
                    <div className="bg-emerald-950/50 border border-emerald-500/40 p-2.5 rounded-lg">
                      <div className="text-[10px] text-emerald-400 font-bold">Net Profit (81.0% Margin)</div>
                      <div className="font-bold text-emerald-300">₱{(profitResult.netProfit / 1000000).toFixed(1)}M</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 2: COMPANY HUB */}
          {activeDirectory === 'company_hub' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* EXACT REQUESTED COMPANY HUB BDO UNIBANK FORMAT */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">🏢 COMPANY HUB: BDO UNIBANK RECORD</h3>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    CEO Brief Summary Format
                  </span>
                </div>

                <div className="space-y-4">
                  
                  {/* VISIBLE TO CEO BOX */}
                  <div className="border-2 border-emerald-500/40 rounded-xl p-4 bg-navy-950/80 space-y-2">
                    <div className="text-xs font-bold text-emerald-400 font-mono flex items-center space-x-2 border-b border-emerald-500/20 pb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>🟢 Firmographics & Tech Stack (VISIBLE TO CEO)</span>
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1.5 pt-1">
                      <div>• <strong>Corporate Hierarchy:</strong> Subsidiary of SM Investments Corp</div>
                      <div>• <strong>Annual Revenue:</strong> ₱150 Billion+</div>
                      <div>• <strong>Tech Stack:</strong> Oracle Cloud, VMware, Java Enterprise</div>
                      <div>• <strong>Headcount:</strong> 38,000+ employees</div>
                    </div>
                  </div>

                  {/* PRIVATE EMPLOYEE PII HIDDEN BOX */}
                  <div className="border-2 border-slate-700/50 rounded-xl p-4 bg-navy-950/40 space-y-2">
                    <div className="text-xs font-bold text-slate-400 font-mono flex items-center space-x-2 border-b border-slate-700/50 pb-2">
                      <Lock className="w-4 h-4 text-slate-400" />
                      <span>🔒 Private Employee PII (STRIPPED & HIDDEN)</span>
                    </div>
                    <div className="text-xs font-mono text-slate-400 space-y-1.5 pt-1">
                      <div>• 🙈 Non-Work Personal Mobile Phone</div>
                      <div>• 🙈 Direct Email Addresses of IT Managers</div>
                      <div>• 🙈 Internal Performance Review Notes</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* AUDITED DRILL-DOWN MECHANISM (BIOMETRIC FINGERPRINT OVERRIDE SCAN) */}
              <div className="bg-navy-900/90 border border-purple-500/30 rounded-2xl p-5 shadow-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2 text-purple-400 font-mono text-xs font-bold uppercase">
                    <Fingerprint className="w-4 h-4 text-purple-400" />
                    <span>Audited Drill-Down Verification Mechanism</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                    Biometric Authentication Override
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-mono leading-relaxed">
                  Verification access directly granted via fingerprint biometric scan to temporarily view detailed private client data under Victoria Sterling's logged audit trail.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-navy-950 p-4 rounded-xl border border-white/10">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-white font-display flex items-center space-x-2">
                      <span>CEO Biometric Override Status:</span>
                      <span className={biometricsGranted ? 'text-emerald-400 font-mono font-bold' : 'text-amber-400 font-mono font-bold'}>
                        {biometricsGranted ? 'VERIFIED & UNLOCKED' : 'LOCKED (BIO SCAN REQUIRED)'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {biometricsGranted ? 'Session active. Biometric audit signature recorded.' : 'Fingerprint scan required to unlock private contact details.'}
                    </div>
                  </div>

                  <button
                    onClick={() => setIsBiometricsModalOpen(true)}
                    className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold rounded-xl shadow-lg transition-all flex items-center space-x-2 cursor-pointer shrink-0"
                  >
                    <Fingerprint className="w-4 h-4 text-purple-200" />
                    <span>{biometricsGranted ? 'Re-scan Biometrics' : 'Simulate Biometric Scan'}</span>
                  </button>
                </div>

                {/* Audit Logs */}
                <div className="bg-navy-950 p-3 rounded-xl border border-white/5 space-y-1 text-[10px] font-mono text-slate-400">
                  <div className="text-slate-300 font-bold">Logged Biometric Verification Audit Trail:</div>
                  {biometricAuditLogs.map((log, idx) => (
                    <div key={idx} className="truncate text-slate-400">› {log}</div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 3: GROWTH & REVENUE RADAR */}
          {activeDirectory === 'growth_radar' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* EXACT REQUESTED FORMAT FOR DEAL SPEEDOMETER & ALARM SYSTEM */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">📈 GROWTH & REVENUE RADAR</h3>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Executive Action Alarm
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* AVG SALES VELOCITY */}
                  <div className="bg-navy-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-cyan-300 font-mono flex items-center space-x-2">
                      <Activity className="w-4 h-4 text-cyan-400" />
                      <span>⚡ AVG. SALES VELOCITY</span>
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1.5 pt-1">
                      <div>• <strong>Current Pace:</strong> 52 Days</div>
                      <div>• <strong>Velocity Health:</strong> <span className="text-emerald-400 font-bold">🟢 Fast</span></div>
                      <div>• <strong>Trend:</strong> <span className="text-emerald-400 font-bold">+12% vs last quarter</span></div>
                    </div>
                  </div>

                  {/* STALLED DEAL ALERTS */}
                  <div className="bg-navy-950 border border-rose-500/40 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-rose-300 font-mono flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>🚨 STALLED DEAL ALERTS (Executive Action Needed)</span>
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• 🟥 <strong>₱25M Metrobank Contract</strong></div>
                      <div className="text-slate-400 pl-3">└─ Stuck: 30 Days in "Security Sign-off"</div>
                      <div className="text-rose-300 font-bold pl-3">└─ Action: CEO Call Required with Metrobank CTO</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* LOST OPPORTUNITY RADAR WITH LINE CHART GRAPH */}
              <div className="bg-navy-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-sm font-bold font-display text-white">Lost Opportunity Radar vs Profit Trend</h3>
                    <p className="text-xs text-slate-400 font-mono">
                      Tracks lost/declined deals vs active net profit (Current Profit ₱61.2M vs Today's Loss ₱4.2M).
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Profit Exceeds Loss (+₱57.0M)
                  </span>
                </div>

                {/* LINE CHART */}
                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lossVsProfitData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="month" stroke="#94a3b8" style={{ fontSize: '10px', fontFamily: 'monospace' }} />
                      <YAxis stroke="#94a3b8" style={{ fontSize: '10px', fontFamily: 'monospace' }} unit="M" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }} 
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                      <Line type="monotone" dataKey="profit" name="Net Profit Trend (₱M)" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                      <Line type="monotone" dataKey="loss" name="Lost Deals Trend (₱M)" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* DIRECTORY 4: GOVERNANCE & COMPLIANCE */}
          {activeDirectory === 'governance_compliance' && (
            <div className="space-y-6 animate-[fadeIn_0.2s_ease-out_1]">
              
              {/* EXACT REQUESTED CEO COMMAND CENTER PROGRESS SUMMARY FORMAT */}
              <div className="bg-navy-900/90 border border-emerald-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">📊 CEO COMMAND CENTER</h3>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                    Cross-Department Overview
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* SALES SUMMARY */}
                  <div className="bg-navy-950 border border-emerald-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-emerald-300 font-mono border-b border-emerald-500/20 pb-1.5">
                      📈 SALES SUMMARY
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Total Pipeline:</strong> ₱45M</div>
                      <div>• <strong>Win Rate:</strong> 68%</div>
                      <div>• <strong>Top Deal:</strong> BDO (₱15M)</div>
                    </div>
                  </div>

                  {/* MARKETING SUMMARY */}
                  <div className="bg-navy-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-cyan-300 font-mono border-b border-cyan-500/20 pb-1.5">
                      📣 MARKETING SUMMARY
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Active Campaigns:</strong> 4</div>
                      <div>• <strong>Cost Per Lead:</strong> ₱1,200</div>
                      <div>• <strong>High-Performing Sector:</strong> Banking</div>
                    </div>
                  </div>

                  {/* EVENTS SUMMARY */}
                  <div className="bg-navy-950 border border-purple-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-purple-300 font-mono border-b border-purple-500/20 pb-1.5">
                      🎟️ EVENTS SUMMARY
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Q3 Summit ROI:</strong> +140%</div>
                      <div>• <strong>Sponsorship Revenue:</strong> ₱8M</div>
                      <div>• <strong>Total Leads Generated:</strong> 450</div>
                    </div>
                  </div>

                  {/* AFTER-SALES SUMMARY */}
                  <div className="bg-navy-950 border border-blue-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-blue-300 font-mono border-b border-blue-500/20 pb-1.5">
                      🎧 AFTER-SALES SUMMARY
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Client Satisfaction (CSAT):</strong> 94%</div>
                      <div>• <strong>Annual Renewal Rate:</strong> 88%</div>
                      <div>• <strong>Open Critical Support Tickets:</strong> 1</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* EXACT REQUESTED RISK & COMPLIANCE COMMAND CENTER FORMAT */}
              <div className="bg-navy-900/90 border border-blue-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold font-display text-white">🛡️ RISK & COMPLIANCE COMMAND CENTER</h3>
                  <span className="px-2.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-mono font-bold">
                    Color-Coded Health Status
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* DPA COMPLIANCE HEALTH */}
                  <div className="bg-navy-950 border border-emerald-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-emerald-400 font-mono border-b border-emerald-500/20 pb-1.5">
                      🟢 DPA COMPLIANCE HEALTH
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Status:</strong> Fully Compliant</div>
                      <div>• <strong>Audit Trails:</strong> Active & Logged</div>
                      <div>• <strong>Unresolved Alerts:</strong> 0</div>
                    </div>
                  </div>

                  {/* SECURITY & ACCESS STATUS */}
                  <div className="bg-navy-950 border border-emerald-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-emerald-400 font-mono border-b border-emerald-500/20 pb-1.5">
                      🟢 SECURITY & ACCESS STATUS
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Vulnerability Level:</strong> Low</div>
                      <div>• <strong>Database Encryption:</strong> Active</div>
                      <div>• <strong>Access Anomalies:</strong> None</div>
                    </div>
                  </div>

                  {/* REGULATORY WATCHLIST */}
                  <div className="bg-navy-950 border border-amber-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-amber-300 font-mono border-b border-amber-500/20 pb-1.5">
                      ⚠️ REGULATORY WATCHLIST
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>NPC Policy Update:</strong> Pending</div>
                      <div>• <strong>Annual DPO Audit:</strong> Scheduled</div>
                    </div>
                  </div>

                  {/* DATA RETENTION HEALTH & FRESHNESS METER */}
                  <div className="bg-navy-950 border border-cyan-500/30 p-4 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-cyan-300 font-mono border-b border-cyan-500/20 pb-1.5">
                      🧹 DATA RETENTION HEALTH
                    </div>
                    <div className="text-xs font-mono text-slate-200 space-y-1 pt-1">
                      <div>• <strong>Database Freshness:</strong> <span className="text-cyan-300 font-bold">92%</span></div>
                      <div className="text-[10px] text-slate-400 font-mono">Timestamped: 2026-08-07 03:44 PST</div>
                      <div>• <strong>Stale Records Anonymized:</strong> 142</div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* BIOMETRICS SCAN MODAL */}
      {isBiometricsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-navy-900 border-2 border-purple-500/50 rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl text-center">
            
            <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-400 flex items-center justify-center mx-auto">
              <Fingerprint className={`w-8 h-8 text-purple-300 ${biometricsScanning ? 'animate-pulse scale-110' : ''}`} />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold font-display text-white">
                {biometricsGranted ? 'Biometric Authentication Verified' : 'CEO Biometric Verification Scan'}
              </h3>
              <p className="text-xs text-slate-300 font-mono">
                Place finger on sensor to confirm Victoria Sterling identity and authorize drill-down access.
              </p>
            </div>

            {biometricsScanning ? (
              <div className="py-4 space-y-2">
                <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-purple-500/40">
                  <div className="bg-purple-500 h-2 rounded-full animate-[pulse_1s_infinite]" style={{ width: '80%' }} />
                </div>
                <div className="text-xs font-mono text-purple-300 font-bold">Scanning Fingerprint...</div>
              </div>
            ) : biometricsGranted ? (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs font-mono text-emerald-300 font-bold">
                ✓ Scan Confirmed. Override Audit Token Issued.
              </div>
            ) : (
              <button
                onClick={handleStartBiometricScan}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-purple-200" />
                <span>Scan Fingerprint Now</span>
              </button>
            )}

            <button
              onClick={() => setIsBiometricsModalOpen(false)}
              className="w-full py-2 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs font-semibold rounded-xl border border-white/10 transition-all cursor-pointer"
            >
              Close Window
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
