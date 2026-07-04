import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12'
    };

    return (
        <div className={`${sizeClasses[size]} ${className}`}>
            <div className="w-full h-full border-4 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
    );
};

export const LoadingSkeleton = ({ className = '', count = 1 }) => {
    return (
        <>
            {[...Array(count)].map((_, i) => (
                <div key={i} className={`skeleton rounded-lg ${className}`} />
            ))}
        </>
    );
};

export const EmptyState = ({ icon: Icon, title, description, action, actionLabel }) => {
    return (
        <div className="glass-card flex flex-col items-center justify-center py-16 px-8 text-center">
            {Icon && (
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <Icon size={40} className="text-gray-500" />
                </div>
            )}
            <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
            <p className="text-gray-400 mb-6 max-w-md">{description}</p>
            {action && actionLabel && (
                <button onClick={action} className="btn-primary">
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export const ErrorFallback = ({ error, resetError }) => {
    return (
        <div className="glass-card flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-6">
                <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Something went wrong</h3>
            <p className="text-gray-400 mb-2">We encountered an unexpected error</p>
            <p className="text-sm text-gray-500 mb-6 font-mono">{error?.message}</p>
            {resetError && (
                <button onClick={resetError} className="btn-secondary">
                    Try Again
                </button>
            )}
        </div>
    );
};

export const Tooltip = ({ children, content, position = 'top' }) => {
    return (
        <div className="tooltip group relative inline-block">
            {children}
            <div className={`tooltip-content absolute z-50 px-3 py-2 text-sm text-white bg-black/90 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap ${position === 'top' ? 'bottom-full left-1/2 -translate-x-1/2 mb-2' :
                    position === 'bottom' ? 'top-full left-1/2 -translate-x-1/2 mt-2' :
                        position === 'left' ? 'right-full top-1/2 -translate-y-1/2 mr-2' :
                            'left-full top-1/2 -translate-y-1/2 ml-2'
                }`}>
                {content}
            </div>
        </div>
    );
};

export const Breadcrumbs = ({ items }) => {
    return (
        <nav className="flex items-center space-x-2 text-sm mb-6">
            {items.map((item, index) => (
                <React.Fragment key={index}>
                    {index > 0 && (
                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    )}
                    <span className={index === items.length - 1 ? 'text-white font-semibold' : 'text-gray-400 hover:text-white cursor-pointer transition-colors'}>
                        {item}
                    </span>
                </React.Fragment>
            ))}
        </nav>
    );
};
