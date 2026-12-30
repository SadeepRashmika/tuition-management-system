import { useState, useRef, useEffect } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import StudentQRCard from '../components/StudentQRCard';
import { Modal } from '../components/UI';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  FileText,
  MessageCircle,
  CreditCard,
  User,
  Megaphone,
  QrCode,
  Bell,
  Sun,
  Moon,
  Monitor,
  LogOut,
  GraduationCap,
  Home,
  CheckCheck,
  Trash2,
  Inbox,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';

const primaryTabs = [
  { to: '/student', icon: LayoutDashboard, label: 'Home', end: true },
  { to: '/student/classes', icon: BookOpen, label: 'Classes' },
  { to: '/student/materials', icon: FileText, label: 'Notes' },
  { to: '/student/attendance', icon: CalendarCheck, label: 'Attendance' },
  { to: '/student/qna', icon: MessageCircle, label: 'Q&A' },
  { to: '/student/payments', icon: CreditCard, label: 'Fees' },
  { to: '/student/announcements', icon: Megaphone, label: 'Notices' },
];

const mobileDockTabs = [
  { to: '/student', icon: LayoutDashboard, label: 'Home', end: true },
  { to: '/student/classes', icon: BookOpen, label: 'Classes' },
  { to: '/student/materials', icon: FileText, label: 'Notes' },
  { to: '/student/attendance', icon: CalendarCheck, label: 'Attend' },
  { to: '/student/profile', icon: User, label: 'Profile' },
];

export default function StudentLayout() {
  const { user, logout, theme, updateTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const themeRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    api.get('/students/my/profile')
      .then(res => setProfile(res.data.data || null))
      .catch(() => {});
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch {}
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (themeRef.current && !themeRef.current.contains(e.target)) setShowThemeMenu(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  const studentNotifications = notifications.filter(n => {
    if (!n.target_role || n.target_role === 'all') return true;
    if (Array.isArray(n.target_role)) {
      return n.target_role.includes('all') || n.target_role.includes('student');
    }
    return n.target_role === 'student';
  });
  const unreadCount = studentNotifications.filter(n => n.unread).length;

  const handleMarkAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    try {
      await api.put('/notifications/read-all');
      toast.success('All notifications marked as read');
    } catch {
      fetchNotifications();
    }
  };

  const handleClearAll = async () => {
    setNotifications([]);
    try {
      await api.delete('/notifications/clear-all');
    } catch {
      fetchNotifications();
    }
  };

  const handleNotificationClick = async (n) => {
    if (n.unread) {
      setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, unread: false } : item));
      try {
        await api.put(`/notifications/${n.id}/read`);
      } catch {}
    }
    setShowNotifications(false);
    if (n.link && n.link.startsWith('/student')) {
      navigate(n.link);
    } else if (n.link === '/announcements') {
      navigate('/student/announcements');
    }
  };

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const displayName = profile?.full_name || user?.full_name || 'Student';
  const displayReg = profile?.reg_no || user?.username || '';

  return (
    <div className="min-h-screen bg-[#f4f7f5] dark:bg-[#060b0a] pb-20 md:pb-10">
      {/* Subtle Ambient Background Accents */}
      <div className="fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-emerald-500/[0.06] via-teal-500/[0.03] to-transparent dark:from-emerald-500/[0.12] dark:via-teal-500/[0.05] pointer-events-none" />

      {/* Top App Header */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link to="/student" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/25 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base tracking-tight text-slate-900 dark:text-white">
                    TuitionPro
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold border border-emerald-200/70 dark:border-emerald-800/60">
                    STUDENT
                  </span>
                </div>
                {displayReg && (
                  <span className="text-[11px] font-mono font-semibold text-slate-400 dark:text-slate-500 block">
                    {displayReg}
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Desktop Center Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1.5 rounded-2xl border border-slate-200/70 dark:border-slate-700/60">
            {primaryTabs.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-2">
            {/* Instant QR Pass Button */}
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/25 active:scale-95 transition"
              title="Open My QR Pass"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden sm:inline">My QR</span>
            </button>

            {/* Theme Switcher */}
            <div className="relative" ref={themeRef}>
              <button
                type="button"
                onClick={() => setShowThemeMenu(v => !v)}
                className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                title="Change Theme"
              >
                <ThemeIcon className="w-4 h-4" />
              </button>
              {showThemeMenu && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50">
                  {[
                    ['light', Sun, 'Light'],
                    ['dark', Moon, 'Dark'],
                    ['system', Monitor, 'System']
                  ].map(([val, Icon, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => { updateTheme(val); setShowThemeMenu(false); }}
                      className={`flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 ${
                        theme === val ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/30' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setShowNotifications(v => !v)}
                className="relative p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Alerts & Updates</h4>
                      <p className="text-[11px] text-slate-400">{unreadCount} unread</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
                          <CheckCheck className="w-3.5 h-3.5" /> Read all
                        </button>
                      )}
                      {studentNotifications.length > 0 && (
                        <button onClick={handleClearAll} className="p-1 text-slate-400 hover:text-rose-600" title="Clear">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {studentNotifications.length === 0 ? (
                      <div className="py-10 text-center text-slate-400 text-xs">
                        <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40" />
                        No notifications right now
                      </div>
                    ) : (
                      studentNotifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition ${
                            n.unread ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                            {n.unread && <span className="w-2 h-2 rounded-full bg-indigo-600 mt-1 shrink-0" />}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown (Desktop/Tablet) */}
            <div className="relative hidden sm:block" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setShowUserMenu(v => !v)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600 transition"
              >
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white font-black text-xs flex items-center justify-center">
                  {displayName.charAt(0)}
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                  {displayName.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{displayName}</p>
                    <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">{displayReg}</p>
                  </div>
                  <Link
                    to="/student/profile"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <User className="w-3.5 h-3.5 text-indigo-500" /> My Profile &amp; ID
                  </Link>
                  <Link
                    to="/"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Home className="w-3.5 h-3.5 text-emerald-500" /> Public Website
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button for Secondary Pages (Fees, Q&A, Notices, Sign Out) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(v => !v)}
              className="lg:hidden p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-600 dark:text-slate-300"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Slide-down Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[...primaryTabs, { to: '/student/profile', icon: User, label: 'Profile' }].map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200/70 dark:border-slate-700/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5 text-indigo-500" /> Public Website
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Dock */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800 px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          {mobileDockTabs.map(({ to, icon: Icon, label, end }) => {
            const active = end ? location.pathname === to : location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-bold transition ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${active ? 'scale-110' : ''} transition-transform`} />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Quick Digital Student QR Modal */}
      <Modal
        isOpen={showQrModal}
        onClose={() => setShowQrModal(false)}
        title="My Student QR Pass"
        subtitle="Show this code at class entrance to mark your attendance"
        icon={QrCode}
        size="md"
      >
        <StudentQRCard
          regNo={displayReg}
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
