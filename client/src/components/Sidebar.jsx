import { NavLink } from 'react-router-dom';
import { X, GraduationCap, LogOut, Sparkles, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ links, isOpen, onClose }) {
  const { user, logout } = useAuth();
  const roleBadge = {
    super_admin: 'Super Admin',
    owner: 'Institute Owner',
    teacher: 'Teacher',
    student: 'Student',
    card_marker: 'Card Marker'
  };

  return (
    <>
      {/* Mobile Backdrop with Blur */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose} 
        />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-r border-slate-200/90 dark:border-slate-800/90 transform transition-transform duration-300 ease-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shadow-2xl lg:shadow-none`}>
        
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4.5 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 rounded-xl flex items-center justify-center shadow-md shadow-emerald-600/30">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black text-slate-900 dark:text-white tracking-tight">TuitionPro</span>
                <span className="px-1.5 py-0.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[9px] font-black rounded-md shadow-sm">
                  LMS
                </span>
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">Smart Institute Suite</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Main Navigation
          </div>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink 
              key={to} 
              to={to} 
              end={to === links[0]?.to} 
              onClick={onClose}
              className={({ isActive }) => `sidebar-link group ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
              <span className="flex-1">{label}</span>
              <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-60 group-[.active]:opacity-100 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        {/* User Profile Card */}
        <div className="p-3 m-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/50 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-2.5">
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-tr from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-sm shadow-emerald-600/30">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{user?.full_name || 'Logged User'}</p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold truncate uppercase tracking-wider">
                {roleBadge[user?.role] || user?.role}
              </p>
            </div>
          </div>

          <button 
            onClick={logout} 
            className="flex items-center justify-center gap-1.5 w-full py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition border border-transparent hover:border-rose-200 dark:hover:border-rose-900/60"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
