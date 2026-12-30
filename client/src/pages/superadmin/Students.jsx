import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge, Modal, ConfirmDialog, PageHeader } from '../../components/UI';
import StudentQRCard from '../../components/StudentQRCard';
import toast from 'react-hot-toast';
import { 
  Check, 
  X, 
  Trash2, 
  Eye, 
  Users, 
  Clock, 
  CheckCircle2, 
  UserX, 
  Phone, 
  Mail, 
  School, 
  BookOpen, 
  Calendar, 
  ShieldCheck,
  User,
  QrCode
} from 'lucide-react';

export default function SAStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/students${statusFilter ? `?status=${statusFilter}` : ''}`);
      setStudents(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    try {
      const res = await api.put(`/students/${id}/approve`);
      toast.success(res.data.message || 'Student registration approved!');
      if (selectedStudent?.id === id) {
        setSelectedStudent(prev => ({ ...prev, status: 'approved' }));
      }
      fetchStudents();
    } catch (err) {
      toast.error('Approval failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/students/${id}/reject`);
      toast.success('Student application rejected');
      if (selectedStudent?.id === id) {
        setSelectedStudent(prev => ({ ...prev, status: 'rejected' }));
      }
      fetchStudents();
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${deleteId}`);
      toast.success('Student record deleted');
      setDeleteId(null);
      if (selectedStudent?.id === deleteId) setSelectedStudent(null);
      fetchStudents();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const pendingCount = students.filter(s => s.status === 'pending').length;
  const approvedCount = students.filter(s => s.status === 'approved').length;

  const columns = [
    { 
      key: 'reg_no', 
      label: 'Reg Number',
      render: (r) => (
        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/50">
          {r.reg_no}
        </span>
      )
    },
    { 
      key: 'full_name', 
      label: 'Student Name',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            {r.full_name?.charAt(0) || 'S'}
          </div>
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-100 block">{r.full_name}</span>
            <span className="text-[11px] text-slate-400">{r.email || 'No email provided'}</span>
          </div>
        </div>
      )
    },
    { 
      key: 'grade', 
      label: 'Grade / Batch',
      render: (r) => (
        <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
          {r.grade || 'General'}
        </span>
      )
    },
    { 
      key: 'phone', 
      label: 'Contact',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
          {r.phone || '—'}
        </span>
      )
    },
    { 
      key: 'school', 
      label: 'School',
      render: (r) => (
        <span className="text-slate-600 dark:text-slate-300 truncate max-w-[140px] block" title={r.school}>
          {r.school || '—'}
        </span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (r) => <Badge status={r.status} />
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setSelectedStudent(r)} 
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition" 
            title="View Details & QR Card"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setSelectedStudent(r)} 
            className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition" 
            title="View Student QR Card"
          >
            <QrCode className="w-4 h-4" />
          </button>
          
          {r.status === 'pending' && (
            <>
              <button 
                onClick={() => handleApprove(r.id)} 
                className="p-1.5 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition" 
                title="Approve Student"
              >
                <Check className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleReject(r.id)} 
                className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition" 
                title="Reject"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}

          <button 
            onClick={() => setDeleteId(r.id)} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition" 
            title="Delete Record"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-5">
      {/* Cinematic Page Header */}
      <PageHeader
        title="Student Management"
        subtitle="Manage institute registrations, review admissions, and track student profiles."
        icon={Users}
        badge="Academic Records"
      >
        {/* Quick Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: 'All Students', value: '', count: students.length },
            { label: 'Pending Approvals', value: 'pending', count: pendingCount, alert: pendingCount > 0 },
            { label: 'Approved Students', value: 'approved', count: approvedCount },
            { label: 'Rejected', value: 'rejected' }
          ].map(tab => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                statusFilter === tab.value
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  statusFilter === tab.value 
                    ? 'bg-white/20 text-white' 
                    : tab.alert 
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-extrabold animate-pulse' 
                      : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </PageHeader>

      {/* Main Table Card */}
      <div className="card">
        <DataTable 
          columns={columns} 
          data={students} 
          loading={loading}
          searchPlaceholder="Search student by name, reg no, school, phone..."
          emptyMessage="No students found under this filter."
        />
      </div>

      {/* Styled Student Profile Modal */}
      <Modal 
        isOpen={!!selectedStudent} 
        onClose={() => setSelectedStudent(null)} 
        title="Student Profile & Enrollment"
        subtitle={selectedStudent ? `${selectedStudent.full_name} (${selectedStudent.reg_no})` : ''}
        icon={User}
        size="lg"
      >
        {selectedStudent && (
          <div className="space-y-5">
            {/* Top Student Overview Strip */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-violet-50/40 to-indigo-50/80 dark:from-slate-800/90 dark:via-slate-850 dark:to-slate-800/90 border border-indigo-100/80 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
                  {selectedStudent.full_name?.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white">{selectedStudent.full_name}</h4>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-mono font-semibold">
                    REG ID: {selectedStudent.reg_no}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge status={selectedStudent.status} />
                {selectedStudent.status === 'pending' && (
                  <button 
                    onClick={() => handleApprove(selectedStudent.id)}
                    className="btn-primary text-xs py-1 px-3"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve Now
                  </button>
                )}
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Contact Information
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-1">
                  <Phone className="w-3.5 h-3.5 text-indigo-500" /> {selectedStudent.phone || 'No phone'}
                </p>
                <p className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-indigo-500" /> {selectedStudent.email || 'No email'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  School & Academic Stream
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-1">
                  <School className="w-3.5 h-3.5 text-indigo-500" /> {selectedStudent.school || 'Not specified'}
                </p>
                <p className="text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Grade: {selectedStudent.grade || 'N/A'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Parent / Guardian Details
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {selectedStudent.parent_name || 'Guardian not listed'}
                </p>
                <p className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-slate-400" /> {selectedStudent.parent_phone || 'No parent contact'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Personal Details
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" /> DOB: {selectedStudent.dob || 'Not provided'}
                </p>
                <p className="text-slate-600 dark:text-slate-400">
                  Gender: {selectedStudent.gender || 'Not specified'}
                </p>
              </div>
            </div>

            {selectedStudent.address && (
              <div className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Residential Address
                </span>
                <p className="text-slate-700 dark:text-slate-300">{selectedStudent.address}</p>
              </div>
            )}

            {/* Auto-Generated Student QR Card */}
            <StudentQRCard
              regNo={selectedStudent.reg_no}
              qrCode={selectedStudent.qr_code}
              fullName={selectedStudent.full_name}
              grade={selectedStudent.grade}
              school={selectedStudent.school}
              status={selectedStudent.status}
              compact
            />

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              {selectedStudent.status === 'pending' && (
                <>
                  <button 
                    onClick={() => handleReject(selectedStudent.id)} 
                    className="btn-secondary text-xs text-rose-600 hover:text-rose-700"
                  >
                    Reject Application
                  </button>
                  <button 
                    onClick={() => handleApprove(selectedStudent.id)} 
                    className="btn-primary text-xs"
                  >
                    <Check className="w-4 h-4" /> Approve & Issue Card
                  </button>
                </>
              )}
              <button 
                onClick={() => setSelectedStudent(null)} 
                className="btn-secondary text-xs"
              >
                Close Profile
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId} 
        onClose={() => setDeleteId(null)} 
        onConfirm={handleDelete}
        title="Delete Student Record"
        message="Are you sure you want to permanently delete this student record? This will revoke access and remove all related registrations."
      />
    </div>
  );
}
