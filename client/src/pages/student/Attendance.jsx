import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LoadingSpinner, Badge } from '../../components/UI';
import { CalendarCheck, QrCode, CheckCircle2, Calendar } from 'lucide-react';

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/my/profile').then(res => {
      const p = res.data.data;
      if (p?.id) {
        api.get(`/attendance/student/${p.id}`).then(resA => {
          setAttendance(resA.data.data || []);
          setSummary(resA.data.summary || []);
        }).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading your attendance log..." />;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/25 shrink-0">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              My Attendance Record
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              All your verified QR check-ins and class participation logs
            </p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 self-start sm:self-auto">
          Total Check-ins: <span className="text-base font-black ml-1">{attendance.length}</span>
        </div>
      </div>

      {/* Class-wise Summary Cards */}
      {summary.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {summary.map((s, i) => (
            <div
              key={i}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-lg">
                  {s.class_no || 'CLASS'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              </div>
              <h4 className="font-black text-slate-900 dark:text-white text-base">{s.class_name}</h4>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">Sessions Attended</span>
                <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">{s.present}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clean Timeline Check-In History */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <h3 className="text-base font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600" /> Check-In History
        </h3>

        {attendance.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <QrCode className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-500" />
            <p className="text-xs font-semibold">No attendance check-ins recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {attendance.map((a, i) => (
              <div
                key={a.id || i}
                className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {a.class_name || 'Tuition Class'}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="font-mono font-semibold">{a.date?.split('T')[0]}</span>
                      {a.marked_via === 'qr' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-bold text-[10px]">
                          <QrCode className="w-3 h-3" /> QR Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="self-end sm:self-auto">
                  <Badge status={a.status || 'present'} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
