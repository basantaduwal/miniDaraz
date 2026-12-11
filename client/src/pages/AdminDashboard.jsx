import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError('');
      try {
        const [prodRes, orderRes, userRes] = await Promise.all([
          api.get('/products'),
          api.get('/orders'),
          api.get('/users'),
        ]);

        const orders = orderRes.data.orders || [];
        const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
        const totalRevenue = paidOrders.reduce((sum, o) => sum + o.subtotal, 0);

        setStats({
          totalProducts: prodRes.data.count || 0,
          totalOrders: orderRes.data.count || 0,
          totalUsers: userRes.data.count || 0,
          revenue: totalRevenue,
        });
      } catch {
        setError('Failed to fetch dashboard metrics. Verify admin credentials.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 skeleton" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between border-b border-gray-200 pb-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-950">Overview</h1>
          <p className="text-sm text-gray-600">Storefront revenue, orders, inventory, and customer totals</p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: 'Paid Revenue', value: `Rs. ${stats.revenue.toLocaleString()}` },
          { label: 'Catalog Items', value: `${stats.totalProducts}` },
          { label: 'Total Orders', value: `${stats.totalOrders}` },
          { label: 'Registered Accounts', value: `${stats.totalUsers}` },
        ].map((metric) => (
          <div key={metric.label} className="surface-card p-6 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block">
              {metric.label}
            </span>
            <span className="tabular-price font-display text-2xl font-extrabold text-gray-950 block">
              {metric.value}
            </span>
          </div>
        ))}
      </div>

      <div className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-gray-950">Quick Actions</h2>
          <p className="text-sm text-gray-600">
            Jump directly to product listings, customer orders, or account directory.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/products" className="btn-primary text-xs py-2 px-4">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="btn-secondary text-xs py-2 px-4">
            Review Orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
