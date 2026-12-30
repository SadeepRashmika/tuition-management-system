import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { StatCard, LoadingSpinner, Modal, ConfirmDialog } from '../../components/UI';
import { BookOpen, Users, CalendarCheck, Plus, Check, X, BellRing, ArrowRight, Edit3, Trash2, Calendar, Clock, MapPin, Sparkles, FileText, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [pendingEnrollments, setPendingEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Class Create / Edit Modal State
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classForm, setClassForm] = useState({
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
  const [deleteClassId, setDeleteClassId] = useState(null);

  const fetchData = async () => {
    try {
      const [resC, resE] = await Promise.all([
        api.get('/classes/my'),
        api.get('/enrollments/pending-all')
      ]);
      setClasses(resC.data.data || []);
      setPendingEnrollments(resE.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingClass(null);
    setClassForm({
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
    setShowClassModal(true);
  };

  const handleOpenEditModal = (c) => {
    setEditingClass(c);
    setClassForm({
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
    setShowClassModal(true);
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      if (editingClass) {
        await api.put(`/classes/${editingClass.id}`, classForm);
        toast.success('Class updated successfully! 🎉');
      } else {
        await api.post('/classes', classForm);
        toast.success('New class created successfully! 🎉');
      }
      setShowClassModal(false);
      setEditingClass(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to save class details');
    }
  };

  const handleDeleteClass = async () => {
    if (!deleteClassId) return;
    try {
      await api.delete(`/classes/${deleteClassId}`);
      toast.success('Class deleted successfully');
      setDeleteClassId(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to delete class');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/enrollments/${id}/approve`);
      toast.success('Student enrollment approved!');
      fetchData();
    } catch (err) {
      toast.error('Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/enrollments/${id}/reject`);
      toast.success('Student enrollment rejected');
      fetchData();
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Teacher Studio Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-700 via-emerald-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/15">
        <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
        <div className="absolute -right-10 -top-10 w-52 h-52 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Teacher Studio Portal
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user?.full_name || 'Lecturer'}!
            </h2>
            <p className="text-emerald-100/90 text-xs sm:text-sm mt-1">
              Manage your active tuition classes, approve or directly add students, and upload study materials in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link to="/teacher/attendance?mode=qr" className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5" /> Scan QR Cards
            </Link>
            <button onClick={handleOpenCreateModal} className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Create Class
            </button>
            <Link to="/teacher/materials" className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs transition inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Upload Material
            </Link>
          </div>
        </div>
      </div>

      {/* Pending Enrollments Attention Alert */}
      {pendingEnrollments.length > 0 && (
        <div className="card bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
              <BellRing className="w-4 h-4 animate-bounce text-amber-600" />
              <span>Pending Class Enrollment Requests ({pendingEnrollments.length})</span>
            </div>
            <Link to="/teacher/students" className="text-xs font-bold text-amber-800 dark:text-amber-300 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400 mb-3">
            The following students have registered and requested to join your classes. Please review and approve their access:
          </p>
          <div className="divide-y divide-amber-200/60 dark:divide-amber-800/60 bg-white/80 dark:bg-slate-900/80 rounded-xl p-2 border border-amber-200/80 dark:border-amber-900/40">
            {pendingEnrollments.map(e => (
              <div key={e.id} className="py-2.5 px-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">
                    {e.full_name || e.student_name} <span className="font-mono text-indigo-600 font-semibold">({e.reg_no})</span>
                  </p>
                  <p className="text-[11px] text-slate-500">Requested Class: <b className="text-slate-700 dark:text-slate-300">{e.class_name}</b></p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleApprove(e.id)} 
                    className="btn-success py-1 px-3 text-xs flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button 
                    onClick={() => handleReject(e.id)} 
                    className="btn-danger py-1 px-3 text-xs flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="My Active Classes" value={classes.length} icon={BookOpen} color="blue" />
        <StatCard title="Pending Requests" value={pendingEnrollments.length} icon={Users} color="orange" subtitle="Waiting for your approval" />
        <StatCard title="Quick Attendance" value="Mark Now" icon={CalendarCheck} color="green" />
      </div>

      {/* My Tuition Classes Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">My Tuition Classes</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Manage your active classes, update schedules, and edit fees</p>
          </div>
          <button 
            onClick={handleOpenCreateModal} 
            className="btn-primary text-xs flex items-center gap-1.5 shadow-sm hover:shadow"
          >
            <Plus className="w-3.5 h-3.5" /> Create Class
          </button>
        </div>

        {classes.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">You haven't created any classes yet.</p>
            <button onClick={handleOpenCreateModal} className="btn-primary mt-3 text-xs inline-flex items-center gap-1">
              <Plus className="w-3 h-3" /> Create Your First Class
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map(c => (
              <div 
                key={c.id} 
                className="group relative p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/60 dark:bg-slate-850/60 hover:shadow-md transition-all duration-200 hover:border-emerald-300 dark:hover:border-emerald-800"
              >
                {/* Top Class Number & Actions */}
                <div className="flex items-start justify-between">
                  <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                    {c.class_no}
                  </span>
                  
                  {/* Action Buttons: Edit & Delete */}
                  <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenEditModal(c)}
                      title="Edit Class Details"
                      className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => setDeleteClassId(c.id)}
                      title="Delete Class"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Class Title & Details */}
                <h4 className="font-bold text-slate-900 dark:text-white mt-2.5 text-sm leading-snug line-clamp-1">
                  {c.class_name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {c.subject || 'Tuition Subject'} • <span className="font-medium text-slate-600 dark:text-slate-300">{c.grade || 'All Grades'}</span>
                </p>

                {/* Venue / Location badge if exists */}
                {c.venue && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" /> {c.venue}
                  </p>
                )}

                {/* Bottom Fee & Schedule */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Rs. {Number(c.fee || 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">/ {c.fee_type === 'per_class' ? 'Class' : 'Month'}</span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] text-right font-medium">
                    {c.schedule_days ? `${c.schedule_days} ` : ''}{c.schedule_time || ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Class Create / Edit Modal */}
      <Modal 
        isOpen={showClassModal} 
        onClose={() => { setShowClassModal(false); setEditingClass(null); }} 
        title={editingClass ? `Edit Class: ${editingClass.class_no}` : "Create New Tuition Class"}
      >
        <form onSubmit={handleSaveClass} className="space-y-4">
          <div>
            <label className="label">Class Name *</label>
            <input 
              type="text" 
              required 
              value={classForm.className} 
              onChange={(e) => setClassForm({...classForm, className: e.target.value})} 
              className="input" 
              placeholder="e.g. 2026 Combined Maths Revision" 
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Subject *</label>
              <input 
                type="text" 
                required 
                value={classForm.subject} 
                onChange={(e) => setClassForm({...classForm, subject: e.target.value})} 
                className="input" 
                placeholder="e.g. Combined Maths" 
              />
            </div>
            <div>
              <label className="label">Grade / Target Year</label>
              <input 
                type="text" 
                value={classForm.grade} 
                onChange={(e) => setClassForm({...classForm, grade: e.target.value})} 
                className="input" 
                placeholder="e.g. 2026 A/L or Grade 11" 
              />
            </div>

            <div>
              <label className="label">Class Fee (Rs.) *</label>
              <input 
                type="number" 
                required 
                min="0"
                value={classForm.fee} 
                onChange={(e) => setClassForm({...classForm, fee: e.target.value})} 
                className="input" 
                placeholder="3500" 
              />
            </div>
            <div>
              <label className="label">Fee Frequency</label>
              <select 
                value={classForm.feeType} 
                onChange={(e) => setClassForm({...classForm, feeType: e.target.value})} 
                className="input"
              >
                <option value="monthly">Monthly</option>
                <option value="per_class">Per Class</option>
              </select>
            </div>

            <div>
              <label className="label">Schedule Day(s)</label>
              <input 
                type="text" 
                value={classForm.scheduleDays} 
                onChange={(e) => setClassForm({...classForm, scheduleDays: e.target.value})} 
                className="input" 
                placeholder="e.g. Saturday & Sunday" 
              />
            </div>
            <div>
              <label className="label">Class Time</label>
              <input 
                type="text" 
                value={classForm.scheduleTime} 
                onChange={(e) => setClassForm({...classForm, scheduleTime: e.target.value})} 
                className="input" 
                placeholder="08:00 AM - 12:30 PM" 
              />
            </div>
          </div>

          <div>
            <label className="label">Venue / Hall / Platform</label>
            <input 
              type="text" 
              value={classForm.venue} 
              onChange={(e) => setClassForm({...classForm, venue: e.target.value})} 
              className="input" 
              placeholder="e.g. Hall A / Online Zoom" 
            />
          </div>

          <div>
            <label className="label">Description / Instructions</label>
            <textarea 
              rows="2"
              value={classForm.description} 
              onChange={(e) => setClassForm({...classForm, description: e.target.value})} 
              className="input" 
              placeholder="Optional notes or syllabus details for students..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="button" 
              onClick={() => { setShowClassModal(false); setEditingClass(null); }} 
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingClass ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog 
        isOpen={!!deleteClassId}
        onClose={() => setDeleteClassId(null)}
        onConfirm={handleDeleteClass}
        title="Delete Tuition Class"
        message="Are you sure you want to delete this class? Students enrolled in this class will no longer see it in their active class schedule."
      />
    </div>
  );
}