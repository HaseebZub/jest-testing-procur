// Utility hook for scroll reveal animations
import { useEffect, useRef, useState } from 'react';

export function useScrollReveal(options = {}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  const {
    threshold = 0.1,
    rootMargin = '0px',
    triggerOnce = true,
  } = options;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.unobserve(entry.target);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [threshold, rootMargin, triggerOnce]);

  return [ref, isVisible];
}

// Utility hook for animations
export function useAnimationControls() {
  const [isAnimating, setIsAnimating] = useState(false);

  const triggerAnimation = (duration = 300) => {
    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, duration);
    return timer;
  };

  return { isAnimating, triggerAnimation };
}

// Utility hook for theme/mode
export function useGlassTheme() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return {
    isDarkMode,
    toggleTheme,
    theme: {
      background: isDarkMode
        ? 'from-black via-gray-900 to-black'
        : 'from-white via-gray-50 to-gray-100',
      glass: isDarkMode
        ? 'from-white/15 to-white/5'
        : 'from-white/30 to-white/10',
      text: isDarkMode ? 'text-white' : 'text-gray-900',
      textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
      border: isDarkMode
        ? 'border-white/10'
        : 'border-gray-200/50',
    },
  };
}

// Utility for chart data generation
export function generateChartData(points = 6, min = 40, max = 85) {
  return Array.from({ length: points }, () => ({
    value: Math.floor(Math.random() * (max - min + 1)) + min,
  }));
}

// Utility for formatting dates
export function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

// Utility for class merging
export function mergeClasses(...classes) {
  return classes.filter(Boolean).join(' ');
}
