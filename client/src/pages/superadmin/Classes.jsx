import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  BookOpen, 
  Clock, 
  Calendar, 
  DollarSign, 
  User, 
  GraduationCap, 
  Sparkles 
} from 'lucide-react';

export default function SAClasses() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    className: '', teacherId: '', subject: '', grade: '', fee: 0, feeType: 'monthly', scheduleDays: '', scheduleTime: '', venue: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resC, resT] = await Promise.all([api.get('/classes'), api.get('/teachers')]);
      setClasses(resC.data.data || []);
      setTeachers(resT.data.data || []);
    } catch (err) {
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setEditingClass(null);
    setFormData({ className: '', teacherId: '', subject: '', grade: '', fee: 0, feeType: 'monthly', scheduleDays: '', scheduleTime: '', venue: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingClass(c);
    setFormData({
      className: c.class_name || '',
      teacherId: c.teacher_id || '',
      subject: c.subject || '',
      grade: c.grade || '',
      fee: c.fee || 0,
      feeType: c.fee_type || 'monthly',
      scheduleDays: c.schedule_days || '',
      scheduleTime: c.schedule_time || '',
      venue: c.venue || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClass) {
        await api.put(`/classes/${editingClass.id}`, formData);
        toast.success('Class details updated!');
      } else {
        await api.post('/classes', formData);
        toast.success('New class registered successfully!');
      }
      setShowModal(false);
      setEditingClass(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to save class');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/classes/${deleteId}`);
      toast.success('Class record removed');
      setDeleteId(null);
      fetchData();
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
      label: 'Class Title & Stream',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-slate-100 block">{r.class_name}</span>
          <span className="text-[11px] text-slate-400 font-medium">Grade {r.grade || 'General'}</span>
        </div>
      )
    },
    { 
      key: 'subject', 
      label: 'Subject',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
          <BookOpen className="w-3 h-3 text-indigo-500" />
          {r.subject}
        </span>
      )
    },
    { 
      key: 'teacher_name', 
      label: 'Instructor',
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-[10px] font-bold flex items-center justify-center">
            {r.teacher_name?.charAt(0) || 'T'}
          </div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{r.teacher_name || 'Unassigned'}</span>
        </div>
      )
    },
    { 
      key: 'fee', 
      label: 'Tuition Fee',
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-slate-100 text-xs">
            Rs. {Number(r.fee || 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 block uppercase">
            {r.fee_type === 'per_class' ? 'per Day' : '/ Month'}
          </span>
        </div>
      )
    },
    { 
      key: 'schedule_days', 
      label: 'Schedule & Time', 
      render: (r) => (
        <div className="text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-indigo-500" /> {r.schedule_days || 'TBD'}
          </span>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3 text-slate-400" /> {r.schedule_time || 'Schedule pending'}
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
        title="Curriculum & Classes"
        subtitle="Configure tuition batches, schedules, pricing tiers, and assigned faculty."
        icon={BookOpen}
        badge={`${classes.length} Active Batches`}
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
          searchPlaceholder="Search class by name, subject, teacher, batch ID..."
          emptyMessage="No tuition classes configured yet."
        />
      </div>

      <Modal 
        isOpen={showModal} 
        onClose={() => { setShowModal(false); setEditingClass(null); }} 
        title={editingClass ? `Edit Class: ${editingClass.class_no}` : "Configure New Class Batch"}
        subtitle="Set class name, instructor, syllabus, and fee pricing"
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
              placeholder="e.g. 2026 A/L Combined Maths Theory Batch" 
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Assigned Teacher *</label>
              <select 
                required 
                value={formData.teacherId} 
                onChange={(e) => setFormData({...formData, teacherId: e.target.value})} 
                className="input"
              >
                <option value="">Select Lecturer</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.full_name} — {t.subject}
                  </option>
                ))}
              </select>
            </div>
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
              <label className="label">Target Grade / Year</label>
              <input 
                type="text" 
                value={formData.grade} 
                onChange={(e) => setFormData({...formData, grade: e.target.value})} 
                className="input" 
                placeholder="e.g. 2026 A/L" 
              />
            </div>
            <div>
              <label className="label">Monthly / Class Fee (LKR) *</label>
              <input 
                type="number" 
                required
                value={formData.fee} 
                onChange={(e) => setFormData({...formData, fee: e.target.value})} 
                className="input" 
                placeholder="e.g. 3500" 
              />
            </div>
            <div>
              <label className="label">Fee Billing Mode</label>
              <select 
                value={formData.feeType} 
                onChange={(e) => setFormData({...formData, feeType: e.target.value})} 
                className="input"
              >
                <option value="monthly">Monthly Subscription</option>
                <option value="per_class">Per Class Ticket</option>
              </select>
            </div>
            <div>
              <label className="label">Class Room / Hall</label>
              <input 
                type="text" 
                value={formData.venue} 
                onChange={(e) => setFormData({...formData, venue: e.target.value})} 
                className="input" 
                placeholder="Main Hall A / Online Live" 
              />
            </div>
            <div>
              <label className="label">Day(s) of Week</label>
              <input 
                type="text" 
                value={formData.scheduleDays} 
                onChange={(e) => setFormData({...formData, scheduleDays: e.target.value})} 
                className="input" 
                placeholder="e.g. Saturday & Sunday" 
              />
            </div>
            <div>
              <label className="label">Time Duration</label>
              <input 
                type="text" 
                value={formData.scheduleTime} 
                onChange={(e) => setFormData({...formData, scheduleTime: e.target.value})} 
                className="input" 
                placeholder="8:00 AM - 12:30 PM" 
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => { setShowModal(false); setEditingClass(null); }} 
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary text-xs"
            >
              {editingClass ? 'Update Class Details' : 'Register Class'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete} 
        title="Delete Class Batch" 
        message="Are you sure you want to remove this class batch? Enrolled students and associated attendance logs will be affected." 
      />
    </div>
  );
}
