import React, { useState } from 'react';
import {
    Shield, Plus, Edit2, Trash2, Check, X, Eye, AlertTriangle,
    Users, Building2, ClipboardList, FileSignature, FileCheck, 
    ScrollText, Settings, Bell, BarChart3, Zap, Lock
} from 'lucide-react';

// Permission Modules
const modules = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart3, description: 'View dashboard and KPIs' },
    { id: 'vendors', name: 'Vendor Management', icon: Building2, description: 'Manage vendor profiles' },
    { id: 'rfq', name: 'RFQ Management', icon: ClipboardList, description: 'Create and manage RFQs' },
    { id: 'contracts', name: 'Contract Management', icon: FileSignature, description: 'Manage contracts' },
    { id: 'invoices', name: 'Invoice Management', icon: FileCheck, description: 'Process invoices' },
    { id: 'users', name: 'User Management', icon: Users, description: 'Manage system users' },
    { id: 'audit', name: 'Audit Logs', icon: ScrollText, description: 'View system logs' },
    { id: 'settings', name: 'System Settings', icon: Settings, description: 'Configure system' },
    { id: 'erp', name: 'ERP Integration', icon: Zap, description: 'Manage ERP sync' },
    { id: 'notifications', name: 'Notifications', icon: Bell, description: 'Manage alerts' },
];

const actions = ['view', 'create', 'edit', 'delete', 'approve'];

// Initial Roles with Permissions
const initialRoles = [
    {
        id: 1,
        name: 'Admin',
        description: 'Full system access with all permissions',
        isSystem: true,
        userCount: 3,
        permissions: {
            dashboard: ['view'],
            vendors: ['view', 'create', 'edit', 'delete', 'approve'],
            rfq: ['view', 'create', 'edit', 'delete', 'approve'],
            contracts: ['view', 'create', 'edit', 'delete', 'approve'],
            invoices: ['view', 'create', 'edit', 'delete', 'approve'],
            users: ['view', 'create', 'edit', 'delete'],
            audit: ['view'],
            settings: ['view', 'edit'],
            erp: ['view', 'edit'],
            notifications: ['view', 'create', 'edit', 'delete'],
        }
    },
    {
        id: 2,
        name: 'Procurement Officer',
        description: 'Manage procurement activities and vendors',
        isSystem: true,
        userCount: 24,
        permissions: {
            dashboard: ['view'],
            vendors: ['view', 'create', 'edit'],
            rfq: ['view', 'create', 'edit', 'approve'],
            contracts: ['view', 'create', 'edit'],
            invoices: ['view', 'create', 'edit', 'approve'],
            users: [],
            audit: ['view'],
            settings: [],
            erp: ['view'],
            notifications: ['view'],
        }
    },
    {
        id: 3,
        name: 'Vendor',
        description: 'External vendor with limited access',
        isSystem: true,
        userCount: 342,
        permissions: {
            dashboard: ['view'],
            vendors: [],
            rfq: ['view'],
            contracts: ['view'],
            invoices: ['view', 'create'],
            users: [],
            audit: [],
            settings: [],
            erp: [],
            notifications: ['view'],
        }
    },
];

export default function RoleManagement() {
    const [roles, setRoles] = useState(initialRoles);
    const [selectedRole, setSelectedRole] = useState(roles[0]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingChange, setPendingChange] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '' });
    const [formErrors, setFormErrors] = useState({});

    const handlePermissionToggle = (moduleId, action) => {
        // Prevent modifying Admin's critical permissions
        if (selectedRole.name === 'Admin' && moduleId === 'users' && action === 'view') {
            return;
        }

        setPendingChange({ moduleId, action });
        setShowConfirmModal(true);
    };

    const confirmPermissionChange = () => {
        const { moduleId, action } = pendingChange;
        const currentPermissions = selectedRole.permissions[moduleId] || [];
        const hasPermission = currentPermissions.includes(action);

        const updatedPermissions = hasPermission
            ? currentPermissions.filter(p => p !== action)
            : [...currentPermissions, action];

        const updatedRole = {
            ...selectedRole,
            permissions: {
                ...selectedRole.permissions,
                [moduleId]: updatedPermissions
            }
        };

        setRoles(roles.map(r => r.id === selectedRole.id ? updatedRole : r));
        setSelectedRole(updatedRole);
        setShowConfirmModal(false);
        setPendingChange(null);
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Role name is required';
        if (roles.some(r => r.name.toLowerCase() === formData.name.toLowerCase() && r.id !== selectedRole?.id)) {
            errors.name = 'Role name already exists';
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddRole = () => {
        if (!validateForm()) return;

        const newRole = {
            id: Math.max(...roles.map(r => r.id)) + 1,
            name: formData.name,
            description: formData.description,
            isSystem: false,
            userCount: 0,
            permissions: modules.reduce((acc, mod) => ({ ...acc, [mod.id]: [] }), {})
        };

        setRoles([...roles, newRole]);
        setSelectedRole(newRole);
        setShowAddModal(false);
        setFormData({ name: '', description: '' });
    };

    const handleEditRole = () => {
        if (!validateForm()) return;

        const updatedRole = {
            ...selectedRole,
            name: formData.name,
            description: formData.description
        };

        setRoles(roles.map(r => r.id === selectedRole.id ? updatedRole : r));
        setSelectedRole(updatedRole);
        setShowEditModal(false);
    };

    const handleDeleteRole = () => {
        if (selectedRole.isSystem) return;
        
        setRoles(roles.filter(r => r.id !== selectedRole.id));
        setSelectedRole(roles[0]);
        setShowDeleteModal(false);
    };

    const openEditModal = () => {
        setFormData({ name: selectedRole.name, description: selectedRole.description });
        setShowEditModal(true);
    };

    const hasPermission = (moduleId, action) => {
        return selectedRole.permissions[moduleId]?.includes(action) || false;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Role & Permission Management</h1>
                    <p className="text-gray-400">Define roles and configure access permissions for each module</p>
                </div>
                <button 
                    className="btn-primary flex items-center gap-2"
                    onClick={() => setShowAddModal(true)}
                >
                    <Plus size={16} /> Create Role
                </button>
            </div>

            <div className="grid grid-cols-12 gap-6">
                {/* Roles List */}
                <div className="col-span-4 space-y-4">
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">System Roles</h3>
                        <div className="space-y-2">
                            {roles.map(role => (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRole(role)}
                                    className={`w-full p-4 rounded-xl text-left transition-all ${
                                        selectedRole.id === role.id
                                            ? 'bg-white/10 border border-white/20'
                                            : 'bg-white/5 border border-transparent hover:bg-white/8'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                                role.name === 'Admin' ? 'bg-purple-500/20' :
                                                role.name === 'Procurement Officer' ? 'bg-blue-500/20' :
                                                role.name === 'Vendor' ? 'bg-teal-500/20' :
                                                'bg-orange-500/20'
                                            }`}>
                                                <Shield size={18} className={
                                                    role.name === 'Admin' ? 'text-purple-400' :
                                                    role.name === 'Procurement Officer' ? 'text-blue-400' :
                                                    role.name === 'Vendor' ? 'text-teal-400' :
                                                    'text-orange-400'
                                                } />
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{role.name}</p>
                                                <p className="text-gray-500 text-xs">{role.userCount} users</p>
                                            </div>
                                        </div>
                                        {role.isSystem && (
                                            <span className="px-2 py-1 rounded-full bg-white/10 text-gray-400 text-xs">
                                                System
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-400 text-sm">{role.description}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Permission Matrix */}
                <div className="col-span-8">
                    <div className="glass-card">
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-white">{selectedRole.name} Permissions</h3>
                                <p className="text-gray-400 text-sm">{selectedRole.description}</p>
                            </div>
                            <div className="flex gap-2">
                                {!selectedRole.isSystem && (
                                    <>
                                        <button 
                                            onClick={openEditModal}
                                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                        >
                                            <Edit2 size={18} className="text-gray-400" />
                                        </button>
                                        <button 
                                            onClick={() => setShowDeleteModal(true)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                                        >
                                            <Trash2 size={18} className="text-red-400" />
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left p-4 text-gray-400 font-medium text-sm">Module</th>
                                        {actions.map(action => (
                                            <th key={action} className="text-center p-4 text-gray-400 font-medium text-sm capitalize">
                                                {action}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {modules.map((module) => {
                                        const Icon = module.icon;
                                        return (
                                            <tr key={module.id} className="border-b border-white/5 hover:bg-white/5">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                                                            <Icon size={16} className="text-gray-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-medium text-sm">{module.name}</p>
                                                            <p className="text-gray-500 text-xs">{module.description}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                {actions.map(action => (
                                                    <td key={action} className="p-4 text-center">
                                                        <button
                                                            onClick={() => handlePermissionToggle(module.id, action)}
                                                            disabled={selectedRole.name === 'Admin' && module.id === 'users' && action === 'view'}
                                                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                                                                hasPermission(module.id, action)
                                                                    ? 'bg-green-500/20 text-green-400'
                                                                    : 'bg-white/5 text-gray-500 hover:bg-white/10'
                                                            } ${selectedRole.name === 'Admin' && module.id === 'users' && action === 'view' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                                        >
                                                            {hasPermission(module.id, action) ? <Check size={16} /> : <X size={16} />}
                                                        </button>
                                                    </td>
                                                ))}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="p-4 border-t border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded bg-green-500/20 flex items-center justify-center">
                                        <Check size={10} className="text-green-400" />
                                    </div>
                                    <span className="text-gray-400">Enabled</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 rounded bg-white/5 flex items-center justify-center">
                                        <X size={10} className="text-gray-500" />
                                    </div>
                                    <span className="text-gray-400">Disabled</span>
                                </div>
                            </div>
                            {selectedRole.isSystem && (
                                <div className="flex items-center gap-2 text-yellow-400 text-sm">
                                    <Lock size={14} />
                                    <span>System roles have protected permissions</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Role Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">Create New Role</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Role Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.name ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                    placeholder="Enter role name"
                                />
                                {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 resize-none"
                                    placeholder="Enter role description"
                                    rows={3}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowAddModal(false); setFormData({ name: '', description: '' }); setFormErrors({}); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleAddRole} className="btn-primary">
                                Create Role
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Role Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">Edit Role</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Role Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className={`w-full px-4 py-2.5 bg-white/5 border ${formErrors.name ? 'border-red-500' : 'border-white/10'} rounded-xl text-white outline-none focus:border-white/30`}
                                />
                                {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30 resize-none"
                                    rows={3}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowEditModal(false); setFormErrors({}); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={handleEditRole} className="btn-primary">
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Role Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle size={32} className="text-red-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Delete Role</h2>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to delete the <strong className="text-white">{selectedRole.name}</strong> role? 
                                {selectedRole.userCount > 0 && (
                                    <span className="block mt-2 text-yellow-400">
                                        Warning: {selectedRole.userCount} users are assigned to this role.
                                    </span>
                                )}
                            </p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">
                                    Cancel
                                </button>
                                <button onClick={handleDeleteRole} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-full font-medium transition-colors">
                                    Delete Role
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Permission Change Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-4">
                                <Shield size={32} className="text-yellow-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Confirm Permission Change</h2>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to {hasPermission(pendingChange?.moduleId, pendingChange?.action) ? 'remove' : 'grant'} the <strong className="text-white">{pendingChange?.action}</strong> permission for <strong className="text-white">{modules.find(m => m.id === pendingChange?.moduleId)?.name}</strong>?
                            </p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => { setShowConfirmModal(false); setPendingChange(null); }} className="btn-secondary">
                                    Cancel
                                </button>
                                <button onClick={confirmPermissionChange} className="btn-primary">
                                    Confirm Change
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
