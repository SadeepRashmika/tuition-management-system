import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

export default function SACardMarkers() {
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '', phone: '' });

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
      setFormData({ fullName: '', email: '', phone: '' });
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
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Marker</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Card Marker" message="Are you sure you want to delete this marker?" />
    </div>
  );
}
