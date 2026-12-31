import AuthCardLayout from '../components/auth/AuthCardLayout';
import EmailField, { EMAIL_REGEX } from '../components/auth/EmailField';
import OtpDigitInput from '../components/auth/OtpDigitInput';
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Lock,
  User,
  Building,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  Mail,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const EDUCATION_OPTIONS = [
  { value: 'Undergraduate', label: 'Undergraduate', hint: 'B.Tech / B.Sc / Bachelors' },
  { value: 'Graduate', label: 'Graduate', hint: 'M.Tech / MS / Masters' },
  { value: 'PhD', label: 'Doctorate / PhD', hint: 'Research & Academic' },
  { value: 'Bootcamp', label: 'Bootcamp / Self-Taught', hint: 'Portfolio & Applied' },
];

const STEPS = [
  { id: 'profile', label: 'Account Details' },
  { id: 'security', label: 'Password' },
  { id: 'verify-otp', label: 'Verify Email' },
];

export default function Register() {
  const { register, sendEmailOtp, verifyEmailOtp } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'STUDENT',
    educationLevel: 'Undergraduate',
    companyName: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [step, setStep] = useState('profile'); // 'profile' | 'security' | 'verify-otp'
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const passwordChecks = [
    { label: '8+ chars', valid: formData.password.length >= 8 },
    { label: 'Uppercase', valid: /[A-Z]/.test(formData.password) },
    { label: 'Lowercase', valid: /[a-z]/.test(formData.password) },
    { label: 'Number', valid: /\d/.test(formData.password) },
    { label: 'Symbol', valid: /[@$!%*?&#^()_+\-=[\]{}|;:,.<>]/.test(formData.password) },
  ];

  const passwordScore = passwordChecks.filter((c) => c.valid).length;
  const strengthMeta = [
    { label: 'Required', barClass: 'bg-slate-700', textClass: 'text-slate-400' },
    { label: 'Weak', barClass: 'bg-red-500', textClass: 'text-red-400' },
    { label: 'Fair', barClass: 'bg-amber-500', textClass: 'text-amber-400' },
    { label: 'Good', barClass: 'bg-yellow-400', textClass: 'text-yellow-400' },
    { label: 'Strong', barClass: 'bg-cyan-400', textClass: 'text-cyan-400' },
    { label: 'Excellent', barClass: 'bg-emerald-500', textClass: 'text-emerald-400' },
  ][passwordScore];

  const isNameValid = formData.fullName.trim().length >= 2;
  const isEmailValid = EMAIL_REGEX.test(formData.email.trim());
  const isCompanyValid = formData.role !== 'RECRUITER' || formData.companyName.trim().length >= 2;
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === formData.password;

  const currentStepIndex = STEPS.findIndex((s) => s.id === step);

  const getPostRegisterDestination = () =>
    formData.role === 'RECRUITER' ? '/recruiter/dashboard' : '/onboarding';

  const handleContinueToSecurity = (e) => {
    e.preventDefault();
    setError('');

    if (!isNameValid) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isCompanyValid) {
      setError('Please enter your company name.');
      return;
    }
    setStep('security');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!passwordChecks.every((c) => c.valid)) {
      setError('Please satisfy all 5 password requirements before continuing.');
      return;
    }
    if (confirmPassword !== formData.password) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await register(formData);
      setStep('verify-otp');
      setCooldown(60);
      setStatusMessage(`A 6-digit verification code has been sent to ${formData.email}.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Please enter all 6 digits from your verification email.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyEmailOtp(formData.email, otpCode.trim(), 'VERIFY_EMAIL');
      navigate(getPostRegisterDestination(), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setStatusMessage('');
    setIsSubmitting(true);
    try {
      await sendEmailOtp(formData.email, 'VERIFY_EMAIL');
      setCooldown(60);
      setStatusMessage(`A fresh 6-digit verification code has been sent to ${formData.email}.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to resend verification code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerStepper = (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-1.5 bg-slate-950/80 border border-slate-800 rounded-xl p-1">
        {STEPS.map((s, idx) => {
          const isActive = idx === currentStepIndex;
          const isDone = idx < currentStepIndex;
          const canJumpBack = idx === 0 && step === 'security';
          return (
            <button
              key={s.id}
              type="button"
              disabled={!canJumpBack}
              onClick={() => canJumpBack && setStep('profile')}
              className={`relative py-2 px-2 rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all ${
                isActive
                  ? 'text-white'
                  : isDone
                  ? 'text-emerald-400 hover:bg-slate-900'
                  : 'text-slate-500'
              } ${canJumpBack ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {isActive && (
                <motion.div
                  layoutId="registerStepPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-indigo-600 rounded-lg shadow-md"
                />
              )}
              <span
                className={`relative z-10 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  isActive
                    ? 'bg-white/20'
                    : isDone
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {isDone ? '✓' : idx + 1}
              </span>
              <span className="relative z-10 truncate">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <AuthCardLayout
      maxWidth="max-w-lg"
      title={
        step === 'verify-otp'
          ? 'Verify Your Email'
          : step === 'security'
          ? 'Secure Your Account'
          : 'Create Your Account'
      }
      subtitle={
        step === 'verify-otp'
          ? 'Enter the 6-digit verification code sent to your inbox'
          : step === 'security'
          ? 'Create a strong password to protect your account'
          : 'Set up your profile in a few quick steps'
      }
      headerExtra={headerStepper}
      error={error}
      statusMessage={statusMessage}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300 transition">
            Sign In
          </Link>
        </>
      }
    >
      <AnimatePresence mode="wait">
        {step === 'profile' && (
          <motion.form
            key="step-profile"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleContinueToSecurity}
            className="space-y-4 text-left"
          >
            {/* Interactive Account Type Segmented Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Account Type</label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'STUDENT',
                    title: 'Student',
                    desc: 'Learn, practice & apply',
                    icon: GraduationCap,
                  },
                  {
                    id: 'RECRUITER',
                    title: 'Recruiter',
                    desc: 'Hire top engineering talent',
                    icon: Building,
                  },
                ].map((roleOption) => {
                  const Icon = roleOption.icon;
                  const active = formData.role === roleOption.id;
                  return (
                    <motion.button
                      key={roleOption.id}
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        setError('');
                        setFormData({ ...formData, role: roleOption.id });
                      }}
                      className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-indigo-500/80 bg-indigo-600/15 shadow-lg shadow-indigo-600/10'
                          : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2 rounded-lg shrink-0 transition-colors ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white">{roleOption.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">{roleOption.desc}</p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Full Name */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Full Name</label>
                {isNameValid && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[11px] text-emerald-400 flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Looks good
                  </motion.span>
                )}
              </div>
              <div className="relative group">
                <User className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Alex Mercer"
                  className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
              </div>
            </div>

            {/* Email Address with Quick Domain Suggestions */}
            <EmailField
              value={formData.email}
              onChange={(email) => setFormData({ ...formData, email })}
              placeholder="alex@gmail.com"
            />

            {/* Role-Specific Field */}
            <AnimatePresence mode="wait">
              {formData.role === 'STUDENT' ? (
                <motion.div
                  key="student-fields"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-1.5"
                >
                  <label className="text-xs font-medium text-slate-300">Education Level</label>
                  <div className="grid grid-cols-2 gap-2">
                    {EDUCATION_OPTIONS.map((opt) => {
                      const selected = formData.educationLevel === opt.value;
                      return (
                        <motion.button
                          key={opt.value}
                          type="button"
                          whileTap={{ scale: 0.985 }}
                          onClick={() => setFormData({ ...formData, educationLevel: opt.value })}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            selected
                              ? 'bg-indigo-600/15 border-indigo-500/80 text-white'
                              : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-semibold">{opt.label}</p>
                            {selected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">{opt.hint}</p>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="recruiter-fields"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-1.5"
                >
                  <label className="text-xs font-medium text-slate-300">Company Name</label>
                  <div className="relative group">
                    <Building className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      placeholder="Acme Tech Innovations"
                      className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Continue to Password</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.form>
        )}

        {step === 'security' && (
          <motion.form
            key="step-security"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-4 text-left"
          >
            {/* Compact Profile Recap */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950/75 border border-slate-800 text-xs">
              <div className="min-w-0">
                <p className="font-medium text-white truncate">
                  {formData.fullName} ·{' '}
                  <span className="text-indigo-400">
                    {formData.role === 'RECRUITER' ? formData.companyName : formData.educationLevel}
                  </span>
                </p>
                <p className="text-[11px] text-slate-400 truncate">{formData.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('profile');
                }}
                className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 shrink-0 cursor-pointer"
              >
                Edit
              </button>
            </div>

            {/* Password Input + Strength Meter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <span className={`text-[11px] font-semibold ${strengthMeta.textClass}`}>
                  {strengthMeta.label}
                </span>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Create a strong password"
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

              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((segment) => (
                  <div
                    key={segment}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      passwordScore >= segment ? strengthMeta.barClass : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {passwordChecks.map((check) => (
                  <span
                    key={check.label}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border transition-colors ${
                      check.valid
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="w-2.5 h-2.5 shrink-0" />
                    <span>{check.label}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Confirm Password</label>
                {confirmPassword.length > 0 && (
                  <span
                    className={`text-[11px] font-medium ${
                      passwordsMatch ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {passwordsMatch ? 'Passwords match' : 'Does not match'}
                  </span>
                )}
              </div>
              <div className="relative group">
                <ShieldCheck className="w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors absolute left-3.5 top-3" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full bg-slate-950/85 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('profile');
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-medium bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                disabled={isSubmitting}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Create Account</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.form>
        )}

        {step === 'verify-otp' && (
          <motion.form
            key="step-otp"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleVerifyOtp}
            className="space-y-5 text-left"
          >
            <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-indigo-600/15 border border-indigo-500/30 text-indigo-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Verification code sent to</p>
                  <p className="text-xs font-semibold text-white truncate">{formData.email}</p>
                </div>
              </div>
              <span className="text-[10px] px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                10 min TTL
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Enter 6-Digit Email OTP</label>
                <span className="text-[11px] text-slate-500">Paste supported</span>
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
                  <span>Verify & Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>

            <div className="space-y-2 pt-1">
              {cooldown > 0 && (
                <div className="h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                    style={{ width: `${(cooldown / 60) * 100}%` }}
                  />
                </div>
              )}
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={cooldown > 0 || isSubmitting}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 transition cursor-pointer disabled:cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(getPostRegisterDestination(), { replace: true })}
                  className="text-slate-400 hover:text-slate-200 transition cursor-pointer"
                >
                  Verify later →
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthCardLayout>
  );
}
