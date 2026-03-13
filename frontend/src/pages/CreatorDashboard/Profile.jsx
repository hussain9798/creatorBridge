import { useState, useEffect } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';
import toast from 'react-hot-toast';

const NICHES = ['Tech', 'Beauty', 'Gaming', 'Food', 'Travel', 'Fitness', 'Fashion', 'Education', 'Finance', 'Comedy', 'Lifestyle', 'Music'];

const CreatorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ bio: '', niche: [], location: '', platforms: {}, rates: {}, isAvailable: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    API.get('/creator/me').then(({ data }) => {
      setProfile(data.profile);
      setForm({
        bio: data.profile.bio || '',
        niche: data.profile.niche || [],
        location: data.profile.location || '',
        platforms: data.profile.platforms || {},
        rates: data.profile.rates || {},
        isAvailable: data.profile.isAvailable,
      });
    }).catch(() => toast.error('Failed to load profile'))
    .finally(() => setLoading(false));
  }, []);

  const toggleNiche = (n) => {
    setForm(prev => ({
      ...prev,
      niche: prev.niche.includes(n) ? prev.niche.filter(x => x !== n) : [...prev.niche, n]
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put('/creator/profile', form);
      if (avatarFile) {
        const fd = new FormData();
        fd.append('avatar', avatarFile);
        await API.put('/creator/avatar', fd);
      }
      toast.success('Profile updated! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false); }
  };

  if (loading) return <div className="flex min-h-screen"><CreatorSidebar /><main className="flex-1 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div></main></div>;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CreatorSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">My Profile</h1>
        <form onSubmit={handleSave} className="space-y-6 max-w-3xl">

          {/* Avatar */}
          <div className="card flex items-center gap-6">
            <img src={profile?.userId?.avatar || `https://ui-avatars.com/api/?name=Creator&background=6c5ce7&color=fff&size=80`}
              alt="avatar" className="w-20 h-20 rounded-full object-cover border-4 border-purple-100" />
            <div>
              <p className="font-semibold mb-2">Profile Photo</p>
              <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])}
                className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-purple-100 file:text-primary file:font-semibold hover:file:bg-purple-200" />
            </div>
          </div>

          {/* Basic Info */}
          <div className="card space-y-4">
            <h2 className="text-lg font-bold">Basic Info</h2>
            <div>
              <label className="label">Bio</label>
              <textarea className="input h-28 resize-none" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} placeholder="Tell brands about yourself..." />
            </div>
            <div>
              <label className="label">Location</label>
              <input className="input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Mumbai, India" />
            </div>
            <div>
              <label className="label">Availability</label>
              <label className="flex items-center gap-3 cursor-pointer">
                <div className={`w-12 h-6 rounded-full transition-colors ${form.isAvailable ? 'bg-primary' : 'bg-gray-300'}`}
                  onClick={() => setForm({...form, isAvailable: !form.isAvailable})}>
                  <div className={`w-6 h-6 bg-white rounded-full shadow transition-transform ${form.isAvailable ? 'translate-x-6' : ''}`}></div>
                </div>
                <span>{form.isAvailable ? '🟢 Available for deals' : '🔴 Not available'}</span>
              </label>
            </div>
          </div>

          {/* Niche */}
          <div className="card">
            <h2 className="text-lg font-bold mb-3">Niche / Content Categories</h2>
            <div className="flex flex-wrap gap-2">
              {NICHES.map(n => (
                <button key={n} type="button" onClick={() => toggleNiche(n)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${form.niche.includes(n) ? 'bg-primary text-white border-primary' : 'border-gray-200 text-gray-600 hover:border-primary'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Platforms */}
          <div className="card space-y-4">
            <h2 className="text-lg font-bold">Social Platforms</h2>
            {[
              { key: 'instagram', label: '📸 Instagram', followerKey: 'followers' },
              { key: 'youtube', label: '📺 YouTube', followerKey: 'subscribers' },
              { key: 'twitter', label: '🐦 Twitter', followerKey: 'followers' },
              { key: 'tiktok', label: '🎵 TikTok', followerKey: 'followers' },
            ].map(({ key, label, followerKey }) => (
              <div key={key} className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">{label} Handle</label>
                  <input className="input" placeholder="@username" value={form.platforms[key]?.handle || ''}
                    onChange={e => setForm({...form, platforms: {...form.platforms, [key]: {...form.platforms[key], handle: e.target.value}}})} />
                </div>
                <div>
                  <label className="label">{followerKey.charAt(0).toUpperCase() + followerKey.slice(1)}</label>
                  <input type="number" className="input" placeholder="e.g. 50000" value={form.platforms[key]?.[followerKey] || ''}
                    onChange={e => setForm({...form, platforms: {...form.platforms, [key]: {...form.platforms[key], [followerKey]: parseInt(e.target.value)}}})} />
                </div>
              </div>
            ))}
          </div>

          {/* Rates */}
          <div className="card space-y-4">
            <h2 className="text-lg font-bold">Your Rates (₹)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {['post', 'reel', 'story', 'video', 'package'].map(type => (
                <div key={type}>
                  <label className="label capitalize">{type}</label>
                  <input type="number" className="input" placeholder="e.g. 15000" value={form.rates[type] || ''}
                    onChange={e => setForm({...form, rates: {...form.rates, [type]: parseInt(e.target.value)}})} />
                </div>
              ))}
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

export default CreatorProfile;
