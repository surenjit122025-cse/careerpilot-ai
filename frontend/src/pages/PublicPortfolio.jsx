import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Briefcase,
  Award,
  CheckCircle2,
  ExternalLink,
  Code2,
  FolderGit2,
  Share2,
  Check,
  Sparkles,
  Sun,
  Moon,
  ArrowRight,
  Layers,
  Download,
  QrCode,
  Printer,
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { useTheme } from '../context/ThemeContext';
import UserAvatar from '../components/common/UserAvatar';
import SkillLogo from '../components/common/SkillLogo';
import PortfolioQrModal from '../components/common/PortfolioQrModal';
import { downloadSkillCertificate } from '../utils/certificateUtils';

export default function PublicPortfolio() {
  const { id } = useParams();
  const { theme, toggleTheme } = useTheme();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPortfolio = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await profileService.getPublicPortfolio(id);
        if (active) setPortfolio(data);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Student portfolio not found.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    if (id) fetchPortfolio();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium">Loading candidate portfolio...</p>
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Portfolio Unavailable</h1>
          <p className="text-sm text-slate-400">{error || 'This portfolio link may be invalid or no longer available.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <span>Explore CareerPilot AI</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const verifiedSkills = (portfolio.skills || []).filter((s) => s.verified);
  const allSkills = portfolio.skills || [];
  const projects = portfolio.projects || [];
  const readiness = Math.round(portfolio.career_readiness_score || 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 text-sm font-bold text-white tracking-tight">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm shadow-indigo-600/30">
              C
            </div>
            <span>CareerPilot AI</span>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300 uppercase tracking-wider">
              Verified Portfolio
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-300 transition cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-indigo-400" />}
              <span>{copied ? 'Link Copied' : 'Share Portfolio'}</span>
            </button>

            <button
              type="button"
              onClick={() => setQrOpen(true)}
              aria-label="Portfolio QR Badge"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">QR</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print Portfolio PDF"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            <Link
              to="/register"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition"
            >
              <span>Create Yours</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Candidate Hero Card */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <UserAvatar
                src={portfolio.avatar_url}
                name={portfolio.full_name}
                size="xl"
                className="ring-2 ring-indigo-500/30 shadow-lg shadow-indigo-600/20"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {portfolio.full_name}
                  </h1>
                  {verifiedSkills.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{verifiedSkills.length} Verified Skills</span>
                    </span>
                  )}
                </div>

                {portfolio.headline && (
                  <p className="text-sm sm:text-base font-medium text-indigo-300">{portfolio.headline}</p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 pt-1">
                  {(portfolio.degree || portfolio.college) && (
                    <span className="inline-flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                      <span>
                        {[portfolio.degree, portfolio.branch, portfolio.college].filter(Boolean).join(' • ')}
                        {portfolio.graduation_year ? ` (${portfolio.graduation_year})` : ''}
                      </span>
                    </span>
                  )}
                  {portfolio.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{portfolio.location}</span>
                    </span>
                  )}
                  {portfolio.target_career && (
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Target: {portfolio.target_career}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Readiness Metric Box */}
            <div className="flex sm:flex-row md:flex-col items-center justify-between md:justify-center gap-3 px-5 py-4 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 min-w-[160px] text-center">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300 block">
                  Career Readiness
                </span>
                <span className="text-3xl font-extrabold text-white">{readiness}%</span>
              </div>
              <div className="text-xs text-slate-400">
                {projects.length} Project{projects.length === 1 ? '' : 's'} • {allSkills.length} Skill{allSkills.length === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          {portfolio.bio && (
            <p className="mt-5 pt-5 border-t border-slate-800/80 text-sm text-slate-300 leading-relaxed max-w-3xl">
              {portfolio.bio}
            </p>
          )}

          {(portfolio.preferred_roles?.length > 0 || portfolio.interested_domains?.length > 0) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {portfolio.preferred_roles.map((role) => (
                <span
                  key={role}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200"
                >
                  {role}
                </span>
              ))}
              {portfolio.interested_domains.map((domain) => (
                <span
                  key={domain}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/25 text-xs font-medium text-indigo-300"
                >
                  {domain}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Verified & Technical Skills */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Skills & Verification</h2>
            </div>
            <span className="text-xs text-slate-400">
              {verifiedSkills.length} verified / {allSkills.length} total
            </span>
          </div>

          {allSkills.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No skills listed yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allSkills.map((skill) => (
                <div
                  key={skill.id || skill.name}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                    skill.verified
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SkillLogo skillName={skill.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{skill.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {skill.proficiency_level} • {skill.category}
                      </p>
                    </div>
                  </div>
                  {skill.verified && (
                    <div className="shrink-0 flex items-center gap-1.5">
                      <span
                        title="Verified via Adaptive Skill Assessment"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadSkillCertificate({
                            studentName: portfolio.full_name,
                            skillName: skill.name,
                            proficiency: skill.proficiency_level || 'Verified',
                            portfolioUrl: window.location.href,
                          })
                        }
                        title="Download Verified Credential Certificate"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Portfolio Projects Showcase */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FolderGit2 className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-bold text-white">Engineering Projects</h2>
            </div>
            <span className="text-xs text-slate-400">{projects.length} showcased</span>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-400">
              No projects published to this portfolio yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <article
                  key={proj.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-5 flex flex-col justify-between gap-4 hover:border-indigo-500/30 transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-white">{proj.title}</h3>
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-300 uppercase">
                        {(proj.status || 'IN_PROGRESS').replace('_', ' ')}
                      </span>
                    </div>
                    {proj.description && (
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{proj.description}</p>
                    )}
                    {proj.tech_stack?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.tech_stack.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-medium text-indigo-300"
                          >
                            <Layers className="w-2.5 h-2.5" />
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {(proj.github_url || proj.demo_url) && (
                    <div className="flex items-center gap-2.5 pt-2 border-t border-slate-800/80">
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                          <span>Source Code</span>
                        </a>
                      )}
                      {proj.demo_url && (
                        <a
                          href={proj.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <PortfolioQrModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        portfolioUrl={window.location.href}
        candidateName={portfolio.full_name}
        headline={portfolio.headline || ''}
      />
    </div>
  );
}
