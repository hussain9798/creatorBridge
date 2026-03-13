// Brand Profile Page
import { useState, useEffect } from 'react';
import { BrandSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const BrandProfile = () => {
  const [form, setForm] = useState({ companyName: '', website: '', industry: '', description: '' });
  const [logo, setLogo] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/brand/me').then(r => {
      const p = r.data.profile;
      setForm({ companyName: p.companyName || '', website: p.website || '', industry: p.industry || '', description: p.description || '' });
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put('/brand/profile', form);
      if (logo) {
        const fd = new FormData();
        fd.append('logo', logo);
        await API.put('/brand/logo', fd);
      }
      toast.success('Profile updated!');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex min-h-screen"><BrandSidebar /><main className="flex-1 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent"></div></main></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <BrandSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Company Profile</h1>
        <form onSubmit={handleSave} className="max-w-2xl space-y-6">
          <div className="card space-y-4">
            <div><label className="label">Company Name</label><input className="input" value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} placeholder="Acme Corp." required /></div>
            <div><label className="label">Website</label><input className="input" value={form.website} onChange={e => setForm({...form, website: e.target.value})} placeholder="https://yourcompany.com" /></div>
            <div><label className="label">Industry</label>
              <select className="input" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})}>
                <option value="">Select Industry</option>
                {['Fashion', 'Tech', 'Food & Beverage', 'Health & Wellness', 'Finance', 'Gaming', 'Automotive', 'Travel', 'Education', 'Other'].map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div><label className="label">Description</label><textarea className="input h-28 resize-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Tell creators about your brand..." /></div>
            <div>
              <label className="label">Company Logo</label>
              <input type="file" accept="image/*" onChange={e => setLogo(e.target.files[0])}
                className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-purple-100 file:text-primary file:font-semibold" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? '⏳ Saving...' : '💾 Save Profile'}
          </button>
        </form>
      </main>
    </div>
  );
};

export default BrandProfile;
