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
    if (!window.confirm('Reset this user password to 123456?')) return;
    try {
      const res = await api.put(`/users/${id}/reset-password`);
      toast.success(res.data.message || 'Password reset');
    } catch (err) {
      toast.error('Failed to reset password');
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
    { key: 'username', label: 'Username' },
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
            title="Reset Password to 123456"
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
      <h2 className="text-xl font-bold text-gray-800 dark:text-white">System User Accounts</h2>
      <div className="card">
        <DataTable columns={columns} data={users} loading={loading} />
      </div>
    </div>
  );
}
