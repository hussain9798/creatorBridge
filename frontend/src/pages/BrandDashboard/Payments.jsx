import { useState, useEffect } from 'react';
import { BrandSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';

const BrandPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => { API.get('/payment/history').then(r => setPayments(r.data.payments)); }, []);

  const total = payments.reduce((sum, p) => p.status !== 'refunded' ? sum + p.amount : sum, 0);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <BrandSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Payment History</h1>
        <div className="card mb-6 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
          <p className="text-4xl font-bold text-primary">₹{total.toLocaleString()}</p>
          <p className="text-purple-700 mt-1">Total Spent on Creators</p>
        </div>
        <div className="card">
          {payments.length === 0 ? <p className="text-center text-gray-400 py-10">No payments yet</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Deal</th>
                  <th className="pb-3 pr-4">Amount Paid</th>
                  <th className="pb-3 pr-4">Creator Received</th>
                  <th className="pb-3 pr-4">Platform Fee</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Date</th>
                </tr></thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p._id} className="border-b last:border-0">
                      <td className="py-3 pr-4">{p.dealId?.title}</td>
                      <td className="py-3 pr-4 font-bold text-primary">₹{p.amount?.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-green-600">₹{p.creatorAmount?.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-gray-400">₹{p.platformFee?.toLocaleString()}</td>
                      <td className="py-3 pr-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status === 'released' ? 'bg-green-100 text-green-700' : p.status === 'held' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>{p.status}</span>
                      </td>
                      <td className="py-3 text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default BrandPayments;
