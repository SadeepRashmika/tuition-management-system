import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge } from '../../components/UI';
import toast from 'react-hot-toast';
import { KeyRound, ShieldAlert } from 'lucide-react';

export default function SAUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleResetPassword = async (id) => {
    if (!window.confirm('Send password reset / view reset instructions for this user?')) return;
    try {
      const res = await api.put(`/users/${id}/reset-password`);
      toast.success(res.data.message || 'Password reset processed');
    } catch (err) {
      toast.error(err.message || 'Failed to reset password');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.put(`/users/${id}/toggle-status`);
      toast.success(res.data.message || 'Status updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const columns = [
    {
      key: 'username',
      label: 'Username / Login ID',
      render: (r) => (
        <div>
          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{r.username}</span>
          {r.email && <span className="block text-[11px] text-slate-400">{r.email}</span>}
        </div>
      )
    },
    { key: 'full_name', label: 'Name' },
    { key: 'role', label: 'Role', render: (r) => <Badge status={r.role} /> },
    { key: 'phone', label: 'Phone' },
    { 
      key: 'is_active', 
      label: 'Account Status',
      render: (r) => <Badge status={r.is_active ? 'active' : 'inactive'} />
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleResetPassword(r.id)} 
            className="p-1 text-orange-500 hover:text-orange-700" 
            title="Reset Password"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleToggleStatus(r.id)} 
            className="p-1 text-gray-500 hover:text-gray-700" 
            title="Toggle Active/Inactive"
          >
            <ShieldAlert className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">System User Accounts</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
          Default password for new accounts: <b className="font-mono text-indigo-600 dark:text-indigo-400">password123</b>
        </span>
      </div>
      <div className="card">
        <DataTable columns={columns} data={users} loading={loading} />
      </div>
    </div>
  );
}
