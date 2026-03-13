const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTPEmail = async (email, otp, purpose = 'verify') => {
  const subjects = {
    verify: 'Verify your CreatorBridge account',
    reset: 'Reset your CreatorBridge password',
  };

  const mailOptions = {
    from: `"CreatorBridge" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: subjects[purpose] || subjects.verify,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #6c5ce7, #a29bfe); padding: 30px; border-radius: 15px 15px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0;">CreatorBridge</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0;">Connect. Collaborate. Monetize.</p>
        </div>
        <div style="background: #fff; padding: 40px; border-radius: 0 0 15px 15px; border: 1px solid #eee;">
          <h2 style="color: #2d3436; margin-bottom: 20px;">
            ${purpose === 'reset' ? '🔑 Password Reset OTP' : '✅ Email Verification OTP'}
          </h2>
          <p style="color: #636e72; margin-bottom: 30px;">
            ${purpose === 'reset'
              ? 'Use the OTP below to reset your password. Valid for 10 minutes.'
              : 'Use the OTP below to verify your email. Valid for 10 minutes.'}
          </p>
          <div style="background: #f4f4f8; border-radius: 10px; padding: 25px; text-align: center; margin-bottom: 30px;">
            <span style="font-size: 2.5rem; font-weight: 800; letter-spacing: 10px; color: #6c5ce7;">${otp}</span>
          </div>
          <p style="color: #b2bec3; font-size: 0.85rem;">
            If you didn't request this, please ignore this email. Do not share this OTP with anyone.
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { generateOTP, sendOTPEmail };
