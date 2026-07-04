import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../context/authStore';
import AuthCard from './AuthCard';
import AuthIllustration from './AuthIllustration';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import ForgotPasswordFlow from './ForgotPasswordFlow';

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, getDashboardPath } = useAuthStore();

  const isSignupRoute = location.pathname === '/register' || location.pathname === '/signup';
  const isForgotRoute = location.pathname === '/forgot-password';
  const [isLogin, setIsLogin] = useState(!isSignupRoute);
  const [animationDirection, setAnimationDirection] = useState(1);

  // CRITICAL: Redirect authenticated users away from login/register pages
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log("✅ User already authenticated - redirecting to dashboard");
      const dashboardPath = getDashboardPath();
      navigate(dashboardPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate, getDashboardPath]);

  useEffect(() => {
    if (isForgotRoute) {
      return;
    }

    const isSignup = location.pathname === '/register' || location.pathname === '/signup';
    if (isSignup && isLogin) {
      setAnimationDirection(1);
      setIsLogin(false);
    } else if (!isSignup && !isLogin) {
      setAnimationDirection(-1);
      setIsLogin(true);
    }
  }, [location.pathname, isLogin, isForgotRoute]);

  const handleSwitchToSignup = () => {
    setAnimationDirection(1);
    setIsLogin(false);
    navigate('/register');
  };

  const handleSwitchToLogin = () => {
    setAnimationDirection(-1);
    setIsLogin(true);
    navigate('/login');
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const formVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    },
    exit: (direction) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94],
      },
    }),
  };

  return (
    <div className="min-h-screen w-full flex overflow-hidden bg-black">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(to right, white 1px, transparent 1px),
              linear-gradient(to bottom, white 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
          }}
        />

        {/* Gradient Orbs */}
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px]"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -40, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-zinc-500/5 rounded-full blur-[120px]"
        />
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex w-full relative z-10">
        {/* Left Side - Illustration */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-1/2 relative"
        >
          <AuthIllustration isLogin={isLogin} />
        </motion.div>

        {/* Right Side - Auth Card */}
        <div className="w-1/2 flex items-center justify-center p-8 lg:p-16">
          <AuthCard>
            <AnimatePresence mode="wait" custom={animationDirection}>
              <motion.div
                key={isLogin ? 'login' : 'signup'}
                custom={animationDirection}
                variants={formVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className={isLogin ? '' : 'max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar'}
              >
                {isForgotRoute ? (
                  <ForgotPasswordFlow />
                ) : isLogin ? (
                  <LoginForm
                    onSwitchToSignup={handleSwitchToSignup}
                    onForgotPassword={handleForgotPassword}
                  />
                ) : (
                  <SignupForm onSwitchToLogin={handleSwitchToLogin} />
                )}
              </motion.div>
            </AnimatePresence>
          </AuthCard>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden w-full flex items-center justify-center p-4 sm:p-6 relative z-10 min-h-screen">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 mx-auto rounded-2xl bg-white shadow-[0_0_40px_rgba(255,255,255,0.2)] flex items-center justify-center mb-4">
              <svg
                className="w-10 h-10 text-black"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">ProcureSense AI</h1>
            <p className="text-zinc-500 text-sm mt-1">Intelligent Procurement Platform</p>
          </motion.div>

          {/* Mobile Auth Card */}
          <AuthCard>
            <AnimatePresence mode="wait" custom={animationDirection}>
              <motion.div
                key={isLogin ? 'login' : 'signup'}
                custom={animationDirection}
                variants={formVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {isForgotRoute ? (
                  <ForgotPasswordFlow />
                ) : isLogin ? (
                  <LoginForm
                    onSwitchToSignup={handleSwitchToSignup}
                    onForgotPassword={handleForgotPassword}
                  />
                ) : (
                  <SignupForm onSwitchToLogin={handleSwitchToLogin} />
                )}
              </motion.div>
            </AnimatePresence>
          </AuthCard>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
};

export default AuthPage;
