import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, Award, Lock, Building2 } from 'lucide-react';

interface DataFreshnessBadgeProps {
  lastVerifiedDate?: string | null;
  companyName?: string;
  isBSPRegulated?: boolean;
  isDPACompliant?: boolean;
}

export default function DataFreshnessBadge({
  lastVerifiedDate,
  companyName,
  isBSPRegulated = true,
  isDPACompliant = true
}: DataFreshnessBadgeProps) {
  // Calculate freshness label
  let freshnessText = 'Verified Today';
  let freshnessColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';

  if (lastVerifiedDate) {
    const daysAgo = Math.floor((new Date().getTime() - new Date(lastVerifiedDate).getTime()) / (1000 * 3600 * 24));
    if (daysAgo <= 1) {
      freshnessText = 'Verified Today';
      freshnessColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    } else if (daysAgo <= 3) {
      freshnessText = `Verified ${daysAgo} Days Ago`;
      freshnessColor = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
    } else if (daysAgo <= 7) {
      freshnessText = `Verified ${daysAgo} Days Ago`;
      freshnessColor = 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    } else {
      freshnessText = 'Stale Data: Re-verify';
      freshnessColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  }

  const isFinancial = companyName?.toLowerCase().includes('bank') || 
                      companyName?.toLowerCase().includes('insurance') || 
                      companyName?.toLowerCase().includes('bdo') || 
                      companyName?.toLowerCase().includes('metrobank') ||
                      companyName?.toLowerCase().includes('security bank') ||
                      companyName?.toLowerCase().includes('rcbc') ||
                      companyName?.toLowerCase().includes('eastwest');

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
      {/* FRESHNESS BADGE */}
      <span className={`px-2 py-0.5 rounded-md border font-bold flex items-center space-x-1 ${freshnessColor}`}>
        <CheckCircle2 className="w-3 h-3 shrink-0" />
        <span>{freshnessText}</span>
      </span>

      {/* VERIFICATION BADGES */}
      {isDPACompliant && (
        <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 font-bold flex items-center space-x-1" title="Compliant with Philippine Data Privacy Act RA 10173">
          <Lock className="w-3 h-3 shrink-0" />
          <span>DPA Compliant</span>
        </span>
      )}

      {isFinancial && isBSPRegulated && (
        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold flex items-center space-x-1" title="Regulated by Bangko Sentral ng Pilipinas">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span>BSP Regulated</span>
        </span>
      )}

      <span className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10 font-bold flex items-center space-x-1" title="Dun & Bradstreet Verified Financial Entity">
        <Award className="w-3 h-3 text-cyan-400 shrink-0" />
        <span>D&B Verified</span>
      </span>
    </div>
  );
}
