import { useState, useEffect } from 'react';
import { BrandSidebar } from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import API from '../../utils/axios';

const BrandDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/brand/me'),
      API.get('/deals?limit=5')
    ]).then(([profileRes, dealsRes]) => {
      setProfile(profileRes.data.profile);
      setDeals(dealsRes.data.deals);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statusColors = { pending: 'bg-yellow-100 text-yellow-700', accepted: 'bg-blue-100 text-blue-700', 'in-progress': 'bg-purple-100 text-purple-700', submitted: 'bg-orange-100 text-orange-700', completed: 'bg-green-100 text-green-700', disputed: 'bg-red-100 text-red-700' };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <BrandSidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Welcome, {profile?.companyName || user?.name}! 🏢</h1>
          <p className="text-gray-500">Manage your campaigns and creator partnerships</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Spent', value: `₹${profile?.totalSpent?.toLocaleString() || 0}`, icon: '💸', color: 'text-red-500' },
            { label: 'Active Deals', value: profile?.activeDeals || 0, icon: '🔄', color: 'text-blue-600' },
            { label: 'Completed', value: profile?.completedDeals || 0, icon: '✅', color: 'text-green-600' },
            { label: 'Total Deals', value: deals.length, icon: '🤝', color: 'text-purple-600' },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="card">
              <p className="text-2xl mb-2">{icon}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link to="/creators" className="card text-center hover:-translate-y-1 transition-transform cursor-pointer">
            <p className="text-3xl mb-2">🔍</p>
            <p className="font-bold">Find Creators</p>
            <p className="text-gray-500 text-sm">Browse & connect</p>
          </Link>
          <Link to="/dashboard/brand/deals" className="card text-center hover:-translate-y-1 transition-transform cursor-pointer">
            <p className="text-3xl mb-2">🤝</p>
            <p className="font-bold">Manage Deals</p>
            <p className="text-gray-500 text-sm">Track all campaigns</p>
          </Link>
          <Link to="/dashboard/brand/messages" className="card text-center hover:-translate-y-1 transition-transform cursor-pointer">
            <p className="text-3xl mb-2">💬</p>
            <p className="font-bold">Messages</p>
            <p className="text-gray-500 text-sm">Chat with creators</p>
          </Link>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Recent Deals</h2>
          {loading ? <p className="text-gray-400">Loading...</p> : deals.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p>No deals yet. <Link to="/creators" className="text-primary hover:underline">Find a creator</Link> to start!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Creator</th>
                  <th className="pb-3 pr-4">Title</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Payment</th>
                </tr></thead>
                <tbody>
                  {deals.map(d => (
                    <tr key={d._id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{d.creatorId?.name}</td>
                      <td className="py-3 pr-4 text-gray-600">{d.title}</td>
                      <td className="py-3 pr-4 font-semibold text-primary">₹{d.amount?.toLocaleString()}</td>
                      <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[d.status]}`}>{d.status}</span></td>
                      <td className="py-3"><span className={`text-xs ${d.paymentStatus === 'released' ? 'text-green-600' : d.paymentStatus === 'held' ? 'text-blue-600' : 'text-gray-400'}`}>{d.paymentStatus}</span></td>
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

export default BrandDashboard;
