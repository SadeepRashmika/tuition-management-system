import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Modal, ConfirmDialog, Badge } from '../../components/UI';
import toast from 'react-hot-toast';
import { Plus, Trash2, Megaphone } from 'lucide-react';

export default function SAAnnouncements() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const canManage = ['super_admin', 'owner', 'teacher'].includes(user?.role);

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', targetRole: 'all' });

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      let list = res.data.data || [];
      if (isStudent) {
        list = list.filter(a => !a.target_role || a.target_role === 'all' || a.target_role === 'student');
      } else if (user?.role === 'teacher') {
        list = list.filter(a => !a.target_role || a.target_role === 'all' || a.target_role === 'teacher' || a.target_role === 'student');
      }
      setAnnouncements(list);
    } catch (err) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [user?.role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canManage) return;
    try {
      await api.post('/announcements', formData);
      toast.success('Announcement published!');
      setShowModal(false);
      setFormData({ title: '', content: '', targetRole: 'all' });
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Failed to create announcement');
    }
  };

  const handleDelete = async () => {
    if (!canManage) return;
    try {
      await api.delete(`/announcements/${deleteId}`);
      toast.success('Announcement deleted');
      setDeleteId(null);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.message || 'Failed to delete');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Title',
      render: (r) => <span className="font-bold text-slate-900 dark:text-white">{r.title}</span>
    },
    {
      key: 'content',
      label: 'Message',
      render: (r) => (
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap max-w-md leading-relaxed">
          {r.content}
        </p>
      )
    },
    {
      key: 'target_role',
      label: 'Audience',
      render: (r) => <Badge status={r.target_role || 'all'} />
    },
    { key: 'author_name', label: 'Posted By' },
    ...(canManage
      ? [
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <button onClick={() => setDeleteId(r.id)} className="p-1 text-red-500 hover:text-red-700" title="Delete Announcement">
                <Trash2 className="w-4 h-4" />
              </button>
            )
          }
        ]
      : [])
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-600" /> Announcements &amp; Notices
          </h2>
          {isStudent && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              View official notices and updates from institute administration and teachers.
            </p>
          )}
        </div>
        {canManage && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> New Announcement
          </button>
        )}
      </div>

      <div className="card">
        <DataTable
          columns={columns}
          data={announcements}
          loading={loading}
          searchPlaceholder="Search announcements by title, message, or author..."
          emptyMessage="No announcements published yet."
        />
      </div>

      {canManage && (
        <>
          <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create Announcement">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="input" />
              </div>
              <div>
                <label className="label">Audience</label>
                <select value={formData.targetRole} onChange={(e) => setFormData({...formData, targetRole: e.target.value})} className="input">
                  <option value="all">Everyone</option>
                  <option value="student">Students Only</option>
                  <option value="teacher">Teachers Only</option>
                </select>
              </div>
              <div>
                <label className="label">Message Content *</label>
                <textarea required rows="4" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} className="input"></textarea>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Publish</button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Announcement" message="Are you sure you want to remove this notice?" />
        </>
      )}
    </div>
  );
}
