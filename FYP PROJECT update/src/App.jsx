import { Routes, Route, Navigate } from "react-router-dom"
import { useAuthStore } from "./context/authStore"
import ProtectedRoute from "./routes/ProtectedRoute"
import SidebarLayout from "./layouts/SidebarLayout"
import AuthLayout from "./layouts/AuthLayout"
import { GoogleAuthProvider } from "./components/auth/GoogleAuthProvider"

// Landing Page
import ProcureSenseLanding from "./components/ProcureSenseLanding"

// Auth Pages
import ProcureSenseMonochromeAuth from "../pages/auth/ProcureSenseMonochromeAuth"
import AuthenticationPage from "./pages/auth/AuthenticationPage"

// Role-Based Redirect
import RoleDashboardRedirect from "./components/RoleDashboardRedirect"

// Main Pages
import ProcurementDashboard from "../pages/procurement/ProcurementDashboard"
import VendorDashboard from "../pages/vendor/VendorDashboard"
import RFQPage from "../pages/rfq/RFQPage"
import PurchaseOrdersPage from "../pages/purchase-orders/PurchaseOrdersPage"
import InvoicesPage from "../pages/invoices/InvoicesPage"
import ContractsPage from "../pages/contracts/ContractsPage"
import ReportsPage from "../pages/reports/ReportsPage"
import CopilotPage from "../pages/copilot/CopilotPage"
import AdminPage from "../pages/admin/AdminPage"
import VendorProfile from "../pages/procurement/modules/VendorProfile"
import VendorSelection from "../pages/procurement/modules/VendorSelection"
import POCreation from "../pages/procurement/modules/POCreation"

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <GoogleAuthProvider>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<ProcureSenseLanding />} />

        {/* Modern Auth Routes */}
        <Route path="/login" element={<AuthenticationPage />} />
        <Route path="/register" element={<AuthenticationPage />} />
        <Route path="/signup" element={<AuthenticationPage />} />
        <Route path="/forgot-password" element={<AuthenticationPage />} />
        <Route path="/auth" element={<AuthenticationPage />} />

        {/* Protected Routes */}
        {/* Smart Dashboard Redirect — any authenticated user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<RoleDashboardRedirect />} />
        </Route>

        {/* Vendor-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['vendor']} />}>
          <Route path="/vendor-dashboard" element={<VendorDashboard />} />
          <Route path="/vendors" element={<Navigate to="/vendor-dashboard" replace />} />
        </Route>

        {/* Procurement officer routes */}
        <Route element={<ProtectedRoute allowedRoles={['procurement_officer']} />}>
          <Route path="/procurement" element={<ProcurementDashboard />} />
          <Route path="/procurement/vendors/view/:vendorId" element={<VendorProfile />} />
          <Route path="/procurement/vendor-selection/:rfqId/:vendorId" element={<VendorSelection />} />
          <Route path="/procurement/po/create" element={<POCreation />} />
          <Route element={<SidebarLayout />}>
            <Route path="/rfq" element={<RFQPage />} />
            <Route path="/purchase-orders" element={<PurchaseOrdersPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/copilot" element={<CopilotPage />} />
          </Route>
        </Route>

        {/* Admin-only routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </GoogleAuthProvider>
  )
}

export default App
