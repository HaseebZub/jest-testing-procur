/**
 * =====================================================
 * VENDOR API SERVICE
 * Centralized API calls for all vendor portal modules
 * =====================================================
 */

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () =>
    sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || localStorage.getItem('auth_token') || localStorage.getItem('token');

const authHeaders = () => ({
    'Authorization': `Bearer ${getToken()}`,
    'Content-Type': 'application/json'
});

const handleResponse = async (res) => {
    if (!res.ok) {
        const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` }));
        throw new Error(err.message || err.error || `Request failed with ${res.status}`);
    }
    return res.json();
};

// ── Purchase Orders ────────────────────────────────────────────────────────────
export const poAPI = {
    getMyPOs: () =>
        fetch(`${BASE}/pos`, { headers: authHeaders() }).then(handleResponse),
    getPOById: (id) =>
        fetch(`${BASE}/pos/${id}`, { headers: authHeaders() }).then(handleResponse),
    respondToPO: (id, data) =>
        fetch(`${BASE}/pos/${id}/respond`, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify(data)
        }).then(handleResponse),
    downloadPDF: (id) =>
        fetch(`${BASE}/pos/${id}/pdf`, { headers: authHeaders() })
};

// ── Contracts ─────────────────────────────────────────────────────────────────
export const contractAPI = {
    getMyContracts: () =>
        fetch(`${BASE}/contracts?approvalStatus=approved`, { headers: authHeaders() }).then(handleResponse),
    getContractById: (id) =>
        fetch(`${BASE}/contracts/${id}`, { headers: authHeaders() }).then(handleResponse),
    getContractPDF: (id) =>
        fetch(`${BASE}/contracts/${id}/pdf`, { headers: authHeaders() })
};

// ── Performance ───────────────────────────────────────────────────────────────
export const performanceAPI = {
    getMyPerformance: () =>
        fetch(`${BASE}/vendor-performance/my`, { headers: authHeaders() }).then(handleResponse),
    getPerformanceTrend: () =>
        fetch(`${BASE}/vendor-performance/trend`, { headers: authHeaders() }).then(handleResponse)
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationAPI = {
    getAll: () =>
        fetch(`${BASE}/notifications`, { headers: authHeaders() }).then(handleResponse),
    markRead: (id) =>
        fetch(`${BASE}/notifications/${id}/read`, {
            method: 'PATCH',
            headers: authHeaders()
        }).then(handleResponse),
    markAllRead: () =>
        fetch(`${BASE}/notifications/read-all`, {
            method: 'PATCH',
            headers: authHeaders()
        }).then(handleResponse),
    archive: (id) =>
        fetch(`${BASE}/notifications/${id}`, {
            method: 'DELETE',
            headers: authHeaders()
        }).then(handleResponse)
};

// ── Profile ───────────────────────────────────────────────────────────────────
export const profileAPI = {
    getProfile: () =>
        fetch(`${BASE}/auth/me`, { headers: authHeaders() }).then(handleResponse),
    updateProfile: (data) =>
        fetch(`${BASE}/auth/profile`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify({
                name: data.contactPerson,
                email: data.email,
                phone: data.phone,
                company_name: data.companyName,
                tax_id: data.taxNumber,
                bank_name: data.bankDetails || null,
                bank_account: data.bankDetails || null,
                iban: data.bankDetails || null
            })
        }).then(handleResponse),
    changePassword: (data) =>
        fetch(`${BASE}/auth/password`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify({
                currentPassword: data.old_password,
                newPassword: data.new_password
            })
        }).then(handleResponse),
    uploadCertification: (formData) =>
        fetch(`${BASE}/vendor-profile/certifications`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${getToken()}` },
            body: formData
        }).then(handleResponse)
};

// ── Quotations (Bids) ─────────────────────────────────────────────────────────
export const quotationAPI = {
    getMyBids: () =>
        fetch(`${BASE}/bids/my-bids`, { headers: authHeaders() }).then(handleResponse),
    getBidById: (id) =>
        fetch(`${BASE}/bids/${id}`, { headers: authHeaders() }).then(handleResponse)
};

// ── Invoices (enhanced) ───────────────────────────────────────────────────────
export const invoiceAPI = {
    getMyPOsForInvoice: () =>
        fetch(`${BASE}/purchase-orders?status=Open,In Progress`, { headers: authHeaders() }).then(handleResponse),
    getInvoiceMatchStatus: (invoiceId) =>
        fetch(`${BASE}/invoice-matching/invoice/${invoiceId}`, { headers: authHeaders() }).then(handleResponse)
};
