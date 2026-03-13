import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API from '../utils/axios';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const [form, setForm] = useState({ otp: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;

  if (!userId) { navigate('/forgot-password'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await API.post('/auth/reset-password', { userId, otp: form.otp, newPassword: form.newPassword });
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🔒</div>
          <h2 className="text-3xl font-bold text-gray-800">Reset Password</h2>
          <p className="text-gray-500 mt-2">Enter the OTP from your email and set a new password.</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">OTP Code</label>
              <input type="text" maxLength={6} value={form.otp} onChange={(e) => setForm({...form, otp: e.target.value})}
                className="input text-center text-2xl tracking-widest font-bold" placeholder="000000" required />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" value={form.newPassword} onChange={(e) => setForm({...form, newPassword: e.target.value})}
                className="input" placeholder="Min 6 characters" required />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                className="input" placeholder="Re-enter new password" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full text-center disabled:opacity-60">
              {loading ? '⏳ Resetting...' : 'Reset Password'}
            </button>
          </form>
          <p className="text-center mt-4">
            <Link to="/login" className="text-primary text-sm font-semibold hover:underline">← Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
