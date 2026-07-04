"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, Lock, User, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export default function GoogleAuthPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("login")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  // Login form
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  
  // Signup form
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("")
  const [signupCompany, setSignupCompany] = useState("")

  // Initialize Google Sign-In when component mounts
  useEffect(() => {
    loadGoogleScript()
  }, [])

  const loadGoogleScript = () => {
    // Load Google Identity Services Library
    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    script.defer = true
    document.head.appendChild(script)

    script.onload = () => {
      if (window.google && window.google.accounts) {
        // Initialize Google Sign-In
        window.google.accounts.id.initialize({
          client_id: "118908782332-qlg4f18e94a7a5la39knugn4tug46fr7.apps.googleusercontent.com",
          callback: handleGoogleSignIn,
        })
      }
    }
  }

  const handleGoogleSignIn = (response) => {
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      // Decode the JWT token (you'd normally verify this on the backend)
      const token = response.credential
      const base64Url = token.split(".")[1]
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/")
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      )
      const userData = JSON.parse(jsonPayload)

      // Store user data
      localStorage.setItem("auth_token", token)
      localStorage.setItem("user_email", userData.email)
      localStorage.setItem("user_name", userData.name)
      localStorage.setItem("user_picture", userData.picture)
      localStorage.setItem("auth_method", "google")

      setSuccess(`Welcome ${userData.name}! Redirecting to dashboard...`)
      setTimeout(() => {
        router.push("/procurement")
      }, 1500)
    } catch (err) {
      console.error("Google Sign-In error:", err)
      setError("Failed to sign in with Google. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignInClick = () => {
    if (window.google && window.google.accounts) {
      window.google.accounts.id.renderButton(
        document.getElementById("google-signin-button"),
        { theme: "dark", size: "large", width: "100%" }
      )
      // Trigger the button click
      document.getElementById("google-signin-button").querySelector("div[role='button']").click()
    }
  }

  const handleEmailLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      if (!loginEmail || !loginPassword) {
        setError("Please enter both email and password")
        setIsLoading(false)
        return
      }

      // Call backend authentication API
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Login failed. Please check your credentials.")
        setIsLoading(false)
        return
      }

      // Store JWT token and user data
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("auth_token", data.token) // For RFQ module compatibility
      localStorage.setItem("user_email", data.user.email)
      localStorage.setItem("user_name", data.user.name || data.user.email.split("@")[0])
      localStorage.setItem("user_role", data.user.role)
      localStorage.setItem("user_id", data.user.id)
      localStorage.setItem("tenant_id", data.user.tenantId)
      localStorage.setItem("auth_method", "email")

      setSuccess(`Welcome ${data.user.name || data.user.email}! Redirecting to dashboard...`)
      setTimeout(() => {
        router.push("/procurement")
      }, 1500)
    } catch (err) {
      console.error("Login error:", err)
      setError("Login failed. Please check your network connection and try again.")
      setIsLoading(false)
    }
  }

  const handleEmailSignup = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      if (!signupName || !signupEmail || !signupPassword || !signupCompany) {
        setError("Please fill in all required fields")
        setIsLoading(false)
        return
      }

      if (signupPassword !== signupConfirmPassword) {
        setError("Passwords do not match")
        setIsLoading(false)
        return
      }

      if (signupPassword.length < 6) {
        setError("Password must be at least 6 characters")
        setIsLoading(false)
        return
      }

      // Call backend registration API
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: signupName,
          email: signupEmail,
          password: signupPassword,
          role: "vendor", // Always register as vendor
          companyName: signupCompany
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Signup failed. Email may already be registered.")
        setIsLoading(false)
        return
      }

      // Store JWT token and user data
      localStorage.setItem("authToken", data.token)
      localStorage.setItem("auth_token", data.token)
      localStorage.setItem("user_email", data.user.email)
      localStorage.setItem("user_name", data.user.name)
      localStorage.setItem("user_role", data.user.role)
      localStorage.setItem("user_id", data.user.id)
      localStorage.setItem("tenant_id", data.user.tenantId)
      localStorage.setItem("user_company", signupCompany)
      localStorage.setItem("auth_method", "email")

      setSuccess("Account created successfully! Redirecting to dashboard...")
      setTimeout(() => {
        router.push("/procurement")
      }, 1500)
    } catch (err) {
      console.error("Signup error:", err)
      setError("Signup failed. Please check your network connection and try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      {/* Main Content - Two Column Layout */}
      <div className="flex-1 flex items-stretch">
        {/* Left Side - Video/Graphic with Overlay */}
        <div className="hidden lg:flex w-1/2 items-center justify-center p-8 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-slate-900 opacity-60"></div>
          
          {/* Video Container */}
          <div className="relative z-10 w-full max-w-lg h-full flex flex-col items-center justify-center">
            <video
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-3/4 object-cover rounded-3xl shadow-2xl"
            >
              <source src="/graphics/login.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            {/* Features Below Video */}
            <div className="w-full mt-8 space-y-3">
              {[
                { icon: "🔗", label: "Vendor Network" },
                { icon: "🧠", label: "AI Insights" },
                { icon: "📊", label: "Data Analysis" },
                { icon: "⚡", label: "Automation" }
              ].map((feature, i) => (
                <div key={i} className="flex items-center space-x-3 p-3 bg-slate-800/30 backdrop-blur-sm rounded-lg border border-slate-700/50 hover:border-blue-500/30 transition-all">
                  <span className="text-2xl">{feature.icon}</span>
                  <span className="text-sm text-gray-300">{feature.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 flex flex-col items-center justify-center p-4 py-12 lg:w-1/2">
          {/* Header */}
          <div className="w-full mb-8">
            <h1 className="text-4xl font-bold mb-2 flex items-center space-x-2">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span>📦</span>
              </div>
              <span>ProcureSense AI</span>
            </h1>
            <p className="text-gray-400 text-sm">Intelligent Procurement Management</p>
          </div>

          <Card className="w-full max-w-md border-slate-800 bg-slate-900/50 backdrop-blur-sm">
          <CardHeader className="space-y-2 border-b border-slate-800">
            <CardTitle className="text-2xl">Welcome</CardTitle>
            <CardDescription>Sign in to your procurement dashboard</CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {error && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-400">{success}</p>
              </div>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 border border-slate-700">
                <TabsTrigger value="login" className="data-[state=active]:bg-blue-600">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="data-[state=active]:bg-blue-600">
                  Sign Up
                </TabsTrigger>
              </TabsList>

              {/* Google Sign-In Section for both tabs */}
              <div className="space-y-3 py-4 border-b border-slate-700">
                <button
                  type="button"
                  onClick={handleGoogleSignInClick}
                  className="w-full px-4 py-3 bg-white hover:bg-gray-100 text-gray-900 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                  disabled={isLoading}
                >
                  <svg
                    className="w-5 h-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 6v12"></path>
                  </svg>
                  <span>Continue with Google</span>
                </button>
                <div id="google-signin-button" className="hidden"></div>

                <div className="flex items-center space-x-2 text-gray-500 text-sm">
                  <div className="flex-1 h-px bg-slate-700"></div>
                  <span>or</span>
                  <div className="flex-1 h-px bg-slate-700"></div>
                </div>
              </div>

              {/* Login Tab */}
              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-gray-300">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>

                <p className="text-xs text-center text-gray-500">
                  Demo: Use any email and password to test
                </p>
              </TabsContent>

              {/* Signup Tab */}
              <TabsContent value="signup" className="space-y-4">
                <form onSubmit={handleEmailSignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name" className="text-gray-300">
                      Full Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="John Doe"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-company" className="text-gray-300">
                      Company Name
                    </Label>
                    <Input
                      id="signup-company"
                      type="text"
                      placeholder="Your Company"
                      value={signupCompany}
                      onChange={(e) => setSignupCompany(e.target.value)}
                      disabled={isLoading}
                      className="bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-gray-300">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm" className="text-gray-300">
                      Confirm Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                      <Input
                        id="signup-confirm"
                        type="password"
                        placeholder="••••••••"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        disabled={isLoading}
                        className="pl-10 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    {isLoading ? "Creating account..." : "Create Account"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>

                <p className="text-xs text-center text-gray-500">
                  Password must be at least 6 characters
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-800 px-8 py-6 text-center text-sm text-gray-500">
        <p>
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
