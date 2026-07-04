import React from 'react';

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
    const sizes = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16'
    };

    return (
        <div className="flex flex-col items-center justify-center p-8">
            <div
                className={`${sizes[size]} border-4 border-white/20 border-t-white rounded-full animate-spin mb-4`}
            />
            {text && <p className="text-gray-400 text-sm">{text}</p>}
        </div>
    );
}

export function SkeletonLoader({ count = 1, height = 'h-20' }) {
    return (
        <div className="space-y-3">
            {[...Array(count)].map((_, i) => (
                <div
                    key={i}
                    className={`${height} bg-white/5 rounded-xl animate-pulse`}
                />
            ))}
        </div>
    );
}
