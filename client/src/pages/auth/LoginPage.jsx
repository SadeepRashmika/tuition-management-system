import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  GraduationCap,
  LogIn,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Sun,
  Moon,
  QrCode,
  CreditCard,
  BookOpen,
  Eye,
  EyeOff
} from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, theme, updateTheme } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (userVal, passVal) => {
    const u = userVal || username;
    const p = passVal || password;

    if (!u || !p) {
      toast.error('Please enter both username and password');
      return;
    }
    setLoading(true);
    try {
      const user = await login(u, p);
      toast.success(`Welcome back, ${user.full_name}!`);
      const map = {
        super_admin: '/superadmin',
        owner: '/owner',
        teacher: '/teacher',
        student: '/student',
        card_marker: '/cardmarker'
      };
      navigate(map[user.role] || '/');
    } catch (err) {
      toast.error(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (roleUsername) => {
    setUsername(roleUsername);
    setPassword('password123');
    handleLogin(roleUsername, 'password123');
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#f4f7f5] dark:bg-[#060b0a] bg-digital-grid overflow-hidden">
      <div className="absolute top-10 left-10 w-96 h-96 bg-emerald-500/20 dark:bg-emerald-600/25 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-500/20 dark:bg-amber-500/15 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '2.5s' }} />

      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-emerald-950/10 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 animate-gradient z-20" />

        {/* Left Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-digital-grid opacity-20 pointer-events-none" />
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-emerald-500/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                  TuitionPro <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/20 text-white">LMS</span>
                </span>
                <p className="text-[11px] text-emerald-200/80 font-medium">Smart Institute Console</p>
              </div>
            </Link>
          </div>

          <div className="relative z-10 my-8 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-emerald-200 border border-white/15 mb-3 backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Firebase Cloud Portal
              </span>
              <h1 className="text-2xl xl:text-3xl font-black leading-tight tracking-tight text-white">
                Manage Classes, QR Cards &amp; Students in One Place.
              </h1>
              <p className="text-xs text-emerald-100/80 mt-2.5 leading-relaxed">
                Dedicated role portals for Super Admins, Institute Owners, Teachers, Card Markers, and Students.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">QR Card Attendance</p>
                  <p className="text-[11px] text-white/60">Auto QR cards &amp; instant 1-second gate scanning</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Monthly Fee Tracking</p>
                  <p className="text-[11px] text-white/60">Instant receipts &amp; automatic attendance sync</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Study Notes &amp; Q&amp;A</p>
                  <p className="text-[11px] text-white/60">Direct PDF handouts &amp; teacher doubt solving</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-emerald-200/70">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Firebase Synced</span>
            </div>
            <span>5 Role Portals</span>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-5 mb-2 border-b border-slate-100 dark:border-slate-800">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition group py-1.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Visit Website</span>
            </Link>

            <button
              type="button"
              onClick={() => updateTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 transition"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>

          <div className="my-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Sign In to Portal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter your ID/email and password, or choose a quick portal login below.
            </p>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4 my-4">
            <div>
              <label className="label">Username / Student ID / Email</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. superadmin, TCH2026..., or STU2026..."
                  className="input pl-10 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  Default: password123
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10 pr-10 text-xs"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-xs font-bold mt-2"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing In...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <LogIn className="w-4 h-4" /> Sign In to Portal
                </span>
              )}
            </button>
          </form>

          {/* Quick Role Access */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> Quick Role Access
              </span>
              <span className="text-[10px] text-slate-400 font-medium">1-Click Login</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                { key: 'superadmin', title: 'Super Admin', sub: 'Full Control', badge: 'SA', color: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300' },
                { key: 'owner', title: 'Institute Owner', sub: 'Analytics & Ads', badge: 'OW', color: 'bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300' },
                { key: 'teacher', title: 'Class Teacher', sub: 'Classes & Notes', badge: 'TC', color: 'bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300' },
                { key: 'cardmarker', title: 'Card Marker', sub: 'QR Attendance', badge: 'CM', color: 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleQuickDemo(item.key)}
                  className="group p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 text-left transition-all flex items-center gap-2.5"
                >
                  <div className={`w-8 h-8 rounded-xl ${item.color} flex items-center justify-center font-black text-xs shrink-0`}>
                    {item.badge}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">{item.title}</p>
                    <p className="text-[10px] text-slate-400">{item.sub}</p>
                  </div>
                </button>
              ))}

              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="col-span-2 group p-3 rounded-2xl border border-emerald-200/90 dark:border-emerald-800/80 bg-gradient-to-r from-emerald-50/90 via-teal-50/60 to-emerald-50/90 dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-emerald-950/40 hover:border-emerald-400 text-left transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-xs shadow-sm">
                    ST
                  </div>
                  <div>
                    <p className="font-black text-emerald-900 dark:text-emerald-200 text-xs">
                      Student Portal (Demo Student)
                    </p>
                    <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 font-medium">
                      QR Pass, Classes, Notes &amp; Fee Receipts
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            New student?{' '}
            <Link to="/register" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
              Register &amp; Get Your QR Card
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
