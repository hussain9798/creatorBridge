import { useState, useEffect } from 'react';
import { BrandSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const statusColors = { pending: 'bg-yellow-100 text-yellow-700', accepted: 'bg-blue-100 text-blue-700', 'in-progress': 'bg-purple-100 text-purple-700', submitted: 'bg-orange-100 text-orange-700', completed: 'bg-green-100 text-green-700', disputed: 'bg-red-100 text-red-700', rejected: 'bg-gray-100 text-gray-500' };

const BrandDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [reviewDeal, setReviewDeal] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => { fetchDeals(); }, [filter]);

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/deals${filter ? `?status=${filter}` : ''}`);
      setDeals(data.deals);
    } catch { toast.error('Failed to load deals'); }
    finally { setLoading(false); }
  };

  const handlePayment = async (deal) => {
    if (!confirm(`Mock Payment: Rs.${deal.amount.toLocaleString()} confirm karo? (Test mode - real payment nahi hogi)`)) return;
    try {
      const { data } = await API.post('/payment/create-order', { dealId: deal._id });
      await API.post('/payment/verify', { orderId: data.orderId, dealId: deal._id });
      toast.success('Mock Payment successful! Deal in-progress. 🎉');
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    }
  };

  const handleComplete = async (dealId) => {
    if (!confirm('Mark this deal as complete and release payment to creator?')) return;
    try {
      await API.put(`/deals/${dealId}/complete`);
      toast.success('Deal completed! Payment released. ✅');
      setReviewDeal(dealId);
      fetchDeals();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const submitReview = async (dealId) => {
    try {
      await API.post('/reviews', { dealId, rating, comment });
      toast.success('Review submitted! ⭐');
      setReviewDeal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Review failed'); }
  };

  const handleDispute = async (dealId) => {
    const reason = prompt('Please describe the issue:');
    if (!reason) return;
    try {
      await API.put(`/deals/${dealId}/dispute`, { reason });
      toast.success('Dispute raised. Admin will review.');
      fetchDeals();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <BrandSidebar />
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Deals</h1>
          <select className="input w-48" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Deals</option>
            {['pending', 'accepted', 'in-progress', 'submitted', 'completed', 'disputed'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Razorpay script */}
        {!window.Razorpay && <script src="https://checkout.razorpay.com/v1/checkout.js" />}

        {loading ? <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div></div>
          : deals.length === 0 ? (
            <div className="text-center py-20 text-gray-400"><p className="text-4xl mb-3">📭</p><p>No deals yet</p></div>
          ) : (
            <div className="space-y-4">
              {deals.map(d => (
                <div key={d._id} className="card">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg">{d.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[d.status]}`}>{d.status}</span>
                        <span className="text-xs text-gray-400">{d.paymentStatus}</span>
                      </div>
                      <p className="text-gray-500 text-sm mb-2">Creator: <span className="font-medium text-gray-700">{d.creatorId?.name}</span></p>
                      <p className="text-gray-600 text-sm mb-3">{d.description}</p>
                      {d.deliverables?.length > 0 && (
                        <div className="flex gap-2 flex-wrap mb-3">
                          {d.deliverables.map((del, i) => <span key={i} className="text-xs bg-gray-100 px-2 py-0.5 rounded">{del}</span>)}
                        </div>
                      )}
                      <div className="flex gap-4 text-sm text-gray-500">
                        <span>💰 Total: ₹{d.amount?.toLocaleString()}</span>
                        <span>👤 Creator gets: ₹{d.creatorAmount?.toLocaleString()}</span>
                        <span>📅 {new Date(d.deadline).toLocaleDateString()}</span>
                      </div>
                      {d.submissionNote && (
                        <div className="mt-3 bg-orange-50 border border-orange-200 rounded-xl p-3">
                          <p className="text-xs font-semibold text-orange-700 mb-1">Submission Note:</p>
                          <p className="text-sm text-orange-800">{d.submissionNote}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 items-end">
                      {d.status === 'accepted' && d.paymentStatus === 'unpaid' && (
                        <button onClick={() => handlePayment(d)} className="btn-primary text-sm">💳 Pay & Start</button>
                      )}
                      {d.status === 'submitted' && (
                        <>
                          <button onClick={() => handleComplete(d._id)} className="btn-primary text-sm">✅ Approve & Release</button>
                          <button onClick={() => handleDispute(d._id)} className="text-sm text-red-500 hover:underline">⚠️ Raise Dispute</button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Review Form */}
                  {reviewDeal === d._id && (
                    <div className="mt-4 border-t pt-4 bg-yellow-50 rounded-xl p-4">
                      <h4 className="font-bold mb-3">⭐ Leave a Review</h4>
                      <div className="flex gap-2 mb-3">
                        {[1,2,3,4,5].map(n => (
                          <button key={n} onClick={() => setRating(n)}
                            className={`text-2xl ${n <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
                        ))}
                      </div>
                      <textarea className="input h-20 resize-none mb-3" value={comment}
                        onChange={e => setComment(e.target.value)} placeholder="How was working with this creator?" />
                      <button onClick={() => submitReview(d._id)} className="btn-primary text-sm">Submit Review</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </main>
    </div>
  );
};

export default BrandDeals;
