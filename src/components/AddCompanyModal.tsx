import React, { useState } from 'react';
import { Building2, X, AlertCircle, Plus, Globe, MapPin, Briefcase, DollarSign, Users, CheckCircle2 } from 'lucide-react';
import { Company } from '../types';

interface AddCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCompany: (companyData: Partial<Company>) => Promise<boolean | void>;
  existingCompanies?: Company[];
}

export function AddCompanyModal({
  isOpen,
  onClose,
  onAddCompany,
  existingCompanies = []
}: AddCompanyModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    industry: 'Banking & Financial Services',
    country: 'Philippines',
    website: '',
    tier: 'Key Account' as const,
    employeeCount: '500-1,000',
    annualRevenue: '$25M - $50M',
    techStackStr: 'Cloud ERP, SAP, Security Suite',
    description: ''
  });

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!formData.name.trim()) {
      setErrorMsg('Company Name is required.');
      return;
    }

    if (!formData.industry.trim()) {
      setErrorMsg('Industry Sector is required.');
      return;
    }

    // Duplicate company check
    const isDuplicate = existingCompanies.some(
      c => c.name.toLowerCase().trim() === formData.name.toLowerCase().trim()
    );
    if (isDuplicate) {
      setErrorMsg(`Company "${formData.name.trim()}" already exists in the persistent database.`);
      return;
    }

    setIsSubmitting(true);

    try {
      const techStackArr = formData.techStackStr
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const result = await onAddCompany({
        name: formData.name.trim(),
        industry: formData.industry.trim(),
        country: formData.country.trim(),
        website: formData.website.trim() || `https://${formData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        tier: formData.tier,
        employeeCount: formData.employeeCount,
        annualRevenue: formData.annualRevenue,
        techStack: techStackArr.length > 0 ? techStackArr : ['Cloud ERP'],
        description: formData.description.trim() || `Enterprise company workspace created on ${new Date().toLocaleDateString()}.`
      });

      if (result !== false) {
        setFormData({
          name: '',
          industry: 'Banking & Financial Services',
          country: 'Philippines',
          website: '',
          tier: 'Key Account',
          employeeCount: '500-1,000',
          annualRevenue: '$25M - $50M',
          techStackStr: 'Cloud ERP, SAP, Security Suite',
          description: ''
        });
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save company to persistent database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]">
      <div className="relative w-full max-w-2xl bg-navy-900 border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-navy-950/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-display font-bold text-white">Add Enterprise Company</h3>
              <p className="text-xs text-slate-400">Permanent Database Storage & Automatic Synchronization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Company Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Apex Global Logistics"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Industry Sector <span className="text-red-400">*</span>
              </label>
              <select
                value={formData.industry}
                onChange={e => setFormData({ ...formData, industry: e.target.value })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Banking & Financial Services">Banking & Financial Services</option>
                <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                <option value="Healthcare & Life Sciences">Healthcare & Life Sciences</option>
                <option value="Manufacturing & Industrial">Manufacturing & Industrial</option>
                <option value="Aerospace & Defense">Aerospace & Defense</option>
                <option value="Energy & Utilities">Energy & Utilities</option>
                <option value="Retail & Consumer Goods">Retail & Consumer Goods</option>
                <option value="Technology & Cloud">Technology & Cloud</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Country / Headquarters <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Philippines, Singapore, UK"
                value={formData.country}
                onChange={e => setFormData({ ...formData, country: e.target.value })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Company Website
              </label>
              <input
                type="url"
                placeholder="https://company.com"
                value={formData.website}
                onChange={e => setFormData({ ...formData, website: e.target.value })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Account Classification / Tier
              </label>
              <select
                value={formData.tier}
                onChange={e => setFormData({ ...formData, tier: e.target.value as any })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Strategic Account">Strategic Account</option>
                <option value="Key Account">Key Account</option>
                <option value="Target Enterprise">Target Enterprise</option>
                <option value="Growth Account">Growth Account</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Estimated Annual Revenue
              </label>
              <input
                type="text"
                placeholder="e.g. $25M - $50M"
                value={formData.annualRevenue}
                onChange={e => setFormData({ ...formData, annualRevenue: e.target.value })}
                className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Tech Stack & Infrastructure (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Cloud ERP, SAP HANA, AWS, Security Shield"
              value={formData.techStackStr}
              onChange={e => setFormData({ ...formData, techStackStr: e.target.value })}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Company Notes & Background Description
            </label>
            <textarea
              rows={3}
              placeholder="Enterprise account details, digital transformation goals, or procurement notes..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-navy-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-white/10 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold text-xs transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-navy-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 text-navy-950" />
              <span>{isSubmitting ? 'Saving to DB...' : 'Save Company Permanently'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
