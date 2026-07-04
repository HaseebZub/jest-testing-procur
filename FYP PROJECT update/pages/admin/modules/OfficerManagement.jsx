import React, { useState, useMemo } from 'react';
import {
    Search, Filter, Plus, Edit2, Trash2, Eye, UserCog, Mail, Phone,
    Building2, Shield, Clock, CheckCircle, XCircle, ChevronLeft,
    ChevronRight, Calendar, Activity, FileText, Award
} from 'lucide-react';
import { useCurrency } from '../../../src/context/CurrencyContext';

// Mock Officer Data
const initialOfficers = [
    { 
        id: 1, 
        name: 'Sarah Johnson', 
        employeeId: 'EMP-001',
        email: 'sarah.johnson@company.com',
        phone: '+92-21-12345678',
        department: 'Procurement',
        designation: 'Senior Procurement Officer',
        status: 'Active',
        joinDate: '2022-03-15',
        lastLogin: '2024-12-06 09:30:00',
        rfqsHandled: 45,
        contractsManaged: 23,
        approvalLimit: 5000000,
        supervisor: 'John Smith',
        certifications: ['CIPS Level 4', 'Supply Chain Management']
    },
    { 
        id: 2, 
        name: 'Mike Williams', 
        employeeId: 'EMP-002',
        email: 'mike.williams@company.com',
        phone: '+92-42-87654321',
        department: 'Procurement',
        designation: 'Procurement Officer',
        status: 'Active',
        joinDate: '2023-01-10',
        lastLogin: '2024-12-06 08:45:00',
        rfqsHandled: 32,
        contractsManaged: 15,
        approvalLimit: 2000000,
        supervisor: 'Sarah Johnson',
        certifications: ['CIPS Level 3']
    },
    { 
        id: 3, 
        name: 'Lisa Anderson', 
        employeeId: 'EMP-003',
        email: 'lisa.anderson@company.com',
        phone: '+92-51-11223344',
        department: 'Procurement',
        designation: 'Procurement Officer',
        status: 'Active',
        joinDate: '2023-06-20',
        lastLogin: '2024-12-05 17:20:00',
        rfqsHandled: 28,
        contractsManaged: 12,
        approvalLimit: 2000000,
        supervisor: 'Sarah Johnson',
        certifications: ['CPSM']
    },
    { 
        id: 4, 
        name: 'David Chen', 
        employeeId: 'EMP-004',
        email: 'david.chen@company.com',
        phone: '+92-21-55667788',
        department: 'Procurement',
        designation: 'Junior Procurement Officer',
        status: 'On Leave',
        joinDate: '2024-02-01',
        lastLogin: '2024-11-28 16:00:00',
        rfqsHandled: 12,
        contractsManaged: 5,
        approvalLimit: 500000,
        supervisor: 'Mike Williams',
        certifications: []
    },
    { 
        id: 5, 
        name: 'Emma Thompson', 
        employeeId: 'EMP-005',
        email: 'emma.thompson@company.com',
        phone: '+92-42-99887766',
        department: 'Procurement',
        designation: 'Procurement Officer',
        status: 'Inactive',
        joinDate: '2022-08-15',
        lastLogin: '2024-10-15 12:30:00',
        rfqsHandled: 55,
        contractsManaged: 28,
        approvalLimit: 0,
        supervisor: 'Sarah Johnson',
        certifications: ['CIPS Level 4', 'PMP']
    },
];

const departments = ['All Departments', 'Procurement', 'Finance', 'Operations', 'IT'];
const statusOptions = ['All Status', 'Active', 'Inactive', 'On Leave'];
const designations = ['Senior Procurement Officer', 'Procurement Officer', 'Junior Procurement Officer', 'Procurement Manager'];

export default function OfficerManagement() {
    const { formatAmount } = useCurrency();
    const [officers, setOfficers] = useState(initialOfficers);
    const [searchTerm, setSearchTerm] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All Departments');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [currentPage, setCurrentPage] = useState(1);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedOfficer, setSelectedOfficer] = useState(null);
    const itemsPerPage = 10;

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        employeeId: '',
        email: '',
        phone: '',
        department: 'Procurement',
        designation: 'Procurement Officer',
        approvalLimit: 1000000,
        supervisor: ''
    });
    const [formErrors, setFormErrors] = useState({});

    // Stats
    const stats = {
        total: officers.length,
        active: officers.filter(o => o.status === 'Active').length,
        onLeave: officers.filter(o => o.status === 'On Leave').length,
        totalRfqs: officers.reduce((sum, o) => sum + o.rfqsHandled, 0)
    };

    // Filtered Officers
    const filteredOfficers = useMemo(() => {
        return officers.filter(officer => {
            const matchesSearch = officer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  officer.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  officer.email.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesDepartment = departmentFilter === 'All Departments' || officer.department === departmentFilter;
            const matchesStatus = statusFilter === 'All Status' || officer.status === statusFilter;
            return matchesSearch && matchesDepartment && matchesStatus;
        });
    }, [officers, searchTerm, departmentFilter, statusFilter]);

    // Pagination
    const totalPages = Math.ceil(filteredOfficers.length / itemsPerPage);
    const paginatedOfficers = filteredOfficers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Name is required';
        if (!formData.employeeId.trim()) errors.employeeId = 'Employee ID is required';
        if (!formData.email.trim()) errors.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = 'Invalid email format';
        if (!formData.phone.trim()) errors.phone = 'Phone is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddOfficer = () => {
        if (!validateForm()) return;

        const newOfficer = {
            id: officers.length + 1,
            ...formData,
            status: 'Active',
            joinDate: new Date().toISOString().split('T')[0],
            lastLogin: '-',
            rfqsHandled: 0,
            contractsManaged: 0,
            certifications: []
        };
        setOfficers([...officers, newOfficer]);
        setShowAddModal(false);
        resetForm();
    };

    const handleEditOfficer = () => {
        if (!validateForm()) return;

        setOfficers(officers.map(o => o.id === selectedOfficer.id ? { ...o, ...formData } : o));
        setShowEditModal(false);
        setSelectedOfficer(null);
        resetForm();
    };

    const handleDeleteOfficer = () => {
        setOfficers(officers.filter(o => o.id !== selectedOfficer.id));
        setShowDeleteModal(false);
        setSelectedOfficer(null);
    };

    const toggleOfficerStatus = (officer) => {
        const newStatus = officer.status === 'Active' ? 'Inactive' : 'Active';
        setOfficers(officers.map(o => o.id === officer.id ? { ...o, status: newStatus } : o));
    };

    const openEditModal = (officer) => {
        setSelectedOfficer(officer);
        setFormData({
            name: officer.name,
            employeeId: officer.employeeId,
            email: officer.email,
            phone: officer.phone,
            department: officer.department,
            designation: officer.designation,
            approvalLimit: officer.approvalLimit,
            supervisor: officer.supervisor
        });
        setShowEditModal(true);
    };

    const resetForm = () => {
        setFormData({
            name: '',
            employeeId: '',
            email: '',
            phone: '',
            department: 'Procurement',
            designation: 'Procurement Officer',
            approvalLimit: 1000000,
            supervisor: ''
        });
        setFormErrors({});
    };

    const getStatusBadge = (status) => {
        const styles = {
            Active: 'bg-green-500/20 text-green-400 border-green-500/30',
            Inactive: 'bg-red-500/20 text-red-400 border-red-500/30',
            'On Leave': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
        };
        return styles[status] || styles.Active;
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Officer Management</h1>
                    <p className="text-gray-400">Manage procurement officers and their permissions</p>
                </div>
                <button onClick={() => { resetForm(); setShowAddModal(true); }} className="btn-primary flex items-center gap-2">
                    <Plus size={16} /> Add Officer
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Officers</p>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                            <UserCog size={20} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Active</p>
                            <p className="text-2xl font-bold text-green-400">{stats.active}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <CheckCircle size={20} className="text-green-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">On Leave</p>
                            <p className="text-2xl font-bold text-yellow-400">{stats.onLeave}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                            <Clock size={20} className="text-yellow-400" />
                        </div>
                    </div>
                </div>
                <div className="glass-card p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total RFQs Handled</p>
                            <p className="text-2xl font-bold text-blue-400">{stats.totalRfqs}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <FileText size={20} className="text-blue-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search officers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 outline-none focus:border-white/30"
                        />
                    </div>
                    <select
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                    >
                        {statusOptions.map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                </div>
            </div>

            {/* Officers Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Officer</th>
                                <th className="text-left p-4 text-gray-400 font-medium text-sm">Designation</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Status</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">RFQs</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Contracts</th>
                                <th className="text-right p-4 text-gray-400 font-medium text-sm">Approval Limit</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Last Login</th>
                                <th className="text-center p-4 text-gray-400 font-medium text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedOfficers.map((officer) => (
                                <tr key={officer.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-white font-bold">
                                                {officer.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{officer.name}</p>
                                                <p className="text-gray-500 text-xs">{officer.employeeId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <p className="text-gray-300 text-sm">{officer.designation}</p>
                                        <p className="text-gray-500 text-xs">{officer.department}</p>
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(officer.status)}`}>
                                            {officer.status === 'Active' && <CheckCircle size={12} />}
                                            {officer.status === 'Inactive' && <XCircle size={12} />}
                                            {officer.status === 'On Leave' && <Clock size={12} />}
                                            {officer.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center text-white font-medium">{officer.rfqsHandled}</td>
                                    <td className="p-4 text-center text-white font-medium">{officer.contractsManaged}</td>
                                    <td className="p-4 text-right text-white font-medium">
                                        {formatAmount(officer.approvalLimit, { compact: true })}
                                    </td>
                                    <td className="p-4 text-center text-gray-400 text-sm">
                                        {officer.lastLogin !== '-' ? officer.lastLogin.split(' ')[0] : '-'}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => { setSelectedOfficer(officer); setShowDetailsModal(true); }}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={16} className="text-gray-400" />
                                            </button>
                                            <button 
                                                onClick={() => openEditModal(officer)}
                                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} className="text-gray-400" />
                                            </button>
                                            <button 
                                                onClick={() => toggleOfficerStatus(officer)}
                                                className={`p-2 rounded-lg transition-colors ${officer.status === 'Active' ? 'hover:bg-red-500/20' : 'hover:bg-green-500/20'}`}
                                                title={officer.status === 'Active' ? 'Deactivate' : 'Activate'}
                                            >
                                                {officer.status === 'Active' ? 
                                                    <XCircle size={16} className="text-red-400" /> : 
                                                    <CheckCircle size={16} className="text-green-400" />
                                                }
                                            </button>
                                            <button 
                                                onClick={() => { setSelectedOfficer(officer); setShowDeleteModal(true); }}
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
                        Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredOfficers.length)} of {filteredOfficers.length} officers
                    </p>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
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
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <ChevronRight size={18} className="text-gray-400" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Add/Edit Officer Modal */}
            {(showAddModal || showEditModal) && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-2xl p-6 animate-in fade-in zoom-in duration-300">
                        <h2 className="text-xl font-bold text-white mb-6">
                            {showAddModal ? 'Add New Officer' : 'Edit Officer'}
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Full Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.name ? 'border-red-500' : 'border-white/10'}`}
                                    placeholder="Enter full name"
                                />
                                {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Employee ID *</label>
                                <input
                                    type="text"
                                    value={formData.employeeId}
                                    onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                                    className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.employeeId ? 'border-red-500' : 'border-white/10'}`}
                                    placeholder="EMP-XXX"
                                />
                                {formErrors.employeeId && <p className="text-red-400 text-xs mt-1">{formErrors.employeeId}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.email ? 'border-red-500' : 'border-white/10'}`}
                                    placeholder="email@company.com"
                                />
                                {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Phone *</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white outline-none focus:border-white/30 ${formErrors.phone ? 'border-red-500' : 'border-white/10'}`}
                                    placeholder="+92-XX-XXXXXXXX"
                                />
                                {formErrors.phone && <p className="text-red-400 text-xs mt-1">{formErrors.phone}</p>}
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Department</label>
                                <select
                                    value={formData.department}
                                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    {departments.filter(d => d !== 'All Departments').map(dept => <option key={dept} value={dept}>{dept}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Designation</label>
                                <select
                                    value={formData.designation}
                                    onChange={(e) => setFormData({...formData, designation: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                >
                                    {designations.map(des => <option key={des} value={des}>{des}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Approval Limit</label>
                                <input
                                    type="number"
                                    value={formData.approvalLimit}
                                    onChange={(e) => setFormData({...formData, approvalLimit: parseInt(e.target.value)})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Supervisor</label>
                                <input
                                    type="text"
                                    value={formData.supervisor}
                                    onChange={(e) => setFormData({...formData, supervisor: e.target.value})}
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white outline-none focus:border-white/30"
                                    placeholder="Supervisor name"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button onClick={() => { setShowAddModal(false); setShowEditModal(false); resetForm(); }} className="btn-secondary">
                                Cancel
                            </button>
                            <button onClick={showAddModal ? handleAddOfficer : handleEditOfficer} className="btn-primary">
                                {showAddModal ? 'Add Officer' : 'Update Officer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Officer Details Modal */}
            {showDetailsModal && selectedOfficer && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-2xl p-6 animate-in fade-in zoom-in duration-300">
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center text-white text-xl font-bold">
                                    {selectedOfficer.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">{selectedOfficer.name}</h2>
                                    <p className="text-gray-400">{selectedOfficer.designation}</p>
                                </div>
                            </div>
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${getStatusBadge(selectedOfficer.status)}`}>
                                {selectedOfficer.status}
                            </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <div className="glass-card p-4">
                                <p className="text-gray-400 text-sm">RFQs Handled</p>
                                <p className="text-2xl font-bold text-white">{selectedOfficer.rfqsHandled}</p>
                            </div>
                            <div className="glass-card p-4">
                                <p className="text-gray-400 text-sm">Contracts</p>
                                <p className="text-2xl font-bold text-white">{selectedOfficer.contractsManaged}</p>
                            </div>
                            <div className="glass-card p-4">
                                <p className="text-gray-400 text-sm">Approval Limit</p>
                                <p className="text-2xl font-bold text-white">{formatAmount(selectedOfficer.approvalLimit, { compact: true })}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mb-6">
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold text-white">Contact</h3>
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Mail size={16} className="text-gray-500" />
                                    {selectedOfficer.email}
                                </div>
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Phone size={16} className="text-gray-500" />
                                    {selectedOfficer.phone}
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-lg font-semibold text-white">Work Info</h3>
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Building2 size={16} className="text-gray-500" />
                                    {selectedOfficer.department}
                                </div>
                                <div className="flex items-center gap-3 text-gray-300">
                                    <Calendar size={16} className="text-gray-500" />
                                    Joined: {selectedOfficer.joinDate}
                                </div>
                            </div>
                        </div>

                        {selectedOfficer.certifications.length > 0 && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-white mb-3">Certifications</h3>
                                <div className="flex flex-wrap gap-2">
                                    {selectedOfficer.certifications.map((cert, index) => (
                                        <span key={index} className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 flex items-center gap-2">
                                            <Award size={14} />
                                            {cert}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button onClick={() => setShowDetailsModal(false)} className="btn-secondary">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && selectedOfficer && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card w-full max-w-md p-6 animate-in fade-in zoom-in duration-300">
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                                <Trash2 size={32} className="text-red-400" />
                            </div>
                            <h2 className="text-xl font-bold text-white mb-2">Delete Officer</h2>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to delete <span className="text-white font-medium">{selectedOfficer.name}</span>? 
                                This action cannot be undone.
                            </p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => { setShowDeleteModal(false); setSelectedOfficer(null); }} className="btn-secondary">
                                    Cancel
                                </button>
                                <button onClick={handleDeleteOfficer} className="btn-primary bg-red-500 hover:bg-red-600">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
