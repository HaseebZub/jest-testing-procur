import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useEffect, useState, useRef } from "react"
import { useAuthStore } from "../context/authStore"

/**
 * PROTECTED ROUTE — Secure-first approach
 *
 * ✅ Blocks rendering until backend validates session (no 800ms gap)
 * ✅ Shows professional "Securing session..." spinner while validating
 * ✅ Only validates ONCE per app mount (not on every navigation)
 * ✅ If backend rejects → clears localStorage + redirects to /login
 * ✅ Role-based access control after validation
 * ✅ Prevents bfcache from showing stale protected pages
 */

// Quick local JWT check to avoid unnecessary backend calls when there's no token at all
function hasValidTokenLocally() {
  const token = sessionStorage.getItem("authToken") || localStorage.getItem("authToken")
  if (!token) return false
  // If sessionStorage is empty (tab was closed/reopened), force invalid
  if (!sessionStorage.getItem("authToken")) {
    localStorage.removeItem("authToken")
    return false
  }
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

// Shared flag — once the app has validated once, subsequent <ProtectedRoute>
// mounts within the same session don't re-block (avoids spinner on nav)
let _sessionValidated = false

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { isAuthenticated, user, refreshUser, logout } = useAuthStore()
  const location = useLocation()

  // isValidating: true = show spinner, false = render content or redirect
  const [isValidating, setIsValidating] = useState(!_sessionValidated)
  const [isValid, setIsValid] = useState(_sessionValidated)
  const didValidate = useRef(false)

  // ── Backend validation (runs ONCE per app session, BLOCKS rendering) ──────
  useEffect(() => {
    if (didValidate.current || _sessionValidated) {
      // Already validated in this session — skip
      setIsValidating(false)
      setIsValid(true)
      return
    }
    didValidate.current = true

    // If there's no token locally, skip backend call — just redirect
    if (!hasValidTokenLocally()) {
      setIsValidating(false)
      setIsValid(false)
      return
    }

    const validate = async () => {
      try {
        await refreshUser()
        _sessionValidated = true
        setIsValid(true)
        console.log("✅ Session validated by backend")
      } catch {
        console.log("❌ Backend rejected session — clearing auth")
        localStorage.removeItem("authToken")
        logout()
        setIsValid(false)
      } finally {
        setIsValidating(false)
      }
    }

    validate()
  }, []) // intentionally empty — runs once per mount

  // ── Prevent bfcache from showing protected pages after logout ─────────────
  useEffect(() => {
    const handlePageShow = (event) => {
      if (event.persisted && !sessionStorage.getItem("authToken")) {
        window.location.href = "/login"
      }
    }
    window.addEventListener("pageshow", handlePageShow)
    return () => window.removeEventListener("pageshow", handlePageShow)
  }, [])

  // ── Reset session flag when user logs out (so next login re-validates) ────
  useEffect(() => {
    if (!isAuthenticated && !sessionStorage.getItem("authToken")) {
      _sessionValidated = false
    }
  }, [isAuthenticated])

  // ── BLOCKING SPINNER — shown while backend validates ──────────────────────
  if (isValidating) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}>
        <div className="flex flex-col items-center gap-6">
          {/* Animated ring */}
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-white/10" />
            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
            <div className="absolute inset-2 w-12 h-12 rounded-full border-4 border-transparent border-t-blue-400/60 animate-spin"
              style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-sm tracking-wide">Securing your session</p>
            <p className="text-gray-500 text-xs mt-1">Validating authentication…</p>
          </div>
        </div>
      </div>
    )
  }

  // ── After validation: redirect if invalid ─────────────────────────────────
  if (!isValid && !isAuthenticated && !hasValidTokenLocally()) {
    console.log("🔒 Session invalid — redirecting to login")
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // ── Role-based access control ─────────────────────────────────────────────
  if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    console.log(`🚫 Role denied: ${user.role}`)
    const { getDashboardPath } = useAuthStore.getState()
    return <Navigate to={getDashboardPath()} replace />
  }

  return <Outlet />
}
