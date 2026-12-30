import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { StatCard, LoadingSpinner, Badge } from '../../components/UI';
import { Users, GraduationCap, BookOpen, UserCheck, DollarSign, CalendarCheck, ArrowRight, Sparkles, TrendingUp, BarChart3 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Link } from 'react-router-dom';

export default function SADashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard/stats')
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const revenueData = stats?.revenueTrend || [];
  const isOwner = user?.role === 'owner';
  const basePath = isOwner ? '/owner' : '/superadmin';

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/15">
        <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {isOwner ? 'Institute Owner Console' : 'Super Admin Control Center'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user?.full_name || 'Administrator'}!
            </h2>
            <p className="text-emerald-100/90 text-xs sm:text-sm mt-1 max-w-xl">
              Monitor real-time student enrollments, revenue growth, teacher activity, and institute operations from one unified command center.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isOwner && (
              <Link to="/owner/advertisements" className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5">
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
        <StatCard title="Today's Attendance" value={stats?.todayAttendance || 0} icon={CalendarCheck} color="blue" subtitle="Students checked in today" />
      </div>

      {/* Interactive Analytics Chart + Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="card lg:col-span-3">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> Revenue &amp; Growth Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">6-month institute fee collection from Firestore</p>
            </div>
            <span className="badge-green text-[11px]">Live Firestore</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', fontSize: '12px' }}
                  formatter={(value) => [`Rs. ${Number(value).toLocaleString()}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="income" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#incomeGrad)" />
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
              <Link to={`${basePath}/students`} className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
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
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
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
            { to: `${basePath}/students`, icon: Users, title: 'Manage Students', desc: 'Approvals & profiles', grad: 'from-emerald-600 to-teal-600' },
            { to: `${basePath}/teachers`, icon: GraduationCap, title: 'Manage Teachers', desc: 'Accounts & subjects', grad: 'from-sky-500 to-cyan-600' },
            { to: `${basePath}/classes`, icon: BookOpen, title: 'Tuition Classes', desc: 'Schedules & fees', grad: 'from-teal-500 to-emerald-600' },
            { to: `${basePath}/payments`, icon: DollarSign, title: 'Fee Payments', desc: 'Receipts & income', grad: 'from-amber-500 to-orange-600' }
          ].map((item, idx) => (
            <Link
              key={idx}
              to={item.to}
              className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3.5"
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