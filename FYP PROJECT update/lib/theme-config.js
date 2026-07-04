// Advanced Theme Configuration for Glassmorphism Dashboard
// Provides theme customization options and preset themes

export const GLASS_THEMES = {
  // Monochrome Dark (Default)
  dark: {
    name: 'Dark Monochrome',
    palette: {
      background: 'from-black via-gray-900 to-black',
      glass: {
        light: 'from-white/15 to-white/5',
        medium: 'from-white/20 to-white/10',
        dark: 'from-black/30 to-black/10',
        subtle: 'from-white/5 to-white/2',
      },
      border: 'rgba(255, 255, 255, 0.2)',
      text: {
        primary: 'text-white',
        secondary: 'text-gray-300',
        tertiary: 'text-gray-500',
        muted: 'text-gray-600',
      },
      hover: 'hover:bg-white/10 hover:border-white/30',
      shadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      blur: {
        low: 'backdrop-blur-sm',
        medium: 'backdrop-blur-md',
        high: 'backdrop-blur-2xl',
      },
    },
    animation: {
      duration: 0.6,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      stagger: 0.1,
    },
  },

  // Light Monochrome (Inverted)
  light: {
    name: 'Light Monochrome',
    palette: {
      background: 'from-white via-gray-50 to-gray-100',
      glass: {
        light: 'from-white/40 to-white/30',
        medium: 'from-white/50 to-white/40',
        dark: 'from-gray-100/50 to-gray-50/50',
        subtle: 'from-white/20 to-white/10',
      },
      border: 'rgba(0, 0, 0, 0.15)',
      text: {
        primary: 'text-gray-900',
        secondary: 'text-gray-700',
        tertiary: 'text-gray-500',
        muted: 'text-gray-400',
      },
      hover: 'hover:bg-white/20 hover:border-black/30',
      shadow: '0 8px 32px rgba(0, 0, 0, 0.05)',
      blur: {
        low: 'backdrop-blur-sm',
        medium: 'backdrop-blur-md',
        high: 'backdrop-blur-2xl',
      },
    },
    animation: {
      duration: 0.6,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      stagger: 0.1,
    },
  },

  // Professional Dark (Enhanced Contrast)
  professional: {
    name: 'Professional Dark',
    palette: {
      background: 'from-slate-950 via-slate-900 to-slate-950',
      glass: {
        light: 'from-white/20 to-white/8',
        medium: 'from-white/25 to-white/12',
        dark: 'from-slate-900/40 to-slate-900/15',
        subtle: 'from-white/8 to-white/3',
      },
      border: 'rgba(255, 255, 255, 0.25)',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-200',
        tertiary: 'text-slate-400',
        muted: 'text-slate-600',
      },
      hover: 'hover:bg-white/15 hover:border-white/35',
      shadow: '0 12px 40px rgba(0, 0, 0, 0.2)',
      blur: {
        low: 'backdrop-blur-sm',
        medium: 'backdrop-blur-lg',
        high: 'backdrop-blur-3xl',
      },
    },
    animation: {
      duration: 0.5,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      stagger: 0.08,
    },
  },

  // Minimal (Reduced Opacity)
  minimal: {
    name: 'Minimal Glass',
    palette: {
      background: 'from-black via-gray-950 to-black',
      glass: {
        light: 'from-white/10 to-white/2',
        medium: 'from-white/12 to-white/4',
        dark: 'from-black/20 to-black/5',
        subtle: 'from-white/3 to-white/1',
      },
      border: 'rgba(255, 255, 255, 0.15)',
      text: {
        primary: 'text-white',
        secondary: 'text-gray-400',
        tertiary: 'text-gray-600',
        muted: 'text-gray-700',
      },
      hover: 'hover:bg-white/8 hover:border-white/25',
      shadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
      blur: {
        low: 'backdrop-blur-sm',
        medium: 'backdrop-blur-md',
        high: 'backdrop-blur-xl',
      },
    },
    animation: {
      duration: 0.7,
      easing: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
      stagger: 0.12,
    },
  },

  // Bold (Maximum Opacity)
  bold: {
    name: 'Bold Glass',
    palette: {
      background: 'from-black via-slate-900 to-black',
      glass: {
        light: 'from-white/25 to-white/12',
        medium: 'from-white/30 to-white/15',
        dark: 'from-black/40 to-black/20',
        subtle: 'from-white/12 to-white/6',
      },
      border: 'rgba(255, 255, 255, 0.3)',
      text: {
        primary: 'text-white',
        secondary: 'text-gray-100',
        tertiary: 'text-gray-300',
        muted: 'text-gray-500',
      },
      hover: 'hover:bg-white/20 hover:border-white/40',
      shadow: '0 16px 48px rgba(0, 0, 0, 0.25)',
      blur: {
        low: 'backdrop-blur-md',
        medium: 'backdrop-blur-2xl',
        high: 'backdrop-blur-3xl',
      },
    },
    animation: {
      duration: 0.5,
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      stagger: 0.1,
    },
  },
};

// Component size presets
export const COMPONENT_SIZES = {
  card: {
    padding: 'p-6',
    roundness: 'rounded-2xl',
    gap: 'gap-4',
  },
  button: {
    sm: { padding: 'px-3 py-1.5', textSize: 'text-sm', roundness: 'rounded-md' },
    md: { padding: 'px-4 py-2', textSize: 'text-base', roundness: 'rounded-lg' },
    lg: { padding: 'px-6 py-3', textSize: 'text-lg', roundness: 'rounded-lg' },
    xl: { padding: 'px-8 py-4', textSize: 'text-xl', roundness: 'rounded-xl' },
  },
  input: {
    sm: { padding: 'px-3 py-1.5', textSize: 'text-sm' },
    md: { padding: 'px-4 py-2', textSize: 'text-base' },
    lg: { padding: 'px-5 py-3', textSize: 'text-lg' },
  },
};

// Animation presets
export const ANIMATION_PRESETS = {
  slideIn: {
    initial: { opacity: 0, x: -30 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.6 },
  },
  slideUp: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  },
  slideDown: {
    initial: { opacity: 0, y: -30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  },
  slideRight: {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.6 },
  },
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.6 },
  },
  scaleUp: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.5, type: 'spring' },
  },
  zoomIn: {
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.4, type: 'spring', stiffness: 100 },
  },
  rotateIn: {
    initial: { opacity: 0, rotate: -10 },
    animate: { opacity: 1, rotate: 0 },
    transition: { duration: 0.6 },
  },
};

// Hover animations
export const HOVER_ANIMATIONS = {
  lift: {
    whileHover: { y: -8 },
    transition: { type: 'spring', stiffness: 400 },
  },
  scale: {
    whileHover: { scale: 1.05 },
    whileTap: { scale: 0.98 },
    transition: { type: 'spring', stiffness: 500 },
  },
  glow: {
    whileHover: { boxShadow: '0 0 30px rgba(255,255,255,0.3)' },
    transition: { duration: 0.3 },
  },
  shadow: {
    whileHover: { boxShadow: '0 20px 40px rgba(0,0,0,0.3)' },
    transition: { duration: 0.3 },
  },
  rotate: {
    whileHover: { rotate: 5 },
    transition: { type: 'spring', stiffness: 300 },
  },
  bounce: {
    whileHover: { y: -4 },
    whileTap: { y: 0 },
    transition: { type: 'spring', stiffness: 600, damping: 10 },
  },
};

// Easing functions
export const EASING = {
  smooth: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  smooth: 'cubic-bezier(0.42, 0, 0.58, 1)',
  elasticOut: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

// Spacing scale
export const SPACING = {
  xs: '0.25rem', // 4px
  sm: '0.5rem', // 8px
  md: '1rem', // 16px
  lg: '1.5rem', // 24px
  xl: '2rem', // 32px
  '2xl': '2.5rem', // 40px
  '3xl': '3rem', // 48px
};

// Breakpoints
export const BREAKPOINTS = {
  mobile: '640px',
  tablet: '1024px',
  desktop: '1440px',
  ultrawide: '1920px',
};

// Get theme configuration
export function getTheme(themeName = 'dark') {
  return GLASS_THEMES[themeName] || GLASS_THEMES.dark;
}

// Merge theme customizations
export function mergeTheme(baseTheme, customizations) {
  return {
    ...baseTheme,
    palette: {
      ...baseTheme.palette,
      ...customizations.palette,
    },
    animation: {
      ...baseTheme.animation,
      ...customizations.animation,
    },
  };
}

// Generate theme CSS variables
export function generateThemeCSS(theme) {
  return `
    :root {
      --glass-bg-light: ${theme.palette.glass.light};
      --glass-bg-medium: ${theme.palette.glass.medium};
      --glass-bg-dark: ${theme.palette.glass.dark};
      --glass-border: ${theme.palette.border};
      --shadow: ${theme.palette.shadow};
      --blur-low: ${theme.palette.blur.low};
      --blur-medium: ${theme.palette.blur.medium};
      --blur-high: ${theme.palette.blur.high};
      --animation-duration: ${theme.animation.duration}s;
      --animation-easing: ${theme.animation.easing};
    }
  `;
}

export default {
  GLASS_THEMES,
  COMPONENT_SIZES,
  ANIMATION_PRESETS,
  HOVER_ANIMATIONS,
  EASING,
  SPACING,
  BREAKPOINTS,
  getTheme,
  mergeTheme,
  generateThemeCSS,
};
