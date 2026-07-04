import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../src/context/authStore';
import '../../styles/monochrome-auth.css';
import {
    Mail, Lock, User, Building2, Phone, FileText,
    AlertCircle, Eye, EyeOff, ArrowRight, Shield, Bot,
    Sparkles, CheckCircle2, Network, Cpu, Database,
    BarChart3, Cloud, Zap, Brain
} from 'lucide-react';

const ProcureSenseMonochromeAuth = () => {
    const navigate = useNavigate();
    const { setUser } = useAuthStore();
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState('vendor');
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        organizationName: '',
        phone: '',
        category: 'electronics'
    });
    const [errors, setErrors] = useState({});
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // Track mouse for parallax effect
    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const roles = [
        {
            id: 'vendor',
            name: 'Vendor/Supplier',
            icon: Building2,
            description: 'Submit bids and manage invoices',
            approval: 'Instant Access'
        },
        {
            id: 'procurement',
            name: 'Procurement Officer',
            icon: Shield,
            description: 'Manage RFQs and vendor relations',
            approval: 'Requires Admin Approval'
        },
        {
            id: 'admin',
            name: 'Administrator',
            icon: Bot,
            description: 'Full system access and control',
            approval: 'Organization Setup'
        }
    ];

    const vendorCategories = [
        'Electronics', 'Furniture', 'Stationery', 'Industrial Equipment',
        'IT Services', 'Construction', 'Food & Beverage', 'Transportation',
        'Consulting', 'Other'
    ];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!validateEmail(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        if (!isLogin) {
            if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
            if (!formData.fullName) {
                newErrors.fullName = 'Full name is required';
            }
            if (role === 'vendor' || role === 'admin') {
                if (!formData.organizationName) {
                    newErrors.organizationName = 'Organization name is required';
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setSuccess('');

        setTimeout(() => {
            setLoading(false);

            if (isLogin) {
                setUser({
                    id: 1,
                    email: formData.email,
                    name: formData.fullName || 'User',
                    role: role,
                    organization: formData.organizationName
                });

                setSuccess('Login successful! Redirecting to dashboard...');

                setTimeout(() => {
                    if (role === 'vendor') {
                        navigate('/vendor-dashboard');
                    } else if (role === 'procurement') {
                        navigate('/procurement');
                    } else if (role === 'admin') {
                        navigate('/admin');
                    } else {
                        navigate('/dashboard');
                    }
                }, 1500);
            } else {
                setUser({
                    id: 1,
                    email: formData.email,
                    name: formData.fullName,
                    role: role,
                    organization: formData.organizationName
                });

                if (role === 'procurement') {
                    setSuccess('Registration submitted! Your account is pending admin approval.');
                } else if (role === 'admin') {
                    setSuccess('Organization setup complete! You can now log in.');
                } else {
                    setSuccess('Registration successful! Redirecting to your dashboard...');
                    setTimeout(() => {
                        navigate('/vendor-dashboard');
                    }, 2000);
                    return;
                }

                setTimeout(() => {
                    setFormData({
                        email: '',
                        password: '',
                        confirmPassword: '',
                        fullName: '',
                        organizationName: '',
                        phone: '',
                        category: 'electronics'
                    });
                    setSuccess('');
                    if (!isLogin) setIsLogin(true);
                }, 3000);
            }
        }, 2000);
    };

    const getSelectedRole = () => roles.find(r => r.id === role);
    const selectedRole = getSelectedRole();
    const RoleIcon = selectedRole?.icon;

    return (
        <div className="min-h-screen bg-black overflow-hidden relative flex">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gray-200/3 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-white/3 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Logo - Top Left */}
            <div className="fixed top-6 left-6 z-20 flex items-center space-x-2 group cursor-pointer" onClick={() => navigate('/')}>
                <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-white via-gray-200 to-gray-400 rounded-lg flex items-center justify-center shadow-lg glow-effect">
                        <Sparkles className="w-5 h-5 text-black" />
                    </div>
                    <span className="text-lg font-bold text-white">ProcureSense AI</span>
                </div>
            </div>

            {/* Split Screen Container */}
            <div className="relative z-10 w-full flex min-h-screen">

                {/* Left Side - Video */}
                <div className="hidden lg:flex w-1/2 items-center justify-center bg-black/30 relative overflow-hidden">
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                    >
                        <source src="/graphics/login.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent"></div>
                </div>

                {/* Right Side - Form */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
                    <div className="w-full max-w-md animate-slide-in-left">
                        <div className="mb-8">
                            <h1 className="text-4xl font-bold text-white mb-3">
                                {isLogin ? 'Login' : 'Create Account'}
                            </h1>
                            <p className="text-lg text-gray-400">
                                Welcome to ProcureSense AI Platform
                            </p>
                        </div>

                        {/* Success Message */}
                        {success && (
                            <div className="mb-6 p-4 bg-white/10 border border-white/20 rounded-xl flex items-start space-x-3 animate-fade-in glow-border">
                                <CheckCircle2 className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                                <p className="text-white text-sm">{success}</p>
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            {/* Role Selection - Only for Signup */}
                            {!isLogin && (
                                <div className="space-y-3">
                                    <label className="block text-sm font-semibold text-gray-300">
                                        Select Your Role
                                    </label>
                                    <div className="grid grid-cols-1 gap-3">
                                        {roles.map((r) => {
                                            const Icon = r.icon;
                                            const isSelected = role === r.id;
                                            return (
                                                <button
                                                    key={r.id}
                                                    type="button"
                                                    onClick={() => setRole(r.id)}
                                                    className={`p-3 rounded-xl border transition-all duration-300 text-left transform hover:scale-[1.02] ${isSelected
                                                        ? 'border-white bg-white/5 glow-border'
                                                        : 'border-gray-800 bg-black/50 hover:border-gray-600'
                                                        }`}
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-white text-black' : 'bg-gray-800 text-white'
                                                            }`}>
                                                            <Icon className="w-5 h-5" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <h3 className="font-semibold text-white text-sm">{r.name}</h3>
                                                            <p className="text-xs text-gray-400">{r.description}</p>
                                                        </div>
                                                        {isSelected && (
                                                            <CheckCircle2 className="w-5 h-5 text-white" />
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Email Field */}
                            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                                <label htmlFor="email" className="block text-sm font-semibold text-gray-300">
                                    Email Address
                                </label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        className={`w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.email ? 'border-red-500' : 'border-gray-800'
                                            } rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white focus:glow-border transition-all duration-300`}
                                        placeholder="you@company.com"
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-red-400 text-sm flex items-center space-x-1">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>{errors.email}</span>
                                    </p>
                                )}
                            </div>

                            {/* Password Field */}
                            <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                                <label htmlFor="password" className="block text-sm font-semibold text-gray-300">
                                    Password
                                </label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className={`w-full pl-12 pr-12 py-3 bg-black/50 border ${errors.password ? 'border-red-500' : 'border-gray-800'
                                            } rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white focus:glow-border transition-all duration-300`}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-red-400 text-sm flex items-center space-x-1">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>{errors.password}</span>
                                    </p>
                                )}
                            </div>

                            {/* Signup Additional Fields */}
                            {!isLogin && (
                                <>
                                    {/* Confirm Password */}
                                    <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                                        <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-300">
                                            Confirm Password
                                        </label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            <input
                                                type="password"
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                className={`w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-800'
                                                    } rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white focus:glow-border transition-all duration-300`}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        {errors.confirmPassword && (
                                            <p className="text-red-400 text-sm flex items-center space-x-1">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>{errors.confirmPassword}</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Full Name */}
                                    <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                                        <label htmlFor="fullName" className="block text-sm font-semibold text-gray-300">
                                            Full Name
                                        </label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            <input
                                                type="text"
                                                id="fullName"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleInputChange}
                                                className={`w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.fullName ? 'border-red-500' : 'border-gray-800'
                                                    } rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white focus:glow-border transition-all duration-300`}
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        {errors.fullName && (
                                            <p className="text-red-400 text-sm flex items-center space-x-1">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>{errors.fullName}</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Organization Name - For Vendor and Admin */}
                                    {(role === 'vendor' || role === 'admin') && (
                                        <div className="space-y-2 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                                            <label htmlFor="organizationName" className="block text-sm font-semibold text-gray-300">
                                                {role === 'admin' ? 'Company/Organization' : 'Organization Name'}
                                            </label>
                                            <div className="relative group">
                                                <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                                <input
                                                    type="text"
                                                    id="organizationName"
                                                    name="organizationName"
                                                    value={formData.organizationName}
                                                    onChange={handleInputChange}
                                                    className={`w-full pl-12 pr-4 py-3 bg-black/50 border ${errors.organizationName ? 'border-red-500' : 'border-gray-800'
                                                        } rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-white focus:glow-border transition-all duration-300`}
                                                    placeholder="Acme Corporation"
                                                />
                                            </div>
                                            {errors.organizationName && (
                                                <p className="text-red-400 text-sm flex items-center space-x-1">
                                                    <AlertCircle className="w-4 h-4" />
                                                    <span>{errors.organizationName}</span>
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Forgot Password - Login Only */}
                            {isLogin && (
                                <div className="flex justify-end animate-fade-in" style={{ animationDelay: '0.3s' }}>
                                    <button
                                        type="button"
                                        className="text-sm text-gray-400 hover:text-white transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gradient-to-r from-white to-gray-300 rounded-xl font-semibold text-black hover:shadow-2xl hover:shadow-white/30 transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 group animate-fade-in glow-effect-button"
                                style={{ animationDelay: '0.4s' }}
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                                        <span>Processing...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>

                            {/* Toggle Login/Signup */}
                            <div className="text-center pt-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsLogin(!isLogin);
                                        setErrors({});
                                        setSuccess('');
                                        setRole('vendor');
                                    }}
                                    className="text-gray-400 hover:text-white transition-colors"
                                >
                                    {isLogin ? (
                                        <>
                                            Don't have an account?{' '}
                                            <span className="text-white font-semibold">Sign up</span>
                                        </>
                                    ) : (
                                        <>
                                            Already have an account?{' '}
                                            <span className="text-white font-semibold">Sign in</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>


            </div>

            <style>{`
        @keyframes slide-in-left {
          from { 
            opacity: 0; 
            transform: translateX(-50px); 
          }
          to { 
            opacity: 1; 
            transform: translateX(0); 
          }
        }

        @keyframes slide-in-right {
          from { 
            opacity: 0; 
            transform: translateX(50px); 
          }
          to { 
            opacity: 1; 
            transform: translateX(0); 
          }
        }

        @keyframes fade-in {
          from { 
            opacity: 0; 
            transform: translateY(10px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        .animate-slide-in-left {
          animation: slide-in-left 0.8s ease-out forwards;
        }

        .animate-slide-in-right {
          animation: slide-in-right 0.8s ease-out forwards;
          transition: transform 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .glow-effect {
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.15);
        }

        .glow-effect-button:hover {
          box-shadow: 0 0 40px rgba(255, 255, 255, 0.3);
        }

        .glow-border {
          box-shadow: 0 0 15px rgba(255, 255, 255, 0.1);
        }

        input:focus.glow-border {
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
        }
      `}</style>
        </div>
    );
};

export default ProcureSenseMonochromeAuth;
