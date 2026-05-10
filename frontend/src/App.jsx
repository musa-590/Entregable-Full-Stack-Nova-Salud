import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AlertProvider } from './context/AlertContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Layout from './components/layout/Layout';

import Login         from './pages/Login';
import Dashboard     from './pages/Dashboard';
import InventoryPage from './pages/Inventory/InventoryPage';
import NewSale        from './pages/Sales/NewSale';
import SalesPage     from './pages/Sales/SalesPage';
import SuppliersPage from './pages/Suppliers/SuppliersPage';
import ReportsPage   from './pages/Reports/ReportsPage';

export default function App() {
  return (
    <AuthProvider>
      <AlertProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/inventory"  element={<InventoryPage />} />
                <Route path="/sales"     element={<SalesPage />} />
                <Route path="/sales/new" element={<NewSale />} />
                <Route path="/suppliers" element={<SuppliersPage />} />
                <Route path="/reports"   element={<ReportsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AlertProvider>
    </AuthProvider>
  );
}
