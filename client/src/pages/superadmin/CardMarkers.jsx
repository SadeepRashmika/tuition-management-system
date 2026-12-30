import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Trash2, KeyRound, Copy, CheckCircle2 } from 'lucide-react';

export default function SACardMarkers() {
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '', password: '' });

  const fetchMarkers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/card-markers');
      setMarkers(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load card markers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/card-markers', formData);
      toast.success(res.data.message || 'Card Marker created!');
      setShowModal(false);
      setCreatedCredentials({
        fullName: formData.fullName,
        username: res.data.username || res.data.markerId,
        email: res.data.email || formData.email,
        password: res.data.defaultPassword || 'password123'
      });
      setFormData({ fullName: '', email: '', phone: '', password: '' });
      fetchMarkers();
    } catch (err) {
      toast.error('Creation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/card-markers/${deleteId}`);
      toast.success('Card Marker deleted');
      setDeleteId(null);
      fetchMarkers();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const columns = [
    { key: 'marker_id', label: 'Marker ID' },
    { key: 'full_name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button onClick={() => setDeleteId(r.id)} className="p-1 text-red-500 hover:text-red-700">
          <Trash2 className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">Attendance Card Markers</h2>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Card Marker
        </button>
      </div>

      <div className="card">
        <DataTable columns={columns} data={markers} loading={loading} />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Card Marker">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name *</label>
            <input type="text" required value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} className="input" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="input" />
          </div>
          <div>
            <label className="label">Login Password (Optional — default: password123)</label>
            <input type="text" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="input font-mono" placeholder="Leave blank for default: password123" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Marker</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Card Marker" message="Are you sure you want to delete this marker?" />

      <Modal
        isOpen={!!createdCredentials}
        onClose={() => setCreatedCredentials(null)}
        title="Card Marker Login Credentials"
        icon={KeyRound}
        size="sm"
      >
        {createdCredentials && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{createdCredentials.fullName} added to User Management</span>
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1.5 font-mono">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400 font-sans">Username / ID:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{createdCredentials.username}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400 font-sans">Email:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">{createdCredentials.email}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400 font-sans">Password:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{createdCredentials.password}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Username: ${createdCredentials.username}\nEmail: ${createdCredentials.email}\nPassword: ${createdCredentials.password}`
                  );
                  toast.success('Credentials copied!');
                }}
                className="btn-secondary text-xs"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
              <button type="button" onClick={() => setCreatedCredentials(null)} className="btn-primary text-xs">
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
