import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <div>
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-50 to-gray-200 py-24 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl font-extrabold leading-tight mb-5">
            The Bridge Between <br />
            <span className="text-primary">Creative Talent</span> & <span className="text-primary">Big Brands</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto">
            The #1 Marketplace where creators monetize their influence and brands find authentic voices.
            Simple booking, secure payments, verified results.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/register" className="btn-primary">Find Work as Creator</Link>
            <Link to="/register?role=brand" className="btn-outline">Hire a Creator</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="bg-primary text-white py-10">
        <div className="max-w-5xl mx-auto px-4 flex flex-wrap justify-around gap-8 text-center">
          {[['15k+', 'Active Creators'], ['500+', 'Brand Partners'], ['₹2Cr+', 'Paid to Creators'], ['98%', 'Satisfaction Rate']].map(([stat, label]) => (
            <div key={label}>
              <h3 className="text-4xl font-bold">{stat}</h3>
              <p className="opacity-80">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it Works */}
      <section className="py-20 bg-white" id="how-it-works">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-3">How It Works</h2>
            <p className="text-gray-500">Simple, transparent, and secure for everyone.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🔍', title: '1. Browse & Connect', desc: 'Brands search creators by niche, followers & engagement. Creators browse brand campaigns.' },
              { icon: '💬', title: '2. Agree on Terms', desc: 'Discuss deliverables, timelines, and rates directly through our secure dashboard.' },
              { icon: '💰', title: '3. Secure Payment', desc: 'Funds held in escrow. Payment released only after brand approves the content.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="card text-center hover:-translate-y-2 transition-transform">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">{icon}</div>
                <h3 className="text-xl font-bold mb-2">{title}</h3>
                <p className="text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Creators & Brands */}
      <section className="flex flex-wrap">
        <div className="flex-1 min-w-80 bg-gray-900 text-white p-16">
          <h2 className="text-4xl font-bold mb-4">For Creators</h2>
          <p className="text-gray-300 mb-6">Stop cold emailing. Let brands come to you.</p>
          <ul className="space-y-3">
            {['Create a professional profile', 'Set your own rates', 'Get paid via Escrow', 'Access exclusive brand deals', 'Track analytics & earnings'].map(item => (
              <li key={item} className="flex items-center gap-3 text-gray-200">
                <span className="text-accent">✓</span> {item}
              </li>
            ))}
          </ul>
          <Link to="/register" className="inline-block mt-8 btn-primary">Join as Creator</Link>
        </div>
        <div className="flex-1 min-w-80 bg-white p-16">
          <h2 className="text-4xl font-bold mb-4">For Brands</h2>
          <p className="text-gray-500 mb-6">Find the perfect voice for your product.</p>
          <ul className="space-y-3">
            {['Filter by niche & price', 'Direct message creators', 'Pay only on approval', 'View verified analytics', 'Manage all campaigns in one place'].map(item => (
              <li key={item} className="flex items-center gap-3 text-gray-700">
                <span className="text-primary">✓</span> {item}
              </li>
            ))}
          </ul>
          <Link to="/register?role=brand" className="inline-block mt-8 btn-primary">Start Hiring</Link>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold mb-3">Featured Creators</h2>
            <p className="text-gray-500">Top-rated creators ready to collaborate.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { emoji: '🎮', name: 'Alex Rivera', niche: 'Gaming & Tech', followers: '1.2M', rate: '₹35,000', badge: 'Top Rated', bg: 'from-purple-400 to-purple-700' },
              { emoji: '💄', name: 'Priya Mehta', niche: 'Beauty & Lifestyle', followers: '800K', rate: '₹22,000', badge: 'Verified', bg: 'from-pink-400 to-rose-600' },
              { emoji: '🌱', name: 'Sam Green', niche: 'Fitness & Wellness', followers: '450K', rate: '₹12,000', badge: 'Rising', bg: 'from-green-400 to-teal-500' },
              { emoji: '🍕', name: 'Mia Chen', niche: 'Food & Travel', followers: '2.1M', rate: '₹55,000', badge: 'Top Rated', bg: 'from-orange-400 to-red-500' },
            ].map(({ emoji, name, niche, followers, rate, badge, bg }) => (
              <div key={name} className="bg-white rounded-2xl overflow-hidden shadow-md hover:-translate-y-1 transition-transform">
                <div className={`h-44 bg-gradient-to-br ${bg} flex items-center justify-center text-6xl`}>{emoji}</div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-lg">{name}</span>
                    <span className="text-xs bg-accent text-white px-2 py-0.5 rounded-full">{badge}</span>
                  </div>
                  <p className="text-gray-500 text-sm mb-3">{niche}</p>
                  <div className="flex justify-between text-sm text-gray-500 border-t pt-3">
                    <span>👥 {followers}</span>
                    <span className="text-primary font-bold">From {rate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/creators" className="btn-outline">Browse All Creators →</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-secondary text-white text-center py-20 px-4">
        <h2 className="text-4xl font-bold mb-3">Ready to Get Started?</h2>
        <p className="text-lg opacity-90 mb-6">Join thousands of creators and brands on CreatorBridge.</p>
        <Link to="/register" className="inline-block bg-white text-primary font-bold px-8 py-3 rounded-full hover:bg-purple-50 transition-all">
          Get Started for Free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 pt-14 pb-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-10">
            <div>
              <p className="text-xl font-extrabold text-white mb-3">Creator<span className="text-purple-400">Bridge</span></p>
              <p className="text-sm">Connecting creators and brands since 2024.</p>
            </div>
            {[
              { title: 'Platform', links: ['Browse Creators', 'Brand Campaigns', 'Pricing'] },
              { title: 'Company', links: ['About Us', 'Blog', 'Careers'] },
              { title: 'Support', links: ['Help Center', 'Privacy Policy', 'Terms of Service'] },
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="text-white font-semibold mb-4">{title}</h4>
                <ul className="space-y-2 text-sm">
                  {links.map(link => <li key={link}><a href="#" className="hover:text-purple-400 transition-colors">{link}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-700 pt-6 text-center text-sm">
            © 2024 CreatorBridge. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
