import React, { useState } from 'react';
import { Bell, X, Filter } from 'lucide-react';

export default function NotificationBell({ unreadCount = 0, notifications = [], onMarkAsRead, onClearAll }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            {/* Bell Icon Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
                <Bell size={22} className="text-white" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Panel */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Notification Panel */}
                    <div className="absolute right-0 top-full mt-2 w-96 max-h-[600px] glass-card border border-white/10 rounded-2xl shadow-2xl z-50">
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10">
                            <div>
                                <h3 className="text-white font-semibold">Notifications</h3>
                                <p className="text-xs text-gray-400">{unreadCount} unread</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={onClearAll}
                                    className="text-xs text-gray-400 hover:text-white transition-colors"
                                >
                                    Clear All
                                </button>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-white/10 rounded transition-colors"
                                >
                                    <X size={18} className="text-gray-400" />
                                </button>
                            </div>
                        </div>

                        {/* Notifications List */}
                        <div className="max-h-[500px] overflow-y-auto">
                            {notifications.length > 0 ? (
                                notifications.map((notification, index) => (
                                    <div
                                        key={index}
                                        className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer ${!notification.read ? 'bg-blue-500/5' : ''
                                            }`}
                                        onClick={() => onMarkAsRead(notification.id)}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`w-2 h-2 rounded-full mt-2 ${!notification.read ? 'bg-blue-400' : 'bg-transparent'
                                                    }`}
                                            />
                                            <div className="flex-1">
                                                <p className="text-white text-sm font-medium mb-1">
                                                    {notification.title}
                                                </p>
                                                <p className="text-gray-400 text-xs mb-2">
                                                    {notification.message}
                                                </p>
                                                <span className="text-xs text-gray-500">
                                                    {notification.timestamp}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 text-center">
                                    <Bell size={40} className="text-gray-600 mx-auto mb-3" />
                                    <p className="text-gray-400 text-sm">No notifications</p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="p-3 border-t border-white/10 text-center">
                                <button className="text-sm text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                    View All Notifications
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
