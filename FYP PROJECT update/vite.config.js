import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  server: {
    port: 5173,
    host: true,
    open: true
  },
  build: {
    // Optimize chunk size warnings
    chunkSizeWarningLimit: 1000,

    // Enable minification (use esbuild for faster, more reliable builds)
    minify: 'esbuild',

    // CSS code splitting
    cssCodeSplit: true,

    // Optimize dependencies
    rollupOptions: {
      output: {
        // Manual chunk splitting strategy
        manualChunks: {
          // React core
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],

          // Framer Motion (large animation library)
          'framer-motion': ['framer-motion'],

          // GSAP animations
          'gsap': ['gsap'],

          // UI libraries
          'ui-vendor': [
            '@radix-ui/react-accordion',
            '@radix-ui/react-alert-dialog',
            '@radix-ui/react-avatar',
            '@radix-ui/react-checkbox',
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            'lucide-react'
          ],

          // Charts and visualization
          'charts': ['recharts'],

          // Other vendor libraries
          'vendor': ['axios', 'zustand', 'clsx', 'class-variance-authority']
        },

        // Optimize chunk file names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
      }
    },

    // Source maps for production debugging (optional, can be disabled)
    sourcemap: false,

    // Report compressed size
    reportCompressedSize: true,

    // Optimize dependencies
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    }
  },

  // Optimize dependencies pre-bundling
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'gsap'
    ],
    exclude: []
  }
})
