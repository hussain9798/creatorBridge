import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'creator';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: defaultRole, companyName: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword)
      return toast.error('Passwords do not match');
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      const data = await register(form);
      toast.success('OTP sent to your email!');
      navigate('/verify-otp', { state: { userId: data.userId } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-extrabold text-gray-800">
            Creator<span className="text-primary">Bridge</span>
          </Link>
          <h2 className="text-3xl font-bold mt-4 text-gray-800">Create Account</h2>
          <p className="text-gray-500 mt-1">Join thousands of creators & brands</p>
        </div>

        <div className="card">
          {/* Role Toggle */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {['creator', 'brand'].map(role => (
              <button key={role} type="button"
                onClick={() => setForm({ ...form, role })}
                className={`flex-1 py-2 rounded-lg font-semibold text-sm transition-all capitalize ${form.role === role ? 'bg-white shadow text-primary' : 'text-gray-500'}`}>
                {role === 'creator' ? '🎨 Creator' : '🏢 Brand'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange}
                className="input" placeholder="John Doe" required />
            </div>

            {form.role === 'brand' && (
              <div>
                <label className="label">Company Name</label>
                <input type="text" name="companyName" value={form.companyName} onChange={handleChange}
                  className="input" placeholder="Your Company Pvt. Ltd." />
              </div>
            )}

            <div>
              <label className="label">Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                className="input" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                className="input" placeholder="Min 6 characters" required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                className="input" placeholder="Re-enter password" required />
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full text-center mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? '⏳ Creating account...' : `Create ${form.role === 'brand' ? 'Brand' : 'Creator'} Account`}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-5">
            Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
