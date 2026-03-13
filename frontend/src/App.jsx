import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CreatorsList from './pages/CreatorsList';
import CreatorPublicProfile from './pages/CreatorPublicProfile';

// Creator Dashboard
import CreatorDashboard from './pages/CreatorDashboard/index';
import CreatorProfile from './pages/CreatorDashboard/Profile';
import CreatorPortfolio from './pages/CreatorDashboard/Portfolio';
import CreatorDeals from './pages/CreatorDashboard/Deals';
import CreatorMessages from './pages/CreatorDashboard/Messages';
import CreatorEarnings from './pages/CreatorDashboard/Earnings';

// Brand Dashboard
import BrandDashboard from './pages/BrandDashboard/index';
import BrandProfile from './pages/BrandDashboard/Profile';
import BrandSearch from './pages/BrandDashboard/Search';
import BrandDeals from './pages/BrandDashboard/Deals';
import BrandMessages from './pages/BrandDashboard/Messages';
import BrandPayments from './pages/BrandDashboard/Payments';

// Admin
import AdminDashboard from './pages/Admin/index';

// Protected Route
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/creators" element={<CreatorsList />} />
          <Route path="/creator/:id" element={<CreatorPublicProfile />} />

          {/* Creator Dashboard */}
          <Route path="/dashboard/creator" element={<ProtectedRoute role="creator"><CreatorDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/creator/profile" element={<ProtectedRoute role="creator"><CreatorProfile /></ProtectedRoute>} />
          <Route path="/dashboard/creator/portfolio" element={<ProtectedRoute role="creator"><CreatorPortfolio /></ProtectedRoute>} />
          <Route path="/dashboard/creator/deals" element={<ProtectedRoute role="creator"><CreatorDeals /></ProtectedRoute>} />
          <Route path="/dashboard/creator/messages" element={<ProtectedRoute role="creator"><CreatorMessages /></ProtectedRoute>} />
          <Route path="/dashboard/creator/earnings" element={<ProtectedRoute role="creator"><CreatorEarnings /></ProtectedRoute>} />

          {/* Brand Dashboard */}
          <Route path="/dashboard/brand" element={<ProtectedRoute role="brand"><BrandDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/brand/profile" element={<ProtectedRoute role="brand"><BrandProfile /></ProtectedRoute>} />
          <Route path="/dashboard/brand/search" element={<ProtectedRoute role="brand"><BrandSearch /></ProtectedRoute>} />
          <Route path="/dashboard/brand/deals" element={<ProtectedRoute role="brand"><BrandDeals /></ProtectedRoute>} />
          <Route path="/dashboard/brand/messages" element={<ProtectedRoute role="brand"><BrandMessages /></ProtectedRoute>} />
          <Route path="/dashboard/brand/payments" element={<ProtectedRoute role="brand"><BrandPayments /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
