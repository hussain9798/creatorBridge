import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CreatorPublicProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDealForm, setShowDealForm] = useState(false);
  const [deal, setDeal] = useState({ title: '', description: '', deliverables: '', deadline: '', amount: '' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, reviewsRes] = await Promise.all([
          API.get(`/creator/profile/${id}`),
          API.get(`/reviews/creator/${id}`)
        ]);
        setProfile(profileRes.data.profile);
        setReviews(reviewsRes.data.reviews);
      } catch { toast.error('Failed to load profile'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSendDeal = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'brand') return toast.error('Only brands can send deals');
    try {
      await API.post('/deals', {
        creatorId: id,
        ...deal,
        deliverables: deal.deliverables.split(',').map(d => d.trim()),
        amount: parseInt(deal.amount),
      });
      toast.success('Deal sent successfully! 🎉');
      setShowDealForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send deal');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div></div>;
  if (!profile) return <div className="text-center py-20 text-gray-500">Creator not found</div>;

  const totalFollowers = Object.values(profile.platforms || {}).reduce((sum, p) => sum + (p?.followers || p?.subscribers || 0), 0);

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Profile Header */}
        <div className="card mb-6">
          <div className="flex flex-wrap gap-6 items-start">
            <img src={profile.userId?.avatar || `https://ui-avatars.com/api/?name=${profile.userId?.name}&background=6c5ce7&color=fff&size=100`}
              alt={profile.userId?.name} className="w-24 h-24 rounded-full object-cover border-4 border-purple-100" />
            <div className="flex-1">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <h1 className="text-3xl font-bold">{profile.userId?.name}</h1>
                  <p className="text-gray-500">{profile.location}</p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {profile.niche?.map(n => <span key={n} className="text-xs bg-purple-100 text-primary px-3 py-1 rounded-full">{n}</span>)}
                  </div>
                </div>
                {user?.role === 'brand' && (
                  <button onClick={() => setShowDealForm(!showDealForm)} className="btn-primary">
                    {showDealForm ? 'Cancel' : '🤝 Send Deal'}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-6 mt-4">
                <div><p className="text-2xl font-bold text-primary">{totalFollowers.toLocaleString()}</p><p className="text-xs text-gray-500">Total Followers</p></div>
                <div><p className="text-2xl font-bold text-primary">⭐ {profile.avgRating || 'N/A'}</p><p className="text-xs text-gray-500">Rating ({profile.totalReviews} reviews)</p></div>
                <div><p className="text-2xl font-bold text-primary">{profile.completedDeals}</p><p className="text-xs text-gray-500">Deals Done</p></div>
              </div>
            </div>
          </div>
          {profile.bio && <p className="text-gray-600 mt-5 border-t pt-5">{profile.bio}</p>}
        </div>

        {/* Deal Form */}
        {showDealForm && (
          <div className="card mb-6 border-2 border-primary/20">
            <h3 className="text-xl font-bold mb-4">📋 Send a Deal Proposal</h3>
            <form onSubmit={handleSendDeal} className="space-y-4">
              <div><label className="label">Deal Title</label><input className="input" value={deal.title} onChange={e => setDeal({...deal, title: e.target.value})} placeholder="e.g. Instagram Reel for Product Launch" required /></div>
              <div><label className="label">Description</label><textarea className="input h-24 resize-none" value={deal.description} onChange={e => setDeal({...deal, description: e.target.value})} placeholder="Describe your campaign..." required /></div>
              <div><label className="label">Deliverables (comma separated)</label><input className="input" value={deal.deliverables} onChange={e => setDeal({...deal, deliverables: e.target.value})} placeholder="1 Reel, 2 Stories, 1 Feed Post" required /></div>
              <div className="flex gap-4">
                <div className="flex-1"><label className="label">Deadline</label><input type="date" className="input" value={deal.deadline} onChange={e => setDeal({...deal, deadline: e.target.value})} required /></div>
                <div className="flex-1"><label className="label">Budget (₹)</label><input type="number" className="input" value={deal.amount} onChange={e => setDeal({...deal, amount: e.target.value})} placeholder="e.g. 25000" required /></div>
              </div>
              <button type="submit" className="btn-primary">Send Deal Proposal</button>
            </form>
          </div>
        )}

        {/* Rates */}
        {Object.values(profile.rates || {}).some(v => v > 0) && (
          <div className="card mb-6">
            <h3 className="text-xl font-bold mb-4">💰 Rates</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries(profile.rates || {}).filter(([_, v]) => v > 0).map(([type, amount]) => (
                <div key={type} className="bg-purple-50 rounded-xl p-4 text-center">
                  <p className="text-xs text-gray-500 capitalize mb-1">{type}</p>
                  <p className="text-xl font-bold text-primary">₹{amount.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio */}
        {profile.portfolio?.length > 0 && (
          <div className="card mb-6">
            <h3 className="text-xl font-bold mb-4">🎨 Portfolio</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {profile.portfolio.map((item, i) => (
                <div key={i} className="rounded-xl overflow-hidden border">
                  <img src={item.mediaUrl} alt={item.title} className="w-full h-40 object-cover" />
                  <div className="p-3">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-gray-500">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        <div className="card">
          <h3 className="text-xl font-bold mb-4">⭐ Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? <p className="text-gray-400 text-center py-6">No reviews yet</p> : (
            <div className="space-y-4">
              {reviews.map(r => (
                <div key={r._id} className="border rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                      <img src={r.brandId?.avatar || `https://ui-avatars.com/api/?name=${r.brandId?.name}&background=6c5ce7&color=fff`}
                        alt={r.brandId?.name} className="w-9 h-9 rounded-full" />
                      <span className="font-semibold">{r.brandId?.name}</span>
                    </div>
                    <span className="text-yellow-500">{'⭐'.repeat(r.rating)}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatorPublicProfile;
