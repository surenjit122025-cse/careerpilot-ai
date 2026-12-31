import { Mail, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const EMAIL_DOMAINS = ['@gmail.com', '@outlook.com', '@yahoo.com'];
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailField({
  label = 'Email Address',
  value,
  onChange,
  placeholder = 'you@gmail.com',
  validHint = 'Valid email',
  autoFocus = false,
}) {
  const trimmed = value.trim();
  const isValid = EMAIL_REGEX.test(trimmed);
  const showSuggestions = trimmed.length > 0 && !value.includes('@');

  const applyDomain = (domain) => {
    const prefix = trimmed.split('@')[0];
    if (!prefix) return;
    onChange(`${prefix}${domain}`);
  };

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-slate-300">{label}</label>
        {isValid && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-[11px] text-emerald-400 flex items-center gap-1"
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>{validHint}</span>
          </motion.span>
        )}
      </div>

      <div className="relative group">
        <Mail className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
        <input
          type="email"
          required
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
        />
      </div>

      {showSuggestions && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]"
        >
          <span className="text-slate-500 mr-0.5">Quick fill:</span>
          {EMAIL_DOMAINS.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => applyDomain(domain)}
              className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-indigo-300 hover:border-indigo-500/60 hover:bg-indigo-600/10 transition cursor-pointer"
            >
              {trimmed}
              {domain}
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
