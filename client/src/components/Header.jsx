import { useState, useEffect, useRef } from 'react';
import { 
  Menu, 
  Sun, 
  Moon, 
  Monitor, 
  Bell, 
  Check, 
  CheckCheck, 
  Inbox, 
  ArrowRight, 
  Trash2, 
  X, 
  Home, 
  User, 
  LogOut, 
  Shield, 
  ChevronDown, 
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Header({ title, onMenuClick }) {
  const { user, logout, theme, updateTheme } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [enrolledClassIds, setEnrolledClassIds] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showTheme, setShowTheme] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'
  const themeRef = useRef(null);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  const roleBadgeMap = {
    super_admin: { label: 'Super Admin', color: 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-300/60' },
    owner: { label: 'Institute Owner', color: 'bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border-purple-300/60' },
    teacher: { label: 'Teacher', color: 'bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-300/60' },
    student: { label: 'Student', color: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-300/60' },
    card_marker: { label: 'Card Marker', color: 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border-sky-300/60' }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch (err) {
      // silent
    }
  };

  useEffect(() => {
    fetchNotifications();
    if (user?.role === 'student') {
      api.get('/enrollments/my')
        .then(res => {
          const ids = (res.data.data || [])
            .filter(e => e.status === 'approved')
            .map(e => String(e.class_id));
          setEnrolledClassIds(ids);
        })
        .catch(() => {});
    }
    const interval = setInterval(fetchNotifications, 4000); // Poll every 4 seconds

    const handleClick = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) setShowTheme(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('mousedown', handleClick);
    };
  }, []);

  const handleTheme = (t) => {
    updateTheme(t);
    setShowTheme(false);
  };

  // Optimistic Mark All as Read
  const handleMarkAllRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    try {
      await api.put('/notifications/read-all');
      toast.success('All notifications marked as read');
    } catch (err) {
      fetchNotifications();
    }
  };

  // Optimistic Mark Single Notification as Read
  const handleMarkSingleRead = async (id, e) => {
    if (e) e.stopPropagation();
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
    try {
      await api.put(`/notifications/${id}/read`);
    } catch (err) {
      fetchNotifications();
    }
  };

  // Clear / Delete single notification
  const handleDeleteNotif = async (id, e) => {
    if (e) e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
    try {
      await api.delete(`/notifications/${id}`);
    } catch (err) {
      fetchNotifications();
    }
  };

  // Clear all notifications
  const handleClearAll = async () => {
    setNotifications([]);
    try {
      await api.delete('/notifications/clear-all');
      toast.success('All notifications cleared');
    } catch (err) {
      fetchNotifications();
    }
  };

  // Filter notifications relevant for current user role & enrolled classes
  const isRelevantForUser = (n) => {
    if (!user || !user.role) return true;
    let roleMatch = true;
    if (!n.target_role || n.target_role === 'all') {
      roleMatch = true;
    } else if (Array.isArray(n.target_role)) {
      roleMatch = n.target_role.includes('all') || n.target_role.includes(user.role);
    } else {
      roleMatch = n.target_role === user.role;
    }
    if (!roleMatch) return false;

    if (user.role === 'student') {
      if (Array.isArray(n.target_class_ids) && n.target_class_ids.length > 0) {
        if (n.target_class_ids.some(cid => enrolledClassIds.includes(String(cid)))) return true;
        if (Array.isArray(n.target_student_uids) && user.uid && n.target_student_uids.includes(String(user.uid))) return true;
        return false;
      }
      if (n.class_id) {
        if (enrolledClassIds.includes(String(n.class_id))) return true;
        if (Array.isArray(n.target_student_uids) && user.uid && n.target_student_uids.includes(String(user.uid))) return true;
        return false;
      }
    }
    return true;
  };

  // Intelligently map notification target links to current user's authorized role route
  const getSafeNotificationLink = (n) => {
    if (!n || !n.link) return null;
    const currentRole = user?.role;
    if (!currentRole) return '/';

    const roleBaseMap = {
      teacher: '/teacher',
      student: '/student',
      super_admin: '/superadmin',
      owner: '/owner',
      card_marker: '/cardmarker'
    };
    const base = roleBaseMap[currentRole] || '/';

    // Authorized sub-routes for each role
    const routesByRole = {
      teacher: ['dashboard', 'classes', 'students', 'attendance', 'materials', 'qna', 'announcements', 'workplans', 'profile'],
      student: ['dashboard', 'classes', 'attendance', 'materials', 'qna', 'payments', 'announcements', 'profile'],
      super_admin: ['dashboard', 'advertisements', 'reviews', 'students', 'teachers', 'cardmarkers', 'classes', 'payments', 'reports', 'users', 'announcements'],
      owner: ['dashboard', 'advertisements', 'reviews', 'students', 'teachers', 'cardmarkers', 'classes', 'payments', 'reports', 'announcements'],
      card_marker: ['dashboard', 'attendance', 'reports']
    };

    const allowed = routesByRole[currentRole] || [];

    // If link already starts with base
    if (n.link.startsWith(base)) {
      const sub = n.link.replace(base, '').replace('/', '');
      if (!sub || allowed.includes(sub)) return n.link;
      return base;
    }

    // Extract section name (e.g. 'materials', 'students', 'classes', 'qna', 'payments')
    const parts = n.link.split('/').filter(Boolean);
    const section = parts[parts.length - 1];

    if (allowed.includes(section)) {
      return `${base}/${section}`;
    }

    return base;
  };

  // Handle clicking a notification card
  const handleNotificationClick = (n) => {
    if (n.unread) {
      handleMarkSingleRead(n.id);
    }
    setShowNotifications(false);
    const safeLink = getSafeNotificationLink(n);
    if (safeLink) {
      navigate(safeLink);
    }
  };

  const userNotifications = notifications.filter(isRelevantForUser);
  const unreadCount = userNotifications.filter(n => n.unread).length;
  const filteredNotifications = filter === 'unread' ? userNotifications.filter(n => n.unread) : userNotifications;
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const currentRoleInfo = roleBadgeMap[user?.role] || { label: user?.role || 'User', color: 'bg-indigo-100 text-indigo-700' };

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/90 dark:border-slate-800 px-4 md:px-6 py-2.5 transition-colors">
      {/* Subtle bottom edge gradient shimmer */}
      <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/30 dark:via-indigo-400/25 to-transparent pointer-events-none" />

      <div className="flex items-center justify-between gap-3">
        {/* Left: Mobile Menu & Page Heading */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuClick} 
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base md:text-lg font-black text-slate-900 dark:text-white tracking-tight">{title}</h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50">
                <Sparkles className="w-2.5 h-2.5" /> Portal
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block font-medium">
              Tuition Institute Operations & Academic Console
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* View Website / Home Page Button */}
          <Link
            to="/"
            title="Visit Public Website"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-50/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-600 rounded-xl transition shadow-sm group"
          >
            <Home className="w-3.5 h-3.5 text-indigo-500 group-hover:scale-110 transition-transform" />
            <span className="hidden md:inline">Website</span>
          </Link>

          {/* Cloud Online Status Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Cloud Active
          </div>

          {/* Theme Dropdown */}
          <div className="relative" ref={themeRef}>
            <button 
              onClick={() => setShowTheme(!showTheme)} 
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-sm"
              title="Switch Theme"
            >
              <ThemeIcon className="w-4 h-4" />
            </button>
            {showTheme && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                {[
                  ['light', Sun, 'Light'],
                  ['dark', Moon, 'Dark'],
                  ['system', Monitor, 'System']
                ].map(([val, Icon, label]) => (
                  <button 
                    key={val} 
                    onClick={() => handleTheme(val)} 
                    className={`flex items-center gap-2 w-full px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition ${theme === val ? 'text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/30' : 'text-slate-700 dark:text-slate-300'}`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Notifications Center */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-sm"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white font-black text-[10px] rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-sm animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-[410px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="p-4 pb-2.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-850/70">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h4>
                      {unreadCount > 0 ? (
                        <span className="bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {unreadCount} unread
                        </span>
                      ) : (
                        <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          All caught up
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllRead} 
                          title="Mark all as read"
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-1 rounded-lg transition"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Mark read
                        </button>
                      )}
                      {userNotifications.length > 0 && (
                        <button 
                          onClick={handleClearAll} 
                          title="Clear all notifications"
                          className="text-xs text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filter tabs */}
                  <div className="flex items-center gap-2 mt-2 pt-1">
                    <button 
                      onClick={() => setFilter('all')}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition ${filter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                    >
                      All ({userNotifications.length})
                    </button>
                    <button 
                      onClick={() => setFilter('unread')}
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition ${filter === 'unread' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                    >
                      Unread ({unreadCount})
                    </button>
                  </div>
                </div>

                {/* Notifications List */}
                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredNotifications.length === 0 ? (
                    <div className="py-12 text-center text-slate-400">
                      <Inbox className="w-10 h-10 mx-auto mb-2 opacity-30 text-indigo-500" />
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {filter === 'unread' ? 'No unread notifications' : 'No notifications right now'}
                      </p>
                    </div>
                  ) : (
                    filteredNotifications.map(n => (
                      <div 
                        key={n.id} 
                        onClick={() => handleNotificationClick(n)}
                        className={`group p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer flex items-start gap-3 relative ${n.unread ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}`}
                      >
                        {/* Status indicator dot */}
                        <div className="mt-1.5 shrink-0">
                          {n.unread ? (
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 block ring-2 ring-indigo-200 dark:ring-indigo-900" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 block" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pr-8">
                          <div className="flex items-center justify-between gap-1">
                            <p className={`text-xs font-bold truncate ${n.unread ? 'text-indigo-950 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                              {n.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0 font-medium">{n.time || 'Recent'}</span>
                          </div>
                          
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {n.message}
                          </p>

                          {n.link && (
                            <div 
                              onClick={(e) => { e.stopPropagation(); handleNotificationClick(n); }}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mt-1.5 hover:underline cursor-pointer"
                            >
                              <span>View details</span>
                              <ArrowRight className="w-3 h-3" />
                            </div>
                          )}
                        </div>

                        {/* Action buttons on hover */}
                        <div className="absolute right-3 top-3 flex items-center gap-1">
                          {n.unread && (
                            <button 
                              onClick={(e) => handleMarkSingleRead(n.id, e)}
                              title="Mark as read"
                              className="p-1 rounded-md text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button 
                            onClick={(e) => handleDeleteNotif(n.id, e)}
                            title="Remove notification"
                            className="p-1 rounded-md text-slate-300 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer */}
                {userNotifications.length > 0 && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-850/70 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400">
                      {unreadCount} unseen notification{unreadCount !== 1 ? 's' : ''}
                    </span>
                    {unreadCount > 0 ? (
                      <button 
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> All caught up!
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile Pill & Dropdown */}
          <div className="relative pl-1 sm:pl-2 border-l border-slate-200 dark:border-slate-800" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            >
              <div className="relative">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-black shadow-sm shadow-indigo-600/30">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-none truncate max-w-[110px]">
                  {user?.full_name?.split(' ')[0] || 'User'}
                </p>
                <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold leading-none mt-1">
                  {currentRoleInfo.label}
                </p>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.full_name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email || user?.username}</p>
                  <span className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md border ${currentRoleInfo.color}`}>
                    {currentRoleInfo.label}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    to="/"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <ExternalLink className="w-4 h-4 text-indigo-500" />
                    <span>View Public Website</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => { setShowUserMenu(false); logout(); }}
                    className="flex items-center gap-2.5 w-full px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out of Portal</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
