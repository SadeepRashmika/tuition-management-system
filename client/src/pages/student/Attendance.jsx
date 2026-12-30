import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LoadingSpinner, Badge, PageHeader } from '../../components/UI';
import { CalendarCheck, Calendar, Clock, QrCode, BookOpen } from 'lucide-react';

function formatCheckInTime(raw) {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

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

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attendance Record"
        subtitle="Track your class check-in dates, timestamps, and verified sessions."
        icon={CalendarCheck}
        badge={`${attendance.length} Check-ins`}
      />

      {summary.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {summary.map((s, i) => (
            <div key={i} className="card space-y-2">
              <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold">{s.class_no}</span>
              <h4 className="font-bold text-slate-900 dark:text-white">{s.class_name}</h4>
              <div className="flex justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Sessions Present: <b className="text-emerald-600 dark:text-emerald-400">{s.present}</b></span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">QR Verified</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Attendance History</h3>
          <span className="text-xs text-slate-400 font-semibold">{attendance.length} Total Records</span>
        </div>

        {attendance.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            No attendance records found yet. Scan your QR card when entering class.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50/80 dark:bg-slate-800/70 border-b border-slate-200/90 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Class</th>
                  <th className="px-5 py-3.5 text-center">Method</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {attendance.map((a, i) => {
                  const timeStr = formatCheckInTime(a.marked_at || a.timestamp);
                  return (
                    <tr key={a.id || i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-800 dark:text-slate-200">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            {a.date?.split('T')[0]}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {timeStr || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          {a.class_name || 'Tuition Class'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {a.marked_via === 'qr' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            <QrCode className="w-3 h-3" /> QR Scan
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
                            {a.marked_via || 'Manual'}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <Badge status={a.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
