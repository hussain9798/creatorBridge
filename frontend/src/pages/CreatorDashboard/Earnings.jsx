import { useState, useEffect } from 'react';
import { CreatorSidebar } from '../../components/Sidebar';
import API from '../../utils/axios';

const CreatorEarnings = () => {
  const [data, setData] = useState({ totalEarnings: 0, availableBalance: 0 });
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    API.get('/creator/earnings').then(r => setData(r.data));
    API.get('/payment/history').then(r => setPayments(r.data.payments));
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <CreatorSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Earnings</h1>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="card bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
            <p className="text-4xl font-bold text-green-600">₹{data.totalEarnings?.toLocaleString()}</p>
            <p className="text-green-700 mt-1">Total Earned</p>
          </div>
          <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
            <p className="text-4xl font-bold text-primary">₹{data.availableBalance?.toLocaleString()}</p>
            <p className="text-purple-700 mt-1">Available Balance</p>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold mb-4">Payment History</h2>
          {payments.length === 0 ? (
            <p className="text-center text-gray-400 py-10">No payments yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Deal</th>
                  <th className="pb-3 pr-4">Total Amount</th>
                  <th className="pb-3 pr-4">Platform Fee</th>
                  <th className="pb-3 pr-4">You Received</th>
                  <th className="pb-3">Status</th>
                </tr></thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p._id} className="border-b last:border-0">
                      <td className="py-3 pr-4">{p.dealId?.title}</td>
                      <td className="py-3 pr-4 font-medium">₹{p.amount?.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-red-500">-₹{p.platformFee?.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-green-600 font-bold">₹{p.creatorAmount?.toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status === 'released' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span>
                      </td>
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

export default CreatorEarnings;
