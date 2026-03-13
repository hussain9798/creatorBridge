import { useState, useEffect } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const CreatorPortfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', platform: '', media: null });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    API.get('/creator/me').then(r => setPortfolio(r.data.profile.portfolio || []));
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.media) return toast.error('Select a file');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('media', form.media);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('platform', form.platform);
      const { data } = await API.post('/creator/portfolio', fd);
      setPortfolio(data.profile.portfolio);
      setForm({ title: '', description: '', platform: '', media: null });
      toast.success('Portfolio item added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const handleDelete = async (itemId) => {
    if (!confirm('Delete this item?')) return;
    try {
      const { data } = await API.delete(`/creator/portfolio/${itemId}`);
      setPortfolio(prev => prev.filter(p => p._id !== itemId));
      toast.success('Deleted!');
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CreatorSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">My Portfolio</h1>

        {/* Upload Form */}
        <div className="card mb-8">
          <h2 className="text-lg font-bold mb-4">Add Portfolio Item</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="label">Title</label><input className="input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Nike Campaign Reel" required /></div>
              <div><label className="label">Platform</label>
                <select className="input" value={form.platform} onChange={e => setForm({...form, platform: e.target.value})}>
                  <option value="">Select Platform</option>
                  {['Instagram', 'YouTube', 'Twitter', 'TikTok', 'Other'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div><label className="label">Description</label><input className="input" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Brief description..." /></div>
            <div>
              <label className="label">Upload Image/Video</label>
              <input type="file" accept="image/*,video/*" onChange={e => setForm({...form, media: e.target.files[0]})}
                className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-purple-100 file:text-primary file:font-semibold" required />
            </div>
            <button type="submit" disabled={uploading} className="btn-primary disabled:opacity-60">
              {uploading ? '⏳ Uploading...' : '📤 Upload Item'}
            </button>
          </form>
        </div>

        {/* Portfolio Grid */}
        {portfolio.length === 0 ? (
          <div className="text-center py-16 text-gray-400"><p className="text-4xl mb-3">🎨</p><p>No portfolio items yet. Add your first piece!</p></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {portfolio.map(item => (
              <div key={item._id} className="bg-white rounded-2xl overflow-hidden shadow-md">
                <img src={item.mediaUrl} alt={item.title} className="w-full h-44 object-cover" />
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold">{item.title}</p>
                      <p className="text-xs text-primary mt-0.5">{item.platform}</p>
                      <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                    </div>
                    <button onClick={() => handleDelete(item._id)} className="text-red-400 hover:text-red-600 text-lg ml-2">🗑️</button>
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

export default CreatorPortfolio;
