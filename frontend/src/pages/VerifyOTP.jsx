import { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/axios';
import toast from 'react-hot-toast';

const VerifyOTP = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const refs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOTP } = useAuth();
  const userId = location.state?.userId;

  if (!userId) {
    navigate('/register');
    return null;
  }

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) refs.current[index - 1]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6) return toast.error('Enter complete 6-digit OTP');
    setLoading(true);
    try {
      const data = await verifyOTP(userId, otpString);
      toast.success('Email verified successfully! 🎉');
      if (data.user.role === 'creator') navigate('/dashboard/creator');
      else if (data.user.role === 'brand') navigate('/dashboard/brand');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await API.post('/auth/resend-otp', { userId });
      toast.success('OTP resent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">📧</div>
          <h2 className="text-3xl font-bold text-gray-800">Verify Your Email</h2>
          <p className="text-gray-500 mt-2">We sent a 6-digit OTP to your email. Enter it below.</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="flex gap-3 justify-center mb-8">
              {otp.map((digit, i) => (
                <input key={i} type="text" maxLength={1} value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  ref={(el) => (refs.current[i] = el)}
                  className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors"
                />
              ))}
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full text-center disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? '⏳ Verifying...' : 'Verify OTP'}
            </button>
          </form>

          <div className="text-center mt-5">
            <p className="text-gray-500 text-sm">Didn't receive the OTP?</p>
            <button onClick={handleResend} disabled={resending}
              className="text-primary font-semibold hover:underline text-sm mt-1 disabled:opacity-50">
              {resending ? 'Resending...' : 'Resend OTP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
