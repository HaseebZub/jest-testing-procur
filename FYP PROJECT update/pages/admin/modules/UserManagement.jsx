import React, { useState, useMemo } from 'react';
import {
    Search, Plus, Filter, Download, Upload, Edit2, Trash2, MoreHorizontal,
    UserCheck, UserX, Mail, Shield, Calendar, Clock, Eye, EyeOff,
    ChevronLeft, ChevronRight, CheckCircle, XCircle, AlertTriangle, RefreshCw
} from 'lucide-react';

// Mock Users Data
const initialUsers = [
    { id: 1, name: 'John Smith', email: 'john.smith@company.com', role: 'Admin', department: 'IT', status: 'Active', createdAt: '2024-01-15', lastLogin: '2024-12-06 09:30' },
    { id: 2, name: 'Sarah Johnson', email: 'sarah.j@company.com', role: 'Procurement Officer', department: 'Procurement', status: 'Active', createdAt: '2024-02-20', lastLogin: '2024-12-06 08:45' },
    { id: 3, name: 'Mike Williams', email: 'mike.w@company.com', role: 'Procurement Officer', department: 'Procurement', status: 'Active', createdAt: '2024-03-10', lastLogin: '2024-12-05 16:20' },
    { id: 4, name: 'Emily Davis', email: 'emily.d@company.com', role: 'Vendor', department: 'External', status: 'Active', createdAt: '2024-04-05', lastLogin: '2024-12-06 10:15' },
    { id: 5, name: 'Robert Brown', email: 'robert.b@company.com', role: 'Procurement Officer', department: 'Finance', status: 'Inactive', createdAt: '2024-05-12', lastLogin: '2024-11-28 14:00' },
    { id: 6, name: 'Lisa Anderson', email: 'lisa.a@company.com', role: 'Procurement Officer', department: 'Procurement', status: 'Active', createdAt: '2024-06-18', lastLogin: '2024-12-06 07:30' },
    { id: 7, name: 'David Wilson', email: 'david.w@company.com', role: 'Vendor', department: 'External', status: 'Pending', createdAt: '2024-07-22', lastLogin: 'Never' },
    { id: 8, name: 'Jennifer Taylor', email: 'jennifer.t@company.com', role: 'Admin', department: 'IT', status: 'Active', createdAt: '2024-08-30', lastLogin: '2024-12-05 18:45' },
];

const roles = ['All Roles', 'Admin', 'Procurement Officer', 'Vendor'];
const statuses = ['All Status', 'Active', 'Inactive', 'Pending'];
const departments = ['All Departments', 'IT', 'Procurement', 'Finance', 'External'];

export default function UserManagement() {
    const [users, setUsers] = useState(initialUsers);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All Roles');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [departmentFilter, setDepartmentFilter] = useState('All Departments');
    const [currentPage, setCurrentPage] = useState(1);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'Procurement Officer', department: '', status: 'Active'
    });
    const [formErrors, setFormErrors] = useState({});
    const itemsPerPage = 5;

    // Filtered Users
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  user.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesRole = roleFilter === 'All Roles' || user.role === roleFilter;
            const matchesStatus = statusFilter === 'All Status' || user.status === statusFilter;
            const matchesDepartment = departmentFilter === 'All Departments' || user.department === departmentFilter;
            return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
        });
    }, [users, searchTerm, roleFilter, statusFilter, departmentFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Validation
    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Name is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email format';
        if (!showEditModal && !formData.password) errors.password = 'Password is required';
        else if (!showEditModal && formData.password.length < 8) errors.password = 'Password must be at least 8 characters';
        if (!formData.role) errors.role = 'Role is required';
        
        // Check for duplicate email
        const existingUser = users.find(u => u.email.toLowerCase() === formData.email.toLowerCase() && u.id !== selectedUser?.id);
        if (existingUser) errors.email = 'Email already exists';
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddUser = () => {
        if (!validateForm()) return;
        
        const newUser = {
            id: Math.max(...users.map(u => u.id)) + 1,
            ...formData,
            createdAt: new Date().toISOString().split('T')[0],
            lastLogin: 'Never'
        };
        setUsers([...users, newUser]);
        setShowAddModal(false);
        resetForm();
    };

    const handleEditUser = () => {
        if (!validateForm()) return;
        
        setUsers(users.map(u => u.id === selectedUser.id ? { ...u, ...formData } : u));
        setShowEditModal(false);
        resetForm();
    };

    const handleDeleteUser = () => {
        setUsers(users.filter(u => u.id !== selectedUser.id));
        setShowDeleteModal(false);
        setSelectedUser(null);
    };

    const handleToggleStatus = (user) => {
        const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
        setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
    };

    const resetForm = () => {
        setFormData({ name: '', email: '', password: '', role: 'Procurement Officer', department: '', status: 'Active' });
        setFormErrors({});
        setSelectedUser(null);
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setFormData({ ...user, password: '' });
        setShowEditModal(true);
    };

    const openDeleteModal = (user) => {
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    const getStatusBadge = (status) => {
        const styles = {
            Active: 'bg-green-500/20 text-green-400 border-green-500/30',
            Inactive: 'bg-red-500/20 text-red-400 border-red-500/30',
            Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
        };
        return styles[status] || styles.Pending;
    };

    const getRoleBadge = (role) => {
        const styles = {
            Admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
            'Procurement Officer': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
            Vendor: 'bg-teal-500/20 text-teal-400 border-teal-500/30'
        };
        return styles[role] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">User Management</h1>
                    <p className="text-gray-400">Manage system users, roles, and permissions</p>
                </div>
                <div className="flex gap-3">
                    <button className="btn-secondary flex items-center gap-2">
                        <Download size={16} /> Export
                    </button>
                    <button className="btn-primary flex items-center gap-2" onClick={() => setShowAddModal(true)}>
                        <Plus size={16} /> Add User
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Users</p>
                            <p className="text-2xl font-bold text-white">{users.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <UserCheck size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Active Users</p>
                            <p className="text-2xl font-bold text-green-400">{users.filter(u => u.status === 'Active').length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <CheckCircle size={20} className="text-green-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Inactive Users</p>
                            <p className="text-2xl font-bold text-red-400">{users.filter(u => u.status === 'Inactive').length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <UserX size={20} className="text-red-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Pending Approval</p>
                            <p className="text-2xl font-bold text-yellow-400">{users.filter(u => u.status === 'Pending').length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-yellow-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[250px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search users by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30 transition-colors"
                        />
                    </div>
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {roles.map(role => <option key={role} value={role}>{role}</option>)}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {statuses.map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                    <select
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">User</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Role</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Department</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Status</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Created</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Last Login</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedUsers.map((user) => (
                                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-medium">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{user.name}</p>
                                                <p className="text-gray-500 text-sm">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadge(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-300">{user.department}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(user.status)}`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-400 text-sm">{user.createdAt}</td>
                                    <td className="p-4 text-gray-400 text-sm">{user.lastLogin}</td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => openEditModal(user)}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} className="text-gray-400" />
                                            </button>
                                            <button 
                                                onClick={() => handleToggleStatus(user)}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                            >
                                                {user.status === 'Active' ? 
                                                    <EyeOff size={16} className="text-gray-400" /> : 
                                                    <Eye size={16} className="text-green-400" />
                                                }
                                            </button>
                                            <button 
                                                onClick={() => openDeleteModal(user)}
                                                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} className="text-red-400" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between p-4 border-t border-white/10">
                    <p className="text-gray-400 text-sm">
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft size={18} className="text-gray-400" />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                    currentPage === page ? 'bg-white text-black' : 'text-gray-400 hover:bg-white/10'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ChevronRight size={18} className="text-gray-400" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-lg p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">Add New User</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Full Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.name ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                    placeholder="Enter full name"
                                />
                                {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Email Address *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.email ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                    placeholder="Enter email address"
                                />
                                {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Password *</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.password ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                    placeholder="Enter password (min 8 characters)"
                                />
                                {formErrors.password && <p className="text-red-400 text-xs mt-1">{formErrors.password}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Role *</label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="Admin">Admin</option>
                                        <option value="Procurement Officer">Procurement Officer</option>
                                        <option value="Vendor">Vendor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Department</label>
                                    <select
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="">Select Department</option>
                                        <option value="IT">IT</option>
                                        <option value="Procurement">Procurement</option>
                                        <option value="Finance">Finance</option>
                                        <option value="External">External</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowAddModal(false); resetForm(); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleAddUser} className="btn-primary">
                                Add User
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-lg p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">Edit User</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Full Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.name ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                />
                                {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Email Address *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.email ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                />
                                {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">New Password (leave blank to keep current)</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    placeholder="Enter new password"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Role *</label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="Admin">Admin</option>
                                        <option value="Procurement Officer">Procurement Officer</option>
                                        <option value="Vendor">Vendor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Department</label>
                                    <select
                                        value={formData.department}
                                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    >
                                        <option value="">Select Department</option>
                                        <option value="IT">IT</option>
                                        <option value="Procurement">Procurement</option>
                                        <option value="Finance">Finance</option>
                                        <option value="External">External</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Pending">Pending</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowEditModal(false); resetForm(); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleEditUser} className="btn-primary">
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle size={32} className="text-red-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Delete User</h2>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to delete <strong className="text-white">{selectedUser?.name}</strong>? This action cannot be undone.
                            </p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">
                                    Cancel
                                </button>
                                <button onClick={handleDeleteUser} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-full font-medium transition-colors">
                                    Delete User
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
