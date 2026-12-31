import AuthCardLayout from '../components/auth/AuthCardLayout';
import EmailField from '../components/auth/EmailField';
import OtpDigitInput from '../components/auth/OtpDigitInput';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const REMEMBERED_EMAIL_KEY = 'careerpilot_remembered_email';

export default function Login() {
  const { login, sendEmailOtp, verifyEmailOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [authMode, setAuthMode] = useState('password'); // 'password' | 'otp'
  const [email, setEmail] = useState(() => localStorage.getItem(REMEMBERED_EMAIL_KEY) || '');
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY)));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const persistEmailPreference = (targetEmail) => {
    if (rememberEmail && targetEmail.trim()) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, targetEmail.trim());
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
  };

  const switchMode = (mode) => {
    setAuthMode(mode);
    setError('');
    setStatusMessage('');
    if (mode === 'password') {
      setOtpSent(false);
      setOtpCode('');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    persistEmailPreference(email);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setStatusMessage('');
    setIsSubmitting(true);
    persistEmailPreference(email);

    try {
      const res = await sendEmailOtp(email, 'LOGIN');
      setOtpSent(true);
      setCooldown(60);
      setStatusMessage(
        res?.message || 'If an account with that email exists, a 6-digit verification code has been sent.'
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter all 6 digits from your verification email.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyEmailOtp(email, otpCode.trim(), 'LOGIN');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const modeSwitcher = (
    <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-xl text-xs font-medium">
      {[
        { id: 'password', label: 'Password', icon: Lock },
        { id: 'otp', label: 'Email OTP', icon: KeyRound },
      ].map((tab) => {
        const Icon = tab.icon;
        const active = authMode === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchMode(tab.id)}
            className={`relative py-2.5 px-3 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
              active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {active && (
              <motion.div
                layoutId="loginAuthTab"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 bg-indigo-600 rounded-lg shadow-md"
              />
            )}
            <Icon className="w-3.5 h-3.5 relative z-10" />
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <AuthCardLayout
      maxWidth="max-w-md"
      title="Welcome Back"
      subtitle="Sign in to continue to your account"
      headerExtra={modeSwitcher}
      error={error}
      statusMessage={statusMessage}
      footer={
        <>
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition">
            Create account
          </Link>
        </>
      }
    >
      <AnimatePresence mode="wait">
        {authMode === 'password' ? (
          <motion.form
            key="login-password"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handlePasswordSubmit}
            className="space-y-4"
          >
            <EmailField value={email} onChange={setEmail} />

            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Remember my email on this device</span>
            </label>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </motion.button>
          </motion.form>
        ) : !otpSent ? (
          <motion.form
            key="login-otp-send"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSendOtp}
            className="space-y-4"
          >
            <EmailField
              label="Account Email"
              value={email}
              onChange={setEmail}
              validHint="Ready to send"
            />
            <p className="text-[11px] text-slate-500 text-left">
              We'll send a one-time 6-digit login code valid for 10 minutes.
            </p>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  <span>Send 6-Digit Code</span>
                </>
              )}
            </motion.button>
          </motion.form>
        ) : (
          <motion.form
            key="login-otp-verify"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleVerifyOtp}
            className="space-y-4"
          >
            <div className="space-y-2 text-left">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">6-Digit Verification Code</label>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setError('');
                    setStatusMessage('');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Change email</span>
                </button>
              </div>

              <OtpDigitInput
                value={otpCode}
                onChange={setOtpCode}
                disabled={isSubmitting}
                hasError={Boolean(error)}
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              disabled={isSubmitting || otpCode.length !== 6}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Verify & Sign In</span>
                </>
              )}
            </motion.button>

            {cooldown > 0 && (
              <div className="h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                  style={{ width: `${(cooldown / 60) * 100}%` }}
                />
              </div>
            )}

            <div className="text-center">
              <button
                type="button"
                disabled={cooldown > 0 || isSubmitting}
                onClick={handleSendOtp}
                className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend 6-digit code'}</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthCardLayout>
  );
}
