import { create } from "zustand"
import { persist } from "zustand/middleware"
import { authService } from "../services/authService"

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      tenantId: null,
      vendorId: null, // Add vendorId for vendor users
      isInitialized: false,

      login: async (email, password, tenantId = null) => {
        set({ loading: true, error: null })
        try {
          const response = await authService.login(email, password, tenantId)

          if (response.token) {
            sessionStorage.setItem("authToken", response.token)
            localStorage.setItem("authToken", response.token)
          }

          // Update state
          set({
            user: response.user,
            tenantId: response.user.tenantId,
            isAuthenticated: true,
            loading: false
          })

          return response.user
        } catch (error) {
          const errorMessage = error.response?.data?.error || error.message || "Login failed"
          set({ error: errorMessage, loading: false })
          throw new Error(errorMessage)
        }
      },


      register: async (name, email, password, role = 'procurement_officer', companyName = null) => {
        set({ loading: true, error: null })
        try {
          const response = await authService.register(name, email, password, role, companyName)

          if (response.token) {
            sessionStorage.setItem("authToken", response.token)
            localStorage.setItem("authToken", response.token)
          }

          // Update state
          set({
            user: response.user,
            tenantId: response.user.tenant_id,
            isAuthenticated: true,
            loading: false
          })

          return response // Return full response including emailSent flag
        } catch (error) {
          const errorMessage = error.response?.data?.error || error.message || "Registration failed"
          set({ error: errorMessage, loading: false })
          throw new Error(errorMessage)
        }
      },


      googleLogin: async (credential) => {
        set({ loading: true, error: null })
        try {
          const response = await authService.googleLogin(credential)

          if (response.token) {
            sessionStorage.setItem("authToken", response.token)
            localStorage.setItem("authToken", response.token)
          }

          // Update state
          set({
            user: response.user,
            tenantId: response.user.tenant_id,
            isAuthenticated: true,
            loading: false
          })

          return response // Return full response including emailSent flag
        } catch (error) {
          const errorMessage = error.response?.data?.error || error.message || "Google sign-in failed"
          set({ error: errorMessage, loading: false })
          throw new Error(errorMessage)
        }
      },

      // Initialize auth on app mount - validates token
      // If sessionStorage has no token, the tab was closed/reopened → force logout
      initializeAuth: async () => {
        const sessionToken = sessionStorage.getItem("authToken")
        const persistedToken = localStorage.getItem("authToken")

        // No session token → tab was closed/reopened → clear and redirect
        if (!sessionToken) {
          localStorage.removeItem("authToken")
          localStorage.removeItem("auth-storage")
          set({ isAuthenticated: false, user: null, isInitialized: true })
          return false
        }

        const token = sessionToken || persistedToken
        if (!token) {
          set({ isAuthenticated: false, user: null, isInitialized: true })
          return false
        }

        try {
          const userData = await authService.getCurrentUser()
          set({
            user: userData,
            isAuthenticated: true,
            tenantId: userData.tenant_id,
            isInitialized: true
          })
          return true
        } catch (error) {
          sessionStorage.removeItem("authToken")
          localStorage.removeItem("authToken")
          localStorage.removeItem("auth-storage")
          set({
            isAuthenticated: false,
            user: null,
            isInitialized: true
          })
          return false
        }
      },

      logout: () => {
        console.log("🚪 Logging out user...")

        sessionStorage.removeItem("authToken")
        authService.logout()

        // Update state
        set({
          user: null,
          tenantId: null,
          isAuthenticated: false,
          error: null,
          isInitialized: true
        })

        // CRITICAL: Replace current history entry to prevent back button issues
        // This ensures that after logout, pressing back won't show protected pages
        if (typeof window !== 'undefined') {
          // Replace the current history state with login page
          window.history.replaceState(null, '', '/login')

          // Add a popstate listener to prevent forward navigation to protected pages
          const preventForwardNavigation = (event) => {
            const token = localStorage.getItem("authToken")
            if (!token) {
              // If no token and user tries to go forward to a protected page
              // redirect them back to login
              const currentPath = window.location.pathname
              if (currentPath !== '/login' && currentPath !== '/' && currentPath !== '/register') {
                console.log("🚫 Prevented forward navigation to protected page:", currentPath)
                window.location.href = '/login'
              }
            }
          }

          // Remove any existing listener first
          window.removeEventListener('popstate', preventForwardNavigation)
          // Add new listener
          window.addEventListener('popstate', preventForwardNavigation)
        }

        console.log("✅ Logout complete - user must re-authenticate to access protected pages")
      },

      setUser: (user) => set({
        user,
        tenantId: user?.tenantId || null,
        isAuthenticated: !!user
      }),

      getUserRole: () => get().user?.role || null,

      getTenantId: () => get().tenantId,

      getDashboardPath: () => {
        const role = get().user?.role
        switch (role) {
          case 'vendor':
            return '/vendor-dashboard'
          case 'admin':
            return '/admin'
          case 'procurement_officer':
          default:
            return '/procurement'
        }
      },

      // Refresh user data from backend
      refreshUser: async () => {
        set({ loading: true })
        try {
          const userData = await authService.getCurrentUser()
          set({
            user: userData,
            tenantId: userData.tenant_id,
            isAuthenticated: true,
            loading: false
          })
          return userData
        } catch (error) {
          set({ loading: false })
          // If token is invalid, logout
          get().logout()
          throw error
        }
      },
    }),
    {
      name: 'auth-storage',
      // Only persist user data, not auth state
      // Auth state will be validated on mount
      partialize: (state) => ({
        user: state.user,
        tenantId: state.tenantId,
        // isAuthenticated NOT persisted - will be set by token validation
      }),
    }
  )
)
