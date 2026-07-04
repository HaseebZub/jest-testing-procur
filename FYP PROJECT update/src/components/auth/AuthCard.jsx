import { motion } from 'framer-motion';

const AuthCard = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`
        w-full max-w-lg
        bg-black/40 backdrop-blur-2xl
        rounded-3xl
        shadow-[0_0_80px_rgba(0,0,0,0.8)]
        border border-white/10
        p-8 md:p-12
        relative overflow-hidden
        ${className}
      `}
    >
      {/* Futuristic corner accents */}
      <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-white/20 rounded-tl-3xl" />
      <div className="absolute top-0 right-0 w-20 h-20 border-r-2 border-t-2 border-white/20 rounded-tr-3xl" />
      <div className="absolute bottom-0 left-0 w-20 h-20 border-l-2 border-b-2 border-white/20 rounded-bl-3xl" />
      <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-white/20 rounded-br-3xl" />

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 pointer-events-none rounded-3xl" />

      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};

export default AuthCard;
