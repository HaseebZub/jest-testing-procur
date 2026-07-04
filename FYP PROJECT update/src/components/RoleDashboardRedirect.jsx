import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../context/authStore'

/**
 * Smart redirect component that routes users to their role-specific dashboard
 * Used for the /dashboard route to provide role-based navigation
 */
export default function RoleDashboardRedirect() {
    const navigate = useNavigate()
    const { user } = useAuthStore()

    useEffect(() => {
        if (!user) {
            // If no user, redirect to login
            navigate('/login', { replace: true })
            return
        }

        // Redirect based on user role
        switch (user.role) {
            case 'vendor':
                navigate('/vendor-dashboard', { replace: true })
                break
            case 'procurement':
                navigate('/procurement', { replace: true })
                break
            case 'admin':
                navigate('/admin', { replace: true })
                break
            default:
                // Default fallback to procurement dashboard
                navigate('/procurement', { replace: true })
                break
        }
    }, [user, navigate])

    // Show loading state while redirecting
    return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-white text-lg">Redirecting to your dashboard...</p>
            </div>
        </div>
    )
}
