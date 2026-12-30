import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { DataTable, Badge, Modal } from '../../components/UI';
import QRScannerPanel from '../../components/QRScannerPanel';
import { parseStudentQrPayload } from '../../utils/qrHelper';
import toast from 'react-hot-toast';
import { Check, X, BellRing, UserPlus, QrCode, Search } from 'lucide-react';

export default function TeacherStudents() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';

  const [classes, setClasses] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Direct Add Student Modal (Teacher-only)
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [addForm, setAddForm] = useState({ classId: '', studentId: '' });
  const [submittingAdd, setSubmittingAdd] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/classes/my'), api.get('/students')])
      .then(([resC, resS]) => {
        const clsList = resC.data.data || [];
        setClasses(clsList);
        setAllStudents(resS.data.data || []);
        if (clsList.length > 0) {
          setAddForm(prev => ({ ...prev, classId: String(clsList[0].id) }));
        }
      })
      .catch(() => {});
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      let res;
      if (selectedClass === 'all') {
        res = await api.get('/enrollments/my');
      } else {
        res = await api.get(`/enrollments/class/${selectedClass}`);
      }
      let data = res.data.data || [];
      if (statusFilter !== 'all') {
        data = data.filter(e => e.status === statusFilter);
      }
      setEnrollments(data);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, [selectedClass, statusFilter]);

  const handleApprove = async (id, studentName) => {
    try {
      const res = await api.put(`/enrollments/${id}/approve`);
      toast.success(res.data.message || `${studentName} approved for this class!`);
      fetchEnrollments();
    } catch (err) {
      toast.error('Approval failed');
    }
  };

  const handleReject = async (id, studentName) => {
    try {
      await api.put(`/enrollments/${id}/reject`);
      toast.success(`Enrollment for ${studentName} rejected`);
      fetchEnrollments();
    } catch (err) {
      toast.error('Rejection failed');
    }
  };

  const handleOpenAddModal = async () => {
    const defaultClassId =
      selectedClass !== 'all'
        ? String(selectedClass)
        : (classes[0]?.id ? String(classes[0].id) : '');
    setAddForm({ classId: defaultClassId, studentId: '' });
    setStudentSearch('');
    setShowQrScanner(false);
    setShowAddModal(true);
    try {
      const res = await api.get('/students');
      setAllStudents(res.data.data || []);
    } catch {}
  };

  const handleQrStudentSelect = (qrText) => {
    const { regNo } = parseStudentQrPayload(qrText);
    const matched = allStudents.find(
      s => String(s.reg_no || '').toUpperCase() === regNo ||
           String(s.qr_code || '').toUpperCase() === qrText.trim().toUpperCase()
    );
    if (!matched) {
      toast.error(`No student found for QR "${regNo || qrText}"`);
      return;
    }
    setAddForm(prev => ({ ...prev, studentId: String(matched.id) }));
    setShowQrScanner(false);
    toast.success(`Selected ${matched.full_name} (${matched.reg_no})`);
  };

  const handleDirectAdd = async (e) => {
    e.preventDefault();
    if (!addForm.classId || !addForm.studentId) {
      toast.error('Please select both a class and a student');
      return;
    }
    setSubmittingAdd(true);
    try {
      const res = await api.post('/enrollments/direct', addForm);
      if (res.data.success) {
        toast.success(res.data.message || 'Student added to class!');
        setShowAddModal(false);
        fetchEnrollments();
      } else {
        toast.error(res.data.message || 'Student is already in this class');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to add student');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const filteredCandidateStudents = studentSearch.trim()
    ? allStudents.filter(
        s =>
          (s.full_name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
          (s.reg_no || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
          (s.phone || '').includes(studentSearch.trim())
      )
    : allStudents;

  const pendingCount = enrollments.filter(e => e.status === 'pending').length;

  const columns = [
    { key: 'reg_no', label: 'Reg No' },
    { key: 'full_name', label: 'Student Name' },
    { key: 'class_name', label: 'Class' },
    { key: 'grade', label: 'Grade' },
    { key: 'phone', label: 'Contact Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge status={r.status} />
    },
    {
      key: 'actions',
      label: 'Review Action',
      render: (r) => (
        r.status === 'pending' ? (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleApprove(r.id, r.full_name)}
              className="btn-success py-1 px-2.5 text-xs flex items-center gap-1"
              title="Approve access to class"
            >
              <Check className="w-3.5 h-3.5" /> Approve
            </button>
            <button
              onClick={() => handleReject(r.id, r.full_name)}
              className="btn-danger py-1 px-2.5 text-xs flex items-center gap-1"
              title="Reject request"
            >
              <X className="w-3.5 h-3.5" /> Reject
            </button>
          </div>
        ) : (
          <span className="text-[11px] font-semibold text-slate-400">
            {r.added_by_teacher ? 'Added by Teacher' : 'Approved'}
          </span>
        )
      )
    }
  ];

  return (
    <div className="space-y-4">
      {/* Alert if pending requests exist */}
      {pendingCount > 0 && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2 font-bold">
            <BellRing className="w-4 h-4 text-amber-600 animate-bounce" />
            <span>You have {pendingCount} student(s) waiting for enrollment approval!</span>
          </div>
          <button
            onClick={() => setStatusFilter('pending')}
            className="font-bold underline text-amber-900 dark:text-amber-200"
          >
            Show Pending Only
          </button>
        </div>
      )}

      {/* Filter & Action Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Enrollments &amp; Approvals</h2>
          <p className="text-xs text-slate-400">
            Review student requests or directly add students to your classes without waiting for a request
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="input text-xs py-2 w-full sm:w-52"
          >
            <option value="all">All Classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input text-xs py-2 w-full sm:w-40 font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          {isTeacher && (
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="btn-primary text-xs py-2 px-3.5 shrink-0"
            >
              <UserPlus className="w-4 h-4" /> Add Student to Class
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={enrollments} loading={loading} />
      </div>

      {/* Teacher-only Direct Student Enrollment Modal */}
      {isTeacher && (
        <Modal
          isOpen={showAddModal}
          onClose={() => { setShowAddModal(false); setShowQrScanner(false); }}
          title="Add Student Directly to Class"
          subtitle="Enroll any registered student into your class immediately without a request"
          icon={UserPlus}
          size="lg"
        >
          <form onSubmit={handleDirectAdd} className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 font-medium">
                Select a student from the list or scan their QR card
              </span>
              <button
                type="button"
                onClick={() => setShowQrScanner(v => !v)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                <QrCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                {showQrScanner ? 'Hide QR Scanner' : 'Scan Student QR'}
              </button>
            </div>

            {showQrScanner && (
              <QRScannerPanel onScan={handleQrStudentSelect} />
            )}

            <div>
              <label className="label">Target Tuition Class *</label>
              <select
                required
                value={addForm.classId}
                onChange={(e) => setAddForm({ ...addForm, classId: e.target.value })}
                className="input text-xs"
              >
                <option value="">Select Class</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.class_no} — {c.class_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="label">Select Student *</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Filter by student name, STU reg no, or phone..."
                  className="input pl-9 text-xs py-2"
                />
              </div>
              <select
                required
                value={addForm.studentId}
                onChange={(e) => setAddForm({ ...addForm, studentId: e.target.value })}
                className="input text-xs"
              >
                <option value="">Choose a Student ({filteredCandidateStudents.length} available)</option>
                {filteredCandidateStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.reg_no} — {s.full_name} ({s.grade || 'General'}){s.status !== 'approved' ? ` [${s.status}]` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => { setShowAddModal(false); setShowQrScanner(false); }}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingAdd}
                className="btn-primary text-xs"
              >
                <UserPlus className="w-4 h-4" />
                {submittingAdd ? 'Adding...' : 'Add Student to Class'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
