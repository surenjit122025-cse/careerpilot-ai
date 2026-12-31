import { useState } from 'react';

const BACKEND_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

function resolveAvatarUrl(avatarUrl) {
  if (!avatarUrl || typeof avatarUrl !== 'string') return null;
  const trimmed = avatarUrl.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  return `${BACKEND_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

const SIZE_CLASSES = {
  xs: 'w-6 h-6 rounded-lg text-[11px]',
  sm: 'w-8 h-8 rounded-lg text-xs',
  md: 'w-10 h-10 rounded-xl text-sm',
  lg: 'w-16 h-16 rounded-2xl text-2xl',
  xl: 'w-20 h-20 rounded-2xl text-3xl',
};

export default function UserAvatar({
  src,
  name,
  email,
  size = 'sm',
  className = '',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolved = resolveAvatarUrl(src);
  const imgFailed = Boolean(resolved && failedSrc === resolved);

  const initial = (name || email || 'U').trim().charAt(0).toUpperCase();
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  if (resolved && !imgFailed) {
    return (
      <img
        src={resolved}
        alt={name ? `${name} profile picture` : 'Profile picture'}
        onError={() => setFailedSrc(resolved)}
        className={`${sizeClass} object-cover shrink-0 border border-slate-200/30 dark:border-slate-700/80 shadow-sm ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shrink-0 shadow-sm ${className}`}
    >
      {initial}
    </span>
  );
}
