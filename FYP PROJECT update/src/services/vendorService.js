import apiClient from "./apiClient"

export const vendorService = {
  getVendors: (params) => apiClient.get("/vendors", { params }),
  getAdminVendorMaster: () => apiClient.get('/admin/vendor-master'),
  getComparisonData: () => apiClient.get('/vendors/comparison-data'),
  getVendor: (id) => apiClient.get(`/vendors/${id}`),
  createVendor: (data) => apiClient.post("/vendors", data),
  updateVendor: (id, data) => apiClient.put(`/vendors/${id}`, data),
  updateVendorStatus: (id, isActive) => apiClient.patch(`/vendors/${id}/status`, { is_active: isActive }),
  deleteVendor: (id) => apiClient.delete(`/vendors/${id}`),
  getVendorRiskScore: (id) => apiClient.get(`/vendors/${id}/risk-score`),
}
