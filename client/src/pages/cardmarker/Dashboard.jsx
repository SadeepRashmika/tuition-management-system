import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { StatCard, LoadingSpinner } from '../../components/UI';
import { CalendarCheck, BookOpen, ArrowRight, Sparkles, Calendar, Clock, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CMDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [todayCount, setTodayCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/classes'),
      api.get('/reports/dashboard/stats')
    ])
      .then(([resC, resS]) => {
        setClasses(resC.data.data || []);
        setTodayCount(resS.data?.data?.todayAttendance || 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Card Marker Console Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 sm:p-8 shadow-xl shadow-emerald-500/20">
        <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Attendance & Card Marking Console
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome, {user?.full_name || 'Card Marker'}!
            </h2>
            <p className="text-emerald-50 text-xs sm:text-sm mt-1">
              Quickly mark daily student attendance and view class check-in reports.
            </p>
          </div>
          <Link to="/cardmarker/attendance?mode=qr" className="px-5 py-2.5 rounded-xl bg-white text-emerald-700 font-bold text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5 self-start md:self-auto">
            <QrCode className="w-4 h-4" /> Scan QR & Mark Cards
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard title="Total Classes" value={classes.length} icon={BookOpen} color="blue" subtitle="Available for attendance" />
        <StatCard title="Today's Attendance" value={todayCount} icon={CalendarCheck} color="green" change="Live" subtitle="Students marked Present today" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Active Classes for Attendance</h3>
            <p className="text-xs text-slate-500">Select a class to start marking attendance</p>
          </div>
          <Link to="/cardmarker/attendance?mode=qr" className="btn-primary text-xs">QR Scanner <ArrowRight className="w-3.5 h-3.5" /></Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {classes.map(c => (
            <div key={c.id} className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-emerald-300 dark:hover:border-emerald-700 transition flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{c.class_no}</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white truncate mt-0.5">{c.class_name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                  <span>{c.teacher_name}</span> • <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {c.schedule_days}</span>
                </p>
              </div>
              <Link to={`/cardmarker/attendance?classId=${c.id}&mode=qr`} className="btn-secondary text-xs shrink-0 inline-flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Scan QR
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}