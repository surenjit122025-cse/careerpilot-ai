import { Link } from 'react-router-dom';
import { Layers, ArrowLeft, Clock, ShieldCheck } from 'lucide-react';

export default function PlaceholderPage({ title, phase, description }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto shadow-inner">
        <Layers className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          Scheduled for {phase || 'Subsequent Phase'}
        </div>
        <h1 className="text-3xl font-extrabold text-white">{title}</h1>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          {description ||
            'This module is part of the incremental development blueprint and will be implemented in its designated phase.'}
        </p>
      </div>

      <div className="pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Architecture Overview
        </Link>
      </div>
    </div>
  );
}
