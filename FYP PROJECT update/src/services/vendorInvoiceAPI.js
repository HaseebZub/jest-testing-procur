/**
 * =====================================================
 * VENDOR INVOICE API SERVICE
 * Frontend API calls for vendor invoice submission
 * =====================================================
 */

import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/vendor-invoices';

// Get auth token from localStorage
const getAuthToken = () => {
    return sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
};

// Create axios instance with auth
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add auth token to requests
apiClient.interceptors.request.use(
    (config) => {
        const token = getAuthToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

const vendorInvoiceAPI = {
    /**
     * Submit new invoice
     * @param {FormData} formData - Form data with invoice file and details
     */
    async submitInvoice(formData) {
        try {
            const response = await axios.post(`${API_BASE_URL}/submit`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${getAuthToken()}`
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error submitting invoice:', error);
            throw error.response?.data || error;
        }
    },

    /**
     * Get vendor's invoices
     * @param {string} status - Optional status filter
     */
    async getMyInvoices(status = null) {
        try {
            const params = status ? { status } : {};
            const response = await apiClient.get('/', { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching invoices:', error);
            throw error.response?.data || error;
        }
    },

    /**
     * Get pending invoices (for procurement)
     */
    async getPendingInvoices() {
        try {
            const response = await apiClient.get('/pending');
            return response.data;
        } catch (error) {
            console.error('Error fetching pending invoices:', error);
            throw error.response?.data || error;
        }
    },

    /**
     * Get processed invoices (approved/rejected) for procurement
     */
    async getProcessedInvoices() {
        try {
            const response = await apiClient.get('/processed');
            return response.data;
        } catch (error) {
            console.error('Error fetching processed invoices:', error);
            throw error.response?.data || error;
        }
    },

    /**
     * Get all invoices for admin oversight
     */
    async getAllInvoicesForAdmin() {
        try {
            const response = await apiClient.get('/admin/all');
            return response.data;
        } catch (error) {
            console.error('Error fetching all invoices for admin:', error);
            throw error.response?.data || error;
        }
    },

    /**
     * Update invoice status
     * @param {number} id - Invoice ID
     * @param {string} status - New status
     * @param {string} match_status - New match status
     */
    async updateInvoiceStatus(id, status, match_status) {
        try {
            const response = await apiClient.patch(`/${id}/status`, {
                status,
                match_status
            });
            return response.data;
        } catch (error) {
            console.error('Error updating invoice status:', error);
            throw error.response?.data || error;
        }
    }
};

export default vendorInvoiceAPI;
