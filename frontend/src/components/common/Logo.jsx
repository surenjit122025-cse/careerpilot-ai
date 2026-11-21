import { useTheme } from '../../context/ThemeContext';

export default function Logo({ className = 'h-7 w-auto', alt = 'CareerPilot AI' }) {
  const { isDark } = useTheme();

  return (
    <img
      src={isDark ? '/logo.png' : '/logo-light.png'}
      alt={alt}
      className={`object-contain transition-opacity duration-200 select-none ${className}`}
      loading="eager"
    />
  );
}
