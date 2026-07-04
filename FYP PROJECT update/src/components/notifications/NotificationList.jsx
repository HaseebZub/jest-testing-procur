import React, { useState } from 'react';
import { Search, Bell, BellOff, Trash2, CheckCheck, Filter as FilterIcon } from 'lucide-react';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';

export default function NotificationList({ initialNotifications = [] }) {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [filterType, setFilterType] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Filter notifications
    const filteredNotifications = notifications.filter(notif => {
        const matchesType = filterType === 'all' || notif.type === filterType;
        const matchesSearch = notif.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            notif.message.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesType && matchesSearch;
    });

    // Pagination
    const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedNotifications = filteredNotifications.slice(startIndex, startIndex + itemsPerPage);

    const markAsRead = (id) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const deleteNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const getIcon = (type) => {
        const icons = {
            alert: '⚠️',
            success: '✅',
            info: 'ℹ️',
            warning: '⚡',
            error: '❌'
        };
        return icons[type] || icons.info;
    };

    return (
        <div className="space-y-4">
            {/* Header & Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-xl font-bold text-white">Notifications</h3>
                        <p className="text-sm text-gray-400">{unreadCount} unread</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={markAllAsRead}
                            className="btn-secondary text-sm flex items-center gap-2"
                            disabled={unreadCount === 0}
                        >
                            <CheckCheck size={16} />
                            Mark All Read
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search notifications..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 outline-none focus:border-blue-500/50"
                        />
                    </div>

                    {/* Type Filter */}
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white outline-none"
                    >
                        <option value="all">All Types</option>
                        <option value="alert">Alerts</option>
                        <option value="success">Success</option>
                        <option value="info">Info</option>
                        <option value="warning">Warnings</option>
                        <option value="error">Errors</option>
                    </select>
                </div>
            </div>

            {/* Notifications List */}
            {paginatedNotifications.length > 0 ? (
                <div className="glass-card">
                    <div className="divide-y divide-white/5">
                        {paginatedNotifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`p-4 transition-all ${!notification.read ? 'bg-blue-500/5' : ''
                                    } hover:bg-white/5 cursor-pointer group`}
                                onClick={() => markAsRead(notification.id)}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Icon & Unread Indicator */}
                                    <div className="flex items-center gap-2">
                                        {!notification.read && (
                                            <div className="w-2 h-2 bg-blue-400 rounded-full" />
                                        )}
                                        <span className="text-2xl">{getIcon(notification.type)}</span>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1">
                                        <h4 className={`font-medium mb-1 ${!notification.read ? 'text-white' : 'text-gray-300'
                                            }`}>
                                            {notification.title}
                                        </h4>
                                        <p className="text-sm text-gray-400 mb-2">
                                            {notification.message}
                                        </p>
                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span>{notification.timestamp}</span>
                                            {notification.category && (
                                                <span className="px-2 py-0.5 bg-white/5 rounded">
                                                    {notification.category}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                markAsRead(notification.id);
                                            }}
                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                            title={notification.read ? "Mark as unread" : "Mark as read"}
                                        >
                                            {notification.read ? (
                                                <BellOff size={16} className="text-gray-400" />
                                            ) : (
                                                <Bell size={16} className="text-blue-400" />
                                            )}
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                deleteNotification(notification.id);
                                            }}
                                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} className="text-red-400" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredNotifications.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            ) : (
                <EmptyState
                    title="No notifications"
                    message={searchTerm || filterType !== 'all'
                        ? "No notifications match your filters"
                        : "You're all caught up!"}
                />
            )}
        </div>
    );
}
