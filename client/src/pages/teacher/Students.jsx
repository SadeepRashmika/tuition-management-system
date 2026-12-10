import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { DataTable, Badge } from '../../components/UI';
import toast from 'react-hot-toast';
import { Check, X, BellRing, Users, Filter } from 'lucide-react';

export default function TeacherStudents() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/classes/my').then(res => {
      setClasses(res.data.data || []);
    });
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
          <span className="text-[11px] font-semibold text-slate-400">Approved</span>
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

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Enrollments & Approvals</h2>
          <p className="text-xs text-slate-400">Review student requests and grant class access</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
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
            <option value="pending">⏳ Pending Approval</option>
            <option value="approved">✅ Approved</option>
            <option value="rejected">❌ Rejected</option>
          </select>
        </div>
      </div>

      <div className="card">
        <DataTable columns={columns} data={enrollments} loading={loading} />
      </div>
    </div>
  );
}
