import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const NICHES = ['Tech', 'Beauty', 'Gaming', 'Food', 'Travel', 'Fitness', 'Fashion', 'Education', 'Finance', 'Comedy'];

const CreatorsList = () => {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ niche: '', minRate: '', maxRate: '', page: 1 });
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCreators();
  }, [filters.page, filters.niche]);

  const fetchCreators = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.niche) params.append('niche', filters.niche);
      if (filters.minRate) params.append('minRate', filters.minRate);
      if (filters.maxRate) params.append('maxRate', filters.maxRate);
      params.append('page', filters.page);
      params.append('limit', 12);

      const { data } = await API.get(`/creator/search?${params}`);
      setCreators(data.creators);
      setTotalPages(data.pages);
    } catch (err) {
      toast.error('Failed to load creators');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Browse Creators</h1>
          <p className="text-gray-500">Find the perfect creator for your brand</p>
        </div>

        {/* Filters */}
        <div className="card mb-8 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-48">
            <label className="label">Niche</label>
            <select className="input" value={filters.niche} onChange={(e) => setFilters({...filters, niche: e.target.value, page: 1})}>
              <option value="">All Niches</option>
              {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-36">
            <label className="label">Min Rate (₹)</label>
            <input type="number" className="input" placeholder="e.g. 5000" value={filters.minRate}
              onChange={(e) => setFilters({...filters, minRate: e.target.value})} />
          </div>
          <div className="flex-1 min-w-36">
            <label className="label">Max Rate (₹)</label>
            <input type="number" className="input" placeholder="e.g. 50000" value={filters.maxRate}
              onChange={(e) => setFilters({...filters, maxRate: e.target.value})} />
          </div>
          <button onClick={fetchCreators} className="btn-primary">Search</button>
          <button onClick={() => setFilters({ niche: '', minRate: '', maxRate: '', page: 1 })} className="btn-outline">Clear</button>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
          </div>
        ) : creators.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">😕</div>
            <p className="text-xl">No creators found. Try different filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {creators.map((c) => (
              <Link key={c._id} to={`/creator/${c.userId._id}`}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 hover:shadow-lg transition-all">
                <div className="h-40 bg-gradient-to-br from-purple-400 to-purple-700 flex items-center justify-center">
                  <img src={c.userId?.avatar || `https://ui-avatars.com/api/?name=${c.userId?.name}&background=6c5ce7&color=fff&size=80`}
                    alt={c.userId?.name} className="w-20 h-20 rounded-full object-cover border-4 border-white" />
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-lg">{c.userId?.name}</span>
                    {c.avgRating > 0 && <span className="text-sm text-yellow-500">⭐ {c.avgRating}</span>}
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {c.niche?.slice(0, 2).map(n => (
                      <span key={n} className="text-xs bg-purple-100 text-primary px-2 py-0.5 rounded-full">{n}</span>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm text-gray-500 border-t pt-3">
                    <span>🤝 {c.completedDeals} deals</span>
                    {c.rates?.post > 0 && <span className="text-primary font-bold">From ₹{c.rates.post.toLocaleString()}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setFilters({...filters, page: p})}
                className={`w-10 h-10 rounded-xl font-semibold ${filters.page === p ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary'}`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatorsList;
