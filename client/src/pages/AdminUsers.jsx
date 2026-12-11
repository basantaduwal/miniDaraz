import { useState, useEffect } from 'react';
import api from '../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/users');
        setUsers(data.users || []);
      } catch {
        setError('Failed to fetch administrative user accounts');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="font-display font-bold text-2xl text-gray-950">User Accounts</h1>
        <p className="text-sm text-gray-600 mt-0.5">Customer database profiles and role assignments</p>
      </div>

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
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-[#faf9f6] text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-950 text-white flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {u.name?.charAt(0) || 'U'}
                      </div>
                      <div className="min-w-0">
                        <span className="block max-w-[180px] truncate font-semibold text-gray-950">{u.name}</span>
                        <span className="break-anywhere block max-w-[180px] font-mono text-xs text-gray-500">{u._id}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`text-xs font-semibold ${
                          u.role === 'Admin' ? 'text-[#e85d04]' : 'text-gray-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="break-anywhere p-4 text-gray-700">{u.email}</td>
                    <td className="p-4 text-gray-500 tabular-price">
                      {new Date(u.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
