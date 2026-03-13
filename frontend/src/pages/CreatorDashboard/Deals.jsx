import { useState, useEffect } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-purple-100 text-purple-700',
  submitted: 'bg-orange-100 text-orange-700',
  completed: 'bg-green-100 text-green-700',
  disputed: 'bg-red-100 text-red-700',
  rejected: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

const CreatorDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [submissionNote, setSubmissionNote] = useState('');

  useEffect(() => { fetchDeals(); }, [filter]);

  const fetchDeals = async () => {
    setLoading(true);
    try {
      const { data } = await API.get(`/deals${filter ? `?status=${filter}` : ''}`);
      setDeals(data.deals);
    } catch { toast.error('Failed to load deals'); }
    finally { setLoading(false); }
  };

  const handleAction = async (dealId, action) => {
    try {
      if (action === 'submit') {
        await API.put(`/deals/${dealId}/submit`, { submissionNote });
        toast.success('Work submitted for review!');
        setSubmissionNote('');
        setSelectedDeal(null);
      } else {
        await API.put(`/deals/${dealId}/${action}`);
        toast.success(`Deal ${action}ed!`);
      }
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CreatorSidebar />
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Deals</h1>
          <select className="input w-48" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Deals</option>
            {['pending', 'accepted', 'in-progress', 'submitted', 'completed', 'disputed'].map(s => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>

        {loading ? <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div></div>
          : deals.length === 0 ? (
            <div className="text-center py-20 text-gray-400"><p className="text-4xl mb-3">📭</p><p>No deals found</p></div>
          ) : (
            <div className="space-y-4">
              {deals.map(d => (
                <div key={d._id} className="card">
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg">{d.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[d.status]}`}>{d.status}</span>
                      </div>
                      <p className="text-gray-500 text-sm mb-2">Brand: <span className="font-medium text-gray-700">{d.brandId?.name}</span></p>
                      <p className="text-gray-600 text-sm">{d.description}</p>
                      <div className="flex gap-4 mt-3 text-sm text-gray-500">
                        <span>💰 ₹{d.creatorAmount?.toLocaleString()} (you get)</span>
                        <span>📅 Due: {new Date(d.deadline).toLocaleDateString()}</span>
                      </div>
                      {d.deliverables?.length > 0 && (
                        <div className="flex gap-2 flex-wrap mt-2">
                          {d.deliverables.map((del, i) => <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{del}</span>)}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap items-start">
                      {d.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(d._id, 'accept')} className="btn-primary text-sm">✅ Accept</button>
                          <button onClick={() => handleAction(d._id, 'reject')} className="btn-outline text-sm text-red-500 border-red-300">❌ Reject</button>
                        </>
                      )}
                      {d.status === 'in-progress' && (
                        <button onClick={() => setSelectedDeal(d._id)} className="btn-primary text-sm">📤 Submit Work</button>
                      )}
                      {d.status === 'accepted' && <p className="text-sm text-gray-400 italic">Waiting for brand payment...</p>}
                    </div>
                  </div>

                  {/* Submit form */}
                  {selectedDeal === d._id && (
                    <div className="mt-4 border-t pt-4">
                      <label className="label">Submission Note / Links</label>
                      <textarea className="input h-24 resize-none mb-3" value={submissionNote}
                        onChange={e => setSubmissionNote(e.target.value)} placeholder="Paste links or describe your deliverables..." />
                      <div className="flex gap-3">
                        <button onClick={() => handleAction(d._id, 'submit')} className="btn-primary text-sm">Submit for Review</button>
                        <button onClick={() => setSelectedDeal(null)} className="btn-outline text-sm">Cancel</button>
                      </div>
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

export default CreatorDeals;
