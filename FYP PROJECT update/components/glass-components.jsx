'use client';

import React from 'react';
import { motion } from 'framer-motion';

// GlassContainer - Base container with glassmorphism effect
export const GlassContainer = React.forwardRef(
  (
    {
      children,
      className = '',
      variant = 'default',
      intensity = 'medium',
      animated = true,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      default: 'from-white/15 to-white/5 border-white/20',
      dark: 'from-black/30 to-black/10 border-white/20',
      light: 'from-white/30 to-white/10 border-white/40',
      subtle: 'from-white/5 to-white/2 border-white/10',
    };

    const intensityStyles = {
      low: 'backdrop-blur-sm',
      medium: 'backdrop-blur-md',
      high: 'backdrop-blur-2xl',
    };

    const baseClasses = `
      rounded-2xl
      bg-gradient-to-br
      border
      ${variantStyles[variant]}
      ${intensityStyles[intensity]}
      transition-all duration-300
    `;

    const Component = animated ? motion.div : 'div';

    const animationProps = animated
      ? {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          whileHover: { y: -4 },
          transition: { duration: 0.4 },
        }
      : {};

    return (
      <Component
        ref={ref}
        className={`${baseClasses} ${className}`}
        {...animationProps}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

GlassContainer.displayName = 'GlassContainer';

// GlassBadge - Small badge component
export const GlassBadge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-white/20 text-white',
    success: 'bg-green-500/20 text-green-200',
    warning: 'bg-yellow-500/20 text-yellow-200',
    error: 'bg-red-500/20 text-red-200',
    info: 'bg-blue-500/20 text-blue-200',
  };

  return (
    <motion.span
      whileHover={{ scale: 1.05 }}
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border border-white/20 transition-all ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  );
};

// GlassButton - Interactive button component
export const GlassButton = React.forwardRef(
  (
    {
      children,
      variant = 'default',
      size = 'md',
      fullWidth = false,
      disabled = false,
      onClick,
      className = '',
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      default: 'bg-white/10 hover:bg-white/20 text-white border-white/20',
      primary: 'bg-white/25 hover:bg-white/35 text-white border-white/30',
      ghost: 'hover:bg-white/10 text-white border-white/0',
      solid: 'bg-white text-black hover:bg-white/90 border-white',
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    return (
      <motion.button
        ref={ref}
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.98 } : {}}
        disabled={disabled}
        onClick={onClick}
        className={`
          rounded-lg
          backdrop-blur-md
          border
          font-medium
          transition-all
          duration-200
          disabled:opacity-50
          disabled:cursor-not-allowed
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

GlassButton.displayName = 'GlassButton';

// GlassInput - Text input component
export const GlassInput = React.forwardRef(
  ({ className = '', placeholder, ...props }, ref) => (
    <motion.input
      ref={ref}
      whileFocus={{ scale: 1.02 }}
      type="text"
      placeholder={placeholder}
      className={`
        w-full
        bg-white/10
        border
        border-white/20
        rounded-lg
        px-4
        py-2
        text-white
        placeholder-gray-400
        backdrop-blur-md
        focus:outline-none
        focus:ring-2
        focus:ring-white/30
        focus:border-white/40
        transition-all
        ${className}
      `}
      {...props}
    />
  )
);

GlassInput.displayName = 'GlassInput';

// GlassProgressBar - Animated progress bar
export const GlassProgressBar = ({ value = 0, max = 100, animated = true }) => {
  const percentage = (value / max) * 100;

  return (
    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: animated ? 1.5 : 0.3, ease: 'easeOut' }}
        className="h-full bg-gradient-to-r from-white/70 to-white/40 rounded-full"
      />
    </div>
  );
};

// GlassStatCard - Statistics card component
export const GlassStatCard = ({ label, value, change, icon: Icon }) => {
  return (
    <GlassContainer variant="default" className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-white mt-2">{value}</p>
          {change && (
            <p className="text-xs text-gray-300 mt-1">
              <span className="text-green-400">+{change}%</span> vs last period
            </p>
          )}
        </div>
        {Icon && (
          <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
            <Icon size={24} className="text-white/60" />
          </div>
        )}
      </div>
    </GlassContainer>
  );
};

// GlassCard - Enhanced card component
export const GlassCard = ({ title, subtitle, children, className = '', ...props }) => {
  return (
    <GlassContainer className={`p-6 ${className}`} {...props}>
      {title && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </GlassContainer>
  );
};

// GlassPanel - Full panel container
export const GlassPanel = ({ children, className = '' }) => (
  <GlassContainer
    variant="dark"
    intensity="medium"
    className={`p-8 ${className}`}
  >
    {children}
  </GlassContainer>
);

// GlassSkeleton - Loading skeleton
export const GlassSkeleton = ({ width = 'w-full', height = 'h-6' }) => (
  <motion.div
    animate={{ opacity: [0.5, 1, 0.5] }}
    transition={{ duration: 1.5, repeat: Infinity }}
    className={`${width} ${height} bg-white/10 rounded-lg`}
  />
);

// GlassGrid - Grid layout with glass cards
export const GlassGrid = ({ children, columns = 3, gap = 6 }) => (
  <div className={`grid grid-cols-${columns} gap-${gap}`}>{children}</div>
);

export default {
  GlassContainer,
  GlassBadge,
  GlassButton,
  GlassInput,
  GlassProgressBar,
  GlassStatCard,
  GlassCard,
  GlassPanel,
  GlassSkeleton,
  GlassGrid,
};
