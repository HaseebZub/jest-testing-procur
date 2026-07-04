// Add this to your main routing configuration (App.jsx or your router setup)

import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import GoogleAuthPage from './pages/auth/GoogleAuthPage'

export const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/google-auth" element={<GoogleAuthPage />} />
        <Route path="/login" element={<Navigate to="/google-auth" replace />} />

        {/* Fallback */}
        <Route path="/" element={<Navigate to="/google-auth" replace />} />
        <Route path="*" element={<Navigate to="/google-auth" replace />} />
      </Routes>
    </Router>
  )
}

export default AppRoutes
