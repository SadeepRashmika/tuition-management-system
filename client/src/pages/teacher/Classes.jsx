import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  MapPin, 
  Calendar, 
  Clock, 
  BookOpen, 
  Users, 
  Sparkles 
} from 'lucide-react';

export default function TeacherClasses() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    className: '',
    subject: '',
    grade: '',
    fee: '',
    feeType: 'monthly',
    scheduleDays: '',
    scheduleTime: '',
    venue: '',
    description: ''
  });

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/classes/my');
      setClasses(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load your classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleOpenCreate = () => {
    setEditingClass(null);
    setFormData({
      className: '',
      subject: '',
      grade: '',
      fee: '',
      feeType: 'monthly',
      scheduleDays: '',
      scheduleTime: '',
      venue: '',
      description: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingClass(c);
    setFormData({
      className: c.class_name || '',
      subject: c.subject || '',
      grade: c.grade || '',
      fee: c.fee || '',
      feeType: c.fee_type || 'monthly',
      scheduleDays: c.schedule_days || '',
      scheduleTime: c.schedule_time || '',
      venue: c.venue || '',
      description: c.description || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClass) {
        await api.put(`/classes/${editingClass.id}`, formData);
        toast.success('Class updated successfully! 🎉');
      } else {
        await api.post('/classes', formData);
        toast.success('New class created successfully! 🎉');
      }
      setShowModal(false);
      setEditingClass(null);
      fetchClasses();
    } catch (err) {
      toast.error('Failed to save class');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/classes/${deleteId}`);
      toast.success('Class deleted successfully');
      setDeleteId(null);
      fetchClasses();
    } catch (err) {
      toast.error('Failed to delete class');
    }
  };

  const columns = [
    { 
      key: 'class_no', 
      label: 'Batch ID',
      render: (r) => (
        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/50">
          {r.class_no}
        </span>
      )
    },
    { 
      key: 'class_name', 
      label: 'Class Title & Venue',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{r.class_name}</span>
          {r.venue && (
            <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-indigo-500" />
              {r.venue}
            </span>
          )}
        </div>
      )
    },
    { 
      key: 'subject', 
      label: 'Subject',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/50">
          <BookOpen className="w-3 h-3 text-violet-500" />
          {r.subject}
        </span>
      )
    },
    { 
      key: 'grade', 
      label: 'Grade / Target',
      render: (r) => <span className="font-semibold text-slate-700 dark:text-slate-300">{r.grade || 'General'}</span>
    },
    { 
      key: 'fee', 
      label: 'Fee Tier', 
      render: (r) => (
        <div>
          <span className="font-black text-slate-900 dark:text-slate-100 text-xs">
            Rs. {Number(r.fee || 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 block uppercase">
            /{r.fee_type === 'per_class' ? 'per class' : 'monthly'}
          </span>
        </div>
      ) 
    },
    { 
      key: 'schedule_days', 
      label: 'Timetable', 
      render: (r) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-indigo-500" /> {r.schedule_days || 'TBD'}
          </span>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3 text-slate-400" /> {r.schedule_time || 'Pending'}
          </span>
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => handleOpenEdit(r)}
            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition"
            title="Edit Class"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setDeleteId(r.id)}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition"
            title="Delete Class"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="My Teaching Batches"
        subtitle="Manage your assigned classes, customize timetables, set fee amounts, and reserve lecture halls."
        icon={BookOpen}
        badge={`${classes.length} Teaching Batches`}
        actions={
          <button 
            onClick={handleOpenCreate} 
            className="btn-primary flex items-center gap-2 text-xs py-2 px-3.5"
          >
            <Plus className="w-4 h-4" /> Create New Class
          </button>
        }
      />

      <div className="card">
        <DataTable 
          columns={columns} 
          data={classes} 
          loading={loading}
          searchPlaceholder="Search classes by title, subject, schedule, venue..."
          emptyMessage="You have not created any classes yet. Click 'Create New Class' to begin."
        />
      </div>

      {/* Class Create / Edit Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => { setShowModal(false); setEditingClass(null); }} 
        title={editingClass ? `Edit Class: ${editingClass.class_no}` : "Create New Class Batch"}
        subtitle="Configure schedule, student fee, and classroom venue"
        icon={BookOpen}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Class Title *</label>
            <input 
              type="text" 
              required 
              value={formData.className} 
              onChange={(e) => setFormData({...formData, className: e.target.value})} 
              className="input" 
              placeholder="e.g. 2026 A/L Revision Special" 
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Subject *</label>
              <input 
                type="text" 
                required
                value={formData.subject} 
                onChange={(e) => setFormData({...formData, subject: e.target.value})} 
                className="input" 
                placeholder="e.g. Combined Maths"
              />
            </div>
            <div>
              <label className="label">Target Grade / Batch</label>
              <input 
                type="text" 
                value={formData.grade} 
                onChange={(e) => setFormData({...formData, grade: e.target.value})} 
                className="input" 
                placeholder="e.g. 2026 A/L"
              />
            </div>
            <div>
              <label className="label">Fee (Rs.) *</label>
              <input 
                type="number" 
                required
                min="0"
                value={formData.fee} 
                onChange={(e) => setFormData({...formData, fee: e.target.value})} 
                className="input" 
                placeholder="3500"
              />
            </div>
            <div>
              <label className="label">Fee Billing Type</label>
              <select 
                value={formData.feeType} 
                onChange={(e) => setFormData({...formData, feeType: e.target.value})} 
                className="input"
              >
                <option value="monthly">Monthly Subscription</option>
                <option value="per_class">Per Class Entry</option>
              </select>
            </div>
            <div>
              <label className="label">Schedule Days</label>
              <input 
                type="text" 
                value={formData.scheduleDays} 
                onChange={(e) => setFormData({...formData, scheduleDays: e.target.value})} 
                className="input" 
                placeholder="e.g. Saturday" 
              />
            </div>
            <div>
              <label className="label">Time Duration</label>
              <input 
                type="text" 
                value={formData.scheduleTime} 
                onChange={(e) => setFormData({...formData, scheduleTime: e.target.value})} 
                className="input" 
                placeholder="08:30 AM - 12:30 PM" 
              />
            </div>
          </div>

          <div>
            <label className="label">Venue / Lecture Hall</label>
            <input 
              type="text" 
              value={formData.venue} 
              onChange={(e) => setFormData({...formData, venue: e.target.value})} 
              className="input" 
              placeholder="e.g. Main Hall A / Audio Room 2" 
            />
          </div>

          <div>
            <label className="label">Course Syllabus / Notes</label>
            <textarea 
              rows="2"
              value={formData.description} 
              onChange={(e) => setFormData({...formData, description: e.target.value})} 
              className="input" 
              placeholder="Optional course objectives or prerequisites..." 
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => { setShowModal(false); setEditingClass(null); }} 
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary text-xs">
              {editingClass ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Tuition Class"
        message="Are you sure you want to delete this class? This will delete associated syllabus records."
      />
    </div>
  );
}
