/**
 * =====================================================
 * INVOICE MATCHING API SERVICE
 * Handles all API calls to backend
 * =====================================================
 */

import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/invoice-matching';

// Get auth token from localStorage
const getAuthToken = () => {
    return sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || '';
};

export const invoiceMatchingAPI = {
    /**
     * Upload and compare two invoices
     * @param {File} file1 - First invoice file
     * @param {File} file2 - Second invoice file
     * @returns {Promise} Comparison result
     */
    async compareInvoices(file1, file2) {
        try {
            const formData = new FormData();
            formData.append('invoices', file1);
            formData.append('invoices', file2);

            console.log('📤 Uploading invoices to backend...');
            console.log('File 1:', file1.name, file1.type, file1.size);
            console.log('File 2:', file2.name, file2.type, file2.size);

            const response = await axios.post(`${API_BASE_URL}/compare`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${getAuthToken()}`
                },
                timeout: 60000 // 60 seconds timeout for Gemini processing
            });

            console.log('✅ Comparison successful:', response.data);
            return response.data;

        } catch (error) {
            console.error('❌ Comparison failed:', error);
            throw {
                message: error.response?.data?.message || error.message,
                status: error.response?.status,
                data: error.response?.data
            };
        }
    },

    /**
     * Get all comparisons
     * @param {number} page - Page number
     * @param {number} limit - Items per page
     * @param {string} status - Filter by status
     * @returns {Promise} List of comparisons
     */
    async getComparisons(page = 1, limit = 10, status = null) {
        try {
            const params = { page, limit };
            if (status) params.status = status;

            const response = await axios.get(`${API_BASE_URL}/comparisons`, {
                params,
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`
                }
            });

            return response.data;

        } catch (error) {
            console.error('Error fetching comparisons:', error);
            throw error;
        }
    },

    /**
     * Get comparison by ID
     * @param {number} id - Comparison ID
     * @returns {Promise} Comparison details
     */
    async getComparison(id) {
        try {
            const response = await axios.get(`${API_BASE_URL}/comparison/${id}`, {
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`
                }
            });

            return response.data;

        } catch (error) {
            console.error('Error fetching comparison:', error);
            throw error;
        }
    },

    /**
     * Approve comparison
     * @param {number} id - Comparison ID
     * @param {string} comments - Optional comments
     * @returns {Promise} Approval result
     */
    async approveComparison(id, comments = '') {
        try {
            const response = await axios.patch(
                `${API_BASE_URL}/comparison/${id}/approve`,
                { comments },
                {
                    headers: {
                        'Authorization': `Bearer ${getAuthToken()}`
                    }
                }
            );

            return response.data;

        } catch (error) {
            console.error('Error approving comparison:', error);
            throw error;
        }
    },

    /**
     * Flag comparison for review
     * @param {number} id - Comparison ID
     * @param {string} reason - Reason for flagging
     * @returns {Promise} Flag result
     */
    async flagComparison(id, reason) {
        try {
            const response = await axios.patch(
                `${API_BASE_URL}/comparison/${id}/flag`,
                { reason },
                {
                    headers: {
                        'Authorization': `Bearer ${getAuthToken()}`
                    }
                }
            );

            return response.data;

        } catch (error) {
            console.error('Error flagging comparison:', error);
            throw error;
        }
    }
};

export default invoiceMatchingAPI;
