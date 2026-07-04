"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "../../components/ui/button"
import { Mail, ArrowLeft } from "lucide-react"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-gradient-to-br from-[#0C0F14] to-[#13171F] rounded-2xl shadow-2xl shadow-[#3A6FF8]/20 border border-[#2A3540] p-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-[#3A6FF8] to-[#00D4FF] bg-clip-text text-transparent mb-2">Reset Password</h1>
        <p className="text-[#A7ABB3] mb-8">Enter your email to receive reset instructions</p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A7ABB3] mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-[#3A6FF8]" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-[#13171F] border border-[#2A3540] text-white rounded-lg focus:ring-2 focus:ring-[#3A6FF8] focus:border-transparent placeholder-[#6B7280] transition-colors"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-[#3A6FF8] via-[#00D4FF] to-[#3A6FF8] hover:shadow-lg hover:shadow-[#3A6FF8]/50 transition-all duration-300 transform hover:scale-105 text-white font-semibold py-2">
              Send Reset Link
            </Button>
          </form>
        ) : (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
            <p className="text-green-400 font-medium">Check your email!</p>
            <p className="text-green-300 text-sm mt-2">We've sent password reset instructions to {email}</p>
          </div>
        )}

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 mt-6 text-[#3A6FF8] hover:text-[#00D4FF] font-medium transition-colors"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </div>
    </div>
  )
}

