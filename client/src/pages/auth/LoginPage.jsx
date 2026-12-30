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
  Home, 
  Sparkles, 
  Sun, 
  Moon,
  CheckCircle2,
  Shield,
  CreditCard,
  BookOpen,
  Award,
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
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#f1f5f9] dark:bg-[#060913] bg-digital-grid overflow-hidden">
      {/* Dynamic Glowing Ambient Aurora Orbs */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500/20 dark:bg-indigo-600/25 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-violet-500/20 dark:bg-cyan-500/20 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '2.5s' }} />

      {/* Main Container - Split View on Desktop */}
      <div className="relative w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-indigo-500/10 overflow-hidden">
        
        {/* Top Accent Gradient Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 animate-gradient z-20" />

        {/* ───── LEFT SIDE: Cinematic Platform Showcase ───── */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white relative overflow-hidden">
          {/* Subtle Grid overlay */}
          <div className="absolute inset-0 bg-digital-grid opacity-25 pointer-events-none" />
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-500/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-violet-500/30 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand Logo */}
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                  TuitionPro <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/20 text-white">LMS</span>
                </span>
                <p className="text-[11px] text-indigo-200/80 font-medium">Enterprise Institute System</p>
              </div>
            </Link>
          </div>

          {/* Middle Pitch & Value Props */}
          <div className="relative z-10 my-8 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-indigo-200 border border-white/15 mb-3 backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> Sri Lanka's #1 Institute Portal
              </span>
              <h1 className="text-2xl xl:text-3xl font-black leading-tight tracking-tight text-white">
                Operate Your Tuition Center with Precision & Speed.
              </h1>
              <p className="text-xs text-indigo-200/80 mt-2.5 leading-relaxed">
                Connect institute owners, lecturers, card markers, and A/L & O/L students on one synchronized cloud operating system.
              </p>
            </div>

            {/* Feature highlights pills */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Smart Attendance & Cards</p>
                  <p className="text-[11px] text-white/60">Instant barcode scan with parent SMS notifications</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Automated Fee Collection</p>
                  <p className="text-[11px] text-white/60">Cash, bank slip, and online card receipts</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <div className="w-7 h-7 rounded-xl bg-violet-500/20 text-violet-400 flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Study Notes & Syllabus Packs</p>
                  <p className="text-[11px] text-white/60">Direct PDF handouts for revision students</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Live Trust Stats */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-indigo-200/70">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>500+ Active Students</span>
            </div>
            <span>45+ Live Batches</span>
          </div>
        </div>

        {/* ───── RIGHT SIDE: Modern Sign In Console ───── */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          
          {/* Top Navigation Row: Back Home + Theme Switcher */}
          <div className="flex items-center justify-between pb-6 mb-2 border-b border-slate-100 dark:border-slate-800">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition group py-1.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Visit Website</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700 transition"
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            </div>
          </div>

          {/* Form Header */}
          <div className="my-2">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Sign In to Portal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter your credentials to enter your role console, or click any demo role below.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} className="space-y-4 my-4">
            <div>
              <label className="label">Username / Student ID / Email</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. superadmin or STU20241001"
                  className="input pl-10 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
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
              className="w-full btn-primary py-3 text-xs font-bold mt-2 shadow-lg shadow-indigo-600/25"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Authenticating Session...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <LogIn className="w-4 h-4" /> Sign In to Portal
                </span>
              )}
            </button>
          </form>

          {/* ───── 1-CLICK DEMO ACCESS GRID ───── */}
          <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> 1-Click Instant Demo Login
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Select any portal</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => handleQuickDemo('superadmin')}
                className="group p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 text-left transition-all active:scale-[0.98] shadow-sm flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                  👑
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">Super Admin</p>
                  <p className="text-[10px] text-slate-400">Full System Control</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('owner')}
                className="group p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50/40 dark:hover:bg-purple-950/20 text-left transition-all active:scale-[0.98] shadow-sm flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                  🏛️
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">Institute Owner</p>
                  <p className="text-[10px] text-slate-400">Analytics & Ads</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('teacher')}
                className="group p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 text-left transition-all active:scale-[0.98] shadow-sm flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                  👨‍🏫
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">Class Teacher</p>
                  <p className="text-[10px] text-slate-400">Classes & Notes</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('cardmarker')}
                className="group p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-sky-400 dark:hover:border-sky-500 hover:bg-sky-50/40 dark:hover:bg-sky-950/20 text-left transition-all active:scale-[0.98] shadow-sm flex items-center gap-2.5"
              >
                <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-sm flex-shrink-0 group-hover:scale-110 transition-transform">
                  🏷️
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">Card Marker</p>
                  <p className="text-[10px] text-slate-400">Gate Attendance</p>
                </div>
              </button>

              {/* Student Role Bar */}
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="col-span-2 group p-3 rounded-2xl border border-emerald-200/90 dark:border-emerald-800/80 bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-emerald-50/90 dark:from-emerald-950/40 dark:via-teal-950/20 dark:to-emerald-950/40 hover:border-emerald-400 text-left transition-all active:scale-[0.99] shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                    🎓
                  </div>
                  <div>
                    <p className="font-black text-emerald-900 dark:text-emerald-200 text-xs">
                      Student Portal (Kasun Fernando)
                    </p>
                    <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 font-medium">
                      View Enrolled Batches, Notes & Attendance
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>

          {/* Bottom Register Redirect */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
            Are you a new student?{' '}
            <Link to="/register" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
              Submit Online Registration Form
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
