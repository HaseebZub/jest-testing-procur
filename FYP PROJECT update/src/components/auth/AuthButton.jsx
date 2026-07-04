import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const AuthButton = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'default',
  loading = false,
  disabled = false,
  fullWidth = true,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  className = '',
}) => {
  const variants = {
    primary: `
      bg-white text-black
      hover:bg-zinc-100
      shadow-[0_0_40px_rgba(255,255,255,0.2)]
      hover:shadow-[0_0_60px_rgba(255,255,255,0.3)]
      active:scale-[0.98]
      font-semibold tracking-wide
    `,
    secondary: `
      bg-zinc-900/50 border border-zinc-700
      text-white hover:bg-zinc-800
      hover:border-zinc-500
      active:scale-[0.98]
      backdrop-blur-xl
    `,
    ghost: `
      bg-transparent text-white
      hover:bg-white/5
      active:scale-[0.98]
    `,
    outline: `
      bg-transparent border border-white/30
      text-white hover:bg-white/5 hover:border-white/50
      active:scale-[0.98]
    `,
  };

  const sizes = {
    small: 'px-4 py-2.5 text-sm',
    default: 'px-6 py-4 text-base',
    large: 'px-8 py-5 text-lg',
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled || loading ? 1 : 1.01 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={`
        ${fullWidth ? 'w-full' : 'w-auto'}
        ${sizes[size]}
        ${variants[variant]}
        rounded-xl font-semibold
        transition-all duration-300
        flex items-center justify-center gap-2
        ${disabled || loading ? 'opacity-60 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin" size={20} />
          <span>Please wait...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={20} />}
          {children}
          {Icon && iconPosition === 'right' && <Icon size={20} />}
        </>
      )}
    </motion.button>
  );
};

export default AuthButton;
