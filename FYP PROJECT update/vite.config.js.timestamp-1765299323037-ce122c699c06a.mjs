// vite.config.js
import { defineConfig } from "file:///C:/Users/abdul/OneDrive/Desktop/integrated%20proejc/ProcuresenseAI%20Integrated/ProcuresenseAI%20enhanced%20Frontend/FYP%20PROJECT%20update/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/abdul/OneDrive/Desktop/integrated%20proejc/ProcuresenseAI%20Integrated/ProcuresenseAI%20enhanced%20Frontend/FYP%20PROJECT%20update/node_modules/@vitejs/plugin-react/dist/index.js";
import path from "path";
var __vite_injected_original_dirname = "C:\\Users\\abdul\\OneDrive\\Desktop\\integrated proejc\\ProcuresenseAI Integrated\\ProcuresenseAI enhanced Frontend\\FYP PROJECT update";
var vite_config_default = defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./")
    }
  },
  server: {
    port: 5173,
    host: true,
    open: true
  },
  build: {
    // Optimize chunk size warnings
    chunkSizeWarningLimit: 1e3,
    // Enable minification
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        // Remove console.logs in production
        drop_debugger: true,
        pure_funcs: ["console.log", "console.info", "console.debug", "console.trace"]
      },
      format: {
        comments: false
        // Remove comments
      }
    },
    // CSS code splitting
    cssCodeSplit: true,
    // Optimize dependencies
    rollupOptions: {
      output: {
        // Manual chunk splitting strategy
        manualChunks: {
          // React core
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          // Framer Motion (large animation library)
          "framer-motion": ["framer-motion"],
          // GSAP animations
          "gsap": ["gsap"],
          // UI libraries
          "ui-vendor": [
            "@radix-ui/react-accordion",
            "@radix-ui/react-alert-dialog",
            "@radix-ui/react-avatar",
            "@radix-ui/react-checkbox",
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "lucide-react"
          ],
          // Charts and visualization
          "charts": ["recharts"],
          // Other vendor libraries
          "vendor": ["axios", "zustand", "clsx", "class-variance-authority"]
        },
        // Optimize chunk file names
        chunkFileNames: "assets/js/[name]-[hash].js",
        entryFileNames: "assets/js/[name]-[hash].js",
        assetFileNames: "assets/[ext]/[name]-[hash].[ext]"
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
      "react",
      "react-dom",
      "react-router-dom",
      "framer-motion",
      "gsap"
    ],
    exclude: []
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxhYmR1bFxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXGludGVncmF0ZWQgcHJvZWpjXFxcXFByb2N1cmVzZW5zZUFJIEludGVncmF0ZWRcXFxcUHJvY3VyZXNlbnNlQUkgZW5oYW5jZWQgRnJvbnRlbmRcXFxcRllQIFBST0pFQ1QgdXBkYXRlXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxhYmR1bFxcXFxPbmVEcml2ZVxcXFxEZXNrdG9wXFxcXGludGVncmF0ZWQgcHJvZWpjXFxcXFByb2N1cmVzZW5zZUFJIEludGVncmF0ZWRcXFxcUHJvY3VyZXNlbnNlQUkgZW5oYW5jZWQgRnJvbnRlbmRcXFxcRllQIFBST0pFQ1QgdXBkYXRlXFxcXHZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9hYmR1bC9PbmVEcml2ZS9EZXNrdG9wL2ludGVncmF0ZWQlMjBwcm9lamMvUHJvY3VyZXNlbnNlQUklMjBJbnRlZ3JhdGVkL1Byb2N1cmVzZW5zZUFJJTIwZW5oYW5jZWQlMjBGcm9udGVuZC9GWVAlMjBQUk9KRUNUJTIwdXBkYXRlL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIlxuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdFwiXG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJ1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKV0sXG4gIHJlc29sdmU6IHtcbiAgICBhbGlhczoge1xuICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoX19kaXJuYW1lLCAnLi8nKSxcbiAgICB9LFxuICB9LFxuICBzZXJ2ZXI6IHtcbiAgICBwb3J0OiA1MTczLFxuICAgIGhvc3Q6IHRydWUsXG4gICAgb3BlbjogdHJ1ZVxuICB9LFxuICBidWlsZDoge1xuICAgIC8vIE9wdGltaXplIGNodW5rIHNpemUgd2FybmluZ3NcbiAgICBjaHVua1NpemVXYXJuaW5nTGltaXQ6IDEwMDAsXG5cbiAgICAvLyBFbmFibGUgbWluaWZpY2F0aW9uXG4gICAgbWluaWZ5OiAndGVyc2VyJyxcbiAgICB0ZXJzZXJPcHRpb25zOiB7XG4gICAgICBjb21wcmVzczoge1xuICAgICAgICBkcm9wX2NvbnNvbGU6IHRydWUsIC8vIFJlbW92ZSBjb25zb2xlLmxvZ3MgaW4gcHJvZHVjdGlvblxuICAgICAgICBkcm9wX2RlYnVnZ2VyOiB0cnVlLFxuICAgICAgICBwdXJlX2Z1bmNzOiBbJ2NvbnNvbGUubG9nJywgJ2NvbnNvbGUuaW5mbycsICdjb25zb2xlLmRlYnVnJywgJ2NvbnNvbGUudHJhY2UnXVxuICAgICAgfSxcbiAgICAgIGZvcm1hdDoge1xuICAgICAgICBjb21tZW50czogZmFsc2UgLy8gUmVtb3ZlIGNvbW1lbnRzXG4gICAgICB9XG4gICAgfSxcblxuICAgIC8vIENTUyBjb2RlIHNwbGl0dGluZ1xuICAgIGNzc0NvZGVTcGxpdDogdHJ1ZSxcblxuICAgIC8vIE9wdGltaXplIGRlcGVuZGVuY2llc1xuICAgIHJvbGx1cE9wdGlvbnM6IHtcbiAgICAgIG91dHB1dDoge1xuICAgICAgICAvLyBNYW51YWwgY2h1bmsgc3BsaXR0aW5nIHN0cmF0ZWd5XG4gICAgICAgIG1hbnVhbENodW5rczoge1xuICAgICAgICAgIC8vIFJlYWN0IGNvcmVcbiAgICAgICAgICAncmVhY3QtdmVuZG9yJzogWydyZWFjdCcsICdyZWFjdC1kb20nLCAncmVhY3Qtcm91dGVyLWRvbSddLFxuXG4gICAgICAgICAgLy8gRnJhbWVyIE1vdGlvbiAobGFyZ2UgYW5pbWF0aW9uIGxpYnJhcnkpXG4gICAgICAgICAgJ2ZyYW1lci1tb3Rpb24nOiBbJ2ZyYW1lci1tb3Rpb24nXSxcblxuICAgICAgICAgIC8vIEdTQVAgYW5pbWF0aW9uc1xuICAgICAgICAgICdnc2FwJzogWydnc2FwJ10sXG5cbiAgICAgICAgICAvLyBVSSBsaWJyYXJpZXNcbiAgICAgICAgICAndWktdmVuZG9yJzogW1xuICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hY2NvcmRpb24nLFxuICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hbGVydC1kaWFsb2cnLFxuICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1hdmF0YXInLFxuICAgICAgICAgICAgJ0ByYWRpeC11aS9yZWFjdC1jaGVja2JveCcsXG4gICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWRpYWxvZycsXG4gICAgICAgICAgICAnQHJhZGl4LXVpL3JlYWN0LWRyb3Bkb3duLW1lbnUnLFxuICAgICAgICAgICAgJ2x1Y2lkZS1yZWFjdCdcbiAgICAgICAgICBdLFxuXG4gICAgICAgICAgLy8gQ2hhcnRzIGFuZCB2aXN1YWxpemF0aW9uXG4gICAgICAgICAgJ2NoYXJ0cyc6IFsncmVjaGFydHMnXSxcblxuICAgICAgICAgIC8vIE90aGVyIHZlbmRvciBsaWJyYXJpZXNcbiAgICAgICAgICAndmVuZG9yJzogWydheGlvcycsICd6dXN0YW5kJywgJ2Nsc3gnLCAnY2xhc3MtdmFyaWFuY2UtYXV0aG9yaXR5J11cbiAgICAgICAgfSxcblxuICAgICAgICAvLyBPcHRpbWl6ZSBjaHVuayBmaWxlIG5hbWVzXG4gICAgICAgIGNodW5rRmlsZU5hbWVzOiAnYXNzZXRzL2pzL1tuYW1lXS1baGFzaF0uanMnLFxuICAgICAgICBlbnRyeUZpbGVOYW1lczogJ2Fzc2V0cy9qcy9bbmFtZV0tW2hhc2hdLmpzJyxcbiAgICAgICAgYXNzZXRGaWxlTmFtZXM6ICdhc3NldHMvW2V4dF0vW25hbWVdLVtoYXNoXS5bZXh0XSdcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLy8gU291cmNlIG1hcHMgZm9yIHByb2R1Y3Rpb24gZGVidWdnaW5nIChvcHRpb25hbCwgY2FuIGJlIGRpc2FibGVkKVxuICAgIHNvdXJjZW1hcDogZmFsc2UsXG5cbiAgICAvLyBSZXBvcnQgY29tcHJlc3NlZCBzaXplXG4gICAgcmVwb3J0Q29tcHJlc3NlZFNpemU6IHRydWUsXG5cbiAgICAvLyBPcHRpbWl6ZSBkZXBlbmRlbmNpZXNcbiAgICBjb21tb25qc09wdGlvbnM6IHtcbiAgICAgIGluY2x1ZGU6IFsvbm9kZV9tb2R1bGVzL10sXG4gICAgICB0cmFuc2Zvcm1NaXhlZEVzTW9kdWxlczogdHJ1ZVxuICAgIH1cbiAgfSxcblxuICAvLyBPcHRpbWl6ZSBkZXBlbmRlbmNpZXMgcHJlLWJ1bmRsaW5nXG4gIG9wdGltaXplRGVwczoge1xuICAgIGluY2x1ZGU6IFtcbiAgICAgICdyZWFjdCcsXG4gICAgICAncmVhY3QtZG9tJyxcbiAgICAgICdyZWFjdC1yb3V0ZXItZG9tJyxcbiAgICAgICdmcmFtZXItbW90aW9uJyxcbiAgICAgICdnc2FwJ1xuICAgIF0sXG4gICAgZXhjbHVkZTogW11cbiAgfVxufSlcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNmtCLFNBQVMsb0JBQW9CO0FBQzFtQixPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBRmpCLElBQU0sbUNBQW1DO0FBSXpDLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLENBQUM7QUFBQSxFQUNqQixTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLLEtBQUssUUFBUSxrQ0FBVyxJQUFJO0FBQUEsSUFDbkM7QUFBQSxFQUNGO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsRUFDUjtBQUFBLEVBQ0EsT0FBTztBQUFBO0FBQUEsSUFFTCx1QkFBdUI7QUFBQTtBQUFBLElBR3ZCLFFBQVE7QUFBQSxJQUNSLGVBQWU7QUFBQSxNQUNiLFVBQVU7QUFBQSxRQUNSLGNBQWM7QUFBQTtBQUFBLFFBQ2QsZUFBZTtBQUFBLFFBQ2YsWUFBWSxDQUFDLGVBQWUsZ0JBQWdCLGlCQUFpQixlQUFlO0FBQUEsTUFDOUU7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFVBQVU7QUFBQTtBQUFBLE1BQ1o7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBLGNBQWM7QUFBQTtBQUFBLElBR2QsZUFBZTtBQUFBLE1BQ2IsUUFBUTtBQUFBO0FBQUEsUUFFTixjQUFjO0FBQUE7QUFBQSxVQUVaLGdCQUFnQixDQUFDLFNBQVMsYUFBYSxrQkFBa0I7QUFBQTtBQUFBLFVBR3pELGlCQUFpQixDQUFDLGVBQWU7QUFBQTtBQUFBLFVBR2pDLFFBQVEsQ0FBQyxNQUFNO0FBQUE7QUFBQSxVQUdmLGFBQWE7QUFBQSxZQUNYO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUFBO0FBQUEsVUFHQSxVQUFVLENBQUMsVUFBVTtBQUFBO0FBQUEsVUFHckIsVUFBVSxDQUFDLFNBQVMsV0FBVyxRQUFRLDBCQUEwQjtBQUFBLFFBQ25FO0FBQUE7QUFBQSxRQUdBLGdCQUFnQjtBQUFBLFFBQ2hCLGdCQUFnQjtBQUFBLFFBQ2hCLGdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBO0FBQUEsSUFHQSxXQUFXO0FBQUE7QUFBQSxJQUdYLHNCQUFzQjtBQUFBO0FBQUEsSUFHdEIsaUJBQWlCO0FBQUEsTUFDZixTQUFTLENBQUMsY0FBYztBQUFBLE1BQ3hCLHlCQUF5QjtBQUFBLElBQzNCO0FBQUEsRUFDRjtBQUFBO0FBQUEsRUFHQSxjQUFjO0FBQUEsSUFDWixTQUFTO0FBQUEsTUFDUDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQSxTQUFTLENBQUM7QUFBQSxFQUNaO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
