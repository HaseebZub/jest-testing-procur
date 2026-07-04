const ContractService = require('../services/ContractService');
const pool = require('../config/db');
const { logAudit } = require('./auditController');
const { createNotification, notifyAdmins, notifyVendorUser } = require('./notificationController');

/**
 * Create a new contract
 */
exports.createContract = async (req, res) => {
    try {
        const {
            vendorId, vendorName, title, description, startDate, endDate,
            value, currency = 'PKR', terms
        } = req.body;
        const { tenantId, id: userId, role } = req.user;

        // Validate permission
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can create contracts' });
        }

        // Validate required fields - accept either vendorId or vendorName
        if (!vendorId && !vendorName) {
            return res.status(400).json({ 
                error: 'Vendor ID or vendor name is required' 
            });
        }

        if (!title || !startDate || !endDate || !value) {
            return res.status(400).json({ 
                error: 'Title, start date, end date, and value are required' 
            });
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (start < today) {
            return res.status(400).json({ error: 'Start date cannot be in the past' });
        }
        if (start >= end) {
            return res.status(400).json({ error: 'End date must be after start date' });
        }

        // Create contract
        const contract = await ContractService.createContract({
            tenantId,
            vendorId: vendorId || null,
            vendorName: vendorName || null,
            createdBy: userId,
            title,
            description,
            startDate,
            endDate,
            value,
            currency,
            terms
        });

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'CREATE', module: 'Contracts', details: `Created contract "${title}" with ${vendorName || 'vendor'} — ${currency} ${value}`, severity: 'info', entityType: 'contract', entityId: String(contract.id), ipAddress: req.ip });
        notifyAdmins({ tenantId, type: 'info', title: 'New Contract Created', message: `${req.user.email} created contract "${title}" worth ${currency} ${value}`, entityType: 'contract', entityId: String(contract.id) });
        // Also notify the procurement officer who created the contract
        createNotification({ tenantId, userId, type: 'info', title: 'Contract Submitted For Approval', message: `Contract "${title}" with ${vendorName || 'vendor'} (${currency} ${value}) was submitted and is pending admin approval.`, entityType: 'contract', entityId: String(contract.id) });

        res.status(201).json({
            message: 'Contract created successfully',
            contract
        });
    } catch (error) {
        console.error('❌ Error creating contract:', error);
        console.error('Error details:', {
            message: error.message,
            code: error.code,
            detail: error.detail,
            stack: error.stack
        });
        res.status(500).json({ 
            error: error.message || 'Failed to create contract',
            details: error.detail || error.code
        });
    }
};

/**
 * Get all contracts for a tenant
 */
exports.getContracts = async (req, res) => {
    try {
        const { tenantId, role, vendorId: userVendorId } = req.user;
        const { status, approvalStatus, vendorId, createdBy } = req.query;

        const filters = {};
        if (status) filters.status = status;
        if (approvalStatus) filters.approvalStatus = approvalStatus;
        if (vendorId) filters.vendorId = parseInt(vendorId);
        if (createdBy) filters.createdBy = parseInt(createdBy);

        // Vendor users should only see their own contracts
        if (role === 'vendor') {
            if (!userVendorId) {
                return res.json({
                    message: 'Contracts retrieved successfully',
                    count: 0,
                    contracts: []
                });
            }
            filters.vendorSelfId = userVendorId;
        }

        const contracts = await ContractService.getContracts(tenantId, filters);

        res.json({
            message: 'Contracts retrieved successfully',
            count: contracts.length,
            contracts
        });
    } catch (error) {
        console.error('Error retrieving contracts:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Get contract by ID
 */
exports.getContractById = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId, role, vendorId: userVendorId } = req.user;

        const contract = await ContractService.getContractById(id, tenantId);

        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (role === 'vendor') {
            if (!userVendorId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            let isOwnContract = Number(contract.vendor_id) === Number(userVendorId);

            // Backward compatibility for legacy rows where vendor_id is NULL.
            if (!isOwnContract && contract.vendor_name) {
                const vendorNameRes = await pool.query(
                    `SELECT company_name
                     FROM vendors
                     WHERE id = $1 AND tenant_id = $2
                     LIMIT 1`,
                    [userVendorId, tenantId]
                );
                const myVendorName = vendorNameRes.rows[0]?.company_name;
                if (myVendorName) {
                    isOwnContract = String(contract.vendor_name).trim().toLowerCase() === String(myVendorName).trim().toLowerCase();
                }
            }

            if (!isOwnContract) {
                return res.status(403).json({ error: 'Access denied' });
            }
        }

        res.json({
            message: 'Contract retrieved successfully',
            contract
        });
    } catch (error) {
        console.error('Error retrieving contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Update contract (procurement officer before approval)
 */
exports.updateContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId, id: userId, role } = req.user;
        const updates = req.body;

        // Verify ownership or admin
        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (contract.created_by !== userId && role !== 'admin') {
            return res.status(403).json({ error: 'Only contract creator can update' });
        }

        if (contract.approval_status !== 'pending') {
            return res.status(400).json({ error: 'Can only update pending contracts' });
        }

        const updatedContract = await ContractService.updateContract(id, tenantId, updates);

        res.json({
            message: 'Contract updated successfully',
            contract: updatedContract
        });
    } catch (error) {
        console.error('Error updating contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Approve contract (admin only)
 */
exports.approveContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId, id: userId, role } = req.user;

        // Verify admin role
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can approve contracts' });
        }

        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (contract.approval_status !== 'pending') {
            return res.status(400).json({ error: 'Contract is not pending approval' });
        }

        const approvedContract = await ContractService.approveContract(id, tenantId, userId);

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'APPROVE', module: 'Contracts', details: `Approved contract #${id}`, severity: 'info', entityType: 'contract', entityId: String(id), ipAddress: req.ip, metadata: { previousStatus: 'pending', newStatus: 'approved' } });
        notifyAdmins({ tenantId, type: 'success', title: 'Contract Approved', message: `Admin ${req.user.email} approved contract #${id}`, entityType: 'contract', entityId: String(id) });

        // Notify the procurement officer who created this contract
        if (contract.created_by) {
            createNotification({
                tenantId,
                userId: contract.created_by,
                type: 'success',
                title: 'Contract Approved',
                message: `Your contract "${contract.title}" was approved by admin and is now active.`,
                entityType: 'contract',
                entityId: String(id)
            });
        }

        // Notify the vendor only after approval so contract appears in vendor module flow
        if (contract.vendor_id) {
            notifyVendorUser({
                tenantId,
                vendorId: contract.vendor_id,
                type: 'success',
                title: 'New Contract Approved',
                message: `A new contract "${contract.title}" has been approved and is now available in your Contracts module.`,
                entityType: 'contract',
                entityId: String(id)
            });
        }

        res.json({
            message: 'Contract approved successfully',
            contract: approvedContract
        });
    } catch (error) {
        console.error('Error approving contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Reject contract (admin only)
 */
exports.rejectContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const { tenantId, id: userId, role } = req.user;

        // Verify admin role
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can reject contracts' });
        }

        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (contract.approval_status !== 'pending') {
            return res.status(400).json({ error: 'Contract is not pending approval' });
        }

        const rejectedContract = await ContractService.rejectContract(id, tenantId, reason);

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'REJECT', module: 'Contracts', details: `Rejected contract #${id}${reason ? ' — Reason: ' + reason : ''}`, severity: 'warning', entityType: 'contract', entityId: String(id), ipAddress: req.ip, metadata: { previousStatus: 'pending', newStatus: 'rejected', reason } });
        notifyAdmins({ tenantId, type: 'warning', title: 'Contract Rejected', message: `Admin ${req.user.email} rejected contract #${id}`, entityType: 'contract', entityId: String(id) });

        // Notify the procurement officer who created this contract
        if (contract.created_by) {
            createNotification({
                tenantId,
                userId: contract.created_by,
                type: 'warning',
                title: 'Contract Rejected',
                message: `Your contract "${contract.title}" was rejected by admin${reason ? `. Reason: ${reason}` : '.'}`,
                entityType: 'contract',
                entityId: String(id)
            });
        }

        res.json({
            message: 'Contract rejected successfully',
            contract: rejectedContract
        });
    } catch (error) {
        console.error('Error rejecting contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Terminate active contract (admin only)
 */
exports.terminateContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const { tenantId, id: userId, role } = req.user;

        // Verify admin role
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can terminate contracts' });
        }

        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (contract.status !== 'active') {
            return res.status(400).json({ error: 'Only active contracts can be terminated' });
        }

        const terminatedContract = await ContractService.terminateContract(id, tenantId, reason);

        // Audit + Notification
        logAudit({ tenantId, userId, userName: req.user.email, userRole: role, action: 'TERMINATE', module: 'Contracts', details: `Terminated contract #${id}${reason ? ' — Reason: ' + reason : ''}`, severity: 'critical', entityType: 'contract', entityId: String(id), ipAddress: req.ip, metadata: { previousStatus: 'active', newStatus: 'terminated', reason } });
        notifyAdmins({ tenantId, type: 'critical', title: 'Contract Terminated', message: `Admin ${req.user.email} terminated contract #${id}`, entityType: 'contract', entityId: String(id) });

        res.json({
            message: 'Contract terminated successfully',
            contract: terminatedContract
        });
    } catch (error) {
        console.error('Error terminating contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Renew contract (create new contract for renewal)
 */
exports.renewContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { newEndDate } = req.body;
        const { tenantId, id: userId, role } = req.user;

        // Verify procurement officer or admin
        if (role !== 'procurement_officer' && role !== 'admin') {
            return res.status(403).json({ error: 'Only procurement officers can renew contracts' });
        }

        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (!newEndDate) {
            return res.status(400).json({ error: 'New end date is required' });
        }

        const newEnd = new Date(newEndDate);
        const oldEnd = new Date(contract.end_date);

        if (newEnd <= oldEnd) {
            return res.status(400).json({ error: 'New end date must be after current end date' });
        }

        const newContract = await ContractService.renewContract(id, tenantId, newEndDate, userId);

        res.json({
            message: 'Contract renewal created successfully. Pending admin approval.',
            contract: newContract
        });
    } catch (error) {
        console.error('Error renewing contract:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Get pending contracts (admin)
 */
exports.getPendingContracts = async (req, res) => {
    try {
        const { tenantId, role } = req.user;

        // Verify admin role
        if (role !== 'admin') {
            return res.status(403).json({ error: 'Only admins can view pending contracts' });
        }

        const contracts = await ContractService.getPendingContracts(tenantId);

        res.json({
            message: 'Pending contracts retrieved',
            count: contracts.length,
            contracts
        });
    } catch (error) {
        console.error('Error retrieving pending contracts:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Get contracts for vendor
 */
exports.getVendorContracts = async (req, res) => {
    try {
        const { vendorId } = req.params;
        const { tenantId, role, vendorId: userVendorId } = req.user;

        let targetVendorId = parseInt(vendorId, 10);
        if (role === 'vendor') {
            if (!userVendorId) {
                return res.status(403).json({ error: 'Access denied' });
            }
            targetVendorId = userVendorId;
        }

        const contracts = await ContractService.getVendorContracts(targetVendorId, tenantId);

        res.json({
            message: 'Vendor contracts retrieved',
            count: contracts.length,
            contracts
        });
    } catch (error) {
        console.error('Error retrieving vendor contracts:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Get contract statistics
 */
exports.getContractStats = async (req, res) => {
    try {
        const { tenantId } = req.user;

        const stats = await ContractService.getContractStats(tenantId);

        res.json({
            message: 'Contract statistics retrieved',
            stats
        });
    } catch (error) {
        console.error('Error retrieving contract stats:', error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * Delete contract (pending only)
 */
exports.deleteContract = async (req, res) => {
    try {
        const { id } = req.params;
        const { tenantId, id: userId, role } = req.user;

        // Verify ownership or admin
        const contract = await ContractService.getContractById(id, tenantId);
        if (!contract) {
            return res.status(404).json({ error: 'Contract not found' });
        }

        if (contract.created_by !== userId && role !== 'admin') {
            return res.status(403).json({ error: 'Only contract creator can delete' });
        }

        // Admin can permanently delete already terminated contracts.
        if (role === 'admin' && contract.status === 'terminated') {
            await ContractService.deleteContract(id, tenantId, { hardDelete: true });
            return res.json({ message: 'Contract permanently deleted successfully' });
        }

        if (contract.approval_status !== 'pending') {
            return res.status(400).json({ error: 'Can only delete pending contracts (or terminated contracts by admin)' });
        }

        await ContractService.deleteContract(id, tenantId);

        res.json({ message: 'Contract deleted successfully' });
    } catch (error) {
        console.error('Error deleting contract:', error);
        res.status(500).json({ error: error.message });
    }
};
