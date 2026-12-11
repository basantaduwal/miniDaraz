import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders || []);
    } catch {
      setError('Failed to fetch administrative order logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      setSuccess(`Order status updated to '${newStatus}'`);
      fetchOrders();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-display font-bold text-2xl text-gray-950">Sales Orders</h1>
        <p className="text-sm text-gray-600 mt-0.5">Review customer transactions and update delivery status</p>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold text-center">
          {success}
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 skeleton rounded-lg" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-2">
          <h2 className="font-display font-bold text-lg text-gray-950">No orders found</h2>
          <p className="text-sm text-gray-600">Transactions will appear once customers place orders.</p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[820px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-[#faf9f6] text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">Order Details</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Subtotal</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => {
                  const isClosed = order.orderStatus === 'Delivered' || order.orderStatus === 'Cancelled';
                  return (
                    <tr key={order._id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="p-4 space-y-0.5">
                        <span className="break-anywhere block font-mono text-xs font-semibold text-gray-950">{order._id}</span>
                        <span className="text-xs text-gray-500 block tabular-price">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="block font-semibold text-gray-950">{order.user?.name || 'Deleted User'}</span>
                        <span className="break-anywhere block text-xs text-gray-500">{order.user?.email || 'N/A'}</span>
                      </td>
                      <td className="p-4 tabular-price font-bold text-gray-950">
                        Rs. {Number(order.subtotal).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-semibold ${
                            order.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`text-xs font-semibold ${
                            order.orderStatus === 'Delivered'
                              ? 'text-emerald-700'
                              : order.orderStatus === 'Cancelled'
                              ? 'text-red-600'
                              : 'text-[#e85d04]'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {isClosed ? (
                          <span className="text-xs text-gray-400">Closed</span>
                        ) : (
                          <select
                            value={order.orderStatus}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className="input-field w-auto py-1.5 px-2.5 text-xs"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
