import apiClient from "./apiClient"

export const authService = {
  // Login user
  login: async (email, password, tenantId = null) => {
    const response = await apiClient.post("/auth/login", {
      email,
      password,
      tenantId
    })
    return response.data
  },

  // Register new user
  register: async (name, email, password, role, companyName = null) => {
    const response = await apiClient.post("/auth/register", {
      name,
      email,
      password,
      role,
      companyName
    })
    return response.data
  },

  // Google OAuth login
  googleLogin: async (credential) => {
    const response = await apiClient.post("/auth/google", {
      credential
    })
    return response.data
  },

  // Get current user profile
  getCurrentUser: async () => {
    const response = await apiClient.get("/auth/me")
    return response.data
  },

  // Logout (client-side cleanup)
  logout: () => {
    sessionStorage.removeItem("authToken")
    localStorage.removeItem("authToken")
    localStorage.removeItem("auth-storage")
    return Promise.resolve()
  },

  // Create tenant
  createTenant: async (name, email) => {
    const response = await apiClient.post("/tenants", { name, email })
    return response.data
  },

  // Get all tenants
  getTenants: async () => {
    const response = await apiClient.get("/tenants")
    return response.data
  },

  verifyForgotPasswordEmail: async (email, resend = false) => {
    const response = await apiClient.post(`/auth/forgot-password/verify-email`, {
      email,
      resend
    })
    return response.data
  },

  verifyForgotPasswordOtp: async (email, otp) => {
    const response = await apiClient.post(`/auth/forgot-password/verify-otp`, {
      email,
      otp
    })
    return response.data
  },

  resetForgotPassword: async (resetToken, newPassword, confirmPassword) => {
    const response = await apiClient.post(`/auth/forgot-password/reset-password`, {
      resetToken,
      newPassword,
      confirmPassword
    })
    return response.data
  }
}
