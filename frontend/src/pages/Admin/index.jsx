import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [tab, setTab] = useState('stats');

  useEffect(() => {
    API.get('/admin/stats').then(r => setStats(r.data.stats));
    API.get('/admin/users').then(r => setUsers(r.data.users));
    API.get('/admin/disputes').then(r => setDisputes(r.data.disputes));
  }, []);

  const handleBan = async (userId, isBanned) => {
    try {
      await API.put(`/admin/users/${userId}/${isBanned ? 'unban' : 'ban'}`);
      setUsers(prev => prev.map(u => u._id === userId ? {...u, isActive: isBanned} : u));
      toast.success(isBanned ? 'User unbanned' : 'User banned');
    } catch { toast.error('Failed'); }
  };

  const handleResolve = async (disputeId, resolution) => {
    try {
      await API.put(`/admin/disputes/${disputeId}/resolve`, { resolution });
      setDisputes(prev => prev.filter(d => d._id !== disputeId));
      toast.success(`Dispute resolved: ${resolution}`);
    } catch { toast.error('Failed'); }
  };

  const handleLogout = async () => { await logout(); navigate('/'); };

  const tabs = [
    { key: 'stats', label: '📊 Overview' },
    { key: 'users', label: '👥 Users' },
    { key: 'disputes', label: `⚠️ Disputes (${disputes.length})` },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Admin Sidebar */}
      <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <p className="text-xl font-extrabold">Creator<span className="text-purple-400">Bridge</span></p>
          <p className="text-xs text-purple-400 mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${tab === t.key ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button onClick={handleLogout} className="w-full text-left text-gray-300 hover:text-red-400 px-4 py-2.5 rounded-xl text-sm">🚪 Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        {tab === 'stats' && (
          <>
            <h1 className="text-2xl font-bold mb-6">Platform Overview</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'text-blue-600' },
                { label: 'Creators', value: stats.totalCreators, icon: '🎨', color: 'text-purple-600' },
                { label: 'Brands', value: stats.totalBrands, icon: '🏢', color: 'text-green-600' },
                { label: 'Total Deals', value: stats.totalDeals, icon: '🤝', color: 'text-orange-600' },
                { label: 'Completed Deals', value: stats.completedDeals, icon: '✅', color: 'text-green-600' },
                { label: 'Active Disputes', value: stats.disputedDeals, icon: '⚠️', color: 'text-red-600' },
                { label: 'Platform Revenue', value: `₹${stats.platformEarnings?.toLocaleString() || 0}`, icon: '💰', color: 'text-yellow-600' },
                { label: 'Total Volume', value: `₹${stats.totalRevenue?.toLocaleString() || 0}`, icon: '📈', color: 'text-blue-600' },
              ].map(({ label, value, icon, color }) => (
                <div key={label} className="card">
                  <p className="text-2xl mb-1">{icon}</p>
                  <p className={`text-2xl font-bold ${color}`}>{value ?? '—'}</p>
                  <p className="text-sm text-gray-500 mt-1">{label}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <h1 className="text-2xl font-bold mb-6">All Users</h1>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Name</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Action</th>
                </tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{u.name}</td>
                      <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                      <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'creator' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{u.role}</span></td>
                      <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.isActive ? 'Active' : 'Banned'}</span></td>
                      <td className="py-3">
                        <button onClick={() => handleBan(u._id, !u.isActive)}
                          className={`text-xs px-3 py-1 rounded-lg font-medium ${u.isActive ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-green-100 text-green-600 hover:bg-green-200'}`}>
                          {u.isActive ? 'Ban' : 'Unban'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'disputes' && (
          <>
            <h1 className="text-2xl font-bold mb-6">Active Disputes</h1>
            {disputes.length === 0 ? (
              <div className="text-center py-20 text-gray-400"><p className="text-4xl mb-3">✅</p><p>No active disputes</p></div>
            ) : (
              <div className="space-y-4">
                {disputes.map(d => (
                  <div key={d._id} className="card border-l-4 border-red-400">
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{d.title}</h3>
                        <p className="text-sm text-gray-500 mb-1">Brand: <span className="font-medium text-gray-700">{d.brandId?.name}</span> vs Creator: <span className="font-medium text-gray-700">{d.creatorId?.name}</span></p>
                        <p className="text-sm text-gray-500 mb-2">Amount: <span className="font-bold text-primary">₹{d.amount?.toLocaleString()}</span></p>
                        {d.disputeReason && <div className="bg-red-50 border border-red-200 rounded-xl p-3 max-w-lg"><p className="text-xs font-semibold text-red-700 mb-1">Dispute Reason:</p><p className="text-sm text-red-800">{d.disputeReason}</p></div>}
                      </div>
                      <div className="flex gap-3 items-start">
                        <button onClick={() => handleResolve(d._id, 'release')} className="btn-primary text-sm">✅ Release to Creator</button>
                        <button onClick={() => handleResolve(d._id, 'refund')} className="text-sm px-4 py-2 bg-red-100 text-red-600 rounded-full font-semibold hover:bg-red-200 transition-colors">💸 Refund Brand</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
