import { useState, useEffect } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import API from '../../utils/axios';

const CreatorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ pendingDeals: 0, activeDeals: 0, completedDeals: 0, totalEarnings: 0, availableBalance: 0 });
  const [recentDeals, setRecentDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, dealsRes] = await Promise.all([
          API.get('/creator/earnings'),
          API.get('/deals?limit=5')
        ]);
        setStats(prev => ({ ...prev, ...profileRes.data }));
        setRecentDeals(dealsRes.data.deals);

        // Count deal statuses
        const allDeals = dealsRes.data.deals;
        setStats(prev => ({
          ...prev,
          pendingDeals: allDeals.filter(d => d.status === 'pending').length,
          activeDeals: allDeals.filter(d => d.status === 'in-progress').length,
          completedDeals: allDeals.filter(d => d.status === 'completed').length,
        }));
      } catch {}
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-purple-100 text-purple-700',
    submitted: 'bg-orange-100 text-orange-700',
    completed: 'bg-green-100 text-green-700',
    disputed: 'bg-red-100 text-red-700',
    rejected: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CreatorSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}! 👋</h1>
          <p className="text-gray-500">Here's what's happening on your dashboard</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Earnings', value: `₹${stats.totalEarnings?.toLocaleString()}`, icon: '💰', color: 'text-green-600' },
            { label: 'Available Balance', value: `₹${stats.availableBalance?.toLocaleString()}`, icon: '🏦', color: 'text-blue-600' },
            { label: 'Active Deals', value: stats.activeDeals, icon: '🤝', color: 'text-purple-600' },
            { label: 'Pending Requests', value: stats.pendingDeals, icon: '⏳', color: 'text-orange-600' },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="card">
              <p className="text-2xl mb-2">{icon}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Recent Deals */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Recent Deals</h2>
          {loading ? <p className="text-gray-400">Loading...</p> : recentDeals.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>No deals yet. Complete your profile to attract brands!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Brand</th>
                  <th className="pb-3 pr-4">Title</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3">Status</th>
                </tr></thead>
                <tbody>
                  {recentDeals.map(d => (
                    <tr key={d._id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{d.brandId?.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{d.title}</td>
                      <td className="py-3 pr-4 font-semibold text-primary">₹{d.amount?.toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[d.status]}`}>{d.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CreatorDashboard;
