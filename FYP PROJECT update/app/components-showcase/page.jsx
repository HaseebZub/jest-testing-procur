'use client';

import React from 'react';
import {
  GlassContainer,
  GlassButton,
  GlassBadge,
  GlassInput,
  GlassProgressBar,
  GlassStatCard,
  GlassCard,
  GlassPanel,
  GlassSkeleton,
} from '@/components/glass-components';
import {
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Download,
  Settings,
} from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Component Showcase
 * Displays all available glass components with examples
 */

export default function ComponentShowcase() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-8">
      {/* Background Animation */}
      <motion.div
        className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"
        animate={{ y: [0, 50, 0], opacity: [0.3, 0.2, 0.3] }}
        transition={{ duration: 20, repeat: Infinity }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-bold text-white mb-2">
            Glass Components Showcase
          </h1>
          <p className="text-gray-400">
            All available reusable components for the glassmorphism dashboard
          </p>
        </motion.div>

        {/* Grid of Examples */}
        <div className="space-y-8">
          {/* Containers Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Containers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Default Container */}
              <GlassContainer variant="default" className="p-6">
                <h3 className="text-white font-semibold mb-2">Default</h3>
                <p className="text-gray-300 text-sm">
                  Standard glassmorphism effect with white/15 gradient
                </p>
              </GlassContainer>

              {/* Dark Container */}
              <GlassContainer variant="dark" className="p-6">
                <h3 className="text-white font-semibold mb-2">Dark</h3>
                <p className="text-gray-300 text-sm">
                  Enhanced contrast with darker background
                </p>
              </GlassContainer>

              {/* Light Container */}
              <GlassContainer variant="light" className="p-6">
                <h3 className="text-white font-semibold mb-2">Light</h3>
                <p className="text-gray-300 text-sm">
                  Increased transparency for subtle effects
                </p>
              </GlassContainer>

              {/* Subtle Container */}
              <GlassContainer variant="subtle" className="p-6">
                <h3 className="text-white font-semibold mb-2">Subtle</h3>
                <p className="text-gray-300 text-sm">
                  Minimal opacity for minimal design
                </p>
              </GlassContainer>
            </div>
          </motion.div>

          {/* Buttons Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Buttons</h2>
            <GlassContainer className="p-6">
              <div className="flex flex-wrap gap-4">
                <GlassButton variant="default">Default</GlassButton>
                <GlassButton variant="primary">Primary</GlassButton>
                <GlassButton variant="ghost">Ghost</GlassButton>
                <GlassButton variant="solid">Solid</GlassButton>
                <GlassButton size="sm">Small</GlassButton>
                <GlassButton size="lg">Large</GlassButton>
                <GlassButton disabled>Disabled</GlassButton>
              </div>
            </GlassContainer>
          </motion.div>

          {/* Badges Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Badges</h2>
            <GlassContainer className="p-6">
              <div className="flex flex-wrap gap-4">
                <GlassBadge variant="default">Default</GlassBadge>
                <GlassBadge variant="success">Success</GlassBadge>
                <GlassBadge variant="warning">Warning</GlassBadge>
                <GlassBadge variant="error">Error</GlassBadge>
                <GlassBadge variant="info">Info</GlassBadge>
              </div>
            </GlassContainer>
          </motion.div>

          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Input Fields</h2>
            <GlassContainer className="p-6 space-y-4">
              <GlassInput placeholder="Enter your email..." />
              <GlassInput placeholder="Enter password..." type="password" />
              <GlassInput placeholder="Disabled input..." disabled />
            </GlassContainer>
          </motion.div>

          {/* Progress Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Progress Bars</h2>
            <GlassContainer className="p-6 space-y-6">
              <div>
                <p className="text-gray-300 text-sm mb-2">25% Complete</p>
                <GlassProgressBar value={25} max={100} />
              </div>
              <div>
                <p className="text-gray-300 text-sm mb-2">50% Complete</p>
                <GlassProgressBar value={50} max={100} />
              </div>
              <div>
                <p className="text-gray-300 text-sm mb-2">100% Complete</p>
                <GlassProgressBar value={100} max={100} />
              </div>
            </GlassContainer>
          </motion.div>

          {/* Statistics Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Stat Cards</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassStatCard
                label="Total Tasks"
                value="243"
                change={12}
                icon={CheckCircle}
              />
              <GlassStatCard
                label="Active Projects"
                value="8"
                change={3}
                icon={TrendingUp}
              />
              <GlassStatCard
                label="Downloads"
                value="1,234"
                change={28}
                icon={Download}
              />
            </div>
          </motion.div>

          {/* Card Component Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Card Component</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard
                title="Card with Title"
                subtitle="This is a subtitle"
              >
                <p className="text-gray-300 text-sm">
                  Card component with automatic title and subtitle support.
                </p>
              </GlassCard>

              <GlassCard title="Card with Content">
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-white/50 rounded-full" />
                    Item one
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-white/50 rounded-full" />
                    Item two
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-white/50 rounded-full" />
                    Item three
                  </li>
                </ul>
              </GlassCard>
            </div>
          </motion.div>

          {/* Panel Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">Full Panel</h2>
            <GlassPanel>
              <h3 className="text-xl font-semibold text-white mb-4">
                Panel Header
              </h3>
              <p className="text-gray-300 mb-4">
                This is a full-size panel component with dark glassmorphism
                effect. Perfect for containing large sections of content.
              </p>
              <div className="flex gap-4">
                <GlassButton variant="primary">Action</GlassButton>
                <GlassButton variant="ghost">Cancel</GlassButton>
              </div>
            </GlassPanel>
          </motion.div>

          {/* Skeleton Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">
              Loading Skeleton
            </h2>
            <GlassContainer className="p-6 space-y-4">
              <GlassSkeleton height="h-6" />
              <GlassSkeleton height="h-6" width="w-2/3" />
              <GlassSkeleton height="h-12" />
              <div className="grid grid-cols-3 gap-4">
                <GlassSkeleton height="h-24" />
                <GlassSkeleton height="h-24" />
                <GlassSkeleton height="h-24" />
              </div>
            </GlassContainer>
          </motion.div>

          {/* Complex Example */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-2xl font-semibold text-white">
              Complex Example
            </h2>
            <GlassPanel>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  <GlassCard title="Setup">
                    <div className="space-y-3">
                      <GlassInput placeholder="Name" />
                      <GlassInput placeholder="Email" />
                      <GlassButton fullWidth variant="primary">
                        Continue
                      </GlassButton>
                    </div>
                  </GlassCard>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <GlassCard title="Statistics">
                    <div className="space-y-4 text-sm text-gray-300">
                      <div className="flex justify-between">
                        <span>Profile Completion</span>
                        <span className="font-semibold text-white">75%</span>
                      </div>
                      <GlassProgressBar value={75} max={100} />
                      <GlassBadge variant="success">Active</GlassBadge>
                    </div>
                  </GlassCard>
                </div>
              </div>
            </GlassPanel>
          </motion.div>
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center text-gray-400 text-sm"
        >
          <p>
            All components are fully responsive, animated, and accessible.
          </p>
          <p className="mt-2">
            For detailed documentation, see DASHBOARD_DOCUMENTATION.md
          </p>
        </motion.div>
      </div>
    </div>
  );
}
