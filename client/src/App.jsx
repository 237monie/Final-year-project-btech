import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/auth/Login';
import RegisterFarmer from './pages/auth/RegisterFarmer';
import RegisterViewer from './pages/auth/RegisterViewer';
import Landing from './pages/Landing';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminFarmers from './pages/admin/Farmers';
import AdminProduce from './pages/admin/Produce';
import AdminInventory from './pages/admin/Inventory';
import AdminSales from './pages/admin/Sales';
import AdminLoans from './pages/admin/Loans';
import AdminFinance from './pages/admin/Finance';
import AdminReports from './pages/admin/Reports';

import ManagerDashboard from './pages/manager/Dashboard';
import ManagerFarmers from './pages/manager/Farmers';
import ManagerProduce from './pages/manager/Produce';
import ManagerInventory from './pages/manager/Inventory';
import ManagerSales from './pages/manager/Sales';
import ManagerLoans from './pages/manager/Loans';
import ManagerFinance from './pages/manager/Finance';
import ManagerReports from './pages/manager/Reports';

import FarmerDashboard from './pages/farmer/Dashboard';
import FarmerPlots from './pages/farmer/Plots';
import FarmerInputs from './pages/farmer/Inputs';
import FarmerProduce from './pages/farmer/Produce';
import FarmerStock from './pages/farmer/Stock';
import FarmerSales from './pages/farmer/Sales';
import FarmerLoans from './pages/farmer/Loans';
import FarmerProfile from './pages/farmer/Profile';

import ViewerCatalog from './pages/viewer/Catalog';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  if (!user) return <Navigate to="/landing" replace />;
  const map = { Admin: '/admin', Manager: '/manager', Farmer: '/farmer', Viewer: '/viewer' };
  return <Navigate to={map[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register/farmer" element={<RegisterFarmer />} />
      <Route path="/register/viewer" element={<RegisterViewer />} />

      <Route path="/admin" element={<ProtectedRoute allowedRoles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['Admin']}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/farmers" element={<ProtectedRoute allowedRoles={['Admin']}><AdminFarmers /></ProtectedRoute>} />
      <Route path="/admin/produce" element={<ProtectedRoute allowedRoles={['Admin']}><AdminProduce /></ProtectedRoute>} />
      <Route path="/admin/inventory" element={<ProtectedRoute allowedRoles={['Admin']}><AdminInventory /></ProtectedRoute>} />
      <Route path="/admin/sales" element={<ProtectedRoute allowedRoles={['Admin']}><AdminSales /></ProtectedRoute>} />
      <Route path="/admin/loans" element={<ProtectedRoute allowedRoles={['Admin']}><AdminLoans /></ProtectedRoute>} />
      <Route path="/admin/finance" element={<ProtectedRoute allowedRoles={['Admin']}><AdminFinance /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['Admin']}><AdminReports /></ProtectedRoute>} />

      <Route path="/manager" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/manager/farmers" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerFarmers /></ProtectedRoute>} />
      <Route path="/manager/produce" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerProduce /></ProtectedRoute>} />
      <Route path="/manager/inventory" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerInventory /></ProtectedRoute>} />
      <Route path="/manager/sales" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerSales /></ProtectedRoute>} />
      <Route path="/manager/loans" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerLoans /></ProtectedRoute>} />
      <Route path="/manager/finance" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerFinance /></ProtectedRoute>} />
      <Route path="/manager/reports" element={<ProtectedRoute allowedRoles={['Manager']}><ManagerReports /></ProtectedRoute>} />

      <Route path="/farmer" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerDashboard /></ProtectedRoute>} />
      <Route path="/farmer/plots" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerPlots /></ProtectedRoute>} />
      <Route path="/farmer/inputs" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerInputs /></ProtectedRoute>} />
      <Route path="/farmer/produce" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerProduce /></ProtectedRoute>} />
      <Route path="/farmer/stock" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerStock /></ProtectedRoute>} />
      <Route path="/farmer/sales" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerSales /></ProtectedRoute>} />
      <Route path="/farmer/loans" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerLoans /></ProtectedRoute>} />
      <Route path="/farmer/profile" element={<ProtectedRoute allowedRoles={['Farmer']}><FarmerProfile /></ProtectedRoute>} />

      <Route path="/viewer" element={<ProtectedRoute allowedRoles={['Viewer']}><ViewerCatalog /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
