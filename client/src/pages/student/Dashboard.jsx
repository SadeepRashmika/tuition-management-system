import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { StatCard, LoadingSpinner, Modal } from '../../components/UI';
import StudentQRCard from '../../components/StudentQRCard';
import { BookOpen, CalendarCheck, CreditCard, ArrowRight, Sparkles, Calendar, Clock, FileText, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/students/my/profile'),
      api.get('/enrollments/my')
    ])
      .then(([resP, resE]) => {
        setProfile(resP.data.data);
        setEnrolled(resE.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const approved = enrolled.filter(e => e.status === 'approved');
  const pending = enrolled.filter(e => e.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Sleek Digital Student Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 text-white p-6 sm:p-8 shadow-xl shadow-indigo-500/20">
        <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
        <div className="absolute -right-10 -top-10 w-52 h-52 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Student Learning Portal
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {profile?.full_name || user?.full_name}!
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 mt-2 text-xs text-indigo-100">
              <span>Reg No: <span className="font-mono font-bold bg-white/20 px-2.5 py-0.5 rounded-lg text-white">{profile?.reg_no || user?.username}</span></span>
              {profile?.grade && <span>• {profile.grade}</span>}
              {profile?.school && <span>• {profile.school}</span>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" /> My QR Card
            </button>
            <Link to="/student/materials" className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-xs shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Study Materials
            </Link>
            <Link to="/student/classes" className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs transition inline-flex items-center gap-1.5">
              Browse Classes <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/student/classes" className="block">
          <StatCard title="Enrolled Classes" value={approved.length} icon={BookOpen} color="blue" subtitle={pending.length > 0 ? `${pending.length} pending approval` : 'Active courses'} />
        </Link>
        <Link to="/student/attendance" className="block">
          <StatCard title="Attendance" value="View Log" icon={CalendarCheck} color="green" change="Live" subtitle="Check your daily records" />
        </Link>
        <Link to="/student/payments" className="block">
          <StatCard title="Fee Payments" value="Receipts" icon={CreditCard} color="purple" subtitle="View payment history" />
        </Link>
      </div>

      {/* Digital Attendance QR Card */}
      {(profile?.reg_no || user?.username) && (
        <StudentQRCard
          regNo={profile?.reg_no || user?.username}
          qrCode={profile?.qr_code}
          fullName={profile?.full_name || user?.full_name}
          grade={profile?.grade}
          school={profile?.school}
          status={profile?.status}
          compact
        />
      )}

      {/* My Active Classes */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">My Enrolled Classes</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your approved tuition classes and weekly schedule</p>
          </div>
          <Link to="/student/classes" className="btn-secondary text-xs py-1.5">
            Browse All Classes <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {approved.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-500">You have not enrolled in any classes yet.</p>
            <Link to="/student/classes" className="btn-primary mt-3 text-xs">Browse & Enroll Now</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approved.map((c, idx) => (
              <div key={c.id} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-lg transition-all duration-200">
                <div className={`h-1.5 w-full bg-gradient-to-r ${idx % 2 === 0 ? 'from-indigo-500 to-violet-600' : 'from-emerald-500 to-teal-600'}`} />
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">{c.class_no}</span>
                    <span className="badge-green text-[10px]">Enrolled</span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white mt-1 text-sm">{c.class_name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Teacher: <span className="font-semibold text-slate-700 dark:text-slate-300">{c.teacher_name}</span></p>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-indigo-500" /> {c.schedule_days}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-violet-500" /> {c.schedule_time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="My Digital Student QR Card"
        subtitle="Show this QR code to your Card Marker or Teacher to mark your class card"
        icon={QrCode}
        size="md"
      >
        <StudentQRCard
          regNo={profile?.reg_no || user?.username}
          qrCode={profile?.qr_code}
          fullName={profile?.full_name || user?.full_name}
          grade={profile?.grade}
          school={profile?.school}
          status={profile?.status}
        />
      </Modal>
    </div>
  );
}