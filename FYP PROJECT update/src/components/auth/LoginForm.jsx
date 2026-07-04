import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, Zap, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';
import AuthInput from './AuthInput';
import AuthButton from './AuthButton';

// Validation helpers
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const LoginForm = ({ onSwitchToSignup, onForgotPassword }) => {
  const navigate = useNavigate();
  const { login, loading, error: authError } = useAuthStore();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitError(''); // Clear submit error on input change

    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched]);

  const validateField = useCallback((name, value) => {
    let error = '';

    switch (name) {
      case 'email':
        if (!value) {
          error = 'Email is required';
        } else if (!validateEmail(value)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'password':
        if (!value) {
          error = 'Password is required';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters';
        }
        break;
      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
    return !error;
  }, []);

  const handleBlur = useCallback((e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
  }, [validateField]);

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Prevent multiple submissions
    if (isSubmitting) {
      return false;
    }

    setSubmitError('');
    setIsSubmitting(true);

    const emailValid = validateField('email', formData.email);
    const passwordValid = validateField('password', formData.password);

    setTouched({ email: true, password: true });

    if (!emailValid || !passwordValid) {
      setIsSubmitting(false);
      return false;
    }

    try {
      const user = await login(formData.email, formData.password);
      // Only navigate on successful login
      if (user) {
        setTimeout(() => navigate('/dashboard'), 100);
      }
    } catch (error) {
      const errorMsg = error.message || 'Login failed. Please check your credentials.';
      console.log('Setting error:', errorMsg);
      setSubmitError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }

    return false;
  };

  const handleButtonClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleSubmit(e);
  };

  const isFieldValid = (name) => {
    return touched[name] && !errors[name] && formData[name];
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      key="login-form"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">Welcome Back</h2>
        <p className="text-zinc-400 text-lg">Sign in to your account to continue</p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} autoComplete="off" noValidate>
        {/* Error Message */}
        <AnimatePresence mode="wait">
          {submitError && (
            <motion.div
              key="error-message"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="mb-6 p-4 rounded-xl bg-red-500/20 border-2 border-red-500/50 backdrop-blur-sm flex items-start gap-3 shadow-lg"
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-300 font-medium">{submitError}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={itemVariants}>
          <AuthInput
            label="Email Address"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Your email address"
            icon={Mail}
            autoComplete="username"
            error={touched.email ? errors.email : ''}
            success={isFieldValid('email')}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <AuthInput
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Your password"
            icon={Lock}
            autoComplete="current-password"
            error={touched.password ? errors.password : ''}
            success={isFieldValid('password')}
          />
        </motion.div>

        {/* Forgot Password */}
        <motion.div variants={itemVariants} className="flex justify-end mb-8">
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-sm text-zinc-400 hover:text-white font-medium transition-colors duration-300"
          >
            Forgot password?
          </button>
        </motion.div>

        {/* Submit Button */}
        <motion.div variants={itemVariants}>
          <AuthButton
            type="button"
            onClick={handleButtonClick}
            loading={isSubmitting || loading}
            disabled={isSubmitting || loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            Sign In
          </AuthButton>
        </motion.div>
      </form>

      {/* Divider */}
      <motion.div
        variants={itemVariants}
        className="flex items-center gap-4 my-8"
      >
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
        <span className="text-sm text-zinc-500 uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
      </motion.div>

      {/* Google Sign-In */}
      <motion.div variants={itemVariants}>
        <button
          type="button"
          onClick={() => {
            // Google OAuth will be triggered here
            window.dispatchEvent(new CustomEvent('google-login'));
          }}
          className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-all duration-300 shadow-sm hover:shadow-md border border-gray-200"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>Continue with Google</span>
        </button>
      </motion.div>

      {/* Switch to Signup */}
      <motion.p
        variants={itemVariants}
        className="text-center mt-10 text-zinc-400"
      >
        Don't have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="text-white hover:text-zinc-200 font-semibold transition-colors duration-300 underline underline-offset-4"
        >
          Create account
        </button>
      </motion.p>
    </motion.div>
  );
};

export default LoginForm;
