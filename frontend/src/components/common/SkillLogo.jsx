import { useState } from 'react';

const KNOWN_SKILL_LOGOS = {
  python: '/logos/skills/python.svg',
  sql: '/logos/skills/sql.svg',
  javascript: '/logos/skills/javascript.svg',
  typescript: '/logos/skills/typescript.svg',
  java: '/logos/skills/java.svg',
  react: '/logos/skills/react.svg',
  reactjs: '/logos/skills/react.svg',
  nodejs: '/logos/skills/nodejs.svg',
  node: '/logos/skills/nodejs.svg',
  machinelearning: '/logos/skills/machine-learning.svg',
  ml: '/logos/skills/machine-learning.svg',
  statistics: '/logos/skills/statistics.svg',
  dbms: '/logos/skills/dbms.svg',
  dsa: '/logos/skills/dsa.svg',
  datastructuresalgorithms: '/logos/skills/dsa.svg',
  datastructures: '/logos/skills/dsa.svg',
  git: '/logos/skills/git.svg',
  docker: '/logos/skills/docker.svg',
  aws: '/logos/aws.svg',
  amazonwebservices: '/logos/aws.svg',
  systemdesignarchitecture: '/logos/skills/system-design.svg',
  systemdesign: '/logos/skills/system-design.svg',
};

const SIZE_CLASSES = {
  sm: { box: 'w-9 h-9 rounded-xl p-1.5', text: 'text-xs' },
  md: { box: 'w-11 h-11 rounded-xl p-2', text: 'text-sm' },
  lg: { box: 'w-12 h-12 rounded-2xl p-2', text: 'text-base' },
};

function resolveSkillLogo(skillName) {
  const normalized = String(skillName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (KNOWN_SKILL_LOGOS[normalized]) {
    return KNOWN_SKILL_LOGOS[normalized];
  }

  for (const [key, src] of Object.entries(KNOWN_SKILL_LOGOS)) {
    if (normalized.includes(key) || (key.length >= 4 && key.includes(normalized))) {
      return src;
    }
  }

  return null;
}

export default function SkillLogo({ skillName = '', size = 'lg', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const logoSrc = resolveSkillLogo(skillName);
  const sizeSpec = SIZE_CLASSES[size] || SIZE_CLASSES.lg;
  const hasFailed = Boolean(logoSrc && failedSrc === logoSrc);

  const initials = String(skillName || 'SK')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

  if (logoSrc && !hasFailed) {
    return (
      <div
        className={`${sizeSpec.box} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-sm flex items-center justify-center shrink-0 overflow-hidden ${className}`}
      >
        <img
          src={logoSrc}
          alt={`${skillName} logo`}
          onError={() => setFailedSrc(logoSrc)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeSpec.box} bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center font-extrabold text-indigo-600 dark:text-indigo-300 shrink-0 ${sizeSpec.text} ${className}`}
    >
      {initials}
    </div>
  );
}
