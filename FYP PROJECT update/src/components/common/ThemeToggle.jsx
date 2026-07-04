import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import './ThemeToggle.css';

/**
 * iOS-style Theme Toggle Switch
 * Modern, smooth toggle for Dark/Light mode switching
 */
export default function ThemeToggle({ 
  showLabel = true, 
  size = 'medium',
  className = '' 
}) {
  const { isDark, toggleTheme, isTransitioning } = useTheme();

  const sizeClasses = {
    small: 'theme-toggle-small',
    medium: 'theme-toggle-medium',
    large: 'theme-toggle-large'
  };

  return (
    <div className={`theme-toggle-wrapper ${className}`}>
      {showLabel && (
        <span className="theme-toggle-label">
          Appearance: {isDark ? 'Dark' : 'Light'}
        </span>
      )}
      
      <button
        type="button"
        onClick={toggleTheme}
        className={`theme-toggle-switch ${sizeClasses[size]} ${isDark ? 'dark' : 'light'} ${isTransitioning ? 'transitioning' : ''}`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        {/* Track */}
        <span className="theme-toggle-track">
          {/* Sun Icon (visible in light mode) */}
          <span className="theme-toggle-icon theme-toggle-icon-sun">
            <Sun size={size === 'small' ? 10 : size === 'large' ? 16 : 12} />
          </span>
          
          {/* Moon Icon (visible in dark mode) */}
          <span className="theme-toggle-icon theme-toggle-icon-moon">
            <Moon size={size === 'small' ? 10 : size === 'large' ? 16 : 12} />
          </span>
          
          {/* Thumb/Knob */}
          <span className="theme-toggle-thumb">
            {isDark ? (
              <Moon size={size === 'small' ? 10 : size === 'large' ? 14 : 12} />
            ) : (
              <Sun size={size === 'small' ? 10 : size === 'large' ? 14 : 12} />
            )}
          </span>
        </span>
      </button>
    </div>
  );
}

/**
 * Compact Theme Toggle (icon only)
 * For use in tight spaces like navbar icons
 */
export function ThemeToggleCompact({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle-compact ${className}`}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {isDark ? (
        <Sun size={20} className="theme-toggle-compact-icon" />
      ) : (
        <Moon size={20} className="theme-toggle-compact-icon" />
      )}
    </button>
  );
}

/**
 * Theme Settings Panel
 * Full settings section with toggle and description
 */
export function ThemeSettingsPanel({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`theme-settings-panel ${className}`}>
      <div className="theme-settings-header">
        <h3 className="theme-settings-title">Appearance</h3>
        <p className="theme-settings-description">
          Choose how ProcureSense looks to you. Select a single theme or sync with your system settings.
        </p>
      </div>

      <div className="theme-settings-options">
        {/* Dark Mode Option */}
        <button
          type="button"
          onClick={() => !isDark && toggleTheme()}
          className={`theme-option-card ${isDark ? 'active' : ''}`}
        >
          <div className="theme-option-preview dark-preview">
            <div className="theme-preview-sidebar" />
            <div className="theme-preview-content">
              <div className="theme-preview-header" />
              <div className="theme-preview-cards" />
            </div>
          </div>
          <div className="theme-option-info">
            <Moon size={16} />
            <span>Dark</span>
          </div>
          {isDark && <span className="theme-option-check">✓</span>}
        </button>

        {/* Light Mode Option */}
        <button
          type="button"
          onClick={() => isDark && toggleTheme()}
          className={`theme-option-card ${!isDark ? 'active' : ''}`}
        >
          <div className="theme-option-preview light-preview">
            <div className="theme-preview-sidebar" />
            <div className="theme-preview-content">
              <div className="theme-preview-header" />
              <div className="theme-preview-cards" />
            </div>
          </div>
          <div className="theme-option-info">
            <Sun size={16} />
            <span>Light</span>
          </div>
          {!isDark && <span className="theme-option-check">✓</span>}
        </button>
      </div>

      {/* Toggle Row */}
      <div className="theme-settings-toggle-row">
        <div className="theme-toggle-info">
          <span className="theme-toggle-current">
            Currently: <strong>{isDark ? 'Dark Mode' : 'Light Mode'}</strong>
          </span>
        </div>
        <ThemeToggle showLabel={false} size="medium" />
      </div>
    </div>
  );
}

