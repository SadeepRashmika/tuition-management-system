import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { LoadingSpinner } from '../../components/UI';
import { Megaphone, User } from 'lucide-react';

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/announcements')
      .then(res => {
        const all = res.data.data || [];
        const visible = all.filter(
          a => !a.target_role || a.target_role === 'all' || a.target_role === 'student'
        );
        setAnnouncements(visible);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading institute notices..." />;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
            <Megaphone className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Notice Board
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Schedule updates, extra classes, and important announcements from your institute
            </p>
          </div>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800 text-xs font-bold">
          {announcements.length} Notices
        </span>
      </div>

      {announcements.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-14 text-center">
          <Megaphone className="w-12 h-12 mx-auto mb-2.5 text-amber-400/50" />
          <p className="text-sm font-bold text-slate-800 dark:text-white">No announcements yet</p>
          <p className="text-xs text-slate-400 mt-1">Important class notices will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {announcements.map((a, idx) => (
            <div
              key={a.id || idx}
              className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-3 relative overflow-hidden"
            >
              <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 absolute top-0 left-0" />
              <div className="flex items-start justify-between gap-2 pt-1">
                <h3 className="text-base font-black text-slate-900 dark:text-white">{a.title}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 shrink-0">
                  {a.target_role === 'student' ? 'Students' : 'All'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {a.content}
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-500 dark:text-slate-400">
                  <User className="w-3.5 h-3.5 text-indigo-500" /> {a.author_name || 'Institute Admin'}
                </span>
                {a.created_at && (
                  <span>{new Date(a.created_at).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
