# CreatorBridge 🌉

**Connect. Collaborate. Monetize.**

A full-stack Influencer Marketing Marketplace where creators and brands connect, collaborate, and transact securely.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + OTP (Nodemailer/Gmail) |
| Payment | Razorpay (Escrow System) |
| Storage | Cloudinary |
| Deployment | Vercel (FE) + Railway (BE) + MongoDB Atlas |

---

## Features

- ✅ Email OTP verification on signup
- ✅ JWT Auth with refresh tokens + auto-refresh interceptor
- ✅ Forgot password via OTP
- ✅ Creator profile with portfolio, rates, social platforms
- ✅ Brand profile with company info & logo
- ✅ Creator search with filters (niche, rate)
- ✅ Deal system: Send → Accept → Pay → Submit → Approve
- ✅ Escrow payment via Razorpay
- ✅ Review/Rating system
- ✅ Messaging between creators and brands
- ✅ Admin panel: stats, user management, dispute resolution

---

## Project Structure

```
creatorbridge/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        │   ├── CreatorDashboard/
        │   ├── BrandDashboard/
        │   └── Admin/
        └── utils/
```

---

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your .env values (MongoDB, Gmail, Cloudinary, Razorpay)
npm run dev
```

**Required .env values:**
- `MONGO_URI` → MongoDB Atlas connection string
- `JWT_SECRET` → Any random string
- `EMAIL_USER` → Gmail address
- `EMAIL_PASS` → Gmail App Password (not regular password)
- `CLOUDINARY_*` → From cloudinary.com dashboard
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` → From razorpay.com dashboard

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:5000/api
npm run dev
```

### 3. Add Razorpay Script to index.html

Add this inside `<head>` of `frontend/index.html`:
```html
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
```

### 4. Create Admin User

After registering normally, manually update role in MongoDB Atlas:
```js
db.users.updateOne({ email: "admin@youremail.com" }, { $set: { role: "admin", isVerified: true } })
```

---

## Deal Flow

```
Brand sends deal proposal
        ↓
Creator accepts / rejects
        ↓
Brand pays (Razorpay Escrow)
        ↓
Deal status → "in-progress"
        ↓
Creator submits work
        ↓
Brand reviews & approves
        ↓
Payment released to creator
(Platform takes 10% fee)
        ↓
Brand can leave a review
```

---

## Deployment

### Backend → Railway
1. Push `backend/` to GitHub
2. Connect Railway → Add env variables
3. Deploy

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Connect Vercel → Set `VITE_API_URL` to your Railway backend URL
3. Deploy

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Register (Creator or Brand) |
| `/verify-otp` | OTP verification |
| `/forgot-password` | Forgot password |
| `/reset-password` | Reset with OTP |
| `/creators` | Browse creators (public) |
| `/creator/:id` | Creator public profile |
| `/dashboard/creator` | Creator overview |
| `/dashboard/creator/profile` | Edit profile |
| `/dashboard/creator/portfolio` | Upload portfolio |
| `/dashboard/creator/deals` | Manage deals |
| `/dashboard/creator/messages` | Chat |
| `/dashboard/creator/earnings` | Earnings history |
| `/dashboard/brand` | Brand overview |
| `/dashboard/brand/search` | Find creators |
| `/dashboard/brand/deals` | Manage deals + pay |
| `/dashboard/brand/messages` | Chat |
| `/dashboard/brand/payments` | Payment history |
| `/admin` | Admin dashboard |

---

Built with ❤️ using React + Node.js + MongoDB
