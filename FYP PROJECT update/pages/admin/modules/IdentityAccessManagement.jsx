import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Shield, Users, UserCog, Search, Trash2, Save, Plus } from 'lucide-react';
import apiClient from '../../../src/services/apiClient';

const ROLE_LABELS = {
    admin: 'Admin',
    procurement_officer: 'Procurement Officer',
    vendor: 'Vendor'
};

export default function IdentityAccessManagement() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [selectedUser, setSelectedUser] = useState(null);
    const [userToDelete, setUserToDelete] = useState(null);
    const [editingPermissions, setEditingPermissions] = useState({});
    const [notice, setNotice] = useState(null);
    const noticeTimeoutRef = useRef(null);
    const [newUserForm, setNewUserForm] = useState({
        name: '',
        email: '',
        password: '',
        roleId: ''
    });

    const setUiNotice = (type, message) => {
        setNotice({ type, message });
        if (noticeTimeoutRef.current) {
            clearTimeout(noticeTimeoutRef.current);
        }
        noticeTimeoutRef.current = setTimeout(() => setNotice(null), 2500);
    };

    const loadData = async () => {
        try {
            setLoading(true);
            const [usersRes, rolesRes] = await Promise.all([
                apiClient.get('/users'),
                apiClient.get('/roles')
            ]);

            const rolesData = rolesRes.data?.roles || [];
            const usersData = usersRes.data?.users || [];

            const activeRoles = rolesData.filter((role) => role.name !== 'auditor');
            setRoles(activeRoles);
            setUsers(usersData);

            if (selectedUser?.id) {
                const refreshedSelected = usersData.find((u) => Number(u.id) === Number(selectedUser.id)) || null;
                setSelectedUser(refreshedSelected);
            }

            if ((!newUserForm.roleId || !activeRoles.some((r) => String(r.id) === String(newUserForm.roleId))) && activeRoles.length > 0) {
                const officerRole = activeRoles.find((r) => r.name === 'procurement_officer');
                setNewUserForm((prev) => ({ ...prev, roleId: String(officerRole?.id || activeRoles[0].id) }));
            }
        } catch (err) {
            console.error('Failed to load IAM data:', err);
            setUiNotice('error', err.response?.data?.error || 'Failed to load IAM data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        return () => {
            if (noticeTimeoutRef.current) {
                clearTimeout(noticeTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (selectedUser?.roleObj?.permissions) {
            setEditingPermissions(selectedUser.roleObj.permissions);
        }
    }, [selectedUser]);

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const name = user.name || '';
            const email = user.email || '';
            const roleName = user.role || '';

            const matchesSearch =
                name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                email.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesRole = roleFilter === 'all' || roleName.toLowerCase() === roleFilter.toLowerCase();
            return matchesSearch && matchesRole;
        });
    }, [users, searchTerm, roleFilter]);

    const officerCount = users.filter((u) => u.role === 'procurement_officer').length;

    const handleRoleChange = async (userId, nextRoleId) => {
        try {
            await apiClient.patch(`/users/${userId}/role`, { roleId: Number(nextRoleId) });
            await loadData();
            setUiNotice('success', 'User role updated successfully');
        } catch (err) {
            console.error('Failed to update user role:', err);
            setUiNotice('error', err.response?.data?.error || 'Failed to update role');
        }
    };

    const handleDeleteUser = async (userId) => {
        try {
            await apiClient.delete(`/users/${userId}`);
            if (selectedUser?.id === userId) {
                setSelectedUser(null);
            }
            setUserToDelete(null);
            await loadData();
            setUiNotice('success', 'User deleted successfully');
        } catch (err) {
            console.error('Failed to delete user:', err);
            setUiNotice('error', err.response?.data?.error || 'Failed to delete user');
        }
    };

    const handleCreateUser = async () => {
        if (!newUserForm.name || !newUserForm.email || !newUserForm.password || !newUserForm.roleId) {
            setUiNotice('error', 'Please fill all required fields');
            return;
        }

        try {
            await apiClient.post('/users', {
                name: newUserForm.name,
                email: newUserForm.email,
                password: newUserForm.password,
                roleId: Number(newUserForm.roleId)
            });

            setNewUserForm({
                name: '',
                email: '',
                password: '',
                roleId: String(roles[0]?.id || '')
            });

            await loadData();
            setUiNotice('success', 'User created successfully');
        } catch (err) {
            console.error('Failed to create user:', err);
            setUiNotice('error', err.response?.data?.error || 'Failed to create user');
        }
    };

    const togglePermission = (moduleKey, action) => {
        setEditingPermissions((prev) => {
            const currentActions = prev[moduleKey] || [];
            const hasAction = currentActions.includes(action);
            const nextActions = hasAction
                ? currentActions.filter((item) => item !== action)
                : [...currentActions, action];

            return {
                ...prev,
                [moduleKey]: nextActions
            };
        });
    };

    const savePermissions = async () => {
        if (!selectedUser?.roleObj?.id) return;

        try {
            await apiClient.put(`/roles/${selectedUser.roleObj.id}/permissions`, {
                permissions: editingPermissions
            });
            await loadData();
            setUiNotice('success', 'Permissions updated successfully');
        } catch (err) {
            console.error('Failed to save permissions:', err);
            setUiNotice('error', err.response?.data?.error || 'Failed to save permissions');
        }
    };

    const resolveUserRoleId = (user) => {
        if (user?.roleObj?.id && roles.some((r) => Number(r.id) === Number(user.roleObj.id))) {
            return String(user.roleObj.id);
        }

        const byName = roles.find((r) => r.name?.toLowerCase() === String(user?.role || '').toLowerCase());
        return byName ? String(byName.id) : '';
    };

    const permissionModules = useMemo(() => {
        return Object.keys(editingPermissions || {}).sort();
    }, [editingPermissions]);

    const allActions = useMemo(() => {
        const actionSet = new Set();
        for (const moduleName of permissionModules) {
            const actions = editingPermissions[moduleName] || [];
            actions.forEach((action) => actionSet.add(action));
        }
        return Array.from(actionSet).sort();
    }, [editingPermissions, permissionModules]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">User Management</h1>
                    <p className="text-gray-400">Unified user, officer, and role permission management</p>
                </div>
            </div>

            {notice && (
                <div className={`glass-card p-3 border ${notice.type === 'success' ? 'border-green-500/40 text-green-300' : 'border-red-500/40 text-red-300'}`}>
                    {notice.message}
                </div>
            )}

            <div className="grid grid-cols-3 gap-4">
                <div className="glass-card p-4">
                    <p className="text-gray-400 text-sm">Total Users</p>
                    <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-gray-400 text-sm">Officers</p>
                    <p className="text-2xl font-bold text-cyan-400 mt-1">{officerCount}</p>
                </div>
                <div className="glass-card p-4">
                    <p className="text-gray-400 text-sm">Roles</p>
                    <p className="text-2xl font-bold text-purple-400 mt-1">{roles.length}</p>
                </div>
            </div>

            <div className="glass-card p-4 space-y-4">
                <h3 className="text-white font-semibold">Create User</h3>
                <div className="grid grid-cols-4 gap-3">
                    <input
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                        placeholder="Name"
                        value={newUserForm.name}
                        onChange={(e) => setNewUserForm((prev) => ({ ...prev, name: e.target.value }))}
                    />
                    <input
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                        placeholder="Email"
                        value={newUserForm.email}
                        onChange={(e) => setNewUserForm((prev) => ({ ...prev, email: e.target.value }))}
                    />
                    <input
                        type="password"
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                        placeholder="Password"
                        value={newUserForm.password}
                        onChange={(e) => setNewUserForm((prev) => ({ ...prev, password: e.target.value }))}
                    />
                    <div className="flex gap-2">
                        <select
                            className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                            value={newUserForm.roleId}
                            onChange={(e) => setNewUserForm((prev) => ({ ...prev, roleId: e.target.value }))}
                        >
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {ROLE_LABELS[role.name] || role.name}
                                </option>
                            ))}
                        </select>
                        <button className="btn-primary flex items-center gap-2" onClick={handleCreateUser}>
                            <Plus size={16} /> Add
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-7 space-y-4">
                    <div className="glass-card p-4">
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                                    placeholder="Search by user name or email"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <select
                                className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <option value="all">All Roles</option>
                                {roles.map((role) => (
                                    <option key={role.id} value={role.name}>
                                        {ROLE_LABELS[role.name] || role.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="glass-card overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">User</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Role</th>
                                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Type</th>
                                    <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {!loading && filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className={`border-b border-white/5 hover:bg-white/5 cursor-pointer ${selectedUser?.id === user.id ? 'bg-white/10' : ''}`}
                                        onClick={() => setSelectedUser(user)}
                                    >
                                        <td className="p-4">
                                            <p className="text-white font-medium">{user.name}</p>
                                            <p className="text-gray-500 text-xs">{user.email}</p>
                                        </td>
                                        <td className="p-4">
                                            <select
                                                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
                                                value={resolveUserRoleId(user)}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                            >
                                                {roles.map((role) => (
                                                    <option key={role.id} value={role.id}>
                                                        {ROLE_LABELS[role.name] || role.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            {user.role === 'procurement_officer' ? (
                                                <span className="px-2 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs inline-flex items-center gap-1">
                                                    <UserCog size={12} /> Officer
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs inline-flex items-center gap-1">
                                                    <Users size={12} /> User
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button
                                                className="p-2 hover:bg-red-500/20 rounded-lg"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setUserToDelete(user);
                                                }}
                                            >
                                                <Trash2 size={15} className="text-red-300" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="col-span-5">
                    <div className="glass-card p-4 h-full">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-white font-semibold flex items-center gap-2">
                                <Shield size={18} />
                                Permission Matrix
                            </h3>
                            <button className="btn-primary py-2 px-3 text-sm flex items-center gap-2" onClick={savePermissions} disabled={!selectedUser}>
                                <Save size={14} /> Save
                            </button>
                        </div>

                        {!selectedUser && <p className="text-gray-500 text-sm">Select a user to view and edit role permissions.</p>}

                        {selectedUser && (
                            <div className="space-y-4 max-h-[560px] overflow-auto pr-1">
                                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-white font-medium">{selectedUser.name}</p>
                                    <p className="text-xs text-gray-400">Role: {ROLE_LABELS[selectedUser.role] || selectedUser.role}</p>
                                </div>

                                {permissionModules.length === 0 && (
                                    <p className="text-gray-500 text-sm">No permissions available for this role.</p>
                                )}

                                {permissionModules.map((moduleKey) => (
                                    <div key={moduleKey} className="p-3 rounded-xl bg-white/5 border border-white/10">
                                        <p className="text-sm text-white mb-2 capitalize">{moduleKey}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {allActions.map((action) => {
                                                const checked = (editingPermissions[moduleKey] || []).includes(action);
                                                return (
                                                    <button
                                                        key={`${moduleKey}_${action}`}
                                                        onClick={() => togglePermission(moduleKey, action)}
                                                        className={`px-2.5 py-1.5 rounded-lg text-xs border ${checked ? 'bg-green-500/20 text-green-300 border-green-500/40' : 'bg-white/5 text-gray-400 border-white/10'}`}
                                                    >
                                                        {action}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {userToDelete && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="glass-card max-w-md w-full p-5 space-y-4 border border-white/10">
                        <h3 className="text-white text-lg font-semibold">Delete User</h3>
                        <p className="text-gray-300 text-sm">
                            Delete <span className="text-white font-medium">{userToDelete.name}</span>? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-2">
                            <button className="btn-secondary" onClick={() => setUserToDelete(null)}>Cancel</button>
                            <button className="btn-primary bg-red-600 hover:bg-red-700" onClick={() => handleDeleteUser(userToDelete.id)}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
