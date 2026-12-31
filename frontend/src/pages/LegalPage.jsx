import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How CareerPilot AI collects, protects, and processes your career data.',
    badge: 'Data Protection & Privacy',
    icon: ShieldCheck,
    updatedAt: 'December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We collect account details (name, email, role), uploaded resumes (PDF/DOCX), skill assessments, learning roadmap progress, mock interview transcripts, and job application notes that you explicitly provide.',
      },
      {
        heading: '2. How Your Data Is Used',
        body: 'Your profile and resume data power ATS scoring, adaptive skill testing, personalized learning roadmaps, interview evaluation, and transparent job match scores. Recruiter candidate views omit protected personal attributes and private student settings.',
      },
      {
        heading: '3. AI Processing & Third-Party Services',
        body: 'When enabled, AI features transmit necessary career context to configured model providers (such as Google Gemini) and transactional email providers (SMTP / Resend) solely to generate guidance and deliver OTP or application emails.',
      },
      {
        heading: '4. Security, Cookies & Control',
        body: 'Passwords are hashed with bcrypt, OTP codes are HMAC-hashed with expiration and attempt limits, and refresh tokens are stored in HttpOnly cookies. You can export your account backup or delete your account anytime from Settings.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Rules and responsibilities for candidates and recruiters using CareerPilot AI.',
    badge: 'Platform Terms',
    icon: FileText,
    updatedAt: 'December 2026',
    sections: [
      {
        heading: '1. Acceptable Use',
        body: 'You agree to provide accurate account information, refrain from automated scraping, credential stuffing, or uploading malicious files, and use mock interviews and assessments for genuine skill development and hiring.',
      },
      {
        heading: '2. AI Guidance Disclaimer',
        body: 'ATS scores, roadmap estimates, salary take-home estimates, and interview evaluations are decision-support tools. They do not guarantee employment offers or substitute for independent legal, tax, or hiring judgment.',
      },
      {
        heading: '3. User Content & Portfolios',
        body: 'You retain ownership of your uploaded resumes, project links, and public portfolio content. Making a portfolio public via a share link allows anyone with that URL or QR code to view your verified badge and listed projects.',
      },
      {
        heading: '4. Recruiter & Account Termination',
        body: 'Recruiters must use candidate matching data strictly for legitimate hiring evaluation. Accounts violating security, anti-spam, or abuse policies may be suspended by platform administrators.',
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = LEGAL_CONTENT[type] || LEGAL_CONTENT.privacy;
  const Icon = doc.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
          <Icon className="w-3.5 h-3.5" />
          <span>{doc.badge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{doc.title}</h1>
        <p className="text-sm text-slate-400 leading-relaxed">{doc.subtitle}</p>
        <p className="text-xs text-slate-500 font-mono">Last updated: {doc.updatedAt}</p>
      </div>

      <div className="space-y-4">
        {doc.sections.map((section) => (
          <section
            key={section.heading}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-2"
          >
            <h2 className="text-base font-semibold text-white">{section.heading}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
        <Link
          to={type === 'privacy' ? '/terms' : '/privacy'}
          className="text-indigo-400 hover:text-indigo-300 font-medium transition"
        >
          Read {type === 'privacy' ? 'Terms of Service' : 'Privacy Policy'}
        </Link>
        <Link to="/register" className="text-slate-300 hover:text-white font-medium transition">
          Create an Account
        </Link>
      </div>
    </div>
  );
}
