import React from 'react';
import { AlertTriangle, CheckCircle, Info, XCircle, Clock, X } from 'lucide-react';

const NotificationItem = ({ notification, onRead, onDismiss, index }) => {
    const types = {
        critical: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
        warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
        success: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
        info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' }
    };

    const style = types[notification.type] || types.info;
    const Icon = style.icon;

    return (
        <div
            className={`relative group flex gap-4 p-4 rounded-xl border transition-all duration-300 hover:bg-white/5 fade-up ${notification.read ? 'opacity-60 border-white/5' : `bg-[#0a0a0a] ${style.border}`}`}
            style={{ animationDelay: `${index * 0.05}s` }}
        >
            {/* Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full ${style.bg} flex items-center justify-center ${style.color}`}>
                <Icon size={20} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                    <h4 className={`text-sm font-bold ${notification.read ? 'text-gray-400' : 'text-white'}`}>
                        {notification.title}
                    </h4>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock size={10} /> {notification.time}
                    </span>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed mb-2">
                    {notification.message}
                </p>

                {/* Actions */}
                <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notification.read && (
                        <button
                            onClick={() => onRead(notification.id)}
                            className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
                        >
                            Mark as Read
                        </button>
                    )}
                    <button className="text-xs font-bold text-gray-500 hover:text-white transition-colors">
                        View Details
                    </button>
                </div>
            </div>

            {/* Dismiss Button */}
            <button
                onClick={() => onDismiss(notification.id)}
                className="absolute top-2 right-2 p-1 rounded-full text-gray-600 hover:text-white hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all"
            >
                <X size={14} />
            </button>

            {/* Unread Indicator */}
            {!notification.read && (
                <div className={`absolute top-4 right-4 w-2 h-2 rounded-full ${style.color.replace('text-', 'bg-')} animate-pulse`} />
            )}
        </div>
    );
};

export default NotificationItem;
