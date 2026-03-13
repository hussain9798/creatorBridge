import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out!');
    navigate('/');
  };

  const dashboardLink = user?.role === 'creator'
    ? '/dashboard/creator'
    : user?.role === 'brand'
    ? '/dashboard/brand'
    : '/admin';

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-extrabold text-gray-800">
            Creator<span className="text-primary">Bridge</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/creators" className="text-gray-600 hover:text-primary font-medium transition-colors">Browse Creators</Link>
            {!user && <Link to="/#how-it-works" className="text-gray-600 hover:text-primary font-medium transition-colors">How it Works</Link>}
            {user ? (
              <>
                <Link to={dashboardLink} className="text-gray-600 hover:text-primary font-medium transition-colors">Dashboard</Link>
                <button onClick={handleLogout} className="btn-outline text-sm">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="font-semibold text-gray-700 hover:text-primary transition-colors">Log In</Link>
                <Link to="/register" className="btn-primary text-sm">Join Now</Link>
              </>
            )}
          </div>

          {/* Mobile menu (simplified) */}
          <div className="md:hidden flex items-center gap-3">
            {user ? (
              <>
                <Link to={dashboardLink} className="text-primary font-semibold">Dashboard</Link>
                <button onClick={handleLogout} className="text-gray-500 text-sm">Logout</button>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm">Login</Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
