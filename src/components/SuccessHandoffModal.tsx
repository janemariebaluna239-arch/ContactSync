import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Send, 
  ShieldCheck, 
  User, 
  Building2, 
  DollarSign, 
  FileText, 
  Sparkles, 
  Calendar, 
  Award, 
  Layers,
  ArrowRight,
  UserCheck
} from 'lucide-react';
import { Executive, BusinessOpportunity } from '../types';

interface SuccessHandoffModalProps {
  isOpen: boolean;
  opportunity?: BusinessOpportunity | null;
  executive?: Executive | null;
  onClose: () => void;
  onCompleteHandoff: (handoffData: {
    oppId: string;
    execId: string;
    sowScope: string;
    contractValue: number;
    deployedModules: string[];
    targetGoLive: string;
    clientSponsor: string;
    slaTier: string;
    handoffNotes: string;
  }) => void;
}

export default function SuccessHandoffModal({
  isOpen,
  opportunity,
  executive,
  onClose,
  onCompleteHandoff
}: SuccessHandoffModalProps) {
  if (!isOpen || !executive) return null;

  const [sowScope, setSowScope] = useState(opportunity?.notes || `Enterprise Cloud ERP Deployment & Multi-Ledger Automation for ${executive.company}`);
  const [contractValue, setContractValue] = useState(opportunity?.value || 750000);
  const [targetGoLive, setTargetGoLive] = useState('2026-11-01');
  const [clientSponsor, setClientSponsor] = useState(`${executive.fullName} (${executive.position})`);
  const [slaTier, setSlaTier] = useState('Platinum Enterprise (24/7 SLA - 15min response)');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'DELCA Cloud ERP Core',
    'AI Multi-Ledger Engine',
    'BSP Compliance Portal'
  ]);
  const [handoffNotes, setHandoffNotes] = useState(
    `Deal closed by David Chen. Client executive ${executive.fullName} requires rapid onboarding prior to Q4 audit. Kickoff meeting recommended with Carlos Mendez.`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableModules = [
    'DELCA Cloud ERP Core',
    'AI Multi-Ledger Engine',
    'BSP Compliance Portal',
    'Real-Time Fraud Radar',
    'Omnichannel POS Gateway',
    'Executive Analytics Dashboard',
    'Supply Chain Telematics'
  ];

  const toggleModule = (module: string) => {
    if (selectedModules.includes(module)) {
      setSelectedModules(selectedModules.filter(m => m !== module));
    } else {
      setSelectedModules([...selectedModules, module]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      onCompleteHandoff({
        oppId: opportunity?.id || `OPP-HANDOFF-${Date.now()}`,
        execId: executive.id,
        sowScope,
        contractValue,
        deployedModules: selectedModules,
        targetGoLive,
        clientSponsor,
        slaTier,
        handoffNotes
      });
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-navy-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-navy-900 border border-emerald-500/30 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8 animate-[fadeIn_0.2s_ease-out_1]">
        {/* HEADER HERO */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-navy-950 p-6 border-b border-emerald-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="flex items-center space-x-2 text-emerald-400 text-xs font-mono uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Sales to Customer Success Transition</span>
              </div>
              <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-emerald-400" />
                One-Click Success Handoff
              </h2>
              <p className="text-slate-300 text-xs mt-1">
                Transfer closed/won deal <span className="font-bold text-emerald-300">{executive.company}</span> to Carlos Mendez (VP Customer Success) with full context & SOW specs.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-left max-h-[75vh] overflow-y-auto">
          {/* DEAL SUMMARY STRIP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white/5 p-3.5 rounded-xl border border-white/10 text-xs">
            <div>
              <div className="text-slate-400 font-mono text-[10px] uppercase">Account & Executive</div>
              <div className="font-bold text-white truncate mt-0.5">{executive.fullName}</div>
              <div className="text-slate-300 text-[11px] truncate">{executive.company}</div>
            </div>
            <div>
              <div className="text-slate-400 font-mono text-[10px] uppercase">Contract Value</div>
              <div className="font-bold text-emerald-400 text-sm mt-0.5">
                ₱{contractValue.toLocaleString()} PHP
              </div>
              <div className="text-slate-400 text-[10px]">Closed/Won Status</div>
            </div>
            <div>
              <div className="text-slate-400 font-mono text-[10px] uppercase">Recipient Lead</div>
              <div className="font-bold text-cyan-300 flex items-center gap-1 mt-0.5">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Carlos Mendez</span>
              </div>
              <div className="text-slate-400 text-[10px]">VP Customer Success</div>
            </div>
          </div>

          {/* SOW SCOPE */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">
              Statement of Work (SOW) Scope & Deliverables
            </label>
            <textarea
              rows={2}
              value={sowScope}
              onChange={(e) => setSowScope(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          {/* DEPLOYED MODULES */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-2">
              Licensed / Deployed Enterprise Modules
            </label>
            <div className="flex flex-wrap gap-2">
              {availableModules.map(mod => {
                const isSelected = selectedModules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center space-x-1.5 ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                        : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span>{mod}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TARGET GO LIVE & SLA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">
                Target Go-Live Date
              </label>
              <input
                type="date"
                value={targetGoLive}
                onChange={(e) => setTargetGoLive(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">
                Enterprise SLA Tier
              </label>
              <select
                value={slaTier}
                onChange={(e) => setSlaTier(e.target.value)}
                className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="Platinum Enterprise (24/7 SLA - 15min response)">Platinum Enterprise (24/7 - 15m Response)</option>
                <option value="Gold Business (24/5 SLA - 1hr response)">Gold Business (24/5 - 1h Response)</option>
                <option value="Standard Business (8/5 SLA - 4hr response)">Standard Business (8/5 - 4h Response)</option>
              </select>
            </div>
          </div>

          {/* CLIENT SPONSOR */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">
              Primary Executive Sponsor
            </label>
            <input
              type="text"
              value={clientSponsor}
              onChange={(e) => setClientSponsor(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* HANDOFF NOTES */}
          <div>
            <label className="block text-xs font-mono uppercase text-slate-300 font-bold mb-1.5">
              Handoff Notes & Special Instructions for CS Team
            </label>
            <textarea
              rows={3}
              value={handoffNotes}
              onChange={(e) => setHandoffNotes(e.target.value)}
              className="w-full bg-navy-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* DPA PRIVACY COMPLIANCE FOOTER */}
          <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl flex items-center space-x-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-[11px] text-emerald-200">
              <span className="font-bold">DPA Compliant Transfer:</span> Client data handoff verified under Philippine Data Privacy Act rules. CS team receives read/write access to post-sales implementation logs.
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              {isSubmitting ? (
                <span>Transferring Account...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Transfer to CS (Carlos Mendez)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
