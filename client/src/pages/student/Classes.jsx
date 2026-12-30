import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Badge, PageHeader, LoadingSpinner } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { 
  BookOpen, 
  Check, 
  Send, 
  Calendar, 
  MapPin, 
  Clock, 
  Sparkles, 
  GraduationCap, 
  Layers 
} from 'lucide-react';

export default function StudentClasses() {
  const { user } = useAuth();
  const [tab, setTab] = useState('browse');
  const [allClasses, setAllClasses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAll, resMy] = await Promise.all([
        api.get('/classes'),
        api.get('/enrollments/my')
      ]);
      setAllClasses(resAll.data.data || []);
      setMyEnrollments(resMy.data.data || []);
    } catch (err) {
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRequestEnroll = async (c) => {
    try {
      const res = await api.post('/enrollments', {
        classId: c.id,
        class_id: c.id,
        class_name: c.class_name,
        class_no: c.class_no,
        teacher_name: c.teacher_name,
        teacher_id: c.teacher_id,
        student_name: user?.full_name || 'Kasun Fernando',
        reg_no: user?.username || 'STU20241001',
        grade: 'Grade 12',
        phone: user?.phone || '0761234567'
      });
      toast.success(res.data.message || 'Enrollment request sent to teacher for approval!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment request failed');
    }
  };

  const enrolledClassIds = myEnrollments.map(e => e.class_id);

  if (loading) return <LoadingSpinner text="Fetching academic classes catalog..." />;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Tuition Class Catalog"
        subtitle="Explore upcoming syllabus batches, review timetables, and enroll with institute teachers."
        icon={BookOpen}
        badge="Institute Syllabus"
      >
        <div className="flex gap-2">
          <button
            onClick={() => setTab('browse')}
            className={`px-4 py-2 font-bold text-xs rounded-xl transition flex items-center gap-1.5 ${
              tab === 'browse' 
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30' 
                : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Browse All Batches ({allClasses.length})</span>
          </button>
          <button
            onClick={() => setTab('my')}
            className={`px-4 py-2 font-bold text-xs rounded-xl transition flex items-center gap-1.5 ${
              tab === 'my' 
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30' 
                : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>My Enrolled Batches ({myEnrollments.length})</span>
          </button>
        </div>
      </PageHeader>

      {tab === 'browse' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {allClasses.map(c => {
            const isEnrolled = enrolledClassIds.includes(c.id);
            return (
              <div 
                key={c.id} 
                className="card card-hover flex flex-col justify-between relative overflow-hidden group border border-slate-200/90 dark:border-slate-800"
              >
                {/* Accent top gradient strip */}
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 absolute top-0 left-0" />
                
                <div className="pt-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg border border-indigo-200/70 dark:border-indigo-900/60">
                      {c.class_no}
                    </span>
                    <span className="text-xs bg-slate-100/90 dark:bg-slate-800/90 text-slate-900 dark:text-white px-2.5 py-1 rounded-xl font-black border border-slate-200 dark:border-slate-700 shadow-sm">
                      Rs. {Number(c.fee).toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">{c.fee_type === 'per_class' ? 'per Day' : '/mo'}</span>
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 dark:text-white mt-3 text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {c.class_name}
                  </h4>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center">
                      {c.teacher_name?.charAt(0) || 'T'}
                    </div>
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">{c.teacher_name}</span>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed line-clamp-2">
                    {c.description || 'Comprehensive theory, revision problem sets, and monthly examinations.'}
                  </p>

                  <div className="mt-4 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-850/80 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-500 space-y-1.5">
                    <p className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{c.schedule_days} • {c.schedule_time}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{c.venue || 'Main Institute Hall / Online Live'}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {isEnrolled ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600" /> Enrolled & Verified
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleRequestEnroll(c)} 
                      className="btn-primary w-full text-xs py-2.5"
                    >
                      <Send className="w-3.5 h-3.5" /> Request Admission
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'my' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {myEnrollments.length === 0 ? (
            <div className="col-span-full py-16 text-center card">
              <BookOpen className="w-12 h-12 mx-auto text-indigo-400 opacity-40 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">No active class enrollments</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Switch to "Browse All Batches" tab to request enrollment in tuition subjects.
              </p>
            </div>
          ) : (
            myEnrollments.map(e => {
              const matchedCls = allClasses.find(c => String(c.id) === String(e.class_id));
              const resolvedFee = matchedCls?.fee ?? e.fee ?? 0;
              const resolvedFeeType = matchedCls?.fee_type || e.fee_type || 'monthly';
              return (
              <div key={e.id} className="card relative overflow-hidden border border-slate-200 dark:border-slate-800 space-y-3.5">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500 absolute top-0 left-0" />
                <div className="flex justify-between items-start pt-1">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg border border-indigo-200/60 dark:border-indigo-900/50">
                    {e.class_no}
                  </span>
                  <Badge status={e.status} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">{e.class_name}</h4>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">Lecturer: {e.teacher_name}</p>
                </div>
                <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{e.schedule_days} {e.schedule_time}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <span>Fee Tier: <b>Rs. {Number(resolvedFee).toLocaleString()} {resolvedFeeType === 'per_class' ? 'per Day' : '/ month'}</b></span>
                  </p>
                  {e.status === 'pending' && (
                    <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                      ⏳ Pending Teacher Verification
                    </div>
                  )}
                </div>
              </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
