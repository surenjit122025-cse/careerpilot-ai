import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, AlertTriangle, ArrowRight, Plus, Sparkles, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function SkillGapCard({
  targetRole = 'Full Stack Developer',
  skillsAnalysis = { acquired: [], missing: [], totalRequired: 0 },
}) {
  const [addedSkills, setAddedSkills] = useState({});

  const acquired = skillsAnalysis?.acquired || [];
  const missing = skillsAnalysis?.missing || [];
  const total = acquired.length + missing.length;
  const matchPercent = total > 0 ? Math.round((acquired.length / total) * 100) : 0;

  const handleAddToPlan = (skillName) => {
    setAddedSkills((prev) => ({ ...prev, [skillName]: true }));
    toast.success(`"${skillName}" queued for learning roadmap!`, {
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #334155',
        fontSize: '12px',
      },
    });
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Award className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white tracking-tight">Skill Gap Analysis</h3>
          </div>
          <p className="text-xs text-slate-400">
            Benchmark: <span className="text-indigo-300 font-semibold">{targetRole}</span>
          </p>
        </div>

        <div className="text-right">
          <span className="text-xl font-bold text-white">{matchPercent}%</span>
          <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Matched</span>
        </div>
      </div>

      {/* Missing Skills (Gaps to close) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-300 flex items-center gap-1.5 uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>Missing Critical Skills ({missing.length})</span>
          </span>
          <span className="text-[10px] text-slate-500">Priority for Next Sprints</span>
        </div>

        {missing.length === 0 ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-1">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto" />
            <p className="text-xs font-semibold text-emerald-300">All Core Role Skills Acquired!</p>
            <p className="text-[11px] text-slate-400">You satisfy all baseline competencies for this career benchmark.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {missing.slice(0, 4).map((skill, index) => {
              const isQueued = addedSkills[skill.name];
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs hover:border-slate-700 transition"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-white block">{skill.name}</span>
                    <span className="text-[10px] text-slate-500 block">
                      {skill.category} • Required: <strong className="text-indigo-300">{skill.required_proficiency || 'Intermediate'}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        skill.importance === 'Critical'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {skill.importance || 'Core'}
                    </span>
                    <button
                      onClick={() => handleAddToPlan(skill.name)}
                      disabled={isQueued}
                      title="Queue in Learning Roadmap"
                      className={`p-1.5 rounded-lg text-xs font-medium transition ${
                        isQueued
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                          : 'bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30'
                      }`}
                    >
                      {isQueued ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Acquired Skills Summary */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        <span className="text-[11px] font-medium text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Acquired Competencies ({acquired.length})</span>
          </span>
          <Link to="/skills" className="text-indigo-400 hover:underline">
            View Catalog
          </Link>
        </span>

        <div className="flex flex-wrap gap-1.5">
          {acquired.slice(0, 6).map((s, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 text-[11px] flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{s.name}</span>
            </span>
          ))}
          {acquired.length > 6 && (
            <span className="px-2 py-1 rounded-lg bg-slate-800 text-slate-400 text-[10px]">
              +{acquired.length - 6} more
            </span>
          )}
        </div>
      </div>

      {/* Footer Navigation Link */}
      <div className="pt-2">
        <Link
          to="/roadmap"
          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Generate Step-by-Step Skill Roadmap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
