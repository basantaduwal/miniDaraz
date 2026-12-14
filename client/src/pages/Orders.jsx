import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { resolveImageUrl } from '../utils/imageUrl';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/orders/my-orders');
        setOrders(data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load order history');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="page-container py-12 space-y-6">
        <h1 className="section-title">Order History</h1>
        {[1, 2].map((num) => (
          <div key={num} className="h-44 skeleton rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="page-container py-10 lg:py-14 animate-fade-in-up">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-gray-200/80 pb-5">
        <h1 className="section-title">Order History</h1>
        <span className="tabular-price text-sm text-gray-500">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'}
        </span>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold text-center mb-6">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-4">
          <h2 className="font-display font-bold text-lg text-gray-950">No orders yet</h2>
          <p className="text-sm text-gray-600 max-w-sm mx-auto">
            You haven&apos;t placed any orders yet. Browse the catalog to get started.
          </p>
          <div className="pt-1">
            <Link to="/products" className="btn-primary text-xs py-2.5 px-5">
              Explore Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="surface-card p-6 space-y-6">
              <div className="flex flex-wrap justify-between items-start pb-4 border-b border-gray-100 gap-4">
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-0.5">
                    Order Reference
                  </span>
                  <span className="break-anywhere font-mono text-sm font-semibold text-gray-950">
                    {order._id}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-0.5">
                    Date Placed
                  </span>
                  <span className="text-sm text-gray-800 tabular-price">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block mb-0.5">
                    Total
                  </span>
                  <span className="tabular-price text-sm text-gray-950 font-bold">
                    Rs. {Number(order.subtotal).toLocaleString()}
                  </span>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider block">
                    Status
                  </span>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span className={order.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-red-600'}>
                      {order.paymentStatus}
                    </span>
                    <span className="text-gray-300" aria-hidden="true">·</span>
                    <span
                      className={
                        order.orderStatus === 'Delivered'
                          ? 'text-emerald-700'
                          : order.orderStatus === 'Cancelled'
                          ? 'text-red-600'
                          : 'text-[#e85d04]'
                      }
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {order.products.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-[#f3f1ec] border border-gray-200/60 flex items-center justify-center shrink-0 overflow-hidden">
                        {item.product?.image ? (
                          <img
                            src={resolveImageUrl(item.product.image)}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] text-gray-400">No img</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display font-semibold text-gray-950 text-sm">
                          {item.product?.name || 'Unavailable Product'}
                        </h3>
                        <p className="tabular-price text-xs text-gray-500 mt-0.5">
                          Qty {item.quantity} · Rs. {Number(item.price).toLocaleString()} each
                        </p>
                      </div>
                    </div>
                    <span className="tabular-price shrink-0 text-sm font-semibold text-gray-950">
                      Rs. {Number(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100 text-xs text-gray-500 flex flex-col gap-1">
                <span className="font-semibold uppercase tracking-wider">Shipping Destination</span>
                <span className="text-gray-800 text-sm leading-relaxed">{order.shippingAddress}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
