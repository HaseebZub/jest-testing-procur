"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuthStore } from "../../src/context/authStore"
import { Button } from "../../components/ui/button"
import { Mail, Lock, User, Rocket, ArrowRight } from "lucide-react"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const navigate = useNavigate()
  const { register, loading, error } = useAuthStore()

  const handleSubmit = async (e) => {
    e.preventDefault()
    await register(email, password, name)
    navigate("/dashboard")
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative flex items-center justify-center">
      {/* Animated Background - matching landing page */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gray-200/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Logo - Top Left */}
      <div className="fixed top-6 left-6 z-20 flex items-center space-x-3 group cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-12 h-12 bg-gradient-to-r from-white via-gray-200 to-white rounded-lg flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 30px rgba(255, 255, 255, 0.1)' }}>
          <Rocket className="w-6 h-6 text-black" />
        </div>
        <span className="font-bold text-lg bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">ProcureSense</span>
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="bg-[#0B0E14] rounded-2xl shadow-2xl border border-[#1F2430] p-8" style={{ boxShadow: '0 0 40px rgba(0, 0, 0, 0.5)' }}>
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">Create Account</h1>
            <p className="text-[#A7ABB3]">Join ProcureSense AI today</p>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-6">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#A7ABB3] mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 text-white" size={20} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#13171F] border border-[#2A3540] text-white rounded-lg focus:ring-2 focus:ring-white focus:border-transparent placeholder-[#6B7280] transition-all"
                  placeholder="Muneeb Arif"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A7ABB3] mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-white" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#13171F] border border-[#2A3540] text-white rounded-lg focus:ring-2 focus:ring-white focus:border-transparent placeholder-[#6B7280] transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A7ABB3] mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-white" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-[#13171F] border border-[#2A3540] text-white rounded-lg focus:ring-2 focus:ring-white focus:border-transparent placeholder-[#6B7280] transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-white via-gray-200 to-white hover:shadow-lg hover:shadow-white/20 transition-all duration-300 transform hover:scale-105 text-black font-semibold py-3 flex items-center justify-center space-x-2 group"
              disabled={loading}
              style={{ boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)' }}
            >
              <span>{loading ? "Creating account..." : "Create Account"}</span>
              {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-[#A7ABB3]">
            Already have an account?{" "}
            <Link to="/login" className="text-white hover:text-gray-300 font-medium transition-colors">
              Sign in
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-[#A7ABB3]">
          <p>© 2025 ProcureSense AI. Transform procurement with AI.</p>
        </div>
      </div>
    </div>
  )
}

