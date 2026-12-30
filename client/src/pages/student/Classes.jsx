import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Badge, LoadingSpinner } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BookOpen,
  Check,
  Send,
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
  Layers,
  Search,
  Hourglass
} from 'lucide-react';

export default function StudentClasses() {
  const { user } = useAuth();
  const [tab, setTab] = useState('browse');
  const [search, setSearch] = useState('');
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
        student_name: user?.full_name || 'Student',
        reg_no: user?.username || ''
      });
      toast.success(res.data.message || 'Enrollment request sent to teacher!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment request failed');
    }
  };

  const enrollmentByClassId = {};
  myEnrollments.forEach(e => {
    enrollmentByClassId[String(e.class_id)] = e;
  });

  const filteredBrowse = search.trim()
    ? allClasses.filter(c =>
      (c.class_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.subject || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.teacher_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.class_no || '').toLowerCase().includes(search.toLowerCase())
    )
    : allClasses;

  if (loading) return <LoadingSpinner text="Loading tuition classes..." />;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/25 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Tuition Classes
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Browse batches, check schedules &amp; fees, and manage your enrolled subjects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl self-start md:self-auto">
            <button
              type="button"
              onClick={() => setTab('browse')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${tab === 'browse'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
                }`}
            >
              <Layers className="w-3.5 h-3.5" />
              All Batches ({allClasses.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('my')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${tab === 'my'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
                }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              My Classes ({myEnrollments.length})
            </button>
          </div>
        </div>

        {tab === 'browse' && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject, class name, or teacher..."
              className="input pl-10 text-xs py-2.5 rounded-2xl"
            />
          </div>
        )}
      </div>

      {tab === 'browse' && (
        filteredBrowse.length === 0 ? (
          <div className="py-14 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <BookOpen className="w-12 h-12 mx-auto text-indigo-400 opacity-40 mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-white">No classes match your search</h3>
            <p className="text-xs text-slate-400 mt-1">Try a different subject, teacher name, or batch code.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBrowse.map((c, idx) => {
              const accents = [
                'from-indigo-500 via-violet-500 to-purple-500',
                'from-emerald-500 via-teal-500 to-cyan-500',
                'from-amber-500 via-orange-500 to-rose-500',
                'from-blue-500 via-sky-500 to-cyan-500',
              ];
              const enrollment = enrollmentByClassId[String(c.id)];
              const status = enrollment?.status;
              return (
                <div
                  key={c.id}
                  className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className={`h-1.5 w-full bg-gradient-to-r ${accents[idx % accents.length]}`} />
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg">
                          {c.class_no}
                        </span>
                        <span className="text-xs font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-xl">
                          Rs. {Number(c.fee || 0).toLocaleString()}
                          <span className="text-[10px] text-slate-400 font-normal">
                            {c.fee_type === 'per_class' ? ' per Day' : '/mo'}
                          </span>
                        </span>
                      </div>

                        <h3 className="font-black text-slate-900 dark:text-white mt-3 text-base group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {c.class_name}
                        </h3>

                        <div className="flex items-center gap-2 mt-2">
                          <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold flex items-center justify-center">
                            {c.teacher_name?.charAt(0) || 'T'}
                          </div>
                          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {c.teacher_name || 'Institute Lecturer'}
                          </span>
                        </div>

                        {c.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 line-clamp-2 leading-relaxed">
                            {c.description}
                          </p>
                        )}

                        <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 text-xs space-y-1.5">
                          <p className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{c.schedule_days || 'Schedule TBA'} • {c.schedule_time || ''}</span>
                          </p>
                          <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{c.venue || 'Main Hall'}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      {status === 'approved' ? (
                        <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center gap-1.5">
                          <Check className="w-4 h-4" /> Enrolled &amp; Active
                        </div>
                      ) : status === 'pending' ? (
                        <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-300 font-bold flex items-center justify-center gap-1.5">
                          <Hourglass className="w-3.5 h-3.5" /> Request Sent (Pending)
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRequestEnroll(c)}
                          className="btn-primary w-full text-xs py-2.5 rounded-2xl"
                        >
                          <Send className="w-3.5 h-3.5" /> Request to Join Class
                        </button>
                      )}
                    </div>
                  </div>
                  );
            })}
                </div>
                )
      )}

      {tab === 'my' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {myEnrollments.length === 0 ? (
            <div className="col-span-full py-14 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <BookOpen className="w-12 h-12 mx-auto text-indigo-400 opacity-40 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">No class enrollments yet</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Switch to &quot;All Batches&quot; to request enrollment, or ask your teacher to add you directly.
              </p>
              <button
                type="button"
                onClick={() => setTab('browse')}
                className="btn-primary mt-4 text-xs"
              >
                Explore Available Classes
              </button>
            </div>
          ) : (
            myEnrollments.map(e => {
              const matchedCls = allClasses.find(c => String(c.id) === String(e.class_id));
              const resolvedFee = matchedCls?.fee ?? e.fee ?? 0;
              const resolvedFeeType = matchedCls?.fee_type || e.fee_type || 'monthly';
              return (
              <div key={e.id} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className={`h-1.5 w-full bg-gradient-to-r ${e.status === 'approved' ? 'from-emerald-500 to-teal-500' : 'from-amber-400 to-orange-500'}`} />
                <div className="p-5 space-y-3.5">
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg">
                      {e.class_no}
                    </span>
                    <Badge status={e.status} />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 dark:text-white text-base">{e.class_name}</h4>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                      Lecturer: {e.teacher_name}
                    </p>
                  </div>
                  <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                    <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{e.schedule_days} {e.schedule_time}</span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      Fee Tier: <b>Rs. {Number(resolvedFee).toLocaleString()} {resolvedFeeType === 'per_class' ? 'per Day' : '/ month'}</b>
                    </p>
                    {e.status === 'pending' && (
                      <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                        Waiting for teacher approval
                      </div>
                    ) : (
                      myEnrollments.map(e => {
                        const matchedCls = allClasses.find(c => String(c.id) === String(e.class_id));
                        const resolvedFee = matchedCls?.fee ?? e.fee ?? 0;
                        const resolvedFeeType = matchedCls?.fee_type || e.fee_type || 'monthly';
                        return (
                          <div key={e.id} className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
                            <div className={`h-1.5 w-full bg-gradient-to-r ${e.status === 'approved' ? 'from-emerald-500 to-teal-500' : 'from-amber-400 to-orange-500'}`} />
                            <div className="p-5 space-y-3.5">
                              <div className="flex justify-between items-start">
                                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg">
                                  {e.class_no}
                                </span>
                                <Badge status={e.status} />
                              </div>
                              <div>
                                <h4 className="font-black text-slate-900 dark:text-white text-base">{e.class_name}</h4>
                                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                                  Lecturer: {e.teacher_name}
                                </p>
                              </div>
                              <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                                <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                                  <span>{e.schedule_days} {e.schedule_time}</span>
                                </p>
                                <p className="text-slate-600 dark:text-slate-400">
                                  Monthly Fee: <b>Rs. {Number(e.fee || 0).toLocaleString()}</b>
                                </p>
                                {e.status === 'pending' && (
                                  <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                                    Waiting for teacher approval
                                  </div>
                                )}
                              </div>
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
                </div>
              </div>
            );
          }
