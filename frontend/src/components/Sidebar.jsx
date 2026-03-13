import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CreatorSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/dashboard/creator', label: 'Overview', icon: '🏠', end: true },
    { to: '/dashboard/creator/profile', label: 'My Profile', icon: '👤' },
    { to: '/dashboard/creator/portfolio', label: 'Portfolio', icon: '🎨' },
    { to: '/dashboard/creator/deals', label: 'Deals', icon: '🤝' },
    { to: '/dashboard/creator/messages', label: 'Messages', icon: '💬' },
    { to: '/dashboard/creator/earnings', label: 'Earnings', icon: '💰' },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out!');
    navigate('/');
  };

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <p className="text-xl font-extrabold">Creator<span className="text-purple-400">Bridge</span></p>
        <div className="mt-3 flex items-center gap-3">
          <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6c5ce7&color=fff`} alt="avatar" className="w-9 h-9 rounded-full object-cover" />
          <div>
            <p className="font-semibold text-sm leading-tight">{user?.name}</p>
            <p className="text-xs text-purple-400">Creator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800'}`
            }>
            <span>{icon}</span> {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-red-400 hover:bg-gray-800 rounded-xl transition-all text-sm">
          🚪 Logout
        </button>
      </div>
    </aside>
  );
};

const BrandSidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: '/dashboard/brand', label: 'Overview', icon: '🏠', end: true },
    { to: '/dashboard/brand/profile', label: 'Company Profile', icon: '🏢' },
    { to: '/dashboard/brand/search', label: 'Find Creators', icon: '🔍' },
    { to: '/dashboard/brand/deals', label: 'My Deals', icon: '🤝' },
    { to: '/dashboard/brand/messages', label: 'Messages', icon: '💬' },
    { to: '/dashboard/brand/payments', label: 'Payments', icon: '💳' },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out!');
    navigate('/');
  };

  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <p className="text-xl font-extrabold">Creator<span className="text-purple-400">Bridge</span></p>
        <div className="mt-3 flex items-center gap-3">
          <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=6c5ce7&color=fff`} alt="avatar" className="w-9 h-9 rounded-full object-cover" />
          <div>
            <p className="font-semibold text-sm leading-tight">{user?.name}</p>
            <p className="text-xs text-purple-400">Brand</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map(({ to, label, icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800'}`
            }>
            <span>{icon}</span> {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-300 hover:text-red-400 hover:bg-gray-800 rounded-xl transition-all text-sm">
          🚪 Logout
        </button>
      </div>
    </aside>
  );
};

export { CreatorSidebar, BrandSidebar };
