import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, ShieldCheck, RefreshCw, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { authService } from '../../services/authService';

const stepLabels = ['Verify Email', 'Verify Code', 'Reset Password'];

const getPasswordStrength = (value) => {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[!@#$%^&*(),.?":{}|<>\[\]\\\-_+=~`;/]/.test(value)) score += 1;

  if (score <= 1) return { label: 'Weak', color: 'bg-red-500', percent: 33 };
  if (score <= 3) return { label: 'Medium', color: 'bg-amber-400', percent: 66 };
  return { label: 'Strong', color: 'bg-emerald-500', percent: 100 };
};

const validateStrongPassword = (value) => {
  return (
    value.length >= 8
    && /[A-Z]/.test(value)
    && /[0-9]/.test(value)
    && /[!@#$%^&*(),.?":{}|<>\[\]\\\-_+=~`;/]/.test(value)
  );
};

const ForgotPasswordFlow = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(3);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => setTimerSeconds((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  useEffect(() => {
    if (!successMessage || !successMessage.includes('updated successfully')) return;
    if (redirectCountdown <= 0) {
      navigate('/login');
      return;
    }

    const timeout = setTimeout(() => setRedirectCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timeout);
  }, [successMessage, redirectCountdown, navigate]);

  useEffect(() => {
    if (step === 3 && !resetToken) {
      navigate('/login');
    }
  }, [step, resetToken, navigate]);

  const isEmailValid = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), [email]);
  const otpValue = otpDigits.join('');
  const canVerifyOtp = otpValue.length === 6 && /^\d{6}$/.test(otpValue);

  const passwordStrength = getPasswordStrength(newPassword);
  const isPasswordValid = validateStrongPassword(newPassword);
  const canResetPassword = isPasswordValid && newPassword === confirmPassword && !!resetToken;

  const formatTimer = (value) => {
    const safe = Math.max(0, value);
    const min = String(Math.floor(safe / 60)).padStart(2, '0');
    const sec = String(safe % 60).padStart(2, '0');
    return `${min}:${sec}`;
  };

  const handleVerifyEmail = async (isResend = false) => {
    if (!isEmailValid) {
      setErrorMessage('Enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await authService.verifyForgotPasswordEmail(email, isResend);
      setMaskedEmail(response.maskedEmail || email);
      setTimerSeconds(Number(response.expiresInSeconds || 600));
      setStep(2);

      if (isResend) {
        setResendCount((prev) => prev + 1);
        setOtpDigits(['', '', '', '', '', '']);
        otpRefs.current[0]?.focus();
      }

      setSuccessMessage(response.message || "If this email is registered, you'll receive a verification code.");
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.response?.data?.error || 'Unable to send verification code right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const next = [...otpDigits];
    next[index] = value;
    setOtpDigits(next);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    const pasted = event.clipboardData.getData('text').trim();
    if (!/^\d{6}$/.test(pasted)) return;

    const values = pasted.split('');
    setOtpDigits(values);
    otpRefs.current[5]?.focus();
  };

  const handleVerifyOtp = async () => {
    if (!canVerifyOtp) {
      setErrorMessage('Enter the 6-digit code.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await authService.verifyForgotPasswordOtp(email, otpValue);
      setResetToken(response.resetToken || '');
      setStep(3);
      setSuccessMessage('Code verified. Set your new password.');
    } catch (error) {
      const remaining = error.response?.data?.attemptsRemaining;
      const base = error.response?.data?.error || 'Invalid verification code.';
      setErrorMessage(remaining >= 0 ? `${base}${remaining > 0 ? ` ${remaining} attempts left.` : ''}` : base);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    if (!canResetPassword) {
      setErrorMessage('Please complete all password requirements and matching fields.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await authService.resetForgotPassword(resetToken, newPassword, confirmPassword);
      setSuccessMessage(response.message || 'Your password has been updated successfully.');
      setRedirectCountdown(Number(response.redirectInSeconds || 3));
      setResetToken('');
    } catch (error) {
      setErrorMessage(error.response?.data?.error || 'Failed to reset password. Please restart the flow.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  const panelVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-5">
          <ShieldCheck className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Forgot Password</h2>
        <p className="text-zinc-400">Enter your registered email to recover your account securely.</p>
      </div>

      <div className="mb-6">
        <p className="text-sm text-zinc-400 mb-3">Step {step} of 3</p>
        <div className="grid grid-cols-3 gap-2">
          {stepLabels.map((label, index) => {
            const active = step >= index + 1;
            return (
              <div
                key={label}
                className={`text-xs text-center rounded-lg py-2 border ${active ? 'border-white/70 text-white bg-white/10' : 'border-zinc-800 text-zinc-500 bg-black/20'}`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" variants={panelVariants} initial="initial" animate="animate" exit="exit" className="space-y-4">
            <label className="block text-sm font-semibold text-zinc-300">Enter your registered email address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-white"
                placeholder="you@example.com"
              />
            </div>
            <button
              type="button"
              onClick={() => handleVerifyEmail(false)}
              disabled={!isEmailValid || isSubmitting}
              className="w-full py-3 rounded-xl bg-white text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Verify Email
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" variants={panelVariants} initial="initial" animate="animate" exit="exit" className="space-y-4">
            <p className="text-zinc-300 text-sm">A 6-digit code has been sent to <span className="text-white font-medium">{maskedEmail || maskEmail(email)}</span></p>

            <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(event) => handleOtpChange(index, event.target.value)}
                  onKeyDown={(event) => handleOtpKeyDown(index, event)}
                  className="w-full text-center py-3 rounded-xl bg-black/50 border border-zinc-800 text-white text-lg focus:outline-none focus:border-white"
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Code expires in <span className="text-white font-semibold">{formatTimer(timerSeconds)}</span></span>
              <button
                type="button"
                onClick={() => handleVerifyEmail(true)}
                disabled={timerSeconds > 0 || resendCount >= 3 || isSubmitting}
                className="text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Resend Code ({Math.max(0, 3 - resendCount)} left)
              </button>
            </div>

            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={!canVerifyOtp || isSubmitting}
              className="w-full py-3 rounded-xl bg-white text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Verify Code
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" variants={panelVariants} initial="initial" animate="animate" exit="exit" className="space-y-4">
            {!resetToken ? (
              <div className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-red-300 text-sm">
                Invalid reset session. Please restart from email verification.
              </div>
            ) : null}

            <div>
              <label className="block text-sm font-semibold text-zinc-300 mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="w-full pl-12 pr-12 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-white"
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-300 mb-2">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full pl-12 pr-12 py-3 bg-black/50 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-white"
                  placeholder="Confirm password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-zinc-800 bg-black/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-zinc-300">Password strength</span>
                <span className="text-xs text-zinc-400">{passwordStrength.label}</span>
              </div>
              <div className="w-full h-2 rounded bg-zinc-800 overflow-hidden">
                <div className={`h-full ${passwordStrength.color}`} style={{ width: `${passwordStrength.percent}%` }} />
              </div>
              <ul className="text-xs text-zinc-400 mt-3 space-y-1">
                <li className={newPassword.length >= 8 ? 'text-emerald-400' : ''}>Minimum 8 characters</li>
                <li className={/[A-Z]/.test(newPassword) ? 'text-emerald-400' : ''}>At least 1 uppercase letter</li>
                <li className={/[0-9]/.test(newPassword) ? 'text-emerald-400' : ''}>At least 1 number</li>
                <li className={/[!@#$%^&*(),.?":{}|<>\[\]\\\-_+=~`;/]/.test(newPassword) ? 'text-emerald-400' : ''}>At least 1 special character</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={handleResetPassword}
              disabled={!canResetPassword || isSubmitting}
              className="w-full py-3 rounded-xl bg-white text-black font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Reset Password
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {errorMessage && (
          <motion.div
            key="forgot-error"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-sm flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {successMessage && (
          <motion.div
            key="forgot-success"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-5 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-sm flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              {successMessage}
              {successMessage.includes('updated successfully') ? ` Redirecting to login in ${redirectCountdown}s...` : ''}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={handleBackToLogin}
        className="mt-7 text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back to login
      </button>
    </motion.div>
  );
};

function maskEmail(email) {
  const safe = String(email || '').trim().toLowerCase();
  const [name, domain] = safe.split('@');
  if (!name || !domain) return '****';
  return `${name.slice(0, 2)}${'*'.repeat(Math.max(1, name.length - 2))}@${domain}`;
}

export default ForgotPasswordFlow;
