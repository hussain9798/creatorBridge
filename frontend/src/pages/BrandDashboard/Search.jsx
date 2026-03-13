import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BrandSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const NICHES = ['Tech', 'Beauty', 'Gaming', 'Food', 'Travel', 'Fitness', 'Fashion', 'Education', 'Finance', 'Comedy'];

const BrandSearch = () => {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ niche: '', minRate: '', maxRate: '' });

  const fetchCreators = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.niche) params.append('niche', filters.niche);
      if (filters.minRate) params.append('minRate', filters.minRate);
      if (filters.maxRate) params.append('maxRate', filters.maxRate);
      const { data } = await API.get(`/creator/search?${params}&limit=20`);
      setCreators(data.creators);
    } catch { toast.error('Search failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCreators(); }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <BrandSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Find Creators</h1>

        <div className="card mb-6 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-40">
            <label className="label">Niche</label>
            <select className="input" value={filters.niche} onChange={e => setFilters({...filters, niche: e.target.value})}>
              <option value="">All Niches</option>
              {NICHES.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-32">
            <label className="label">Min Rate (₹)</label>
            <input type="number" className="input" value={filters.minRate} onChange={e => setFilters({...filters, minRate: e.target.value})} placeholder="5000" />
          </div>
          <div className="flex-1 min-w-32">
            <label className="label">Max Rate (₹)</label>
            <input type="number" className="input" value={filters.maxRate} onChange={e => setFilters({...filters, maxRate: e.target.value})} placeholder="100000" />
          </div>
          <button onClick={fetchCreators} className="btn-primary">🔍 Search</button>
          <button onClick={() => { setFilters({ niche: '', minRate: '', maxRate: '' }); fetchCreators(); }} className="btn-outline">Clear</button>
        </div>

        {loading ? <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div></div>
          : creators.length === 0 ? (
            <div className="text-center py-20 text-gray-400"><p className="text-4xl mb-3">🔍</p><p>No creators found</p></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {creators.map(c => (
                <div key={c._id} className="bg-white rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 hover:shadow-lg transition-all">
                  <div className="h-32 bg-gradient-to-br from-purple-400 to-purple-700 flex items-center justify-center">
                    <img src={c.userId?.avatar || `https://ui-avatars.com/api/?name=${c.userId?.name}&background=fff&color=6c5ce7&size=70`}
                      alt={c.userId?.name} className="w-16 h-16 rounded-full border-4 border-white" />
                  </div>
                  <div className="p-4">
                    <p className="font-bold text-lg">{c.userId?.name}</p>
                    <div className="flex flex-wrap gap-1 my-2">
                      {c.niche?.slice(0, 2).map(n => <span key={n} className="text-xs bg-purple-100 text-primary px-2 py-0.5 rounded-full">{n}</span>)}
                    </div>
                    {c.avgRating > 0 && <p className="text-sm text-yellow-500 mb-2">⭐ {c.avgRating} ({c.totalReviews} reviews)</p>}
                    <div className="flex justify-between items-center mt-3">
                      {c.rates?.post > 0 && <span className="text-primary font-bold text-sm">₹{c.rates.post.toLocaleString()}/post</span>}
                      <Link to={`/creator/${c.userId?._id}`} className="text-xs btn-primary py-1.5 px-3">View Profile</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
      </main>
    </div>
  );
};

export default BrandSearch;
