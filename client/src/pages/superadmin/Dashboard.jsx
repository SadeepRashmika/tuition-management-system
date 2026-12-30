import { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { StatCard, LoadingSpinner, Badge } from '../../components/UI';
import { Users, GraduationCap, BookOpen, UserCheck, DollarSign, CalendarCheck, ArrowRight, Sparkles, TrendingUp, BarChart3, RefreshCw, QrCode } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';

export default function SADashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback((silent = false) => {
    if (silent) setRefreshing(true);
    api.get('/reports/dashboard/stats')
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    fetchStats(false);
    const onFocus = () => fetchStats(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [fetchStats]);

  if (loading) return <LoadingSpinner />;

  const revenueData = stats?.revenueTrend || [];
  const isOwner = user?.role === 'owner';
  const basePath = isOwner ? '/owner' : '/superadmin';

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl shadow-indigo-500/20">
        <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {isOwner ? 'Institute Owner Console' : 'Super Admin Control Center'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user?.full_name || 'Administrator'}!
            </h2>
            <p className="text-indigo-100 text-xs sm:text-sm mt-1 max-w-xl">
              Monitor real-time student enrollments, revenue growth, teacher activity, and institute operations from one unified command center.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs transition inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
            {isOwner && (
              <Link to="/owner/advertisements" className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Manage Ads
              </Link>
            )}
            <Link to={`${basePath}/reports`} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs transition inline-flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> View Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={Users} color="blue" subtitle="Registered learners" />
        <StatCard title="Total Teachers" value={stats?.totalTeachers || 0} icon={GraduationCap} color="purple" subtitle="Verified subject lecturers" />
        <StatCard title="Active Classes" value={stats?.totalClasses || 0} icon={BookOpen} color="green" subtitle="Theory & revision batches" />
        <StatCard title="Card Markers" value={stats?.totalCardMarkers || 0} icon={UserCheck} color="orange" subtitle="Attendance staff" />
      </div>

      {/* Financial & Attendance Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard title="Monthly Revenue" value={`Rs. ${Number(stats?.monthlyIncome || 0).toLocaleString()}`} icon={DollarSign} color="green" subtitle="Collected tuition fees this month" />
        <StatCard title="Today's Attendance" value={stats?.todayAttendance || 0} icon={CalendarCheck} color="blue" change={stats?.todayAttendance > 0 ? 'Live' : undefined} subtitle="Students checked in today" />
      </div>

      {/* Live Today's Checked-In Students */}
      {stats?.todayAttendanceList?.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
                <CalendarCheck className="w-4 h-4 text-emerald-600" /> Today&apos;s Checked-In Students ({stats.todayAttendance})
              </h3>
              <p className="text-xs text-slate-500">Latest attendance marked by Card Markers &amp; Teachers today</p>
            </div>
            <Link to={`${basePath}/reports`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              Full Summary <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {stats.todayAttendanceList.map((a, idx) => (
              <div key={a.id || idx} className="p-3 rounded-xl border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/30 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{a.full_name}</p>
                  <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 truncate">{a.reg_no || a.student_id}</p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {a.class_name}
                    {(a.marked_at || a.timestamp) ? ` • ${new Date(a.marked_at || a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white shrink-0 inline-flex items-center gap-1">
                  {a.marked_via === 'qr' && <QrCode className="w-2.5 h-2.5" />}
                  Present
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Analytics Chart + Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="card lg:col-span-3">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" /> Revenue & Growth Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">6-month institute fee collection from Firestore</p>
            </div>
            <span className="badge-blue text-[11px]">Live Firestore</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', fontSize: '12px' }}
                  formatter={(value) => [`Rs. ${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#incomeGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Registrations */}
        <div className="card lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Pending Registrations</h3>
                <p className="text-xs text-slate-500">Awaiting verification</p>
              </div>
              <Link to={`${basePath}/students`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {stats?.recentPending?.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-xs">
                All student registrations are up to date!
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats?.recentPending?.map(s => (
                  <div key={s.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {s.full_name?.charAt(0) || 'S'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{s.full_name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{s.reg_no} • {s.grade || 'N/A'}</p>
                      </div>
                    </div>
                    <Badge status={s.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link to={`${basePath}/students`} className="btn-secondary w-full text-xs mt-4">
            Open Student Directory <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="card">
        <h3 className="font-bold text-slate-900 dark:text-white mb-4">Quick Management Shortcuts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { to: `${basePath}/students`, icon: Users, title: 'Manage Students', desc: 'Approvals & profiles', grad: 'from-indigo-500 to-blue-600' },
            { to: `${basePath}/teachers`, icon: GraduationCap, title: 'Manage Teachers', desc: 'Accounts & subjects', grad: 'from-violet-500 to-purple-600' },
            { to: `${basePath}/classes`, icon: BookOpen, title: 'Tuition Classes', desc: 'Schedules & fees', grad: 'from-emerald-500 to-teal-600' },
            { to: `${basePath}/payments`, icon: DollarSign, title: 'Fee Payments', desc: 'Receipts & income', grad: 'from-amber-500 to-orange-600' }
          ].map((item, idx) => (
            <Link
              key={idx}
              to={item.to}
              className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3.5"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.grad} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform shrink-0`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                <p className="text-xs text-slate-400 truncate">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}