import { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

const AuthInput = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  success,
  icon: Icon,
  disabled = false,
  autoComplete = 'off',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const uniqueId = useId(); // Generate unique ID for each input instance

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const inputId = `${name}-${uniqueId}`; // Create unique ID combining name and uniqueId

  return (
    <motion.div
      className="w-full mb-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-400 mb-2 tracking-wide uppercase"
        >
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors z-10">
            <Icon size={18} />
          </div>
        )}
        <input
          id={inputId}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur && onBlur(e);
          }}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          autoComplete={autoComplete}
          className={`
            w-full px-4 py-4 rounded-2xl
            ${Icon ? 'pl-12' : 'pl-4'}
            ${isPassword ? 'pr-12' : success ? 'pr-10' : 'pr-4'}
            bg-zinc-900/50 backdrop-blur-xl
            border transition-all duration-500
            text-white placeholder-zinc-600
            outline-none font-light tracking-wide
            ${error
              ? 'border-red-500/50 focus:border-red-500 focus:shadow-[0_0_30px_rgba(239,68,68,0.2)]'
              : success
                ? 'border-emerald-500/50 focus:border-emerald-400 focus:shadow-[0_0_30px_rgba(16,185,129,0.2)]'
                : isFocused
                  ? 'border-white/60 shadow-[0_0_40px_rgba(255,255,255,0.15)]'
                  : 'border-zinc-800 hover:border-zinc-600'
            }
            ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
          `}
        />

        {/* Futuristic glow effect */}
        {isFocused && !error && !success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-white/5 via-white/10 to-white/5 blur-xl"
          />
        )}

        {/* Password Toggle */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors duration-300"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}

        {/* Success Icon */}
        {success && !isPassword && (
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400"
          >
            <Check size={18} />
          </motion.div>
        )}
      </div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -5, height: 0 }}
            className="flex items-center gap-1.5 mt-2 text-red-400 text-sm"
          >
            <AlertCircle size={14} />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AuthInput;
