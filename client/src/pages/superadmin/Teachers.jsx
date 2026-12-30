import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Modal, ConfirmDialog, PageHeader } from '../../components/UI';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Trash2, 
  GraduationCap, 
  BookOpen, 
  Mail, 
  Phone, 
  Award, 
  UserCheck,
  KeyRound,
  Copy,
  CheckCircle2
} from 'lucide-react';

export default function SATeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '', email: '', phone: '', subject: '', qualification: '', experience: 0, address: '', bio: '', password: ''
  });

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/teachers', formData);
      toast.success(res.data.message || 'Teacher account created successfully!');
      setShowModal(false);
      setCreatedCredentials({
        fullName: formData.fullName,
        username: res.data.username || res.data.teacherId,
        email: res.data.email || formData.email,
        password: res.data.defaultPassword || 'password123'
      });
      setFormData({ fullName: '', email: '', phone: '', subject: '', qualification: '', experience: 0, address: '', bio: '', password: '' });
      fetchTeachers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Creation failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/teachers/${deleteId}`);
      toast.success('Teacher removed from institute');
      setDeleteId(null);
      fetchTeachers();
    } catch (err) {
      toast.error('Failed to delete teacher');
    }
  };

  const columns = [
    { 
      key: 'teacher_id', 
      label: 'Teacher ID',
      render: (r) => (
        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/50">
          {r.teacher_id || 'TCH-00' + r.id}
        </span>
      )
    },
    { 
      key: 'full_name', 
      label: 'Faculty Member',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            {r.full_name?.charAt(0) || 'T'}
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-slate-100 block">{r.full_name}</span>
            <span className="text-[11px] text-slate-400">{r.qualification || 'Certified Instructor'}</span>
          </div>
        </div>
      )
    },
    { 
      key: 'subject', 
      label: 'Specialist Subject',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/50">
          <BookOpen className="w-3.5 h-3.5 text-violet-500" />
          {r.subject}
        </span>
      )
    },
    { 
      key: 'phone', 
      label: 'Contact Phone',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-400 font-mono text-xs flex items-center gap-1">
          <Phone className="w-3 h-3 text-slate-400" />
          {r.phone || '—'}
        </span>
      )
    },
    { 
      key: 'email', 
      label: 'Email',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1">
          <Mail className="w-3 h-3 text-slate-400" />
          {r.email || '—'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button 
          onClick={() => setDeleteId(r.id)} 
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition" 
          title="Remove Teacher"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="Faculty & Teachers"
        subtitle="Manage institute lecturers, subject specialists, and their assigned curriculum."
        icon={GraduationCap}
        badge={`${teachers.length} Active Lecturers`}
        actions={
          <button 
            onClick={() => setShowModal(true)} 
            className="btn-primary flex items-center gap-2 text-xs py-2 px-3.5"
          >
            <Plus className="w-4 h-4" /> Add New Teacher
          </button>
        }
      />

      <div className="card">
        <DataTable 
          columns={columns} 
          data={teachers} 
          loading={loading}
          searchPlaceholder="Search teacher by name, subject, phone, email..."
          emptyMessage="No teacher profiles registered yet."
        />
      </div>

      {/* Create Teacher Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Add Faculty Member"
        subtitle="Register a new teacher and create their instructor login credentials"
        icon={GraduationCap}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name & Title *</label>
            <input 
              type="text" 
              required 
              placeholder="e.g. Sir Kasun Rajapaksha" 
              value={formData.fullName} 
              onChange={(e) => setFormData({...formData, fullName: e.target.value})} 
              className="input" 
            />
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label">Primary Subject *</label>
              <input 
                type="text" 
                required 
                value={formData.subject} 
                onChange={(e) => setFormData({...formData, subject: e.target.value})} 
                className="input" 
                placeholder="e.g. Combined Maths / Physics" 
              />
            </div>
            <div>
              <label className="label">Qualifications / Degrees</label>
              <input 
                type="text" 
                value={formData.qualification} 
                onChange={(e) => setFormData({...formData, qualification: e.target.value})} 
                className="input" 
                placeholder="e.g. B.Sc (Hons) Eng" 
              />
            </div>
            <div>
              <label className="label">Email Address *</label>
              <input 
                type="email" 
                required
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})} 
                className="input" 
                placeholder="teacher@tuitionpro.lk" 
              />
            </div>
            <div>
              <label className="label">Contact Phone *</label>
              <input 
                type="tel" 
                required
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                className="input" 
                placeholder="077 123 4567" 
              />
            </div>
          </div>

          <div>
            <label className="label">Login Password (Optional — default: password123)</label>
            <input
              type="text"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="input font-mono"
              placeholder="Leave blank for default: password123"
            />
          </div>

          <div>
            <label className="label">Short Biography / Introduction</label>
            <textarea 
              rows="2"
              value={formData.bio} 
              onChange={(e) => setFormData({...formData, bio: e.target.value})} 
              className="input" 
              placeholder="10+ years A/L tuition experience, Colombo district best ranks..."
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => setShowModal(false)} 
              className="btn-secondary text-xs"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary text-xs"
            >
              <UserCheck className="w-4 h-4 mr-1" /> Create Teacher Account
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete} 
        title="Remove Faculty Member" 
        message="Are you sure you want to delete this teacher account? All associated timetable entries and classes will be unassigned." 
      />

      {/* Newly Created Teacher Credentials Modal */}
      <Modal
        isOpen={!!createdCredentials}
        onClose={() => setCreatedCredentials(null)}
        title="Teacher Login Credentials Ready"
        subtitle="Share these credentials with the teacher to sign in"
        icon={KeyRound}
        size="sm"
      >
        {createdCredentials && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{createdCredentials.fullName} added to Teachers &amp; User Management</span>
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
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="btn-primary text-xs"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
