import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Check, X, Shield, Briefcase, Users, Building, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../context/authStore';
import AuthInput from './AuthInput';
import AuthButton from './AuthButton';

// Validation helpers
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const getPasswordStrength = (password) => {
  const checks = {
    hasMinLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;

  return {
    checks,
    score,
    label: score <= 2 ? 'Weak' : score <= 3 ? 'Fair' : score <= 4 ? 'Good' : 'Strong',
    color: score <= 2 ? 'red' : score <= 3 ? 'yellow' : score <= 4 ? 'blue' : 'green',
  };
};

const PasswordStrengthIndicator = ({ password }) => {
  const strength = getPasswordStrength(password);

  if (!password) return null;

  const colors = {
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    blue: 'bg-blue-500',
    green: 'bg-emerald-500',
  };

  const textColors = {
    red: 'text-red-400',
    yellow: 'text-yellow-400',
    blue: 'text-blue-400',
    green: 'text-emerald-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-5"
    >
      {/* Strength Bar */}
      <div className="flex gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((level) => (
          <motion.div
            key={level}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: level * 0.1 }}
            className={`h-1 flex-1 rounded-full transition-colors ${level <= strength.score ? colors[strength.color] : 'bg-zinc-800'
              }`}
          />
        ))}
      </div>

      <p className={`text-xs font-medium ${textColors[strength.color]} mb-2`}>
        Password strength: {strength.label}
      </p>

      <div className="grid grid-cols-2 gap-1">
        {[
          { key: 'hasMinLength', label: '8+ chars' },
          { key: 'hasUppercase', label: 'Uppercase' },
          { key: 'hasLowercase', label: 'Lowercase' },
          { key: 'hasNumber', label: 'Number' },
        ].map((req) => (
          <div
            key={req.key}
            className={`flex items-center gap-1 text-xs ${strength.checks[req.key] ? 'text-emerald-400' : 'text-zinc-600'
              }`}
          >
            {strength.checks[req.key] ? (
              <Check size={12} />
            ) : (
              <X size={12} />
            )}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// Role Selection Component
const RoleSelector = ({ selectedRole, onSelectRole }) => {
  const roles = [
    {
      id: 'vendor',
      title: 'Vendor',
      description: 'Supply products & services',
      icon: Briefcase,
    },
    {
      id: 'procurement_officer',
      title: 'Procurement Officer',
      description: 'Manage procurement process',
      icon: Users,
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'Full system access',
      icon: Shield,
    },
  ];

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-zinc-400 mb-3 tracking-wide uppercase">
        Select Your Role
      </label>
      <div className="grid grid-cols-1 gap-3">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;

          return (
            <motion.button
              key={role.id}
              type="button"
              onClick={() => onSelectRole(role.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative flex items-center gap-4 p-4 rounded-2xl
                border transition-all duration-300
                ${isSelected
                  ? 'bg-white/10 border-white/50 shadow-[0_0_30px_rgba(255,255,255,0.1)]'
                  : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-600'
                }
              `}
            >
              <div className={`
                flex items-center justify-center w-12 h-12 rounded-xl
                ${isSelected ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-400'}
                transition-all duration-300
              `}>
                <Icon size={24} />
              </div>
              <div className="text-left flex-1">
                <p className={`font-semibold ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                  {role.title}
                </p>
                <p className="text-xs text-zinc-500">{role.description}</p>
              </div>
              {isSelected && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-6 h-6 rounded-full bg-white flex items-center justify-center"
                >
                  <Check size={14} className="text-black" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

const SignupForm = ({ onSwitchToLogin }) => {
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPasswordStrength, setShowPasswordStrength] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSubmitError(''); // Clear submit error on input change

    if (name === 'password') {
      setShowPasswordStrength(value.length > 0);
    }

    if (touched[name]) {
      validateField(name, value, name === 'confirmPassword' ? formData.password : undefined);
    }

    if (name === 'password' && touched.confirmPassword && formData.confirmPassword) {
      const confirmError = value !== formData.confirmPassword ? 'Passwords do not match' : '';
      setErrors((prev) => ({ ...prev, confirmPassword: confirmError }));
    }
  }, [touched, formData.password, formData.confirmPassword]);

  const handleRoleSelect = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    if (errors.role) {
      setErrors((prev) => ({ ...prev, role: '' }));
    }
  };

  const validateField = useCallback((name, value, password) => {
    let error = '';

    switch (name) {
      case 'fullName':
        if (!value) {
          error = 'Full name is required';
        } else if (value.length < 2) {
          error = 'Name must be at least 2 characters';
        }
        break;
      case 'companyName':
        if (!value) {
          error = 'Company name is required';
        } else if (value.length < 2) {
          error = 'Company name must be at least 2 characters';
        }
        break;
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
        } else {
          const strength = getPasswordStrength(value);
          if (strength.score < 3) {
            error = 'Password is too weak';
          }
        }
        break;
      case 'confirmPassword':
        if (!value) {
          error = 'Please confirm your password';
        } else if (value !== password) {
          error = 'Passwords do not match';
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
    validateField(name, value, name === 'confirmPassword' ? formData.password : undefined);
  }, [validateField, formData.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const fullNameValid = validateField('fullName', formData.fullName);
    const emailValid = validateField('email', formData.email);
    const passwordValid = validateField('password', formData.password);
    const confirmPasswordValid = validateField('confirmPassword', formData.confirmPassword, formData.password);

    // Validate company name only for vendors
    let companyNameValid = true;
    if (formData.role === 'vendor') {
      companyNameValid = validateField('companyName', formData.companyName);
    }

    let roleValid = true;
    if (!formData.role) {
      setErrors((prev) => ({ ...prev, role: 'Please select a role' }));
      roleValid = false;
    }

    setTouched({
      fullName: true,
      companyName: formData.role === 'vendor',
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (!fullNameValid || !emailValid || !passwordValid || !confirmPasswordValid || !roleValid || !companyNameValid) {
      return;
    }

    try {
      const response = await register(
        formData.fullName,
        formData.email,
        formData.password,
        formData.role,
        formData.companyName || null
      );

      // Show success message if email was sent
      if (response?.emailSent) {
        setSubmitError(''); // Clear any errors
        // Show success message (we'll use submitError state but with success styling)
        const successMessage = '✅ Registration successful! Notification sent to your email.';
        setSubmitError(successMessage);

        // Wait 2 seconds to show the message, then navigate
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        // Navigate immediately if no email sent
        navigate('/dashboard');
      }
    } catch (error) {
      setSubmitError(error.message || 'Registration failed. Please try again.');
    }
  };

  const isFieldValid = (name) => {
    return touched[name] && !errors[name] && formData[name];
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="text-center mb-8">
        <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">Create Account</h2>
        <p className="text-zinc-400 text-lg">Join ProcureSense AI today</p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Error/Success Message */}
        {submitError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg border flex items-start gap-3 ${submitError.startsWith('✅')
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
              }`}
          >
            <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${submitError.startsWith('✅') ? 'text-emerald-400' : 'text-red-400'
              }`} />
            <p className={`text-sm ${submitError.startsWith('✅') ? 'text-emerald-400' : 'text-red-400'
              }`}>{submitError}</p>
          </motion.div>
        )}

        <motion.div variants={itemVariants}>
          <AuthInput
            label="Full Name"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Your name"
            icon={User}
            error={touched.fullName ? errors.fullName : ''}
            success={isFieldValid('fullName')}
          />
        </motion.div>

        {/* Company Name - Only for Vendors */}
        {formData.role === 'vendor' && (
          <motion.div variants={itemVariants}>
            <AuthInput
              label="Company Name"
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Your company name"
              icon={Building}
              error={touched.companyName ? errors.companyName : ''}
              success={isFieldValid('companyName')}
            />
          </motion.div>
        )}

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
            autoComplete="new-email"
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
            placeholder="Set password"
            icon={Lock}
            autoComplete="new-password"
            error={touched.password ? errors.password : ''}
            success={isFieldValid('password')}
          />
        </motion.div>

        {showPasswordStrength && (
          <motion.div variants={itemVariants}>
            <PasswordStrengthIndicator password={formData.password} />
          </motion.div>
        )}

        <motion.div variants={itemVariants}>
          <AuthInput
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Confirm your password"
            icon={Lock}
            error={touched.confirmPassword ? errors.confirmPassword : ''}
            success={isFieldValid('confirmPassword')}
          />
        </motion.div>

        {/* Role Selection */}
        <motion.div variants={itemVariants}>
          <RoleSelector
            selectedRole={formData.role}
            onSelectRole={handleRoleSelect}
          />
          {errors.role && (
            <p className="text-red-400 text-sm mt-1">{errors.role}</p>
          )}
        </motion.div>

        {/* Terms */}
        <motion.p variants={itemVariants} className="text-sm text-zinc-500 mb-6">
          By signing up, you agree to our{' '}
          <a href="#" className="text-white hover:underline">Terms of Service</a>
          {' '}and{' '}
          <a href="#" className="text-white hover:underline">Privacy Policy</a>.
        </motion.p>

        {/* Submit Button */}
        <motion.div variants={itemVariants}>
          <AuthButton
            type="submit"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            Create Account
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
            window.dispatchEvent(new CustomEvent('google-signup'));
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

      {/* Switch to Login */}
      <motion.p
        variants={itemVariants}
        className="text-center mt-8 text-zinc-400"
      >
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-white hover:text-zinc-200 font-semibold transition-colors duration-300 underline underline-offset-4"
        >
          Sign in
        </button>
      </motion.p>
    </motion.div>
  );
};

export default SignupForm;
