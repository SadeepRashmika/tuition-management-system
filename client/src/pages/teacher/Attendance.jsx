import { useState, useEffect } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { 
  Check, 
  X, 
  Clock, 
  Save, 
  CheckCircle2, 
  Users, 
  Calendar, 
  Sparkles, 
  Search,
  CheckCheck
} from 'lucide-react';
import { PageHeader, LoadingSpinner } from '../../components/UI';

export default function TeacherAttendance() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/classes/my').then(res => {
      const cls = res.data.data || [];
      setClasses(cls);
      if (cls.length > 0) setSelectedClass(cls[0].id);
    });
  }, []);

  const loadData = async () => {
    if (!selectedClass) return;
    setLoading(true);
    try {
      const [enrolledRes, attRes] = await Promise.all([
        api.get(`/enrollments/class/${selectedClass}`),
        api.get(`/attendance/class/${selectedClass}/date/${date}`)
      ]);
      const approved = (enrolledRes.data.data || []).filter(e => e.status === 'approved');
      setStudents(approved);

      const map = {};
      (attRes.data.data || []).forEach(a => {
        map[a.student_id] = a.status;
      });
      // default rest to present
      approved.forEach(s => {
        if (!map[s.student_id]) map[s.student_id] = 'present';
      });
      setAttendance(map);
    } catch (err) {
      toast.error('Failed to load class attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedClass, date]);

  const setStatus = (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach(s => {
      updated[s.student_id] = status;
    });
    setAttendance(updated);
    toast.success(`Marked all students as ${status.toUpperCase()}!`);
  };

  const handleSave = async () => {
    const records = Object.keys(attendance).map(studentId => ({
      studentId,
      status: attendance[studentId]
    }));
    try {
      await api.post('/attendance/bulk', {
        classId: selectedClass,
        date,
        records
      });
      toast.success('Attendance records saved successfully! 💾');
    } catch (err) {
      toast.error('Failed to save attendance');
    }
  };

  const filteredStudents = search.trim()
    ? students.filter(s => 
        (s.full_name || '').toLowerCase().includes(search.toLowerCase()) || 
        (s.reg_no || '').toLowerCase().includes(search.toLowerCase())
      )
    : students;

  const presentCount = Object.values(attendance).filter(st => st === 'present').length;
  const lateCount = Object.values(attendance).filter(st => st === 'late').length;
  const absentCount = Object.values(attendance).filter(st => st === 'absent').length;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <PageHeader
        title="Session Attendance Registry"
        subtitle="Record in-person or online attendance, manage roll-call statuses, and audit participation."
        icon={CheckCircle2}
        badge="Session Roster"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <select 
              value={selectedClass} 
              onChange={(e) => setSelectedClass(e.target.value)} 
              className="input text-xs py-2 w-auto min-w-[160px] rounded-xl font-bold"
            >
              {classes.map(c => <option key={c.id} value={c.id}>{c.class_name}</option>)}
            </select>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              className="input text-xs py-2 w-auto rounded-xl font-medium" 
            />
            <button 
              onClick={handleSave} 
              className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3.5"
            >
              <Save className="w-4 h-4" /> Save Attendance
            </button>
          </div>
        }
      >
        {/* Quick summary badges & Mark All Shortcuts */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
              Present: {presentCount}
            </span>
            <span className="px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold">
              Late: {lateCount}
            </span>
            <span className="px-3 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold">
              Absent: {absentCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              type="button" 
              onClick={() => handleMarkAll('present')}
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark All Present
            </button>
          </div>
        </div>
      </PageHeader>

      {/* Main Student Roster Card */}
      <div className="card space-y-4">
        {/* Filter bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search student or Reg ID..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="input pl-9 text-xs py-2 rounded-xl"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {filteredStudents.length} Students on Roll
          </span>
        </div>

        {loading ? (
          <LoadingSpinner text="Retrieving class roster & session attendance..." />
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-400" />
            <p className="text-xs font-semibold">No approved students enrolled in this class batch.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredStudents.map((s, index) => {
              const current = attendance[s.student_id] || 'present';
              return (
                <div 
                  key={s.id || s.student_id || index} 
                  className="py-3 px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 dark:hover:bg-slate-850/40 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                      {s.full_name?.charAt(0) || 'S'}
                    </div>
                    <div>
                      <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-200/60 dark:border-indigo-900/40">
                        {s.reg_no}
                      </span>
                      <p className="font-bold text-xs text-slate-900 dark:text-white mt-1">{s.full_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setStatus(s.student_id, 'present')}
                      className={`px-3 py-1.5 text-xs rounded-xl font-bold transition flex items-center gap-1 ${
                        current === 'present' 
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-600/30 ring-2 ring-emerald-400/40' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" /> Present
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(s.student_id, 'late')}
                      className={`px-3 py-1.5 text-xs rounded-xl font-bold transition flex items-center gap-1 ${
                        current === 'late' 
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/30 ring-2 ring-amber-400/40' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> Late
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(s.student_id, 'absent')}
                      className={`px-3 py-1.5 text-xs rounded-xl font-bold transition flex items-center gap-1 ${
                        current === 'absent' 
                          ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm shadow-rose-600/30 ring-2 ring-rose-400/40' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" /> Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
