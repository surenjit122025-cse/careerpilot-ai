import { useState, useEffect } from 'react';
import {
  Building2,
  Globe,
  MapPin,
  Users,
  Briefcase,
  Save,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterService } from '../../services/recruiterService';
import CompanyLogo from '../../components/common/CompanyLogo';
import CustomSelect from '../../components/common/CustomSelect';

const COMPANY_SIZES = [
  '1-10 employees',
  '11-50 employees',
  '51-200 employees',
  '201-500 employees',
  '501-1,000 employees',
  '1,001-5,000 employees',
  '5,000+ employees',
];

export default function CompanyProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    industry: '',
    website: '',
    logo_url: '',
    company_size: '51-200 employees',
    location: '',
    description: '',
  });

  useEffect(() => {
    let active = true;
    const loadCompany = async () => {
      try {
        setLoading(true);
        const data = await recruiterService.getCompany();
        if (active && data) {
          setForm({
            name: data.name || '',
            industry: data.industry || '',
            website: data.website || '',
            logo_url: data.logo_url || '',
            company_size: data.company_size || '51-200 employees',
            location: data.location || '',
            description: data.description || '',
          });
        }
      } catch (err) {
        if (active) {
          toast.error(err?.response?.data?.message || 'Failed to load company profile');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCompany();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Company name is required.');
      return;
    }
    try {
      setSaving(true);
      const updated = await recruiterService.updateCompany(form);
      if (updated) {
        setForm((prev) => ({
          ...prev,
          name: updated.name || prev.name,
          industry: updated.industry || prev.industry,
          website: updated.website || prev.website,
          logo_url: updated.logo_url || prev.logo_url,
          company_size: updated.company_size || prev.company_size,
          location: updated.location || prev.location,
          description: updated.description || prev.description,
        }));
      }
      toast.success('Company hiring profile updated!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update company profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CompanyLogo
            companyName={form.name || 'Company'}
            logoUrl={form.logo_url}
            size="lg"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {form.name || 'Company Profile'}
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Verified Employer
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {[form.industry || 'Technology', form.location || 'India'].filter(Boolean).join(' • ')}
            </p>
          </div>
        </div>

        {form.website && (
          <a
            href={form.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
            <span>Visit Website</span>
          </a>
        )}
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Building2 className="w-4 h-4 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Employer Brand &amp; Organization Details</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Company Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Acme AI India Pvt. Ltd."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Industry / Sector</label>
            <input
              type="text"
              value={form.industry}
              onChange={(e) => setForm((prev) => ({ ...prev, industry: e.target.value }))}
              placeholder="Cloud Software & AI"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              Headquarters / Hubs
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
              placeholder="Bengaluru, Hyderabad, Remote"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Company Size
            </label>
            <CustomSelect
              value={form.company_size}
              ariaLabel="Company Size"
              onChange={(val) => setForm((prev) => ({ ...prev, company_size: val }))}
              options={COMPANY_SIZES.map((s) => ({ value: s, label: s }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              Company Website
            </label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
              placeholder="https://company.example.com"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              Logo URL (Optional)
            </label>
            <input
              type="url"
              value={form.logo_url}
              onChange={(e) => setForm((prev) => ({ ...prev, logo_url: e.target.value }))}
              placeholder="https://cdn.example.com/logo.png"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">About Company &amp; Engineering Culture</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Describe your product mission, engineering stack, and what excites candidates about your team..."
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Displayed across your job postings and candidate emails.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Company Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
