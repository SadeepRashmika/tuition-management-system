import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner, Modal } from '../../components/UI';
import StudentQRCard from '../../components/StudentQRCard';
import {
  BookOpen,
  CalendarCheck,
  CreditCard,
  FileText,
  MessageCircle,
  Megaphone,
  QrCode,
  ArrowRight,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  Download
} from 'lucide-react';

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [enrolled, setEnrolled] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [paymentCount, setPaymentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [resP, resE, resM, resA] = await Promise.all([
          api.get('/students/my/profile'),
          api.get('/enrollments/my'),
          api.get('/materials'),
          api.get('/announcements')
        ]);

        if (!active) return;
        const p = resP.data.data;
        setProfile(p);
        setEnrolled(resE.data.data || []);
        setMaterials(resM.data.data || []);
        setAnnouncements(resA.data.data || []);

        if (p?.id) {
          const [resAtt, resPay] = await Promise.all([
            api.get(`/attendance/student/${p.id}`),
            api.get(`/payments/student/${p.id}`)
          ]);
          if (!active) return;
          setAttendanceCount((resAtt.data.data || []).length);
          setPaymentCount((resPay.data.data || []).length);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingSpinner text="Setting up your student workspace..." />;

  const approved = enrolled.filter(e => e.status === 'approved');
  const pending = enrolled.filter(e => e.status === 'pending');
  const approvedClassIds = new Set(approved.map(e => String(e.class_id)));
  const relevantMaterials = materials
    .filter(m => approvedClassIds.size === 0 || approvedClassIds.has(String(m.class_id)))
    .slice(0, 3);
  const recentNotices = announcements
    .filter(a => !a.target_role || a.target_role === 'all' || a.target_role === 'student')
    .slice(0, 3);

  const displayName = profile?.full_name || user?.full_name || 'Student';
  const firstName = displayName.split(' ')[0];
  const regNo = profile?.reg_no || user?.username || '';

  return (
    <div className="space-y-6">
      {/* Top Hero: Greeting + Digital Student Pass */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Welcome Hero */}
        <div className="lg:col-span-8 relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl shadow-emerald-950/20 flex flex-col justify-between">
          <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
          <div className="absolute -right-12 -top-12 w-56 h-56 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-14 w-48 h-48 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {getGreeting()}, {firstName}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Ready for today&apos;s classes?
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-xl leading-relaxed">
              Access your study notes, check your attendance, track fee receipts, and ask questions from your teachers in one place.
            </p>
          </div>

          <div className="relative mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {regNo && (
                <span className="font-mono font-bold bg-white/20 backdrop-blur-md px-3 py-1 rounded-xl border border-white/20">
                  {regNo}
                </span>
              )}
              {profile?.grade && (
                <span className="bg-white/10 px-3 py-1 rounded-xl font-semibold">
                  {profile.grade}
                </span>
              )}
              {profile?.school && (
                <span className="bg-white/10 px-3 py-1 rounded-xl font-semibold hidden sm:inline-block">
                  {profile.school}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/student/materials"
                className="px-4 py-2 rounded-xl bg-white text-emerald-800 font-extrabold text-xs shadow-lg hover:scale-[1.03] transition inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5" /> Study Notes
              </Link>
              <Link
                to="/student/classes"
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-bold text-xs transition inline-flex items-center gap-1.5"
              >
                Explore Classes <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Digital Student ID Pass Card */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />
          <div className="flex items-start justify-between gap-2 pt-1">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Digital Entry Pass
              </span>
              <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                {displayName}
              </h3>
              <p className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                {regNo || 'Student ID'}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200/70 dark:border-emerald-800/60 shrink-0">
              <QrCode className="w-6 h-6" />
            </div>
          </div>

          <div className="my-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Account Status</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 capitalize">
                <CheckCircle2 className="w-3.5 h-3.5" /> {profile?.status || 'active'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Active Batches</span>
              <span className="font-bold text-slate-800 dark:text-slate-100">{approved.length}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4" /> Open QR Card for Scanning
          </button>
        </div>
      </div>

      {/* Quick Action Tiles + Real Snapshot Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[
          {
            to: '/student/classes',
            title: 'My Classes',
            value: approved.length,
            sub: pending.length > 0 ? `${pending.length} pending approval` : 'Active batches',
            icon: BookOpen,
            accent: 'from-indigo-500 to-blue-600',
            bg: 'hover:border-indigo-300 dark:hover:border-indigo-700'
          },
          {
            to: '/student/attendance',
            title: 'Attendance',
            value: attendanceCount,
            sub: 'QR verified sessions',
            icon: CalendarCheck,
            accent: 'from-emerald-500 to-teal-600',
            bg: 'hover:border-emerald-300 dark:hover:border-emerald-700'
          },
          {
            to: '/student/materials',
            title: 'Study Notes',
            value: materials.length,
            sub: 'Handouts & PDFs',
            icon: FileText,
            accent: 'from-violet-500 to-purple-600',
            bg: 'hover:border-violet-300 dark:hover:border-violet-700'
          },
          {
            to: '/student/payments',
            title: 'Fee Receipts',
            value: paymentCount,
            sub: 'Recorded payments',
            icon: CreditCard,
            accent: 'from-amber-500 to-orange-600',
            bg: 'hover:border-amber-300 dark:hover:border-amber-700'
          }
        ].map((tile) => (
          <Link
            key={tile.to}
            to={tile.to}
            className={`group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg ${tile.bg}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${tile.accent} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                <tile.icon className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{tile.value}</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">{tile.title}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{tile.sub}</p>
          </Link>
        ))}
      </div>

      {/* My Enrolled Classes Section */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              My Weekly Class Schedule
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your approved tuition classes, teachers, and weekly timings
            </p>
          </div>
          <Link to="/student/classes" className="btn-secondary text-xs py-1.5 self-start sm:self-auto">
            Browse All Classes <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {approved.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
            <BookOpen className="w-11 h-11 text-indigo-400/60 mx-auto mb-2.5" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">No active classes yet</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              {pending.length > 0
                ? `You have ${pending.length} class enrollment request(s) waiting for teacher approval.`
                : 'Browse available tuition batches and request admission, or ask your teacher to add you directly.'}
            </p>
            <Link to="/student/classes" className="btn-primary mt-4 text-xs">
              Browse Available Classes
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {approved.map((c, idx) => {
              const gradients = [
                'from-indigo-500 to-violet-600',
                'from-emerald-500 to-teal-600',
                'from-sky-500 to-blue-600',
                'from-amber-500 to-orange-600'
              ];
              return (
                <div
                  key={c.id}
                  className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800/70 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className={`h-1.5 w-full bg-gradient-to-r ${gradients[idx % gradients.length]}`} />
                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md">
                          {c.class_no}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800">
                          Enrolled
                        </span>
                      </div>

                      <h4 className="font-black text-slate-900 dark:text-white text-sm leading-snug">
                        {c.class_name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Teacher: <span className="font-semibold text-slate-700 dark:text-slate-200">{c.teacher_name}</span>
                      </p>

                      <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                        {c.schedule_days && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {c.schedule_days}
                          </span>
                        )}
                        {c.schedule_time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-violet-500" /> {c.schedule_time}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-2.5 bg-white/80 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold">
                    <Link to="/student/materials" className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> Notes
                    </Link>
                    <Link to="/student/qna" className="text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" /> Ask Q&amp;A
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom 2-Column Feed: Latest Study Notes & Institute Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Latest Study Materials */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-600" /> Latest Study Materials
              </h3>
              <Link to="/student/materials" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                View All →
              </Link>
            </div>

            {relevantMaterials.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No study handouts uploaded for your classes yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {relevantMaterials.map(m => (
                  <Link
                    key={m.id}
                    to="/student/materials"
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 border border-slate-200/70 dark:border-slate-800 transition"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {m.class_name || 'Class Handout'}
                      </span>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">{m.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{m.file_name || 'PDF Document'}</p>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Institute Notices */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-500" /> Institute Notices
              </h3>
              <Link to="/student/announcements" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                All Notices →
              </Link>
            </div>

            {recentNotices.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                No announcements posted right now.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentNotices.map(a => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{a.title}</h4>
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                        {a.author_name || 'Admin'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {a.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full QR Pass Modal */}
      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="My Digital Student QR Card"
        subtitle="Present this QR code to your Card Marker or Teacher at class entry"
        icon={QrCode}
        size="md"
      >
        <StudentQRCard
          regNo={regNo}
          qrCode={profile?.qr_code}
          fullName={displayName}
          grade={profile?.grade}
          school={profile?.school}
          status={profile?.status}
        />
      </Modal>
    </div>
  );
}
